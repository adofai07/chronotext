// Tests for the prose-and-verse grouper, scripts/lib/sources/prose-verse.mjs, in the languages its helpers may be
// bound to. The Spanish binding (scripts/works/es/_prose-verse.mjs) has its own tests beside it.

import { describe, expect, it } from "vitest";
import { detectQuoteStyle, groupProse, splitSentences } from "../chunker.mjs";
import * as spanish from "../../works/es/_prose-verse.mjs";
import { groupBlocks, proseBlock, verseBlock } from "./prose-verse.mjs";

/** A module's `units` helpers bound to `lang`, as scripts/build-books.mjs binds them (chunkHelpers there). */
const helpersFor = (lang) => ({
  lang,
  groupProse: (paragraphs, options = {}) => groupProse(paragraphs, { quoteStyle: detectQuoteStyle(paragraphs.join(" ")), lang, ...options }),
  splitSentences: (text, options = {}) => splitSentences(text, { lang, ...options }),
  detectQuoteStyle,
});
/** What a passage holds of the text: its letters and figures. */
const letters = (text) => text.replace(/[^\p{L}\p{N}]+/gu, "");

describe("groupBlocks by language", () => {
  it("gives a German passage back its lines of verse, with a stop inside a line ending no passage", () => {
    const song = ["Sah ein Knab ein Röslein stehn,", "Röslein auf der Heiden. War so jung", "und morgenschön,", "lief er schnell, es nah zu sehn."];
    const blocks = [proseBlock("Da sang das Mädchen am Brunnen das alte Lied, und alle hörten ihm zu:"), verseBlock(song), proseBlock("Dann schwieg es. Niemand sprach ein Wort.", " ")];
    const units = groupBlocks(blocks, helpersFor("de"));
    const text = units.map((unit, i) => (i === 0 ? "" : (unit.joinBefore ?? " ")) + unit.text).join("");
    expect(letters(text)).toBe(letters(blocks.map((block) => block.text).join(" ")));
    expect(text).toContain(song.join("\n"));
    // "Heiden. War" is inside a line: no passage starts with "War".
    for (const unit of units) expect(unit.text.startsWith("War")).toBe(false);
  });

  it("groups French blocks, with the language's no-break spaces before its marks", () => {
    const blocks = [proseBlock("Il chantait ainsi, en marchant vers la mer\u00A0:"), verseBlock(["Ô temps\u202F! suspends ton vol, et vous, heures propices\u202F!", "Suspendez votre cours\u00A0:"]), proseBlock("Puis il se tut.", " ")];
    const units = groupBlocks(blocks, helpersFor("fr"));
    expect(letters(units.map((unit) => unit.text).join(""))).toBe(letters(blocks.map((block) => block.text).join("")));
    expect(units.map((unit) => unit.text).join("\n")).toContain("propices\u202F!\nSuspendez");
  });

  it("refuses helpers bound to a language without rules, and the Spanish binding any but Spanish", () => {
    expect(() => groupBlocks([proseBlock("Yes.")], helpersFor("en"), { what: "test" })).toThrow(/^test: no rules for "en"/);
    expect(() => spanish.groupBlocks([proseBlock("Ja.")], helpersFor("de"))).toThrow(/not Spanish/);
    expect(spanish.verseBlock).toBe(verseBlock);
    expect(spanish.proseBlock).toBe(proseBlock);
  });
});
