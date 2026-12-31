// Boule de suif, Guy de Maupassant (scripts/works/fr/boule-de-suif.mjs): checks the built book file directly
// (public/books/boule-de-suif.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=boule-de-suif --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "boule-de-suif";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number][];
  ERRATA: [string, string, string][];
  COQUILLES: { keepPrint: [string, string, number][] };
  STAGES: string[];
  sectionsOf: (pages: { html: string }[]) => { sections: { label: string; paragraphs: Paragraph[] }[] };
};

/** Passages as cut, before any review. */
const AS_CUT = 343;
/** The five stages of a tale, in French. */
const STAGES = ["Début", "Première partie", "Milieu", "Dernière partie", "Fin"];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Pendant plusieurs jours de suite des lambeaux d’armée en déroute avaient traversé la ville.";
const LAST = "Et Boule de suif pleurait toujours ; et parfois un sanglot qu’elle n’avait pu retenir passait, entre deux couplets, dans les ténèbres.";
/** The rendered page as the build caches it (the check that reads it is skipped without it). */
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

describe("Boule de suif (boule-de-suif)", () => {
  it("is one book, cited by the five stages of a tale", async () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Boule de suif"]);
    expect(book.sections).toEqual(STAGES.map((stage) => [0, stage]));
    expect((await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).STAGES).toEqual(STAGES);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Boule de suif",
      englishTitle: "Boule de Suif",
      language: "fr",
      author: "Guy de Maupassant",
      category: "novels",
      yearLabel: "1880",
    });
    expect(work.description).toMatch(/^Pendant l'hiver de 1870/);
    // Wikisource asks for no credit, the validated text, put right where it departs from the scan, needs no caution,
    // and the story is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Boule de suif"]);
  });

  it("opens on the routed army and closes on Boule de suif's tears, without the heading or the other stories", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(plain(texts.at(-1)!).endsWith(` ${LAST}`)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(4);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(96);
    for (const left of ["BOULE DE SUIF", "SOIRÉES DE MÉDAN", "Zola", "Huysmans", "L’Attaque du moulin"]) expect(all, left).not.toContain(left);
  });

  it("follows the 1880 print where the transcription departs from it", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(18);
    for (const [, , read] of ERRATA) expect(plain(all), read).toContain(plain(read));
    for (const [, found, read] of ERRATA) if (!plain(read).includes(plain(found))) expect(plain(all), found).not.toContain(plain(found));
    expect(passageWith("un pavé de Pont-Lévêque")).toBeTruthy();
    expect(passageWith("des marchands de vin en gros de la rue Grand-Pont")).toBeTruthy();
    expect(passageWith("— « Comment. Vous êtes sûr ?")).toBeTruthy();
  });

  it("keeps the print's mark where the proofreaders changed it, and takes their corrections of its misprints", async () => {
    const { COQUILLES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(COQUILLES.keepPrint).toEqual([["jeune\u00A0?", "jeune\u00A0!", 1]]);
    expect(passageWith("si le prince impérial n’était pas si jeune")).toMatch(/si jeune\u202F\?$/);
    expect(passageWith("Ne vous avait-on pas donné")).toBeTruthy();
    expect(passageWith("et complétant sa physionomie")).toBeTruthy();
  });

  it("sets the lines of the Marseillaise Cornudet hums on lines of their own", () => {
    expect(passageWith("Amour sacré de la patrie")).toContain("les paroles\u00A0:\nAmour sacré de la patrie,\nConduis, soutiens, nos bras vengeurs,\nLiberté, liberté chérie,\nCombats avec tes défenseurs\u202F!");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2029\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u007F-\u009F']|^\s|\s$|\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Loiseau", "Cornudet", "Carré-Lamadon", "Bréville", "Follenvie", "Tôtes", "phthisique", "Foulez-fous tescentre", "cœur"]) expect(plain(all), kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, never on an abbreviation, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => /(?:^|[\s(«])(?:M|MM|Mme|Mmes|Mlle|Me|Dr|St)\.?$/u.test(text.trim()))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it.skipIf(!existsSync(cached(10269157)))("keeps every letter of the story, in order", async () => {
    const { sectionsOf, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { sections } = sectionsOf(PAGES.map(([, revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    expect(sections).toHaveLength(1);
    const source = sections[0].paragraphs.map((p) => (typeof p === "symbol" ? "" : p.text)).join(" ");
    expect(wordsOf(texts.join(" "))).toBe(wordsOf(source));
  });
});
