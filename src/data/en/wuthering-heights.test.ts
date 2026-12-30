// Wuthering Heights (Emily Brontë, Project Gutenberg #768): checks the built book file directly
// (public/books/wuthering-heights.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=wuthering-heights --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a chapter
// with a space, up to 650 characters (MERGED_MAX).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/wuthering-heights.json", import.meta.url), "utf8")) as CompactWork;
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

describe("Wuthering Heights (wuthering-heights)", () => {
  it("is one book of about 2,600 passages before the review", () => {
    expect(book.id).toBe("wuthering-heights");
    expect(book.books).toEqual(["Wuthering Heights"]);
    // 2,610 from groupProse; merging every boundary the review may merge would leave 1,285.
    expect(texts.length).toBeGreaterThanOrEqual(1285);
    expect(texts.length).toBeLessThan(2650);
  });

  it("has its catalog metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/wuthering-heights.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("Wuthering Heights");
    expect(field("author")).toBe("Emily Brontë");
    expect(field("language")).toBe("en");
    expect(field("category")).toBe("novels");
    expect(field("yearLabel")).toBe("1847");
    expect(field("description")).toMatch(/^[A-Z].+\.$/);
    expect(meta).not.toMatch(/englishTitle|credit/);
  });

  it("cites the 34 chapters in order", () => {
    expect(labels).toEqual(Array.from({ length: 34 }, (_, i) => `Chapter ${i + 1}`));
    expect(book.passages.every(([section], i) => i === 0 || section === book.passages[i - 1][0] || section === book.passages[i - 1][0] + 1)).toBe(true);
    expect(all).not.toMatch(/CHAPTER/);
    expect(labelOf("I cannot live without my life! I cannot live without my soul!")).toBe("Chapter 16");
    expect(labelOf("1802.—This September I was invited to devastate the moors of a friend in the north")).toBe("Chapter 32");
  });

  it("runs from Lockwood's first visit to the three headstones", () => {
    expect(texts[0]).toMatch(/^1801—I have just returned from a visit to my landlord—the solitary neighbour that I shall be troubled with\./);
    expect(texts.at(-1)).toMatch(/wondered how any one could ever imagine unquiet slumbers for the sleepers in that quiet earth\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(all).not.toMatch(/by Emily Brontë/);
  });

  it("keeps Catherine's diary and Isabella's letter, without the rows of asterisks", () => {
    expect(all).not.toContain("*");
    // Joseph's speech inside the diary, inside Lockwood's reading of it: three levels of quotation.
    passageWith("“‘Maister Hindley!’ shouted our chaplain. ‘Maister, coom hither! Miss Cathy’s riven th’ back off “Th’ Helmet o’ Salvation,”");
    passageWith("I saw a red ornamented title—“Seventy Times Seven, and the First of the Seventy-First.");
    passageWith("I shall expect you every day—don’t disappoint me!—ISABELLA.");
    expect(labelOf("I shall expect you every day—don’t disappoint me!—ISABELLA.")).toBe("Chapter 13");
  });

  it("ends a passage at each row of asterisks, where a scene or the narrator changes", () => {
    // Chapter X: Lockwood and Nelly's talk ends before her story goes on.
    expect(passageWith("Are you feeling better this morning?” “Much.” “That’s good news.”")).toMatch(/“That’s good news\.”$/);
    expect(passageWith("I got Miss Catherine and myself to Thrushcross Grange;")).toMatch(/^I got Miss Catherine/);
    // Chapter XXX: Nelly's story ends, and Lockwood's own narrative takes over.
    expect(passageWith("that scheme it does not come within my province to arrange.")).toMatch(/to arrange\.$/);
    expect(passageWith("Thus ended Mrs. Dean’s story.")).toMatch(/^Thus ended Mrs\. Dean’s story\. Notwithstanding the doctor’s prophecy/);
    // Each of these pairs is too long for one card, so the review cannot join them again.
  });

  it("keeps the short lines the grouping would leave out", () => {
    // The end of Catherine's speech, after a card that is already full: her own words, not a new speech.
    passageWith("I’ll go make my peace with Edgar instantly. Good-night! I’m an angel!”");
    expect(all).not.toContain("Good-night!” “I’m an angel!”");
    passageWith("Mrs. Dean laughed.");
    passageWith("What vain weather-cocks we are! I, who had determined to hold myself independent of all social intercourse");
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(text, text).toMatch(/[.!?—)”]$/);
      expect(text, text).not.toMatch(/[_[\]{}<>|"]|\s{2}|^\s|\s$/);
      expect(text.length, text).toBeGreaterThanOrEqual(40);
      expect(text.length, text).toBeLessThanOrEqual(650);
      expect(text, text).toMatch(/^[A-Z“(1]/);
    }
    expect(new Set(texts).size).toBe(texts.length);
    expect(all).not.toContain("\n");
    // Every word of the 34 chapters but one sentence longer than a card: about 115,700 words.
    const words = all.split(/\s+/).length;
    expect(words).toBeGreaterThan(115200);
    expect(words).toBeLessThan(116200);
  });

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["valued living.", "DEAR ELLEN,"], // Chapter 13
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});
