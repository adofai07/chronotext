// Zadig, ou la Destinée, Voltaire (scripts/works/fr/zadig.mjs): checks the built book file directly
// (public/books/zadig.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=zadig --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "zadig";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Spec = { pages: [string, number, string, unknown][]; misprints: [string, string, number][]; errata: [string, string, string, number][]; mended: [string, string, string, number][] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; SPEC: Spec; ERRATA: Spec["errata"] };
type Reader = { molandSections: (pages: { html: string }[], spec: Spec) => { label: string; paragraphs: Paragraph[] }[] };

/** Passages as cut, before any review. */
const AS_CUT = 536;
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Je soussigné, qui me suis fait passer pour savant, et même pour homme d’esprit, ai lu ce manuscrit";
const LAST = "elle était gouvernée par la justice et par l’amour. On bénissait Zadig, et Zadig bénissait le Ciel.";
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

describe("Zadig, ou la Destinée (zadig)", () => {
  it("is one book, Zadig", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Zadig, ou la Destinée"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Zadig, ou la Destinée",
      englishTitle: "Zadig, or The Book of Fate",
      language: "fr",
      author: "Voltaire",
      category: "novels",
      yearLabel: "1747",
    });
    expect(work.description).toBe(
      "À Babylone, le sage Zadig, tour à tour comblé et persécuté, ministre, fugitif puis esclave, apprend de l'ermite Jesrad que la Providence passe les vues des hommes, et finit roi auprès d'Astarté.",
    );
    // Wikisource asks for no credit, and the transcription, collated with the scan and put right where it departs from
    // it, needs no caution.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the approbation, the epistle and the twenty-one chapters, in order", () => {
    const labels = book.sections.map(([, label]) => label);
    expect(labels).toHaveLength(23);
    expect(labels.slice(0, 3)).toEqual(["Approbation", "Épître dédicatoire", "Chapitre I. Le borgne"]);
    expect(labels).toContain("Chapitre XIV. La danse");
    expect(labels).toContain("Chapitre XV. Les yeux bleus");
    expect(labels.at(-1)).toBe("Chapitre XXI. Les énigmes");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(22);
  });

  it("opens on Voltaire's approbation and closes on the reign of Zadig, without the title page, headings or notes", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["APPROBATION", "ÉPÎTRE DÉDICATOIRE", "HISTOIRE ORIENTALE", "CHAPITRE", "LES ÉNIGMES", "Voyez, tome", "(B.)", "manuscrit qu’on a retrouvé"]) expect(all, left).not.toContain(left);
  });

  it("keeps the epistle's date and signature, and the verse, on lines of their own", () => {
    expect(passageWith("Le 10 du mois de schewal")).toMatch(/^Le 10 du mois de schewal, l’an 837 de l’hégire.\n/);
    expect(texts.filter((text) => /\nSadi\.$/.test(text))).toHaveLength(1);
    expect(passageWith("Sur le trône affermi le roi")).toContain("Par les plus grands forfaits j’ai vu troubler la terre.\nSur le trône affermi le roi sait tout dompter.");
    expect(passageWith("Que son mérite est extrême")).toContain("Que son mérite est extrême\u202F!\nQue de grâces\u202F! que de grandeur\u202F!");
  });

  it("follows the print where the transcription departs from it", async () => {
    const { ERRATA, SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(90);
    for (const [, , read] of ERRATA) expect(plain(all), read).toContain(plain(read));
    for (const gone of [/répond-il/, /aux pieds de la statue/, /\bpaierait\b/, /Votre majesté/, /de la gloire, et de/]) expect(all).not.toMatch(gone);
    for (const kept of ["répondit-il", "au pied de la statue", "payerait point mes fromages", "c’est Votre Majesté seule", "de la gloire et de l’abondance"]) expect(all, kept).toContain(kept);
    // The guillemets the transcription drops, as the print sets them.
    expect(all).toContain("vous n’y perdrez rien.\u202F» Le roi le laissa");
    expect(passageWith("doit régner")).toContain("doit régner\u202F;\u202F» ainsi on l’avait armé");
    // The misprints the transcription mends, marked or not, stay mended.
    expect(SPEC.misprints).toEqual([
      ["detersham", "Desterham", 1],
      ["sonnez", "son nez", 1],
    ]);
    for (const mended of ["du grand Desterham", "son nez, qui", "fait une plaie profonde", "porte cent coups"]) expect(all, mended).toContain(mended);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2029\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$|\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Zadig", "Astarté", "Moabdar", "Sétoc", "Missouf", "Jesrad", "Itobad", "très-sage"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, never on an abbreviation, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => /\b(?:M|MM|Mme|Mlle|St|chap)\.$/.test(text))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { molandSections } = await load<Reader>("../../../scripts/works/fr/candide.mjs");
    if (!SPEC.pages.every(([, revid]) => existsSync(cached(revid)))) return context.skip();
    const sections = molandSections(
      SPEC.pages.map(([, revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })),
      SPEC,
    );
    expect(sections.map(({ label }) => label)).toEqual(book.sections.map(([, label]) => label));
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map(({ text }) => text).join(" ")));
    }
  });
});
