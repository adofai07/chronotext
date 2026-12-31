// Journal des Goncourt (scripts/works/fr/journal-des-goncourt.mjs): checks the built book file directly
// (public/books/journal-des-goncourt.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=journal-des-goncourt --no-catalog
// The boundary and placement reviews may later join neighbouring passages of an entry, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "journal-des-goncourt";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Volume = { title: string; gutenberg: number; start: string; end: string; errata: [string, string, number][] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  VOLUMES: Volume[];
  volumeSections: (text: string, volume: Volume) => { label: string; book: string; paragraphs: Paragraph[] }[];
  dropNotes: (text: string, what: string) => { text: string };
};
type Reader = { applyErrata: (text: string, errata: [string, string, number][], what: string) => string };

const GUTENBERG = [14799, 14803, 17123, 17238, 17420, 17505, 17746, 17947, 18055];
/** The Gutenberg files the module pins, as the build caches them (the coverage check is skipped without them). */
const FILES = GUTENBERG.map((id) => new URL(`../../../.cache/gutenberg/${id}.txt`, import.meta.url));
/** Passages as cut, before any review. */
const AS_CUT = 15734;
/** The passages as cut that end inside a sentence: periods longer than a card, cut at a comma, and a salutation. */
const CUT = 40;
/** The nine volumes, one book each. */
const BOOKS = ["Tome premier", "Tome deuxième", "Tome troisième", "Tome quatrième", "Tome cinquième", "Tome sixième", "Tome septième", "Tome huitième", "Tome neuvième"];
const years = (book: number, from: number, to: number, preface = false): [number, string][] => [
  ...(preface ? [[book, "Préface"] as [number, string]] : []),
  ...Array.from({ length: to - from + 1 }, (_, k) => [book, `Année ${from + k}`] as [number, string]),
];
/** The sections: Edmond's prefaces and the years as headed. */
const SECTIONS: [number, string][] = [
  ...years(0, 1851, 1861, true), ...years(1, 1862, 1865), ...years(2, 1866, 1870), ...years(3, 1870, 1871, true), ...years(4, 1872, 1877, true),
  ...years(5, 1878, 1884, true), ...years(6, 1885, 1888), ...years(7, 1889, 1891), ...years(8, 1892, 1895, true),
];
const FIRST = "Ce journal est notre confession de chaque soir\u00A0: la confession de deux vies inséparées dans le plaisir";
const LAST = "me dit\u00A0: «\u202FVous me parlez, monsieur\u202F?\u202F»";
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone, œ as the transcription writes it. */
const wordsOf = (text: string) => text.replace(/œ/g, "oe").replace(/Œ/g, "OE").replace(/[^\p{L}\p{N}]/gu, "");

