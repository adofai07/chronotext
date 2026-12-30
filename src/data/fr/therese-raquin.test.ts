// Thérèse Raquin, Émile Zola (scripts/works/fr/therese-raquin.mjs): checks the built book file directly
// (public/books/therese-raquin.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=therese-raquin --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break before a line set apart); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "therese-raquin";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Page = { html: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number][];
  TITLE_PAGE: [string, number];
  PREFACE: string;
  MISPRINTS: [string, string, number][];
  PRINTED: [string, string, number][];
  ERRATA: [string, string, string][];
  sectionsOf: (pages: Page[], titlePage: Page) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 1751;
const ROMAN = (n: number) => {
  const digits: [number, string][] = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  for (let rest = n; rest > 0; ) {
    const [value, letters] = digits.find(([v]) => v <= rest)!;
    out += letters;
    rest -= value;
  }
  return out;
};
const LABELS = ["Préface de la deuxième édition", ...Array.from({ length: 32 }, (_, i) => `Chapitre ${ROMAN(i + 1)}`)];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Le vice et la vertu sont des produits comme le vitriol et le sucre.\nTaine\nJ’avais naïvement cru que ce roman pouvait se passer de préface.";
const LAST = "madame Raquin, roide et muette, les contempla à ses pieds, ne pouvant se rassasier les yeux, les écrasant de regards lourds.";
/** The rendered pages as the build caches them (the coverage check is skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
const pageOf = (revid: number) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string });
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** A text with every kind of space as a plain one. */
const plain = (text: string) => text.replace(/[\s\u00A0\u202F]+/g, " ");

describe("Thérèse Raquin (therese-raquin)", () => {
  it("is one book, Thérèse Raquin", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Thérèse Raquin"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Thérèse Raquin",
      englishTitle: "Thérèse Raquin",
      language: "fr",
      author: "Émile Zola",
      category: "novels",
      yearLabel: "1867",
    });
    expect(work.description).toBe(
      "Mariée sans amour à son cousin Camille, Thérèse Raquin devient la maîtresse du peintre Laurent, noie avec lui son mari dans la Seine, puis l'épouse sous les yeux de madame Raquin, paralysée et muette, jusqu'au double suicide des amants.",
    );
    // Wikisource asks for no credit, the validated text, put right where it departs from the scan, needs no caution,
    // and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Thérèse Raquin"]);
  });

  it("has the preface and the thirty-two chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the epigraph and the preface and closes on madame Raquin's gaze, without the title page or the FIN", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FIN", "LIBRAIRIE INTERNATIONALE", "Deuxième édition", "PRÉFACE DE LA DEUXIÈME ÉDITION", "Chapitre 1", "Tous droits"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the preface whole, with Zola's signature and its date on lines of their own", () => {
    expect(passageWith("15 avril 1868.")).toMatch(/qu’on leur allume une lanterne en plein jour\.\nÉmile Zola\.\n15 avril 1868\.$/);
    expect(passageWith("la littérature putride")).toContain("a nommé «\u202Fla littérature putride\u202F».");
    expect(texts.filter((text) => text.includes("\n"))).toHaveLength(2);
    expect(book.passages.filter(([section]) => section === 0).length).toBeGreaterThan(30);
  });

  it("takes the misprints the transcription corrects", async () => {
    const { MISPRINTS, PRINTED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(MISPRINTS).toEqual([
      ["abéti", "abêti", 1],
      ["est-tu", "es-tu", 1],
    ]);
    expect(PRINTED).toEqual([]);
    expect(passageWith("un peu abêti par sa graisse")).toBeTruthy();
    expect(passageWith("es-tu comme il faut")).toContain("Bon Dieu\u202F! es-tu comme il faut\u202F!");
    expect(all).not.toMatch(/abéti|est-tu/);
  });

  it("follows the print where the transcription departs from it", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(25);
    for (const [, , read] of ERRATA) expect(plain(all), read).toContain(plain(read));
    expect(passageWith("avec une audace et une impudence parfaites")).toBeTruthy();
    expect(passageWith("les délices rêvées")).toBeTruthy();
    expect(passageWith("au-dessus du visage de Camille endormi")).toBeTruthy();
    expect(all).not.toMatch(/une imprudence parfaites|délices rêvés|au dessus de Camille/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2029\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Thérèse", "Laurent", "Camille", "madame Raquin", "passage du Pont-Neuf", "François", "cœur"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, PAGES, TITLE_PAGE } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (![...PAGES, TITLE_PAGE].every(([, revid]) => existsSync(cached(revid)))) return context.skip();
    const sections = sectionsOf(PAGES.map(([, revid]) => pageOf(revid)), pageOf(TITLE_PAGE[1]));
    expect(sections.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map(({ text }) => text).join(" ")));
    }
  });
});
