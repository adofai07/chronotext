// Ein kurtzweilig lesen von Dyl Vlenspiegel (scripts/works/de/ulenspiegel.mjs): checks the built book file directly
// (public/books/ulenspiegel.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=ulenspiegel --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a Historie, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "ulenspiegel";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; CUT_LIMIT: number; START_LIMIT: number; REVISION: { title: string; revid: number } };
type Dump = { expandWork: (title: string, options: { revid: number }) => Promise<{ wikitext: string }> };

/** The dump's index as the build caches it (the check against the source is skipped without it). */
const INDEX = new URL("../../../.cache/wsdump/dewikisource-20261201-pages-articles-multistream-index.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1022;
/** The Historien as the print numbers them: 1 to 96 without 42. */
const NUMBERS = Array.from({ length: 96 }, (_, i) => i + 1).filter((n) => n !== 42);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * The work's letters as the dump's wikitext has them, read without the module's reader: the text between
 * {{BlockSatzStart}} and Wikisource's notes, without the notes' calls, the woodcuts, the title page's two lines and the
 * colophon, a small e over a vowel read as its umlaut.
 */
function sourceLetters(wikitext: string) {
  const body = wikitext.slice(wikitext.indexOf("{{BlockSatzStart}}"), wikitext.indexOf("== Anmerkungen (Wikisource) =="));
  const text = body
    .replace(/<ref\b[^>]*\/>/g, "")
    .replace(/<ref\b[^>]*>[\s\S]*?<\/ref>/g, "")
    .replace(/\{\{BRU\|[^{}]*\}\}/g, "")
    .replace(/\{\{LineCenterSize\|120\|20\|Ein kurtzweilig lesen von Dyl\}\}/, "")
    .replace(/\{\{LineCenterSize\|100\|16\|Vlenspiegel geboren[^{}]*\}\}/, "")
    .replace(/\{\{Center\|Getruckt von[^{}]*\}\}/, "")
    .replace(/([aou])<sup>e<\/sup>/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü" })[v]!)
    .replace(/\{\{(?:LineCenterSize\|\d+\|\d+|Center|Unicode)\|([^{}]*)\}\}/g, "$1")
    .replace(/\{\{[^{}]*\}\}/g, "")
    .replace(/<[^>]+>/g, "")
    .normalize("NFC");
  return letters(text);
}

describe("Ein kurtzweilig lesen von Dyl Vlenspiegel (ulenspiegel)", () => {
  it("is one book, the 1515 print", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Ein kurtzweilig lesen von Dyl Vlenspiegel"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Ein kurtzweilig lesen von Dyl Vlenspiegel",
      englishTitle: "Till Eulenspiegel",
      language: "de",
      author: "Anonym",
      category: "novels",
      yearLabel: "1515",
    });
    expect(work.description).toBe(
      "Die Streiche des Bauernsohns Till Eulenspiegel aus Kneitlingen, der die Worte der Leute beim Wort nimmt und als Bäckerknecht, Schmied, Schuster, Arzt und Narr Bürger, Bauern, Fürsten und Pfaffen narrt, bis er in Mölln stirbt und stehend begraben wird, im Straßburger Druck von 1515.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the preface and the Historien as the print numbers them, in order", () => {
    expect(book.sections).toEqual([[0, "Vorrede"], ...NUMBERS.map((n) => [0, `Historie ${n}`])]);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(new Set(order).size).toBe(NUMBERS.length + 1);
  });

  it("opens each Historie with its heading, and closes on the epitaph, without the title page and the colophon", () => {
    expect(texts[0].startsWith("ALs man zalt von Crist geburt .M.ccccc. bin ich .N. durch etlich personen gebetten worden / dz ich dise hystorien")).toBe(true);
    const first = texts.indexOf("Die erst histori sagt wie Thiel Vlenspiegel geboren / vnd zů dreien malen eins tags gedöfft ward vnd wer sein douff götel waren.");
    expect(first).toBeGreaterThan(0);
    expect(texts[first + 1].startsWith("BEi dem wald melbe genant in dem land zů sachsen")).toBe(true);
    for (const n of NUMBERS) {
      const first = book.passages.find(([section]) => book.sections[section][1] === `Historie ${n}`)![2];
      expect(first, `Historie ${n}`).toMatch(/^Die /);
    }
    expect(texts.at(-1)).toBe("Die .XCVI histori sagt wie Vlenspiegels Epithaphium vnnd vbergeschrifft zů Lünenburg vff seinem grab gehowen stot.\nEpithaphium.\nDissen stein sol niemans erhaben\nVlenspiegel stat hie begraben.");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Getruckt", "Grieninger", "Brunßwick. Wie er sein leben", "Vorlage", "BRU", "Anmerkungen"]) expect(all, left).not.toContain(left);
  });

  it("numbers the second Historie the print heads LVIII as the 68th, and keeps the print's spelling", () => {
    expect(passageWith("Die .LVIII histori sagt wie Vlenspiegel einen buren")).toMatch(/^Die \.LVIII histori sagt wie Vlenspiegel einen buren/);
    const section = book.passages.find(([, , text]) => text.startsWith("Die .LVIII histori sagt wie Vlenspiegel einen buren"))![0];
    expect(book.sections[section][1]).toBe("Historie 68");
    for (const kept of ["zů", "vnd", " / ", "dz ", "wz ", "Vlnspiegel", "frölich", "möchen"]) expect(all, kept).toContain(kept);
    // The small e over a vowel is its umlaut; the letters Wikisource supplies stay, without its brackets.
    expect(all).not.toMatch(/\u0364|<sup>|\[|\]/);
    expect(all).toContain("Also kam die");
    expect(all).toContain("vnderweilen sagt er");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060『』‹›]|^\s|\s$|  | \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends a passage on a sentence but where a period runs on with virgules, within the work's cut limit", async () => {
    const { CUT_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    // A share of the passages as cut, as the corpus tests take it: the reviews' merges make the passages fewer.
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    // A cut falls after a virgule, but where a Historie ends and the print sets no stop at its end (five times).
    const unstopped = book.passages.filter(([, , text]) => !endsComplete(text.trim(), "de") && !text.endsWith(" /"));
    expect(unstopped.map(([, , text]) => text.slice(-20))).toEqual(["n wan du nit hast", "d kam gen Ertford", "lert in kennent", "nd gieng hinweg", "als man noch sicht"].map((end) => expect.stringContaining(end)));
    for (const [section] of unstopped) {
      const last = book.passages.filter(([s]) => s === section).at(-1)!;
      expect(unstopped.some((p) => p === last)).toBe(true);
    }
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it("opens a passage in lower case where a cut falls inside a period, within the work's limit", async () => {
    const { START_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const lower = texts.filter((text) => /^\p{Ll}/u.test(text));
    expect(lower.length).toBeGreaterThan(0);
    expect(lower.length / AS_CUT).toBeLessThan(START_LIMIT);
  });

  it.skipIf(!existsSync(INDEX))("keeps every letter of the preface and the Historien, in order", async () => {
    const { expandWork } = await load<Dump>("../../../scripts/lib/sources/wsdump.mjs");
    const { REVISION } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(letters(texts.join(""))).toBe(sourceLetters((await expandWork(REVISION.title, { revid: REVISION.revid })).wikitext));
  });
});
