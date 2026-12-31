// Max und Moritz, Wilhelm Busch (scripts/works/de/max-und-moritz.mjs): checks the built book file directly
// (public/books/max-und-moritz.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=max-und-moritz --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a line break between
// them (the work's joiner); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "max-und-moritz";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; GOES_ON: string[]; MIN: number };

/** The Gutenberg file the module pins, as the build caches it (the check against it is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/17161.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 103;
const LABELS = [
  "Vorwort", "Erster Streich", "Zweiter Streich", "Dritter Streich", "Vierter Streich", "Fünfter Streich", "Sechster Streich",
  "Letzter Streich", "Schluß",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Max und Moritz (max-und-moritz)", () => {
  it("is one book in the print's nine parts, a short work of more than 100 passages", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Max und Moritz"]);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    // A short work keeps at least 100 passages as cut (the corpus tests' SHORT_WORKS rule); the reviews may join at
    // most 60% of them.
    expect(AS_CUT).toBeGreaterThanOrEqual(100);
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Max und Moritz",
      englishTitle: "Max and Moritz",
      language: "de",
      author: "Wilhelm Busch",
      category: "fairy-tales-kids",
      yearLabel: "1865",
      joiner: "\n",
    });
    expect(work.description).toMatch(/^Die sieben Streiche der bösen Buben Max und Moritz/);
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("opens on the Vorwort and closes on the village's relief, without the printing's matter", () => {
    expect(texts[0].startsWith("Ach, was muß man oft von bösen\nKindern hören oder lesen!\nWie zum Beispiel hier von diesen,\nWelche Max und Moritz hießen.")).toBe(true);
    expect(texts.at(-1)!.endsWith("»Gott sei Dank! Nun ist’s vorbei\nMit der Übeltäterei!!«")).toBe(true);
    // A short work's first and last passages lie within 2% of its ends (the corpus tests' SHORT_WORKS rule).
    expect(book.passages[0][1]).toBeLessThanOrEqual(2);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(98);
    for (const left of ["Dreiundfünfzigste", "Braun und Schneider", "Bubengeschichte", "Transcriber", "Korrektur", "Illustration", "Witwe Bolte]"]) {
      expect(all, left).not.toContain(left);
    }
    expect(passageWith("Dieses war der erste Streich,")).toMatch(/Dieses war der erste Streich,\nDoch der zweite folgt sogleich\.$/);
  });

  it("keeps the text clean, in the 1906 spelling, with the print's dashes and curved apostrophes, one line to a line of verse", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]'"–„“‚‘›‹\u00A0\u2060\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| {2}| \n|\n | - |\n\n/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
    for (const kept of ["Witwe Bolte", "Mancher gibt sich viele Müh’", "zur Übeltätigkeit", "Von dem Tobak ein Verehrer", "»Zapperment! dat Ding werd lichter!«", "Fein geschroten und in Stücken.", "Jeder weiß, was so ein Mai-\nKäfer für ein Vogel sei.", "In der spitzen Zippelmütze;"]) {
      expect(all, kept).toContain(kept);
    }
    // The transcribers' correction of a misprint is taken; their reading of the uncle's thanks as two speeches is not.
    expect(all).toContain("Alles fliegt im Pulverblitz.");
    expect(all).toContain("Ruft man: »Prosit!« allsogleich,\n»Danke, wohl bekomm’ es euch!« —");
    expect(all).not.toContain("»Danke,« ");
  });

  it("ends every passage on a sentence or a clause, never on a colon or a line whose sentence goes on", async () => {
    const { GOES_ON, MIN } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    expect(texts.filter((text) => /:$/.test(text))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(GOES_ON.some((line) => text.endsWith(line)), text).toBe(false);
      expect(text.length, text).toBeGreaterThanOrEqual(MIN);
    }
    // "Und geschwinde, stopf, stopf, stopf!" goes on with the powder it stuffs.
    expect(passageWith("stopf, stopf, stopf!")).toContain("Und geschwinde, stopf, stopf, stopf!\nPulver in den Pfeifenkopf. —");
    // A short work's median passage holds at least 105 characters in German (the corpus tests' rule).
    const lengths = texts.map((text) => text.length).sort((a, b) => a - b);
    expect(lengths[Math.floor(lengths.length / 2)]).toBeGreaterThanOrEqual(105);
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the poem, in order, as the transcription has it", () => {
    const text = readFileSync(FILE, "utf8").replace(/\r/g, "");
    const from = text.indexOf("_VORWORT._");
    const to = text.indexOf("*** END OF THE PROJECT GUTENBERG EBOOK");
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    const poem = text
      .slice(from, to)
      .split("\n")
      .filter((line) => !/^\s*\[Illustration/.test(line) && !/^_.*\._$/.test(line.trim()))
      .join("\n")
      // The two corrections of the transcribers (see the module's header).
      .replace("in [im] Pulverblitz", "im Pulverblitz")
      .replace("[»Danke,« - »wohl bekomm' es euch!« --]", "");
    expect(letters(texts.join(""))).toBe(letters(poem));
  });
});
