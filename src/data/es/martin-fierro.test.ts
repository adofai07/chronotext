// Martín Fierro, José Hernández (scripts/works/es/martin-fierro.mjs): checks the built book file directly
// (public/books/martin-fierro.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=martin-fierro --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a canto, a blank line apart (or a line,
// inside a run of romance); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/martin-fierro.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n\n");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Canto = { label: string; runs: { number: number; text: string }[][] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  BOOKS: Record<string, unknown>[];
  parseCantos: (text: string, book: Record<string, unknown>) => Canto[];
};
type Gutenberg = { gutenbergText: (helpers: { fetchText: (id: number) => Promise<string> }, id: number, sha256: string) => Promise<string> };

/** The two Gutenberg files the module pins, as the build caches them (the coverage check is skipped without them). */
const FILES = [
  { id: 14765, sha256: "5c5e06392f16923b673787c9d2befec093daadf7d0c1e72329543af54d24df26" },
  { id: 15066, sha256: "9f28e02fd61ef9587239302ec25dd01c19bffe0b0145a29b8787fd45f9485f03" },
].map((file) => ({ ...file, url: new URL(`../../../.cache/gutenberg/${file.id}.txt`, import.meta.url) }));
/** Passages as cut, before any review. */
const AS_CUT = 1155;
const BOOKS = ["El gaucho Martín Fierro", "La vuelta de Martín Fierro"];
/** The text with its whitespace and quotation marks gone (a cut may close and reopen a speech). */
const bare = (text: string) => text.replace(/[\s"]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("Martín Fierro (martin-fierro)", () => {
  it("is two books, the ida and the vuelta", () => {
    expect(book.id).toBe("martin-fierro");
    expect(book.books).toEqual(BOOKS);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/es/martin-fierro.mjs")).default;
    expect(work).toMatchObject({
      id: "martin-fierro",
      title: "Martín Fierro",
      englishTitle: "The Gaucho Martín Fierro",
      language: "es",
      author: "José Hernández",
      category: "plays-epics",
      yearLabel: "1872 / 1879",
      joiner: "\n\n",
    });
    expect(work.description).toBe(
      "Desde «Aquí me pongo a cantar» hasta los consejos a sus hijos y el adiós del cantor, El gaucho Martín Fierro y La vuelta de Martín Fierro enteros.",
    );
    // A Gutenberg text asks for no credit.
    expect(work.credit).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(BOOKS);
  });

  it("has the ida's 13 cantos and the vuelta's 33 in order, by number", () => {
    const labels = [...Array.from({ length: 13 }, (_, i) => [0, String(i + 1)]), ...Array.from({ length: 33 }, (_, i) => [1, String(i + 1)])];
    expect(book.sections).toEqual(labels);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens on the singer's first stanza, ends the ida in capitals and the vuelta on its last stanza", () => {
    // The reviews join the first two stanzas, a blank line between them.
    expect(texts[0]).toBe(
      "Aquí me pongo a cantar\nAl compás de la vigüela,\nQue el hombre que lo desvela\nUna pena estraordinaria\nComo la ave solitaria\nCon el cantar se consuela.\n\nPido a los Santos del Cielo\nQue ayuden mi pensamiento;\nLes pido en este momento\nQue voy a cantar mi historia\nMe refresquen la memoria\nY aclaren mi entendimiento.",
    );
    const ida = book.passages.filter(([section]) => book.sections[section][0] === 0).map(([, , text]) => text);
    expect(ida.at(-1)!.endsWith("que he relatao a mi modo\nMALES QUE CONOCEN TODOS,\nPERO QUE NAIDES CONTÓ.")).toBe(true);
    expect(texts[ida.length].startsWith("MARTÍN FIERRO\nAtención pido al silencio\ny silencio a la atención,")).toBe(true);
    expect(texts.at(-1)!.endsWith("no es para mal de ninguno\nsino para bien de todos.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps each stanza's lines and sets stanzas apart, with the vuelta's headings over theirs", () => {
    for (const text of texts) for (const stanza of text.split("\n\n")) expect(stanza.split("\n").length, stanza).toBeGreaterThanOrEqual(4);
    expect(texts.some((text) => text.includes("\n\n"))).toBe(true);
    expect(passageWith("Aunque el gajo se parece")).toMatch(/^EL HIJO MAYOR DE MARTÍN FIERRO\nLA PENITENCIARIA\nAunque el gajo se parece\n/);
    expect(passageWith("Lo que les voy adecir")).toMatch(/^EL HIJO SEGUNDO DE MARTÍN FIERRO\nLo que les voy adecir\n/);
    expect(passageWith("Voy a contarles mi historia")).toMatch(/^PICARDÍA\n—Voy a contarles mi historia\n/);
    expect(passageWith('"Vos no cuidás tu familia')).toMatch(/^A OTRO\n"Vos no cuidás tu familia\n/);
    expect(count(all, /^EL MORENO$/gm)).toBeGreaterThanOrEqual(10);
  });

  it("leaves out the stanza numbers, the cantos' titles and Hernández's prose around the poem", () => {
    expect(all).not.toMatch(/^\d+$/m);
    for (const left of ["Cantor y Gaucho", "Querido amigo", "José Zoilo Miguens", "Cuatro palabras", "JOSÉ HERNÁNDEZ", "Librería del Plata", "FIN", "*"]) expect(all, left).not.toContain(left);
  });

  it("sets the hyphens that stand for dashes as dashes, but not inside a word, and opens cries with ¡", () => {
    expect(all).toContain("—se entiende, de puro vicio—");
    expect(all).toContain("—Yo tallo —decía—y apunto—");
    for (const word of ["va-ca-yendo", "po-r-rudo", "Ioká-ioká"]) expect(all, word).toContain(word);
    expect(all).not.toMatch(/(?<!\p{L})-|-(?!\p{L})/u);
    expect(all).toContain("¡Negra linda!");
  });

  it("opens every stanza with a capital, and puts back the word the transcription drops", () => {
    for (const text of texts) for (const stanza of text.split("\n\n")) expect(stanza, stanza).toMatch(/^[¡¿"(—]*\p{Lu}/u);
    expect(passageWith("y que los tratan de Hermanos")).toContain("amparan a los cristianos,\ny que los tratan de Hermanos\ncuando se van por su gusto.");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[_\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(715);
    }
  });

  it("ends every passage on a sentence but three stanzas the transcription leaves unpunctuated, with speeches paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "es")).map((text) => text.slice(-30))).toEqual([
      " gente\nlo tiene por un bandido",
      "entras hay sangre en las venas",
      "i cuchillo\nel camino pa seguir",
    ]);
    for (const text of texts) {
      expect(count(text, /"/g) % 2, text).toBe(0);
      expect(quotesUnpaired(text, "es"), text).toBe(false);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!FILES.every((file) => existsSync(file.url)))("keeps every stanza of both books, in order", async () => {
    const { gutenbergText } = await load<Gutenberg>("../../../scripts/works/es/_gutenberg.mjs");
    const { BOOKS: config, parseCantos } = await load<Module>("../../../scripts/works/es/martin-fierro.mjs");
    let stanzas = "";
    for (const [i, file] of FILES.entries()) {
      const text = await gutenbergText({ fetchText: async () => readFileSync(file.url, "utf8") }, file.id, file.sha256);
      stanzas += parseCantos(text, config[i]).flatMap((canto) => canto.runs.flat().map((stanza) => stanza.text)).join("");
    }
    expect(bare(all)).toBe(bare(stanzas));
  });
});
