// Ley de Enjuiciamiento Criminal (scripts/works/es/ley-de-enjuiciamiento-criminal.mjs): checks the built book file
// directly (public/books/ley-de-enjuiciamiento-criminal.json), so it runs before the work is in the catalog, and
// compares it with the module's own reading of the vendored OCR of the 1882 Gaceta de Madrid
// (scripts/sources/ley-de-enjuiciamiento-criminal/gaceta-1882-ocr.zip) and of BOE's text in .cache/web (that suite is
// skipped when it is not cached). Rebuild with
//   node scripts/build-books.mjs --only=ley-de-enjuiciamiento-criminal --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, as the cut parted them (a
// line break where a line starts, a space inside a line), so the checks on a section's text join its passages with a
// line break and compare letters where a cut may fall inside a line.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/ley-de-enjuiciamiento-criminal.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const labels = book.sections.map(([, label]) => label);
/** The text of a section: its passages joined with line breaks. */
const sectionText = (index: number) =>
  book.passages
    .filter(([section]) => section === index)
    .map(([, , text]) => text)
    .join("\n");
/** What is compared with the source: no blanks, and no quotation marks (a passage cut inside a quotation closes and reopens it). */
const letters = (text: string) => text.replace(/[\s“”«»]/g, "");
/** Passages as cut, before any review: 109 of the Exposición and 1,969 of the law. */
const AS_CUT = 2078;

type Block = { headings: string[]; lines: string[] };
type Section = { label: string; blocks: Block[] };
type Unit = { section: string; text: string; joinBefore?: string; opens?: string; closes?: string };
type Exposicion = { file: string; sha256: string; source: string; first: string; last: string; closing: string[]; paragraphs: number; ocr: [string, string][] };
type Helpers = { lang: string; splitSentences: unknown; groupProse: unknown; detectQuoteStyle: unknown };
type Module = {
  default: {
    id: string;
    title: string;
    englishTitle: string;
    language: string;
    author: string;
    category: string;
    yearLabel: string;
    description: string;
    credit?: { text: string; url?: string };
    caution?: string;
    joiner: string;
    books: { title: string; load: (helpers: object) => Promise<{ xml: string; metadata: Record<string, string> }> }[];
  };
  BOE_ID: string;
  AS_OF: string;
  UPDATED: string;
  CUT_LIMIT: number;
  START_LIMIT: number;
  DROPPED: Record<string, number>;
  KEPT: Record<string, number>;
  EXPOSICION: Exposicion;
  PASSAGE_END: RegExp;
  lawSections: (xml: string, metadata: Record<string, string>) => { sections: Section[]; dropped: Record<string, number>; kept: Record<string, number> };
  checkedSections: (xml: string, metadata: Record<string, string>) => Section[];
  lawUnits: (sections: Section[], helpers: Helpers) => Unit[];
  exposicionParagraphs: (exposicion?: Exposicion) => string[];
  exposicionBooks: (exposicion?: Exposicion) => { title: string; load: () => string[]; units: (paragraphs: string[], helpers: Helpers) => Unit[] }[];
};
const loadModule = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/es/ley-de-enjuiciamiento-criminal.mjs", import.meta.url).href)) as Module;
/** A script's module, imported by URL as the work modules are (the scripts carry no type declarations). */
const importScript = async <T>(path: string) => (await import(/* @vite-ignore */ new URL(`../../../scripts/${path}`, import.meta.url).href)) as T;
type Options = Record<string, unknown>;
const { detectQuoteStyle, groupProse, splitSentences } = await importScript<{
  detectQuoteStyle: (text: string) => string;
  groupProse: (paragraphs: string[], options: Options) => string[];
  splitSentences: (text: string, options: Options) => string[];
}>("lib/chunker.mjs");
const { joinUnits } = await importScript<{ joinUnits: (a: Unit, b: Unit, joiner: string, lang?: string) => Unit }>("lib/repeats.mjs");
/**
 * True when `passages` are the module's `units` in order, some neighbours joined as the reviews join them, with what
 * the cut took out between them (a line break, the work's joiner, or the unit's own `joinBefore`; joinUnits).
 */
