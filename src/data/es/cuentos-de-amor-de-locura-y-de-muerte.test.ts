// Cuentos de amor de locura y de muerte, Horacio Quiroga (scripts/works/es/cuentos-de-amor-de-locura-y-de-muerte.mjs):
// checks the built book file directly (public/books/cuentos-de-amor-de-locura-y-de-muerte.json), so it runs before
// the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=cuentos-de-amor-de-locura-y-de-muerte --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "cuentos-de-amor-de-locura-y-de-muerte";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Story = { title: string; sections: { label: string; paragraphs: (string | symbol)[] }[] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; stories: (text: string) => Story[] };
type Gutenberg = { gutenbergText: (helpers: { fetchText: (id: number) => Promise<string> }, id: number, sha256: string) => Promise<string> };

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/13507.txt", import.meta.url);
const SHA256 = "5fa2d668df2ee2ea4f897a73580e977b841e96ea6922577a8b015e70c51e4968";
/** Passages as cut, before any review. */
const AS_CUT = 1344;
/** The eighteen stories, as the index names them. */
const STORIES = [
  "Una estación de amor", "Los ojos sombríos", "El solitario", "La muerte de Isolda", "El infierno artificial", "La gallina degollada",
  "Los buques suicidantes", "El almohadón de pluma", "El perro rabioso", "A la deriva", "La insolación", "El alambre de púa", "Los Mensú",
  "Yaguaí", "Los pescadores de vigas", "La miel silvestre", "Nuestro primer cigarro", "La meningitis y su sombra",
];
/** The text with its whitespace and quotation marks gone (a cut may add marks; line marks and breaks are layout). */
const bare = (text: string) => text.replace(/[\s\u2063«»“”"]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("Cuentos de amor de locura y de muerte (cuentos-de-amor-de-locura-y-de-muerte)", () => {
  it("is the eighteen stories, one book each, in the book's order", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(STORIES);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/es/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Cuentos de amor de locura y de muerte",
      englishTitle: "Stories of Love, Madness and Death",
      language: "es",
      author: "Horacio Quiroga",
      category: "series-canons",
      yearLabel: "1917",
    });
    expect(work.description).toBe(
      "Desde Una estación de amor hasta La meningitis y su sombra, los dieciocho cuentos de Quiroga, con La gallina degollada y El almohadón de pluma.",
    );
    expect(work.credit).toBeUndefined();
  });

  it("cites a story by its title, or by its own parts: the seasons of Una estación de amor and the diary of El perro rabioso", () => {
    const own: Record<string, string[]> = {
      "Una estación de amor": ["Primavera", "Verano · 1", "Verano · 2", "Verano · 3", "Otoño", "Invierno · 1", "Invierno · 2"],
      "El perro rabioso": ["El perro rabioso", "Marzo 9", "Marzo 10", "Marzo 15", "Marzo 18", "Marzo 19", "8 p.m.", "Marzo 20 (6 a.m.)", "7 a.m.", "7.15 a.m."],
    };
    const expected = STORIES.flatMap((title, b) => (own[title] ?? [title]).map((label) => [b, label]));
    expect(book.sections).toEqual(expected);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(expected.length - 1);
  });

  it("opens at the carnival in Concordia and closes on María Elvira's kiss, without the index or the closing FIN", () => {
    expect(texts[0].startsWith("Era el martes de carnaval. Nébel acababa de entrar en el corso")).toBe(true);
    expect(texts.at(-1)!.endsWith("—¡Sí, y esto, y esto! Y me da un beso. ¿Qué más puedo añadir?")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["INDICE", "#", "FIN", "¿Oué"]) expect(all, left).not.toContain(left);
  });

  it("keeps the letters and notes the stories quote on lines of their own", () => {
    // The text after a note starts a new line, where a review joins it to the note's passage.
    expect(passageWith("Octavio: Lidia está bastante enferma")).toMatch(
      /recibió una esquela:\n"Octavio: Lidia está bastante enferma, y sólo su presencia podría calmarla\.\nMaría S\. de Arrizabalaga\."(?:$|\nEra una treta, no tenía duda\.)/,
    );
    // Funes's card runs "…iré a verlo antes. Muy suyo" on one line of the print, its signature on the next.
    expect(passageWith("Luis María Funes.")).toMatch(/(?:^|Si tengo tiempo iré a verlo antes\. )Muy suyo\nLuis María Funes\.\nAquí ha comenzado mi sorpresa\./);
    expect(passageWith("Delirio de nuevo.")).toMatch(/del bendito Ayestarain:\nDelirio de nuevo\. Venga en seguida\.(?:$|\n)/);
  });

  it("ends a passage at each scene break, which no review's merge crosses", () => {
    // Padilla's story of Inés ends, and the frame takes up again after the print's asterisks (the module marks the
    // passage after them, `breakBefore`).
    expect(passageWith("—¡Es demasiado tarde!").endsWith("—No, no...—me respondió.—¡Es demasiado tarde!")).toBe(true);
    expect(passageWith("Padilla se detuvo.").startsWith("Padilla se detuvo.")).toBe(true);
  });

  it("keeps the text clean, in the print's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[_*#\u2063\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(990);
    }
    for (const kept of ["fué", "condescencia"]) expect(all, kept).toContain(kept);
  });

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "es"), `…${text.slice(-40)}`).toBe(true);
      expect(quotesUnpaired(text, "es"), text).toBe(false);
      expect(count(text, /"/g) % 2, text).toBe(0);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(FILE))("keeps every word of every story, in order", async () => {
    const { gutenbergText } = await load<Gutenberg>("../../../scripts/works/es/_gutenberg.mjs");
    const { stories } = await load<Module>(`../../../scripts/works/es/${ID}.mjs`);
    const text = await gutenbergText({ fetchText: async () => readFileSync(FILE, "utf8") }, 13507, SHA256);
    const source = stories(text).flatMap((story) => story.sections.flatMap((s) => s.paragraphs.filter((p): p is string => typeof p === "string")));
    expect(bare(texts.join(""))).toBe(bare(source.join("")));
  });
});
