// Checks shared by the per-work tests of single tales cut from a Project Gutenberg collection (the
// built-in "tale" kind of scripts/build-books.mjs, or a work module that groups a tale the same way).
// Each reads the built book file directly (public/books/<id>.json), so it runs before the work is in
// the catalog. The checks hold before and after the boundary review, which may join neighbouring
// passages of a stage with a space, up to 650 characters: none counts passages or relies on where one
// ends, beyond finding a line in exactly one of them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

/** The stages that name a short tale's sections, in reading order. */
export const STAGES = ["Beginning", "Early", "Middle", "Late", "Finale"] as const;
export type Stage = (typeof STAGES)[number];

export interface TaleSpec {
  id: string;
  title: string;
  author: string;
  yearLabel: string;
  /** The Project Gutenberg number the tale is read from. */
  gutenberg: number;
  /** How the first passage opens and the last one closes. */
  opens: RegExp;
  closes: RegExp;
  /** The tale's words (whitespace-separated), every one of them once. */
  words: number;
  /** Lines in reading order, each in exactly one passage, with the stage it falls in. */
  moments: Array<[string, Stage]>;
  /** What must not be on any card: the neighbouring tales of the collection, captions. */
  absent: string[];
}

export interface Tale {
  book: CompactWork;
  texts: string[];
  /** The one passage containing `needle` (fails if there is not exactly one). */
  passageWith: (needle: string) => string;
  /** The stage of the one passage containing `needle`. */
  stageOf: (needle: string) => string;
}

interface WorkModule {
  id: string;
  title: string;
  language: string;
  author: string;
  category: string;
  yearLabel: string;
  description: string;
  englishTitle?: string;
  credit?: unknown;
  books: Array<{ title: string }>;
}

/** Ends a sentence or clause, as in the corpus tests (src/data/books.test.ts). */
const COMPLETE = /(?:[.!?…—―;:]|\])[\s'"’”)\]*_]*$/;
const BOILERPLATE = /project gutenberg|gutenberg\.org|\bebook\b|\*\*\*/i;
/** What the printed books leave behind: captions and page numbers, headings in capitals, markup. */
const LEFTOVERS = /Illustration|Transcriber|[[\]{}_*]|<\/?[a-z]|&[a-z#0-9]+;|\bp\. \d+|\b[A-Z]{3,}[ ,.]+[A-Z]{3,}\b/;
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** A passage's position, as the build computes it: its midpoint, in percent to one decimal. */
const midpoint = (before: number, length: number, total: number) => Math.round(((before + length / 2) / total) * 100 * 10) / 10;

export function readTale(id: string): Tale {
  const book = JSON.parse(readFileSync(new URL(`../../../public/books/${id}.json`, import.meta.url), "utf8")) as CompactWork;
  const texts = book.passages.map(([, , text]) => text);
  const passageWith = (needle: string) => {
    const found = texts.filter((text) => text.includes(needle));
    expect(found, needle).toHaveLength(1);
    return found[0];
  };
  const stageOf = (needle: string) => {
    passageWith(needle);
    return book.sections[book.passages.find(([, , text]) => text.includes(needle))![0]][1];
  };
  return { book, texts, passageWith, stageOf };
}

/** The checks every single tale passes; `more` adds the tale's own. */
export function describeTale(spec: TaleSpec, more?: (tale: Tale) => void) {
  const tale = readTale(spec.id);
  const { book, texts, passageWith, stageOf } = tale;
  const all = texts.join(" ");
  const total = texts.reduce((sum, text) => sum + text.length, 0);

  describe(`${spec.title} (${spec.id})`, () => {
    it("is one book in the five stages of a short tale", () => {
      expect(book.id).toBe(spec.id);
      expect(book.books).toEqual([spec.title]);
      expect(book.sections).toEqual(STAGES.map((stage) => [0, stage]));
      const order = book.passages.map(([section]) => section);
      expect(order).toEqual([...order].sort((a, b) => a - b));
      expect(new Set(order).size).toBe(STAGES.length);
      // The corpus tests ask a short tale for 18 passages as cut (its unitCount); the review's merges lower
      // the count, so here a book counts as at least its length in passages of 200 characters.
      expect(Math.max(texts.length, total / 200)).toBeGreaterThanOrEqual(18);
    });

    it("has its catalog metadata", async () => {
      const url = new URL(`../../../scripts/works/en/${spec.id}.mjs`, import.meta.url);
      const work = ((await import(/* @vite-ignore */ url.href)) as { default: WorkModule }).default;
      expect(work).toMatchObject({ id: spec.id, title: spec.title, language: "en", author: spec.author, category: "fairy-tales-kids", yearLabel: spec.yearLabel });
      expect(work.books.map((b) => b.title)).toEqual([spec.title]);
      // One sentence in the catalog's style.
      expect(work.description).toMatch(/^[A-Z].+\.$/);
      expect(work.description).not.toMatch(/[.!?] [A-Z]/);
      expect(work.englishTitle).toBeUndefined();
      expect(work.credit).toBeUndefined();
      // The source: the Gutenberg text it reads, named in the module's header.
      const source = readFileSync(url, "utf8");
      expect(source).toMatch(new RegExp(`(?:gutenberg: |fetchText\\()${spec.gutenberg}\\b`));
      expect(source.replace(/\n\/\/ ?/g, " ")).toMatch(new RegExp(`Project Gutenberg #${spec.gutenberg}\\b`));
    });

    it("runs from the tale's first line to its last", () => {
      expect(texts[0]).toMatch(spec.opens);
      expect(texts.at(-1)).toMatch(spec.closes);
      const percents = book.passages.map(([, percent]) => percent);
      expect(percents).toEqual([...percents].sort((a, b) => a - b));
      expect(percents[0]).toBe(midpoint(0, texts[0].length, total));
      expect(percents.at(-1)).toBe(midpoint(total - texts.at(-1)!.length, texts.at(-1)!.length, total));
    });

    it("keeps every word of the tale and nothing of the book around it", () => {
      expect(all.split(/\s+/)).toHaveLength(spec.words);
      for (const text of spec.absent) expect(all, text).not.toContain(text);
      for (const text of texts) {
        expect(text).not.toMatch(BOILERPLATE);
        expect(text).not.toMatch(LEFTOVERS);
      }
    });

    it("tells its moments in order, each in its stage", () => {
      const at = spec.moments.map(([needle]) => texts.indexOf(passageWith(needle)));
      expect(at).toEqual([...at].sort((a, b) => a - b));
      for (const [needle, stage] of spec.moments) expect(stageOf(needle), needle).toBe(stage);
    });

    it("keeps every passage whole and playable", () => {
      for (const text of texts) {
        expect(count(text, /“/g), text).toBe(count(text, /”/g));
        expect(count(text, /"/g) % 2, text).toBe(0);
        expect(text, text).toMatch(COMPLETE);
        expect(text, text).not.toMatch(/^\p{Ll}/u);
        expect(text, text).not.toMatch(/^\s|\s$|\s{2}|\n/);
        expect(text.length, text).toBeGreaterThanOrEqual(25);
        expect(text.length, text).toBeLessThanOrEqual(650);
      }
      expect(new Set(texts).size).toBe(texts.length);
      const lengths = texts.map((text) => text.length).sort((a, b) => a - b);
      expect(lengths[Math.floor(lengths.length / 2)]).toBeGreaterThanOrEqual(60);
    });

    more?.(tale);
  });
}
