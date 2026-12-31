// Die Verwandlung, Franz Kafka (scripts/works/de/die-verwandlung.mjs): checks the built book file directly
// (public/books/die-verwandlung.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=die-verwandlung --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a part, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "die-verwandlung";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; PARTS: { heading: string[]; label: string }[]; ERRATA: [string, string, number?][] };
type Gutenberg = { stripGutenbergBoilerplate: (raw: string) => string };

/** The Gutenberg file as the build caches it (the check against the source is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/22367.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 431;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Die Verwandlung (die-verwandlung)", () => {
  it("is one book, the story", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Die Verwandlung"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Die Verwandlung",
      englishTitle: "The Metamorphosis",
      language: "de",
      author: "Franz Kafka",
      category: "novels",
      yearLabel: "1915",
    });
    expect(work.description).toMatch(/^Der Handlungsreisende Gregor Samsa erwacht eines Morgens als ungeheueres Ungeziefer/);
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the three parts in order, labelled by their numbers", () => {
    expect(book.sections).toEqual(["1", "2", "3"].map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    const firsts = [0, 1, 2].map((k) => texts[book.passages.findIndex(([section]) => section === k)]);
    expect(firsts[1].startsWith("Erst in der Abenddämmerung erwachte Gregor aus seinem schweren ohnmachtähnlichen Schlaf.")).toBe(true);
    expect(firsts[2].startsWith("Die schwere Verwundung Gregors, an der er über einen Monat litt")).toBe(true);
  });

  it("opens on Gregor's waking and closes on the daughter stretching, without the title page or the headings", () => {
    expect(texts[0].startsWith("Als Gregor Samsa eines Morgens aus unruhigen Träumen erwachte, fand er sich in seinem Bett zu einem ungeheueren Ungeziefer verwandelt.")).toBe(true);
    expect(texts.at(-1)!.endsWith("als am Ziele ihrer Fahrt die Tochter als erste sich erhob und ihren jungen Körper dehnte.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["KURT WOLFF", "J Ü N G S T E", "Dietsch", "COPYRIGHT", "Copyright", "VERWANDLUNG"]) expect(all, left).not.toContain(left);
    expect(texts.some((text) => /^(?:I|II|III)\.?$/.test(text))).toBe(false);
  });

  it("keeps the transcription's guillemets, sets its dash and apostrophe, and keeps this printing's readings", () => {
    expect(passageWith("»Was ist mit mir geschehen?«")).toContain("»Was ist mit mir geschehen?« dachte er.");
    expect(all).toContain("Über dem Tisch, auf dem eine auseinandergepackte Musterkollektion von Tuchwaren ausgebreitet war — Samsa war Reisender —, hing das Bild");
    expect(all).toContain("»Mach’ dort die Tür zu, Grete,«");
    expect(all).not.toMatch(/[„“‚‘'"–]|--/);
    // This printing's readings where the magazine's text and Brod's read otherwise, kept as transcribed (see the header).
    for (const kept of ["Der Schein der elektrischen Straßenbahn lag bleich", "trotz aller Pflege, die ihre Wangen bleich gemacht hatte", "Sie werden ihn gleich sehen, wenn Gregor aufmacht", "Familienglied"]) {
      expect(all, kept).toContain(kept);
    }
    // The changes made for the book, which this printing has as Brod's text does.
    expect(all).toContain("ein mit Butter beschmiertes Brot und ein mit Butter beschmiertes und gesalzenes Brot");
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]\uE000-\uF8FF\u0000-\u001F\u2060『』‹›]|^\s|\s$|  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends a passage on a sentence but where a period longer than a card is cut at a comma, with its guillemets paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.every((text) => text.endsWith(",")), cut.join("\n")).toBe(true);
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(0.005);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the three parts, in order", async () => {
    const { stripGutenbergBoilerplate } = await load<Gutenberg>("../../../scripts/lib/gutenberg.mjs");
    const { PARTS, ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(ERRATA).toEqual([]);
    const text = stripGutenbergBoilerplate(readFileSync(FILE, "utf8"));
    const headings = new Set(PARTS.flatMap((part) => part.heading));
    const story = text.slice(text.indexOf("\nI.\n"));
    const source = letters(
      story
        .split("\n")
        .filter((line) => !headings.has(line.trim()))
        .join("\n"),
    );
    expect(source.startsWith("AlsGregorSamsaeinesMorgens")).toBe(true);
    expect(letters(texts.join(""))).toBe(source);
  });
});