describe("Journal des Goncourt (journal-des-goncourt)", () => {
  it("is the nine volumes, one book each, cited by preface and year", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(BOOKS);
    expect(book.sections).toEqual(SECTIONS);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Journal des Goncourt",
      englishTitle: "The Goncourt Journals",
      language: "fr",
      author: "Edmond et Jules de Goncourt",
      category: "memoirs-letters",
      yearLabel: "1887–1896",
    });
    expect(work.description).toBe(
      "De 1851 à 1895, les deux frères puis Edmond seul notent les dîners Magny et chez Brébant, les mots de Gavarni, de Flaubert, de Sainte-Beuve et de Daudet, le siège de Paris et la Commune, et la vie littéraire de leur temps.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("opens on the first preface and closes on the last entry, without the footnotes, half-titles or tables", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["TABLE ALPHABÉTIQUE", "FIN DU", "MÉMOIRES DE LA VIE LITTÉRAIRE", "Je refonds dans notre JOURNAL", "QUATRIÈME MILLE", "RUE DE GRENELLE"]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).not.toMatch(/\[\d+\]|\[Note/);
    // Edmond's prefaces, each with its signature and date on lines of their own.
    expect(passageWith("Schliersee, août 1872").endsWith("le confident de ma pensée.\nEDMOND DE GONCOURT.\nSchliersee, août 1872.")).toBe(true);
    expect(passageWith("Auteuil, 15 mars 1896")).toMatch(/de mon vivant\.\nEDMOND DE GONCOURT\.\nAuteuil, 15 mars 1896\.$/);
    expect(passageWith("Vendredi 1er janvier 1892")).toMatch(/^Vendredi 1er janvier 1892\. —\u00A0Ce premier jour de l'an/);
  });

  it("gives the print's œ back, and puts right the transcription's slips", () => {
    for (const word of ["cœur", "œil", "œuvre", "sœur", "mœurs", "bœuf", "Lebœuf", "SŒUR PHILOMÈNE", "Goethe", "moelle"]) expect(all, word).toContain(word);
    expect(all).not.toMatch(/\b(?:coeur|oeil|oeuvre|soeur|moeurs|boeuf)/i);
    expect(passageWith("la pièce des DEUX SŒURS")).toMatch(/^On cause de la pièce des DEUX SŒURS, jouée hier/);
    // The note the journal gives twice shares a passage, the second time, with the entry after it.
    expect(texts.filter((text) => text.includes("pharmacie homéopathique")).sort()).toEqual([
      "—\u00A0Il me semble voir dans une pharmacie homéopathique le protestantisme de la médecine.",
      expect.stringMatching(/^—\u00A0Il me semble voir dans une pharmacie homéopathique le protestantisme de la médecine\. 9 avril\. —\u00A0Chez Magny\. Aujourd'hui Taine parle/),
    ]);
    expect(passageWith("un doigt de Fifi")).toContain("«\u202FTous mes enfants, je les donnerais pour un doigt de Fifi...\u202F» Fifi, c'était mon père...");
    // The long rule that opens an undated entry is one rule, four dashes, as the print sets it, never with a hyphen
    // after it where the transcription types seven or nine hyphens for it (1878–1884).
    expect(all).not.toMatch(/—-/);
    for (const opening of ["Dans ce roman des", "J'entendais, l'autre jour", "Au fond, Racine", "Cette première scène", "La Revue des Deux Mondes, ces temps-ci", "En ce moment, les", "Ces épouvantables chaleurs"]) {
      expect(texts.filter((text) => text.startsWith(`————${opening}`)), opening).toHaveLength(1);
    }
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_[\]{}\u2060-\u2064\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Gavarni", "Sainte-Beuve", "Flaubert", "Magny", "Brébant", "Daudet", "Auteuil"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    // The print sets a guillemet de suite before the dots of words left out three times (» ... Maintenant), which the
    // corpus checks read as one; a passage keeps the print's quotations as the print sets them, within the corpus tests'
    // 0.5%. No passage opens on an empty quotation (« »): a guillemet de suite takes no « before it.
    expect(texts.filter((text) => /(?:^| )»\u202F\.\.\./.test(text)).length).toBe(3);
    expect(texts.filter((text) => quotesUnpaired(text, "fr")).length).toBeLessThanOrEqual(1);
    expect(all).not.toMatch(/«[\s\u202F]*»/);
    for (const text of texts) {
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(count(text, /"/g), text).toBe(0);
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  // It reads the whole source again, which takes longer than the default timeout under a full run.
  it.skipIf(!FILES.every((file) => existsSync(file)))("keeps every letter of the journal, in order", async () => {
    const module = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const reader = await load<Reader>("../../../scripts/works/fr/journal-de-delacroix.mjs");
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const sources = FILES.map((file) => stripGutenbergBoilerplate(readFileSync(file, "utf8")));
    const sections = module.VOLUMES.flatMap((volume, v) => module.volumeSections(sources[v], volume));
    expect(sections.map(({ book: title, label }) => [BOOKS.indexOf(title), label])).toEqual(SECTIONS);
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const words = paragraphs.flatMap((p) => (typeof p === "symbol" ? [] : [p.text])).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(words));
    }
    // Against each file itself (its footnotes and their calls gone, its errata applied): every passage's letters run on
    // in it, in order, what lies between them being headings, half-titles and rows of asterisks.
    for (const [v, volume] of module.VOLUMES.entries()) {
      const raw = sources[v].replace(/\r\n?/g, "\n");
      const body = reader.applyErrata(module.dropNotes(raw.slice(raw.indexOf(volume.start), raw.indexOf(volume.end)), ID).text, volume.errata, ID);
      const letters = wordsOf(body).toLowerCase();
      let at = 0;
      for (const [section, , text] of book.passages.filter(([section]) => book.sections[section][0] === v)) {
        const want = wordsOf(text).toLowerCase();
        const found = letters.indexOf(want, at);
        expect(found, `${book.sections[section][1]}: ${text.slice(0, 60)}`).toBeGreaterThanOrEqual(0);
        at = found + want.length;
      }
    }
  }, 60_000);
});
