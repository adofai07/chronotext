// Historia verdadera de la conquista de la Nueva España, Bernal Díaz del Castillo
// (scripts/works/es/historia-verdadera-de-la-conquista.mjs): checks the built book file directly
// (public/books/historia-verdadera-de-la-conquista.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=historia-verdadera-de-la-conquista --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter; the checks hold either way.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "historia-verdadera-de-la-conquista";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Volume = { title: string; id: number; first: number; last: number };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  VOLUMES: Volume[];
  parseVolume: (text: string, volume: Volume) => { number: number; label: string; paragraphs: string[] }[];
};
const MODULE = `../../../scripts/works/es/${ID}.mjs`;

/** Passages as cut, before any review. */
const AS_CUT = 4816;
/** The text without blanks, the line marks and the quotation marks a cut may add. */
const bare = (text: string) => text.replace(/[«»\s\uE000]+/g, "");
/** The volume a chapter is printed in, and its section label. */
const volumeOf = (n: number) => (n <= 111 ? "Tomo I" : n <= 167 ? "Tomo II" : "Tomo III");
const labelOf = (n: number) => `${volumeOf(n)} · ${n}`;
/** The passages of a chapter. */
const chapter = (n: number) => book.passages.filter(([section]) => book.sections[section][1] === labelOf(n)).map(([, , text]) => text);

describe("Historia verdadera de la conquista de la Nueva España (historia-verdadera-de-la-conquista)", () => {
  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>(MODULE)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Historia verdadera de la conquista de la Nueva España",
      englishTitle: "The True History of the Conquest of New Spain",
      language: "es",
      author: "Bernal Díaz del Castillo",
      category: "history-documents",
      yearLabel: "1632",
    });
    expect(work.description).toBe(
      "Desde su salida de Castilla en 1514 hasta su vejez en Guatemala, la conquista de México contada por uno de los soldados de Cortés.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Historia verdadera de la conquista de la Nueva España"]);
  });

  it("is one book, its 212 chapters cited by the printing's volume and their numbers, which run on across the volumes", () => {
    expect(book.books).toEqual(["Historia verdadera de la conquista de la Nueva España"]);
    expect(book.sections).toHaveLength(212);
    book.sections.forEach(([b, label], i) => {
      expect(label).toBe(labelOf(i + 1));
      expect(b).toBe(0);
    });
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("opens with Bernal Díaz leaving Castile and closes with his 119 battles", () => {
    expect(texts[0].startsWith("En el año de 1514 salí de Castilla en compañía del gobernador Pedro Arias de Ávila")).toBe(true);
    expect(texts.at(-1)!.endsWith("me hallé yo en tantas batallas y rencuentros de guerra como dicen las historias en que se halló el Emperador Enrique IV.")).toBe(true);
    expect(chapter(111).at(-1)!.endsWith("diré cómo Cortés escribió al Narvaez, y lo que sobre ello pasó.")).toBe(true);
    expect(chapter(112)[0]).toMatch(/^\p{Lu}/u);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(all).toContain("me he hallado en ciento y diez y nueve batallas y reencuentros de guerra");
  });

  it("leaves out the 1862 editor's prologue, the title pages, the closing lines, the indexes and the transcriber's note", () => {
    expect(all).not.toMatch(/Cuatro palabras nada más sobre el autor|Rivadeneira|NOTA DE TRANSCRIPCI|Imprenta de Tejado|FIN DEL TOMO|FIN DE LA CONQUISTA|ÍNDICE|CAPÍTULO|EN QUÉ TIEMPO SALÍ DE CASTILLA/);
    expect(all).not.toMatch(/_|=|--/);
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("es"));
      expect(text).not.toMatch(/[\u0000-\u0009\u000B-\u001F\u00AD\u200B\uE000-\uF8FF]/);
      expect(text.normalize("NFC")).toBe(text);
    }
  });

  it("keeps the romances' lines, and the letters as prose", () => {
    expect(all).toContain("han venido otras dos veces á esta tierra:\nCata Francia, Montesinos\nCata Paris la ciudad,\nCata las aguas del Duero,\nDo van á dar á la mar.");
    expect(all).toContain("dijeron un cantar ó romance:\nEn Tacuba está Cortés\nCon su escuadron esforzado,");
    expect(all).toContain("no se dirá por vuestra merced:\nMira Nero, de Tarpeya,\nÁ Roma cómo se ardia.»");
    expect(all).toContain("«Señores y hermanos: Aquí en Cozumel he sabido que estais en poder de un cacique detenidos, y os pido por merced");
  });

  it("ends every passage on a sentence or clause but where a long one is cut at a comma, keeps its quotations paired, and its passages to a card", () => {
    // Bernal Díaz's sentences run on clause after clause, and groupCut cuts those longer than a card at a comma where no
    // ; or : will do: 74 of the 4,816 passages as cut, too many to list, so they are held to the share CUT_LIMITS_ES
    // in src/data/books.test.ts allows the work (1.6%), and each to a comma.
    const cut = texts.filter((text) => !endsComplete(text.trim(), "es"));
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(0.016);
    for (const text of cut) expect(text.trim(), `…${text.slice(-40)}`).toMatch(/,»?$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "es"), text.slice(0, 60)).toBe(false);
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(715);
    }
    const lengths = texts.map((text) => text.length).sort((a, b) => a - b);
    // As cut: a median of 428 characters, 472 after the reviews' merges, within the corpus tests' limit (528,
    // src/data/books.test.ts).
    expect(lengths[Math.floor(lengths.length / 2)]).toBeLessThanOrEqual(528);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("keeps every word of each volume, in order", async () => {
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const { VOLUMES, parseVolume } = await load<Module>(MODULE);
    for (const volume of VOLUMES) {
      const cache = new URL(`../../../.cache/gutenberg/${volume.id}.txt`, import.meta.url);
      // Skipped without the build's cache, e.g. on a fresh clone.
      if (!existsSync(cache)) continue;
      const chapters = parseVolume(stripGutenbergBoilerplate(readFileSync(cache, "utf8")), volume);
      const own = (label: string) => label.startsWith(`${volume.title} · `);
      const passages = book.passages.filter(([section]) => own(book.sections[section][1])).map(([, , text]) => text);
      expect(chapters.map((c) => c.label)).toEqual(book.sections.map(([, label]) => label).filter(own));
      expect(bare(passages.join("")), volume.title).toBe(bare(chapters.flatMap((c) => c.paragraphs).join("")));
    }
  });
});
