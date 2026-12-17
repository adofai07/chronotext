// Bambi (Felix Salten, 1923; tr. Whittaker Chambers, 1928): checks the built book file directly
// (public/books/bambi.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=bambi --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a section
// with a space, up to 650 characters (MERGED_MAX).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/bambi.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const labels = book.sections.map(([, label]) => label);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
const labelOf = (needle: string) => {
  passageWith(needle);
  return labels[book.passages.find(([, , text]) => text.includes(needle))![0]];
};

describe("Bambi (bambi)", () => {
  it("is one book of about 1,140 passages before the review", () => {
    expect(book.id).toBe("bambi");
    expect(book.books).toEqual(["Bambi"]);
    // 1,137 from the grouping; merging every boundary the review may merge would leave 421.
    expect(texts.length).toBeGreaterThanOrEqual(421);
    expect(texts.length).toBeLessThan(1200);
  });

  it("has its catalog metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/bambi.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("Bambi");
    expect(field("author")).toBe("Felix Salten · tr. Whittaker Chambers");
    expect(field("language")).toBe("en");
    expect(field("category")).toBe("fairy-tales-kids");
    expect(field("yearLabel")).toBe("1923");
    expect(field("description")).toMatch(/^[A-Z].+\.$/);
    expect(meta).not.toMatch(/englishTitle|credit/);
  });

  it("cites the twenty-five chapters by number, in order", () => {
    // The book numbers its first chapter "1" and the rest in Roman numerals.
    expect(labels).toEqual(Array.from({ length: 25 }, (_, i) => `Chapter ${i + 1}`));
    expect(book.passages.every(([section], i) => i === 0 || section >= book.passages[i - 1][0])).toBe(true);
    expect(labelOf("“What a beautiful child,” cried the magpie.")).toBe("Chapter 1");
  });

  it("runs from the thicket to the forest, without the foreword, the captions or the publisher's note", () => {
    expect(texts[0]).toMatch(/^He came into the world in the middle of the thicket, in one of those little, hidden forest glades/);
    expect(texts.at(-1)).toMatch(/“Faline looked like that when she was a fawn\.” He went on, and vanished in the forest\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of [
      "BAMBI is a delicious book",
      "GALSWORTHY",
      "A Life in the Woods",
      "SIMON AND SCHUSTER",
      "Inner Sanctum",
      "ESSANDESS",
      "THE END",
      "TRANSCRIBER",
      // Captions of the illustrations, which repeat lines of the text or stand apart from it.
      "Bambi saw two fawns standing side by side.",
      "The leaves fall slowly.",
      "Illustration",
      "Gutenberg",
    ]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      expect(text, text).toMatch(/[.!?…—;:][’”)]*$/);
      expect(text, text).not.toMatch(/<[a-z/]|&[a-z#0-9]+;|_|\*|\{|\}|\[|\]|\n/);
      expect(text, text).not.toMatch(/^\s|\s$| {2}/);
      expect(text, text).not.toMatch(/^\p{Ll}/u);
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(650);
    }
    expect(texts.filter((text) => count(text, /“/g) !== count(text, /”/g))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
    // Every word of the twenty-five chapters: about 40,700.
    const words = all.split(/\s+/).length;
    expect(words).toBeGreaterThan(40400);
    expect(words).toBeLessThan(41000);
  });
});
