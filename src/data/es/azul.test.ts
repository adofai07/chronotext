// Azul..., Rubén Darío (scripts/works/es/azul.mjs): checks the built book file directly (public/books/azul.json), so it
// runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=azul --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/azul.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Item = { text: string } | symbol;
type Piece = { book: string; sections: { label: string; items: Item[] }[] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; pieces: (text: string) => Piece[] };
type Gutenberg = { gutenbergText: (helpers: { fetchText: (id: number) => Promise<string> }, id: number, sha256: string) => Promise<string> };

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/52894.txt", import.meta.url);
const SHA256 = "556c8b2282ceda9d16df9b794826221eda97e29212bb996fa98313e22e7d831e";
/** Passages as cut, before any review. */
const AS_CUT = 609;
const TALES = [
  "El Rey Burgués", "El sátiro sordo", "La ninfa", "El fardo", "El velo de la reina Mab", "La canción del oro", "El rubí", "El palacio del Sol",
  "El pájaro azul", "Palomas blancas y garzas morenas",
];
const BOOKS = [...TALES, "En Chile", "La muerte de la emperatriz de la China", "A una estrella", "El año lírico", "Sonetos", "Medallones"];
/** The text with its whitespace and quotation marks gone (a cut may add marks; line breaks are layout). */
const bare = (text: string) => text.replace(/[\s«»“”"]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("Azul... (azul)", () => {
  it("is the book's tales and its groups of pictures and poems, one book each, in its order", () => {
    expect(book.id).toBe("azul");
    expect(book.books).toEqual(BOOKS);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/es/azul.mjs")).default;
    expect(work).toMatchObject({ id: "azul", title: "Azul...", englishTitle: "Azul", language: "es", author: "Rubén Darío", category: "series-canons", yearLabel: "1888 / 1890" });
    expect(work.description).toBe(
      "Desde El Rey Burgués hasta los Medallones de Leconte de Lisle a Díaz Mirón, los cuentos y versos con que Darío abrió el modernismo.",
    );
    expect(work.credit).toBeUndefined();
  });

  it("cites a tale by its title, the pictures and medallions by number and title, the poems by title", () => {
    const labels = (title: string) => book.sections.filter(([b]) => book.books[b] === title).map(([, label]) => label);
    for (const tale of [...TALES, "La muerte de la emperatriz de la China", "A una estrella"]) expect(labels(tale)).toEqual([tale]);
    expect(labels("En Chile")).toEqual([
      "1. En busca de cuadros", "2. Acuarela", "3. Paisaje", "4. Agua fuerte", "5. La Virgen de la Paloma", "6. La cabeza", "7. Acuarela",
      "8. Un retrato de Watteu", "9. Naturaleza muerta", "10. Al carbón", "11. Paisaje", "12. El ideal",
    ]);
    expect(labels("El año lírico")).toEqual(["Primaveral", "Estival · 1", "Estival · 2", "Estival · 3", "Autumnal", "Invernal", "Pensamientos de otoño", "A un poeta", "Anagke"]);
    expect(labels("Sonetos")).toEqual(["Caupolicán", "Venus", "De invierno"]);
    expect(labels("Medallones")).toEqual(["1. Leconte de Lisle", "2. Catulle Mendes", "3. Walt Whitman", "4. J. J. Palma", "5. Salvador Díaz Mirón"]);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(book.sections.length - 1);
  });

  it("opens with El Rey Burgués and closes on the medallion of Díaz Mirón, without Valera's letters", () => {
    expect(texts[0]).toBe("¡Amigo! el cielo está opaco, el aire frío, el día triste. Un cuento alegre.., así como para distraer las hermosas y grises melancolías, helo aquí:");
    expect(texts.at(-1)!.endsWith("la hímnica pompa lírica de tus canciones\nque saludan triunfantes la Libertad.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["JUAN VALERA", "Todo libro, que desde América llega", "CANTO ALEGRE", "ROMANZA EN PROSA", "Hernández Miyares", "Illustration", "ACABÓSE", "INDICE"]) {
      expect(all, left).not.toContain(left);
    }
    // De invierno's last tercet once, in the sonnet, not again as a picture's caption.
    expect(count(all, /cae la nieve del cielo de París/g)).toBe(1);
  });

  it("keeps the poems' lines and stanzas, and the lines set apart", () => {
    expect(passageWith("(De Armand Silvestre.)")).toMatch(/^\(De Armand Silvestre\.\)\nHuye el año a su término\ncomo arroyo que pasa,\n/);
    expect(passageWith("Eros, Vita, Lumen.")).toMatch(/^Eros, Vita, Lumen\.\nEn las pálidas tardes\nyerran nubes tranquilas\n/);
    expect(passageWith("¡Sí, seré siempre un gandul,")).toMatch(/si mal no recuerdo:\n¡Sí, seré siempre un gandul,\nlo cual aplaudo y celebro,\nmientras sea mi cerebro\njaula del pájaro azul!$/);
    expect(passageWith("que saludan triunfantes la Libertad.")).toContain("¡Hijo del Nuevo Mundo! la humanidad\n\noiga, sobre la frente de las naciones,");
    // The letter's signature on a line of its own, and the narration after it starts a line again, where a merge joins
    // the two too.
    expect(passageWith("Ponme a los pies de Suzette")).toMatch(/conserva el obsequio en memoria de tu\nRobert\.»(?:$|\nNi más, ni menos\.)/);
    expect(all).not.toContain("Hong Kon»");
  });

  it("ends a passage at each scene break, which no review's merge crosses", () => {
    // El Rey Burgués is told in short movements between the print's asterisks: the poet's plea opens one (the module
    // marks the passage after a break, `breakBefore`).
    expect(passageWith("—Habla y comerás. Comenzó:").endsWith("—Habla y comerás. Comenzó:")).toBe(true);
    expect(passageWith("Señor, ha tiempo que yo canto el verbo del porvenir").startsWith("Señor, ha tiempo que yo canto el verbo del porvenir")).toBe(true);
    // Autumnal's last movement, its first line a line of its own.
    expect(passageWith("¡Oh; nunca,").startsWith("¡Oh; nunca,\nPiérides, diréis las sacras dichas")).toBe(true);
  });

  it("keeps the text clean, in the print's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[_*#\u2060\uA7F7\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(990);
    }
    for (const kept of ["fué", "obscuro"]) expect(all, kept).toContain(kept);
  });

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "es"), `…${text.slice(-40)}`).toBe(true);
      expect(quotesUnpaired(text, "es"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(FILE))("keeps every word of the book's tales and poems, in order", async () => {
    const { gutenbergText } = await load<Gutenberg>("../../../scripts/works/es/_gutenberg.mjs");
    const { pieces } = await load<Module>("../../../scripts/works/es/azul.mjs");
    const text = await gutenbergText({ fetchText: async () => readFileSync(FILE, "utf8") }, 52894, SHA256);
    const source = pieces(text).flatMap((p) => p.sections.flatMap((s) => s.items.flatMap((item) => (typeof item === "symbol" ? [] : [item.text]))));
    expect(bare(texts.join(""))).toBe(bare(source.join("")));
  });
});
