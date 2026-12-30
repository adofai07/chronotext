// Germinal, Émile Zola (scripts/works/fr/germinal.mjs): checks the built book file directly (public/books/germinal.json),
// so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=germinal --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "germinal";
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
  sectionsOf: (pages: { html: string }[]) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 4350;
/** The passages as cut that end inside a sentence: none. */
const CUT = 0;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];
/** The parts and how many chapters each has. */
const PARTS: [string, number][] = [
  ["Première partie", 6],
  ["Deuxième partie", 5],
  ["Troisième partie", 5],
  ["Quatrième partie", 7],
  ["Cinquième partie", 6],
  ["Sixième partie", 5],
  ["Septième partie", 6],
];
const LABELS = PARTS.flatMap(([part, n]) => ROMAN.slice(0, n).map((c) => `${part}, chapitre ${c}`));
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Dans la plaine rase, sous la nuit sans étoiles, d’une obscurité et d’une épaisseur d’encre, un homme suivait seul la grande route de Marchiennes à Montsou";
const LAST = "grandissant pour les récoltes du siècle futur, et dont la germination allait faire bientôt éclater la terre.";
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

describe("Germinal (germinal)", () => {
  it("is one book, Germinal", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Germinal"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Germinal",
      englishTitle: "Germinal",
      language: "fr",
      author: "Émile Zola",
      category: "novels",
      yearLabel: "1885",
    });
    expect(work.description).toBe(
      "Embauché au Voreux, la fosse de Montsou, le machineur Étienne Lantier partage la misère des Maheu, mène la grève des mineurs contre la Compagnie et réchappe de la mine noyée où meurt Catherine.",
    );
    // Wikisource asks for no credit, the validated text needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Germinal"]);
  });

  it("has the forty chapters of the seven parts, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the plain at night and closes on the germination, without the print's FIN or the table", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FIN.", "TABLE DES MATIÈRES", "ne fait pas partie", "PREMIÈRE PARTIE", "Chapitre I", "Rougon-Macquart"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("takes the misprints the transcription corrects, and keeps the print's spelling where a correction would change it", async () => {
    const { MISPRINTS, PRINTED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(MISPRINTS.map(([print]) => print)).toEqual(["brusquemment", "je je", "rhytme", "atterés", "sanglottant"]);
    for (const misprint of ["brusquemment", "Moi, je je ne veux pas", "rhytme", "atterés", "sanglottant"]) expect(all, misprint).not.toContain(misprint);
    expect(PRINTED.map(([print]) => print)).toEqual(["noms", "l’abatage"]);
    expect(passageWith("il ne lâchait toujours que des noms de Dieu")).toContain("des noms de Dieu\u202F! pour dire sa douleur");
    expect(passageWith("mis à l’abatage.")).toContain("ouvriers d’élite mis à l’abatage.");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    // Prose throughout: the novel sets no line apart.
    expect(texts.filter((text) => text.includes("\n"))).toEqual([]);
    for (const kept of ["Étienne", "Voreux", "Montsou", "Bonnemort", "cœur", "Cie", "bayonnettes"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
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
