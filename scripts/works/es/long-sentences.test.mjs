// Tests for the Spanish long-sentence cutter, scripts/works/es/_long-sentences.mjs. The helpers are built as
// scripts/build-books.mjs binds them to a Spanish work (chunkHelpers there).

import { describe, expect, it } from "vitest";
import { detectQuoteStyle, groupProse, splitSentences } from "../../lib/chunker.mjs";
import { endsComplete, quotesUnpaired } from "../../lib/corpus-rules.mjs";
import { scaled } from "../../lib/languages.mjs";
import { CARD, LONGEST, clausePoints, cutSentence, groupCut } from "./_long-sentences.mjs";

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

describe("cutSentence and clausePoints", () => {
  it("cuts a sentence longer than a card at its ; and :, into pieces that rebuild it", () => {
    expect([CARD, LONGEST]).toEqual([scaled(650, "es") - 2, scaled(650, "es") - 3]);
    const sentence = `${clause(300, "Era")}; ${clause(300)}: ${clause(300)}.`;
    const pieces = cutSentence(sentence);
    expect(pieces).toHaveLength(2);
    expect(pieces[0]).toMatch(/:$/);
    expect(pieces.join(" ")).toBe(sentence);
    for (const piece of pieces) expect(piece.length).toBeLessThanOrEqual(LONGEST);
    // A sentence that fits on a card stays whole.
    expect(cutSentence(`${clause(300, "Era")}; ${clause(300)}.`)).toHaveLength(1);
  });

  it("prefers a clause that opens a sentence to one nearer the middle that opens in lower case", () => {
    const [first, second] = [clause(300, "Era"), clause(250)];
    expect(cutSentence(`${first}; ${second}; ${clause(350)}.`)[0]).toBe(`${first}; ${second};`);
    expect(cutSentence(`${first}; ${clause(250, "¿Sancho")}; ${clause(350)}.`)[0]).toBe(`${first};`);
  });

  it("cuts inside no incise or parenthesis, and after a comma only with `commas`", () => {
    const [a, b] = [clause(400, "Era"), clause(400)];
    expect(clausePoints(`—Señor —dijo Sancho—; ${a}; (${b}; y) fin.`).map((p) => p.end)).toEqual([21, 23 + a.length]);
    expect(cutSentence(`Don Quijote —${b}; ${a}— salió.`)).toHaveLength(1);
    // An incise set off with a space after its dash, as some transcriptions set it.
    expect(cutSentence(`Don Quijote — ${b}; ${a} — salió.`)).toHaveLength(1);
    expect(cutSentence(`Don Quijote (${a}; ${b}) salió.`)).toHaveLength(1);
    expect(cutSentence(`${a}, ${b}.`)).toHaveLength(1);
    expect(cutSentence(`${a}, ${b}.`, { commas: true })).toEqual([`${a},`, `${b}.`]);
    // A comma only where no ; or : will do.
    expect(cutSentence(`${clause(300, "Era")}, ${clause(300)}; ${clause(300)}.`, { commas: true })[0]).toMatch(/;$/);
  });

  it("takes a dash before anything but a lower-case word as opening a speech, not an incise", () => {
    const [a, b] = [clause(400, "Era"), clause(400)];
    // A tale carried on, a speaker's name, a colon: the dash opens the speech, and its clauses may be cut.
    for (const lead of ["»—", "BERGANZA.—«", "Le hubiera dicho allí mismo:—¡", "le dijo medio riendo: —«"]) {
      const sentence = `${lead}${a}; ${b}.`;
      expect(clausePoints(sentence).at(-1).end, lead).toBe(lead.length + a.length + 1);
      expect(cutSentence(sentence), lead).toEqual([`${lead}${a};`, `${b}.`]);
    }
    // The colon before a speech set off with a space is a clause end too.
    expect(clausePoints(`le dijo medio riendo: —«${a}; ${b}.`).map((p) => p.end)).toEqual([21, 25 + a.length]);
    // A dash set between the proverbs of a run of them, or after a full stop inside a sentence, opens none either.
    expect(clausePoints(`${b}—Errar ${b}; ${b}.—Dió ${b}: ${b}.`)).toHaveLength(2);
    // After the incise it closes, a speech dash opens none: the clause after it may be cut.
    expect(clausePoints(`Y dijo —dijo él—:—${a}; ${b}.`).map((p) => p.end)).toEqual([`Y dijo —dijo él—:—${a};`.length]);
  });
});

