// Le Père Goriot, Honoré de Balzac (scripts/works/fr/le-pere-goriot.mjs): checks the built book file directly
// (public/books/le-pere-goriot.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=le-pere-goriot --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault, TALE_STAGES } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-pere-goriot";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (text: string) => [string | null, Paragraph[]][];
};

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/55860.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2295;
/**
 * The dedication (its heading with the no-break spaces the transcription sets in it), the novel's first passage and its
 * last, as cut.
 */
const DEDICATION = "AU GRAND ET\u00A0ILLUSTRE\u00A0GEOFFROY-SAINT-HILAIRE,\nComme un témoignage d'admiration de ses travaux et de son génie.\nDE BALZAC.";
const FIRST = "Madame Vauquer, née de Conflans, est une vieille femme qui, depuis quarante ans, tient à Paris une pension bourgeoise établie rue Neuve-Sainte-Geneviève, entre le quartier latin et le faubourg Saint-Marceau.";
const LAST = "Il revint à pied rue d'Artois, et alla dîner chez madame de Nucingen.\nSaché, septembre 1834.";
/** The sections: the dedication, then the novel's five stages. */
const LABELS = ["Dédicace", ...TALE_STAGES.fr];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The paragraphs' text, scene breaks aside. */
const textOf = (paragraphs: Paragraph[]) => paragraphs.flatMap((p) => (typeof p === "symbol" ? [] : [p.text])).join(" ");

describe("Le Père Goriot (le-pere-goriot)", () => {
  it("is one book, the novel with its dedication", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Père Goriot"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Père Goriot",
      englishTitle: "Father Goriot",
      language: "fr",
      author: "Honoré de Balzac",
      category: "novels",
      yearLabel: "1835",
    });
    expect(work.description).toBe(
      "À la pension Vauquer, l'étudiant Eugène de Rastignac voit le vieux Goriot se ruiner pour ses deux filles, tandis que Vautrin lui enseigne comment on parvient dans le monde.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("cites the dedication, then the undivided novel by its five stages, in equal runs as cut", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.filter((section) => section === 0)).toHaveLength(1);
    // Each stage is a fifth of the novel's passages as cut, in order; the reviews join passages only within a stage, so
    // after them the stages hold unequal shares, every one of them some.
    for (let s = 1; s <= 5; s++) expect(order, LABELS[s]).toContain(s);
  });

  it("opens on the dedication and the pension Vauquer, and closes on Balzac's place and date, without the volume's matter", () => {
    expect(texts[0]).toBe(DEDICATION);
    expect(texts[1].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(passageWith("A nous deux maintenant")).toContain("dit ces mots grandioses\u00A0: —\u00A0A nous deux maintenant\u202F!");
    for (const left of ["Au lecteur", "HISTOIRE DES TREIZE", "Ferragus", "FIN DU NEUVIÈME VOLUME", "TABLE DES MATIÈRES", "Corrections", "remplacé par", "Illustration", "FURNE"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the verse and the letters on lines of their own", () => {
    expect(passageWith("Qui que tu sois")).toMatch(/rentré dans Paris en 1777\u00A0:\nQui que tu sois, voici ton maître\u00A0:\nIl l'est, le fut, ou le doit être\.$/);
    expect(passageWith("Et rose, elle a vécu")).toMatch(/favoris\.\nEt rose, elle a vécu ce que vivent les roses,\nL'espace d'un matin\.$/);
    expect(passageWith("LAURE DE RASTIGNAC")).toContain("Ta sœur qui t'aime.\n»\u202FLAURE DE RASTIGNAC.\u202F»\n—\u00A0Oh\u202F! oui, se dit Eugène");
    expect(passageWith("D. DE N.")).toMatch(/^»\u202FD\. DE N\.\u202F»\n—\u00A0Montrez-la-moi/);
    expect(passageWith("Saché, septembre 1834.")).toBe(LAST);
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]{}=\u02BF\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["long-temps", "orfévre", "Vautrin", "Trompe-la-Mort", "mœurs", "cœur"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "fr"), text).toBe(true);
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
    // A cut never opens a passage inside a sentence.
    expect(texts.filter((text) => /^\p{Ll}/u.test(text))).toEqual([]);
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the dedication and the novel, in order", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const [[dedication, front], [novel, body]] = sectionsOf(stripGutenbergBoilerplate(readFileSync(FILE, "utf8")));
    expect([dedication, novel]).toEqual(["Dédicace", null]);
    const of = (sections: number[]) => book.passages.filter(([section]) => sections.includes(section)).map(([, , text]) => text).join(" ");
    expect(wordsOf(of([0]))).toBe(wordsOf(textOf(front)));
    expect(wordsOf(of([1, 2, 3, 4, 5]))).toBe(wordsOf(textOf(body)));
  });
});
