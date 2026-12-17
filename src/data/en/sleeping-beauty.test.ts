// Sleeping Beauty (the Brothers Grimm's "Briar Rose", from Gutenberg #2591): checks the built book file
// directly (public/books/sleeping-beauty.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=sleeping-beauty --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/sleeping-beauty.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/en/sleeping-beauty.mjs", import.meta.url), "utf8");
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

describe("Sleeping Beauty (sleeping-beauty)", () => {
  it("is one book, the whole tale", () => {
    expect(book.id).toBe("sleeping-beauty");
    expect(book.books).toEqual(["Sleeping Beauty"]);
    // 40 before the review; merging every boundary it may merge would leave 15.
    expect(texts.length).toBeGreaterThanOrEqual(15);
    expect(texts.length).toBeLessThanOrEqual(40);
    // Every word from under the heading to the next one (THE DOG AND THE SPARROW).
    expect(all.split(/\s+/)).toHaveLength(1510);
  });

  it("has the catalog metadata the English interface shows", () => {
    expect(meta("title")).toBe("Sleeping Beauty");
    expect(meta("language")).toBe("en");
    // The translation the collection credits.
    expect(meta("author")).toBe("Brothers Grimm · tr. Edgar Taylor & Marian Edwardes");
    expect(meta("category")).toBe("fairy-tales-kids");
    expect(meta("yearLabel")).toBe("1812");
    // The description names the tale by the text's own heading, as cinderella's does ("Grimms' 'Ashputtel'").
    expect(meta("description")).toBe("Grimms' 'Briar Rose': the thirteenth fairy, the spindle in the old tower and the hundred years' sleep behind the thorns.");
    // Cut from the Grimm collection that cinderella, snow-white and hansel-and-gretel come from.
    expect(source).toContain("gutenberg: 2591");
    expect(source).toContain('kind: "tale"');
    expect(source).toContain("start: /^BRIAR ROSE$/");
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

  it("opens on the tale's first sentence and closes on the wedding", () => {
    // The first and last passages, or the first and last of a run the review joined into them.
    expect(`${texts[0]} `.startsWith("A king and queen once upon a time reigned in a country a great way off, where there were in those days fairies. ")).toBe(true);
    expect(` ${texts.at(-1)}`.endsWith(" And then the prince and Briar Rose were married, and the wedding feast was given; and they lived happily together all their lives long.")).toBe(true);
    // A passage sits at its midpoint, so a short tale starts and ends a little way from 0 and 100.
    const percents = book.passages.map(([, percent]) => percent);
    expect(percents[0]).toBeLessThanOrEqual(4);
    expect(percents.at(-1)).toBeGreaterThanOrEqual(96);
    expect(percents.at(-1)).toBeLessThanOrEqual(100);
    expect(percents.every((percent, i) => i === 0 || percent >= percents[i - 1])).toBe(true);
  });

  it("keeps Taylor and Edwardes's text as the collection prints it", () => {
    // The heading stays out; Briar Rose is the princess's name in the text.
    expect(all).not.toContain("BRIAR ROSE");
    expect(all).not.toMatch(/Sleeping Beauty/i);
    passageWith("the beautiful sleeping Briar Rose (for so the king’s daughter was called)");
    // A fish, not a frog, foretells the child; the fairies are thirteen, with twelve golden dishes.
    passageWith("you will soon have a daughter.’");
    passageWith("Now there were thirteen fairies in the kingdom; but as the king and queen had only twelve golden dishes");
    passageWith("‘The king’s daughter shall, in her fifteenth year, be wounded by a spindle, and fall down dead.’");
    passageWith("should not really die, but should only fall asleep for a hundred years.");
    // The court asleep, and awake again, each a long sentence of its own.
    passageWith("the butler, who was slyly tasting the ale, fell asleep with the jug at his lips: and thus everything stood still, and slept soundly.");
    passageWith("the butler finished his draught of ale; the maid went on plucking the fowl; and the cook gave the boy the box on his ear.");
    // Dashes read as dashes.
    expect(all).not.toContain("--");
    passageWith("in return for your kindness to me—you will soon have a daughter.");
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
