// Cartas, discursos y proclamas, Simón Bolívar (scripts/works/es/bolivar.mjs): checks the built book file directly
// (public/books/bolivar.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=bolivar --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a text; the checks hold either way.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/bolivar.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Doc = { title: string; revid: number; lines: string[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  DOCUMENTS: Doc[];
  documentParagraphs: (page: unknown, doc: Doc) => string[];
  setLines: (paragraphs: string[], lines: string[], title: string) => string[];
};
type Wikisource = { renderedText: (html: string) => unknown };
const MODULE = "../../../scripts/works/es/bolivar.mjs";

/** The six texts in order of date. */
const TITLES = ["Manifiesto de Cartagena", "Decreto de guerra a muerte", "Carta de Jamaica", "Discurso de Angostura", "Discurso en Bolivia", "Última proclama"];
/** Passages as cut, before any review. */
const AS_CUT = 606;
/** Each text's passages. */
const of = (title: string) => book.passages.filter(([section]) => book.books[book.sections[section][0]] === title).map(([, , text]) => text);
/** The text without blanks and the quotation marks a cut may add. */
const bare = (text: string) => text.replace(/[“”\s\uE000]+/g, "");

describe("Cartas, discursos y proclamas (bolivar)", () => {
  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>(MODULE)).default;
    expect(work).toMatchObject({
      id: "bolivar",
      title: "Cartas, discursos y proclamas",
      englishTitle: "Letters, Speeches and Proclamations",
      language: "es",
      author: "Simón Bolívar",
      category: "history-documents",
      yearLabel: "1812–1830",
    });
    expect(work.description).toBe(
      "Desde el Manifiesto de Cartagena de 1812 hasta su última proclama de 1830, seis textos del Libertador, con la Carta de Jamaica y el Discurso de Angostura.",
    );
    expect(work.credit).toBeUndefined();
    // Its pages were typed in, not proofread from a scan, and keep their slips: the reader says the transcription keeps errors.
    expect(work.caution).toBe("unproofread");
    expect(work.books.map((b) => b.title)).toEqual(TITLES);
  });

  it("has a book for each text, in order of date, each one section named by its title", () => {
    expect(book.books).toEqual(TITLES);
    expect(book.sections).toEqual(TITLES.map((title, i) => [i, title]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // As cut: 75, 15, 175, 237, 99 and 5 passages.
    expect(TITLES.map((title) => of(title).length > 0)).toEqual(TITLES.map(() => true));
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("opens and closes each text as it was issued, its lines set apart kept on lines of their own", () => {
    expect(of("Manifiesto de Cartagena")[0].startsWith("Libertar a la Nueva Granada de la suerte de Venezuela, y redimir a ésta de la que padece")).toBe(true);
    expect(of("Manifiesto de Cartagena").at(-1)!.endsWith("soltura al oprimido y libertad a todos.\nSimón Bolívar\nCartagena de Indias, diciembre 15 de 1812.")).toBe(true);
    expect(of("Decreto de guerra a muerte")[0].startsWith("Simón Bolívar, Brigadier de la Unión, General en Jefe del Ejército del Norte, Libertador de Venezuela.\nA sus conciudadanos Venezolanos:\nUn ejército de hermanos")).toBe(true);
    expect(all).toContain("Españoles y canarios, contad con la muerte, aun siendo indiferentes, si no obráis activamente en obsequio de la libertad de la América. Americanos, contad con la vida, aun cuando seáis culpables.");
    expect(of("Decreto de guerra a muerte").at(-1)!.endsWith("Cuartel General de Trujillo, 15 de junio de 1813.\nSimón Bolívar")).toBe(true);
    expect(of("Carta de Jamaica")[0].startsWith("CONTESTACIÓN DE UN AMERICANO MERIDIONAL A UN CABALLERO DE ESTA ISLA\nKingston, 6 de septiembre de 1815.\nMe apresuro a contestar")).toBe(true);
    expect(of("Carta de Jamaica").at(-1)!.endsWith("capaz de ilustrar a Vd. en la materia.\nSoy de Vd. &. &. &.")).toBe(true);
    expect(of("Discurso de Angostura")[0].startsWith("Señor. ¡dichoso el ciudadano")).toBe(true);
    // Its last sentence, a passage as cut, which a review may join to the petition before it.
    expect(of("Discurso de Angostura").at(-1)).toMatch(/(?:^|la igualdad y la libertad\. )Señor, empezad vuestras funciones: yo he terminado las mías\.$/);
    expect(of("Discurso en Bolivia")[0].startsWith("¡Legisladores! Al ofreceros el Proyecto de Constitución para Bolivia")).toBe(true);
    expect(of("Discurso en Bolivia").at(-1)!.endsWith("en la calma que ha dejado la tempestad de la Guerra.\nLima, 25 de mayo de 1826.")).toBe(true);
    expect(of("Última proclama")[0].startsWith("SIMON BOLIVAR\nLibertador presidente, etc., etc., etc.\n¡Colombianos!\nHabéis presenciado mis esfuerzos")).toBe(true);
    expect(texts.at(-1)!.endsWith("yo bajaré tranquilo al sepulcro!\nHacienda de San Pedro, en Santa Marta, á 10 de Diciembre de 1830—20.\nSimón Bolívar.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the pages' titles, notes and links, and the Carta de Jamaica's first copy", () => {
    expect(all).not.toMatch(/Discurso pronunciado por|Congreso Constituyente de Bolivia de Simón|Manifiesto de Cartagena\nde Simón/);
    expect(all).not.toMatch(/Copia 1\/2|Copia 2\/2|Nota: En razón|Título: Carta|Nota de Vicente Lecuna|carta profética|Enlaces externos|escaneado/);
    // The first copy closes "Soy de Vd. etc., etc., etc. / Bolívar"; the second, kept, "Soy de Vd. &. &. &.".
    expect(all).not.toContain("Soy de Vd. etc.");
    expect(all.match(/Me apresuro a contestar la carta de 29 del mes pasado/g)).toHaveLength(1);
  });

  it("sets dashes and quotation marks as dashes and curly quotes, and keeps the compound's hyphen", () => {
    expect(all).toContain("“Las repúblicas —decían nuestros estadistas— no han menester de hombres pagados");
    expect(all).toContain("los árbitros de las cosas propias —de las cosas de los individuos—.");
    expect(all).toContain("¡Cuál, pues, debe ser el de sus fundadores! —Y el mío!!!");
    expect(all).toContain("Vice-Presidente");
    expect(all).toContain("las tablas sagradas de nuestras leyes...?");
    expect(all).toContain("“Es más difícil, dice Montesquieu, sacar un pueblo de la servidumbre, que subyugar uno libre”.");
    expect(all).not.toMatch(/"|(^|[^\p{L}])-|-([^\p{L}]|$)/u);
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("es"));
      expect(text).not.toMatch(/[\u0000-\u0009\u000B-\u001F\u00AD\u200B\uE000-\uF8FF]/);
      expect(text.normalize("NFC")).toBe(text);
    }
  });

  it("ends every passage but the decree's signature on a sentence or clause, paired and within a card", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "es"))).toEqual([of("Decreto de guerra a muerte").at(-1)]);
    for (const text of texts) {
      const count = (re: RegExp) => (text.match(re) ?? []).length;
      expect(count(/“/g), text.slice(0, 60)).toBe(count(/”/g));
      expect(quotesUnpaired(text, "es")).toBe(false);
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(715);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("keeps every word of each text, in order", async () => {
    const { DOCUMENTS, documentParagraphs, setLines } = await load<Module>(MODULE);
    const { renderedText } = await load<Wikisource>("../../../scripts/works/es/_wikisource.mjs");
    expect(DOCUMENTS.map((doc) => doc.title)).toEqual(TITLES);
    for (const doc of DOCUMENTS) {
      const cache = new URL(`../../../.cache/web/es/ws/parse-${doc.revid}.json`, import.meta.url);
      // Skipped without the build's cache, e.g. on a fresh clone.
      if (!existsSync(cache)) continue;
      const html = JSON.parse(readFileSync(cache, "utf8")).parse.text as string;
      const paragraphs = setLines(documentParagraphs(renderedText(html), doc), doc.lines, doc.title);
      expect(bare(of(doc.title).join("")), doc.title).toBe(bare(paragraphs.join("")));
    }
  });
});
