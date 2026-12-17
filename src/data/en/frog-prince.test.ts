// The Frog Prince (the Brothers Grimm's "The Frog-Prince", from Gutenberg #2591): checks the built book
// file directly (public/books/frog-prince.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=frog-prince --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/frog-prince.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/en/frog-prince.mjs", import.meta.url), "utf8");
const meta = (key: string) => source.match(new RegExp(`^  ${key}: "([^"]*)",$`, "m"))?.[1];
const texts = book.passages.map(([, , text]) => text);
// The boundary review may merge neighbouring passages of a stage, joining them with a space (so `all`
// reads the same), up to 650 characters; the checks hold before and after it (checked against simulated
// merges from none to all), except the corpus's bounds on the median (60–360 characters) and on how
// near 0 and 100 the first and last passages sit (4), which fail if it joins most of the tale, or
// joins the first or last few passages into one long one.
const all = texts.join(" ");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A short tale has no chapters, so sections name the stage of the story (as for cinderella and snow-white). */
const STAGES = ["Beginning", "Early", "Middle", "Late", "Finale"];
/** The corpus rules (src/data/books.test.ts): no Gutenberg boilerplate or markup, and complete sentences. */
const BOILERPLATE = /project gutenberg|gutenberg\.org|\bebook\b|start of (the|this) project|end of (the|this) project|\*\*\*/i;
const MARKUP = /\[Illustration|\[Footnote|_\w|\{|\}|<\/?[a-z][^>]*>|&(nbsp|amp|quot|lt|gt|#\d+);|\bNOTE \d+\.|\bNOTES?\.—/;
const COMPLETE = /(?:[.!?…—―;:]|\])[\s'"’”)\]*_]*$/;
/** The frog's verse at the door, four lines in the text, read as one line on a card. */
const VERSE =
  "said: ‘Open the door, my princess dear, Open the door to thy true love here! " +
  "And mind the words that thou and I said By the fountain cool, in the greenwood shade.’";

describe("The Frog Prince (frog-prince)", () => {
  it("is one book, the whole tale", () => {
    expect(book.id).toBe("frog-prince");
    expect(book.books).toEqual(["The Frog Prince"]);
    // 35 before the review; merging every boundary it may merge would leave 12.
    expect(texts.length).toBeGreaterThanOrEqual(12);
    expect(texts.length).toBeLessThanOrEqual(35);
    // Every word from under the heading to the next one (CAT AND MOUSE IN PARTNERSHIP).
    expect(all.split(/\s+/)).toHaveLength(1192);
  });

  it("has the catalog metadata the English interface shows", () => {
    expect(meta("title")).toBe("The Frog Prince");
    expect(meta("language")).toBe("en");
    // The translation the collection credits.
    expect(meta("author")).toBe("Brothers Grimm · tr. Edgar Taylor & Marian Edwardes");
    expect(meta("category")).toBe("fairy-tales-kids");
    expect(meta("yearLabel")).toBe("1812");
    // The description names the tale by the text's own heading, as cinderella's does ("Grimms' 'Ashputtel'").
    expect(meta("description")).toBe("Grimms' 'The Frog-Prince': the golden ball in the spring, the frog's knock at the door and three nights on the princess's pillow.");
    // Cut from the Grimm collection that cinderella, snow-white and hansel-and-gretel come from.
    expect(source).toContain("gutenberg: 2591");
    expect(source).toContain('kind: "tale"');
    expect(source).toContain("start: /^THE FROG-PRINCE$/");
  });

  it("cites every passage by the stage of the story", () => {
    expect(book.sections).toEqual(STAGES.map((stage) => [0, stage]));
    // Stages follow the story: each passage is in its own stage or the next one.
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order[0]).toBe(0);
    expect(order.at(-1)).toBe(STAGES.length - 1);
    // A short tale: at least 18 passages' worth, counting the text as passages of 200 characters at least.
    expect(Math.max(texts.length, all.length / 200)).toBeGreaterThanOrEqual(18);
  });

  it("opens on the tale's first sentence and closes on the prince's kingdom", () => {
    // The first and last passages, or the first and last of a run the review joined into them.
    expect(`${texts[0]} `.startsWith("One fine evening a young princess put on her bonnet and clogs, and went out to take a walk by herself in a wood; ")).toBe(true);
    expect(` ${texts.at(-1)}`.endsWith(" for the prince’s kingdom, which they reached safely; and there they lived happily a great many years.")).toBe(true);
    // A passage sits at its midpoint, so a short tale starts and ends a little way from 0 and 100.
    const percents = book.passages.map(([, percent]) => percent);
    expect(percents[0]).toBeLessThanOrEqual(4);
    expect(percents.at(-1)).toBeGreaterThanOrEqual(96);
    expect(percents.at(-1)).toBeLessThanOrEqual(100);
    expect(percents.every((percent, i) => i === 0 || percent >= percents[i - 1])).toBe(true);
  });

  it("keeps Taylor and Edwardes's text as the collection prints it", () => {
    expect(all).not.toContain("FROG-PRINCE");
    // The frog wakes a prince after three nights on her pillow (he is not thrown against the wall).
    passageWith("And the third night he did the same.");
    passageWith("instead of the frog, a handsome prince, gazing on her with the most beautiful eyes she had ever seen");
    // Faithful Heinrich rides behind the coach.
    passageWith("behind the coach rode the prince’s servant, faithful Heinrich");
    // The frog's call after her ends on a comma before "But", as printed.
    passageWith("‘Stay, princess, and take me with you as you said,’ But she did not stop to hear a word.");
    // Dashes read as dashes.
    expect(all).not.toContain("--");
    passageWith("she heard a strange noise—tap, tap—plash, plash—as if something was coming up the marble staircase");
  });

  it("reads the frog's verse whole, with the words that bring it in, all three times", () => {
    expect(all.split(VERSE)).toHaveLength(4);
    for (const text of texts.filter((t) => t.includes("Open the door, my princess dear"))) expect(text).toContain(VERSE);
    passageWith(`there was a gentle knock at the door, and a little voice cried out and ${VERSE}`);
    passageWith(`While she was speaking the frog knocked again at the door, and ${VERSE}`);
    passageWith(`and the frog came once more, and ${VERSE}`);
  });

  it("keeps every passage whole: no markup, balanced quotation marks, complete sentences, no repeats", () => {
    const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
    for (const text of texts) {
      expect(text, text.slice(0, 60)).not.toMatch(BOILERPLATE);
      expect(text, text.slice(0, 60)).not.toMatch(MARKUP);
      // Speech is in ‘single’ marks; the tale has no “double” ones.
      expect(count(text, /[“”"]/g), text.slice(0, 60)).toBe(0);
      // Each passage ends on a sentence or a clause and opens on a capital or a quotation mark.
      expect(text, text.slice(-60)).toMatch(COMPLETE);
      expect(text, text.slice(0, 60)).not.toMatch(/^\p{Ll}/u);
      // No fragment under the tale profile's 25 characters, and none over the corpus's 650.
      expect(text.length, text.slice(0, 60)).toBeGreaterThanOrEqual(25);
      expect(text.length, text.slice(0, 60)).toBeLessThanOrEqual(650);
    }
    expect(new Set(texts).size).toBe(texts.length);
    const lengths = texts.map((text) => text.length).sort((a, b) => a - b);
    const median = lengths[Math.floor(lengths.length / 2)];
    expect(median).toBeGreaterThanOrEqual(60);
    expect(median).toBeLessThanOrEqual(360);
  });
});
