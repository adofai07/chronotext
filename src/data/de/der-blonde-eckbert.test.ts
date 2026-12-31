// Der blonde Eckbert, Ludwig Tieck (scripts/works/de/der-blonde-eckbert.mjs): checks the built book file directly
// (public/books/der-blonde-eckbert.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=der-blonde-eckbert --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "der-blonde-eckbert";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] } };

/** The Gutenberg file the module pins, as the build caches it (the check against it is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/50480.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 163;
/** The five stages of the tale, which has no parts of its own. */
const LABELS = ["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Der blonde Eckbert (der-blonde-eckbert)", () => {
  it("is one book, the tale", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Der blonde Eckbert"]);
    // A short tale keeps at least 18 passages (the corpus tests' SHORT_TALES rule), and the reviews may join at most 75%.
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.max(18, Math.ceil(AS_CUT * 0.25)));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Der blonde Eckbert",
      englishTitle: "Blond Eckbert (The Fair-Haired Eckbert)",
      language: "de",
      author: "Ludwig Tieck",
      category: "novels",
      yearLabel: "1797",
    });
    expect(work.description).toMatch(/^Bertha erzählt ihrem Mann Eckbert und seinem Freund Walther/);
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the five stages of the story, in order, each a fifth of its passages as cut", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // Each stage is a fifth of the passages as cut, in order; the reviews join passages only within a stage, so after them
    // the stages hold unequal shares, every one of them some.
    for (let stage = 0; stage < 5; stage++) expect(order).toContain(stage);
  });

  it("opens in the Harz with the knight and closes on Eckbert's death, without the Phantasus frame", () => {
    expect(texts[0].startsWith("In einer Gegend des Harzes wohnte ein Ritter, den man gewöhnlich nur den blonden Eckbert nannte.")).toBe(true);
    expect(texts.at(-1)!.endsWith("dumpf und verworren hörte er die Alte sprechen, den Hund bellen, und den Vogel sein Lied wiederholen.")).toBe(true);
    // A short tale's first and last passages lie within 4% of its ends (the corpus tests' SHORT_TALES rule).
    expect(book.passages[0][1]).toBeLessThanOrEqual(4);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(96);
    // The heading and its year, the friends' conversation before and after the tale, the volume's matter.
    for (const left of ["1796", "Anton fing an zu lesen", "Nach einer Pause", "Clara", "Phantasus", "Schleiermacher", "Anmerkungen zur Transkription"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the text clean, in the print's spelling and with its dashes and apostrophes: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_^*=|{}<>[\]'"–„“‚‘»«›‹\u00A0\u2060『』「」\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| {2}| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
    for (const kept of ["ohngefähr vierzig Jahr alt", "Melankolie", "Gränzen", "Strohmian", "Eine krummgebückte Alte", "— Ihr lächelt! wir sind jezt freilich alle über diese Zeit der Jugend hinüber."]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("sets the bird's three songs on lines of their own", () => {
    expect(passageWith("es sang also:")).toMatch(/es sang also:\nWaldeinsamkeit,\nDie mich erfreut,\nSo morgen wie heut\nIn ewger Zeit,\nO wie mich freut\nWaldeinsamkeit\./);
    expect(passageWith("Mich wieder freut")).toContain("ein Lied singen:\nWaldeinsamkeit\nMich wieder freut,\nMir geschieht kein Leid,\nHier wohnt kein Neid,\nVon neuem mich freut\nWaldeinsamkeit.");
    expect(texts.filter((text) => text.includes("Waldeinsamkeit\n") || text.includes("Waldeinsamkeit,\n"))).toHaveLength(3);
  });

  it("ends every passage on a sentence", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) expect(quotesUnpaired(text, "de"), text).toBe(false);
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the tale, in order, as the transcription has it", () => {
    const lines = readFileSync(FILE, "utf8").replace(/\r/g, "").split("\n");
    const from = lines.findIndex((line) => line.trim() === "Der blonde Eckbert.");
    const to = lines.findIndex((line) => line.startsWith("Nach einer Pause sagte Clara: Sie sehn, lieber Anton"));
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    // The heading and the year under it are not the tale's text.
    expect(lines[from + 1].trim()).toBe("1796.");
    expect(letters(texts.join(""))).toBe(letters(lines.slice(from + 2, to).join("\n")));
  });
});
