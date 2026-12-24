// Cuentos de la selva, Horacio Quiroga (scripts/works/es/cuentos-de-la-selva.mjs): checks the built book file directly
// (public/books/cuentos-de-la-selva.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=cuentos-de-la-selva --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a story, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/cuentos-de-la-selva.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Page = { title: string; html: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  STORIES: [string, string, number][];
  stories: (pages: Page[]) => { title: string; paragraphs: string[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 449;
/** The eight stories, as the index names them. */
const STORIES = [
  "La tortuga gigante", "Las medias de los flamencos", "El loro pelado", "La guerra de los yacarés", "La gama ciega",
  "Historia de dos cachorros de coatí y de dos cachorros de hombre", "El Paso del Yabebirí", "La abeja haragana",
];
/** The text with its whitespace and quotation marks gone (a cut may add marks). */
const bare = (text: string) => text.replace(/[\s«»“”"]/g, "");

describe("Cuentos de la selva (cuentos-de-la-selva)", () => {
  it("is the eight stories, one book each, in the order of the index", () => {
    expect(book.id).toBe("cuentos-de-la-selva");
    expect(book.books).toEqual(STORIES);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search, and no credit (as the other Wikisource works)", async () => {
    const work = (await load<Module>("../../../scripts/works/es/cuentos-de-la-selva.mjs")).default;
    expect(work).toMatchObject({ id: "cuentos-de-la-selva", title: "Cuentos de la selva", englishTitle: "South American Jungle Tales", language: "es", author: "Horacio Quiroga", category: "fairy-tales-kids", yearLabel: "1918" });
    expect(work.description).toBe(
      "Desde la tortuga gigante que lleva a un cazador enfermo hasta la abeja haragana, los ocho cuentos de animales que Quiroga escribió para los niños.",
    );
    expect(work.credit).toBeUndefined();
    // Marked proofread, but it keeps the scan's slips: the reader says the transcription was not checked against the print.
    expect(work.caution).toBe("unproofread");
  });

  it("cites each story by its title, as it has no parts", () => {
    expect(book.sections).toEqual(STORIES.map((title, b) => [b, title]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens with the sick man of Buenos Aires and closes on the bee's lesson", () => {
    expect(texts[0].startsWith("Había una vez un hombre que vivía en Buenos Aires, y estaba muy contento porque era un hombre sano y trabajador.")).toBe(true);
    expect(texts.at(-1)!.endsWith("No hay otra filosofía en la vida de un hombre y de una abeja.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Cooperativa Editorial", "Avenida de Mayo", "Págs."]) expect(all, left).not.toContain(left);
  });

  it("puts right the scan's slips the text decides, and keeps the print's own ways", () => {
    for (const fixed of ["Todos vivían muy tranquilos", "Entonces llamó al yacaré", "volaron hechos pedazos", "quedaron mudos de asombro", "el fin a que tienden nuestros", "se curó muy bien", "té con leche.", "—¿Qué es eso?", "—¿Cómo dice?", "—¿Qué cosa?", "¿qué podía ser aquello?", "Pedrito? —", "enroscándose ligero.—"]) {
      expect(all, fixed).toContain(fixed);
    }
    for (const slip of ["vivíam", "llaió", "queduron", "tieden", "nuy", "leclhe", "tięnen", "·", "—-"]) expect(all, slip).not.toContain(slip);
    for (const kept of ["—¡Despiértate!— le dijo.— Hay peligro.", "—¡Bu-en dí-a!", "—¡Tán - tán!", "fué"]) expect(all, kept).toContain(kept);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[_*#\n\uE000-\uF8FF\u0000-\u001F]|^\s|\s$/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(990);
    }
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

  it("keeps every word of the stories, in order", async () => {
    const { STORIES: PAGES, stories } = await load<Module>("../../../scripts/works/es/cuentos-de-la-selva.mjs");
    const files = PAGES.map(([, , revid]) => new URL(`../../../.cache/web/es/ws/parse-${revid}.json`, import.meta.url));
    if (!files.every((file) => existsSync(file))) return;
    const pages = files.map((file) => {
      const { parse } = JSON.parse(readFileSync(file, "utf8")) as { parse: { title: string; text: string } };
      return { title: parse.title, html: parse.text };
    });
    expect(bare(texts.join(""))).toBe(bare(stories(pages).flatMap((s) => s.paragraphs).join("")));
  });
});
