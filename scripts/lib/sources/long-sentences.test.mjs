// Tests for the long-sentence cutter, scripts/lib/sources/long-sentences.mjs, in the languages it has rules for. The
// Spanish binding (scripts/works/es/_long-sentences.mjs) has its own tests beside it; these are about what the
// languages change: the budgets, the marks that close a clause, what a preferred clause opens with, and incises.

import { describe, expect, it } from "vitest";
import { detectQuoteStyle, groupProse, splitSentences } from "../chunker.mjs";
import { scaled } from "../languages.mjs";
import * as spanish from "../../works/es/_long-sentences.mjs";
import { CLAUSE_RULES, clausePoints, cutLimits, cutSentence, groupCut } from "./long-sentences.mjs";

/** A module's `units` helpers bound to `lang`, as scripts/build-books.mjs binds them (chunkHelpers there). */
const helpersFor = (lang) => ({
  lang,
  groupProse: (paragraphs, options = {}) => groupProse(paragraphs, { quoteStyle: detectQuoteStyle(paragraphs.join(" ")), lang, ...options }),
  splitSentences: (text, options = {}) => splitSentences(text, { lang, ...options }),
  detectQuoteStyle,
});
const WORDS = {
  fr: "et le petit prince regardait les étoiles qui brillaient au loin dans le ciel de la nuit tandis que le renard dormait".split(" "),
  de: "und der alte mann sah die sterne die über dem dunklen wald standen während der fuchs im hohen gras schlief".split(" "),
};
/** A clause of words with no mark in it, opening with `first`, of at least `length` characters. */
const clause = (lang, length, first) => {
  let out = first;
  for (let i = 1; out.length < length; i++) out += ` ${WORDS[lang][i % WORDS[lang].length]}`;
  return out;
};

describe("cutLimits", () => {
  it("scales groupProse's card for the language when it is asked, so a scale added later is taken", () => {
    for (const lang of ["es", "fr", "de"]) {
      const { card, longest, piece, firstMin, lastMin } = cutLimits(lang);
      expect([card, longest, piece, firstMin, lastMin]).toEqual([scaled(650, lang) - 2, scaled(650, lang) - 3, scaled(520, lang), scaled(100, lang), scaled(60, lang)]);
    }
    expect([spanish.CARD, spanish.LONGEST]).toEqual([cutLimits("es").card, cutLimits("es").longest]);
  });
});

describe("clausePoints and cutSentence by language", () => {
  it("has rules for Spanish, French and German, and none for a language it would cut by another's marks", () => {
    expect(Object.keys(CLAUSE_RULES).sort()).toEqual(["de", "es", "fr"]);
    expect(() => clausePoints("Yes; no.", { lang: "en" })).toThrow(/no clause rules for "en"/);
    expect(() => cutSentence("Yes; no.")).toThrow(/no clause rules for "undefined"/);
  });

  it("cuts a French sentence after a semicolon or colon set off by a no-break space, closing marks with their space included", () => {
    const [a, b, c] = [clause("fr", 300, "Il"), clause("fr", 300, "et"), clause("fr", 300, "et")];
    const sentence = `${a}\u00A0; ${b}\u00A0: ${c}.`;
    const pieces = cutSentence(sentence, { lang: "fr" });
    expect(pieces).toHaveLength(2);
    expect(pieces.join(" ")).toBe(sentence);
    for (const piece of pieces) expect(piece.length).toBeLessThanOrEqual(cutLimits("fr").longest);
    // A » after the mark, behind its narrow no-break space, closes the clause in French; Spanish reads the space as the
    // one after the clause, and would open the next with the ».
    const closed = `${a}\u202F;\u202F» ${b}.`;
    expect(clausePoints(closed, { lang: "fr" }).map((p) => p.end)).toEqual([a.length + 4]);
    expect(clausePoints(closed, { lang: "es" }).map((p) => p.end)).toEqual([a.length + 2]);
  });

  it("prefers a French clause that opens with « and its space, or a dialogue dash and its space, before a capital", () => {
    const [a, b] = [clause("fr", 300, "Il"), clause("fr", 300, "Viens")];
    expect(clausePoints(`${a}\u00A0: «\u202F${b}\u202F».`, { lang: "fr" })[0].opens).toBe(true);
    expect(clausePoints(`${a}\u00A0: — ${b}.`, { lang: "fr" })[0].opens).toBe(true);
    expect(clausePoints(`${a}\u00A0: et ${b}.`, { lang: "fr" })[0].opens).toBe(false);
    // Spanish sets no space after «.
    expect(clausePoints(`${a}: « ${b} ».`, { lang: "es" })[0].opens).toBe(false);
  });

  it("closes a German clause with “, ‘, « and ‹ as well, which open nothing after a clause's mark", () => {
    const [a, b] = [clause("de", 300, "Der"), clause("de", 300, "und")];
    expect(clausePoints(`»${a};« ${b}.`, { lang: "de" }).map((p) => p.end)).toEqual([a.length + 3]);
    expect(clausePoints(`„${a};“ ${b}.`, { lang: "de" }).map((p) => p.end)).toEqual([a.length + 3]);
    expect(clausePoints(`‚${a}:‘ ${b}.`, { lang: "de" }).map((p) => p.end)).toEqual([a.length + 3]);
    // In Spanish a « after the mark is no closing mark, so there is no clause end there.
    expect(clausePoints(`»${a};« ${b}.`, { lang: "es" })).toEqual([]);
    // A clause opening with „ or » and a capital is preferred.
    expect(clausePoints(`${a}; „Komm ${b}.“`, { lang: "de" })[0].opens).toBe(true);
    expect(clausePoints(`${a}; »Komm ${b}.«`, { lang: "de" })[0].opens).toBe(true);
  });

  it("sets an aside apart between two dashes in French and German, whatever the word after the dash", () => {
    const [a, b] = [clause("de", 300, "Der"), clause("de", 300, "und")];
    // A capital after the dash: German capitalises its nouns, so the Spanish rule would see no incise there, cut inside
    // the aside, and take the second dash for one that opens an incise running to the end of the sentence.
    const aside = `Er war – Gott weiß warum; ${a} – sehr reich; ${b}.`;
    expect(clausePoints(aside, { lang: "de" }).map((p) => p.end)).toEqual([aside.indexOf("reich;") + 6]);
    expect(clausePoints(aside, { lang: "es" }).map((p) => p.end)).toEqual([aside.indexOf("warum;") + 6]);
    const french = `Il était — Dieu sait pourquoi\u00A0; ${a} — fort riche\u00A0; ${b}.`;
    expect(clausePoints(french, { lang: "fr" }).map((p) => p.end)).toEqual([french.indexOf("riche\u00A0;") + 7]);
    // A dash between two figures, a dash with none after it, and a dash that opens the sentence set nothing apart.
    expect(clausePoints(`Er kam 1870–71 zurück; ${a}; ${b}.`, { lang: "de" })).toHaveLength(2);
    expect(clausePoints(`Und dann — nichts; ${a}; ${b}.`, { lang: "de" })).toHaveLength(2);
    expect(clausePoints(`— Oui; ${a} — dit-il; ${b}.`, { lang: "fr" })).toHaveLength(2);
  });
});

