// Rinconete y Cortadillo, Miguel de Cervantes (scripts/works/es/rinconete-y-cortadillo.mjs): checks the built book file
// directly (public/books/rinconete-y-cortadillo.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=rinconete-y-cortadillo --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with what the cut took out
// between them; the checks hold before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TALE_STAGES, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/rinconete-y-cortadillo.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; REVISION: { revid: number; title: string } };
const load = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/es/rinconete-y-cortadillo.mjs", import.meta.url).href)) as Module;
/** Passages as cut, before any review. */
const AS_CUT = 267;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("Rinconete y Cortadillo (rinconete-y-cortadillo)", () => {
  it("is one book, at the usual size, more than a full text's 250 passages", () => {
    expect(book.id).toBe("rinconete-y-cortadillo");
    expect(book.books).toEqual(["Rinconete y Cortadillo"]);
    expect(AS_CUT).toBeGreaterThan(250);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search, and no credit line", async () => {
    const { default: work, REVISION } = await load();
    expect(work).toMatchObject({
      id: "rinconete-y-cortadillo",
      title: "Rinconete y Cortadillo",
      englishTitle: "Rinconete and Cortadillo",
      language: "es",
      author: "Miguel de Cervantes",
      category: "novels",
      yearLabel: "1613",
    });
    expect(work.description).toBe(
      "Desde el encuentro de dos muchachos en la venta del Molinillo hasta su entrada en la cofradía de Monipodio, la novela ejemplar de Rincón y Cortado.",
    );
    // Like the Japanese works from Wikisource, it carries no credit line.
    expect(work.credit).toBeUndefined();
    // The page was typed in from an unnamed edition, not proofread from a scan: the reader says the transcription keeps errors.
    expect(work.caution).toBe("unproofread");
    expect(REVISION).toEqual({ revid: 1350452, title: "Rinconete y Cortadillo (1825)" });
  });

  it("cites its passages by the five stages of the story, each a fifth of them", () => {
    expect(TALE_STAGES.es).toEqual(["Comienzo", "Primera parte", "Mitad", "Última parte", "Final"]);
    expect(book.sections).toEqual(TALE_STAGES.es.map((stage) => [0, stage]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens at the venta del Molinillo and closes on the tale left for another time", () => {
    expect(texts[0]).toMatch(/^En la venta del Molinillo, que está puesta en los fines de los famosos campos de Alcudia/);
    expect(texts.at(-1)).toMatch(/que todos serán de grande consideración y que podrán servir de ejemplo y aviso a los que las leyeren\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("sets the print's dash for the hyphen of the dialogue, and joins the words a line end split", () => {
    expect(all).not.toMatch(/-/);
    expect(all).toContain("—Mi tierra, señor caballero —respondió el preguntado—, no la sé, ni para dónde camino, tampoco.");
    for (const split of ["tam-poco", "res-pondió", "cum-plido", "re-plicó"]) expect(all, split).toContain(split.replace("-", ""));
  });

  it("keeps the seguidillas and Monipodio's lists on lines of their own", () => {
    // Passages are joined here with a line break, as a merge joins them where a cut falls at the end of a line.
    expect(all).toContain("cantó lo siguiente:\nPor un sevillano, rufo a lo valón,\ntengo socarrado todo el corazón.\nSiguió la Gananciosa cantando:\nPor un morenico de color verde,\n¿cuál es la fogosa que no se pierde?\n");
    expect(passageWith("MEMORIA DE LAS CUCHILLADAS")).toContain("MEMORIA DE LAS CUCHILLADAS\nQUE SE HAN DE DAR ESTA SEMANA");
  });

  it("keeps no markup, and pairs its quotation marks but the one the source never opens", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[_{}[\]<>*~\u00AD\u200B-\u200F\u2060-\u2064\uA7F7\uE000-\uF8FF]/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text).toBe(text.trim());
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(715);
    }
    // The entry Monipodio has Rinconete write in his book closes a straight mark the source never opens.
    const unpaired = texts.filter((t) => count(t, /"/g) % 2 === 1 || quotesUnpaired(t, "es"));
    expect(unpaired.length).toBeLessThanOrEqual(1);
    for (const text of unpaired) expect(text).toContain("Cortadillo, bajón\"; y el día, mes y año, callando padres y patria.");
  });

  it("ends every passage on a sentence or a clause", () => {
    expect(texts.filter((text) => !endsComplete(text, "es"))).toEqual([]);
  });
});
