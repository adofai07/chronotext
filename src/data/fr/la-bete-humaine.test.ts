// La Bête humaine, Émile Zola (scripts/works/fr/la-bete-humaine.mjs): checks the built book file directly
// (public/books/la-bete-humaine.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-bete-humaine --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "la-bete-humaine";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number][];
  MISPRINTS: [string, string, number][];
  PRINTED: [string, string, number][];
  ERRATA: [string, string, string][];
  PARAGRAPH: string;
  printedCase: (html: string, counts: Record<string, number>) => string;
  sectionsOf: (pages: { html: string }[]) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 3224;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const LABELS = ROMAN.map((c) => `Chapitre ${c}`);
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "En entrant dans la chambre, Roubaud posa sur la table le pain d’une livre, le pâté et la bouteille de vin blanc.";
const LAST = "chargée de cette chair à canon, de ces soldats, déjà hébétés de fatigue, et ivres, qui chantaient.";
/** The rendered pages as the build caches them (the coverage check is skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** A text with every kind of space as a plain one. */
const plain = (text: string) => text.replace(/[\s\u00A0\u202F]+/g, " ");

describe("La Bête humaine (la-bete-humaine)", () => {
  it("is one book, La Bête humaine", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["La Bête humaine"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "La Bête humaine",
      englishTitle: "The Beast Within",
      language: "fr",
      author: "Émile Zola",
      category: "novels",
      yearLabel: "1890",
    });
    expect(work.description).toBe(
      "Mécanicien de la Lison sur la ligne du Havre, Jacques Lantier, que hante une folie héréditaire du meurtre, devient l'amant de Séverine, complice de son mari Roubaud dans l'assassinat du président Grandmorin, et finit par la poignarder.",
    );
    // Wikisource asks for no credit, the validated text, put right where it departs from the scan, needs no caution,
    // and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["La Bête humaine"]);
  });

  it("has the twelve chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens in the room over the Saint-Lazare yards and closes on the driverless train, without the closing FIN", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FIN", "TABLE DES MATIÈRES", "ne fait pas partie", "Chapitre I", "Rougon-Macquart", "quatre-vingt-cinquième mille"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("reads the Roman numeral set in capitals by its style as the print sets it", async () => {
    const { printedCase } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const counts: Record<string, number> = {};
    expect(printedCase('Napoléon <span title="3" style="text-transform:uppercase;">iii</span>, <span class="sc">quenu</span>', counts)).toBe("Napoléon III, QUENU");
    expect(counts).toEqual({ numerals: 1, smallCaps: 1 });
    expect(() => printedCase('<span title="4" style="text-transform:uppercase;">iii</span>', {})).toThrow();
    expect(passageWith("le célèbre plafond")).toContain("le célèbre plafond du temps de Louis XII, avec ses compartiments");
  });

  it("takes the misprint the transcription corrects", async () => {
    const { MISPRINTS, PRINTED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(MISPRINTS).toEqual([["diamante", "diamanté", 1]]);
    expect(PRINTED).toEqual([]);
    expect(passageWith("l’éclat noir")).toContain("qui en pâlissait l’éclat noir, diamanté d’or.");
  });

  it("follows the print where the transcription departs from it", async () => {
    const { ERRATA, PARAGRAPH } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(16);
    for (const [, found, read] of ERRATA) {
      for (const part of read.split(PARAGRAPH)) expect(plain(all), found).toContain(plain(part));
    }
    expect(all).not.toContain("Mme");
    // Philomène's call ends its paragraph, with no guillemet after it, and so ended a passage as cut, which the
    // reviews join to the next paragraph.
    expect(passageWith("Entrez une minute")).toMatch(/Entrez une minute\u202F! C’était Philomène,/);
    expect(all).not.toContain("minute\u202F!\u202F»");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2029\u2060-\u2064\uE000-\uF8FF\u0000-\u001F']|^\s|\s$|\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Roubaud", "Séverine", "Jacques", "Pecqueux", "Croix-de-Maufras", "Lison", "cœur"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!PAGES.every(([, revid]) => existsSync(cached(revid)))) return context.skip();
    const sections = sectionsOf(PAGES.map(([, revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    expect(sections.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map(({ text }) => text).join(" ")));
    }
  });
});
