// A Farewell to Arms (Ernest Hemingway, 1929; Project Gutenberg #75201): checks the built book file directly
// (public/books/a-farewell-to-arms.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=a-farewell-to-arms --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a chapter up to
// 650 characters (MERGED_MAX) as the cut parted them: with a line break before a line of verse, else with a
// space.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/a-farewell-to-arms.json", import.meta.url), "utf8")) as CompactWork;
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
const NUMERALS: [number, string][] = [[40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
const roman = (n: number) => {
  let out = "";
  for (const [value, numeral] of NUMERALS) {
    while (n >= value) {
      out += numeral;
      n -= value;
    }
  }
  return out;
};
/** The last chapter of each of the five books: I–XII, XIII–XXIV, XXV–XXXII, XXXIII–XXXVII, XXXVIII–XLI. */
const BOOK_ENDS = [12, 24, 32, 37, 41];

describe("A Farewell to Arms (a-farewell-to-arms)", () => {
  it("is one book of about 2,750 passages before the review", () => {
    expect(book.id).toBe("a-farewell-to-arms");
    expect(book.books).toEqual(["A Farewell to Arms"]);
    // 2,748 from groupProse; merging every boundary the review may merge would leave 852.
    expect(texts.length).toBeGreaterThanOrEqual(852);
    expect(texts.length).toBeLessThan(2800);
  });

  it("has its catalog metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/a-farewell-to-arms.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("A Farewell to Arms");
    expect(field("author")).toBe("Ernest Hemingway");
    expect(field("language")).toBe("en");
    expect(field("category")).toBe("novels");
    expect(field("yearLabel")).toBe("1929");
    expect(field("description")).toMatch(/^[A-Z].+\.$/);
    expect(meta).not.toMatch(/englishTitle|credit/);
  });

  it("cites the forty-one chapters under their five books, in order", () => {
    const expected = Array.from({ length: 41 }, (_, i) => `Book ${roman(BOOK_ENDS.findIndex((end) => i + 1 <= end) + 1)} · Chapter ${roman(i + 1)}`);
    expect(labels).toEqual(expected);
    expect(labels[0]).toBe("Book I · Chapter I");
    expect(labels.at(-1)).toBe("Book V · Chapter XLI");
    expect(book.passages.every(([section], i) => i === 0 || section === book.passages[i - 1][0] || section === book.passages[i - 1][0] + 1)).toBe(true);
    expect(all).not.toMatch(/CHAPTER|BOOK [1IV]/);
    expect(labelOf("You do not know how long you are in a river when the current moves swiftly.")).toBe("Book III · Chapter XXXI");
  });

  it("runs from the house in the village to the walk back in the rain, without the 1929 front matter or the transcriber's notes", () => {
    expect(texts[0]).toMatch(/^In the late summer of that year we lived in a house in a village that looked across the river and the plain to the mountains\./);
    expect(texts.at(-1)).toMatch(/It was like saying good-by to a statue\. After a while I went out and left the hospital and walked back to the hotel in the rain\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["BOOKS BY ERNEST HEMINGWAY", "SCRIBNER", "COPYRIGHT", "Printed in the United States", "PFEIFFER", "THE END", "TRANSCRIBER", "Misspelled words", "The end of A Farewell"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the words the 1929 edition left blank as blanks", () => {
    passageWith("“They’ll shell the —— out of us.”");
    passageWith("“It’s ——ed,” I said.");
    // A doubled dash also breaks off a speech ("I cannot tell you——”); about twenty are blanks.
    expect(count(all, /——/g)).toBeGreaterThan(20);
  });

  it("sets the lines of Marvell that Frederic quotes on lines of their own, and nothing else", () => {
    // The reviews join the lines to the paragraph before them, after the line break that sets them apart.
    expect(passageWith("“‘But at my back I always hear\nTime’s wingèd chariot hurrying near,’”\nI said. “I know that poem,” Catherine said.")).toContain(
      "a motor car honked.\n“‘But at my back",
    );
    expect(count(all, /\n/g)).toBe(3);
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(text, text).toMatch(/[.!?”]$/);
      expect(text, text).not.toMatch(/[_[\]{}<>|"*]|\s{2}|^\s|\s$/);
      expect(text.length, text).toBeGreaterThanOrEqual(40);
      expect(text.length, text).toBeLessThanOrEqual(650);
      expect(text, text).toMatch(/^[A-Z“]/);
    }
    expect(new Set(texts).size).toBe(texts.length);
    // Every word of the five books but two sentences longer than a card: about 88,100 words.
    const words = all.split(/\s+/).length;
    expect(words).toBeGreaterThan(87700);
    expect(words).toBeLessThan(88500);
  });
});