const joinedFrom = (units: Unit[], passages: string[]) => {
  let at = 0;
  const runs = passages.every((text) => {
    let block: Unit | undefined = units[at];
    for (let end = at + 1; block && block.text.length <= text.length; end++) {
      if (block.text === text) {
        at = end;
        return true;
      }
      block = end < units.length && units[end].section === block.section ? joinUnits(block, units[end], "\n", "es") : undefined;
    }
    return false;
  });
  return runs && at === units.length;
};
/** The units helpers a Spanish work module gets from the build (chunkHelpers in scripts/build-books.mjs). */
const helpers: Helpers = {
  lang: "es",
  splitSentences: (text: string, options: Options = {}) => splitSentences(text, { lang: "es", ...options }),
  groupProse: (paragraphs: string[], options: Options = {}) => groupProse(paragraphs, { quoteStyle: detectQuoteStyle(paragraphs.join(" ")), lang: "es", ...options }),
  detectQuoteStyle,
};

/** The article numbers of the law's labels, in order: 'Artículo 588 ter a. Presupuestos.' → 588. */
const articleNumbers = (text: string) =>
  text
    .split("\n")
    .map((line) => /^Artículo (\d+)(?:[ .]|$)/.exec(line)?.[1])
    .filter((n): n is string => Boolean(n))
    .map(Number);

