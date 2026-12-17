// Little Women (Louisa May Alcott, 1868–1869), both parts: checks the built book file directly
// (public/books/little-women.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=little-women --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a section up to
// 650 characters (MERGED_MAX) as the cut parted them: with a line break before a line of verse or a letter's
// and before the paragraph after them, a blank line before a stanza, else with a space.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/little-women.json", import.meta.url), "utf8")) as CompactWork;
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
const roman = (n: number) =>
  [[40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].reduce((out, [value, numeral]) => {
    while (n >= (value as number)) {
      out += numeral;
      n -= value as number;
    }
    return out;
  }, "");

describe("Little Women (little-women)", () => {
  it("is one book of about 4,300 passages before the review", () => {
    expect(book.id).toBe("little-women");
    expect(book.books).toEqual(["Little Women"]);
    // 4,284 from the grouping; merging every boundary the review may merge would leave 1,966.
    expect(texts.length).toBeGreaterThanOrEqual(1966);
    expect(texts.length).toBeLessThan(4400);
  });

  it("has its catalog metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/little-women.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("Little Women");
    expect(field("author")).toBe("Louisa May Alcott");
    expect(field("language")).toBe("en");
    expect(field("category")).toBe("novels");
    expect(field("yearLabel")).toBe("1868 / 1869");
    expect(field("description")).toMatch(/^[A-Z].+\.$/);
    expect(meta).not.toMatch(/englishTitle|credit/);
  });

  it("cites the forty-seven chapters under their parts, in order", () => {
    // The chapters are numbered through both parts: Part First is I–XXIII, Part Second XXIV–XLVII.
    expect(labels).toEqual(Array.from({ length: 47 }, (_, i) => `${i < 23 ? "Part First" : "Part Second"} · Chapter ${roman(i + 1)}`));
    expect(book.passages.every(([section], i) => i === 0 || section >= book.passages[i - 1][0])).toBe(true);
    expect(labelOf(`domestic drama called "LITTLE WOMEN."`)).toBe("Part First · Chapter XXIII");
    expect(labelOf("In order that we may start afresh, and go to Meg's wedding")).toBe("Part Second · Chapter XXIV");
  });

  it("runs from the Christmas without presents to Marmee's blessing, without the Preface, contents, titles or lists", () => {
    expect(texts[0]).toMatch(/^"Christmas won't be Christmas without any presents," grumbled Jo, lying on the rug\./);
    expect(texts.at(-1)).toMatch(/"O, my girls, however long you may live, I never can wish you a greater happiness than this!"$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of [
      "Go then, my little Book",
      "Adapted from JOHN BUNYAN",
      "FRANK T. MERRILL",
      "Tail-piece",
      "PLAYING PILGRIMS",
      "AUNT MARCH SETTLES THE QUESTION",
      "The Second Part",
      "Part First",
      "Louisa M. Alcott's Writings",
      "LITTLE, BROWN",
      "12mo",
      "Transcriber",
      "Illustration",
      "Gutenberg",
    ]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets verse, the Pickwick Portfolio and the letters' greetings and signatures on lines of their own", () => {
    passageWith(`The Pickwick Portfolio.\n\nMAY 20, 18—\n\nPoet's Corner.\n\nANNIVERSARY ODE.`);
    passageWith("Again we meet to celebrate\nWith badge and solemn rite,\nOur fifty-second anniversary,\nIn Pickwick Hall, to-night.\n\nWe all are here in perfect health,");
    passageWith("WEEKLY REPORT.\n\nMeg—Good.\nJo—Bad.\nBeth—Very good.\nAmy—Middling.");
    passageWith(`"Here lies Pip March,\nWho died the 7th of June;\nLoved and lamented sore,\nAnd not forgotten soon."`);
    // A sentence wrapped short in a letter, and the opening of Amy's will, read as prose.
    passageWith(`"'You haf a fine day to make your walk. Bon voyage, mademoiselle.'"`);
    passageWith(`"I, Amy Curtis March, being in my sane mind, do give and bequeethe all my earthly property—viz. to wit:—namely"`);
    passageWith(`there's a good fellow!\n"In a tearing hurry,\nYours ever, LAURIE."`);
    // A sign-off whose lines each reopen the letter's quotation; the card closes them, as groupProse does.
    passageWith(`"Your affectionate daughter,"\n"AMY CURTIS MARCH."`);
    expect(count(all, /\n/g)).toBeGreaterThan(300);
  });

  it("keeps the line of Chapter XI that starts like a transcriber's credit", () => {
    // The boilerplate cleaning takes a credit only where Gutenberg sets one, first after the START marker; taken
    // for one, this line would go with about 300 words of the girls' week of play ("state of things was No one…").
    passageWith(`uncomfortable state of things was produced by the "resting and revelling" process.`);
    passageWith("Satan found plenty of mischief for the idle hands to do.");
    passageWith("Amy fared worst of all, for her resources were small;");
    passageWith("to try the patience of a Boaz");
    expect(all).not.toContain("state of things was No one");
    expect(labelOf("Satan found plenty of mischief")).toBe("Part First · Chapter XI");
  });

  it("reads the bracketed witnesses to Amy's will and keeps Laurie's run-on line", () => {
    expect(passageWith(`"Witnesses: ESTELLE VALNOR,\nTHEODORE LAURENCE."`)).toMatch(/\nThe last name was written in pencil/);
    expect(all).not.toMatch(/[{}]/);
    passageWith(`"Nice little boy, but rather a short Pole to support"\n"'A daughter of the gods,\nDivinely tall, and most divinely fair,'"\nwas all the satisfaction she got, however.`);
  });

  it("keeps the sentences longer than a card and the letters' datelines", () => {
    // Jo's first story in print, Amy's calls, the Tudors and Beth's last weeks: each on a card of its own.
    expect(texts.filter((text) => text.length > 650).map((text) => text.slice(0, 24))).toEqual([
      "Dear me, how delighted t",
      "While Amy dressed, she i",
      "Mr. Tudor's uncle had ma",
      "The feeble fingers were ",
    ]);
    expect(texts.filter((text) => /^\p{Ll}/u.test(text))).toEqual([]);
    passageWith(`"LONDON."\n"DEAREST PEOPLE,—" "Here I really sit at a front window of the Bath Hotel, Piccadilly.`);
    // A dateline and greeting join the letter they lead into.
    expect(passageWith(`"NEW YORK, November."\n\n"DEAR MARMEE AND BETH,—"`)).toMatch(/BETH,—" "I'm going to write you a regular volume/);
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      // The Pickwick Portfolio's editor closes a note in brackets: "[The above is a manly and handsome acknowledgment…]".
      expect(text, text).toMatch(/(?:[.!?…—;:]|\])['")]*$/);
      expect(text, text).not.toMatch(/<[a-z/]|&[a-z#0-9]+;|_|\*|\{|\}|\[(?:Illustration|Footnote)/);
      expect(text, text).not.toMatch(/[\u2060\u2063]|\n\n\n|^\s|\s$| {2}|\n /);
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(text.length > 650 ? 900 : 650);
    }
    // Straight quotation marks, as typed. Three cards of the letters in Part Second keep the book's own uneven
    // marks: Mr. Laurence's note opening each paragraph, Amy's London letter, and her "VOTRE AMIE." under which
    // the next letter starts with its greeting and dateline on one line.
    expect(texts.filter((text) => count(text, /"/g) % 2 === 1)).toEqual([
      passageWith(`"The little girls are all well; Beth and my boy report daily;`),
      passageWith(`"Aunt is tapping on the wall for the third time, so I must stop.`),
      passageWith(`VOTRE AMIE."`),
    ]);
    // Jo quotes Mr. Bhaer quoting his "so kind ladies" in her journal: three levels of marks in two styles.
    expect(texts.filter((text) => /""/.test(text))).toEqual([passageWith("he will think his buttons grow out new when they fall")]);
    expect(new Set(texts).size).toBe(texts.length);
    // Every word of both parts: about 186,000 (300 fewer without the end of Chapter XI's "resting and
    // revelling" paragraph, which this range catches).
    const words = all.split(/\s+/).length;
    expect(words).toBeGreaterThan(185850);
    expect(words).toBeLessThan(186100);
  });
});
