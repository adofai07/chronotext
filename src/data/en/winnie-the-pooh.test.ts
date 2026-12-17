// Winnie-the-Pooh (A. A. Milne, 1926) and The House at Pooh Corner (1928): checks the built book file
// directly (public/books/winnie-the-pooh.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=winnie-the-pooh --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a section up to
// 650 characters (MERGED_MAX) as the cut parted them: with a line break before a line of verse or a letter's
// and before the paragraph after them, a blank line before a stanza, else with a space.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/winnie-the-pooh.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** "<book> · <section>" of the passage containing `needle`. */
const citationOf = (needle: string) => {
  passageWith(needle);
  const [bookIndex, label] = book.sections[book.passages.find(([, , text]) => text.includes(needle))![0]];
  return `${book.books[bookIndex]} · ${label}`;
};
const CHAPTERS = Array.from({ length: 10 }, (_, i) => `Chapter ${i + 1}`);

describe("Winnie-the-Pooh (winnie-the-pooh)", () => {
  it("is two books of about 1,340 passages before the review", () => {
    expect(book.id).toBe("winnie-the-pooh");
    expect(book.books).toEqual(["Winnie-the-Pooh", "The House at Pooh Corner"]);
    // 1,340 from the grouping; merging every boundary the review may merge would leave 491.
    expect(texts.length).toBeGreaterThanOrEqual(491);
    expect(texts.length).toBeLessThan(1400);
  });

  it("has its catalog metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/winnie-the-pooh.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("Winnie-the-Pooh (Complete Duology)");
    expect(field("author")).toBe("A. A. Milne");
    expect(field("language")).toBe("en");
    expect(field("category")).toBe("fairy-tales-kids");
    expect(field("yearLabel")).toBe("1926 / 1928");
    expect(field("description")).toMatch(/^[A-Z].+\.$/);
    expect(meta).not.toMatch(/englishTitle|credit/);
  });

  it("cites each book's opening and ten chapters, in order", () => {
    expect(book.sections).toEqual([
      [0, "Introduction"],
      ...CHAPTERS.map((label) => [0, label]),
      [1, "Contradiction"],
      ...CHAPTERS.map((label) => [1, label]),
    ]);
    expect(book.passages.every(([section], i) => i === 0 || section >= book.passages[i - 1][0])).toBe(true);
    expect(citationOf("Here is Edward Bear, coming downstairs now, bump, bump, bump")).toBe("Winnie-the-Pooh · Chapter 1");
    expect(citationOf("One day when Pooh Bear had nothing else to do")).toBe("The House at Pooh Corner · Chapter 1");
  });

  it("runs from the Introduction to the enchanted place, without the publishers' pages, dedications, contents or titles", () => {
    expect(texts[0]).toMatch(/^If you happen to have read another book about Christopher Robin, you may remember that he once had a swan/);
    expect(texts.at(-1)).toMatch(/in that enchanted place on the top of the Forest, a little boy and his Bear will always be playing\.$/);
    // The first book ends with Christopher Robin taking Pooh up to his bath.
    const firstBook = book.passages.filter(([section]) => book.sections[section][0] === 0);
    expect(firstBook.at(-1)![2]).toMatch(/I heard Winnie-the-Pooh—bump, bump, bump—going up the stairs behind him\.$/);
    expect(citationOf("An introduction is to introduce people")).toBe("The House at Pooh Corner · Contradiction");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of [
      "McCLELLAND",
      "Printed in Canada",
      "E. P. DUTTON",
      "HAND IN HAND WE COME",
      "You gave me Christopher Robin",
      "CONTENTS",
      "IN WHICH",
      "WINNIE-THE-POOH",
      "BOOKS FOR BOYS AND GIRLS",
      "Transcriber",
      "Gutenberg",
    ]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the hums, songs, notices and messages on lines of their own", () => {
    passageWith("It went like this:\nIsn't it funny\nHow a bear likes honey?\nBuzz! Buzz! Buzz!\nI wonder why he does?");
    passageWith("The more it snows\n(Tiddely pom),\nThe more it goes\n(Tiddely pom),");
    passageWith("Underneath the knocker there was a notice which said:\nPLES RING IF AN RNSER IS REQIRD.");
    passageWith("This is what it said:\nGON OUT\nBACKSON\nBISY\nBACKSON.");
    passageWith("So Owl wrote ... and this is what he wrote:\nHIPY PAPY BTHUTHDTH THUTHDA BTHUTHDY.\nPooh looked on admiringly.");
    passageWith("NORTH POLE\n\nDISCOVERED BY POOH\n\nPOOH FOUND IT.\nThen they all went home again.");
    // A stanza stays whole on one card.
    passageWith("On Tuesday, when it hails and snows,\nThe feeling on me grows and grows\nThat hardly anybody knows\nIf those are these or these are those.");
    // Rabbit's plan: each item starts a line, its own lines joined, its number and label with its first sentence
    // and its cross-reference with its last, so that no card ends on a label or starts with "(See 1.)".
    passageWith("PLAN TO CAPTURE BABY ROO\n1. General Remarks. Kanga runs faster than any of Us, even Me.");
    passageWith("2. More General Remarks. Kanga never takes her eye off Baby Roo, except when he's safely buttoned up in her pocket.");
    passageWith("because Kanga runs faster than any of Us, even Me. (See 1.)");
    expect(texts.filter((text) => /(?:^|\n)\d+\.$|(?:Remarks|Therefore|Thought)\.$/.test(text) || text.startsWith("(See"))).toEqual([]);
    expect(count(all, /\n/g)).toBeGreaterThan(300);
  });

  it("reads the layouts that are pictures in print", () => {
    // Piglet's thought, printed bouncing over three lines, in the order it is read.
    passageWith("at the bottom of Kanga's pocket,\n\"If this is flying I shall never really take to it.\"");
    // Lines of marks the junk filter would drop: Piglet's fall and the answers to Pooh's umbrella. The book
    // prints "BANG!!!???***!!!"; the asterisks go with the cleaning, and cannot stay, as the corpus tests take
    // "***" in any passage for Gutenberg's boilerplate.
    expect(passageWith("BANG!!!???!!!")).toMatch(/(?:^|\s)BANG!!!\?\?\?!!! Piglet lay there, wondering what had happened\./);
    passageWith(`"We might go in your umbrella," said Pooh. "?" "We might go in your umbrella," said Pooh. "? ?"`);
    passageWith(`"!!!!!!" For suddenly Christopher Robin saw that they might.`);
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      // A sentence too long for a card may be cut after a comma (the corpus tests count that as a clause):
      // the Flood's "rather like this sentence" runs to 1,000 characters.
      expect(text, text).toMatch(/[.!?…—;:,]['")]*$/);
      expect(text, text).not.toMatch(/<[a-z/]|&[a-z#0-9]+;|_|\*|\{|\}|\[|\]/);
      expect(text, text).not.toMatch(/[\u2060\u2063]|\n\n\n|^\s|\s$| {2}|\n /);
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(text.length > 650 ? 900 : 650);
    }
    // One sentence longer than a card (Rabbit's busy morning) keeps a card of its own; three are cut at a clause.
    expect(texts.filter((text) => text.length > 650)).toHaveLength(1);
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).length).toBeLessThanOrEqual(2);
    // Straight quotation marks, as typed. The first verse of "Lines Written by a Bear of Very Little Brain"
    // reopens its speech on each line ("Now is it true, … / "That what is which …?"), as printed. The boundary
    // review may join the next verse to it, after the stanza gap.
    expect(texts.filter((text) => count(text, /"/g) % 2 === 1)).toEqual([passageWith("LINES WRITTEN BY A BEAR OF VERY LITTLE BRAIN")]);
    expect(passageWith("LINES WRITTEN BY A BEAR OF VERY LITTLE BRAIN")).toMatch(/\n"Now is it true, or is it not,\n"That what is which and which is what\?"(?: |\n\n|$)/);
    expect(new Set(texts).size).toBe(texts.length);
    // Every word of both books: about 48,200.
    const words = all.split(/\s+/).length;
    expect(words).toBeGreaterThan(47900);
    expect(words).toBeLessThan(48500);
  });
});
