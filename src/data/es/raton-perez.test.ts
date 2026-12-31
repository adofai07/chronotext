// Ratón Pérez, Luis Coloma (scripts/works/es/raton-perez.mjs): checks the built book file directly
// (public/books/raton-perez.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=raton-perez --no-catalog
// The boundary review may later join neighbouring passages of a stage, with a space between them; the checks hold
// before and after it.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TALE_STAGES, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/raton-perez.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; taleParts: (text: string) => string[][] };
type Gutenberg = { gutenbergText: (helpers: { fetchText: (id: number) => Promise<string> }, id: number, sha256: string) => Promise<string> };

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/36558.txt", import.meta.url);
const SHA256 = "49fbdda49a1d7c02d5ea8d3af145c52832bb5f42086e6462b568c749b673fc71";
/** Passages as cut, before any review. */
const AS_CUT = 122;
/** The stages of the story that cite its passages, as for the corpus's other short tales (in Spanish). */
const STAGES = TALE_STAGES.es;
/** The text with its whitespace gone. */
const bare = (text: string) => text.replace(/\s/g, "");

describe("Ratón Pérez (raton-perez)", () => {
  it("is one book, cut into a short tale's passages", () => {
    expect(book.id).toBe("raton-perez");
    expect(book.books).toEqual(["Ratón Pérez"]);
    // The reviews may join at most 75% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/es/raton-perez.mjs")).default;
    expect(work).toMatchObject({
      id: "raton-perez",
      title: "Ratón Pérez",
      englishTitle: "Perez the Mouse",
      language: "es",
      author: "Luis Coloma",
      category: "fairy-tales-kids",
      yearLabel: "1894",
    });
    expect(work.description).toBe(
      "Desde el primer diente que se le cae al rey Buby hasta su oración por los Gilitos pobres, el cuento de su viaje nocturno con Ratón Pérez.",
    );
    // A Gutenberg text asks for no credit.
    expect(work.credit).toBeUndefined();
  });

  it("cites its passages by the five stages of the story, each a fifth of them", () => {
    expect(book.sections).toEqual(STAGES.map((stage) => [0, stage]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(STAGES.length - 1);
  });

  it("opens before the reign of King Buby and closes at heaven's gates, without the dedication or the advertisements", () => {
    // Its first sentence, a passage as cut, which a review may join to the ones after it.
    expect(texts[0]).toMatch(/^Entre la muerte del rey que rabió y el advenimiento al trono de la reina Mari-Castaña existe un largo y obscuro período en las crónicas, de que quedan pocas memorias\.(?:$| Consta, sin embargo, que floreció en aquella época un rey Buby I)/);
    expect(texts.at(-1)!.endsWith("le abrieron las puertas de par en par miles y miles de pobres Gilitos, de que había sido Rey, es decir, hermano mayor, acá en la tierra...")).toBe(true);
    for (const left of ["PRÍNCIPE DE ASTURIAS", "Hace cerca de veinte años", "Sembrad en los niños", "MARQUÉS DE MORA", "Precio", "RAZÓN Y FE", "Famosa tienda de ultramarinos", "ómnibus", "[imagen", "Ama á tu prójimo", "*"]) {
      expect(all, left).not.toContain(left);
    }
    expect(book.passages[0][1]).toBeLessThanOrEqual(4);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(96);
  });

  it("keeps the dialogue's dashes and the print's spelling, without the note calls", () => {
    expect(all).toContain("—Porque Dios es padre de ellos, lo mismo que lo es tuyo.");
    expect(all).toContain("—Entonces—replicó Buby aun más pensativo—seremos hermanos...");
    expect(all).toContain("Carlos Prats, frente por frente");
    for (const kept of ["obscuro", "fué", "Alarmóse la corte entera"]) expect(all, kept).toContain(kept);
  });

  it("ends a passage at the row of asterisks that breaks the tale, which no review's merge crosses", () => {
    // Buby goes to bed after the row (the module marks the passage after it, `breakBefore`).
    const after = texts.findIndex((text) => text.startsWith("Acostóse aquella noche más temprano que de costumbre"));
    expect(after).toBeGreaterThan(0);
    expect(texts[after - 1].endsWith("todo el babero de encajes desde arriba hasta abajo.")).toBe(true);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[_\uE000-\uF8FF\u0000-\u001F]|--|\[[A-Z]\]|^\s|\s$/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      // Cut to a short tale's passages (at most 528 characters), which a review may join up to a card's length (650
      // characters, scaled for Spanish: MERGED_MAX in scripts/lib/review.mjs).
      expect(text.length).toBeLessThanOrEqual(715);
    }
  });

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "es"), `…${text.slice(-40)}`).toBe(true);
      expect(quotesUnpaired(text, "es"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(FILE))("keeps every word of the tale, in order", async () => {
    const { gutenbergText } = await load<Gutenberg>("../../../scripts/works/es/_gutenberg.mjs");
    const { taleParts } = await load<Module>("../../../scripts/works/es/raton-perez.mjs");
    const text = await gutenbergText({ fetchText: async () => readFileSync(FILE, "utf8") }, 36558, SHA256);
    expect(bare(texts.join(""))).toBe(bare(taleParts(text).flat().join("")));
  });
});
