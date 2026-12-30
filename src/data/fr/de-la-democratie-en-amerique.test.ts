// De la démocratie en Amérique, Alexis de Tocqueville (scripts/works/fr/de-la-democratie-en-amerique.mjs): checks the
// built book file directly (public/books/de-la-democratie-en-amerique.json), so it runs before the work is in the
// catalog. Rebuild with
//   node scripts/build-books.mjs --only=de-la-democratie-en-amerique --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "de-la-democratie-en-amerique";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (files: { text: string; html: string }[]) => [string, Paragraph[]][];
  TOMES: { gutenberg: number }[];
};

/** The Gutenberg files and HTML the module pins, as the build caches them (the coverage check is skipped without them). */
const IDS = [30513, 30514, 30515, 30516];
const FILES = IDS.map((id) => new URL(`../../../.cache/gutenberg/${id}.txt`, import.meta.url));
const HTML = IDS.map((id) => new URL(`../../../.cache/web/fr/gutenberg/pg${id}-images.html`, import.meta.url));
/** Passages as cut, before any review. */
const AS_CUT = 6806;
const FIRST = "Quelque grands et soudains que soient les événements qui viennent de s'accomplir en un moment sous nos yeux";
const LAST = "existence plus laborieuse, plus troublée, plus précaire et plus grande.\nA. DE TOCQUEVILLE,\nMembre de l'Institut.";
const ROMAN = (n: number) => ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI"].slice(0, n);
/** The sections: the four tomes, their parts and chapters, as the print heads them. */
const LABELS = [
  "Tome I, avertissement de la dixième édition",
  "Tome I, introduction",
  ...ROMAN(8).map((n) => `Tome I, chapitre ${n}`),
  "Tome II",
  ...ROMAN(10).map((n) => `Tome II, chapitre ${n}`),
  "Tome II, conclusion",
  "Tome III, avertissement",
  ...ROMAN(21).map((n) => `Tome III, première partie, chapitre ${n}`),
  ...ROMAN(20).map((n) => `Tome III, deuxième partie, chapitre ${n}`),
  ...ROMAN(26).map((n) => `Tome IV, troisième partie, chapitre ${n}`),
  "Tome IV, quatrième partie",
  ...ROMAN(8).map((n) => `Tome IV, quatrième partie, chapitre ${n}`),
  "Tome IV, appendice",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("De la démocratie en Amérique (de-la-democratie-en-amerique)", () => {
  it("is one book, the four tomes of 1848 in their order", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["De la démocratie en Amérique"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "De la démocratie en Amérique",
      englishTitle: "Democracy in America",
      language: "fr",
      author: "Alexis de Tocqueville",
      category: "history-documents",
      yearLabel: "1835–1840",
    });
    expect(work.description).toMatch(/^De la commune de la Nouvelle-Angleterre à la constitution fédérale/);
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("opens on the Avertissement of 1848 and closes on the appendix, each tome where it should", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    const sectionOf = (needle: string) => book.sections[book.passages.find(([, , text]) => text.includes(needle))![0]][1];
    expect(sectionOf("Parmi les objets nouveaux qui, pendant mon séjour")).toBe("Tome I, introduction");
    expect(sectionOf("Jusqu'à présent j'ai examiné les institutions")).toBe("Tome II");
    expect(sectionOf("Je pense qu'il n'y a pas, dans le monde civilisé")).toBe("Tome III, première partie, chapitre I");
    expect(sectionOf("Je remplirais mal l'objet de ce livre")).toBe("Tome IV, quatrième partie");
    expect(sectionOf("M. Cherbuliez, professeur de droit public")).toBe("Tome IV, appendice");
  });

  it("leaves out the notes, the summaries under the headings, the headings and the constitutions", () => {
    for (const left of [
      // Footnotes and their calls, and the end notes and theirs.
      "Voyez la carte placée à la fin de l'ouvrage",
      "C'est en avril 1704 que parut le premier journal américain",
      "Il y a cependant des aristocraties qui ont fait avec ardeur le commerce",
      "(A)",
      "TN-",
      // The summaries and headings.
      "Vallée du Mississipi. —",
      "Il faut faire une grande division entre les partis. —",
      "CHAPITRE",
      "DU SYSTÈME COMMUNAL",
      // The constitutions of tome I's appendix, and the tables of contents.
      "Nous, le peuple des États-Unis",
      "TABLE DES MATIÈRES",
      "PAGNERRE",
    ]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("takes œ from the HTML, and sets the passages it quotes as the print does", () => {
    expect(all).not.toMatch(/\b(?:m|c|s|v|b|man)oe(?:urs?|uvres?|ux?|il)\b/);
    for (const kept of ["mœurs", "cœur", "œuvre", "l'avénement"]) expect(all, kept).toContain(kept);
    expect(passageWith("Dans toute cette affaire, le langage tenu par Jackson")).toContain("que je traduis fidèlement\u00A0: «\u202FDans toute cette affaire");
    expect(passageWith("(Vincenne's Gazette.)")).toMatch(/^\(Vincenne's Gazette\.\)\nBien des gens en France/);
    expect(passageWith("Aux Rochers, 3 octobre 1675.")).toMatch(/en rend compte à sa fille\u00A0:\nAux Rochers, 3 octobre 1675\.$/);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(![...FILES, ...HTML].every((file) => existsSync(file)))("keeps every letter of the text it reads, in order", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const files = IDS.map((_, t) => ({ text: stripGutenbergBoilerplate(readFileSync(FILES[t], "utf8")), html: readFileSync(HTML[t], "utf8") }));
    const sections = sectionsOf(files);
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , passage]) => passage);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map((paragraph) => paragraph.text).join(" ")));
    }
    // And against the files: every paragraph set flush left in the runs of text the work takes is in the book, word for
    // word and in order (the summaries and notes are set in from the margin, and the headings are in capitals).
    const fold = (text: string) => wordsOf(text).replace(/œ/g, "oe").replace(/Œ/g, "OE");
    const book1 = fold(all);
    const runs: [number, string, string][] = [
      [0, "\nAVERTISSEMENT\n", "\nNOTES.\n"],
      [1, "\nDE LA\n\nDÉMOCRATIE\n\nEN AMÉRIQUE.\n", "\nNOTES.\n"],
      [2, "\nAVERTISSEMENT.\n", "\nFIN DU TOME TROISIÈME.\n"],
      [3, "\nTROISIÈME PARTIE.\n", "\nFIN DU TOME QUATRIÈME.\n"],
      [3, "\nAPPENDICE\n", "\nTABLE\n"],
    ];
    let at = 0;
    let count = 0;
    for (const [t, from, to] of runs) {
      const raw = files[t].text.replace(/\r\n?/g, "\n");
      const begin = raw.indexOf(from);
      const run = raw.slice(begin, raw.indexOf(to, begin));
      for (const paragraph of run.split(/\n\s*\n/).filter((block) => /^[^\s[]/.test(block) && /\p{Ll}/u.test(block))) {
        const words = fold(paragraph.replace(/\[(?:\d+|[A-Z]|TN-[A-Z0-9]+)\]/g, "").replace(/ ?\(_[A-Z]_\)/g, ""));
        const found = book1.indexOf(words, at);
        expect(found, paragraph.slice(0, 60)).toBeGreaterThanOrEqual(at);
        at = found + words.length;
        count++;
      }
    }
    expect(count).toBe(4571);
  });
});
