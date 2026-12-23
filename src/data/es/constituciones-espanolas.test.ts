// Constitución Española (1978) y Constituciones Históricas (scripts/works/es/constituciones-espanolas.mjs): checks the
// built book file directly (public/books/constituciones-espanolas.json), so it runs before the work is in the
// catalog, and compares it with the module's own reading of the pinned Wikisource revisions and BOE's text in
// .cache/web (that suite is skipped when they are not cached). Rebuild with
//   node scripts/build-books.mjs --only=constituciones-espanolas --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, as the cut parted them (a
// line break where a line starts, a space inside a line), so the checks on a section's text join its passages with a
// line break and compare letters where a cut may fall inside a line.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/constituciones-espanolas.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
/** The sections of book `bookIndex`, as indexes into book.sections. */
const sectionsOf = (bookIndex: number) => book.sections.flatMap(([b], i) => (b === bookIndex ? [i] : []));
/** The text of a section: its passages joined with line breaks. */
const sectionText = (index: number) =>
  book.passages
    .filter(([section]) => section === index)
    .map(([, , text]) => text)
    .join("\n");
/** The text of a book: its sections' texts joined with line breaks. */
const bookText = (bookIndex: number) => sectionsOf(bookIndex).map(sectionText).join("\n");
/** What is compared with the source: no blanks, and no quotation marks (a passage cut inside a quotation closes and reopens it). */
const letters = (text: string) => text.replace(/[\s“”«»]/g, "");
/** An article's label, at the start of a line: 'Art. 1.', 'Artículo 1º.', 'Artículo primero.', 'Artículo 86', 'Artículo 1' (1978). */
const ARTICLE = /^Art(?:ículo|\.) ?(\d+|primero)º?\.?(?: |$)/;
const articleNumbers = (text: string) =>
  text
    .split("\n")
    .map((line) => ARTICLE.exec(line)?.[1])
    .filter((n): n is string => Boolean(n))
    .map((n) => (n === "primero" ? 1 : Number(n)));
const count = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

type Block = { headings: string[]; lines: string[] };
type Section = { label: string; blocks: Block[] };
type Constitution = { year: number; title: string; labels: string[]; articles: number; pages: { revid: number; title: string }[]; closing: string };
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
    books: { title: string; load: (helpers: object) => Promise<unknown> }[];
  };
  PAGES: Constitution[];
  LABELS_1978: string[];
  TRANSITORIAS_1931: unknown;
  BOE_1978: { id: string };
  PASSAGE_END: RegExp;
  wikisourceSections: (lines: string[], c: Constitution) => Section[];
  sections1931: (pages: string[][], c: Constitution, transitorias?: { lines: string[] } | null) => Section[];
  sections1978: (blocks: unknown[]) => Section[];
  blocks1978: (source: unknown) => unknown[];
};
const loadModule = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/es/constituciones-espanolas.mjs", import.meta.url).href)) as Module;

const BOOKS = [
  "Constitución de 1812",
  "Estatuto Real de 1834",
  "Constitución de 1837",
  "Constitución de 1845",
  "Constitución de 1869",
  "Constitución de 1876",
  "Constitución de 1931",
  "Constitución de 1978",
];
/** How many sections each book has, and the articles it numbers in its main run (and in a closing run of its own). */
const SECTIONS = [11, 5, 15, 15, 13, 15, 11, 16];
const ARTICLES = [384, 50, 77, 80, 112, 89, 125, 169];
const OWN_RUNS: Record<number, [string, number]> = { 2: ["Artículos adicionales", 2], 4: ["Disposiciones transitorias", 2] };
const LABELS_1978 = [
  "Preámbulo",
  "Título preliminar",
  "Título I. De los derechos y deberes fundamentales",
  "Título II. De la Corona",
  "Título III. De las Cortes Generales",
  "Título IV. Del Gobierno y de la Administración",
  "Título V. De las relaciones entre el Gobierno y las Cortes Generales",
  "Título VI. Del Poder Judicial",
  "Título VII. Economía y Hacienda",
  "Título VIII. De la Organización Territorial del Estado",
  "Título IX. Del Tribunal Constitucional",
  "Título X. De la reforma constitucional",
  "Disposiciones adicionales",
  "Disposiciones transitorias",
  "Disposición derogatoria",
  "Disposición final",
];
const FIRST =
  "Don Fernando Séptimo, por la gracia de Dios y la Constitución de la Monarquía española, Rey de las Españas, y en su ausencia y cautividad la Regencia del reino, nombrada por las Cortes generales y extraordinarias, a todos los que las presentes vieren y entendieren, sabed: Que las mismas Cortes han decretado y sancionado la siguiente;\nCONSTITUCIÓN POLÍTICA DE LA MONARQUÍA ESPAÑOLA\n";
