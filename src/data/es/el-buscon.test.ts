// Historia de la vida del Buscón, Francisco de Quevedo (scripts/works/es/el-buscon.mjs): checks the built book file
// directly (public/books/el-buscon.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=el-buscon --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with what the cut took out
// between them; the checks hold before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/el-buscon.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; LABELS: string[] };
const load = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/es/el-buscon.mjs", import.meta.url).href)) as Module;
/** Passages as cut, before any review. */
const AS_CUT = 897;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("Historia de la vida del Buscón (el-buscon)", () => {
  it("is one book", () => {
    expect(book.id).toBe("el-buscon");
    expect(book.books).toEqual(["Historia de la vida del Buscón"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const { default: work } = await load();
    expect(work).toMatchObject({
      id: "el-buscon",
      title: "Historia de la vida del Buscón",
      englishTitle: "The Swindler",
      language: "es",
      author: "Francisco de Quevedo",
      category: "novels",
      yearLabel: "1626",
    });
    expect(work.description).toBe(
      "Desde la niñez de Pablos en Segovia, hijo de un barbero ladrón y de una hechicera, hasta su huida a las Indias, la vida de un buscón.",
    );
    expect(work.credit).toBeUndefined();
  });

  it("cites the chapters of its three books by number", async () => {
    const { LABELS } = await load();
    const chapters = (libro: string, n: number) => Array.from({ length: n }, (_, i) => `Libro ${libro} · ${i + 1}`);
    const expected = [...chapters("primero", 7), ...chapters("segundo", 6), ...chapters("tercero", 10)];
    expect(LABELS).toEqual(expected);
    expect(book.sections).toEqual(expected.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens with Pablos's Segovia and closes on the second part he promises", () => {
    expect(texts[0]).toMatch(/^Yo, señora, soy de Segovia\. Mi padre se llamó Clemente Pablo, natural del mismo pueblo/);
    expect(texts.at(-1)).toMatch(/como V\. Md\. verá en la segunda parte, pues nunca mejora su estado quien muda solamente de lugar y no de vida y costumbres\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the title lines, the chapters' headings and the rows of asterisks", () => {
    for (const absent of ["de Francisco de Quevedo y Villegas", "ejemplo de vagamundos", "Capítulo", "En que cuenta quién es el Buscón", "* *"]) {
      expect(all, absent).not.toContain(absent);
    }
  });

  it("keeps the verse and the lines set apart on lines of their own", () => {
    // Passages are joined here with a line break, as a merge joins them where a cut falls at the end of a line.
    expect(all).toContain("se conocerán las demás:\nPastores, ¿no es lindo chiste,\nque es hoy el señor san Corpus Criste?\nHoy es el día de las danzas\nen que el Cordero sin mancilla\ntanto se humilla,\n");
    expect(passageWith("Premática del desengaño contra")).toContain("Decía en este tenor:\nPremática del desengaño contra\nlos poetas güeros, chirles y hebenes\nDiole al sacristán");
    expect(passageWith("Más por agradar a V. Md.")).toContain("escribirla lo siguiente:\nCARTA\n«Más por agradar a V. Md.");
    expect(passageWith("Guarda el oso, guarda el oso,")).toContain("y decía:\nGuarda el oso, guarda el oso,\nque me deja hecho pedazos,\ny baja tras ti furioso;\nque entendió la moza");
  });

  it("sets the print's dash for the transcription's hyphen, but in Ecce-Homo", () => {
    expect(count(all, /-/g)).toBe(1);
    expect(all).toContain("—Tené, huésped, que no soy Ecce-Homo.");
    expect(all).toContain("—¿Cómo a mí sustentado? —dijo ella con grande cólera.");
    // An incise the transcription wraps onto a line of its own is joined as any other line.
    expect(all).toContain("gran parte de este puerto —decía—, y hiciera buena obra a los caminantes!");
  });

  it("keeps no markup, and pairs its quotation marks", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[_{}[\]<>*~\u00AD\u200B-\u200F\u2060-\u2064\uA7F7\uE000-\uF8FF]/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text).toBe(text.trim());
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(715);
    }
    expect(texts.filter((t) => count(t, /"/g) % 2 === 1 || quotesUnpaired(t, "es"))).toEqual([]);
  });

  it("ends every passage on a sentence or a clause", () => {
    expect(texts.filter((text) => !endsComplete(text, "es"))).toEqual([]);
  });
});
