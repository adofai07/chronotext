// Naufragios, Álvar Núñez Cabeza de Vaca (scripts/works/es/naufragios.mjs): checks the built book file directly
// (public/books/naufragios.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=naufragios --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter; the checks hold either way.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/naufragios.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  CHAPTERS: number;
  parseNaufragios: (text: string) => { label: string; paragraphs: string[] }[];
};
const MODULE = "../../../scripts/works/es/naufragios.mjs";

/** The Gutenberg file as the build caches it (the coverage check is skipped without it, e.g. on a fresh clone). */
const CACHE = new URL("../../../.cache/gutenberg/11071.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 565;
const bare = (text: string) => text.replace(/\s+/g, "");

describe("Naufragios (naufragios)", () => {
  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>(MODULE)).default;
    expect(work).toMatchObject({
      id: "naufragios",
      title: "Naufragios",
      englishTitle: "Shipwrecks",
      language: "es",
      author: "Álvar Núñez Cabeza de Vaca",
      category: "history-documents",
      yearLabel: "1542",
    });
    expect(work.description).toBe(
      "Desde la salida de la armada de Narváez en 1527 hasta la vuelta a España, el naufragio en la Florida y ocho años a pie hasta la Nueva España.",
    );
    // Gutenberg's licence asks for no credit line.
    expect(work.credit).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Naufragios"]);
  });

  it("is one book of 38 chapters, each labelled by its number and its title as printed", async () => {
    const { CHAPTERS } = await load<Module>(MODULE);
    expect(CHAPTERS).toBe(38);
    expect(book.books).toEqual(["Naufragios"]);
    const labels = book.sections.map(([, label]) => label);
    expect(labels).toHaveLength(38);
    labels.forEach((label, i) => expect(label.startsWith(`${i + 1}. `), label).toBe(true));
    expect(labels[0]).toBe("1. En que cuenta quando partiò el Armada, i los Oficiales, i Gente, que iba en ella");
    expect(labels[2]).toBe("3. Como llegamos à la Florida");
    expect(labels.at(-1)).toBe("38. De lo que suscediò à los demàs que entraron en las Indias");
    for (const label of labels) expect(label).not.toMatch(/_|\.$/);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("opens with the fleet sailing from Sanlúcar and closes with the four survivors' names", () => {
    expect(texts[0].startsWith("A diez i siete dias del Mes de Junio de mil quinientos i veinte i siete, partiò del Puerto de Sant Lucar de Barrameda")).toBe(true);
    expect(texts.at(-1)!.endsWith("El quarto, se llama Estevanicò, es Negro Alarabe, natural de Açamor.")).toBe(true);
    expect(all).toContain("lo firmè de mi nombre. Cabeça de Vaca. Estaba firmado de su nombre, i con el Escudo de sus Armas, la Relacion donde este se sacò.");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("takes the copy with the long s read as an s, in the 1749 printing's own spelling", () => {
    expect(all).toContain("Christianos");
    expect(all).not.toMatch(/Chriftianos|fiempre|Nueftro|eftos|fe verà/);
    expect(all.match(/A diez i siete dias del Mes de Junio/g)).toHaveLength(1);
    expect(all).toContain("se comieron los vnos à los otros, hasta que quedò vno solo, que por ser solo no huvo quien lo comiese.");
  });

  it("leaves out the transcriber's notes, Barcia's title pages and contents, and the italics' underscores", () => {
    expect(all).not.toMatch(/HISTORIADORES|INDICE DE LAS OBRAS|NAVFRAGIOS|RELACION DE LA JORNADA|TABLA|Transcriptor|transcriptor|_/);
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("es"));
      expect(text).not.toMatch(/[\u0000-\u001F\u00AD\u200B]/);
      expect(text.normalize("NFC")).toBe(text);
    }
  });

  it("ends every passage on a sentence or clause but where a long one is cut at a comma, within a card", () => {
    // In chapter 28 a sentence of the way up the river is longer than a card, and groupCut cuts it at a comma where no
    // ; or : will do: the one passage that ends inside a sentence.
    expect(texts.filter((text) => !endsComplete(text.trim(), "es")).map((text) => text.slice(-40))).toEqual(["l Rio hallariamos Casas, i muchas Tunas,"]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "es")).toBe(false);
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(715);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(CACHE))("keeps every word of the second copy, in order", async () => {
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const { parseNaufragios } = await load<Module>(MODULE);
    const chapters = parseNaufragios(stripGutenbergBoilerplate(readFileSync(CACHE, "utf8")));
    expect(chapters.map((c) => c.label)).toEqual(book.sections.map(([, label]) => label));
    expect(bare(texts.join(""))).toBe(bare(chapters.flatMap((c) => c.paragraphs).join("")));
  });
});
