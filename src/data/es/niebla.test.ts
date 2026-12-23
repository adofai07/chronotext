// Niebla, Miguel de Unamuno (scripts/works/es/niebla.mjs): checks the built book file directly (public/books/niebla.json),
// so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=niebla --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/niebla.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Section = { label: string; paragraphs: (string | symbol)[] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; sections: (text: string) => Section[] };
type Gutenberg = { gutenbergText: (helpers: { fetchText: (id: number) => Promise<string> }, id: number, sha256: string) => Promise<string> };

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/49836.txt", import.meta.url);
const SHA256 = "b566d1ba8905f09e323b6e3e008372726d036aee0bb5d21aee2bba02b5ec4b4f";
/** Passages as cut, before any review. */
const AS_CUT = 1446;
/** The novel's first passage and its last, as cut. */
const FIRST =
  "Se empeña don Miguel de Unamuno en que ponga yo un prólogo a este su libro en que se relata la tan lamentable historia de mi buen amigo Augusto Pérez y su misteriosa muerte, y yo no puedo menos sino escribirlo, porque los deseos del señor Unamuno son para mí mandatos, en la más genuina acepción de este vocablo.";
const LAST = "Y dijo: —¡Y luego dirán que no matan las penas!";
/** The text with its whitespace and quotation marks gone (a cut may add marks; line marks and breaks are layout). */
const bare = (text: string) => text.replace(/[\s\u2063«»“”]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("Niebla (niebla)", () => {
  it("is one book, Niebla", () => {
    expect(book.id).toBe("niebla");
    expect(book.books).toEqual(["Niebla"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/es/niebla.mjs")).default;
    expect(work).toMatchObject({
      id: "niebla",
      title: "Niebla",
      englishTitle: "Mist",
      language: "es",
      author: "Miguel de Unamuno",
      category: "novels",
      yearLabel: "1914",
    });
    expect(work.description).toBe(
      "Desde el prólogo de Víctor Goti hasta la oración fúnebre del perro Orfeo, la nivola de Augusto Pérez, el personaje que se rebela contra su autor.",
    );
    // A Gutenberg text asks for no credit.
    expect(work.credit).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Niebla"]);
  });

  it("has the prologues, the 33 chapters by number and the closing oration, in order", () => {
    const labels = ["Prólogo", "Post-prólogo", ...Array.from({ length: 33 }, (_, i) => String(i + 1)), "Oración fúnebre por modo de epílogo"];
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens with Víctor Goti's prologue and closes on Domingo's last words over the dog", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the transcribers' note and index, the half-title and Unamuno's one footnote", () => {
    for (const left of ["NOTA DE TRANSCRIPCIÓN", "ÍNDICE", "RENACIMIENTO", "Historia que he contado en mi novela", "[1]", "NIEBLA"]) expect(all, left).not.toContain(left);
    expect(passageWith("Don Avito Carrascal le contó la lamentable historia de su hijo")).toContain("la lamentable historia de su hijo. Y concluyó diciendo:");
  });

  it("keeps the verse's lines and sets the letters and signatures apart, in upper and lower case", () => {
    expect(passageWith("ch’io eterno mi credea")).toContain("su engaño extremo,\nch’io eterno mi credea\nde creerse eterno.");
    expect(passageWith("De la cuna nos viene")).toContain("estos dos endecasílabos:\nDe la cuna nos viene la tristeza\ny también de la cuna la alegría...");
    expect(passageWith("Mi alma vagaba lejos")).toContain("Mi alma vagaba lejos de mi cuerpo\nen las brumas perdida de la idea,\n");
    expect(passageWith("y del profundo en la voraz tiniebla!")).toContain("perderíame en brumas celestiales\ny del profundo en la voraz tiniebla!");
    expect(passageWith("Se salió usted con la suya.")).toContain("«Salamanca.\nUnamuno.\nSe salió usted con la suya. He muerto.\nAugusto Pérez.»");
    expect(passageWith("Víctor Goti.")).toMatch(/Y con esto acabo\.\nVíctor Goti\.$/);
    expect(passageWith("M. de U.")).toMatch(/a quien agradezco su trabajo\.\nM\. de U\.$/);
    expect(all).not.toMatch(/VÍCTOR GOTI|AUGUSTO PÉREZ/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[_\u2063\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(990);
    }
    // Unamuno's j for g and his fué, as the transcription keeps them.
    for (const kept of ["acojida", "recojido", "fué"]) expect(all, kept).toContain(kept);
  });

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "es"), `…${text.slice(-40)}`).toBe(true);
      expect(quotesUnpaired(text, "es"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(FILE))("keeps every word of the novel, in order", async () => {
    const { gutenbergText } = await load<Gutenberg>("../../../scripts/works/es/_gutenberg.mjs");
    const { sections } = await load<Module>("../../../scripts/works/es/niebla.mjs");
    const text = await gutenbergText({ fetchText: async () => readFileSync(FILE, "utf8") }, 49836, SHA256);
    const source = sections(text).flatMap((s) => s.paragraphs.filter((p): p is string => typeof p === "string"));
    expect(bare(texts.join(""))).toBe(bare(source.join("")));
  });
});
