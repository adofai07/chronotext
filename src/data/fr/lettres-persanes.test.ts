// Lettres persanes, Montesquieu (scripts/works/fr/lettres-persanes.mjs): checks the built book file directly
// (public/books/lettres-persanes.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=lettres-persanes --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a letter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "lettres-persanes";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] } };

/** The two Gutenberg files the module pins, as the build caches them (the coverage check is skipped without them). */
const FILES = [new URL("../../../.cache/gutenberg/30268.txt", import.meta.url), new URL("../../../.cache/gutenberg/33856.txt", import.meta.url)];
/** Where the work runs in each file. */
const RANGES = [
  ["QUELQUES RÉFLEXIONS SUR LES LETTRES PERSANES.", "FIN DU TOME PREMIER."],
  ["LETTRE LXXXIX.", "FIN DU TOME SECOND."],
];
/** Passages as cut, before any review. */
const AS_CUT = 1882;
const FIRST = "Rien n'a plu davantage, dans les Lettres persanes, que d'y trouver, sans y penser, une espèce de roman.";
const LAST = "Du sérail d'Ispahan, le 8 de la lune de Rebiab 1, 1720.";
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone, œ as oe. */
const lettersOf = (text: string) => text.normalize("NFC").replace(/œ/g, "oe").replace(/Œ/g, "OE").replace(/[^\p{L}\p{N}]/gu, "");

describe("Lettres persanes (lettres-persanes)", () => {
  it("is one book, the letters with Montesquieu's own matter", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Lettres persanes"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Lettres persanes",
      englishTitle: "Persian Letters",
      language: "fr",
      author: "Montesquieu",
      category: "novels",
      yearLabel: "1721",
    });
    expect(work.description).toBe(
      "Deux Persans, Usbek et Rica, voyagent jusqu'à Paris et décrivent dans leurs lettres les mœurs, la religion et le gouvernement des Français, tandis que le sérail laissé à Ispahan se révolte en l'absence d'Usbek.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the reflections, the introduction and the hundred and sixty-one letters, each under its superscription", () => {
    const labels = book.sections.map(([, label]) => label);
    expect(labels).toHaveLength(163);
    expect(labels.slice(0, 4)).toEqual(["Quelques réflexions sur les Lettres persanes", "Introduction", "Lettre I. Usbek à son ami Rustan, à Ispahan", "Lettre II. Usbek au premier eunuque noir, à son sérail d'Ispahan"]);
    expect(labels).toContain("Lettre V. Rustan à Usbek, à Erzeron");
    expect(labels).toContain("Lettre XVI. Usbek au mollak Méhémet Ali, gardien des trois tombeaux, à Com");
    expect(labels).toContain("Lettre XXIX. Rica à Ibben, à Smyrne");
    expect(labels).toContain("Lettre XXVIII. Rica à ***");
    expect(labels).toContain("Lettre XLV. Rica à Usbek, à ***");
    expect(labels).toContain("Lettre CXLIII. Rica à Nathanael Lévi, médecin juif, à Livourne");
    expect(labels.at(-1)).toBe("Lettre CLXI. Roxane à Usbek, à Paris");
    expect(labels.every((label, i) => i < 2 || /^Lettre [CLXVI]+\. \p{Lu}/u.test(label))).toBe(true);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on the reflections and closes on Roxane's last letter, without Lefèvre's preface, notes or index", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Louis XIV était mort, laissant", "ANDRÉ LEFÈVRE", "NOTES ET VARIANTES", "INDEX", "TABLE DES MATIÈRES", "[Note", "FIN DU TOME", "Les femmes persanes sont beaucoup plus étroitement"]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).toContain("Je ne fais point ici d'épître dédicatoire");
  });

  it("sets each letter's place and date on a line of its own, and puts right the transcription's slips", () => {
    expect(passageWith("Sois assuré qu'en quelque lieu du monde où je sois")).toMatch(/tu as un ami fidèle\.\nDe Tauris, le 15 de la lune de Saphar, 1711\.$/);
    expect(all).toContain("Aime-moi toujours.\nD'Ispahan, le 28 de la lune de Rebiab 1, 1711.");
    expect(all).toContain("je ne dois pas la faire languir.\nDu sérail d'Ispahan, le 8 de la lune de Rebiab 1, 1720.");
    expect(all).not.toContain("1730");
    // The print's own comma before the date of letter CXXIX stays.
    expect(all).toContain("très-mécontents l'un de l'autre,\nDe Paris, le dernier de la lune de Rebiab 2, 1719.");
    expect(passageWith("HISTOIRE")).toContain("HISTOIRE\nD'APHÉRIDON ET D'ASTARTÉ.\n");
  });

  it("keeps the text clean, in the eighteenth century's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/(?<!\*)\*(?!\*)/);
      expect(text, text).not.toMatch(/[_[\]\u2060-\u2064\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["connoissances", "François", "étoit", "cœur", "mœurs", "Ispahan"]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/coeur|moeurs|soeur/);
  });

  it("ends every passage on a sentence or a letter's date, with French spacing and its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "fr"), text).toBe(true);
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!FILES.every((file) => existsSync(file)))("keeps every letter of the work, in order, less the headings and the notes", async () => {
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const letters = lettersOf(texts.join(""));
    let at = 0;
    let headings = 0;
    let notes = 0;
    let inNote = false;
    for (const [v, file] of FILES.entries()) {
      const raw = stripGutenbergBoilerplate(readFileSync(file, "utf8")).replace(/\r\n?/g, "\n");
      const [from, to] = RANGES[v];
      const start = raw.indexOf(`\n${from}\n`);
      // The transcription's misreading of one date, put right as the module does (read on the scan).
      const body = raw.slice(start, raw.indexOf(`\n${to}\n`, start)).replace("Rebiab 1, 1730,", "Rebiab 1, 1720.");
      for (const block of body.split(/\n\s*\n/)) {
        const text = block.trim();
        const l = lettersOf(text.replace(/\[\w\]|\[\d+\]/g, ""));
        if (!l) continue;
        // A note of two paragraphs (note D) runs on to its closing bracket.
        const continued: boolean = inNote;
        inNote = (/^\[Note \w+: /.test(text) || continued) && !text.endsWith("]");
        if (continued) continue;
        if (letters.startsWith(l, at)) at += l.length;
        else if (/^\[Note \w+: /.test(text)) notes++;
        else if (/^LETTRE [CLXVI]+\.?$/.test(text)) headings++;
        else expect(!/\p{Ll}/u.test(text) || /^(?:A|À|Au|Aux) .*\.?$|^\(17[25][14]\)$|^Gardien des trois tombeaux$/u.test(text), text).toBe(true);
      }
    }
    expect(at).toBe(letters.length);
    expect(headings).toBe(161);
    expect(notes).toBe(19);
  });
});
