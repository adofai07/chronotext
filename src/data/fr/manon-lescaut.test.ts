// Manon Lescaut, Antoine François Prévost (scripts/works/fr/manon-lescaut.mjs): checks the built book file directly
// (public/books/manon-lescaut.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=manon-lescaut --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "manon-lescaut";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Spec = {
  pages: [string, number, string, unknown][];
  misprints: [string, string, number][];
  printed: [string, string, number][];
  errata: [string, string, string, number][];
  mended: [string, string, string, number][];
};
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; SPEC: Spec; ERRATA: Spec["errata"] };
type Reader = { molandSections: (pages: { html: string }[], spec: Spec) => { label: string; paragraphs: Paragraph[] }[] };

/** Passages as cut, before any review. */
const AS_CUT = 1257;
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Quoique j’eusse pu faire entrer dans mes Mémoires les aventures du chevalier des Grieux";
const LAST = "chez un gentilhomme de mes parents, où mon frère m’écrit qu’il doit attendre mon arrivée.";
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

describe("Manon Lescaut (manon-lescaut)", () => {
  it("is one book, Manon Lescaut", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Manon Lescaut"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Manon Lescaut",
      englishTitle: "Manon Lescaut",
      language: "fr",
      author: "Antoine François Prévost",
      category: "novels",
      yearLabel: "1731",
    });
    expect(work.description).toBe(
      "Le jeune chevalier des Grieux sacrifie sa famille, sa fortune et son honneur à l'inconstante Manon Lescaut, la suit jusqu'en Louisiane où elle est déportée, et la voit mourir dans le désert.",
    );
    // Wikisource asks for no credit, and the validated transcription, measured within the bar and put right where it
    // departs from its scan, needs no caution.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the author's notice and the two parts, in order", () => {
    expect(book.sections).toEqual([
      [0, "Avis de l’Auteur"],
      [0, "Première partie"],
      [0, "Seconde partie"],
    ]);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on the author's notice and closes on des Grieux's return, without the editor's notice, the essay or the closing lines", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["AVIS DE L’AUTEUR", "PREMIÈRE PARTIE", "fin de la première partie", "dernière partie", "Gustave Planche", "Notice sur", "abbé Prévost"]) expect(all, left).not.toContain(left);
    expect(passageWith("Voici donc son récit")).toContain("Voici donc son récit, auquel je ne mêlerai, jusqu’à la fin, rien qui ne soit de lui.");
  });

  it("keeps Horace's and Racine's lines and the letter's signature on lines of their own", () => {
    expect(passageWith("Ut jam nunc dicat")).toContain("Ut jam nunc dicat jam nunc debentia dici,\nPleraque differat, ac praesens in tempus omittat.");
    expect(passageWith("deux vers de Racine")).toContain("deux vers de Racine,\nMoi\u202F! vous me soupçonnez de cette perfidie\u202F?\nMoi\u202F! je pourrais souffrir un visage odieux");
    expect(passageWith("Votre fidèle amante")).toMatch(/Il était signé\u00A0: Votre fidèle amante,\nManon Lescaut\.\u202F»$/);
  });

  it("follows the print where the transcription departs from it, and mends its quotation marks", async () => {
    const { ERRATA, SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(24);
    for (const [, , read] of ERRATA) expect(plain(all), read).toContain(plain(read));
    for (const gone of [/vous marquer mon immortelle/, /J’employai la nuit/, /qui était sur sa table/, /qui c’est connu/, /dernier sol\b/]) expect(all).not.toMatch(gone);
    expect(SPEC.mended).toHaveLength(2);
    expect(all).toContain("cette démarche pour elle.\u202F» Il me laissa seul");
    expect(all).toContain("pour exécuter mon dessein.\u202F»");
    // The coquilles: misprints mended, and the print's semicolon kept.
    expect(SPEC.misprints.map(([print]) => print)).toEqual(["pendre", "comparaisson", "promptitude", "coquinait"]);
    expect(SPEC.printed).toEqual([["perdre ;", "perdre,", 1]]);
    expect(passageWith("qu’il allait nous perdre")).toContain("qu’il allait nous perdre\u202F; il m’arracha ma canne");
    for (const mended of ["pour y prendre mon argent", "cette comparaison", "par sa promptitude.", "qu’un malheureux coquin ait"]) expect(all, mended).toContain(mended);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses; the print's asterisks (M. de G*** M***) stay.
    const bad = /[\u2015\u2029\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$|\s,|_|--|\[|\]/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["des Grieux", "Manon", "Tiberge", "Lescaut", "G*** M***", "Saint-Lazare", "Nouvelle-Orléans", "Synnelet"]) expect(all, kept).toContain(kept);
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
