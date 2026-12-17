// The Secret Garden (Frances Hodgson Burnett, 1911): checks the built book file directly
// (public/books/the-secret-garden.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=the-secret-garden --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a section up to
// 650 characters (MERGED_MAX) as the cut parted them: with a line break before a line of verse or a letter's
// and before the paragraph after them, a blank line before a stanza, else with a space.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/the-secret-garden.json", import.meta.url), "utf8")) as CompactWork;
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

describe("The Secret Garden (the-secret-garden)", () => {
  it("is one book of about 1,950 passages before the review", () => {
    expect(book.id).toBe("the-secret-garden");
    expect(book.books).toEqual(["The Secret Garden"]);
    // 1,946 from the grouping; merging every boundary the review may merge would leave 815.
    expect(texts.length).toBeGreaterThanOrEqual(815);
    expect(texts.length).toBeLessThan(2000);
  });

  it("has its catalog metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/the-secret-garden.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("The Secret Garden");
    expect(field("author")).toBe("Frances Hodgson Burnett");
    expect(field("language")).toBe("en");
    expect(field("category")).toBe("fairy-tales-kids");
    expect(field("yearLabel")).toBe("1911");
    expect(field("description")).toMatch(/^[A-Z].+\.$/);
    expect(meta).not.toMatch(/englishTitle|credit/);
  });

  it("cites the twenty-seven chapters by number, in order", () => {
    // Chapter V's heading has no full stop in this edition.
    expect(labels).toEqual(Array.from({ length: 27 }, (_, i) => `Chapter ${i + 1}`));
    expect(book.passages.every(([section], i) => i === 0 || section >= book.passages[i - 1][0])).toBe(true);
  });

  it("runs from Mary Lennox in India to Master Colin on the lawn, without the contents or chapter titles", () => {
    expect(texts[0]).toMatch(/^When Mary Lennox was sent to Misselthwaite Manor to live with her uncle everybody said/);
    expect(texts.at(-1)).toMatch(/walked as strongly and steadily as any boy in Yorkshire—Master Colin!$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // Chapter titles follow the headings, some of them quoted ("“I AM COLIN”"), which the junk filter would keep.
    for (const left of ["Author of", "Contents", "THERE IS NO ONE LEFT", "MISTRESS MARY QUITE CONTRARY", "I AM COLIN", "IT’S MOTHER!", "IN THE GARDEN", "THE END", "Gutenberg"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps a chapter's one-line ending", () => {
    // groupProse would drop it as too short for a card and too long to join the passage before it.
    expect(passageWith("And Colin was asleep.")).toMatch(/“the robin has found a mate—and is building a nest\.” And Colin was asleep\.$/);
    expect(labelOf("And Colin was asleep.")).toBe("Chapter 17");
  });

  it("sets verse and the letters' sign-offs on lines of their own", () => {
    passageWith("made faces and sang and laughed.\n“Mistress Mary, quite contrary,\nHow does your garden grow?\nWith silver bells, and cockle shells,\nAnd marigolds all in a row.”");
    passageWith("in a nice strong boy voice:\n“Praise God from whom all blessings flow,\nPraise Him all creatures here below,\nPraise Him above ye Heavenly Host,\nPraise Father, Son, and Holy Ghost.\nAmen.”");
    // Each line of Martha's sign-off reopens the letter's quotation (the card closes it, as groupProse does), and
    // the book sets them apart.
    passageWith("“Your loving sister,”\n\n“Martha Phœbe Sowerby.”\n“We’ll put the money in th’ envelope");
    // Susan Sowerby's letter does not reopen its quotation after "“Dear Sir:"; the card that starts at her sign-off
    // reopens it in front, as the chunker does where it cuts a quotation, and her name stays as printed.
    passageWith("“Your obedient servant,\n\nSusan Sowerby.”\nMr. Craven read the letter twice");
    expect(all).not.toContain("\n“Susan Sowerby.”");
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      expect(text, text).toMatch(/[.!?…—;:][’”)]*$/);
      expect(text, text).not.toMatch(/<[a-z/]|&[a-z#0-9]+;|_|\*|\{|\}|\[|\]/);
      expect(text, text).not.toMatch(/[\u2060\u2063]|\n\n\n|^\s|\s$| {2}|\n /);
      expect(text, text).not.toMatch(/^\p{Ll}/u);
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(650);
    }
    // Mrs. Medlock quotes Susan Sowerby quoting what she told her children (“ ‘ “…” ’ ”): the card that cuts
    // the innermost quotation closes and reopens only the outermost.
    expect(texts.filter((text) => count(text, /“/g) !== count(text, /”/g))).toEqual([
      passageWith("Mrs. Medlock smiled. She was fond of Susan Sowerby."),
      passageWith("“No one owns more than his bit of a quarter"),
    ]);
    expect(new Set(texts).size).toBe(texts.length);
    // Every word of the twenty-seven chapters: about 80,300.
    const words = all.split(/\s+/).length;
    expect(words).toBeGreaterThan(80000);
    expect(words).toBeLessThan(80600);
  });
});
