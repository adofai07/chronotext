// Don Quijote de la Mancha, Miguel de Cervantes (scripts/works/es/don-quijote.mjs): checks the built book file directly
// (public/books/don-quijote.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=don-quijote --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with what the cut took out
// between them; the checks hold before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/don-quijote.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; LABELS: string[] };
const load = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/es/don-quijote.mjs", import.meta.url).href)) as Module;
/** Passages as cut, before any review. */
const AS_CUT = 6681;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** The section label of the one passage containing `needle`. */
const sectionOf = (needle: string) => book.sections[book.passages[texts.indexOf(passageWith(needle))][0]][1];

describe("Don Quijote de la Mancha (don-quijote)", () => {
  it("is one book of both parts", () => {
    expect(book.id).toBe("don-quijote");
    expect(book.books).toEqual(["Don Quijote de la Mancha"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const { default: work } = await load();
    expect(work).toMatchObject({
      id: "don-quijote",
      title: "Don Quijote de la Mancha",
      englishTitle: "Don Quixote",
      language: "es",
      author: "Miguel de Cervantes",
      category: "novels",
      yearLabel: "1605 / 1615",
    });
    expect(work.description).toBe(
      "Desde el hidalgo que perdió el juicio leyendo libros de caballerías hasta su muerte, ya Alonso Quijano el Bueno, las dos partes de la historia.",
    );
    // A Gutenberg text: no credit line.
    expect(work.credit).toBeUndefined();
  });

  it("cites Cervantes' front matter by its headings and the chapters of each part by number", async () => {
    const { LABELS } = await load();
    const chapters = (part: string, n: number) => Array.from({ length: n }, (_, i) => `${part} · ${i + 1}`);
    const expected = [
      "Primera parte · Al Duque de Béjar",
      "Primera parte · Prólogo",
      "Primera parte · Al libro de don Quijote de la Mancha",
      ...chapters("Primera parte", 52),
      "Segunda parte · Prólogo al lector",
      "Segunda parte · Dedicatoria, al conde de Lemos",
      ...chapters("Segunda parte", 74),
    ];
    expect(LABELS).toEqual(expected);
    expect(book.sections).toEqual(expected.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on the dedication to the duque de Béjar and closes on Cide Hamete's Vale", () => {
    expect(texts[0]).toMatch(/^En fe del buen acogimiento y honra que hace Vuestra Excelencia a toda suerte de libros/);
    expect(texts.at(-1)).toMatch(/poner en aborrecimiento de los hombres las fingidas y disparatadas historias de los libros de caballerías, .*sin duda alguna\. Vale\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(sectionOf("En un lugar de la Mancha, de cuyo nombre no quiero acordarme")).toBe("Primera parte · 1");
    expect(sectionOf("Desocupado lector: sin juramento me podrás creer")).toBe("Primera parte · Prólogo");
    expect(sectionOf("el grande emperador de la China")).toBe("Segunda parte · Dedicatoria, al conde de Lemos");
  });

  it("leaves out the printing's licences, the table of contents and the closing marks", () => {
    for (const absent of [
      "Juan Gallo de Andrada", // Part I's Tasa
      "Francisco Murcia de la Llana", // its Testimonio de las erratas and Part II's Fee de erratas
      "nos fue fecha relación", // the royal privilege
      "Hernando de Vallejo", // Part II's Tasa
      "Josef de Valdivielso", // an Aprobación
      "Márquez Torres",
      "marqués de Gibraleón", // the duke's titles under the dedication's heading
      "Tercera parte del ingenioso hidalgo", // Part I's own divisions
      "Que trata de la condición y ejercicio del famoso hidalgo", // a chapter's title
      "Finis",
    ]) {
      expect(all, absent).not.toContain(absent);
    }
    expect(all).not.toMatch(/\bFin$/m);
  });

  it("keeps the verse on lines of its own, the preliminary verses' truncated line ends included", () => {
    expect(passageWith("Urganda la desconocida")).toMatch(/^Urganda la desconocida\nSi de llegarte a los bue-,\nlibro, fueres con letu-,\n/);
    expect(passageWith("Canción de Grisóstomo")).toMatch(/^Canción de Grisóstomo\nYa que quieres, cruel, que se publique,\nde lengua en lengua y de una en otra gente,\n/);
    // The sonnet in Cardenio's notebook, each of whose lines the transcription sets apart, is one block of verse.
    expect(passageWith("O le falta al Amor conocimiento,")).toContain("vio que decía desta manera:\nO le falta al Amor conocimiento,\no le sobra crueldad, o no es mi pena\n");
    // A poem's title goes with it, never alone at the end of a passage.
    expect(passageWith("En el silencio de la noche, cuando")).toContain("Soneto\nEn el silencio de la noche, cuando\n");
    expect(texts.filter((text) => /\n(?:Soneto|Epitafio|Glosa)»?$/.test(text))).toEqual([]);
    expect(passageWith("Carta de don Quijote a Dulcinea del Toboso")).toContain("\nCarta de don Quijote a Dulcinea del Toboso\nSoberana y alta señora:\nEl ferido de punta de ausencia");
  });

  it("sets the print's typography: dashes, “” for the transcription's '', and two slips put right", () => {
    expect(all).not.toContain("''");
    // Every hyphen left ends a truncated line of the preliminary verses.
    expect(count(all, /-/g)).toBe(count(all, /\p{L}-[,.:;!?”]*$/gmu));
    // The dash that opens a speech is set against it, as the incises are.
    expect(all).not.toMatch(/(^|\n)»?— /);
    expect(all).toContain("—Porque, ¿cómo queréis vos que no me tenga confuso");
    expect(all).toContain("señor mío —respondió don Quijote—;");
    expect(all).toContain("“Tal piensa que adora a un ángel,\ny viene a adorar a un jimio;");
    expect(all).toMatch(/liberalidad\.\s¡Mal haya/);
    expect(all).not.toContain("!Mal haya");
    expect(all).toContain("ha usado de mucha diligencia en buscarlos.");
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
    const unpaired = texts.filter((t) => count(t, /“/g) !== count(t, /”/g) || count(t, /"/g) % 2 === 1 || quotesUnpaired(t, "es"));
    expect(unpaired).toEqual([]);
  });

  it("ends every passage on a sentence or a clause, but where a sentence runs on past a card or a chapter", () => {
    // A comma ends five: the dedication's sentence and two in the chapters (I, 17; II, 13), longer than a card, which
    // groupCut cuts at one where no ; or : will do; the fifth chapter of the first part, which Cervantes ends in the
    // middle of its sentence (the sixth goes on "el cual aún todavía dormía"); and the heading of the Académicos'
    // verses in I, 52, whose lines run on to "HOC SCRIPSERUNT:" in the next passage.
    expect(texts.filter((text) => !endsComplete(text, "es")).map((text) => text.slice(-40))).toEqual([
      " reciba agradablemente en su protección,",
      "n el cual se vino a casa de don Quijote,",
      "asta ahora haya leído cosa en contrario,",
      "E DEL VALEROSO\nDON QUIJOTE DE LA MANCHA,",
      "é un día en el corazón de Sierra Morena,",
    ]);
  });
});
