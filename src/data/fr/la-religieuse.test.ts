// La Religieuse, Denis Diderot (scripts/works/fr/la-religieuse.mjs): checks the built book file directly
// (public/books/la-religieuse.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-religieuse --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "la-religieuse";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] } };

/** The Gutenberg file the module pins, as the build caches it (the coverage checks are skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/28827.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1430;
const STAGES = ["Début", "Première partie", "Milieu", "Dernière partie", "Fin"];
const FIRST = "La réponse de M. le marquis de Croismare, s'il m'en fait une, me fournira les premières lignes de ce récit.";
const LAST = "Mais c'est naturellement et sans artifice.";
/** A row of asterisks, the print's scene break. */
const ROW = /^[ \t]*\*(?:[ \t]+\*){4}[ \t]*$/;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone, œ as oe. */
const lettersOf = (text: string) => text.normalize("NFC").replace(/œ/g, "oe").replace(/Œ/g, "OE").replace(/[^\p{L}\p{N}]/gu, "");
/** The novel in the file: from its heading after Assézat's notice to Suzanne's postscript, the calls of the notes gone. */
async function novelText() {
  const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
  const raw = stripGutenbergBoilerplate(readFileSync(FILE, "utf8")).replace(/\r\n?/g, "\n");
  const start = raw.indexOf("\nLA RELIGIEUSE\n\n\nLa réponse");
  return raw.slice(start, raw.indexOf(LAST, start) + LAST.length).replace(/\[\d+\]/g, "");
}

describe("La Religieuse (la-religieuse)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["La Religieuse"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "La Religieuse",
      englishTitle: "The Nun",
      language: "fr",
      author: "Denis Diderot",
      category: "novels",
      yearLabel: "1796 / 1875",
    });
    expect(work.description).toBe(
      "Enfant illégitime que sa famille veut oublier, Suzanne Simonin est forcée de prendre le voile et raconte au marquis de Croismare ses souffrances dans trois couvents, de la persécution de Longchamp aux avances de la supérieure d'Arpajon.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("is cited by the five stages of the story, in order", () => {
    expect(book.sections).toEqual(STAGES.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on the marquis de Croismare and closes on the postscript, without the notice, the notes or the Préface-annexe", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["NOTICE PRÉLIMINAIRE", "PRÉFACE-ANNEXE", "CORRESPONDANCE LITTÉRAIRE DE GRIMM", "Madin", "VARIANTE", "Extrait des"]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).toContain("P. S. Je suis accablée de fatigues");
  });

  it("keeps the editor's word where the memoir breaks off, which is the novel's", () => {
    expect(passageWith("Ici les Mémoires de la sœur Suzanne sont interrompus")).toContain("quelle abominable femme\u202F!...\nIci les Mémoires de la sœur Suzanne sont interrompus\u202F;");
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/(?<!\*)\*(?!\*)/);
      expect(text, text).not.toMatch(/[_[\]\u2060-\u2064\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["très-bien", "sœur", "mœurs", "Longchamp", "Arpajon", "Manouri"]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/soeur|coeur|moeurs/);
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

  it.skipIf(!existsSync(FILE))("keeps every letter of the novel, in order, and nothing more", async () => {
    // Each block of the file is the next stretch of the passages' letters, but the novel's heading (the rows of
    // asterisks have none).
    const letters = lettersOf(texts.join(""));
    let at = 0;
    const skipped: string[] = [];
    for (const block of (await novelText()).split(/\n\s*\n/)) {
      const l = lettersOf(block);
      if (!l) continue;
      if (letters.startsWith(l, at)) at += l.length;
      else skipped.push(block.trim());
    }
    expect(skipped).toEqual(["LA RELIGIEUSE"]);
    expect(at).toBe(letters.length);
  });

  it.skipIf(!existsSync(FILE))("ends a passage at each row of asterisks, which no review's merge crosses", async () => {
    // Where each passage ends, counted in letters from the start, and where each row of asterisks stands.
    const ends = new Set<number>();
    let at = 0;
    for (const text of texts) ends.add((at += lettersOf(text).length));
    const rows: number[] = [];
    let before = 0;
    for (const line of (await novelText()).replace("\nLA RELIGIEUSE\n", "\n").split("\n")) {
      if (ROW.test(line)) rows.push(before);
      else before += lettersOf(line).length;
    }
    expect(rows).toHaveLength(36);
    for (const row of rows) expect(ends.has(row), `a passage runs across the row of asterisks at letter ${row}`).toBe(true);
  });
});
