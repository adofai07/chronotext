// Le Horla, Guy de Maupassant (scripts/works/fr/le-horla.mjs): checks the built book file directly
// (public/books/le-horla.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=le-horla --no-catalog
// The boundary and placement reviews may later join neighbouring passages of an entry, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-horla";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ENTRIES: string[];
  sectionsOf: (body: string, html: string) => [string, (string | symbol)[]][];
};

/** The Gutenberg file and the ebook's HTML the module pins, as the build caches them (the coverage check is skipped without them). */
const FILE = new URL("../../../.cache/gutenberg/10775.txt", import.meta.url);
const HTML = new URL("../../../.cache/web/fr/gutenberg/pg10775-images.html", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 242;
/** The diary's entries, as the sections cite them (the two dated 19 août make one section). */
const LABELS = [
  "8 mai", "12 mai", "16 mai", "18 mai", "25 mai", "2 juin", "3 juin", "2 juillet", "3 juillet", "4 juillet", "5 juillet",
  "6 juillet", "10 juillet", "12 juillet", "14 juillet", "16 juillet", "19 juillet", "21 juillet", "30 juillet", "2 août",
  "4 août", "6 août", "7 août", "8 août", "9 août", "10 août", "11 août", "12 août, 10 heures du soir", "13 août", "14 août",
  "15 août", "16 août", "17 août", "18 août", "19 août", "20 août", "21 août", "10 septembre",
];
/** The story's first passage and its last, as cut. */
const FIRST = "8 mai. —\u00A0Quelle journée admirable\u202F! J'ai passé toute la matinée étendu sur l'herbe, devant ma maison,";
const LAST = "Alors... alors... il va donc falloir que je me tue moi\u202F!...";
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Le Horla (le-horla)", () => {
  it("is one book, the story only", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Horla"]);
    // A short work: fewer passages than a full text, at least 100 as cut (the corpus tests' SHORT_WORKS rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    expect(AS_CUT).toBeGreaterThanOrEqual(100);
    expect(AS_CUT).toBeLessThan(250);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Horla",
      englishTitle: "The Horla",
      language: "fr",
      author: "Guy de Maupassant",
      category: "novels",
      yearLabel: "1887",
    });
    expect(work.description).toBe(
      "Du 8 mai au 10 septembre, le journal d'un homme qui sent rôder dans sa maison au bord de la Seine un être invisible qui boit son eau et lui prend sa volonté, jusqu'à l'incendie où il croit le tuer.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("cites the diary by its dated entries, in order", async () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
    // The module's own list keeps both entries of 19 août.
    const { ENTRIES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ENTRIES.filter((date) => date === "19 août")).toHaveLength(2);
  });

  it("opens on the first entry and closes on the narrator's last words, without the other stories of the collection", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    // A short work's first and last passages lie within 2% of its ends.
    expect(book.passages[0][1]).toBeLessThanOrEqual(2);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(98);
    // Each entry keeps its date at its head, as the print runs it into the first line.
    expect(passageWith("Je suis perdu")).toMatch(/^14 août\. —\u00A0Je suis perdu\u202F!/);
    expect(passageWith("10 heures du soir")).toMatch(/^12 août, 10 heures du soir\. —\u00A0Tout le jour/);
    for (const left of ["AMOUR", "LE TROU", "TABLE", "FIN", "Gutenberg", "1887", "*"]) expect(all, left).not.toContain(left);
  });

  it("restores œ and puts the transcription's slip right", () => {
    for (const kept of ["cœur", "œil", "sœur", "bœuf", "œuvre", "moelles"]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/\b(?:coeur|oeil|soeur|boeuf|oeuvre)\b/);
    expect(passageWith("Quand elle fut partie")).toContain("Quand elle fut partie, je courus chez le docteur.");
    expect(all).not.toContain("elle fui partie");
  });

  it("carries Dr Parent's speech and the Revue's article on with the guillemet de suite", () => {
    expect(passageWith("Mais, depuis un peu plus d'un siècle")).toMatch(/^»\u202FMais, depuis un peu plus d'un siècle/);
    expect(passageWith("M. le professeur Don Pedro Henriquez")).toMatch(/»\u202FM\. le professeur Don Pedro Henriquez/);
    // Voltaire's words stay whole inside the doctor's speech.
    expect(passageWith("Dieu a fait l'homme à son image")).toContain("«\u202FDieu a fait l'homme à son image, mais l'homme le lui a bien rendu.\u202F»");
    // A passage may end on them, the doctor's speech closed after them, each quotation with its own mark.
    expect(passageWith("Dieu a fait l'homme à son image")).toMatch(/bien rendu\.\u202F»\u202F»$/);
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]#\u2060-\u2064\u001F\uE000-\uF8FF\u0000-\u001F]|--|^\s|\s$/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["soyions", "trois-mats", "Grenouillière", "goëlettes"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "fr"), `…${text.slice(-40)}`).toBe(true);
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE) || !existsSync(HTML))("keeps every letter of the story, in order", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const sections = sectionsOf(stripGutenbergBoilerplate(readFileSync(FILE, "utf8")), readFileSync(HTML, "utf8"));
    const labels = [...new Set(sections.map(([label]) => label))];
    expect(labels).toEqual(LABELS);
    for (const [s, label] of labels.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const source = sections.filter(([l]) => l === label).flatMap(([, paragraphs]) => paragraphs.filter((p): p is string => typeof p === "string"));
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(source.join(" ")));
    }
  });
});
