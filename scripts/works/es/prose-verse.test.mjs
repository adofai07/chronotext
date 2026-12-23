// Tests for the Spanish prose-and-verse grouper, scripts/works/es/_prose-verse.mjs. The helpers are built as
// scripts/build-books.mjs binds them to a Spanish work (chunkHelpers there).

import { describe, expect, it } from "vitest";
import { detectQuoteStyle, groupProse, splitSentences } from "../../lib/chunker.mjs";
import { quotesUnpaired } from "../../lib/corpus-rules.mjs";
import { scaled } from "../../lib/languages.mjs";
import { groupBlocks, proseBlock, verseBlock } from "./_prose-verse.mjs";

const helpers = {
  lang: "es",
  groupProse: (paragraphs, options = {}) => groupProse(paragraphs, { quoteStyle: detectQuoteStyle(paragraphs.join(" ")), lang: "es", ...options }),
  splitSentences: (text, options = {}) => splitSentences(text, { lang: "es", ...options }),
  detectQuoteStyle,
};
const WORDS = "y en un lugar de la mancha vivía no ha mucho tiempo un hidalgo de los de lanza en astillero adarga antigua rocín flaco y galgo corredor".split(" ");
/** A clause of words with no mark in it, opening with `first`, of at least `length` characters. */
const clause = (length, first = "y") => {
  let out = first;
  for (let i = 1; out.length < length; i++) out += ` ${WORDS[i % WORDS.length]}`;
  return out;
};
/** What a passage holds of the text: its letters and figures. */
const letters = (text) => text.replace(/[^\p{L}\p{N}]+/gu, "");

describe("groupBlocks", () => {
  it("gives the passages back the lines of verse and the breaks the blocks set between them", () => {
    const song = ["Ven, muerte, tan escondida,", "que no te sienta venir,", "porque el placer del morir", "no me torne a dar la vida."];
    const blocks = [proseBlock(`${clause(150, "Entonces")}, y cantó así:`), verseBlock(song), proseBlock(`Calló. ${clause(150, "Nadie")}.`, " ")];
    const units = groupBlocks(blocks, helpers);
    // Joined as a merge joins them (a passage that starts a line records the break as its joinBefore), the passages
    // are the text again.
    expect(units.map((unit, i) => `${i ? (unit.joinBefore ?? " ") : ""}${unit.text}`).join("")).toBe(`${blocks[0].text}\n${song.join("\n")} ${blocks[2].text}`);
  });

  it("cuts a long speech at its clauses where its dash follows a speaker's name or a tale carried on", () => {
    const [a, b] = [clause(400, "Digo"), clause(400)];
    for (const lead of ["BERGANZA.—«", "»—"]) {
      const close = lead.endsWith("«") ? "»" : "";
      const units = groupBlocks([proseBlock(`${lead}${a}; ${b}.${close}`)], helpers);
      expect(units, lead).toHaveLength(2);
      expect(units[0].text.startsWith(`${lead}${a};`), lead).toBe(true);
      for (const unit of units) {
        expect(unit.text.length, lead).toBeLessThanOrEqual(scaled(650, "es"));
        expect(quotesUnpaired(unit.text, "es"), unit.text).toBe(false);
      }
      expect(letters(units.map((unit) => unit.text).join(" "))).toBe(letters(`${lead}${a} ${b}`));
    }
  });

  it("throws where grouping would leave text out, and on blocks it cannot read back", () => {
    expect(() => groupBlocks([proseBlock(`${clause(800, "Era")}.`)], helpers, { what: "test" })).toThrow(/^test: 1 passage\(s\) left out/);
    expect(() => groupBlocks([proseBlock("Ya.", "\t")], helpers, { what: "test" })).toThrow(/test: a block's "before"/);
    expect(() => groupBlocks([proseBlock("Ya.\nY no.")], helpers, { what: "test" })).toThrow(/prose on one line/);
    expect(() => groupBlocks([verseBlock(["Ya.", "", "Y no."])], helpers, { what: "test" })).toThrow(/verse without blank lines/);
  });
});
