// La Petite Fadette, George Sand (scripts/works/fr/la-petite-fadette.mjs): checks the built book file directly
// (public/books/la-petite-fadette.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-petite-fadette --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "la-petite-fadette";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (text: string) => [string, Paragraph[]][];
  LABELS: string[];
};

/** The Gutenberg file the module pins, as the build caches it (the coverage checks are skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/34204.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1293;
const roman = (n: number) => {
  const digits: [number, string][] = [[40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  for (let [rest, i] = [n, 0]; rest > 0; ) {
    if (rest >= digits[i][0]) {
      out += digits[i][1];
      rest -= digits[i][0];
    } else i++;
  }
  return out;
};
/** The sections: Sand's notice, then the forty chapters. */
const LABELS = ["Notice", ...Array.from({ length: 40 }, (_, i) => `Chapitre ${roman(i + 1)}`)];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone, the ligature œ read as the .txt writes it ("oe"). */
const wordsOf = (text: string) => text.replace(/œ/g, "oe").replace(/Œ/g, "OE").replace(/[^\p{L}\p{N}]/gu, "");

describe("La Petite Fadette (la-petite-fadette)", () => {
  it("is one book, the novel with Sand's notice", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["La Petite Fadette"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "La Petite Fadette",
      englishTitle: "Little Fadette (Fanchon the Cricket)",
      language: "fr",
      author: "George Sand",
      category: "novels",
      yearLabel: "1849",
    });
    expect(work.description).toMatch(/^Dans le Berry, Landry, l'un des deux bessons du père Barbeau/);
    // A Gutenberg text asks for no credit.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the notice and the forty chapters, in order", async () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    expect((await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).LABELS).toEqual(LABELS);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the notice and closes on père Barbeau's last words, without the transcribers' matter or the footnote", () => {
    expect(texts[0].startsWith("C'est à la suite des néfastes journées de juin 1848")).toBe(true);
    expect(passageWith("Nohant, 21 décembre 1851.")).toMatch(/démonstration classique\.\nGEORGE SAND\.\nNohant, 21 décembre 1851\.$/);
    expect(passageWith("Le père Barbeau de la Cosse").startsWith("Le père Barbeau de la Cosse n'était pas mal dans ses affaires")).toBe(true);
    expect(texts.at(-1)!.endsWith("parce qu'il avait le cœur trop sensible et trop passionné.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Au lecteur", "Liste des modifications", "MICHEL LÉVY", "ŒUVRES COMPLÈTES", "LOIGNON", "Napée", "Nymphæa", "[1]", "Gutenberg", "FIN"]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).toContain("pâle qu'une fleur de nape, la bouche");
  });

  it("keeps the children's rhymes on lines of their own", () => {
    expect(passageWith("Fadet, fadet, petit fadet")).toContain(":\nFadet, fadet, petit fadet,\nPrends ta chandelle et ton cornet\u202F;\nJ'ai pris ma cape et mon capet\u202F;\nToute follette a son follet.");
    expect(passageWith("Grelet, grelet, petit grelet")).toContain("\nGrelet, grelet, petit grelet,\nToute Fadette a son Fadet.");
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]{}\u2060-\u2064\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Landry", "Sylvinet", "la Fadette", "Fanchon", "la Cosse", "bessons", "poëte", "très-porté", "cœur", "sœur", "bœufs"]) {
      expect(all, kept).toContain(kept);
    }
    expect(all).not.toMatch(/(?:coeur|soeur|oeil|boeuf|moeurs|oeuf)/);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "fr"), text).toBe(true);
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novel, in order", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const raw = stripGutenbergBoilerplate(readFileSync(FILE, "utf8"));
    // Against the file itself: from the notice to "FIN.", less the headings, the footnote and its call.
    const body = raw
      .slice(raw.indexOf("\nNOTICE\n"), raw.indexOf("\nFIN.\n"))
      .replace("[1]", "")
      .replace(/\n {2}\[1\] [^\n]*\n/, "\n")
      .replace(/^(?:NOTICE|LA PETITE FADETTE|[IVXL]+\.?)$/gm, "");
    expect(wordsOf(all)).toBe(wordsOf(body));
    const sections = sectionsOf(raw);
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs.map((paragraph) => (typeof paragraph === "symbol" ? "" : paragraph.text)).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
  });
});
