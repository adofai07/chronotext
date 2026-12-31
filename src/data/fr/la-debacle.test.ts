// La Débâcle, Émile Zola (scripts/works/fr/la-debacle.mjs): checks the built book file directly
// (public/books/la-debacle.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-debacle --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "la-debacle";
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
  sectionsOf: (pages: { html: string }[]) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 4827;
/** The passages as cut that end inside a sentence, a period longer than a card cut at a comma: under 0.5%. */
const CUT = 3;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
const LABELS = ["Première partie", "Deuxième partie", "Troisième partie"].flatMap((part) => ROMAN.map((c) => `${part}, chapitre ${c}`));
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "À deux kilomètres de Mulhouse, vers le Rhin, au milieu de la plaine fertile, le camp était dressé.";
const LAST = "s’en alla, marchant à l’avenir, à la grande et rude besogne de toute une France à refaire.";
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

describe("La Débâcle (la-debacle)", () => {
  it("is one book, La Débâcle", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["La Débâcle"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "La Débâcle",
      englishTitle: "The Debacle",
      language: "fr",
      author: "Émile Zola",
      category: "novels",
      yearLabel: "1892",
    });
    expect(work.description).toBe(
      "Du camp de Mulhouse au désastre de Sedan, puis à la Commune, le caporal Jean Macquart et le volontaire Maurice Levasseur traversent ensemble la guerre de 1870, jusqu'à ce que Jean, dans l'armée de Versailles, blesse à mort son ami sur une barricade.",
    );
    // Wikisource asks for no credit, the validated text needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["La Débâcle"]);
  });

  it("has the three parts of eight chapters each, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens in the camp near Mulhouse and closes on Jean going off to rebuild France, without the closing FIN", () => {
    expect(texts[0].startsWith(`${FIRST} `)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FIN", "TABLE DES MATIÈRES", "ne fait pas partie", "PREMIÈRE PARTIE", "Rougon-Macquart"]) expect(all, left).not.toContain(left);
  });

  it("sets the print's capitals and raised letters: Roman numerals, the ordinals of the army corps", () => {
    expect(passageWith("IVe armée")).toContain("les éclaireurs de la IVe armée amusant la brigade Bordas");
    expect(texts.filter((text) => text.includes("XIe corps")).length).toBeGreaterThanOrEqual(4);
    expect(texts.filter((text) => text.includes("Napoléon III"))).toHaveLength(8);
    expect(all).not.toMatch(/Napoléon iii|\b[ivx]+e (corps|armée)/);
    expect(all).toContain("incorporé au 106e régiment de ligne");
    expect(all).toContain("le 1er corps");
  });

  it("takes the misprints the transcription corrects, and keeps the print's agreement where a correction would change it", async () => {
    const { MISPRINTS, PRINTED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(MISPRINTS).toEqual([
      ["Beaudouin", "Beaudoin", 1],
      ["VII", "VIII", 1],
    ]);
    expect(all).not.toContain("Beaudouin");
    expect(PRINTED).toEqual([["venait", "venaient", 1]]);
    expect(passageWith("le souffle de la défaite")).toContain("les bruits errants, le souffle de la défaite peut-être venait de tirer de son dur sommeil");
  });

  it("follows the print where the transcription departs from it, and keeps its spelling", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toEqual([["Partie 1/Chapitre VI", "la 1er division, qui escortait", "la 1re division, qui escortait"]]);
    expect(passageWith("brigade de la 1re division, qui escortait")).toBeTruthy();
    for (const kept of ["malechance", "l’insolence aggressive", "se réflétaient", "les côteaux du Liry", "névrosité", "Chêne-Populeux"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2029\u2060-\u2064\uE000-\uF8FF\u0000-\u001F']|^\s|\s$|\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Maurice", "Jean", "Henriette", "Delaherche", "Sedan", "Bazeilles", "Procumbit humi bos", "cœur"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, as French ends one, but where a long one is cut, with its guillemets paired", () => {
    // Periods longer than a card are cut at a comma where no ; or : will do, under the corpus's limit of 0.5%.
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toHaveLength(CUT);
    expect(CUT).toBeLessThanOrEqual(Math.floor(AS_CUT * 0.005));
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
