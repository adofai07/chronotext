// Oliver Twist (Charles Dickens, Project Gutenberg #46675): checks the built book file directly
// (public/books/oliver-twist.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=oliver-twist --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a chapter
// with a space, up to 650 characters (MERGED_MAX).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/oliver-twist.json", import.meta.url), "utf8")) as CompactWork;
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
/**
 * Single quotation marks left open at the end of `text`, by the chunker's rule: ‘ opens, and ’ closes an
 * open quotation where it is not an apostrophe (inside a word, or before one: "Fagin’s", "’em").
 */
const openQuotes = (text: string) =>
  [...text].reduce((open, ch, i) => {
    const prev = text[i - 1] ?? " ";
    const next = text[i + 1] ?? " ";
    if (ch === "‘") return open + 1;
    const closes = ch === "’" && open > 0 && !(/\p{L}/u.test(prev) && /\p{L}/u.test(next)) && (/[.,!?;:—…-]/.test(prev) || !/\p{L}/u.test(next));
    return closes ? open - 1 : open;
  }, 0);

describe("Oliver Twist (oliver-twist)", () => {
  it("is one book of about 3,700 passages before the review", () => {
    expect(book.id).toBe("oliver-twist");
    expect(book.books).toEqual(["Oliver Twist"]);
    // 3,743 from groupProse; merging every boundary the review may merge would leave 1,693.
    expect(texts.length).toBeGreaterThanOrEqual(1693);
    expect(texts.length).toBeLessThan(3800);
  });

  it("has its catalog metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/oliver-twist.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("Oliver Twist");
    expect(field("author")).toBe("Charles Dickens");
    expect(field("language")).toBe("en");
    expect(field("category")).toBe("novels");
    expect(field("yearLabel")).toBe("1838");
    expect(field("description")).toMatch(/^[A-Z].+\.$/);
    expect(meta).not.toMatch(/englishTitle|credit/);
  });

  it("cites the 53 chapters in order, without their titles", () => {
    expect(labels).toEqual(Array.from({ length: 53 }, (_, i) => `Chapter ${i + 1}`));
    expect(book.passages.every(([section], i) => i === 0 || section === book.passages[i - 1][0] || section === book.passages[i - 1][0] + 1)).toBe(true);
    // The headings' runs of capitals ("TREATS OF THE PLACE WHERE OLIVER TWIST WAS BORN …") are not on the
    // cards; the only such run is the advertisement's heading.
    expect(all.match(/[A-Z]{4,} [A-Z]{4,} [A-Z]{4,}/g)).toEqual(["FIVE GUINEAS REWARD"]);
    expect(all).not.toMatch(/CHAPTER|TREATS OF|AND LAST/);
    expect(labelOf("‘Please, sir, I want some more.’")).toBe("Chapter 2");
    expect(labelOf("He cowered down upon his stone bed, and thought of the past.")).toBe("Chapter 52");
  });

  it("runs from the workhouse to Agnes's tablet, without the contents list or the transcription's notes", () => {
    expect(texts[0]).toMatch(/^Among other public buildings in a certain town, which for many reasons it will be prudent to refrain from mentioning/);
    expect(texts.at(-1)).toMatch(/I believe it none the less because that nook is in a Church, and she was weak and erring\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    passageWith("bears as yet but one word: ‘AGNES.’");
    for (const left of ["CONTENTS", "Parish Boy’s Progress", "By Charles Dickens", "Cruikshank", "Illustration", "Footnote", "Or were virtually, then"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the dialogue in single quotation marks, with the dialect's apostrophes", () => {
    // Double marks are for a quotation inside a speech ("‘The jury brought it in, “Died from exposure …”’").
    expect(all).not.toContain('"');
    passageWith("‘The jury brought it in, “Died from exposure to the cold");
    for (const text of texts) expect(count(text, /“/g), text).toBe(count(text, /”/g));
    // Clipped words take an apostrophe, never an opening mark: ’em, ’ere, ’un, ’prentice.
    expect(all).not.toMatch(/‘(?:em|un|ere|prentice|prentis|spectable|ud|cause|ee|ouse|ooman|dentify|dictment|ticed|mediately)\b/);
    expect(count(all, /’em\b/g)).toBeGreaterThan(80);
    passageWith("have the whopping of ’em, and follering ’em about, unbeknown to themselves");
    passageWith("and if we could only get in with some gentleman of this sort");
    // ‘Cause at the start of a speech keeps its quotation mark, and ‘’Cod has both.
    passageWith("‘Cause the government, as cares for the lives of such men as you,");
    passageWith("‘’Cod, I thought as much last night!’");
    for (const text of texts) expect(openQuotes(text), text).toBe(0);
  });

  it("corrects the slips of the transcription to #730's reading", () => {
    // Quotation marks: left out, or stray.
    passageWith("‘Yonder!’ replied the man, glaring at the opposite wall.");
    passageWith("‘I beg your pardon, ma’am,’ interposed Mr. Giles;");
    passageWith("‘she had a merry heart. A many, many, beautiful corpses she laid out");
    passageWith("Up with you on your pins. There! Now then! Morrice!’");
    passageWith("’Cod, yer may thanks yer stars I’ve got a head;");
    // Misread words.
    passageWith("absconded, or was enticed, on Thursday evening last, from his home, at Pentonville;");
    passageWith("You know that Mr. Slout is worse to-night, my fascinator?");
    passageWith("‘Good boy,’ said Mr. Brownlow, stoutly.");
    passageWith("‘Lots!’ cried Fagin, holding up his hands.");
    passageWith("Either the matter or the manner of this remark");
    expect(all).not.toMatch(/gentlman|expecially|scarecely|Artfull|Charly\b|\bIs is\b|haven taken|had saw|Mrs\. Maylies|at was Pentonville/);
    // The edition's own spelling and pointing stay where #730 modernises them.
    passageWith("I am not disposed to maintain that the being born in a workhouse");
    expect(count(all, /to-morrow/gi)).toBeGreaterThan(20);
  });

  it("keeps the advertisement's heading and the short lines the grouping would leave out", () => {
    passageWith("the following advertisement. ‘FIVE GUINEAS REWARD’ ‘Whereas a young boy, named Oliver Twist,");
    // A sentence after a card that is already full is kept, with the passage before or after it.
    passageWith("The night was bitter cold. The snow lay on the ground, frozen into a hard thick crust");
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      expect(text, text).toMatch(/[.!?—;:’)]$/);
      expect(text, text).not.toMatch(/[_[\]{}<>*|]|\s{2}|^\s|\s$/);
      expect(text.length, text).toBeGreaterThanOrEqual(40);
      expect(text.length, text).toBeLessThanOrEqual(650);
      expect(text, text).toMatch(/^[A-Z‘’(]/);
    }
    expect(new Set(texts).size).toBe(texts.length);
    expect(all).not.toContain("\n");
    // Every word of the 53 chapters but twelve sentences longer than a card: about 154,600 words.
    const words = all.split(/\s+/).length;
    expect(words).toBeGreaterThan(154000);
    expect(words).toBeLessThan(155500);
  });
});
