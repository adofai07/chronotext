// Tonio Kröger, Thomas Mann (scripts/works/de/tonio-kroeger.mjs): checks the built book file directly
// (public/books/tonio-kroeger.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=tonio-kroeger --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a part, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "tonio-kroeger";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  LABELS: string[];
  MARKS: Record<string, string>;
};

/** The Gutenberg file the module pins, as the build caches it (the checks against the source are skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/38692.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 517;
/** The passages that may end on no sentence's end: a sentence longer than a card, cut at a comma. */
const CUT = 2;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Tonio Kröger (tonio-kroeger)", () => {
  it("is one book, the novella", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Tonio Kröger"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Tonio Kröger",
      englishTitle: "Tonio Kröger",
      language: "de",
      author: "Thomas Mann",
      category: "novels",
      yearLabel: "1903",
    });
    expect(work.description).toBe(
      "Der Konsulssohn Tonio Kröger liebt als Schüler den blonden Hans Hansen und die blonde Inge Holm, wird in München ein gefeierter Dichter, der sich zwischen Kunst und bürgerlichem Leben fremd fühlt, und sieht auf einer Reise nach Dänemark die beiden bei einem Tanzabend wieder, ohne sie anzusprechen.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the nine numbered parts, in order", async () => {
    const { LABELS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(LABELS).toEqual(["1", "2", "3", "4", "5", "6", "7", "8", "9"]);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the winter sun and closes on Tonio's letter, without the illustrations or the publisher's pages", () => {
    expect(texts[0]).toBe(
      "Die Wintersonne stand nur als armer Schein, milchig und matt hinter Wolkenschichten über der engen Stadt. Naß und zugig war’s in den giebeligen Gassen, und manchmal fiel eine Art von weichem Hagel, nicht Eis, nicht Schnee.",
    );
    expect(texts.at(-1)).toBe(
      "Schelten Sie diese Liebe nicht, Lisaweta; sie ist gut und fruchtbar. Sehnsucht ist darin und schwermütiger Neid und ein klein wenig Verachtung und eine ganze keusche Seligkeit.",
    );
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Illustration", "MONSIEUR FRANÇOIS KNAAK", "NACH DAENEMARK", "FINIS", "Erich M. Simon", "Spamerschen", "Fischers illustrierte Bücher", "Hermann Hesse", "Transkription"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the print's „…“ and ‚…‘ for the transcription's guillemets, and keeps its words", async () => {
    const { MARKS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(MARKS).toEqual({ "»": "„", "«": "“", "›": "‚", "‹": "‘" });
    expect(passageWith("Knallt es?")).toContain("daß der König geweint hat. ‚Geweint?‘ ‚Der König geweint?‘ Alle Hofmänner");
    expect(all).not.toMatch(/[»«›‹]/);
    // The readings the printing of 1926, from the same type, confirms where the school printing differs.
    for (const kept of ["Matrosenmütze mit schwarzen Bändern", "Aber sie kam keineswegs.", "dieser süblimen Veranlagung", "die ihn aufs Schild erhebt", "hin und wieder, wie damals", "wo es gälte", "das er in Händen hielt", "Strand, der hoch hinauf überspielt", "kreisend und vorwärts sausend", "was von beidem mich", "reden könnte", "Frühlingsaroma"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_=*`´'"[\]{}<>\u00A0\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F『』「」]|--|^\s|\s$|  | \n|\n /u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, but two cut at a comma, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).length).toBeLessThanOrEqual(CUT);
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).length / AS_CUT).toBeLessThan(0.003);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect((text.match(/‚/g) ?? []).length, text).toBe((text.match(/‘/g) ?? []).length);
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novella, in order", async () => {
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const raw = stripGutenbergBoilerplate(readFileSync(FILE, "utf8"));
    // Against the file itself: from the first part's number to the closing drawing, less the numbers and the
    // illustrations with their captions.
    const body = raw.slice(raw.indexOf("\n1.\n"), raw.indexOf("[Illustration: FINIS]"));
    expect(letters(all)).toBe(letters(body.replace(/^\d\.$/gm, "").replace(/^\[Illustration[^\]]*\]$/gm, "")));
  });
});
