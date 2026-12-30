// Arsène Lupin, gentleman-cambrioleur, Maurice Leblanc (scripts/works/fr/arsene-lupin-gentleman-cambrioleur.mjs): checks
// the built book file directly (public/books/arsene-lupin-gentleman-cambrioleur.json), so it runs before the work is in
// the catalog. Rebuild with
//   node scripts/build-books.mjs --only=arsene-lupin-gentleman-cambrioleur --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, with a space (or the line break
// before a line set apart); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "arsene-lupin-gentleman-cambrioleur";
const TITLE = "Arsène Lupin, gentleman-cambrioleur";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number][];
  STORIES: [string, string, number][];
  MISPRINTS: [string, string, number][];
  PRINTED: [string, string, number][];
  ERRATA: [string, string, string, number][];
  QUOTES: [string, string, string, number][];
  sectionsOf: (pages: { chapters: { html: string }[] }) => { label: string; book: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 1576;
/** The nine stories, as French titles them: each a book, and each book's one section. */
const STORIES = [
  "L'Arrestation d'Arsène Lupin",
  "Arsène Lupin en prison",
  "L'Évasion d'Arsène Lupin",
  "Le Mystérieux Voyageur",
  "Le Collier de la reine",
  "Le Sept de cœur",
  "Le Coffre-fort de Madame Imbert",
  "La Perle noire",
  "Herlock Sholmès arrive trop tard",
];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const DEDICATION = "À Pierre LAFITTE.\nMon cher ami,\nTu m’as engagé sur une route où je ne croyais point que je dusse jamais m’aventurer,";
const FIRST = "L’étrange voyage\u202F! Il avait si bien commencé cependant\u202F! Pour ma part, je n’en fis jamais qui s’annonçât sous de plus heureux auspices.";
const LAST = "Oui, le monde est trop petit pour qu’ils ne se rencontrent pas… et ce jour là…";
/** The rendered pages as the build caches them (the coverage check is skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
const html = (revid: number) => JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Arsène Lupin, gentleman-cambrioleur (arsene-lupin-gentleman-cambrioleur)", () => {
  it("is nine books, one for each story", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(STORIES);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: TITLE,
      englishTitle: "Arsène Lupin, Gentleman-Burglar",
      language: "fr",
      author: "Maurice Leblanc",
      category: "series-canons",
      yearLabel: "1907",
    });
    expect(work.description).toBe(
      "De son arrestation à bord de la Provence à sa rencontre avec Herlock Sholmès au château de Thibermesnil, les neuf premières aventures d'Arsène Lupin, le cambrioleur aux mille déguisements que traque l'inspecteur Ganimard.",
    );
    // Wikisource asks for no credit, the transcription read against its scan needs no caution, and the stories are prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(STORIES);
  });

  it("has the dedication in the first book, then each story as its own section, in order", () => {
    expect(book.sections).toEqual([[0, "Dédicace"], ...STORIES.map((title, i) => [i, title])]);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(STORIES.length);
  });

  it("opens on Leblanc's dedication and the voyage of the Provence, and closes on Sholmès and Lupin's next meeting", () => {
    expect(texts[0].startsWith(DEDICATION)).toBe(true);
    expect(texts[0].endsWith("mes sentiments d’affectueuse et fidèle reconnaissance.\nM. L.")).toBe(true);
    expect(texts[1].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out Claretie's preface, the title page, the table and the print's FIN", () => {
    for (const gone of ["Claretie", "PRÉFACE", "dit Voltaire", "Il était une fois, un gentilhomme cambrioleur", "TABLE DES MATIÈRES", "FIN"]) {
      expect(all, gone).not.toContain(gone);
    }
  });

  it("takes the misprints the transcription corrects, and keeps the print's reading where a correction would change it", async () => {
    const { MISPRINTS, PRINTED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    for (const misprint of ["verroux", "babut"]) {
      expect(MISPRINTS.map(([print]) => print), misprint).toContain(misprint);
      expect(all, misprint).not.toContain(misprint);
    }
    expect(passageWith("les pierres précieuses de lady Jerland")).toMatch(/il y aurait place pour toutes les pierres précieuses de lady Jerland\u202F\?$/);
    expect(passageWith("l’écrin était vide.")).toContain("Mais l’écrin était vide.");
    expect(PRINTED.map(([print, read]) => [print, read])).toEqual([
      ["informa", "s’informa"],
      ["déclanchement", "déclenchement"],
      ["ça", "çà"],
      ["innomable", "innommable"],
      ["Boule", "Boulle"],
    ]);
    expect(passageWith("La justice informa.")).toContain("La justice informa.");
    // The print spells the word both ways; the transcription's correction of the second is not taken.
    expect(passageWith("un second déclanchement")).toContain("Il se produisit un second déclanchement, mais cette fois");
    expect(passageWith("À la septième petite pierre")).toContain("un déclenchement se produisit");
    expect(all).not.toContain("innommable");
  });

  it("follows the print where the transcription departs from it", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA.length).toBe(5);
    const spaced = all.replace(/[\u00A0\u202F]/g, " ");
    for (const [, transcription, print] of ERRATA) {
      expect(spaced, print).toContain(print);
      expect(spaced, transcription).not.toContain(transcription);
    }
    expect(passageWith("le calme angoissant")).toContain("et le calme angoissant de l’eau endormie\u202F?");
  });

  it("keeps the lines set apart on lines of their own and carries the letters on with the guillemet de suite", async () => {
    const { QUOTES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(QUOTES.length).toBe(3);
    expect(passageWith("Monsieur le baron,")).toMatch(/Stupéfait, il lut\u00A0:\n«\u202FMonsieur le baron,\n»\u202FIl y a, dans la galerie/);
    expect(passageWith("Arsène.\u202F»")).toMatch(/^»\u202FArsène\.\u202F»\n/);
    expect(passageWith("Salvator.\u202F»")).toMatch(/de celui qui signe\n»\u202FVotre dévoué,\n»\u202FSalvator\.\u202F»$/);
    expect(passageWith("ILS ÉTAIENT FAUX")).toMatch(/(^|\n)«?\u202F?ILS ÉTAIENT FAUX\u202F!\u202F»\n/);
    // The newspaper's three lines are an indented paragraph in the print, read as one.
    expect(passageWith("Que M. Andermatt le veuille ou non")).toContain("«\u202FQue M. Andermatt le veuille ou non, il est dès à présent notre collaborateur dans l’œuvre que nous entreprenons.\u202F»");
    expect(texts.filter((text) => text.includes("\n")).length).toBe(10);
    expect(all).not.toMatch(/⁂/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Arsène Lupin", "Ganimard", "Herlock Sholmès", "Nelly", "cœur", "1º Lupin", "nº 24", "XVIe siècle"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
    expect(texts.filter((text) => /(?:^|[\s(])(?:MM|Mme|Mlle|Me|Mgr|St|Ste)\.$/.test(text))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!PAGES.every(([, revid]) => existsSync(cached(revid)))) return context.skip();
    const sections = sectionsOf({ chapters: PAGES.map(([, revid]) => ({ html: html(revid) })) });
    expect(sections.map(({ label }) => label)).toEqual(["Dédicace", ...STORIES]);
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const words = paragraphs.flatMap((p) => (typeof p === "symbol" ? [] : [p.text]));
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(words.join(" ")));
    }
  });
});
