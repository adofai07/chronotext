// Leyendas, Gustavo Adolfo Bécquer (scripts/works/es/leyendas-becquer.mjs): checks the built book file directly
// (public/books/leyendas-becquer.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=leyendas-becquer --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "leyendas-becquer";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Block = { text: string; verse: boolean; before: string };
type Leyenda = { title: string; sections: { label: string; blocks: Block[] }[] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; LEYENDAS: { title: string }[]; loadLeyendas: () => Leyenda[] };

/** Passages as cut, before any review. */
const AS_CUT = 1831;
/** The legends in the edition's order: the eleven of tomo I, then the ten of tomo II. */
const TITLES = [
  "La creación", "Maese Pérez el organista", "Los ojos verdes", "La ajorca de oro", "El caudillo de las manos rojas", "El rayo de luna",
  "La cruz del diablo", "Tres fechas", "El Cristo de la calavera", "La corza blanca", "La rosa de pasión",
  "Creed en Dios", "La promesa", "El beso", "El monte de las ánimas", "La cueva de la mora", "El gnomo", "El Miserere", "¡Es raro!",
  "Las hojas secas", "La mujer de piedra",
];
/** "1" to `n`. */
const numbers = (n: number) => Array.from({ length: n }, (_, i) => `${i + 1}`);
/** The text with its whitespace and quotation marks gone (a cut may add marks; line breaks are layout). */
const bare = (text: string) => text.replace(/[\s«»]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
const labels = (title: string) => book.sections.filter(([b]) => book.books[b] === title).map(([, label]) => label);

describe("Leyendas (leyendas-becquer)", () => {
  it("is the twenty-one legends of the Obras of 1885, one book each, in its order", async () => {
    const { LEYENDAS } = await load<Module>(`../../../scripts/works/es/${ID}.mjs`);
    expect(book.id).toBe(ID);
    expect(LEYENDAS.map((l) => l.title)).toEqual(TITLES);
    expect(book.books).toEqual(TITLES);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/es/${ID}.mjs`)).default;
    expect(work).toMatchObject({ id: ID, title: "Leyendas", englishTitle: "Legends", language: "es", author: "Gustavo Adolfo Bécquer", category: "series-canons", yearLabel: "1858–1871" });
    expect(work.description).toBe(
      "Desde el mundo que los chiquillos de Brahma crean jugando hasta la estatua de una dama en el pórtico de una iglesia castellana, las veintiuna leyendas de las Obras de 1885.",
    );
    // A public-domain scan read by OCR asks for no credit.
    expect(work.credit).toBeUndefined();
    // Read from the scans by OCR and corrected, but not proofread as a whole: the reader says a few words may be wrong.
    expect(work.caution).toBe("ocr");
    expect(work.books.map((b) => b.title)).toEqual(TITLES);
  });

  it("cites a legend by its numbered parts, what comes before them by its title, and El caudillo's by canto", () => {
    expect(labels("La creación")).toEqual(numbers(19));
    expect(labels("Maese Pérez el organista")).toEqual(["Maese Pérez el organista", ...numbers(4)]);
    expect(labels("La ajorca de oro")).toEqual(numbers(3));
    expect(labels("La corza blanca")).toEqual(numbers(2));
    expect(labels("La promesa")).toEqual(numbers(5));
    expect(labels("El gnomo")).toEqual(numbers(4));
    expect(labels("Las hojas secas")).toEqual(["Las hojas secas"]);
    // Creed en Dios numbers its parts from I four times over; they are numbered on through the legend.
    expect(labels("Creed en Dios")).toEqual(["Creed en Dios", ...numbers(29)]);
    const cantos: [string, number][] = [["primero", 13], ["segundo", 17], ["tercero", 15], ["cuarto", 26], ["quinto", 23], ["sexto", 12]];
    expect(labels("El caudillo de las manos rojas")).toEqual(cantos.flatMap(([canto, n]) => numbers(n).map((k) => `Canto ${canto}, ${k}`)));
    expect(book.sections).toHaveLength(224);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(book.sections.length - 1);
  });

  it("opens on the peaks of the Himalaya and closes on the fragment's last words, without the edition's other matter", () => {
    expect(texts[0].startsWith("Los aéreos picos del Himalaya se coronan de nieblas oscuras en cuyo seno hierve el rayo,")).toBe(true);
    expect(texts.at(-1)!.endsWith("Entregado á estas ideas, pasaba días enteros...")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // Bécquer's Introducción, printed before the half-title LEYENDAS; the article on Arab architecture in Toledo; the
    // titles, subtitles, canto headings and part numbers; the signature marks and the end of tomo I.
    for (const left of ["tenebrosos rincones de mi cerebro", "Junio de 1868", "el Corán y en la otra la espada", "Beni Dz'en-non", "POEMA INDIO", "TRADICIÓN INDIA", "CÁNTIGA PROVENZAL", "FRAGMENTO", "CANTO", "TOMO", "FIN DEL"]) {
      expect(all, left).not.toContain(left);
    }
    for (const text of texts) expect(text, text).not.toMatch(/(?:^|\n)[IVXLTΠПШΙΧХHΗĬĪſŢ]{1,5}(?:\n|$)/u);
  });

  it("mends the decorated initials, the lines the OCR lost and its misreadings", () => {
    for (const opening of ["Hace mucho tiempo que tenía ganas de escribir", "Ha desaparecido el sol tras las cimas del Jabwi", "Nobles aventureros, que puesta la lanza en la cuja", "Margarita lloraba con el rostro oculto", "Tomábamos el té en casa de una señora amiga mía", "Yo tengo una particular predilección"]) {
      expect(passageWith(opening).startsWith(opening), opening).toBe(true);
    }
    expect(all).toContain("en su nacimiento. Allí, trasparentes y sombrías sus aguas, parecen dormir sin que las turbe");
    expect(all).toContain("¡Adiós, hermana! —¡Adiós!... Silbó el aire");
    expect(passageWith("¡No os lo dije yo una y mil veces")).toContain("no os lo dije yo!... ¡Aquí hay busilis!");
    // A speech that opens a paragraph, which a review may join to the one before it.
    expect(passageWith("Qué ha sido eso?")).toMatch(/(?:^|propios de la iglesia\. )—¿Qué ha sido eso\? preguntaban/);
    expect(all).toContain("¡Raimundo! ¡Gerardo! ¡Pedro!");
    expect(passageWith("Si yo tuviese una mujer")).toContain("—¡Si yo tuviese una mujer! Pero para tener una mujer");
    expect(all).toContain("dijo el rey á la pastorcita:—Pídeme lo que quieras");
    expect(all).not.toMatch(/(?<!\p{L})(?:vo|v|hav|Oué|iarana|crlas|Misevere|jay|jes|joh|cuva|obietos|extrano)(?!\p{L})/u);
    for (const misreading of ["[é", "'"]) expect(all, misreading).not.toContain(misreading);
    // No full stop before a word in lower case but after an initial: the OCR read commas, specks and a hyphen at a
    // line's end as one ("pergaminos oscuros. libros", "sus antepasa. dos").
    expect(all.match(/(?<!\p{L})(?!\p{Lu}{1,2}\.)\p{L}+ ?\. \p{Ll}/gu)).toBeNull();
    expect(all).toContain("pergaminos oscuros, libros en folio");
    expect(all).toContain("en lo alto de la roca en que sus antepasados colgaron su nido de piedra.");
    expect(all).toContain("los que no, subían cantando como suben las alondras");
    // The print's own misprints stay.
    for (const misprint of ["abanbona", "religosa", "comaroa", "blenca", "exlamaron", "habital", "Forcastell"]) expect(all, misprint).toContain(misprint);
    for (const kept of ["fué", "dió", "monges", "trasparentes", "Fortcastell"]) expect(all, kept).toContain(kept);
  });

  it("keeps the cántiga's lines and stanzas, and the voices' names on lines of their own", () => {
    expect(passageWith("La niña tiene un amante")).toContain("escuchando esta cántiga:\nLa niña tiene un amante\nque escudero se decía;\n");
    expect(passageWith("Muerta la llevan al soto")).toContain("¡Mal haya quien en promesas de hombre fia!\n\nMuerta la llevan al soto,\nla han enterrado en la umbría;");
    expect(passageWith("De noche sobre la tumba")).toContain("De noche sobre la tumba\ndiz que el viento repetía:\n¡Mal haya quien en promesas de hombre fia!");
    expect(passageWith("«Caudillo, reclina tu frente")).toMatch(/(?:^|\n)LA VIRGEN\n«Caudillo, reclina tu frente sobre mi seno,/);
    expect(passageWith("«Virgen, es el amor que pasa.»")).toMatch(/\nEL CAUDILLO\n«Virgen, es el amor que pasa\.»$/);
    expect(passageWith("Habla, misteriosa corriente.")).toMatch(/^MARTA\n¡Oh! ¡Habla, habla,/);
    expect(passageWith("«El arquero que velaba")).toContain("CORO\n«El arquero que velaba en lo alto de la torre");
  });

  it("keeps the text clean, in the print's spelling: no markup, no lookalike letters, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[_*#\u2060\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u0370-\u03FF\u0400-\u04FF\u0300-\u036F]|--|^\s|\s$| \n|\n | [,.;:!?]|[¡¿] /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(715);
    }
  });

  it("ends every passage on a sentence (or a comma where a long one is cut), with its quotation marks paired", () => {
    // Five sentences longer than a card, which groupCut cuts at a comma where no ; or : will do.
    expect(texts.filter((text) => !endsComplete(text.trim(), "es")).map((text) => text.slice(-40))).toEqual([
      "s de una ocasión le ha atado bien corto,",
      "arecían á primera vista á la superficie,",
      "marrado á un poste cerca de los molinos,",
      "ban en alta voz del improvisado cuartel,",
      "le prestaba aquella vida incomprensible,",
    ]);
    // The pieces of those and of the sentences groupCut cuts at a ; or : open their passages in lower case: 23 of
    // the 1,831 as cut (1.3%).
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).length / AS_CUT).toBeLessThan(0.015);
    for (const text of texts) {
      expect(quotesUnpaired(text, "es"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("keeps every word of every legend, in order", async () => {
    const { loadLeyendas } = await load<Module>(`../../../scripts/works/es/${ID}.mjs`);
    const legends = loadLeyendas();
    expect(legends.map((l) => l.title)).toEqual(TITLES);
    legends.forEach((legend, b) => {
      const passages = book.passages.filter(([section]) => book.sections[section][0] === b).map(([, , text]) => text);
      const source = legend.sections.flatMap((s) => s.blocks.map((block) => block.text));
      expect(bare(passages.join("")), legend.title).toBe(bare(source.join("")));
    });
  });
});
