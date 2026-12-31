// Königliche Hoheit, Thomas Mann (scripts/works/de/koenigliche-hoheit.mjs): checks the built book file directly
// (public/books/koenigliche-hoheit.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=koenigliche-hoheit --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "koenigliche-hoheit";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  LABELS: string[];
  MARKS: Record<string, string>;
  CUT_LIMIT: number;
  START_LIMIT: number;
};

/** The Gutenberg file the module pins, as the build caches it (the checks against the source are skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/35328.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2645;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Königliche Hoheit (koenigliche-hoheit)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Königliche Hoheit"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Königliche Hoheit",
      englishTitle: "Royal Highness",
      language: "de",
      author: "Thomas Mann",
      category: "novels",
      yearLabel: "1909",
    });
    expect(work.description).toBe(
      "Prinz Klaus Heinrich, mit einer verkümmerten linken Hand geboren, führt in einem verschuldeten kleinen Großherzogtum ein Leben bloßer Repräsentation und findet in der Liebe zu Imma Spoelmann, der Tochter eines amerikanischen Milliardärs, zu einem strengen Glück, das auch sein Land vor dem Bankrott rettet.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the ten chapters, in order", async () => {
    const { LABELS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(LABELS).toEqual(["Vorspiel", "Die Hemmung", "Das Land", "Der Schuster Hinnerke", "Doktor Überbein", "Albrecht II.", "Der hohe Beruf", "Imma", "Die Erfüllung", "Der Rosenstock"]);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the Albrechtsstraße and closes on the strict happiness, without the foreword or the book's matter", () => {
    expect(texts[0].startsWith("Es ist auf der Albrechtsstraße, jener Verkehrsader der Residenz, die den Albrechtsplatz und das Alte Schloß mit der Kaserne der Gardefüsiliere verbindet — um Mittag, wochentags, zu einer gleichgültigen Jahreszeit. Das Wetter ist mäßig gut, indifferent.")).toBe(true);
    expect(texts.at(-1)!.endsWith("„Gar nichts, kleine Imma? Aber was ist es denn, was dir endlich Vertrauen zu mir gemacht und mich zu so wirklichen Studien über die öffentliche Wohlfahrt geführt hat? Weiß der gar nichts vom Leben, der von der Liebe weiß? Das soll fortan unsre Sache sein: beides, Hoheit und Liebe — ein strenges Glück.“")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Elster", "VORREDE", "Vorrede", "Copyright", "Mit Genehmigung", "Alle Rechte", "Buch-Gemeinschaft", "Seydel", "Transkription", "Druckfehler"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the print's „…“ and ‚…‘ for the transcription's guillemets, and keeps its words", async () => {
    const { MARKS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(MARKS).toEqual({ "»": "„", "«": "“", "›": "‚", "‹": "‘" });
    expect(all).not.toMatch(/[»«›‹]/);
    expect(passageWith("Herr Hinnerke! Sie gehen")).toContain("‚Hö!‘ ruft einer. ‚Herr Hinnerke! Sie gehen ja falsch!‘ ‚Verdammt!‘ sag’ ich");
    expect(passageWith("‚Mehr als das?‘")).toContain("aller humanen Gemütlichkeit. ‚Mehr als das?‘ Nein! Repräsentieren");
    // Read on the printing's pages, where its text departs from the first edition's.
    for (const read of ["einen neuen Hut", "Hauptmannsfrau", "Zotte war genommen", "unter dem Einfluß des beglückten", "verschlissener Seide", "Ehrenbezeugung", "Sein spärlich graues Haar"]) {
      expect(all, read).toContain(read);
    }
    for (const kept of ["Samuel N. Spoelmann", "D. Wislizenus", "Johann Albrecht III.", "Delphinenort", "Perceval", "fideikommissarisch", "Palisanderholz"]) expect(all, kept).toContain(kept);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_=*`´'"[\]{}<>\u00A0\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F『』「」»«›‹]|--|^\s|\s$|  | \n|\n /u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but for the periods cut at a comma, its marks paired", async () => {
    const { CUT_LIMIT, START_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).length / AS_CUT).toBeLessThan(CUT_LIMIT);
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).length / AS_CUT).toBeLessThan(START_LIMIT);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect((text.match(/‚/g) ?? []).length, text).toBe((text.match(/‘/g) ?? []).length);
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novel, in order", async () => {
    const { LABELS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    // The transcription sets a no-break space in "Albrecht II.", as the module reads it, a space.
    const raw = stripGutenbergBoilerplate(readFileSync(FILE, "utf8")).replace(/\u00A0/g, " ");
    // Against the file itself: from the first chapter's heading to the publisher's page, less the headings.
    const body = raw.slice(raw.indexOf("\nVorspiel\n"), raw.indexOf("Dieses Werk ist eine Veröffentlichung der"));
    const headings = new Set(LABELS);
    const text = body
      .split("\n")
      .filter((line) => !headings.has(line.trim()))
      .join("\n");
    expect(letters(all)).toBe(letters(text));
  });
});
