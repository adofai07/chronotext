// L'Ancien Régime et la Révolution, Alexis de Tocqueville (scripts/works/fr/l-ancien-regime-et-la-revolution.mjs): checks
// the built book file directly (public/books/l-ancien-regime-et-la-revolution.json), so it runs before the work is in
// the catalog. Rebuild with
//   node scripts/build-books.mjs --only=l-ancien-regime-et-la-revolution --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "l-ancien-regime-et-la-revolution";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (text: string) => [string, Paragraph[]][];
};

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/54339.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1729;
const FIRST = "Le livre que je publie en ce moment n'est point une histoire de la Révolution";
const LAST = "si ces princes avaient jamais voulu autre chose que devenir et rester les maîtres.";
const ROMAN = ["premier", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
/** The sections: the Avant-propos, the chapters of the three books, the Appendice. */
const LABELS = [
  "Avant-propos",
  ...ROMAN.slice(0, 5).map((n) => `Livre premier, chapitre ${n}`),
  ...ROMAN.slice(0, 12).map((n) => `Livre II, chapitre ${n}`),
  ...ROMAN.slice(0, 8).map((n) => `Livre III, chapitre ${n}`),
  "Appendice",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("L'Ancien Régime et la Révolution (l-ancien-regime-et-la-revolution)", () => {
  it("is one book, the Avant-propos, the three books and the Appendice", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["L'Ancien Régime et la Révolution"]);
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
      title: "L'Ancien Régime et la Révolution",
      englishTitle: "The Old Regime and the Revolution",
      language: "fr",
      author: "Alexis de Tocqueville",
      category: "history-documents",
      yearLabel: "1856",
    });
    expect(work.description).toMatch(/^Des droits féodaux à la centralisation/);
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("opens on the Avant-propos and closes on the Appendice, without the notes or the chapters' titles", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of [
      // The footnotes and the Notes after the text.
      "Je me suis particulièrement servi des archives",
      "Voyez l'appendice",
      "Puissance du droit romain en Allemagne",
      "A la fin du moyen âge, le droit romain devint",
      // The chapters' titles, the headings and the transcribers' note.
      "Jugements contradictoires qui sont portés",
      "CHAPITRE",
      "LIVRE",
      "Note de transcription",
      "FIN",
    ]) {
      expect(all, left).not.toContain(left);
    }
    expect(passageWith("Je reviendrai plus tard aux pays d'état")).toContain("aux règles communes.");
  });

  it("sets the line of Tartuffe on a line of its own", () => {
    expect(passageWith("Et, tel que l'on le voit, il est bon gentilhomme.")).toContain("quand Molière l'écrivait en 1664\u00A0:\nEt, tel que l'on le voit, il est bon gentilhomme.");
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["très-centralisée", "priviléges", "œuvre", "Languedoc"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the work, in order", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const raw = stripGutenbergBoilerplate(readFileSync(FILE, "utf8")).replace(/\r\n?/g, "\n");
    // Against the file itself: from the Avant-propos to the "FIN." after the Appendice, its paragraphs set flush left
    // with lower-case letters (the headings are in capitals, the chapters' titles set in from the margin), less the
    // two footnotes and their calls, and the line of Tartuffe.
    const body = raw.slice(raw.indexOf("\nAVANT-PROPOS.\n"), raw.indexOf("\nFIN.\n"));
    const paragraphs = body.split(/\n\s*\n/).filter((block) => /^[^\s[]/.test(block) && /\p{Ll}/u.test(block) && !/^Chapitre XI\.$/.test(block.trim()));
    const tartuffe = "Et, tel que l'on le voit, il est bon gentilhomme.";
    const expected = paragraphs.join(" ").replace(/\[\d+\]/g, "").replace("l'écrivait en 1664:", `l'écrivait en 1664: ${tartuffe}`);
    expect(wordsOf(all)).toBe(wordsOf(expected));
    const sections = sectionsOf(raw);
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , passage]) => passage);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map((paragraph) => paragraph.text).join(" ")));
    }
  });
});