describe("Ley de Enjuiciamiento Criminal (ley-de-enjuiciamiento-criminal)", () => {
  it("is two books, the Exposición de motivos, then the Real Decreto and a section per título of the law's seven libros", () => {
    expect(book.id).toBe("ley-de-enjuiciamiento-criminal");
    expect(book.books).toEqual(["Exposición de motivos", "Ley de Enjuiciamiento Criminal"]);
    expect(book.sections.map(([bookIndex]) => bookIndex)).toEqual(labels.map((_, i) => (i === 0 ? 0 : 1)));
    expect(labels).toHaveLength(48);
    expect(labels.slice(0, 4)).toEqual([
      "Exposición de motivos",
      "Real Decreto",
      "Libro I · Título I. Preliminares",
      "Libro I · Título II. De la competencia de los Jueces y Tribunales en lo criminal",
    ]);
    expect(labels).toContain("Libro II · Título X bis. De las especialidades en los delitos contra la Hacienda Pública");
    expect(labels).toContain("Libro IV · Título III ter. De la intervención de terceros afectados por el decomiso y del procedimiento de decomiso autónomo");
    expect(labels.slice(-4)).toEqual(["Libro VI. Del procedimiento para el juicio sobre delitos leves", "Libro VII. De la ejecución de las sentencias", "Disposiciones adicionales", "Disposición final"]);
    // Each libro's títulos in order, the libros in order.
    const libros = labels.slice(2, -2).map((label) => /^Libro ([IVX]+)/.exec(label)![1]);
    expect([...new Set(libros)]).toEqual(["I", "II", "III", "IV", "V", "VI", "VII"]);
    // 2,078 as cut, 109 of them the Exposición's; merging every boundary a review may merge would leave fewer, never
    // under some 1,400.
    expect(book.passages.length).toBeGreaterThan(1400);
    expect(book.passages.length).toBeLessThan(2200);
    expect(book.passages.filter(([section]) => section === 0).length).toBeGreaterThan(70);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("gives its metadata in Spanish, and credits BOE's consolidated text as its reuse terms ask", async () => {
    const module = await loadModule();
    const work = module.default;
    expect(work.id).toBe("ley-de-enjuiciamiento-criminal");
    expect(work.language).toBe("es");
    expect(work.title).toBe("Ley de Enjuiciamiento Criminal");
    expect(work.englishTitle).toBe("Criminal Procedure Act");
    expect(work.author).toBe("España");
    expect(work.category).toBe("history-documents");
    expect(work.yearLabel).toBe("1882");
    expect(work.description).toBe(
      "Desde la Exposición de motivos de Alonso Martínez y el Real Decreto de 1882 que la aprueba hasta su disposición final, la ley del proceso penal español en su texto vigente, del sumario al juicio oral.",
    );
    expect(work.credit).toEqual({
      text: "Fuente de los datos: Agencia Estatal Boletín Oficial del Estado. Texto consolidado, de carácter meramente informativo; última actualización publicada el 09/04/2026",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-1882-6036",
    });
    // The credit's date is BOE's last update, which the module checks against the metadata.
    expect(module.UPDATED).toBe("20260409");
    expect(work.credit!.text).toContain(`${module.UPDATED.slice(6)}/${module.UPDATED.slice(4, 6)}/${module.UPDATED.slice(0, 4)}`);
    // The Exposición de motivos was read from the Gaceta by OCR: the reader says a few words in part of the text may be wrong.
    expect(work.caution).toBe("ocr-part");
    expect(work.joiner).toBe("\n");
    expect(work.books.map((b) => b.title)).toEqual(book.books);
    for (const field of [work.title, work.author, work.description, work.credit!.text, ...book.books, ...labels]) {
      expect(field).not.toMatch(/[\p{Script=Hangul}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u);
    }
  });

  it("opens with the Exposición de motivos, then the Real Decreto that approves the law, and closes on its Disposición final", () => {
    expect(texts[0].startsWith("SEÑOR: La ejecucion de las dos leyes promulgadas en virtud de Reales decretos de 22 de Junio de este año presupone un nuevo Código de Enjuiciamiento penal,")).toBe(true);
    // The Exposición's date and signature keep the Gaceta's lines, as the Real Decreto's keeps BOE's.
    expect(sectionText(0).endsWith("el adjunto proyecto de decreto.\nSan Ildefonso 14 de Setiembre de 1882.\nSEÑOR:\nA L. R. P. de V. M.,\nManuel Alonso Martinez.")).toBe(true);
    expect(sectionText(1).startsWith("Teniendo presente lo dispuesto en la Ley sancionada en 11 de febrero de 1881 y promulgada en virtud del Real Decreto de 22 de junio de 1882,")).toBe(true);
    expect(sectionText(1).endsWith("\nDado en San Ildefonso a 14 de septiembre de 1882.\nALFONSO\nEl Ministro de Gracia y Justicia\nMANUEL ALONSO MARTÍNEZ")).toBe(true);
    expect(sectionText(1).split("\n").filter((line) => /^Artículo [1-5]º\.$/.test(line))).toHaveLength(5);
    expect(sectionText(2).startsWith("Capítulo I\nReglas generales\nArtículo 1.\nNo se impondrá pena alguna por consecuencia de actos punibles")).toBe(true);
    expect(texts.at(-1)!.endsWith("el Real Decreto de 20 de junio de 1852 y las demás disposiciones vigentes sobre el procedimiento por delitos de contrabando y defraudación.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("gives the law's articles in order, from art. 1 to art. 999, and its nine disposiciones adicionales", () => {
    const law = labels.slice(2).map((_, i) => sectionText(i + 2)).join("\n");
    const numbers = articleNumbers(law);
    expect(numbers[0]).toBe(1);
    expect(numbers.at(-1)).toBe(999);
    expect(numbers.every((n, i) => i === 0 || n >= numbers[i - 1])).toBe(true);
    // 1,036 articles (bis, ter … included), the arts. 48 to 50 and 51 repealed among those left out.
    expect(numbers).toHaveLength(1036);
    expect(numbers).not.toContain(51);
    expect(law).toContain("\nArtículo 588 ter a. Presupuestos.\n");
    expect(law.split("\n").filter((line) => /^Disposición adicional /.test(line))).toHaveLength(9);
  });

  it("leaves out BOE's notes, the law's repealed articles and the headings left with none", () => {
    expect(all).not.toMatch(/\((?:Derogado|Derogados|Suprimido|Anulado|Sin contenido)\)/);
    expect(all).not.toMatch(/Téngase en cuenta|primera versión consolidada|Ref\. BOE|Se modifica|Redacción anterior|\(\*\)/);
    expect(all).not.toMatch(/^Arts\. \d/m);
    expect(all).not.toMatch(/^(?:LEY DE ENJUICIAMIENTO CRIMINAL|DISPOSICIÓN ADICIONAL)$/m);
    // Chapters whose articles were all repealed, and the old Título III of Libro IV, which BOE marks as expired.
    expect(all).not.toContain("De los recursos de casación por quebrantamiento de forma");
    expect(all).not.toContain("Del recurso de casación en las causas de muerte");
    expect(all).not.toContain("Del procedimiento abreviado para determinados delitos");
    // Typography BOE left: soft hyphens, an amending law's closing », a middle dot for a space.
    expect(all).not.toMatch(/\u00AD|reciprocidad\.»|apartado·3/);
    expect(all).toContain("por el principio de reciprocidad.");
    expect(all).toContain("en el apartado 3 del artículo 588 ter e.");
  });

  it("sets each heading on a line of its own, never at the end of a passage", () => {
    for (const text of texts) {
      const last = text.split("\n").at(-1)!;
      expect(/^(?:Cap[íi]tulo|CAPÍTULO|Sección) /.test(last), last).toBe(false);
      expect(text).not.toMatch(/^\s|\s$|\n\s|\s\n| {2}/);
    }
    expect(all).toContain("Capítulo II bis\nDe la destrucción y la realización anticipada de los efectos judiciales\nArtículo 367 bis.");
  });

  it("ends passages where a sentence ends, but for the Real Decreto's signature and sentences longer than a card", async () => {
    const { PASSAGE_END, CUT_LIMIT } = await loadModule();
    const open = texts.filter((text) => !PASSAGE_END.test(text));
    // A share of the passages as cut, as the corpus tests count it: the reviews' merges only lower the count.
    expect(CUT_LIMIT).toBe(0.011);
    expect(open.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    expect(open.filter((text) => text.endsWith("MANUEL ALONSO MARTÍNEZ"))).toHaveLength(1);
    // The rest end on a comma, where a sentence longer than a card is cut: four of them in the Exposición as cut (a
    // review may join one to the passage after it).
    for (const text of open.filter((text) => !text.endsWith("MANUEL ALONSO MARTÍNEZ"))) expect(text).toMatch(/,$/);
    expect(book.passages.filter(([section, , text]) => section === 0 && !PASSAGE_END.test(text)).length).toBeLessThanOrEqual(4);
    // A passage after such a cut, or after a cut at the semicolon or colon of a long sentence, opens in lower case,
    // as an item of a lettered list does, which opens a line of the law.
    const { START_LIMIT } = await loadModule();
    const lower = texts.filter((text) => /^\p{Ll}/u.test(text) && !/^\p{Ll}\) /u.test(text));
    expect(START_LIMIT).toBe(0.016);
    expect(lower.length / AS_CUT).toBeLessThanOrEqual(START_LIMIT);
    // Nor does one end on the number that opens a paragraph or an item ("3.", "2.º.", "II.", "a)."), which PASSAGE_END
    // would take for a full stop: it goes with the paragraph after it, where splitSentences (scripts/lib/chunker.mjs)
    // leaves it.
    expect(texts.filter((text) => /(?:^|\n)(?:\d+(?:\.º)?|\d+º|[IVXLC]+|\p{Ll}\))\.$/u.test(text))).toEqual([]);
  });

  it("keeps passages to a card's length, pairs their quotation marks and repeats none", () => {
    for (const text of texts) {
      expect(text.length).toBeGreaterThanOrEqual(60);
      expect(text.length).toBeLessThanOrEqual(715);
      expect((text.match(/«/g) ?? []).length).toBe((text.match(/»/g) ?? []).length);
      expect((text.match(/“/g) ?? []).length).toBe((text.match(/”/g) ?? []).length);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("reads the Exposición de motivos from the vendored OCR of the Gaceta, its misreadings put right", async () => {
    const module = await loadModule();
    const { EXPOSICION } = module;
    expect(EXPOSICION.file.replace(/\\/g, "/").endsWith("scripts/sources/ley-de-enjuiciamiento-criminal/gaceta-1882-ocr.zip")).toBe(true);
    expect(EXPOSICION.ocr).toHaveLength(54);
    const paragraphs = module.exposicionParagraphs();
    expect(paragraphs).toHaveLength(EXPOSICION.paragraphs);
    expect(paragraphs[0].startsWith(EXPOSICION.first)).toBe(true);
    // The OCR's last two paragraphs, the date and the signature it ran into one line, are one paragraph of the
    // Gaceta's lines.
    expect(EXPOSICION.closing).toEqual(["San Ildefonso 14 de Setiembre de 1882.", "SEÑOR:", "A L. R. P. de V. M.,", "Manuel Alonso Martinez."]);
    expect(EXPOSICION.closing.slice(1).join(" ")).toBe(EXPOSICION.last);
    expect(paragraphs.at(-1)).toBe(EXPOSICION.closing.join("\n"));
    expect(paragraphs.slice(0, -1).some((paragraph) => paragraph.includes("\n"))).toBe(false);
    // The book is every paragraph, in order, and nothing else.
    const exposicion = sectionText(0);
    expect(letters(exposicion)).toBe(letters(paragraphs.join("")));
    const [first] = module.exposicionBooks();
    expect(first.title).toBe("Exposición de motivos");
    expect(joinedFrom(first.units(first.load(), helpers), texts.slice(0, book.passages.filter(([section]) => section === 0).length))).toBe(true);
    // The lines the OCR ran across two columns are set back in their places (a passage may end inside one), and its
    // misreadings are gone.
    expect(letters(exposicion)).toContain(letters("una Corporacion que está á la cabeza de la Magistratura española"));
    expect(letters(exposicion)).toContain(letters("no hace más que forcejear inútilmente porque entra en el palenque ya vencido, ó por lo ménos desarmado."));
    expect(letters(exposicion)).toContain(letters("en el período de la instruccion y la conducta de los Jueces instructores. No es, finalmente, para echado en olvido"));
    expect(letters(exposicion)).toContain(letters("á la menor contradiccion, en vez de contestar con soltura y perfecta tranquilidad á las preguntas del Presidente"));
    expect(letters(exposicion)).toContain(letters("definiendo claramente los derechos de la acusacion y de la defensa"));
    expect(exposicion).not.toMatch(
      /degretos|flanzas|Es gualmente|difigencias|coadiciones|jaicio|saperior|per la ley|siguera|crificacion|dei la|Gobiermo|libérimamente|fueral|idea!|contraouilidad|insfinalmente|civiliza cion|Alema nia|persecu cion|tráscendental|\|| [àaoe] /,
    );
    // Commas the OCR read as stops, which the correction against the text layer set back.
    expect(exposicion).toContain("El reglamento provisional de 26 de Setiembre de 1835, y las disposiciones posteriores");
    expect(exposicion).toContain("de acuerdo con sus colegas, no ha vacilado en aconsejar á V. M.");
    // The Gaceta's spelling stays, its slips with it.
    expect(exposicion).toContain("Pero el Ministro que suscribe no manda en su razon, y está obligado á decir á V. M. la verdad");
    expect(exposicion).toContain("el proyecto que el Ministro que suscribe somète hoy á la aprobacion de V. M.");
    // A changed ZIP fails loudly.
    expect(() => module.exposicionBooks({ ...EXPOSICION, sha256: "0".repeat(64) })[0].load()).toThrow(/SHA-256/);
  });
});

const cacheFile = (name: string) => new URL(`../../../.cache/web/es/boe/${name}`, import.meta.url);
const cached = existsSync(cacheFile("BOE-A-1882-6036-texto.xml")) && existsSync(cacheFile("BOE-A-1882-6036-metadatos.xml"));

describe.skipIf(!cached)("ley-de-enjuiciamiento-criminal against the cached BOE text", () => {
  /** BOE's text, read from the cache only: a fetcher that never downloads. */
  const source = async () => {
    const module = await loadModule();
    const boeFetch = async (_helpers: object, _url: string, name: string) => readFileSync(new URL(`../../../.cache/web/${name}`, import.meta.url), "utf8");
    return { module, ...(await module.default.books[1].load({ boeFetch })) };
  };

  it("keeps every line the module reads, section by section, and counts what it leaves out", async () => {
    const { module, xml, metadata } = await source();
    const { sections, dropped, kept } = module.lawSections(xml, metadata);
    expect(dropped).toEqual(module.DROPPED);
    expect(kept).toEqual(module.KEPT);
    expect(module.checkedSections(xml, metadata)).toEqual(sections);
    expect(sections.map((section) => section.label)).toEqual(labels.slice(1));
    sections.forEach((section, i) => {
      const lines = section.blocks.flatMap((block) => [...block.headings, ...block.lines]);
      expect(letters(sectionText(i + 1)), section.label).toBe(letters(lines.join("\n")));
    });
    // No passage ends on a heading or an article's label.
    const headings = new Set(sections.flatMap((section) => section.blocks.flatMap((block) => block.headings)));
    expect(texts.filter((text) => headings.has(text.split("\n").at(-1)!))).toEqual([]);
  });

  it("cuts again the passages the law would repeat word for word, so each is unique and fits on a card", async () => {
    const { module, xml, metadata } = await source();
    const units = module.lawUnits(module.checkedSections(xml, metadata), helpers);
    expect(joinedFrom(units, texts.slice(book.passages.filter(([section]) => section === 0).length))).toBe(true);
    // The law gives the same paragraph to several articles: the one on telling victims of a sobreseimiento twice.
    expect(all.match(/En los casos de muerte o desaparición ocasionada por un delito, el auto de sobreseimiento será comunicado/g)).toHaveLength(2);
  });
});
