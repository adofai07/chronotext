// Der Untertan, Heinrich Mann (scripts/works/de/der-untertan.mjs): checks the built book file directly
// (public/books/der-untertan.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=der-untertan --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "der-untertan";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Scenes = { label: string; scenes: unknown[][] }[];
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string, number?][];
  readUntertan: (text: string) => Scenes;
};

/** The Gutenberg file the module pins, as the build caches it (the checks against it are skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/38126.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 3456;
/** The six chapters, which the print heads "I." to "VI.". */
const LABELS = ["1", "2", "3", "4", "5", "6"];
const NUMERALS = ["I.", "II.", "III.", "IV.", "V.", "VI."];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Der Untertan (der-untertan)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Der Untertan"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Der Untertan",
      englishTitle: "The Loyal Subject (Man of Straw)",
      language: "de",
      author: "Heinrich Mann",
      category: "novels",
      yearLabel: "1918",
    });
    expect(work.description).toMatch(/^Diederich Heßling, Sohn eines Papierfabrikanten in der Kleinstadt Netzig/);
    // A Gutenberg text asks for no credit, and the transcription measured within the corpus's bar.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the six chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(new Set(order).size).toBe(LABELS.length);
  });

  it("opens on the child Diederich and closes as he slips away from old Buck's deathbed, without the book's matter", () => {
    expect(texts[0].startsWith("Diederich Heßling war ein weiches Kind, das am liebsten träumte")).toBe(true);
    expect(texts.at(-1)!.endsWith("Judith Lauer stand langsam auf und schloß die Tür. Diederich war schon entwichen.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The title page, the line under the title and the transcription's notes on its text.
    for (const left of ["Kurt Wolff", "zweiundachtzigstes Tausend", "Spamerschen", "Copyright", "abgeschlossen Anfang Juli", "BEMERKUNGEN", "Textgestalt", "geändert in"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the text clean, with the print's dashes and quotation marks: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]'"–»«›‹\u00A0\u2060『』「」\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| {2}| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
    expect(passageWith("klatschte der Sohn wie toll")).toContain("klatschte der Sohn wie toll in die Hände — worauf er weglief.");
    for (const kept of ["Bureau", "’rein", "Büschli & Cie.", "Neuteutonia", "Napoleon Fischer", "Wulckow", "Guste Daimchen", "t—hadellos", "A—ber"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("sets the soldiers' song Diederich sings on lines of its own", () => {
    expect(passageWith("Ich hatt’ einen Kameraden")).toMatch(/ganz allein an:\n„Ich hatt’ einen Kameraden,\nEinen bessern findst du nit \.\.\.“$/);
  });

  it("ends every passage on a sentence, with its quotation marks paired, the single ones too", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect(count(text, /‚/g), text).toBe(count(text, /‘/g));
    }
  });

  it("makes the errata read on the scan and keeps the transcription's corrections of the print", () => {
    expect(all).toContain("lauter bunte Flecken auf grauen Hügeln, und darüber einen Wald von Ästen.");
    // The transcription's own corrections (its "Bemerkungen zur Textgestalt").
    for (const read of ["aufzuspießen", "Wulckow in", "Öffentlichkeit", "Präsidenten"]) expect(all, read).toContain(read);
    expect(all).not.toMatch(/Diedrich|aufzuspi ßen|Offentlichkeit/);
  });

  it.skipIf(!existsSync(FILE))("parts each chapter into its scenes at the transcription's wider spaces", async () => {
    const { readUntertan } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const chapters = readUntertan(readFileSync(FILE, "utf8"));
    expect(chapters.map((chapter) => chapter.label)).toEqual(LABELS);
    expect(chapters.map((chapter) => chapter.scenes.length)).toEqual([3, 2, 6, 7, 10, 8]);
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novel, in order, but where an erratum changes one", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const lines = readFileSync(FILE, "utf8").replace(/\r/g, "").split("\n");
    const from = lines.findIndex((line) => line.trim() === "I.");
    const to = lines.findIndex((line) => line.trim() === "BEMERKUNGEN ZUR TEXTGESTALT");
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    const body = lines.slice(from, to).filter((line) => !NUMERALS.includes(line.trim()));
    const source = ERRATA.reduce((out, [was, read]) => {
      const [a, b] = [letters(was), letters(read)];
      if (a === b) return out;
      expect(out.split(a).length - 1, was).toBe(1);
      return out.replace(a, b);
    }, letters(body.join("\n")));
    expect(letters(texts.join(""))).toBe(source);
  });
});
