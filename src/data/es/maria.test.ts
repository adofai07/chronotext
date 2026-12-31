// María, Jorge Isaacs (scripts/works/es/maria.mjs): checks the built book file directly (public/books/maria.json), so it
// runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=maria --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/maria.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Page = { title: string; html: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, string, number][];
  sections: (pages: Page[]) => { label: string; paragraphs: string[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 2205;
/** The novel's first passage and its last, as cut. */
const FIRST =
  "He aquí, caros amigos míos, la historia de la adolescencia de aquél a quien tanto amasteis y que ya no existe. Mucho tiempo os he hecho esperar estas páginas.";
const LAST = "Estremecido, partí a galope por en medio de la pampa solitaria, cuyo vasto horizonte ennegrecía la noche.";
/** The text with its whitespace and quotation marks gone (a cut may add marks; line marks and breaks are layout). */
const bare = (text: string) => text.replace(/[\s\u2063«»“”]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("María (maria)", () => {
  it("is one book, María", () => {
    expect(book.id).toBe("maria");
    expect(book.books).toEqual(["María"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search, and no credit (as the other Wikisource works)", async () => {
    const work = (await load<Module>("../../../scripts/works/es/maria.mjs")).default;
    expect(work).toMatchObject({ id: "maria", title: "María", englishTitle: "María", language: "es", author: "Jorge Isaacs", category: "novels", yearLabel: "1867" });
    expect(work.description).toBe(
      "Desde el regreso de Efraín a la hacienda del valle del Cauca hasta la despedida ante la tumba de María, la novela romántica de la América hispana.",
    );
    expect(work.credit).toBeUndefined();
  });

  it("has the address to Efraín's brothers and the 65 chapters by number, in order", () => {
    const labels = ["A los hermanos de Efraín", ...Array.from({ length: 65 }, (_, i) => String(i + 1))];
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(65);
  });

  it("opens with the address to Efraín's brothers and closes on his flight across the plain, without Vergara's review", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Juicio crítico", "Vergara", "FIN"]) expect(all, left).not.toContain(left);
  });

  it("sets the transcription's hyphens as dashes, but keeps those that join two words", () => {
    expect(all).toContain("—Sí —le respondí—; y me ha prometido no dejar pasar dos días seguidos");
    expect(all).not.toMatch(/(^|\s)-|-(\s|$)|[^\p{L}]-|-[^\p{L}]/u);
    for (const kept of ["Kombu-Manez", "guarda-pelo", "—Co-que-te-ría."]) expect(all, kept).toContain(kept);
  });

  it("keeps the songs' lines, without the bunde's line numbers", () => {
    expect(passageWith("Al tiempo le pido tiempo")).toMatch(/una voz sonora de hombre que cantaba:\nAl tiempo le pido tiempo\nY el tiempo tiempo me da,\nY el mismo tiempo me dice\nQue él me desengañará\.\nSalió del arbolado el cantor/);
    const bunde = passageWith("Se no junde ya la luna;");
    expect(bunde).toContain("Me coge tu noche escura,\nSan Juan, San Juan.");
    expect(bunde).toContain("La lú de su s'ojo mío\nDer má, der má.\nLo relámpago parecen.");
  });

  it("keeps the text clean: no markup, NFC, a card's length; the names the print hides stay hidden", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[_\u2063\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(990);
    }
    expect(all).toContain("la villa de P***, me desmonté");
    expect(all).toContain("los señores de M***");
  });

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "es"), `…${text.slice(-40)}`).toBe(true);
      expect(quotesUnpaired(text, "es"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("keeps every word of the novel, in order", async () => {
    const { PAGES, sections } = await load<Module>("../../../scripts/works/es/maria.mjs");
    const files = PAGES.map(([, , revid]) => new URL(`../../../.cache/web/es/ws/parse-${revid}.json`, import.meta.url));
    if (!files.every((file) => existsSync(file))) return;
    const pages = files.map((file) => {
      const { parse } = JSON.parse(readFileSync(file, "utf8")) as { parse: { title: string; text: string } };
      return { title: parse.title, html: parse.text };
    });
    expect(bare(texts.join(""))).toBe(bare(sections(pages).flatMap((s) => s.paragraphs).join("")));
  });
});
