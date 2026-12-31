// Trois Contes, Gustave Flaubert (scripts/works/fr/trois-contes.mjs): checks the built book file directly
// (public/books/trois-contes.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=trois-contes --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a part, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "trois-contes";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Erratum = [string, string, number];
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (text: string) => [string, Paragraph[], string][];
  withLigatures: (text: string) => string;
  SLIPS: Erratum[];
  ERRATA: Erratum[];
};

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/12065.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 804;
/** The tales, each a book, and their parts. */
const BOOKS = ["Un cœur simple", "La Légende de saint Julien l'Hospitalier", "Hérodias"];
const PARTS = [["I", "II", "III", "IV", "V"], ["I", "II", "III"], ["I", "II", "III"]];
/** The first passage and the last, as cut. */
const FIRST = "Pendant un demi-siècle, les bourgeoises de Pont-l'Évêque envièrent à Mme Aubain sa servante Félicité.";
const LAST = "Comme elle était très lourde, ils la portaient alternativement.";
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Trois Contes (trois-contes)", () => {
  it("is three books, the three tales", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(BOOKS);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Trois Contes",
      englishTitle: "Three Tales",
      language: "fr",
      author: "Gustave Flaubert",
      category: "series-canons",
      yearLabel: "1877",
    });
    expect(work.description).toBe(
      "La servante Félicité et son perroquet Loulou, Julien le chasseur maudit qui tue ses parents puis porte le lépreux, et Hérodias qui obtient la tête de Iaokanann par la danse de Salomé.",
    );
    expect(work.books.map(({ title }) => title)).toEqual(BOOKS);
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has each tale's numbered parts, in order", () => {
    expect(book.sections).toEqual(PARTS.flatMap((parts, b) => parts.map((part) => [b, part])));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(book.sections.length - 1);
    for (const opening of ["Le père et la mère de Julien habitaient un château", "La citadelle de Machærous se dressait"]) {
      expect(passageWith(opening).startsWith(opening), opening).toBe(true);
    }
  });

  it("opens on Félicité and closes on the head of Iaokanann carried to Galilee, without the title page", () => {
    expect(texts[0]).toBe(FIRST);
    expect(texts.at(-1)!.endsWith(` ${LAST}`)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["CINQUIÈME ÉDITION", "GUSTAVE FLAUBERT", "TROIS CONTES", "FIN"]) expect(all, left).not.toContain(left);
  });

  it("keeps the printing's readings and sets its ligatures", () => {
    expect(passageWith("dont les rentes montaient")).toContain("dont les rentes montaient à 8,000 francs tout au plus");
    expect(all).toContain("deux enfants très-jeunes");
    for (const word of ["cœur", "sœur", "œil", "bœufs", "chœur", "mœurs", "désœuvrement", "Mira-Cœti", "Machærous", "Mannaeï", "Mannaëi"]) expect(all, word).toContain(word);
    expect(all).not.toMatch(/\b(?:c|s|b|ch|m)oeu|\boeil|Machaerous/);
    // The print's own spelling, once, of the citadel's name.
    expect(passageWith("dans Machaërous")).toContain("cette nuit même, dans Machaërous.");
  });

  it("puts right the transcription's slips, as the 1877 printing reads", () => {
    expect(passageWith("cueillir des bluets")).toContain("se précipitait pour cueillir des bluets,");
    expect(all).toContain("Les mouvements de son cœur se ralentirent un à un, plus vagues");
    expect(all).toContain("chiens bretons, tiquetés de blanc");
    expect(all).toContain("dormaient contre les murs");
    expect(all).toContain("Depuis ce temps-là il me déchire.");
    expect(all).toContain("sa toge, avec ses deux coudes écartés");
    expect(all).toContain("Absalon a couché");
    expect(all).toContain("d'un air enfantin\u00A0:");
    expect(all).toContain("«\u202FJe veux que tu me donnes dans un plat, la tête...\u202F»");
    for (const slip of ["bleuets", "donnaient contre", "tachetés", "Absalom", "Vitelius", "Engeddi", "avec, ses"]) expect(all, slip).not.toContain(slip);
  });

  it("carries a quotation on with the guillemet de suite, a reply's set before its dash", () => {
    expect(passageWith("Et pour toi")).toMatch(/sans doute\u202F\? »\u202F—\u00A0Et pour toi\u202F! j'ai à t'apprendre une chose considérable\.\u202F»/);
    expect(passageWith("Par moments il s'agite")).toContain("—\u00A0Par moments il s'agite");
    expect(passageWith("Des gens, au bord du fleuve")).toContain("pour la récolte du baume. «\u202FDes gens, au bord du fleuve");
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]\u2060-\u2064\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Félicité", "Loulou", "Pont-l'Évêque", "Julien", "Iaokanann", "Hérodias", "Salomé"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "fr"), text).toBe(true);
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the tales, in order", async () => {
    const { sectionsOf, withLigatures, SLIPS, ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const raw = stripGutenbergBoilerplate(readFileSync(FILE, "utf8"));
    // Against the file itself: from Un cœur simple to the closing "FIN", less the headings, with the ligatures set and
    // the slips and errata applied, each found once.
    let text = withLigatures(raw);
    for (const [printed, read] of [...SLIPS, ...ERRATA]) {
      expect(text.split(printed).length - 1, printed).toBe(1);
      text = text.replace(printed, read);
    }
    const start = text.indexOf("Pendant un demi-siècle");
    const body = text.slice(start, text.indexOf("\n      FIN", start));
    const headings = /^\s*(?:[IVX]+|LA LÉGENDE|DE|SAINT JULIEN L'HOSPITALIER|HÉRODIAS)\s*$/gm;
    expect(wordsOf(all)).toBe(wordsOf(body.replace(headings, "")));
    const sections = sectionsOf(raw);
    expect(sections.map(([label, , tale]) => [BOOKS.indexOf(tale), label])).toEqual(book.sections);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , passage]) => passage);
      const source = paragraphs.map((paragraph) => (typeof paragraph === "symbol" ? "" : paragraph.text)).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(source));
    }
  });
});
