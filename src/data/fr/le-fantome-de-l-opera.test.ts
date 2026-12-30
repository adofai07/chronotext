// Le Fantôme de l'Opéra, Gaston Leroux (scripts/works/fr/le-fantome-de-l-opera.mjs): checks the built book file
// directly (public/books/le-fantome-de-l-opera.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=le-fantome-de-l-opera --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space (or the line
// break before a line set apart), up to 683 characters; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/le-fantome-de-l-opera.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  TITLES: string[];
  ERRATA: [string, string, number][];
  sectionsOf: (text: string) => [string, ({ text: string } | symbol)[]][];
};

/** The Gutenberg file as the build caches it (the coverage check is skipped without it). */
const SOURCE = new URL("../../../.cache/gutenberg/62215.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2658;
const ROMAN = (n: number) =>
  [
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ].reduce<[string, number]>(([out, left], [value, roman]) => {
    while (left >= (value as number)) [out, left] = [out + roman, left - (value as number)];
    return [out, left];
  }, ["", n])[0];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Le fantôme de l'Opéra a existé.";
const LAST = "Moi, je dis\u00A0: la place du squelette du Fantôme de l'Opéra est aux archives de l'Académie nationale de musique\u202F; ce n'est pas un squelette ordinaire.";
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Le Fantôme de l'Opéra (le-fantome-de-l-opera)", () => {
  it("is one book, Le Fantôme de l'Opéra", () => {
    expect(book.id).toBe("le-fantome-de-l-opera");
    expect(book.books).toEqual(["Le Fantôme de l'Opéra"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/fr/le-fantome-de-l-opera.mjs")).default;
    expect(work).toMatchObject({
      id: "le-fantome-de-l-opera",
      title: "Le Fantôme de l'Opéra",
      englishTitle: "The Phantom of the Opera",
      language: "fr",
      author: "Gaston Leroux",
      category: "novels",
      yearLabel: "1909–1910",
    });
    expect(work.description).toBe(
      "Des apparitions qui hantent l'Opéra de Paris jusqu'à la demeure du Lac, l'amour d'Erik, le fantôme au visage de mort, pour la cantatrice Christine Daaé, que lui dispute le vicomte Raoul de Chagny.",
    );
    // Gutenberg asks for no credit; the transcription was never proofread against its printing (measured against the
    // 1910 scan, see the module), so it carries the caution; and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBe("unproofread");
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Le Fantôme de l'Opéra"]);
  });

  it("has the avant-propos, the twenty-seven chapters by their titles and the épilogue, in order", async () => {
    const { TITLES } = await load<Module>("../../../scripts/works/fr/le-fantome-de-l-opera.mjs");
    expect(TITLES).toHaveLength(27);
    const labels = book.sections.map(([, label]) => label);
    expect(labels[0]).toBe("Avant-propos");
    expect(labels.at(-1)).toBe("Épilogue");
    expect(labels.slice(1, -1).map((label) => label.split(".")[0])).toEqual(Array.from({ length: 27 }, (_, i) => `Chapitre ${ROMAN(i + 1)}`));
    expect(labels[1]).toBe("Chapitre I. Est-ce le fantôme\u202F?");
    expect(labels[5]).toBe("Chapitre V. Suite de «\u202Fla loge n° 5\u202F»");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens on the avant-propos and closes on Erik's skeleton", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out Leroux's notes, their calls, the title page and the table of contents", () => {
    for (const gone of ["[Note", "Je serais un ingrat si je ne remerciais", "Pedro Gailhard m'a raconté", "Mohamed-Ali bey", "TABLE DES MATIÈRES", "PIERRE LAFITTE", "FIN DU TEXTE", "_"]) {
      expect(all, gone).not.toContain(gone);
    }
    expect(all).not.toMatch(/\[\d+\]/);
  });

  it("keeps the Faust the Carlotta sings and the Fantôme's signature on lines of their own", () => {
    expect(passageWith("Laisse-moi, laisse-moi")).toMatch(/\nLaisse-moi, laisse-moi contempler ton visage\nSous la pâle clarté\n/);
    // The last line of the Fantôme's second letter, which carries its quotation on (the guillemet de suite).
    expect(passageWith("F. DE L'O.")).toMatch(/(?:^|\n)»\u202FF\. DE L'O\.\u202F»\n/);
    expect(passageWith("ERIK EST MORT")).toMatch(/(?:^|\n)«\u202FERIK EST MORT\.\u202F»/);
  });

  it("follows the print where the transcription misreads it, and sets the print's slips in its marks as the 1926 printing does", async () => {
    for (const kept of [
      "des yeux pruneaux",
      "se trouva bien ridicule",
      "la porte de la loge",
      "au sein des cieux\u202F!",
      "Qu'est-ce que tu as fait de mon sac\u202F?",
      "Je suis jaloux\u202F!\u202F» Mais elle",
      "Venez\u202F!\u202F» Et elle",
    ]) {
      expect(all, kept).toContain(kept);
    }
    for (const gone of ["jeux pruneaux", "voirie coup", "Mine Carvalho", "se prouva", "porte die", "sous Veau", "saris corps", "gîte tu"]) {
      expect(all, gone).not.toContain(gone);
    }
    // The print's own slips stay.
    expect(all).toContain("l'entrée des abandonnés");
    expect(all).toContain("demanda Montcharmin");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2060-\u2064\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n |_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, as French ends one, but where a long one is cut, with its guillemets paired", () => {
    // A few of Leroux's long sentences are cut at a comma where no ; or : will do, under the corpus's limit of 0.5%.
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(Math.floor(AS_CUT * 0.005));
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it.skipIf(!existsSync(SOURCE))("keeps every letter of the novel, in order", async () => {
    const { sectionsOf } = await load<Module>("../../../scripts/works/fr/le-fantome-de-l-opera.mjs");
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const sections = sectionsOf(stripGutenbergBoilerplate(readFileSync(SOURCE, "utf8")));
    expect(sections.map(([label]) => label)).toEqual(book.sections.map(([, label]) => label));
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs.flatMap((p) => (typeof p === "symbol" ? [] : [p.text])).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
  });
});
