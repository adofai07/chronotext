// Gobseck, Honoré de Balzac (scripts/works/fr/gobseck.mjs): checks the built book file directly
// (public/books/gobseck.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=gobseck --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "gobseck";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] } };

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/43851.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 489;
/** The passages as cut that end inside a sentence: none, the story's longest periods being cut at a ; or :. */
const CUT = 0;
/** The story's first passage and its last, as cut. */
const FIRST = "A MONSIEUR LE BARON BARCHOU DE PENHOEN.\nParmi tous les élèves de Vendôme, nous sommes, je crois, les seuls qui se sont retrouvés au milieu de la carrière des lettres,";
const LAST = "—\u00A0Oh\u202F! dans ses raouts, répliqua la vicomtesse.\nParis, janvier 1830.";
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

describe("Gobseck (gobseck)", () => {
  it("is one book, the story", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Gobseck"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Gobseck",
      englishTitle: "Gobseck",
      language: "fr",
      author: "Honoré de Balzac",
      category: "novels",
      yearLabel: "1830",
    });
    expect(work.description).toBe(
      "Un soir chez la vicomtesse de Grandlieu, l'avoué Derville raconte la vie de l'usurier Gobseck et la ruine de la comtesse de Restaud, pour plaider la cause du jeune Ernest qu'aime Camille.",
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

  it("opens on the dedication, signed and dated, and closes on the vicomtesse's last word and the date line", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(passageWith("Ton vieux camarade de collége,")).toMatch(/autant de plaisir qu'en a eu à l'y inscrire\nTon vieux camarade de collége,\nDE BALZAC\.\n1840\.$/);
    expect(passageWith("A une heure du matin, pendant l'hiver de 1829 à 1830")).toMatch(/^A une heure du matin/);
    for (const left of ["GOBSECK.", "AUTRE ÉTUDE DE FEMME", "LÉON GOZLAN", "Illustration", "IMP. S. RAÇON", "contemplait silencieusement\nl'écrin"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*=[\]{}\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Gobseck", "Derville", "Maxime de Trailles", "comtesse de Restaud", "Camille", "collége", "cœur"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, even in the dialogues the print runs on in one paragraph, with French spacing and its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    // A line of dialogue the print runs on after a sentence's end in its paragraph ("…pressera.—Possible.—Sans…"), set
    // with the spaces French sets at a dash, may open a passage.
    expect(texts.filter((text) => /^—\u00A0\p{Lu}/u.test(text)).length).toBeGreaterThan(50);
    expect(texts.filter((text) => /^\p{Ll}/u.test(text))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the story, in order, as the transcription has it", () => {
    const lines = readFileSync(FILE, "utf8").replace(/\r/g, "").split("\n");
    const from = lines.findIndex((line) => line.trim() === "A MONSIEUR LE BARON BARCHOU DE PENHOEN.");
    const to = lines.findIndex((line, i) => i > from && line.trim() === "AUTRE ÉTUDE DE FEMME.");
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    const source = lines.slice(from, to).join("\n");
    expect(source).not.toMatch(/Illustration|\[/);
    expect(wordsOf(all)).toBe(wordsOf(source));
  });
});
