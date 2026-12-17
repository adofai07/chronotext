// Little Red Riding Hood (the Brothers Grimm's "Little Red-Cap", from Gutenberg #2591): checks the built
// book file directly (public/books/little-red-riding-hood.json), so it runs before the work is in the
// catalog. Rebuild with
//   node scripts/build-books.mjs --only=little-red-riding-hood --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/little-red-riding-hood.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/en/little-red-riding-hood.mjs", import.meta.url), "utf8");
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

describe("Little Red Riding Hood (little-red-riding-hood)", () => {
  it("is one book, the whole tale", () => {
    expect(book.id).toBe("little-red-riding-hood");
    expect(book.books).toEqual(["Little Red Riding Hood"]);
    // 50 before the review; merging every boundary it may merge would leave 16.
    expect(texts.length).toBeGreaterThanOrEqual(16);
    expect(texts.length).toBeLessThanOrEqual(50);
    // Every word from under the heading to the next one (THE ROBBER BRIDEGROOM), coda included.
    expect(all.split(/\s+/)).toHaveLength(1378);
  });

  it("has the catalog metadata the English interface shows", () => {
    expect(meta("title")).toBe("Little Red Riding Hood");
    expect(meta("language")).toBe("en");
    // The collection credits Taylor and Edwardes, but this tale is Margaret Hunt's translation.
    expect(meta("author")).toBe("Brothers Grimm · tr. Margaret Hunt");
    expect(meta("category")).toBe("fairy-tales-kids");
    expect(meta("yearLabel")).toBe("1812");
    // The description names the tale by the text's own heading, as cinderella's does ("Grimms' 'Ashputtel'").
    expect(meta("description")).toBe("Grimms' 'Little Red-Cap': the path through the wood, the wolf in grandmother's bed and the huntsman's scissors.");
    // Cut from the Grimm collection that cinderella, snow-white and hansel-and-gretel come from.
    expect(source).toContain("gutenberg: 2591");
    expect(source).toContain('kind: "tale"');
    expect(source).toContain("start: /^LITTLE RED-CAP \\[LITTLE RED RIDING HOOD\\]$/");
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

  it("opens on the tale's first sentence and closes on the last line of its coda", () => {
    expect(`${texts[0]} `.startsWith("Once upon a time there was a dear little girl who was loved by everyone who looked at her, ")).toBe(true);
    // The first and last passages, or the first and last of a run the review joined into them.
    expect(` ${texts.at(-1)}`.endsWith(" But Red-Cap went joyously home, and no one ever did anything to harm her again.")).toBe(true);
    // A passage sits at its midpoint, so a short tale starts and ends a little way from 0 and 100.
    const percents = book.passages.map(([, percent]) => percent);
    expect(percents[0]).toBeLessThanOrEqual(4);
    expect(percents.at(-1)).toBeGreaterThanOrEqual(96);
    expect(percents.at(-1)).toBeLessThanOrEqual(100);
    expect(percents.every((percent, i) => i === 0 || percent >= percents[i - 1])).toBe(true);
  });

  it("keeps Hunt's text as the collection prints it", () => {
    // The heading (with its bracketed "[LITTLE RED RIDING HOOD]") stays out; in the text she is Red-Cap.
    expect(all).not.toContain("LITTLE RED-CAP");
    expect(all).not.toMatch(/Riding Hood/i);
    expect(passageWith("so she was always called ‘Little Red-Cap.’")).toContain("Once she gave her a little cap of red velvet, which suited her so well");
    // The mother's warning, with its “Good morning” nested in her speech.
    passageWith("don’t forget to say, “Good morning”, and don’t peep into every corner before you do it.");
    // The exchange at the bed, question and answer together.
    expect(passageWith("what big ears you have!")).toContain("‘The better to hear you with, my child,’ was the reply.");
    expect(passageWith("what a terrible big mouth you have!")).toContain("‘The better to eat you with!’");
    passageWith("began to cut open the stomach of the sleeping wolf.");
    // The coda: a second wolf, drowned in the trough of sausage-water. "It also related" is as printed.
    passageWith("It also related that once when Red-Cap was again taking cakes to the old grandmother");
    passageWith("slipped down from the roof straight into the great trough, and was drowned.");
    // Dashes read as dashes.
    expect(all).not.toContain("--");
    passageWith("what a nice plump mouthful—she will be better to eat than the old woman.");
  });

  it("keeps every passage whole: no markup, balanced quotation marks, complete sentences, no repeats", () => {
    const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
    for (const text of texts) {
      expect(text, text.slice(0, 60)).not.toMatch(BOILERPLATE);
      expect(text, text.slice(0, 60)).not.toMatch(MARKUP);
      // Speech is in ‘single’ marks; a quotation inside it is in “double” ones, closed on the same card.
      expect(count(text, /“/g), text.slice(0, 60)).toBe(count(text, /”/g));
      expect(text, text.slice(0, 60)).not.toContain('"');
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
