// Los cuatro jinetes del Apocalipsis, Vicente Blasco Ibáñez (scripts/works/es/los-cuatro-jinetes-del-apocalipsis.mjs):
// checks the built book file directly (public/books/los-cuatro-jinetes-del-apocalipsis.json), so it runs before the
// work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=los-cuatro-jinetes-del-apocalipsis --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "los-cuatro-jinetes-del-apocalipsis";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sections: (text: string) => { label: string; paragraphs: string[] }[];
};
type Gutenberg = { gutenbergText: (helpers: { fetchText: (id: number) => Promise<string> }, id: number, sha256: string) => Promise<string> };

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/24536.txt", import.meta.url);
const SHA256 = "db2e7fc7f506a5e6fc1d7f924ee7a57c877c9f4d43650c0fdc51da4fd9d63ead";
/** Passages as cut, before any review. */
const AS_CUT = 3243;
/** The three parts and the titles of their chapters. */
const PARTS: [string, string[]][] = [
  ["Primera parte", ["En el jardín de la Capilla Expiatoria", "El centauro Madariaga", "La familia Desnoyers", "El primo de Berlín", "Donde aparecen los cuatro jinetes"]],
  ["Segunda parte", ["Las envidias de don Marcelo", "Vida nueva", "La retirada", "Junto á la gruta sagrada", "La invasión"]],
  ["Tercera parte", ["Después del Marne", "En el estudio", "La guerra", "No hay quien le mate", "Campos de muerte"]],
];
/** The novel's first passage and its last, as cut. */
const FIRST =
  "Debían encontrarse á las cinco de la tarde en el pequeño jardín de la Capilla Expiatoria, pero Julio Desnoyers llegó media hora antes, con la impaciencia del enamorado que cree adelantar el momento de la cita presentándose con anticipación.";
const LAST = "y sus faldas, libres al viento, moldearon la soberbia curva de unas caderas de ánfora.";
/** The text with its whitespace and quotation marks gone (a cut may add marks; line marks and breaks are layout). */
const bare = (text: string) => text.replace(/[\s\u2063«»“”]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("Los cuatro jinetes del Apocalipsis (los-cuatro-jinetes-del-apocalipsis)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Los cuatro jinetes del Apocalipsis"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/es/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Los cuatro jinetes del Apocalipsis",
      englishTitle: "The Four Horsemen of the Apocalypse",
      language: "es",
      author: "Vicente Blasco Ibáñez",
      category: "novels",
      yearLabel: "1916",
    });
    expect(work.description).toBe(
      "Desde la cita de Julio Desnoyers en la Capilla Expiatoria hasta su tumba en los campos del Marne, la Gran Guerra vista por una familia franco-argentina.",
    );
    expect(work.credit).toBeUndefined();
  });

  it("has the fifteen chapters, each cited by its part, its number and its title, in order", () => {
    const labels = PARTS.flatMap(([part, titles]) => titles.map((title, i) => `${part} · ${i + 1}. ${title}`));
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(14);
  });

  it("opens at the Capilla Expiatoria and closes on Chichí's embrace, without the closing date", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FIN", "Noviembre 1915", "Nota del transcriptor", "ÍNDICE", "PROMETEO", "Copyright"]) expect(all, left).not.toContain(left);
  });

  it("keeps the French songs' lines", () => {
    // A song opens a line of its own, where a review joins it to the passage before it, the one that names it.
    expect(passageWith("La République nous appelle")).toMatch(
      /(?:^|resonaban en las calles al mismo tiempo que la Marsellesa\.\n)La République nous appelle,\nSachons vaincre ou sachons périr;\nUn français doit vivre pour elle,\nPour elle un français doit mourir\.$/,
    );
    expect(passageWith("C'est l'Alsace et la Lorraine")).toMatch(/un verdadero canto de guerra:\nC'est l'Alsace et la Lorraine,\nC'est l'Alsace qu'il nous faut\.\nOh, oh, oh, oh\.(?:$|\n)/);
  });

  it("keeps the text clean, in the print's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[_\u2063\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(990);
    }
    // The accented preposition and conjunction, and fué and dió, as the 1919 printing has them.
    for (const kept of [" á las ", " ó ", "fué", "dió"]) expect(all, kept).toContain(kept);
    // The transcription's -- are dashes.
    expect(all).toContain("—¡Y tú, pobrecito mío—continuó en alta voz—, podías estar");
  });

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "es"), `…${text.slice(-40)}`).toBe(true);
      expect(quotesUnpaired(text, "es"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(FILE))("keeps every word of the novel, in order", async () => {
    const { gutenbergText } = await load<Gutenberg>("../../../scripts/works/es/_gutenberg.mjs");
    const { sections } = await load<Module>(`../../../scripts/works/es/${ID}.mjs`);
    const text = await gutenbergText({ fetchText: async () => readFileSync(FILE, "utf8") }, 24536, SHA256);
    expect(bare(texts.join(""))).toBe(bare(sections(text).flatMap((s) => s.paragraphs).join("")));
  });
});
