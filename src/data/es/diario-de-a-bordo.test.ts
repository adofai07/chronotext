// Diario de a bordo, Cristóbal Colón in Las Casas' abstract (scripts/works/es/diario-de-a-bordo.mjs): checks the built
// book file directly (public/books/diario-de-a-bordo.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=diario-de-a-bordo --no-catalog
// The boundary and placement reviews may later join neighbouring passages of an entry; the checks hold either way.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/diario-de-a-bordo.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Section = { label: string; paragraphs: string[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  HEADING: RegExp;
  ENTRIES: number;
  parseJournal: (page: { paragraphs: unknown[]; headings: { title: string; index: number }[] }) => Section[];
  joinShort: (sections: Section[]) => Section[];
};
type Wikisource = { renderedText: (html: string) => { paragraphs: unknown[]; headings: { title: string; index: number }[] } };
const MODULE = "../../../scripts/works/es/diario-de-a-bordo.mjs";

/** The revision the module pins, as the build caches it (the coverage check is skipped without it, e.g. on a fresh clone). */
const CACHE = new URL("../../../.cache/web/es/ws/parse-1647123.json", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 954;
/** The text without blanks and the «» a cut may add. */
const bare = (text: string) => text.replace(/[«»\s]+/g, "");

describe("Diario de a bordo (diario-de-a-bordo)", () => {
  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>(MODULE)).default;
    expect(work).toMatchObject({
      id: "diario-de-a-bordo",
      title: "Diario de a bordo",
      englishTitle: "The Journal of Christopher Columbus",
      language: "es",
      author: "Cristóbal Colón",
      category: "memoirs-letters",
      yearLabel: "1492–1493",
    });
    expect(work.description).toBe(
      "Desde el prólogo a los Reyes Católicos hasta la vuelta a Saltés el 15 de marzo de 1493, el diario del primer viaje de Colón en el extracto de Las Casas.",
    );
    // Like the other works from Wikisource, it carries no credit line.
    expect(work.credit).toBeUndefined();
    // The page was typed in, not proofread from a scan, and keeps its slips: the reader says the transcription keeps errors.
    expect(work.caution).toBe("unproofread");
    expect(work.books.map((b) => b.title)).toEqual(["Diario de a bordo"]);
  });

  it("is one book, an entry to a section, as the journal heads them", async () => {
    const { HEADING, ENTRIES } = await load<Module>(MODULE);
    expect(book.books).toEqual(["Diario de a bordo"]);
    const labels = book.sections.map(([, label]) => label);
    // The prologue, then the 191 entries, the shortest (4 August) joined to the one before it.
    expect(ENTRIES).toBe(191);
    expect(labels).toHaveLength(191);
    expect(labels.slice(0, 3)).toEqual(["Prólogo", "Viernes, 3 de agosto – Sábado, 4 de agosto", "Domingo, 5 de agosto"]);
    expect(labels.at(-1)).toBe("Viernes, 15 de marzo");
    expect(labels).toContain("Jueves, 11 de octubre");
    expect(labels).toContain("Martes, 25 de diciembre, día de Navidad");
    expect(labels).toContain("Martes, 1 de enero de 1493");
    for (const label of labels.slice(2)) expect(label).toMatch(HEADING);
    expect(new Set(labels).size).toBe(labels.length);
    // Sections in order, each passage in its own.
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
    // The reviews may join at most 60% of the passages (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("opens with Las Casas' first line and closes with his last", () => {
    expect(texts[0].startsWith("Este es el primer viaje y las derrotas y camino que hizo el Almirante don Cristóbal Colón cuando descubrió las Indias")).toBe(true);
    expect(all).toContain("Porque, cristianísimos y muy altos y muy excelentes y muy poderosos Príncipes, Rey y Reina de las Españas");
    expect(texts.at(-1)!.endsWith("Estas son finales palabras del Almirante D. Cristóbal Colón de su primer viaje a las Indias y al descubrimiento de ellas.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The landfall, word for word.
    expect(all).toContain("Esta tierra vio primero un marinero que se decía Rodrigo de Triana;");
    expect(all).toContain("que se llamaba en lengua de indios Guanahaní.");
  });

  it("leaves out the page's references and the edition's note calls, and sets the dashes and quotations right", () => {
    expect(all).not.toMatch(/Referencias|Biblioteca Virtual|Relaciones y cartas/);
    expect(all).toContain("a diez millas por hora, que son dos leguas y media");
    expect(all).toContain("que lo adobe. Por manera que le parecía");
    expect(all).toContain("sino en... grados");
    expect(all).not.toMatch(/(hora|menudo|gavilano|adobe|en\.\.\.) \d/);
    // The hyphens that stood for dashes are dashes; the one left joins a compound.
    expect(all).toContain("«A Dios —dice— muchas gracias sean dadas");
    expect(all.match(/-/g)).toEqual(["-"]);
    expect(all).toContain("Sur-sudoeste");
    expect(all).toContain("«Así que muy necesario me fue la mar alta");
    expect(all).toContain("para volver a España.» Por un pedazo de día no hubo hierba");
    expect(all).not.toMatch(/ [;.,:]|\p{Ll}\.\p{Lu}/u);
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("es"));
      expect(text).not.toMatch(/["“”\u0000-\u001F\u00AD\u200B]/);
      expect(text.normalize("NFC")).toBe(text);
    }
  });

  it("ends every passage on a sentence or clause but where a long one is cut at a comma, with its quotations paired and a card's length", () => {
    // Las Casas' sentences longer than a card, and the Admiral's he quotes in «», which groupCut cuts at a comma where
    // no ; or : will do: 9 of the 954 passages (CUT_LIMITS_ES in src/data/books.test.ts allows 1%).
    expect(texts.filter((text) => !endsComplete(text.trim(), "es")).map((text) => text.slice(-40))).toEqual([
      "as Altezas en las torres de la Alhambra,",
      "ir en nuestro romance Rey de los Reyes),",
      "rmeja hecha en polvo y después amasada,»",
      "levar el dicho camino de Sur y Sudeste,»",
      "o tiene secta ninguna ni son idólatras,»",
      " en la isla de Xío, en el Archipiélago,»",
      " parece dar a entender ser tierra firme,",
      "e el Cabo Santo hasta el Cabo de Sierpe,",
      "que el Almirante les había hecho y dado,",
    ]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "es"), text.slice(0, 60)).toBe(false);
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(715);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(CACHE))("keeps every word of the journal, in order", async () => {
    const { renderedText } = await load<Wikisource>("../../../scripts/works/es/_wikisource.mjs");
    const { parseJournal, joinShort } = await load<Module>(MODULE);
    const html = JSON.parse(readFileSync(CACHE, "utf8")).parse.text as string;
    const sections = joinShort(parseJournal(renderedText(html)));
    expect(sections.map((s) => s.label)).toEqual(book.sections.map(([, label]) => label));
    expect(bare(texts.join(""))).toBe(bare(sections.flatMap((s) => s.paragraphs).join("")));
  });
});
