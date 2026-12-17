// Daddy-Long-Legs (Jean Webster, 1912): checks the built book file directly
// (public/books/daddy-long-legs.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=daddy-long-legs --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a section up to
// 650 characters (MERGED_MAX) as the cut parted them: with a line break before a line of verse or a letter's
// and before the paragraph after them, a blank line before a stanza, else with a space.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/daddy-long-legs.json", import.meta.url), "utf8")) as CompactWork;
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

describe("Daddy-Long-Legs (daddy-long-legs)", () => {
  it("is one book of about 950 passages before the review", () => {
    expect(book.id).toBe("daddy-long-legs");
    expect(book.books).toEqual(["Daddy-Long-Legs"]);
    // 941 from the grouping; merging every boundary the review may merge would leave 418.
    expect(texts.length).toBeGreaterThanOrEqual(418);
    expect(texts.length).toBeLessThan(1000);
  });

  it("has its catalog metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/daddy-long-legs.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("Daddy-Long-Legs");
    expect(field("author")).toBe("Jean Webster");
    expect(field("language")).toBe("en");
    expect(field("category")).toBe("fairy-tales-kids");
    expect(field("yearLabel")).toBe("1912");
    expect(field("description")).toMatch(/^[A-Z].+\.$/);
    expect(meta).not.toMatch(/englishTitle|credit/);
  });

  it("cites the opening chapter, then every letter by number with its dateline", () => {
    expect(labels).toHaveLength(103);
    expect(labels.slice(0, 5)).toEqual([
      "Blue Wednesday",
      "Letter 1 · 215 FERGUSSEN HALL, 24th September",
      "Letter 2 · 1st October",
      "Letter 2 · Tuesday",
      "Letter 3 · 10th October",
    ]);
    expect(labels.at(-1)).toBe("Letter 88 · Thursday Morning");
    // Eighty-eight letters in order, some with several days; a letter with no dateline is cited by number.
    const numbers = labels.slice(1).map((label) => Number(/^Letter (\d+)(?: · \S.*)?$/.exec(label)![1]));
    expect([...new Set(numbers)]).toEqual(Array.from({ length: 88 }, (_, i) => i + 1));
    expect(numbers.every((n, i) => i === 0 || n >= numbers[i - 1])).toBe(true);
    expect(new Set(labels).size).toBe(labels.length);
    expect(book.passages.every(([section], i) => i === 0 || section >= book.passages[i - 1][0])).toBe(true);
    // Datelines on several lines, on the salutation's block, or under the signature.
    expect(labels).toContain("Letter 11 · Towards the end of the Christmas vacation. Exact date unknown");
    expect(labels).toContain("Letter 32 · 'STONE GATE', WORCESTER, MASS., 31st December");
    expect(labels).toContain("Letter 62 · 11th February");
    expect(labels).toContain("Letter 61 · Monday, 3rd hour");
    expect(labelOf("Hooray! I'm a Fabian.")).toBe("Letter 61 · Monday, 3rd hour");
    expect(labelOf("I've changed my name.")).toBe("Letter 4 · Wednesday");
    // A day's name alone after a single blank line starts a new day too.
    expect(labelOf("We climbed Sky Hill Monday afternoon.")).toBe("Letter 51 · Wednesday");
    expect(labelOf("The postman has just come with two letters.")).toBe("Letter 54 · Thursday");
    expect(texts.filter((text) => /(?:^|\n)(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day\n/.test(text))).toEqual([]);
  });

  it("runs from Blue Wednesday to the first love-letter, without the title page, dedication or the letters' heading", () => {
    expect(texts[0]).toMatch(/^The first Wednesday in every month was a Perfectly Awful Day—a day to be awaited with dread/);
    expect(texts.at(-1)).toMatch(/And I shall never let you be sorry for a single instant\.\nYours, for ever and ever,\nJudy\nPS\. This is the first love-letter I ever wrote\. Isn't it funny that I know how\?$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["JEAN WEBSTER", "Copyright 1912", "TO YOU", "The Letters of", "Gutenberg"]) {
      expect(all, left).not.toContain(left);
    }
    // The datelines are in the citations, not on the cards.
    for (const dateline of ["215 FERGUSSEN HALL", "Exact date unknown", "STONE GATE", "Monday, 3rd hour", "Thursday Morning"]) {
      expect(all, dateline).not.toContain(dateline);
    }
  });

  it("keeps the closings, and the bare signatures under them where more of the letter follows", () => {
    // A signature that ends a letter (or a day of it) goes: a card would end on it.
    expect(passageWith("Observe with what precision I obey rules")).toMatch(/John Grier Home\.\nYours most respectfully,$/);
    passageWith("I HATE THE JOHN GRIER HOME. I'd rather die than go back.\nYours most truthfully,");
    // A signature that a postscript or a line follows stays, on a line of its own.
    passageWith("Yours ever,\nJudy\nAnswer soon.");
    passageWith("I have the honour of being,\nYour special correspondent from the front,\nJ. Abbott\nPS. I know I'm not to expect any letters in return");
    passageWith("three looking-glasses in the room.\nA Friend\nPS. This is one of those wicked anonymous letters you read about in novels.");
    // Under a paragraph of running text, the name still starts a line.
    passageWith("I'm afraid your secretary might open the letter.\nJudy\nPS. I'm very unhappy.");
    expect(count(all, /(?:^|\n)(?:Judy|Jerusha Abbott|Judy Abbott|Votre Judy|J\. Abbott|\(Miss\) Jerusha Abbott|A Friend)\n/g)).toBe(29);
    // No closing runs straight into a postscript.
    expect(texts.filter((text) => /,\nPS\b/.test(text))).toEqual([]);
    // A signature with a stop of its own stays.
    passageWith("Yours ever,\nJudy Abbott\n(Nee Jerusha.)");
    passageWith("Ablative Absolute.\nYours—in evident haste\nJ. A.");
    for (const text of texts) expect(text, text).not.toMatch(/(?:^|\n)(?:Judy|Jerusha Abbott|Judy Abbott|Votre Judy|J\. Abbott|\(Miss\) Jerusha Abbott|A Friend)$/);
    // "PS." and the heads of Judy's numbered news ("1st.", "2nd.") never stand alone at the end of a card.
    expect(texts.filter((text) => /(?:PS|\d(?:st|nd|rd|th))\.$/.test(text))).toEqual([]);
    passageWith("I'm an AUTHOR. 2nd. A letter from the college secretary.");
    expect(count(all, /(?:^|\n)PS\. /g)).toBeGreaterThan(20);
  });

  it("keeps Judy's capitals, notices, verse and exclamation marks", () => {
    passageWith("You never answered my question and it was very important.\nARE YOU BALD?\nI have it planned exactly what you look like");
    passageWith("what does he look like? R.S.V.P.");
    passageWith("LATEST WAR BULLETIN!\n\nNews from the Scene of Action.\nAt the fourth watch on Thursday the 13th of November");
    passageWith("He can just say:\nMr. Smith is quite bald,\n\nor\n\nMr. Smith is not bald,\n\nor\n\nMr. Smith has white hair.");
    passageWith("Je-ru-sha Ab-bott\nYou are wan-ted\nIn the of-fice,\nAnd I think you'd\nBetter hurry up!\nTommy Dillon, who had joined the choir");
    // The clock striking twelve keeps its spaced marks.
    passageWith("! ! ! ! ! ! ! ! ! ! ! ! That's the clock in the chapel tower striking twelve.");
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      // A letter's closing ends on a comma, as the corpus tests allow a sign-off to.
      expect(text, text).toMatch(/[.!?…—;:,]['")]*$/);
      expect(text, text).not.toMatch(/<[a-z/]|&[a-z#0-9]+;|_|\*|\{|\}|\[|\]/);
      expect(text, text).not.toMatch(/[\u2060\u2063]|\n\n\n|^\s|\s$| {2}|\n /);
      expect(text, text).not.toMatch(/^\p{Ll}/u);
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(650);
    }
    // Speech is in single marks; the few double ones are paired.
    expect(texts.filter((text) => count(text, /"/g) % 2 === 1)).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
    // Every word of the chapter and the letters, without the datelines and the 41 signatures that end a letter or
    // a day of it: about 36,650.
    const words = all.split(/\s+/).length;
    expect(words).toBeGreaterThan(36550);
    expect(words).toBeLessThan(36750);
  });
});
