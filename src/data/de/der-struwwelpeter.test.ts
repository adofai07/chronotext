// Der Struwwelpeter, Heinrich Hoffmann (scripts/works/de/der-struwwelpeter.mjs): checks the built book file directly
// (public/books/der-struwwelpeter.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=der-struwwelpeter --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage within one piece, with a line
// break between them (the work's joiner); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "der-struwwelpeter";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: Array<[string, string]>;
  TITLES: string[];
  START: string;
  END: string;
  IMPRINT: string;
  MIN: number;
};

/** The Gutenberg file the module pins, as the build caches it (the check against it is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/24571.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 93;
/** The five stages of the whole, by which a short tale is cited. */
const LABELS = ["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Der Struwwelpeter (der-struwwelpeter)", () => {
  it("is one book, a short tale cited by the five stages, each a fifth of its passages as cut", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Der Struwwelpeter"]);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    // A short tale keeps at least 18 passages (the corpus tests' SHORT_TALES rule), and the reviews may join at most 75%.
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.max(18, Math.ceil(AS_CUT * 0.25)));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // Each stage is a fifth of the passages as cut, in order; the reviews join passages only within a stage, so after them
    // the stages hold unequal shares, every one of them some.
    for (let stage = 0; stage < 5; stage++) expect(order).toContain(stage);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Der Struwwelpeter",
      englishTitle: "Struwwelpeter (Shock-Headed Peter)",
      language: "de",
      author: "Heinrich Hoffmann",
      category: "fairy-tales-kids",
      yearLabel: "1845",
      joiner: "\n",
    });
    expect(work.description).toMatch(/^Vom Struwwelpeter mit den langen Nägeln/);
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("opens on the Vorspruch and closes on the flying Robert, without Hoffmann's essay or the publisher's matter", async () => {
    const { TITLES, IMPRINT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(texts[0].startsWith("Wenn die Kinder artig sind,\nkommt zu ihnen das Christkind;")).toBe(true);
    expect(texts[0].endsWith("bringt es ihnen Guts genug\nund ein schönes Bilderbuch.")).toBe(true);
    expect(texts[1]).toBe(
      "Sieh einmal, hier steht er,\npfui, der Struwwelpeter!\nAn den Händen beiden\nließ er sich nicht schneiden\nseine Nägel fast ein Jahr;\nkämmen ließ er nicht sein Haar.\nPfui, ruft da ein jeder:\nGarstger Struwwelpeter!",
    );
    expect(texts.at(-1)).toBe("Schirm und Robert fliegen dort\ndurch die Wolken immerfort.\nUnd der Hut fliegt weit voran,\nstößt zuletzt am Himmel an.\nWo der Wind sie hingetragen,\nja, das weiß kein Mensch zu sagen.");
    // A short tale's first and last passages lie within 4% of its ends (the corpus tests' SHORT_TALES rule).
    expect(book.passages[0][1]).toBeLessThanOrEqual(4);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(96);
    // The essay, the titles (headings, not text), the imprint in the Vorspruch's picture, the publisher's list.
    for (const left of ["Gartenlaube", "Weihnachten des Jahres 1844", IMPRINT, "Literarische Anstalt", "Rütten", "Bilderbücher", "Naumann", "Auflage", ...TITLES]) {
      expect(all, left).not.toContain(left);
    }
    expect(TITLES).toHaveLength(9);
  });

  it("keeps the text clean, with the print's short dashes, guillemets and curved apostrophes, one line to a line of verse", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]'"—„“‚‘›‹\u00A0\u2060\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| {2}| \n|\n |\n\n/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
    for (const kept of ["Garstger Struwwelpeter!", "und gibt ihm bittre Arzenei.", "Am nächsten Tag, – ja sieh nur her!", "Er wog vielleicht ein halbes Lot –", "Wenn der Hanns zur Schule ging,", "Hui, wie pfeift der Sturm und keucht,", "Fort geht nun die Mutter und\nwupp! den Daumen in den Mund."]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("puts right the six places where the transcription departs from the print", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(ERRATA).toHaveLength(6);
    for (const [transcribed, printed] of ERRATA) {
      expect(all, printed).toContain(printed.trim());
      expect(all, transcribed).not.toContain(transcribed.trim() + (transcribed.endsWith("\n") ? "\n" : ""));
    }
    expect(passageWith("wie bös er war")).toContain("Und höre nur, wie bös er war:\nEr peitschte seine Gretchen gar!");
    expect(passageWith("Rock und West")).toContain("beim Arm, beim Kopf, bei Rock und West");
    expect(all).toContain("wenn der Sturm das Feld durchsaust,\nbleiben Mädchen oder Buben");
  });

  it("ends every passage on a sentence or a clause and starts it on a capital, outside a quotation", async () => {
    const { MIN } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    expect(texts.filter((text) => !/^[»(–]?\s?\p{Lu}/u.test(text))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(text.length, text).toBeGreaterThanOrEqual(MIN);
    }
    // A short tale's median passage holds at least 63 characters in German (the corpus tests' rule).
    const lengths = texts.map((text) => text.length).sort((a, b) => a - b);
    expect(lengths[Math.floor(lengths.length / 2)]).toBeGreaterThanOrEqual(63);
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the verses, in order, as the transcription has them but for the errata", async () => {
    const { ERRATA, TITLES, START, END, IMPRINT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    let text = readFileSync(FILE, "utf8").replace(/\r/g, "");
    for (const [transcribed, printed] of ERRATA) text = text.replace(transcribed, printed);
    const from = text.indexOf(START);
    const to = text.indexOf(END, from);
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    const verses = text
      .slice(from, to)
      .split("\n")
      .filter((line) => !/^\s*\[Illustration/.test(line) && !TITLES.includes(line.trim()) && line.trim() !== IMPRINT)
      .join("\n");
    expect(letters(texts.join(""))).toBe(letters(verses));
  });
});
