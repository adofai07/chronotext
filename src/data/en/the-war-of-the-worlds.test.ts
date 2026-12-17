// The War of the Worlds (H. G. Wells, Project Gutenberg #36): checks the built book file directly
// (public/books/the-war-of-the-worlds.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=the-war-of-the-worlds --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a chapter
// with a space, up to 650 characters (MERGED_MAX).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/the-war-of-the-worlds.json", import.meta.url), "utf8")) as CompactWork;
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
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII"];

describe("The War of the Worlds (the-war-of-the-worlds)", () => {
  it("is one book of about 1,450 passages before the review", () => {
    expect(book.id).toBe("the-war-of-the-worlds");
    expect(book.books).toEqual(["The War of the Worlds"]);
    // 1,456 from groupProse; merging every boundary the review may merge would leave 640.
    expect(texts.length).toBeGreaterThanOrEqual(640);
    expect(texts.length).toBeLessThan(1500);
  });

  it("has its catalog metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/the-war-of-the-worlds.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("The War of the Worlds");
    expect(field("author")).toBe("H. G. Wells");
    expect(field("language")).toBe("en");
    expect(field("category")).toBe("novels");
    expect(field("yearLabel")).toBe("1898");
    expect(field("description")).toMatch(/^[A-Z].+\.$/);
    expect(meta).not.toMatch(/englishTitle|credit/);
  });

  it("cites both books' chapters in order, without their titles", () => {
    expect(labels).toEqual([
      ...ROMAN.map((n) => `Book One · Chapter ${n}`),
      ...ROMAN.slice(0, 10).map((n) => `Book Two · Chapter ${n}`),
    ]);
    expect(book.passages.every(([section], i) => i === 0 || section === book.passages[i - 1][0] || section === book.passages[i - 1][0] + 1)).toBe(true);
    for (const title of ["THE COMING OF THE MARTIANS", "THE EARTH UNDER THE MARTIANS", "THE EVE OF THE WAR", "THE “THUNDER CHILD”", "THE EPILOGUE"]) {
      expect(all, title).not.toContain(title);
    }
    expect(labelOf("In the first book I have wandered so much from my own adventures")).toBe("Book Two · Chapter I");
    expect(labelOf("I cannot but regret, now that I am concluding my story")).toBe("Book Two · Chapter X");
  });

  it("runs from the intelligences watching the earth to the narrator's wife, without the epigraph", () => {
    expect(texts[0]).toMatch(/^No one would have believed in the last years of the nineteenth century that this world was being watched keenly and closely/);
    expect(texts.at(-1)).toMatch(/to think that I have counted her, and that she has counted me, among the dead\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["KEPLER", "Anatomy of Melancholy", "Lords of the World", "Contents", "by H. G. Wells"]) expect(all, left).not.toContain(left);
  });

  it("keeps the short lines the grouping would leave out", () => {
    passageWith("The Martians can’t get out of their pit, can they?” My brother could not tell him.");
    // The artilleryman's question goes on his speech, inside its quotation marks.
    passageWith("a man who hasn’t one or the other—Lord! What is he but funk and precautions?”");
    expect(all).not.toContain("Lord!” What is he");
  });

  it("sets the edition's spaced points close, before a closing mark too", () => {
    passageWith("bolting, treading on each other....” He saw my face, and halted awkwardly.");
    passageWith("degenerate into a sort of big, savage rat....”");
    expect(all).not.toMatch(/\. \./);
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(text, text).toMatch(/[.!?”]$/);
      expect(text, text).not.toMatch(/[_[\]{}<>|"*]|\s{2}|^\s|\s$/);
      expect(text.length, text).toBeGreaterThanOrEqual(40);
      expect(text.length, text).toBeLessThanOrEqual(650);
      expect(text, text).toMatch(/^[A-Z“(]/);
    }
    expect(new Set(texts).size).toBe(texts.length);
    expect(all).not.toContain("\n");
    // Every word of the two books: about 59,700 words.
    const words = all.split(/\s+/).length;
    expect(words).toBeGreaterThan(59400);
    expect(words).toBeLessThan(60000);
  });
});
