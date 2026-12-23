// Ley de Enjuiciamiento Criminal (scripts/works/es/ley-de-enjuiciamiento-criminal.mjs): checks the built book file
// directly (public/books/ley-de-enjuiciamiento-criminal.json), so it runs before the work is in the catalog, and
// compares it with the module's own reading of BOE's text in .cache/web (that suite is skipped when it is not
// cached). Rebuild with
//   node scripts/build-books.mjs --only=ley-de-enjuiciamiento-criminal --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, as the cut parted them (a
// line break where a line starts, a space inside a line), so the checks on a section's text join its passages with a
// line break and compare letters where a cut may fall inside a line.
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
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

type Block = { headings: string[]; lines: string[] };
type Section = { label: string; blocks: Block[] };
type Unit = { section: string; text: string };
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
    joiner: string;
    books: { title: string; load: (helpers: object) => Promise<{ xml: string; metadata: Record<string, string> }> }[];
  };
  BOE_ID: string;
  AS_OF: string;
  UPDATED: string;
  CUT_LIMIT: number;
  DROPPED: Record<string, number>;
  KEPT: Record<string, number>;
  EXPOSICION: unknown;
  PASSAGE_END: RegExp;
  lawSections: (xml: string, metadata: Record<string, string>) => { sections: Section[]; dropped: Record<string, number>; kept: Record<string, number> };
  checkedSections: (xml: string, metadata: Record<string, string>) => Section[];
  lawUnits: (sections: Section[], helpers: Helpers) => Unit[];
  exposicionBooks: (exposicion: { file: string; sha256: string } | null) => { title: string; load: () => string[]; units: (paragraphs: string[], helpers: Helpers) => Unit[] }[];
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
const { textSha256 } = await importScript<{ textSha256: (value: string) => string }>("works/es/_pin.mjs");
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
  it("is one book, the Real Decreto and then a section per título of the law's seven libros", () => {
    expect(book.id).toBe("ley-de-enjuiciamiento-criminal");
    expect(book.books).toEqual(["Ley de Enjuiciamiento Criminal"]);
    expect(labels).toHaveLength(47);
    expect(labels.slice(0, 3)).toEqual(["Real Decreto", "Libro I · Título I. Preliminares", "Libro I · Título II. De la competencia de los Jueces y Tribunales en lo criminal"]);
    expect(labels).toContain("Libro II · Título X bis. De las especialidades en los delitos contra la Hacienda Pública");
    expect(labels).toContain("Libro IV · Título III ter. De la intervención de terceros afectados por el decomiso y del procedimiento de decomiso autónomo");
    expect(labels.slice(-4)).toEqual(["Libro VI. Del procedimiento para el juicio sobre delitos leves", "Libro VII. De la ejecución de las sentencias", "Disposiciones adicionales", "Disposición final"]);
    // Each libro's títulos in order, the libros in order.
    const libros = labels.slice(1, -2).map((label) => /^Libro ([IVX]+)/.exec(label)![1]);
    expect([...new Set(libros)]).toEqual(["I", "II", "III", "IV", "V", "VI", "VII"]);
    // 1,969 as cut; merging every boundary a review may merge would leave fewer, never under some 1,300.
    expect(book.passages.length).toBeGreaterThan(1300);
    expect(book.passages.length).toBeLessThan(2100);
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
      "Desde el Real Decreto de 1882 que la aprueba hasta su disposición final, la ley del proceso penal español en su texto vigente, del sumario al juicio oral.",
    );
    expect(work.credit).toEqual({
      text: "Fuente de los datos: Agencia Estatal Boletín Oficial del Estado. Texto consolidado, de carácter meramente informativo; última actualización publicada el 09/04/2026",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-1882-6036",
    });
    // The credit's date is BOE's last update, which the module checks against the metadata.
    expect(module.UPDATED).toBe("20260409");
    expect(work.credit!.text).toContain(`${module.UPDATED.slice(6)}/${module.UPDATED.slice(4, 6)}/${module.UPDATED.slice(0, 4)}`);
    expect(work.joiner).toBe("\n");
    expect(module.EXPOSICION).toBeNull();
    for (const field of [work.title, work.author, work.description, work.credit!.text, ...book.books, ...labels]) {
      expect(field).not.toMatch(/[\p{Script=Hangul}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u);
    }
  });

  it("opens with the Real Decreto that approves the law and closes on its Disposición final", () => {
    expect(texts[0].startsWith("Teniendo presente lo dispuesto en la Ley sancionada en 11 de febrero de 1881 y promulgada en virtud del Real Decreto de 22 de junio de 1882,")).toBe(true);
    expect(sectionText(0).endsWith("\nDado en San Ildefonso a 14 de septiembre de 1882.\nALFONSO\nEl Ministro de Gracia y Justicia\nMANUEL ALONSO MARTÍNEZ")).toBe(true);
    expect(sectionText(0).split("\n").filter((line) => /^Artículo [1-5]º\.$/.test(line))).toHaveLength(5);
    expect(sectionText(1).startsWith("Capítulo I\nReglas generales\nArtículo 1.\nNo se impondrá pena alguna por consecuencia de actos punibles")).toBe(true);
    expect(texts.at(-1)!.endsWith("el Real Decreto de 20 de junio de 1852 y las demás disposiciones vigentes sobre el procedimiento por delitos de contrabando y defraudación.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("gives the law's articles in order, from art. 1 to art. 999, and its nine disposiciones adicionales", () => {
    const law = labels.slice(1).map((_, i) => sectionText(i + 1)).join("\n");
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
    expect(CUT_LIMIT).toBe(0.01);
    expect(open.length / texts.length).toBeLessThanOrEqual(CUT_LIMIT);
    expect(open[0].endsWith("MANUEL ALONSO MARTÍNEZ")).toBe(true);
    // The rest end on a comma, where a sentence longer than a card is cut.
    for (const text of open.slice(1)) expect(text).toMatch(/,$/);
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

  it("would read the Exposición de motivos as its first book once its text is there", async () => {
    const module = await loadModule();
    expect(module.exposicionBooks(null)).toEqual([]);
    const dir = mkdtempSync(join(tmpdir(), "lecrim-exposicion-"));
    try {
      const file = join(dir, "exposicion.txt");
      const sentence = "La ejecución de las dos leyes que sirven de base a la nueva organización judicial exige un procedimiento nuevo.";
      const text = `SEÑOR: ${sentence} ${sentence}\n\n${Array.from({ length: 6 }, () => sentence).join(" ")}\n`;
      writeFileSync(file, text);
      const [exposicion] = module.exposicionBooks({ file, sha256: textSha256(text) });
      expect(exposicion.title).toBe("Exposición de motivos");
      const units = exposicion.units(exposicion.load(), helpers);
      expect(units.length).toBeGreaterThan(1);
      expect(units.every((unit) => unit.section === "Exposición de motivos")).toBe(true);
      expect(letters(units.map((unit) => unit.text).join(""))).toBe(letters(text));
      expect(() => module.exposicionBooks({ file, sha256: "0".repeat(64) })[0].load()).toThrow(/has changed/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

const cacheFile = (name: string) => new URL(`../../../.cache/web/es/boe/${name}`, import.meta.url);
const cached = existsSync(cacheFile("BOE-A-1882-6036-texto.xml")) && existsSync(cacheFile("BOE-A-1882-6036-metadatos.xml"));

describe.skipIf(!cached)("ley-de-enjuiciamiento-criminal against the cached BOE text", () => {
  /** BOE's text, read from the cache only: a fetcher that never downloads. */
  const source = async () => {
    const module = await loadModule();
    const boeFetch = async (_helpers: object, _url: string, name: string) => readFileSync(new URL(`../../../.cache/web/${name}`, import.meta.url), "utf8");
    return { module, ...(await module.default.books[0].load({ boeFetch })) };
  };

  it("keeps every line the module reads, section by section, and counts what it leaves out", async () => {
    const { module, xml, metadata } = await source();
    const { sections, dropped, kept } = module.lawSections(xml, metadata);
    expect(dropped).toEqual(module.DROPPED);
    expect(kept).toEqual(module.KEPT);
    expect(module.checkedSections(xml, metadata)).toEqual(sections);
    expect(sections.map((section) => section.label)).toEqual(labels);
    sections.forEach((section, i) => {
      const lines = section.blocks.flatMap((block) => [...block.headings, ...block.lines]);
      expect(letters(sectionText(i)), section.label).toBe(letters(lines.join("\n")));
    });
    // No passage ends on a heading or an article's label.
    const headings = new Set(sections.flatMap((section) => section.blocks.flatMap((block) => block.headings)));
    expect(texts.filter((text) => headings.has(text.split("\n").at(-1)!))).toEqual([]);
  });

  it("cuts again the passages the law would repeat word for word, so each is unique and fits on a card", async () => {
    const { module, xml, metadata } = await source();
    const units = module.lawUnits(module.checkedSections(xml, metadata), helpers);
    expect(units.map((unit) => unit.text)).toEqual(texts);
    // The law gives the same paragraph to several articles: the one on telling victims of a sobreseimiento twice.
    expect(all.match(/En los casos de muerte o desaparición ocasionada por un delito, el auto de sobreseimiento será comunicado/g)).toHaveLength(2);
  });
});
