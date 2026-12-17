// The Time Machine (H. G. Wells, Project Gutenberg #35): checks the built book file directly
// (public/books/the-time-machine.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=the-time-machine --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a chapter
// with a space, up to 650 characters (MERGED_MAX).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/the-time-machine.json", import.meta.url), "utf8")) as CompactWork;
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
/** The chapters' titles, which head each chapter in the source and are left out of the cards. */
const TITLES = [
  "Introduction", "The Machine", "The Time Traveller Returns", "Time Travelling", "In the Golden Age", "The Sunset of Mankind",
  "A Sudden Shock", "Explanation", "The Morlocks", "When Night Came", "The Palace of Green Porcelain", "In the Darkness",
  "The Trap of the White Sphinx", "The Further Vision", "The Time Traveller’s Return", "After the Story",
];
/** The Time Traveller's story, told as one speech (Chapters 4 to 15), and the narrator's one interruption of it. */
const STORY = /^Chapter (?:[4-9]|1[0-5])$/;
const INTERRUPTION = "The Time Traveller paused, put his hand into his pocket, and silently placed two withered flowers";

describe("The Time Machine (the-time-machine)", () => {
  it("is one book of about 750 passages before the review", () => {
    expect(book.id).toBe("the-time-machine");
    expect(book.books).toEqual(["The Time Machine"]);
    // 756 from groupProse; merging every boundary the review may merge would leave 343.
    expect(texts.length).toBeGreaterThanOrEqual(343);
    expect(texts.length).toBeLessThan(800);
  });

  it("has its catalog metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/the-time-machine.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("The Time Machine");
    expect(field("author")).toBe("H. G. Wells");
    expect(field("language")).toBe("en");
    expect(field("category")).toBe("novels");
    expect(field("yearLabel")).toBe("1895");
    expect(field("description")).toMatch(/^[A-Z].+\.$/);
    expect(meta).not.toMatch(/englishTitle|credit/);
  });

  it("cites the sixteen chapters and the Epilogue in order, without their titles", () => {
    expect(labels).toEqual([...Array.from({ length: 16 }, (_, i) => `Chapter ${i + 1}`), "Epilogue"]);
    expect(book.passages.every(([section], i) => i === 0 || section === book.passages[i - 1][0] || section === book.passages[i - 1][0] + 1)).toBe(true);
    for (const text of texts) for (const title of TITLES) expect(text.startsWith(title), title).toBe(false);
    expect(labelOf("in the year Eight Hundred and Two Thousand Seven Hundred and One, A.D.")).toBe("Chapter 6");
    expect(labelOf("The Time Traveller vanished three years ago.")).toBe("Chapter 16");
  });

  it("runs from the after-dinner paradox to the two white flowers, without the contents or the footnote", () => {
    expect(texts[0]).toMatch(/^The Time Traveller \(for so it will be convenient to speak of him\) was expounding a recondite matter to us\./);
    expect(texts.at(-1)).toMatch(/gratitude and a mutual tenderness still lived on in the heart of man\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["CONTENTS", "An Invention", "by H. G. Wells", "Footnote", "—ED.", "It may be, of course, that the floor did not slope"]) {
      expect(all, left).not.toContain(left);
    }
    // The ‘area’ of a London house closes with a closing mark.
    passageWith("there was a pit like the ‘area’ of a London house before each");
  });

  it("quotes every passage of the Time Traveller's story as his speech", () => {
    const story = book.passages.filter(([section]) => STORY.test(labels[section])).map(([, , text]) => text);
    expect(story.length).toBeGreaterThan(250);
    for (const text of story) {
      if (text.includes(INTERRUPTION)) continue;
      expect(text, text).toMatch(/^“/);
      expect(text, text).toMatch(/”$/);
    }
    expect(labelOf(INTERRUPTION)).toBe("Chapter 10");
    // The story ends without its closing mark, before "“I know,” he said, after a pause"; the card closes it.
    passageWith("I washed, and dined, and now I am telling you the story.”");
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(text, text).toMatch(/[.!?)”]$/);
      expect(text, text).not.toMatch(/[_[\]{}<>|"]|\s{2}|^\s|\s$/);
      expect(text.length, text).toBeGreaterThanOrEqual(40);
      expect(text.length, text).toBeLessThanOrEqual(650);
      expect(text, text).toMatch(/^[A-Z“]/);
    }
    expect(new Set(texts).size).toBe(texts.length);
    expect(all).not.toContain("\n");
    // Every word of the sixteen chapters and the Epilogue: about 32,300 words.
    const words = all.split(/\s+/).length;
    expect(words).toBeGreaterThan(32100);
    expect(words).toBeLessThan(32500);
  });
});