describe("groupCut by language", () => {
  it("groups French and German paragraphs as groupProse does, keeping a sentence longer than a card cut at its clauses", () => {
    for (const [lang, first, mark] of [
      ["fr", "Il", "\u00A0;"],
      ["de", "Der", ";"],
    ]) {
      const helpers = helpersFor(lang);
      const paragraph = `${clause(lang, 400, first)}${mark} ${clause(lang, 400, WORDS[lang][0])}${mark} ${clause(lang, 400, WORDS[lang][0])}.`;
      const dropped = [];
      expect(helpers.groupProse([paragraph], { onDrop: (text) => dropped.push(text) }), lang).toEqual([]);
      const passages = groupCut([paragraph], helpers);
      expect(passages, lang).toHaveLength(3);
      expect(passages.join(" "), lang).toBe(paragraph);
      for (const passage of passages) expect(passage.length, lang).toBeLessThanOrEqual(scaled(650, lang));
    }
  });

  it("records the marks it adds where it cuts a sentence inside a quotation, with `marks`", () => {
    const helpers = helpersFor("fr");
    const paragraph = `«\u202F${clause("fr", 400, "Il")}\u00A0; ${clause("fr", 400, "Le")}.\u202F» Il se tut.`;
    const passages = groupCut([paragraph], helpers, { quoteStyle: "frenchAngle" });
    const units = groupCut([paragraph], helpers, { quoteStyle: "frenchAngle", marks: true });
    expect(units.map((unit) => unit.text)).toEqual(passages);
    expect(units).toHaveLength(2);
    // The first passage closes the quotation with groupProse's mark, the second reopens it with the reopening piece's.
    expect(units[0]).toMatchObject({ closes: "\u202F»" });
    expect(units[0].opens).toBeUndefined();
    expect(units[1]).toMatchObject({ opens: "«" });
    expect(units[1].text.startsWith("«Le")).toBe(true);
  });

  it("takes the language from the helpers, and refuses one without rules and groupProse's card", () => {
    expect(() => groupCut(["Yes."], helpersFor("en"))).toThrow(/^groupCut: no clause rules for "en"/);
    expect(() => groupCut(["Ja."], helpersFor("de"), { hardMax: 900 })).toThrow(/hardMax/);
    // The Spanish binding still takes only Spanish helpers.
    expect(() => spanish.groupCut(["Ja."], helpersFor("de"))).toThrow(/not Spanish/);
  });
});
