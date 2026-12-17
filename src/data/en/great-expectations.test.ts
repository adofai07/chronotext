// Great Expectations (Charles Dickens, Project Gutenberg #1400): checks the built book file directly
// (public/books/great-expectations.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=great-expectations --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a chapter up to
// 650 characters (MERGED_MAX) as the cut parted them: with a line break before a line of verse, else with a
// space.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/great-expectations.json", import.meta.url), "utf8")) as CompactWork;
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
 * The edition sets a quotation inside a speech in double marks too. Where a passage boundary falls inside
 * one, the passages on either side cannot balance their marks: Wemmick quoting Mr. Jaggers at the trial
 * (Chapter XLVIII), and Mr. Jaggers's "legal adviser" (Chapter LI).
 */
const NESTED = ["Mr. Jaggers worked that in this way:", "you have not invented them?”", "the legal adviser had this power:", "Part with the child, unless"];

describe("Great Expectations (great-expectations)", () => {
  it("is one book of about 4,300 passages before the review", () => {
    expect(book.id).toBe("great-expectations");
    expect(book.books).toEqual(["Great Expectations"]);
    // 4,269 from groupProse; merging every boundary the review may merge would leave 1,909.
    expect(texts.length).toBeGreaterThanOrEqual(1909);
    expect(texts.length).toBeLessThan(4320);
  });

  it("has its catalog metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/great-expectations.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("Great Expectations");
    expect(field("author")).toBe("Charles Dickens");
    expect(field("language")).toBe("en");
    expect(field("category")).toBe("novels");
    expect(field("yearLabel")).toBe("1861");
    expect(field("description")).toMatch(/^[A-Z].+\.$/);
    expect(meta).not.toMatch(/englishTitle|credit/);
  });

  it("cites the 59 chapters in order, through the three stages", () => {
    expect(labels).toEqual(Array.from({ length: 59 }, (_, i) => `Chapter ${i + 1}`));
    expect(book.passages.every(([section], i) => i === 0 || section === book.passages[i - 1][0] || section === book.passages[i - 1][0] + 1)).toBe(true);
    // The lines that close the first and second stages are left out with the headings.
    expect(all).not.toMatch(/STAGE OF PIP|Chapter [IVXL]+\./);
    expect(labelOf("And the mists had all solemnly risen now, and the world lay spread before me.")).toBe("Chapter 19");
    expect(labelOf("The journey from our town to the metropolis was a journey of about five hours.")).toBe("Chapter 20");
  });

  it("runs from Pip's name to the evening mists, with the revised ending of 1861 and 1867", () => {
    expect(texts[0]).toMatch(/^My father’s family name being Pirrip, and my Christian name Philip, my infant tongue could make of both names nothing longer or more explicit than Pip\./);
    expect(texts.at(-1)).toMatch(/I saw no shadow of another parting from her\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Contents", "1867 Edition", "by Charles Dickens", "Illustration"]) expect(all, left).not.toContain(left);
  });

  it("keeps the edition's quotations inside speeches, and closes Wemmick's at the trial", () => {
    passageWith("“Joe,” she’d say, “now, please God, you shall have some schooling, child,”");
    passageWith("‘God bless you, God forgive you!’");
    // The stray mark before "To sum up" is gone: Wemmick's speech goes on after Mr. Jaggers's words.
    passageWith("you have not invented them?” To sum up, sir,” said Wemmick, “Mr. Jaggers was altogether too many for the jury, and they gave in.”");
    expect(all).not.toContain("them?” “To sum up");
    const unbalanced = texts.filter((text) => count(text, /“/g) !== count(text, /”/g));
    expect(unbalanced.length).toBeLessThanOrEqual(NESTED.length);
    for (const text of unbalanced) expect(NESTED.some((needle) => text.includes(needle)), text).toBe(true);
    expect(all).not.toContain('"');
  });

  it("sets Biddy's letter and Joe's as letters are set, salutations and signatures included", () => {
    passageWith("“MY DEAR MR PIP:—” “I write this by request of Mr. Gargery");
    passageWith("No more, dear Mr. Pip, from” “Your ever obliged, and affectionate servant,” “BIDDY.”");
    // Joe signs in capitals without quotation marks, on a line of its own; the postscript stays with the letter.
    passageWith("“Not wishful to intrude I have departured fur you are well again dear Pip and will do better without”\nJO. “P.S. Ever the best of friends.”");
    expect(labelOf("will do better without”\nJO.")).toBe("Chapter 57");
    passageWith("in Wemmick’s writing,— “DON’T GO HOME.”");
    // A short reply after a card that is already full is kept with it.
    passageWith("You are acquainted with the young lady, most probably?” “Not personally,” said I.");
  });

  it("sets the comic song on lines of its own, and nothing else but Joe's signature", () => {
    const song = "When I went to Lunnon town sirs,\nToo rul loo rul\nToo rul loo rul\nWasn’t I done very brown sirs?\nToo rul loo rul\nToo rul loo rul";
    passageWith(`the only coherent part of the latter piece of literature were the opening lines,\n${song}\n—still, in my desire to be wiser,`);
    // Six lines of the song and the line after it, and the line Joe signs on.
    expect(count(all, /\n/g)).toBe(8);
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      expect(text, text).toMatch(/[.!?—)”]$/);
      expect(text, text).not.toMatch(/[_[\]{}<>*|]|\s{2}|^\s|\s$/);
      expect(text.length, text).toBeGreaterThanOrEqual(40);
      expect(text.length, text).toBeLessThanOrEqual(650);
      expect(text, text).toMatch(/^[A-Z“(]/);
    }
    expect(new Set(texts).size).toBe(texts.length);
    // Every word of the 59 chapters but seven sentences longer than a card: about 183,300 words.
    const words = all.split(/\s+/).length;
    expect(words).toBeGreaterThan(182500);
    expect(words).toBeLessThan(184000);
  });
});
