// Rapunzel (the Brothers Grimm's "Rapunzel", from Gutenberg #2591): checks the built book file directly
// (public/books/rapunzel.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=rapunzel --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/rapunzel.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/en/rapunzel.mjs", import.meta.url), "utf8");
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
/** The enchantress's call, two verse lines in the text, read as one line on a card. */
const CALL = "cried: ‘Rapunzel, Rapunzel, Let down your hair to me.’";

describe("Rapunzel (rapunzel)", () => {
  it("is one book, the whole tale", () => {
    expect(book.id).toBe("rapunzel");
    expect(book.books).toEqual(["Rapunzel"]);
    // 47 before the review; merging every boundary it may merge would leave 16.
    expect(texts.length).toBeGreaterThanOrEqual(16);
    expect(texts.length).toBeLessThanOrEqual(47);
    // Every word from under the heading to the next one (FUNDEVOGEL).
    expect(all.split(/\s+/)).toHaveLength(1401);
  });

  it("has the catalog metadata the English interface shows", () => {
    expect(meta("title")).toBe("Rapunzel");
    expect(meta("language")).toBe("en");
    // The collection credits Taylor and Edwardes, but this tale is Margaret Hunt's translation.
    expect(meta("author")).toBe("Brothers Grimm · tr. Margaret Hunt");
    expect(meta("category")).toBe("fairy-tales-kids");
    expect(meta("yearLabel")).toBe("1812");
    // The text's heading is the familiar title, so the description reads as hansel-and-gretel's does.
    expect(meta("description")).toBe("From Grimms' Fairy Tales: the stolen rampion, the tower with no door and the golden hair let down from its window.");
    // Cut from the Grimm collection that cinderella, snow-white and hansel-and-gretel come from.
    expect(source).toContain("gutenberg: 2591");
    expect(source).toContain('kind: "tale"');
    expect(source).toContain("start: /^RAPUNZEL$/");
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

  it("opens on the tale's first sentence and closes on the last", () => {
    // The first and last passages, or the first and last of a run the review joined into them.
    expect(`${texts[0]} `.startsWith("There were once a man and a woman who had long in vain wished for a child. ")).toBe(true);
    expect(` ${texts.at(-1)}`.endsWith(" He led her to his kingdom where he was joyfully received, and they lived for a long time afterwards, happy and contented.")).toBe(true);
    // A passage sits at its midpoint, so a short tale starts and ends a little way from 0 and 100.
    const percents = book.passages.map(([, percent]) => percent);
    expect(percents[0]).toBeLessThanOrEqual(4);
    expect(percents.at(-1)).toBeGreaterThanOrEqual(96);
    expect(percents.at(-1)).toBeLessThanOrEqual(100);
    expect(percents.every((percent, i) => i === 0 || percent >= percents[i - 1])).toBe(true);
  });

  it("keeps Hunt's text as the collection prints it", () => {
    expect(all).not.toContain("RAPUNZEL");
    // Hunt's gloss on the plant is part of her translation.
    passageWith("she saw a bed which was planted with the most beautiful rampion (rapunzel)");
    passageWith("‘He will love me more than old Dame Gothel does’");
    passageWith("seized a pair of scissors with the right, and snip, snap, they were cut off");
    passageWith("with the twins to which she had given birth, a boy and a girl");
    // Dashes read as dashes.
    expect(all).not.toContain("--");
    passageWith("It tasted so good to her—so very good, that the next day she longed for it three times as much as before.");
  });

  it("reads the enchantress's call whole, with the words that bring it in, all four times", () => {
    expect(all.split(CALL)).toHaveLength(5);
    for (const text of texts.filter((t) => t.includes("Let down your hair"))) expect(text).toContain(CALL);
    // The last time, the enchantress lets down the braids she has cut off, and the sentence runs on after the call.
    passageWith(`when the king’s son came and ${CALL} she let the hair down.`);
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
