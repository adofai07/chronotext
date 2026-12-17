// Anne of Green Gables (L. M. Montgomery, 1908): checks the built book file directly
// (public/books/anne-of-green-gables.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=anne-of-green-gables --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a section up to
// 650 characters (MERGED_MAX) as the cut parted them: with a line break before a line of verse or a letter's
// and before the paragraph after them, a blank line before a stanza, else with a space.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/anne-of-green-gables.json", import.meta.url), "utf8")) as CompactWork;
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

describe("Anne of Green Gables (anne-of-green-gables)", () => {
  it("is one book of about 2,150 passages before the review", () => {
    expect(book.id).toBe("anne-of-green-gables");
    expect(book.books).toEqual(["Anne of Green Gables"]);
    // 2,150 from the grouping; merging every boundary the review may merge would leave 1,134.
    expect(texts.length).toBeGreaterThanOrEqual(1134);
    expect(texts.length).toBeLessThan(2200);
  });

  it("has its catalog metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/anne-of-green-gables.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("Anne of Green Gables");
    expect(field("author")).toBe("L. M. Montgomery");
    expect(field("language")).toBe("en");
    expect(field("category")).toBe("novels");
    expect(field("yearLabel")).toBe("1908");
    expect(field("description")).toMatch(/^[A-Z].+\.$/);
    expect(meta).not.toMatch(/englishTitle|credit/);
  });

  it("cites the thirty-eight chapters by number, in order", () => {
    expect(labels).toEqual(Array.from({ length: 38 }, (_, i) => `Chapter ${i + 1}`));
    expect(book.passages.every(([section], i) => i === 0 || section >= book.passages[i - 1][0])).toBe(true);
    expect(labelOf("MARILLA came briskly forward as Matthew opened the door.")).toBe("Chapter 3");
  });

  it("runs from Mrs. Rachel Lynde's hollow to “God's in his heaven”, without the contents or chapter titles", () => {
    // The opening sentence (831 characters) keeps a card of its own: groupProse would leave it out.
    expect(texts[0]).toMatch(/^MRS\. Rachel Lynde lived just where the Avonlea main road dipped down into a little hollow,.*the whys and wherefores thereof\.$/);
    expect(texts[0].length).toBe(831);
    expect(texts.at(-1)).toMatch(/“‘God’s in his heaven, all’s right with the world,’” whispered Anne softly\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Table of Contents", "By Lucy Maud Montgomery", "Mrs. Rachel Lynde Is Surprised", "The Reaper Whose Name Is Death", "Gutenberg"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets verse and the girls' sign-offs on lines of their own", () => {
    passageWith("sloped away in the distance to horizon mists of pearl and purple; while\n“The little birds sang as if it were\nThe one day of summer in all the year.”");
    passageWith("the following effusion:\n“TO ANNE”\n\n“When twilight drops her curtain down\nAnd pins it with a star");
    passageWith("But as,\nThe Cæsar’s pageant shorn of Brutus’ bust\nDid but of Rome’s best son remind her more,\nso the marked absence");
    passageWith("When you look at it remember\nYour true friend,\nDiana Barry.”");
    passageWith("although much improoved.\nYours until death us do part\nAnne or Cordelia Shirley.");
    passageWith("P.S. I shall sleep with your letter under my pillow tonight.\n\nA. or C.S.\nMarilla pessimistically expected more trouble");
    expect(count(all, /\n/g)).toBeGreaterThan(25);
  });

  it("closes the quotation the transcription lost in Diana's note", () => {
    passageWith("“Dear Anne,” ran the former, “Mother says I’m not to play with you or talk to you even in school.");
    expect(all).not.toContain("“Dear Anne, ran the former");
  });

  it("keeps the sentences longer than a card", () => {
    // The opening and the porch-wall gossip on cards of their own; the Debating Club's concert (923 characters) cut at its clauses.
    expect(texts.filter((text) => text.length > 650).map((text) => text.slice(0, 20))).toEqual(["MRS. Rachel Lynde li", "Charlie Sloane’s nam"]);
    passageWith("When Prissy Andrews, attired in a new pink-silk waist");
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).length).toBeLessThanOrEqual(1);
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      // A sentence too long for a card may be cut after a comma (the corpus tests count that as a clause).
      expect(text, text).toMatch(/(?:[.!?…—;:,]|\])[’”)]*$/);
      expect(text, text).not.toMatch(/<[a-z/]|&[a-z#0-9]+;|_|\*|\{|\}/);
      expect(text, text).not.toMatch(/[\u2060\u2063]|\n\n\n|^\s|\s$| {2}|\n /);
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(text.length > 650 ? 900 : 650);
    }
    expect(texts.filter((text) => count(text, /“/g) !== count(text, /”/g))).toEqual([]);
    // The one bracket is the book's own: “Dearest Diana” [wrote Anne], “Here it is Tuesday night…
    expect(texts.filter((text) => /\[|\]/.test(text))).toEqual([passageWith("“Dearest Diana” [wrote Anne], “Here it is Tuesday night")]);
    expect(texts.filter((text) => /,$/.test(text)).length).toBeLessThanOrEqual(2);
    expect(new Set(texts).size).toBe(texts.length);
    // Every word of the thirty-eight chapters: about 102,000.
    const words = all.split(/\s+/).length;
    expect(words).toBeGreaterThan(101500);
    expect(words).toBeLessThan(102500);
  });
});