const LAST =
  "PALACIO DE LAS CORTES, A VEINTISIETE DE DICIEMBRE DE MIL NOVECIENTOS SETENTA Y OCHO.\nJUAN CARLOS\nEL PRESIDENTE DE LAS CORTES\nAntonio Hernández Gil\nEL PRESIDENTE DEL CONGRESO DE LOS DIPUTADOS\nFernando Álvarez de Miranda y Torres\nEL PRESIDENTE DEL SENADO\nAntonio Fontán Pérez";

describe("Constitución Española (1978) y Constituciones Históricas (constituciones-espanolas)", () => {
  it("is a book per constitution, 1812 to 1978, each with a section per título", () => {
    expect(book.id).toBe("constituciones-espanolas");
    expect(book.books).toEqual(BOOKS);
    expect(BOOKS.map((_, i) => sectionsOf(i).length)).toEqual(SECTIONS);
    expect(sectionsOf(7).map((i) => book.sections[i][1])).toEqual(LABELS_1978);
    // Every book but the Estatuto Real opens with its preamble.
    BOOKS.forEach((title, i) => expect(book.sections[sectionsOf(i)[0]][1] === "Preámbulo", title).toBe(i !== 1));
    // 1,218 as cut; merging every boundary a review may merge would leave fewer, never under some 850.
    expect(book.passages.length).toBeGreaterThan(800);
    expect(book.passages.length).toBeLessThan(1300);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(book.sections.length - 1);
  });

  it("gives its metadata in Spanish and credits BOE for the 1978 text, as its reuse terms ask", async () => {
    const module = await loadModule();
    const work = module.default;
    expect(work.id).toBe("constituciones-espanolas");
    expect(work.language).toBe("es");
    expect(work.title).toBe("Constitución Española (1978) y Constituciones Históricas (1812–1978)");
    expect(work.englishTitle).toBe("The Spanish Constitution (1978) and the Historical Constitutions (1812–1978)");
    expect(work.author).toBe("España");
    expect(work.category).toBe("history-documents");
    expect(work.yearLabel).toBe("1812–1978");
    expect(work.description).toBe(
      "Desde el decreto que promulga la Constitución de Cádiz hasta las firmas de la de 1978, las ocho constituciones de la historia de España.",
    );
    expect(work.credit).toEqual({ text: "Fuente de los datos: Agencia Estatal Boletín Oficial del Estado (Constitución de 1978)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229" });
    expect(work.joiner).toBe("\n");
    expect(work.books.map((b) => b.title)).toEqual(BOOKS);
    expect(module.LABELS_1978).toEqual(LABELS_1978);
    for (const field of [work.title, work.author, work.description, work.credit!.text, ...book.books, ...book.sections.map(([, label]) => label)]) {
      expect(field).not.toMatch(/[\p{Script=Hangul}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u);
    }
  });

  it("opens with the decree that promulgates the 1812 Constitution and closes on the signatures of 1978", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("gives every article of each constitution, in order, and its closing articles", () => {
    BOOKS.forEach((title, i) => {
      const own = OWN_RUNS[i];
      const sections = sectionsOf(i);
      const main = sections.filter((s) => book.sections[s][1] !== own?.[0]).map(sectionText).join("\n");
      expect(articleNumbers(main), title).toEqual(count(ARTICLES[i]));
      if (own) {
        const run = sections.find((s) => book.sections[s][1] === own[0])!;
        expect(articleNumbers(sectionText(run)), title).toEqual(count(own[1]));
      }
    });
    // The 1978 Constitution's disposiciones: four adicionales, nine transitorias, the derogatoria and the final.
    const disposiciones = bookText(7).split("\n").filter((line) => /^Disposición /.test(line));
    expect(disposiciones).toHaveLength(15);
    expect(disposiciones.at(-1)).toBe("Disposición final.");
  });

  it("keeps each constitution's promulgation and signatures where the source has them", () => {
    expect(bookText(0).endsWith("\nCádiz, dieciocho de marzo del año mil ochocientos doce.")).toBe(true);
    expect(bookText(1).endsWith("\nAranjuez, 10 de Abril de 1834. —Francisco Martínez de la Rosa. —Nicolás María Garelly. —Antonio Remón Zarco del Valle. —José Vázquez Figueroa. —José de Imaz. —Javier de Burgos.")).toBe(true);
    expect(bookText(2).endsWith("—Yo la Reina Gobernadora.—En Palacio a 18 de Junio de 1837.—a D. José María Calatrava, Presidente del Consejo de Ministros.")).toBe(true);
    expect(bookText(3)).toMatch(/\nEn Palacio a 23 de Mayo de 1845\. —YO LA REINA\. —[^\n]*Pedro José Pidal\.$/);
    expect(bookText(4)).toMatch(/\nPalacio de las Cortes en Madrid a 1º\. de Junio de 1869\.—Nicolás María Rivero[^\n]*Secretario\.$/);
    expect(bookText(5)).toMatch(/\nDado en Palacio a 30 de Junio de 1876\.—Yo el Rey\.[^\n]*Adelardo López de Ayala\.$/);
    expect(bookText(6).endsWith("\nPalacio de las Cortes Constituyentes a 9 de Diciembre de 1931.")).toBe(true);
    // A decree that ends on the constitution's title keeps it as the line that ends its sentence.
    for (const [i, title] of [[2, "CONSTITUCIÓN DE LA MONARQUÍA ESPAÑOLA"], [3, "CONSTITUCIÓN DE LA MONARQUÍA ESPAÑOLA"], [4, "CONSTITUCIÓN"], [5, "CONSTITUCIÓN DE LA MONARQUÍA ESPAÑOLA"], [7, "CONSTITUCIÓN"]] as const) {
      expect(sectionText(sectionsOf(i)[0]).endsWith(` la siguiente\n${title}`), BOOKS[i]).toBe(true);
    }
  });

  it("leaves out the editors' matter, the 1845 page's later acts and the 1834 page's title line", () => {
    const all = texts.join("\n");
    expect(all).not.toMatch(/Discutida y votada|ACTA ADICIONAL|Acta adicional|LEY DE 17 DE JULIO|Reformando de nuevo|Índice|\(art\.\d/);
    expect(all).not.toContain("Leopoldo O’Donnell");
    expect(all).not.toContain("Estatuto Real para la Convocación de las Cortes Generales del Reino");
    // The 1845 book ends with its own signatures; the 1931 book has no Disposiciones transitorias yet.
    expect(sectionsOf(6).map((i) => book.sections[i][1])).not.toContain("Disposiciones transitorias");
  });

  it("puts right the transcriptions' typography, and the 1837 page's broken and doubled text", () => {
    const all = texts.join("\n");
    expect(all).not.toMatch(/["']|C O N S T|\s[.,;:](?!\.)|Art\.\d|\? -|\. -[A-Z]|Art\. 129 D/);
    expect(all).toContain("\nArt. 10. El territorio español comprende");
    expect(all).toContain("se cantará un solemne “Te Deum”, llevando al elector");
    expect(all).toContain("doce? —R. Sí juro. ¿Juráis haberos bien y fielmente");
    const y1837 = bookText(2);
    expect(y1837).toContain("y durante su menor edad, la Reina Viuda su Madre Doña María Cristina de Borbón");
    expect(y1837).toContain("revisar, en uso de su soberanía, la Constitución política promulgada en Cádiz");
    expect(y1837).toContain("ni en presencia del Rey.\nArt. 35. Las sesiones del Senado");
    expect(y1837).toContain("\nArt. 71. La ley determinará la organización y funciones de las Diputaciones provinciales y de los Ayuntamientos.\n");
    expect(y1837.match(/Para el gobierno interior de los pueblos habrá Ayuntamientos/g)).toHaveLength(1);
  });

  it("sets each heading and article label on a line of its own, never at the end of a passage", () => {
    for (const text of texts) {
      const last = text.split("\n").at(-1)!;
      expect(/^(?:CAP[IÍ]TULO|Cap[íi]tulo|Sección|SECCIÓN|PREÁMBULO$)/.test(last) || /^Art(?:ículo|\.) ?(?:\d+|primero)º?\.?$/.test(last), last).toBe(false);
      expect(text).not.toMatch(/^\s|\s$|\n\s|\s\n| {2}/);
    }
    expect(bookText(0)).toContain("\nCAPÍTULO ÚNICO\nArt. 366. En todos los pueblos de la Monarquía se establecerán escuelas");
    expect(bookText(6)).toContain("CAPITULO PRIMERO\nGarantías individuales y políticas.\nArtículo 25.\nNo podrán ser fundamentos de privilegio jurídico");
    expect(bookText(7)).toContain("CAPÍTULO SEGUNDO\nDerechos y libertades\nArtículo 14\nLos españoles son iguales ante la ley");
  });

  it("ends every passage on a sentence or on the title a decree ends on, but for a long formula's commas and 1978's last signature", async () => {
    const { PASSAGE_END } = await loadModule();
    const open = texts.filter((text) => !PASSAGE_END.test(text));
    // The 1812 deputies' powers (art. 100) run one sentence of some 1,500 characters with a single colon, cut twice at a comma.
    expect(open.length).toBeLessThanOrEqual(3);
    expect(open.at(-1)!.endsWith("Antonio Fontán Pérez")).toBe(true);
    for (const text of open.slice(0, -1)) expect(text).toMatch(/,”$/);
  });

  it("keeps passages to a card's length, pairs their quotation marks and repeats none", () => {
    for (const text of texts) {
      expect(text.length).toBeGreaterThanOrEqual(60);
      expect(text.length).toBeLessThanOrEqual(715);
      expect((text.match(/“/g) ?? []).length).toBe((text.match(/”/g) ?? []).length);
      expect((text.match(/«/g) ?? []).length).toBe((text.match(/»/g) ?? []).length);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });
});

/** The cached sources the books are read from: a fetcher that reads the cache only and never downloads. */
const cacheFetch = async (_helpers: object, _url: string, name: string) => readFileSync(new URL(`../../../.cache/web/${name}`, import.meta.url), "utf8");
const cached = await (async () => {
  const { PAGES, BOE_1978 } = await loadModule();
  const names = [...PAGES.flatMap((c) => c.pages.map((page) => `es/ws/parse-${page.revid}.json`)), `es/boe/${BOE_1978.id}-texto.xml`, `es/boe/${BOE_1978.id}-metadatos.xml`];
  return names.every((name) => existsSync(new URL(`../../../.cache/web/${name}`, import.meta.url)));
})();

describe.skipIf(!cached)("constituciones-espanolas against the cached sources", () => {
  const helpers = { wsFetch: cacheFetch, boeFetch: cacheFetch };
  const sectionsOfBook = async (module: Module, i: number) => {
    const raw = await module.default.books[i].load(helpers);
    if (i === 7) return module.sections1978(module.blocks1978(raw));
    const c = module.PAGES[i];
    return c.year === 1931 ? module.sections1931(raw as string[][], c) : module.wikisourceSections((raw as string[][])[0], c);
  };

  it("keeps every line the module reads for each constitution, in order", async () => {
    const module = await loadModule();
    for (let i = 0; i < BOOKS.length; i++) {
      const sections = await sectionsOfBook(module, i);
      expect(sections.map((s) => s.label), BOOKS[i]).toEqual(sectionsOf(i).map((s) => book.sections[s][1]));
      sections.forEach((section, k) => {
        const lines = section.blocks.flatMap((block) => [...block.headings, ...block.lines]);
        expect(letters(sectionText(sectionsOf(i)[k])), `${BOOKS[i]} ${section.label}`).toBe(letters(lines.join("\n")));
      });
    }
  });

  it("would give the 1931 Constitution its Disposiciones transitorias after Título IX, before the closing line", async () => {
    const module = await loadModule();
    expect(module.TRANSITORIAS_1931).toBeNull();
    const c = module.PAGES[6];
    const pages = (await module.default.books[6].load(helpers)) as string[][];
    const lines = ["Primera. Texto de la primera disposición.", "Segunda. Texto de la segunda.", "Un párrafo más de la segunda."];
    const sections = module.sections1931(pages, c, { lines });
    expect(sections.map((s) => s.label)).toEqual([...c.labels, "Disposiciones transitorias"]);
    expect(sections.at(-2)!.blocks.flatMap((b) => b.lines).at(-1)).not.toBe(c.closing);
    expect(sections.at(-1)!.blocks).toEqual([
      { headings: [], lines: [lines[0]] },
      { headings: [], lines: [lines[1], lines[2]] },
      { headings: [], lines: [c.closing] },
    ]);
    expect(() => module.sections1931(pages, c, { lines: lines.slice(0, 1) })).toThrow(/expected 2/);
  });
});
