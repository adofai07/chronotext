// A Little Princess (Frances Hodgson Burnett, 1905): checks the built book file directly
// (public/books/a-little-princess.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=a-little-princess --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a section up to
// 650 characters (MERGED_MAX) as the cut parted them: with a line break before a line of verse or a letter's
// and before the paragraph after them, a blank line before a stanza, else with a space.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/a-little-princess.json", import.meta.url), "utf8")) as CompactWork;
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

describe("A Little Princess (a-little-princess)", () => {
  it("is one book of about 1,650 passages before the review", () => {
    expect(book.id).toBe("a-little-princess");
    expect(book.books).toEqual(["A Little Princess"]);
    // 1,644 from the grouping; merging every boundary the review may merge would leave 687.
    expect(texts.length).toBeGreaterThanOrEqual(687);
    expect(texts.length).toBeLessThan(1700);
  });

  it("has its catalog metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/a-little-princess.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("A Little Princess");
    expect(field("author")).toBe("Frances Hodgson Burnett");
    expect(field("language")).toBe("en");
    expect(field("category")).toBe("fairy-tales-kids");
    expect(field("yearLabel")).toBe("1905");
    expect(field("description")).toMatch(/^[A-Z].+\.$/);
    expect(meta).not.toMatch(/englishTitle|credit/);
  });

  it("cites the nineteen chapters by number, in order", () => {
    expect(labels).toEqual(Array.from({ length: 19 }, (_, i) => `Chapter ${i + 1}`));
    expect(book.passages.every(([section], i) => i === 0 || section >= book.passages[i - 1][0])).toBe(true);
    expect(labelOf("The winter was a wretched one.")).toBe("Chapter 13");
  });

  it("runs from the cab in the London fog to Anne at the counter, without the summary, contents or chapter titles", () => {
    expect(texts[0]).toMatch(/^Once on a dark winter's day, when the yellow fog hung so thick and heavy in the streets of London/);
    expect(texts.at(-1)).toMatch(/went out of the shop with the Indian gentleman, and they got into the carriage and drove away\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Summary:", "CONTENTS", "The Diamond Mines Again", "What Melchisedec Heard and Saw", "End of Project", "Gutenberg"]) {
      expect(all, left).not.toContain(left);
    }
    // The transcription's two spaces after a full stop close up.
    expect(texts.filter((text) => / {2}/.test(text))).toEqual([]);
  });

  it("keeps the lines in capitals and sets them apart", () => {
    passageWith("engraved in black letters:\nMISS MINCHIN,\n\nSelect Seminary for Young Ladies.");
    passageWith("THANK you—THANK you—THANK you!\nTHE LITTLE GIRL IN THE ATTIC.\nThe next morning she left this on the little table");
  });

  it("keeps the sentences longer than a card and the short ones groupProse drops", () => {
    expect(passageWith("When, after a long, hard day, in which she had been sent here and there").length).toBeGreaterThan(650);
    expect(texts.filter((text) => text.length > 650)).toHaveLength(1);
    expect(passageWith("The winter was a wretched one.")).toMatch(/^The winter was a wretched one\. There were days on which Sara tramped through snow/);
  });

  it("closes and reopens Becky's speech where a card cuts it", () => {
    // The book's own marks: "'Twarn't … --"'twarn't …; the chunker reads the second as a closing mark.
    // The review may join either card to a neighbour, or the two together ("…doesn't it?" "The missus…").
    expect(passageWith(`"'Twarn't for you, miss," she said hoarsely`)).toMatch(/(?:^|\s)"'Twarn't for you, miss," she said hoarsely to Sara one night when she had crept into the attic—"'twarn't for you, .*doesn't it\?"(?: |$)/);
    expect(passageWith("The missus is more like the head jailer")).toMatch(/(?:^| )"The missus is more like the head jailer.*under the walls\."(?:\s|$)/);
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      expect(text, text).toMatch(/[.!?…—;:]['")]*$/);
      expect(text, text).not.toMatch(/<[a-z/]|&[a-z#0-9]+;|_|\*|\{|\}|\[|\]/);
      expect(text, text).not.toMatch(/[\u2060\u2063]|\n\n\n|^\s|\s$|\n /);
      expect(text, text).not.toMatch(/^\p{Ll}/u);
      expect(text, text).not.toMatch(/^""|""$/);
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(text.length > 650 ? 900 : 650);
    }
    // Straight quotation marks, as typed, always paired on a card.
    expect(texts.filter((text) => count(text, /"/g) % 2 === 1)).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
    // Every word of the nineteen chapters: about 66,200.
    const words = all.split(/\s+/).length;
    expect(words).toBeGreaterThan(65900);
    expect(words).toBeLessThan(66500);
  });
});
