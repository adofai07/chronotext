// Libro de la vida, Santa Teresa de Jesús (scripts/works/es/libro-de-la-vida.mjs): checks the built book file directly
// (public/books/libro-de-la-vida.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=libro-de-la-vida --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter; the checks hold either way.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "libro-de-la-vida";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Source = { source: string; text: string; pages: { page: number; label: string | null; start: number; end: number }[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  SOURCE: string;
  SOURCE_SHA256: string;
  CHAPTERS: number;
  workText: (sources: Source[]) => string;
  parseVida: (body: string) => { label: string; paragraphs: string[] }[];
};
const MODULE = `../../../scripts/works/es/${ID}.mjs`;

/** Passages as cut, before any review. */
const AS_CUT = 2073;
/** The sections: the prologue, the forty chapters by their numbers, the closing letter. */
const LABELS = ["Prólogo", ...Array.from({ length: 40 }, (_, i) => String(i + 1)), "Epílogo"];
/** A section's passages. */
const of = (label: string) => book.passages.filter(([section]) => book.sections[section][1] === label).map(([, , text]) => text);
/** The text without blanks and the quotation marks a cut may add. */
const bare = (text: string) => text.replace(/[«»\s]+/g, "");

describe("Libro de la vida (libro-de-la-vida)", () => {
  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>(MODULE)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Libro de la vida",
      englishTitle: "The Book of Her Life",
      language: "es",
      author: "Santa Teresa de Jesús",
      category: "memoirs-letters",
      yearLabel: "1565",
    });
    expect(work.description).toBe(
      "Desde su niñez en Ávila y su entrada en la Encarnación hasta la fundación de San José, su vida y sus grados de oración contados por ella misma a sus confesores.",
    );
    expect(work.credit).toBeUndefined();
    // Read from the scan by OCR and corrected, but not proofread as a whole: the reader says a few words may be wrong.
    expect(work.caution).toBe("ocr");
    expect(work.books.map((b) => b.title)).toEqual(["Libro de la vida"]);
  });

  it("is one book: the prologue, the forty chapters as she numbers them, and the closing letter", async () => {
    const { CHAPTERS } = await load<Module>(MODULE);
    expect(CHAPTERS).toBe(40);
    expect(book.books).toEqual(["Libro de la vida"]);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("opens with her prologue and closes with the letter to her confessor and its date", () => {
    expect(texts[0].startsWith("Quisiera yo que como... me han mandado y dado larga licencia para que escriba el modo de oracion")).toBe(true);
    expect(of("Prólogo").at(-1)!.endsWith("á quien siempre alaben todas las cosas. Amen.")).toBe(true);
    expect(of("1")[0].startsWith("El tener padres virtuosos y temerosos de Dios me bastára, si yo no fuera tan ruin")).toBe(true);
    expect(of("11")[0].startsWith("Pues hablando ahora de los que comienzan á ser siervos del amor")).toBe(true);
    expect(of("40").at(-1)!.endsWith("ha sacado su Majestad de el infierno, y traido á sí. Amen.")).toBe(true);
    expect(of("Epílogo")[0].startsWith("El Espíritu Santo sea siempre con vuesa merced, amen.")).toBe(true);
    expect(texts.at(-1)!.endsWith("y para siempre jamás le alabemos. Amen. Acabóse este libro en Junio, año de MDLXII.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out de la Fuente's prologue and notes, Báñez's note and censure, the headings, summaries and monograms", () => {
    expect(all).not.toMatch(/SOCIEDAD FOTO|TRADUCCION DE LA CARTA|El nombre de Santa Teresa de Jesús, tan popular|VICENTE DE LA FUENTE|Pio IX/);
    expect(all).not.toMatch(/Esta fecha se entiende|Bañes|DICTAMEN|TABLA DE MATERIAS|edicion autográfica/);
    expect(all).not.toMatch(/CAP[IÍ]TULO|Jhs\.|JHS\.|En que trata cómo comenzó el Señor á despertar esta alma|Trata cómo fué perdiendo estas virtudes/);
    // The notes that ran into the text, and the calls of the others.
    expect(all).not.toMatch(/Debiera decir podian|Rectificóse|Confusion é incoherencia|suplidas entre renglones|Observarán los lectores|ediciones anteriores|Aquí se marcan las preguntas/);
    expect(all).not.toMatch(/\d/);
    expect(all).toContain("Dióme la vida aver quedado ya amiga de buenos libros:");
    expect(all).toContain("con alma, mas el cuerpo peor");
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("es"));
      expect(text).not.toMatch(/[\u0000-\u0009\u000B-\u001F\u00AD\u200B\uE000-\uF8FF=·]|[^\p{Script=Latin}\P{L}]|\p{Extended_Pictographic}/u);
      expect(text.normalize("NFC")).toBe(text);
    }
  });

  it("sets right what the OCR misread, keeping the autograph's spelling", () => {
    expect(all).not.toMatch(/(?<![\p{L}\p{N}.])v(?![\p{L}\p{N}.])|(?<![\p{L}\p{N}])vo(?![\p{L}\p{N}])|:-|--/u);
    expect(all).toContain("traíalas tentadas y desatinadas; y con harta razon");
    expect(all).toContain("averme su Majestad metido en este rinconcito tan encerrado, y adonde ya, como cosa muerta");
    expect(all).toContain("ni cómo podrá quien esto leyere dejarme de aborrecer");
    expect(all).toContain("Quedó mi alma de esta confesion tan blanda");
    expect(all).toContain("que era muy mal hecho: ¡como si fuera bien otras cosas que hacia!");
    expect(all).toContain("me dijo:—«Que si á un enfermo que estaba en peligro de muerte");
    expect(all).toContain("Entendí estas palabras.—Ya no quiero que tengas conversacion con hombres, sino con ángeles.");
    // The print's own spelling and slips stay.
    expect(all).toContain("ansí");
    expect(all).toContain("y esla gran gusto verse pintada");
    expect(all).toContain("Domine, da miqi aquan.");
    // Specks read as a hyphen or an apostrophe; the full stop at a line end that one of them stood for.
    expect(all).toMatch(/no la ahogen á la pobre\.\s+Entiendan son enfermos; múdese la hora de la oracion/);
    expect(all).toContain("porque se ve ausente de su verdadero descanso");
    expect(all).toContain("hay otro gran inconveniente, que es perder");
    expect(all).toContain("no habiendo llegado, entonces con gran parte");
    // The hyphens and the apostrophe the print sets itself, and only those.
    expect(all.match(/\p{L}+-\p{L}+|\p{L}*'\s*\p{L}+/gu)).toEqual(["verdad-cierto", "con-tantos", "á' scuras", "seais-bendito"]);
    // The tilde of an ñ that opens a line ("el Se- / ñor"), and marks read on the page images.
    expect(all).not.toMatch(/(?<!\p{L})[Ss]enor/u);
    expect(all).toContain("y que si despues el Señor me llevase el espíritu");
    expect(all).toContain("comenzó el Señor á tornarme á apretar");
    expect(all).toContain("no las pudo sufrir mi sujeto, como diré.");
    expect(all).toContain("es suya la dotrina; lo malo, está claro");
    // The full stops left before a word in lower case: the print's two on page 716, and one at the foot of page 755
    // whose mark is too worn to tell from a comma.
    expect(all.match(/(?<!\p{L})(?!\p{Lu}{1,2}\.)\p{L}+ ?\. \p{Ll}+/gu)).toEqual(["gracias. que", "estaban. aunque", "yndignamente. y"]);
  });

  it("ends every passage on a sentence or clause, keeps its quotations paired, and its passages to a card", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "es"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "es"), text.slice(0, 60)).toBe(false);
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(715);
    }
    const lengths = texts.map((text) => text.length).sort((a, b) => a - b);
    expect(lengths[Math.floor(lengths.length / 2)]).toBeLessThanOrEqual(396);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("keeps every word of each section, in order", async () => {
    const { SOURCE, SOURCE_SHA256, workText, parseVida } = await load<Module>(MODULE);
    const { ocrSources } = await load<{ ocrSources: (file: string, sha256: string) => Source[] }>("../../../scripts/works/es/_ocr.mjs");
    const sections = parseVida(workText(ocrSources(SOURCE, SOURCE_SHA256)));
    expect(sections.map((s) => s.label)).toEqual(LABELS);
    for (const { label, paragraphs } of sections) expect(bare(of(label).join("")), label).toBe(bare(paragraphs.join("")));
  });
});
