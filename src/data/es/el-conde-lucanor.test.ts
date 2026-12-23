// El conde Lucanor, don Juan Manuel (scripts/works/es/el-conde-lucanor.mjs): checks the built book file directly
// (public/books/el-conde-lucanor.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=el-conde-lucanor --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with what the cut took out
// between them; the checks hold before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/el-conde-lucanor.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; BOOKS: string[]; SECTIONS: [string, string[]][] };
const load = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/es/el-conde-lucanor.mjs", import.meta.url).href)) as Module;
/** Passages as cut, before any review (four verbatim repeats are joined to a neighbour before the book is written). */
const AS_CUT = 1450;
const PARTS = ["Primera parte", "Segunda parte", "Tercera parte", "Cuarta parte", "Quinta parte"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** The book and section of the one passage containing `needle`. */
const placeOf = (needle: string) => {
  const [b, label] = book.sections[book.passages[texts.indexOf(passageWith(needle))][0]];
  return `${book.books[b]} · ${label}`;
};

describe("El conde Lucanor (el-conde-lucanor)", () => {
  it("is the book's five parts, one book each", () => {
    expect(book.id).toBe("el-conde-lucanor");
    expect(book.books).toEqual(PARTS);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const { default: work, BOOKS } = await load();
    expect(work).toMatchObject({
      id: "el-conde-lucanor",
      title: "El conde Lucanor",
      englishTitle: "Count Lucanor",
      language: "es",
      author: "Don Juan Manuel",
      category: "series-canons",
      yearLabel: "c. 1335",
    });
    expect(work.description).toBe(
      "Desde el exemplo del rey que probó a su privado hasta el tratado de la quinta parte, los cuentos y proverbios con que Patronio aconseja al conde Lucanor.",
    );
    expect(work.credit).toBeUndefined();
    expect(BOOKS).toEqual(PARTS);
  });

  it("cites the first part by its prologue and its 51 exemplos, the others by the part alone", async () => {
    const { SECTIONS } = await load();
    const expected: [string, string[]][] = [
      ["Primera parte", ["Prólogo", ...Array.from({ length: 51 }, (_, i) => `Exemplo ${i + 1}`)]],
      ...PARTS.slice(1).map((part): [string, string[]] => [part, [part]]),
    ];
    expect(SECTIONS).toEqual(expected);
    expect(book.sections).toEqual(expected.flatMap(([part, labels]) => labels.map((label) => [PARTS.indexOf(part), label])));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on Juan Manuel's note on his book and closes on its date", () => {
    expect(texts[0]).toMatch(/^Este libro fizo don Johan, fijo del muy noble infante don Manuel, deseando que los homes ficiesen/);
    expect(texts.at(-1)).toMatch(/et acabolo don Johan en Salmerón, lunes XII dias de junio, Era de mil et CCC et LXX et tres años\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(placeOf("En el nombre de Dios: amen.")).toBe("Primera parte · Prólogo");
    expect(placeOf("—Señor conde Lucanor, dijo Patronio, bien entiendo que el mio consejo")).toBe("Primera parte · Exemplo 1");
    expect(placeOf("me dijo que quería que los mis libros fablasen más oscuro")).toBe("Segunda parte · Segunda parte");
  });

  it("leaves out the editor's prologue, notes, calls, brackets, vocabulary and index, and the exemplos' titles", () => {
    for (const absent of [
      "Sánchez Cantón",
      "BIBLIOTECA CALLEJA",
      "Knust", // a note
      "Menéndez Pelayo",
      "NOTA FINAL",
      "VOCABULARIO",
      "Acucia: diligencia",
      "ÍNDICE",
      "De lo que contesció a un Rey con un su privado.", // the first exemplo's title
      "Excusación de Patronio al Conde Lucanor.", // the third part's rubric
      "ENXEMPLO",
    ]) {
      expect(all, absent).not.toContain(absent);
    }
    expect(all).not.toMatch(/[[\]~_]|--/);
    // The editor's emendations and gloss, as the text reads without them.
    for (const kept of ["et vivredes en vuestro oficio", "alegre preguntó aquellos homnes", "et cualquier tiempo que nasca", "son estos tan engeñados"]) expect(all, kept).toContain(kept);
  });

  it("sets the print's dash for the transcription's --, in the dialogue and around the proverbs", () => {
    expect(all).toContain("—Señor conde Lucanor—dijo Patronio—bien sé yo que vos fallaredes");
    expect(all).toContain("—El más complido de los homes es el que cognosce la verdat et la guarda—");
    expect(all).toContain("Jesu-Cristo");
  });

  it("keeps Patronio's closing couplets on lines of their own", () => {
    expect(passageWith("Non vos engañedes, nin creades que en donado")).toContain("Et los viesos dicen así:\nNon vos engañedes, nin creades que en donado\nFace ningún homne por otro su daño de grado.\nEt los otros dicen así:\nPor la piedat de Dios et por buen consejo\nSale homne de coita, et cumple su deseo.");
    expect(passageWith("Qui por caballero se toviere,")).toContain("Qui por caballero se toviere,\nMas debe desear este salto,\nQue non si en la orden se metiere,\nO se encerrase tras muro alto.");
  });

  it("keeps no markup, and pairs its quotation marks", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[{}<>*\u00AD\u200B-\u200F\u2060-\u2064\uA7F7\uE000-\uF8FF]/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text).toBe(text.trim());
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(715);
    }
    expect(texts.filter((t) => count(t, /"/g) % 2 === 1 || count(t, /“/g) !== count(t, /”/g) || quotesUnpaired(t, "es"))).toEqual([]);
  });

  it("ends every passage on a sentence, a clause or a proverb, but where a run of proverbs is cut at a comma", () => {
    // The fourth part runs its proverbs on between dashes, sentences longer than a card, which groupCut cuts at a
    // comma twice where no ; or : will do.
    expect(texts.filter((text) => !endsComplete(text, "es")).map((text) => text.slice(-40))).toEqual([
      "mengua de haber, por usar mucho mujeres,",
      "seso es qui non quiere facer grand obra,",
    ]);
  });
});
