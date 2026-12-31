// Unterm Birnbaum, Theodor Fontane (scripts/works/de/unterm-birnbaum.mjs): checks the built book file directly
// (public/books/unterm-birnbaum.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=unterm-birnbaum --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out), never across a scene break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "unterm-birnbaum";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Scene = { text: string }[];
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  LABELS: string[];
  readBirnbaum: (source: { text: string; html: string }) => { label: string; scenes: Scene[] }[];
};
type Boilerplate = { stripGutenbergBoilerplate: (raw: string) => string };

/** The Gutenberg files the module pins, as the build caches them (the checks against the source are skipped without them). */
const TEXT = new URL("../../../.cache/gutenberg/26686.txt", import.meta.url);
const HTML = new URL("../../../.cache/web/de/gutenberg/pg26686-images.html", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 836;
/** The asterisks that part the scenes inside the chapters. */
const SCENE_BREAKS = 25;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
const count = (text: string, mark: string) => text.split(mark).length - 1;

describe("Unterm Birnbaum (unterm-birnbaum)", () => {
  it("is one book, the novella", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Unterm Birnbaum"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Unterm Birnbaum",
      englishTitle: "Under the Pear Tree",
      language: "de",
      author: "Theodor Fontane",
      category: "novels",
      yearLabel: "1885",
    });
    expect(work.description).toBe(
      "Der verschuldete Kaufmann und Gastwirt Abel Hradscheck im Oderbruchdorf Tschechin ermordet mit Hilfe seiner Frau den polnischen Handlungsreisenden Szulski, lenkt den Verdacht mit dem alten Gerippe eines Franzosen unter seinem Birnbaum geschickt von sich ab und wird am Ende tot im Keller gefunden, wo er die Leiche ausgraben wollte.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the twenty chapters, as the print numbers them", async () => {
    const { LABELS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(LABELS).toEqual(ROMAN);
    expect(book.sections).toEqual(ROMAN.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on Hradscheck's shop and closes on the church book's proverb, without the book's matter", () => {
    expect(texts[0]).toBe(
      "Vor dem in dem großen und reichen Oderbruchdorfe Tschechin um Michaeli 20 eröffneten Gasthaus und Materialwaarengeschäft von Abel Hradscheck (so stand auf einem über der Thür angebrachten Schilde) wurden Säcke, vom Hausflur her, auf einen mit zwei magern Schimmeln bespannten Bauerwagen geladen.",
    );
    // The church book's entry, which the reviews join where a cut closed and reopened it: the marks the cut added go.
    expect(texts.at(-1)!.endsWith("sein Verbrechen für immer aus der Welt geschafft zu sehn. Und bezeugte dadurch aufs Neue die Spruchweisheit: ›Es ist nichts so fein gesponnen, ’s kommt doch alles an die Sonnen.‹«")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Übersetzungsrecht", "Hofbuchdruckerei", "Grote’sche Sammlung", "Prachtwerke", "Julius Wolff", "Transkription", "Unterm Birnbaum"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("gives the decorated initials their marks and letters, and keeps the print's spelling", () => {
    expect(passageWith("He möt et joa weeten,« hatte")).toMatch(/^»He möt et joa weeten,« hatte die Jeschke gesagt/);
    expect(passageWith("De Franzos is rutscht,« hatte")).toMatch(/^»De Franzos is rutscht,« hatte die Jeschke gesagt/);
    expect(passageWith("Ängstigungen und Ärgernisse")).toMatch(/^Ängstigungen und Ärgernisse/);
    expect(all).not.toContain("Aengstigungen");
    for (const kept of ["Thür", "Materialwaarengeschäft", "theilte", "Hradscheck’s", "Werft- und Weidengestrüpp", "Geelhaar", "Gra-ab", "Begräbnißakte"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("sets the rhymes and songs as verse and the Krakau letter's lines apart, quoting the letter whole", () => {
    expect(passageWith("Woytasch hat den Schulzen-Stock,")).toContain("Der erste Vers aber lautete:\nWoytasch hat den Schulzen-Stock,\nKunicke ’nen langen Rock,");
    expect(passageWith("Krakau, den 9. November 1831.")).toMatch(/lautete:\n»Krakau, den 9\. November 1831\.\nHerrn Abel Hradscheck in Tschechin\. Oderbruch\.«$/);
    expect(passageWith("Ew. Wohlgeboren bringen wir")).toMatch(/^»Ew\. Wohlgeboren bringen wir[^]*«$/);
    expect(passageWith("Olszewski-Goldschmidt & Sohn.«")).toMatch(/Genehmigen Sie die Versicherung unserer Ergebenheit\.\nOlszewski-Goldschmidt & Sohn\.«\nHradscheck, als er diesen Brief empfangen hatte/);
  });

  it("ends no passage on the officialese pp. before a name", () => {
    expect(passageWith("daß er den pp. Haitzinger, der übrigens Blümchen heiße")).toContain("daß er den pp. Haitzinger");
    expect(texts.filter((text) => /(?<!u)pp\.[«‹]*$/.test(text))).toEqual([]);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=#<>"'ſ¬\uFFFC\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060„“『』「」‚‘]|--|^\s|\s$|  | \n|\n |–/u);
      expect(text, text).not.toMatch(/(?<![\p{L}\p{M}])J[^aeiouäöüy\P{L}]/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(count(text, "›"), text).toBe(count(text, "‹"));
    }
  });

  it.skipIf(!existsSync(TEXT) || !existsSync(HTML))("keeps every letter of the novella, in order, and no passage runs across a scene break", async () => {
    const { stripGutenbergBoilerplate } = await load<Boilerplate>("../../../scripts/lib/gutenberg.mjs");
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const text = stripGutenbergBoilerplate(readFileSync(TEXT, "utf8"));
    const html = readFileSync(HTML, "utf8");
    // The plain-text file itself: from the first chapter's first words to the publisher's list, less the chapters'
    // numbers.
    const plain = text.replace(/\r\n?/g, "\n");
    const start = plain.indexOf("Vor dem in dem großen");
    const body = plain.slice(start, plain.indexOf("Grote'sche Sammlung", start)).replace(/^ *[IVX]+\.$/gm, "");
    expect(letters(all)).toBe(letters(body));
    // Each row of asterisks falls between two passages of its chapter.
    const chapters = module.readBirnbaum({ text, html });
    let breaks = 0;
    chapters.forEach((chapter, s) => {
      const ends = new Set<number>();
      let at = 0;
      for (const [section, , passage] of book.passages) if (section === s) ends.add((at += letters(passage).length));
      let offset = 0;
      for (const scene of chapter.scenes.slice(0, -1)) {
        offset += letters(scene.map((block) => block.text).join("")).length;
        expect(ends.has(offset), `${chapter.label}: a passage runs across a scene break`).toBe(true);
        breaks++;
      }
    });
    expect(breaks).toBe(SCENE_BREAKS);
  });
});