describe("groupCut", () => {
  it("keeps a sentence groupProse would leave out, closing and reopening a «» quotation where it is cut", () => {
    const paragraph = `Entonces dijo el cura: «${clause(400, "Era")}; ${clause(400)}; ${clause(400)}», y calló.`;
    const paragraphs = [paragraph, "Nadie respondió."];
    const dropped = [];
    expect(helpers.groupProse(paragraphs, { onDrop: (text) => dropped.push(text) })).toEqual(["Nadie respondió."]);
    expect(dropped).toEqual([paragraph]);
    const passages = groupCut(paragraphs, helpers, { onDrop: (text) => dropped.push(text) });
    expect(dropped).toHaveLength(1);
    expect(passages).toHaveLength(3);
    expect(passages[0]).toMatch(/^Entonces dijo el cura: «Era .*;»$/);
    expect(passages[1]).toMatch(/^«y .*;»$/);
    expect(passages[2]).toMatch(/^«y .*», y calló\. Nadie respondió\.$/);
    for (const passage of passages) {
      expect(quotesUnpaired(passage, "es"), passage).toBe(false);
      expect(endsComplete(passage, "es"), passage).toBe(true);
      expect(passage.length).toBeLessThanOrEqual(scaled(650, "es"));
    }
    expect(passages.join(" ").replaceAll(";» «", "; ")).toBe(paragraphs.join(" "));
  });

  it("reads a comillas de seguir as reopening the quotation it carries on, and a paragraph that closes one it never opened as inside it", () => {
    const seguir = `»${clause(400, "Era")}; ${clause(400)}.»`;
    expect(groupCut([seguir], helpers)).toEqual([`»${clause(400, "Era")};»`, `«${clause(400)}.»`]);
    // The work's quotation style: a text with only closing marks would read as curly.
    const closing = `${clause(400, "Era")}; ${clause(400)}.»`;
    expect(groupCut([closing], helpers, { quoteStyle: "angle" })).toEqual([`«${clause(400, "Era")};»`, `«${clause(400)}.»`]);
    // A piece that shares its passage with the text before it, inside the quotation, reads as the source does.
    const lead = "«Señor, escuchad lo que os digo:";
    expect(groupCut([lead, closing], helpers, { quoteStyle: "angle" })).toEqual([`${lead} ${clause(400, "Era")};»`, `«${clause(400)}.»`]);
    // Out of a quotation, the pieces are the source's text.
    const plain = `${clause(400, "Era")}; ${clause(400)}.`;
    expect(groupCut([plain], helpers)).toEqual([`${clause(400, "Era")};`, `${clause(400)}.`]);
  });

  it("leaves a sentence with no clause end to cut at to groupProse, and leaves the other paragraphs as groupProse groups them", () => {
    const long = `${clause(800, "Era")}.`;
    const paragraphs = ["«Ven aquí. Te espero», dijo ella, y se quedó mirando el camino hasta que cayó la noche.", long, "Nadie respondió. Y se fue."];
    const dropped = [];
    expect(groupCut(paragraphs, helpers, { onDrop: (text) => dropped.push(text) })).toEqual(helpers.groupProse(paragraphs));
    expect(dropped).toEqual([long]);
  });

  it("takes only helpers bound to Spanish, and groupProse's own card", () => {
    expect(() => groupCut(["Ya."], { ...helpers, lang: "en" })).toThrow(/not Spanish/);
    expect(() => groupCut(["Ya."], helpers, { hardMax: 900 })).toThrow(/hardMax/);
  });
});
