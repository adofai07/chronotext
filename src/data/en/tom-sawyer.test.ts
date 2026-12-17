// The Adventures of Tom Sawyer (Mark Twain, 1876): checks the built book file directly
// (public/books/tom-sawyer.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=tom-sawyer --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a section up to
// 650 characters (MERGED_MAX) as the cut parted them: with a line break before a line of verse or a letter's
// and before the paragraph after them, a blank line before a stanza, else with a space.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/tom-sawyer.json", import.meta.url), "utf8")) as CompactWork;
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

describe("The Adventures of Tom Sawyer (tom-sawyer)", () => {
  it("is one book of about 1,750 passages before the review", () => {
    expect(book.id).toBe("tom-sawyer");
    expect(book.books).toEqual(["The Adventures of Tom Sawyer"]);
    // 1,747 from the grouping; merging every boundary the review may merge would leave 740.
    expect(texts.length).toBeGreaterThanOrEqual(740);
    expect(texts.length).toBeLessThan(1800);
  });

  it("has its catalog metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/tom-sawyer.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("The Adventures of Tom Sawyer");
    expect(field("author")).toBe("Mark Twain");
    expect(field("language")).toBe("en");
    expect(field("category")).toBe("novels");
    expect(field("yearLabel")).toBe("1876");
    expect(field("description")).toMatch(/^[A-Z].+\.$/);
    expect(meta).not.toMatch(/englishTitle|credit/);
  });

  it("cites the thirty-five chapters and the Conclusion, in order", () => {
    expect(labels).toEqual([...Array.from({ length: 35 }, (_, i) => `Chapter ${i + 1}`), "Conclusion"]);
    expect(book.passages.every(([section], i) => i === 0 || section >= book.passages[i - 1][0])).toBe(true);
  });

  it("runs from “Tom!” to the Conclusion, without the Preface, the contents or Twain's footnotes", () => {
    // The opening's short lines are kept: groupProse would drop them as too short for a card of their own.
    expect(texts[0]).toMatch(/^“Tom!” No answer\. “TOM!” No answer\. “What’s gone with that boy, I wonder\? You TOM!” No answer\./);
    expect(texts.at(-1)).toMatch(/therefore it will be wisest not to reveal any of that part of their lives at present\.$/);
    expect(labelOf("So endeth this chronicle.")).toBe("Conclusion");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of [
      "Most of the adventures recorded in this book really occurred",
      "HARTFORD, 1876",
      "Y-o-u-u Tom",
      "Comfortable Once More",
      "Southwestern for",
      "If Mr. Harbison owned a slave named Bull",
      "Prose and Poetry, by a Western Lady",
      "Gutenberg",
    ]) {
      expect(all, left).not.toContain(left);
    }
    // The footnote mark after Bull Harbison's name goes with the note.
    expect(passageWith("It’s Bull Harbison.”")).not.toMatch(/\*|\[/);
  });

  it("keeps Twain's bracketed asides and the composition's title", () => {
    expect(passageWith("[Both brothers were imaginary.]")).toMatch(/he can throw him over that fence, too\.” \[Both brothers were imaginary\.\]/);
    passageWith("[Applausive titter.]");
    expect(count(all, /\[Groan\.\]/g)).toBe(2);
    // The title opens a quotation that the stanza reopens; the card closes it, as groupProse does for a speech.
    passageWith("Two stanzas of it will do: “A MISSOURI MAIDEN’S FAREWELL TO ALABAMA”\n“Alabama, goodbye! I love thee well!\nBut yet for a while do I leave thee now!");
  });

  it("sets verse on lines of its own", () => {
    // The hymn's stepped line ends are joined back to their lines; the two lines are two blocks in the book.
    passageWith("plunged down as if from a spring-board:\nShall I be car-ri-ed toe the skies, on flow’ry beds of ease,\n\nWhilst others fight to win the prize, and sail thro’ blood-y seas?\nHe was regarded as a wonderful reader.");
    passageWith("and say:\n‘Barley-corn, barley-corn, injun-meal shorts,\nSpunk-water, spunk-water, swaller these warts,’\nand then walk away quick");
    passageWith("“Huck Finn and Tom Sawyer swears they will keep mum about This and\nThey wish They may Drop down dead in Their Tracks if They ever Tell\nand Rot.”");
    passageWith("began to read in a measured, solemn tone:\nA VISION\nDark and tempestuous was night.");
    // A stanza stays whole on one card, though a line holds two sentences ("Alabama, goodbye! I love thee well!").
    passageWith("“Yet shame I not to bear an o’erfull heart,\nNor blush to turn behind my tearful eyes;");
    expect(count(all, /\n/g)).toBeGreaterThan(25);
  });

  it("keeps the lines of the story that start like a transcriber's credit", () => {
    // The boilerplate cleaning takes a credit only where Gutenberg sets one, first after the START marker; taken
    // for one, Tom's whistling would lose ninety-six words and run "a sort of liquid warble, The summer evenings…".
    passageWith("a sort of liquid warble, produced by touching the tongue to the roof of the mouth");
    passageWith("the advantage was with the boy, not the astronomer.");
    passageWith("an effect patiently and laboriously produced by the young men by sitting with their toes pressed against a wall");
    expect(all).not.toContain("warble, The summer");
  });

  it("keeps the sentences longer than a card", () => {
    // Two on cards of their own (the 0.2% the corpus allows over 650 characters), five cut at their clauses.
    expect(texts.filter((text) => text.length > 650)).toHaveLength(2);
    expect(passageWith("He went on listening, and gathered by odds and ends").length).toBeLessThanOrEqual(900);
    expect(passageWith("This superintendent was a slim creature of thirty-five")).toMatch(/when a side view was required;$/);
    expect(passageWith("his chin was propped on a spreading cravat")).toMatch(/^his chin was propped/);
    passageWith("for the oppressed millions groaning under the heel of European monarchies");
    // Only the cut sentences open a passage in lower case.
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).length).toBeLessThanOrEqual(5);
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      // A sentence too long for a card may be cut after a comma (the corpus tests count that as a clause).
      expect(text, text).toMatch(/(?:[.!?…—;:,]|\])[’”)]*$/);
      expect(text, text).not.toMatch(/<[a-z/]|&[a-z#0-9]+;|_|\*|\{|\}|\[(?:Illustration|Footnote|\*)/);
      expect(text, text).not.toMatch(/[\u2060\u2063]|\n\n\n|^\s|\s$| {2}|\n /);
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(text.length > 650 ? 900 : 650);
    }
    expect(texts.filter((text) => count(text, /“/g) !== count(text, /”/g))).toEqual([]);
    expect(texts.filter((text) => /,$/.test(text)).length).toBeLessThanOrEqual(5);
    expect(new Set(texts).size).toBe(texts.length);
    // Every word of the thirty-five chapters and the Conclusion: about 69,700 (96 fewer without the
    // whistling paragraph, which this range catches).
    const words = all.split(/\s+/).length;
    expect(words).toBeGreaterThan(69600);
    expect(words).toBeLessThan(69750);
  });
});
