// La Porte étroite, André Gide (scripts/works/fr/la-porte-etroite.mjs): checks the built book file directly
// (public/books/la-porte-etroite.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-porte-etroite --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "la-porte-etroite";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ROOT?: [string, number];
  PAGES: [string, number, unknown][];
  MISPRINTS: [string, string, number][];
  PRINTED: [string, string, number][];
  ERRATA: [string, string, string][];
  sectionsOf: (pages: ({ html: string } | null)[]) => { label: string; paragraphs: (Paragraph | symbol)[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 932;
/** The passages as cut that end inside a sentence: none. */
const CUT = 0;
/** The scene breaks the print marks (a wider space or an ornament), after each of which a passage opens. */
const BREAKS = 43;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
const LABELS = ["Épigraphe et dédicace", ...ROMAN.map((c) => `Chapitre ${c}`), "Journal d’Alissa"];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Efforcez-vous d’entrer par la porte étroite.\nLuc, XIII, 24.\nÀ\nM. A. G.";
const LAST = "Une servante entra qui apportait la lampe.";
/** The rendered pages as the build caches them (the checks against them are skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
const page = (revid: number) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string });
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The work's sections as its module reads them from the cached pages, or null without them. */
const sections = async () => {
  const mod = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
  const revids = [...(mod.ROOT ? [mod.ROOT[1]] : []), ...mod.PAGES.map(([, revid]) => revid)];
  if (!revids.every((revid) => existsSync(cached(revid)))) return null;
  return mod.sectionsOf([mod.ROOT ? page(mod.ROOT[1]) : null, ...mod.PAGES.map(([, revid]) => page(revid))]);
};

describe("La Porte étroite (la-porte-etroite)", () => {
  it("is one book, La Porte étroite", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["La Porte étroite"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "La Porte étroite",
      englishTitle: "Strait Is the Gate",
      language: "fr",
      author: "André Gide",
      category: "novels",
      yearLabel: "1909",
    });
    expect(work.description).toBe(
      "Jérôme aime depuis l'enfance sa cousine Alissa, qui l'aime aussi mais se refuse à lui pour suivre la porte étroite de la sainteté, et meurt seule, laissant un journal où elle dit son combat.",
    );
    // Wikisource asks for no credit, the transcription as the module mends it needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["La Porte étroite"]);
  });

  it("has its sections, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the epigraph and the dedication and closes on the lamp brought in, without the title page or the table", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["SOCIÉTÉ DV MERCVRE", "MCMIX", "TABLE DES MATIÈRES", "ne fait pas partie", "ANDRÉ GIDE"]) expect(all, left).not.toContain(left);
  });

  it("takes the misprints the transcription corrects, and keeps the print's own stray guillemet out", async () => {
    const { MISPRINTS, PRINTED, ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(MISPRINTS).toHaveLength(13);
    for (const misprint of ["connaisant", "maintetenant", "Nous étions. Je t’attends", "’T is"]) expect(all, misprint).not.toContain(misprint);
    expect(passageWith("Je t’attends.")).toContain("—\u00A0Je t’attends. Nous étions à la porte du cimetière.");
    expect(PRINTED).toEqual([]);
    expect(ERRATA).toEqual([]);
    expect(passageWith("fixe le but")).toMatch(/fixe le but\u202F!\u202F» Puis enfin/);
    // One guillemet, the quotation's, before the paragraph the reviews join to it: not the print's stray one.
    expect(passageWith("Puis enfin —")).toMatch(/avance toujours\u202F! fixe le but\u202F!\u202F» Puis enfin —/);
  });

  it("sets the letters' lines and the journal's dates apart, and keeps a sentence with the signature it runs into", () => {
    expect(passageWith("Jusqu’à la fin je serai ton")).toContain("Jusqu’à la fin je serai ton\nAlissa.\u202F»");
    expect(texts.filter((text) => text.includes("Quel charme vainqueur du monde\nVers Dieu m’élève aujourd’hui"))).toHaveLength(2);
    expect(texts.filter((text) => /^16 septembre, 10 heures du soir\.\n/.test(text))).toHaveLength(1);
    // Abel's speech, which the dash opened, carried on after the line he quotes with the guillemet de suite and closed.
    expect(passageWith("j’idolâtre Juliette")).toMatch(/\n«\u202FJ’aime, .* j’idolâtre Juliette\u202F!\u202F»\n»\u202FDepuis longtemps .*beau-frère…\u202F»$/u);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(texts.filter((text) => text.includes("\n")).length).toBe(53);
    for (const kept of ["Alissa", "Jérôme", "Juliette", "Abel", "Fongueusemare", "cœur", "IVe Cantique"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired, and none on an abbreviation", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
    // The sentence rules are given the abbreviations the text uses (M., Mme, Mlle …), so no passage ends on one.
    expect(texts.filter((text) => /(?:^|[\s\u00A0])(?:M|MM|Mme|Mmes|Mlle|Mlles|St|Ste|chap)\.?$/u.test(text.trim()))).toEqual([]);
  });

  it("ends a passage at every scene break, which the next passage opens after", async (context) => {
    const read = await sections();
    if (!read) return context.skip();
    let breaks = 0;
    for (const [s, { label, paragraphs }] of read.entries()) {
      const ends = new Set<number>();
      let at = 0;
      for (const [section, , text] of book.passages) if (section === s) ends.add((at += wordsOf(text).length));
      let scene = 0;
      for (const [i, paragraph] of paragraphs.entries()) {
        if (typeof paragraph !== "symbol") scene += wordsOf(paragraph.text).length;
        else {
          expect(ends.has(scene), `${label}: a passage runs across the scene break before paragraph ${i + 1}`).toBe(true);
          breaks++;
        }
      }
    }
    expect(breaks).toBe(BREAKS);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const read = await sections();
    if (!read) return context.skip();
    expect(read.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of read.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs.flatMap((paragraph) => (typeof paragraph === "symbol" ? [] : [paragraph.text])).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
  });
});
