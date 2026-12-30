// Le Colonel Chabert, Honoré de Balzac (scripts/works/fr/le-colonel-chabert.mjs): checks the built book file directly
// (public/books/le-colonel-chabert.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=le-colonel-chabert --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-colonel-chabert";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] } };

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/58244.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 583;
/** The passages as cut that end inside a sentence: the ordinance's periods, cut at a comma. */
const CUT = 2;
/** The story's first passage and its last, as cut. */
const FIRST = "A MADAME LA COMTESSE IDA DE BOCARMÉ, NÉE DU CHASTELER.\n—\u00A0Allons\u202F! encore notre vieux carrick\u202F!";
const LAST = "moi, je vais vivre à la campagne avec ma femme, Paris me fait horreur.\nParis, février — mars 1832.";
/** The five stages of the story, which cite the passages. */
const STAGES = ["Début", "Première partie", "Milieu", "Dernière partie", "Fin"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Le Colonel Chabert (le-colonel-chabert)", () => {
  it("is one book, the story", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Colonel Chabert"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Colonel Chabert",
      englishTitle: "Colonel Chabert",
      language: "fr",
      author: "Honoré de Balzac",
      category: "novels",
      yearLabel: "1832",
    });
    expect(work.description).toBe(
      "Laissé pour mort à Eylau, le colonel Chabert revient dans le Paris de la Restauration réclamer à l'avoué Derville son nom, sa fortune et sa femme, devenue la comtesse Ferraud.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("is cited by the five stages of the story, in order", () => {
    expect(book.sections).toEqual(STAGES.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(STAGES.length - 1);
  });

  it("opens on the dedication and the clerks' jeer, and closes on Derville's farewell to Paris and the date line", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["LE COLONEL CHABERT.", "FACINO CANE", "Illustration", "IMP. E. MARTINET", "Bulletins de la Grande-Armée\nétaient", "TROISIÈME LIVRE"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets Delbecq's note apart, its salutation and signature lines of their own, the guillemet carried on", () => {
    expect(passageWith("DELBECQ")).toMatch(
      /ce mot désolant\u00A0:\n«\u202FMonsieur,\n»\u202FMadame la comtesse Ferraud me charge de vous prévenir que votre client avait complétement abusé de votre confiance, et que l’individu qui disait être le comte Chabert a reconnu avoir indûment pris de fausses qualités\.\n»\u202FAgréez, etc\.\n»\u202FDELBECQ\.\u202F»$/,
    );
    expect(all).not.toContain("«\u202FMadame la comtesse Ferraud");
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*=[\]{}\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Derville", "Chabert", "Eylau", "comtesse Ferraud", "Godeschal", "long-temps", "complétement", "saute-ruisseaux"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but the ordinance's periods, with French spacing and its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    for (const text of cut) expect(text, text).toMatch(/,$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the story, in order, as the transcription has it", () => {
    const lines = readFileSync(FILE, "utf8").replace(/\r/g, "").split("\n");
    const from = lines.findIndex((line) => line.trim() === "A MADAME LA COMTESSE IDA DE BOCARMÉ, NÉE DU CHASTELER.");
    const to = lines.findIndex((line, i) => i > from && line.trim() === "FACINO CANE.");
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    const source = lines.slice(from, to).join("\n");
    expect(source).not.toMatch(/Illustration|\[/);
    expect(wordsOf(all)).toBe(wordsOf(source));
  });
});
