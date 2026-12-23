// Rumpelstiltskin (the Brothers Grimm's "Rumpelstiltskin", from Gutenberg #2591): checks the built book
// file directly (public/books/rumpelstiltskin.json), so it runs before the work is in the catalog.
// Rebuild with
//   node scripts/build-books.mjs --only=rumpelstiltskin --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { taleStagesFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/rumpelstiltskin.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/en/rumpelstiltskin.mjs", import.meta.url), "utf8");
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
/**
 * A short tale has no chapters, so sections name the stage of the story (as for cinderella and snow-white): the
 * English tales' five (taleStagesFor in scripts/lib/corpus-rules.mjs).
 */
const STAGES = taleStagesFor("en");
/** The corpus rules (src/data/books.test.ts): no Gutenberg boilerplate or markup, and complete sentences. */
const BOILERPLATE = /project gutenberg|gutenberg\.org|\bebook\b|start of (the|this) project|end of (the|this) project|\*\*\*/i;
const MARKUP = /\[Illustration|\[Footnote|_\w|\{|\}|<\/?[a-z][^>]*>|&(nbsp|amp|quot|lt|gt|#\d+);|\bNOTE \d+\.|\bNOTES?\.—/;
const COMPLETE = /(?:[.!?…—―;:]|\])[\s'"’”)\]*_]*$/;
/** The two verses, their lines read as one line on a card: the wheel's song (sung twice) and the dwarf's. */
const WHEEL = "‘Round about, round about, Lo and behold! Reel away, reel away, Straw into gold!’";
const SONG =
  "“Merrily the feast I’ll make. Today I’ll brew, tomorrow bake; Merrily I’ll dance and sing, For next day will a stranger bring. " +
  "Little does my lady dream Rumpelstiltskin is my name!”";

describe("Rumpelstiltskin (rumpelstiltskin)", () => {
  it("is one book, the whole tale", () => {
    expect(book.id).toBe("rumpelstiltskin");
    expect(book.books).toEqual(["Rumpelstiltskin"]);
    // 35 before the review; merging every boundary it may merge would leave 11.
    expect(texts.length).toBeGreaterThanOrEqual(11);
    expect(texts.length).toBeLessThanOrEqual(35);
    // Every word from under the heading to the next one (CLEVER GRETEL).
    expect(all.split(/\s+/)).toHaveLength(1138);
  });

  it("has the catalog metadata the English interface shows", () => {
    expect(meta("title")).toBe("Rumpelstiltskin");
    expect(meta("language")).toBe("en");
    // The translation the collection credits.
    expect(meta("author")).toBe("Brothers Grimm · tr. Edgar Taylor & Marian Edwardes");
    expect(meta("category")).toBe("fairy-tales-kids");
    expect(meta("yearLabel")).toBe("1812");
    // The text's heading is the familiar title, so the description reads as hansel-and-gretel's does.
    expect(meta("description")).toBe("From Grimms' Fairy Tales: the miller's boast, straw spun into gold and the little man's name guessed on the third day.");
    // Cut from the Grimm collection that cinderella, snow-white and hansel-and-gretel come from.
    expect(source).toContain("gutenberg: 2591");
    expect(source).toContain("const START = /^RUMPELSTILTSKIN$/;");
  });

  it("groups the tale as the built-in tale kind does", () => {
    // The module copies the kind's profile, which scripts/build-books.mjs does not export.
    const build = readFileSync(new URL("../../../scripts/build-books.mjs", import.meta.url), "utf8");
    const profile = "const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 480 };";
    expect(build).toContain(profile);
    expect(source).toContain(profile);
    // Both take the stages from scripts/lib/corpus-rules.mjs: the kind by the work's language, the module the
    // English ones, and both cut the passages into five equal runs.
    expect(build).toContain("const stages = taleStagesFor(lang);");
    expect(build).toContain("return stages[Math.floor((i * stages.length) / total)];");
    expect(source).toContain('const TALE_STAGES = taleStagesFor("en");');
    expect(source).toContain("const stageOf = (i, total) => TALE_STAGES[Math.floor((i * TALE_STAGES.length) / total)];");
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

  it("opens on the tale's first sentence and closes on the court's farewell", () => {
    // The first and last passages, or the first and last of a run the review joined into them.
    expect(`${texts[0]} `.startsWith("By the side of a wood, in a country a long way off, ran a fine stream of water; and upon the stream there stood a mill. ")).toBe(true);
    expect(texts.at(-1)!.endsWith("and said, ‘We wish you a very good morning, and a merry feast, Mr RUMPLESTILTSKIN!’")).toBe(true);
    // A passage sits at its midpoint, so a short tale starts and ends a little way from 0 and 100.
    const percents = book.passages.map(([, percent]) => percent);
    expect(percents[0]).toBeLessThanOrEqual(4);
    expect(percents.at(-1)).toBeGreaterThanOrEqual(96);
    expect(percents.at(-1)).toBeLessThanOrEqual(100);
    expect(percents.every((percent, i) => i === 0 || percent >= percents[i - 1])).toBe(true);
  });

  it("keeps Taylor and Edwardes's text as the collection prints it", () => {
    // The names the queen guesses are in capitals, and the court's farewell spells the name its own way.
    passageWith("she began with TIMOTHY, ICHABOD, BENJAMIN, JEREMIAH, and all the names she could remember");
    passageWith("BANDY-LEGS, HUNCHBACK, CROOK-SHANKS, and so on");
    passageWith("‘Can your name be RUMPELSTILTSKIN?’ said the lady slyly.");
    // He stamps his foot into the floor and goes; he does not tear himself in two.
    passageWith("dashed his right foot in a rage so deep into the floor, that he was forced to lay hold of it with both hands to pull it out.");
    // Dashes read as dashes.
    expect(all).not.toContain("--");
    passageWith("‘Some witch told you that!—some witch told you that!’ cried the little man");
  });

  it("reads each verse whole on one card", () => {
    // The wheel's song, both times with the words that bring it in.
    expect(all.split(WHEEL)).toHaveLength(3);
    for (const text of texts.filter((t) => t.includes("Round about, round about"))) expect(text).toContain(WHEEL);
    passageWith(`and whistled and sang: ${WHEEL} till, long before morning, all was done again.`);
    // The dwarf's song, too long a run of sentences for one card of the tale profile, is still one card.
    passageWith(SONG);
    // The messenger's speech runs on into the song and is never closed, as printed: the card before
    // it ends on the colon, with no closing mark added.
    expect(all).toContain(`a funny little dwarf was dancing upon one leg, and singing: ${SONG} When the queen heard this she jumped for joy`);
  });

  it("keeps every passage whole: no markup, balanced quotation marks, complete sentences, no repeats", () => {
    const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
    for (const text of texts) {
      expect(text, text.slice(0, 60)).not.toMatch(BOILERPLATE);
      expect(text, text.slice(0, 60)).not.toMatch(MARKUP);
      // Speech is in ‘single’ marks; the dwarf's song, inside the messenger's speech, in “double” ones.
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
