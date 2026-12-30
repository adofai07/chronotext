// Pierre et Jean, Guy de Maupassant, with the essay "Le Roman" (scripts/works/fr/pierre-et-jean.mjs): checks the built
// book file directly (public/books/pierre-et-jean.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=pierre-et-jean --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "pierre-et-jean";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number][];
  ERRATA: [string, string, string][];
  sectionsOf: (pages: { html: string }[]) => { sections: { label: string; paragraphs: Paragraph[] }[] };
};

/** Passages as cut, before any review. */
const AS_CUT = 1263;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
/** The sections: [book, label], the essay first, then the novel's chapters. */
const SECTIONS = [[0, "Le Roman"], ...ROMAN.map((c) => [1, `Chapitre ${c}`])];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Je n’ai point l’intention de plaider ici pour le petit roman qui suit.";
const LAST = "elle ne vit plus rien qu’une petite fumée grise, si lointaine, si légère qu’elle avait l’air d’un peu de brume.";
/** The rendered pages as the build caches them (the checks that read them are skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
/** A text with every kind of space as a plain one. */
const plain = (text: string) => text.replace(/[\s\u00A0\u202F]+/g, " ");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => plain(text).includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Pierre et Jean (pierre-et-jean)", () => {
  it("is two books, the essay Le Roman and the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Roman", "Pierre et Jean"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Pierre et Jean",
      englishTitle: "Pierre and Jean",
      language: "fr",
      author: "Guy de Maupassant",
      category: "novels",
      yearLabel: "1888",
    });
    expect(work.description).toMatch(/^Au Havre, l'héritage/);
    // Wikisource asks for no credit, the validated text, put right where it departs from the scan, needs no caution,
    // and the work is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Le Roman", "Pierre et Jean"]);
  });

  it("has the essay, then the nine chapters, in order", () => {
    expect(book.sections).toEqual(SECTIONS);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(SECTIONS.length - 1);
  });

  it("opens on the essay and closes on the Lorraine's smoke, without the closing fin", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["« LE ROMAN »", "PIERRE ET JEAN", "Chapitre IX", "ne fait pas partie"]) expect(all, left).not.toContain(left);
    expect(texts.at(-1)!).not.toMatch(/fin$/i);
    // The essay keeps Maupassant's signature, and the place and date he set under it, each on a line of its own.
    expect(passageWith("GUY DE MAUPASSANT.")).toBe("GUY DE MAUPASSANT.\nLa Guillette, Étretat, septembre 1887.");
  });

  it("follows the print where the transcription departs from it, and takes the proofreaders' corrections", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toEqual([["1", "mâts innombrables, sur", "mâts innombrables ; sur"]]);
    expect(passageWith("Tous les mâts innombrables ; sur une étendue")).toBeTruthy();
    expect(texts.filter((text) => plain(text).includes("un long-courrier retraité") || plain(text).includes("le vieux long-courrier"))).toHaveLength(2);
    expect(passageWith("plus perdu, plus séparé d’eux")).toBeTruthy();
    expect(all).not.toMatch(/pordu|long-courier\b/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2029\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u007F-\u009F']|^\s|\s$|\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Roland", "Mme Rosémilly", "Maréchal", "Marowsko", "Beausire", "la Perle", "Flaubert", "cœur"]) expect(plain(all), kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, never on an abbreviation, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => /(?:^|[\s(«])(?:M|MM|Mme|Mmes|Mlle|Me|Dr|St)\.?$/u.test(text.trim()))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it.skipIf(!existsSync(cached(13576101)))("keeps every letter of the text, in order", async () => {
    const { sectionsOf, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!PAGES.every(([, revid]) => existsSync(cached(revid)))) return;
    const { sections } = sectionsOf(PAGES.map(([, revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    expect(sections.map(({ label }) => label)).toEqual(SECTIONS.map(([, label]) => label));
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const source = paragraphs.map((p) => (typeof p === "symbol" ? "" : p.text)).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(source));
    }
  });
});
