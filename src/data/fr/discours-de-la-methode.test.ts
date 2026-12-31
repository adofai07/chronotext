// Discours de la méthode, René Descartes (scripts/works/fr/discours-de-la-methode.mjs): checks the built book file directly
// (public/books/discours-de-la-methode.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=discours-de-la-methode --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a part, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "discours-de-la-methode";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGE: [string, number];
  PARTS: string[];
  NOTICE: string;
  CORRECTIONS: [string, string, number][];
  ERRATA: [string, string, number][];
  CUT_LIMIT: number;
  shortS: (text: string) => string;
  sectionsOf: (page: { html: string }) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 350;
const LABELS = ["Discours de la méthode", "Première partie", "Seconde partie", "Troisiesme partie", "Quatriesme partie", "Cinquiesme partie", "Sixiesme partie"];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Si ce discours semble trop long pour estre tout leu en vne fois, on le pourra distinguer en six parties.";
const LAST = "que ie ne serois a ceux qui m’offriroient les plus honorables emplois de la terre.";
/** The rendered page as the build caches it (the coverage check is skipped without it). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Discours de la méthode (discours-de-la-methode)", () => {
  it("is one book, Discours de la méthode", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Discours de la méthode"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Discours de la méthode",
      englishTitle: "Discourse on the Method",
      language: "fr",
      author: "René Descartes",
      category: "history-documents",
      yearLabel: "1637",
    });
    expect(work.description).toBe(
      "Descartes raconte comment, déçu par ce qu'il avait appris au collège, il s'est fait une méthode pour bien conduire sa raison, en a tiré une morale par provision et, doutant de tout, a trouvé dans sa propre pensée le premier principe de sa philosophie.",
    );
    // Wikisource asks for no credit, the proofread text needs no caution, and the Discours is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the notice and the six parts, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the notice to the reader and closes on the last sentence, without the title, the margin or FIN", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FIN.", "DISCOURS", "POUR BIEN CONDUIRE", "Heruæus", "de motu cordis", "Première partie", "|"]) expect(all, left).not.toContain(left);
    // The famous sentence, in the 1637 spelling.
    expect(passageWith("cete verité\u00A0: ie pense")).toContain("cete verité\u00A0: ie pense, donc ie suis, estoit si ferme");
  });

  it("restores the 1637 readings the reprint departs from, and mends the transcription's two slips", async () => {
    const { CORRECTIONS, ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(CORRECTIONS).toHaveLength(14);
    expect(passageWith("ie ne voyois point qu’on")).toContain("qu’on m’estimast inferieur a mes condisciples");
    expect(passageWith("que la lecture de")).toContain("que la lecture de tous les bons liures est comme vne conuersation");
    expect(passageWith("la vene caue, qui est le principal")).toContain("le principal receptacle du sang");
    expect(ERRATA.map(([, printed]) => printed)).toEqual(["eſloignées", "diſtinctement"]);
    expect(all).not.toContain("eslolgnées");
    expect(all).not.toContain("distindement");
    expect(passageWith("plus esloignées du sens commun")).toContain("qu’elles seront plus esloignées du sens commun");
  });

  it("keeps the text clean: no markup, no long s, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u017F\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F'\n]|^\s|\s$|\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    // The print's spelling stays: u for v, i for j, & for et.
    for (const kept of ["vne", "ie ", "auoir", "& ", "Methode", "cœur"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends its passages on a sentence, but where a period too long for a card is cut at a comma", async () => {
    const { CUT_LIMIT } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    expect(cut.every((text) => text.endsWith(","))).toBe(true);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, PAGE } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!existsSync(cached(PAGE[1]))) return context.skip();
    const sections = sectionsOf({ html: JSON.parse(readFileSync(cached(PAGE[1]), "utf8")).parse.text as string });
    expect(sections.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map(({ text }) => text).join(" ")));
    }
  });
});
