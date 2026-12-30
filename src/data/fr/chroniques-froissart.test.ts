// Chroniques, Jean Froissart, the first book in Luce's edition (scripts/works/fr/chroniques-froissart.mjs): checks the
// built book file directly (public/books/chroniques-froissart.json), so it runs before the work is in the catalog.
// Rebuild with
//   node scripts/build-books.mjs --only=chroniques-froissart --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a paragraph, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "chroniques-froissart";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (texts: string[]) => [string, Paragraph[]][];
  TOMES: { gutenberg: number }[];
  CUT_LIMIT: number;
  START_LIMIT: number;
};

/** The Gutenberg files the module pins, as the build caches them (the coverage check is skipped without them). */
const FILES = [48855, 50356, 72385, 73443, 73632, 73768, 73967, 74209].map((id) => new URL(`../../../.cache/gutenberg/${id}.txt`, import.meta.url));
/** Passages as cut, before any review. */
const AS_CUT = 10389;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Chroniques (chroniques-froissart)", () => {
  it("is one book, the first", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Livre premier"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Chroniques",
      englishTitle: "Chronicles",
      language: "fr",
      author: "Jean Froissart",
      category: "history-documents",
      yearLabel: "c. 1370",
    });
    expect(work.description).toBe(
      "Le premier livre, du règne d'Édouard II aux campagnes de Du Guesclin, avec Crécy, le siège de Calais, Poitiers et la Jacquerie, tel que Froissart l'a appris des chevaliers et des hérauts.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the Prologue and Luce's 788 paragraphs, in order", () => {
    expect(book.sections).toEqual([[0, "Prologue"], ...Array.from({ length: 788 }, (_, i) => [0, `§ ${i + 1}`])]);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(788);
  });

  it("opens on the Prologue and closes on the book's last words, without Luce's apparatus", () => {
    expect(texts[0]).toMatch(/^Afin que les grans merveilles et li biau fait d’armes, qui sont avenu par les grans guerres de France et d’Engleterre/);
    expect(texts.at(-1)!.endsWith("de la quele je parlerai plus plainnement, quant j’en serai enfourmés plus veritablement.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["VARIANTES", "SOMMAIRE", "CHRONIQUES", "LIVRE PREMIER", "FIN DU", "Ms. ", "Mss.", "lacune", "n. d. t.", "Ainsi dans l’original", "§", "Mauvaise leçon"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps Luce's restorations without their marks, and Froissart's own parentheses", () => {
    expect(all).toContain("et demorer en sa ville de S. Salveur le Visconte");
    expect(all).toContain("très grans astronomiens");
    expect(all).toContain("et pluiseur aultre bon hommes d’armes.");
    expect(all).toContain("(car des rentes dou conte il n’aleuoit nulles,");
    expect(all).toContain("(chilz pays là y fu reservés)");
    expect(all).toContain("papes Urbains V\u1D49\u02E2 les volsist dispenser");
    expect(all).toContain("Grigores XI\u1D49\u1DBB");
    expect(passageWith("Encores est li dus ou pays")).toContain("se vous li avés point segnefiiet.\u202F»");
    expect(all).toContain("fille au roy d’Engleterre.");
    expect(all).toContain("Et vous poroit trop grandement couster de vos gens,");
  });

  it("sets the children's song of the Nouviau Fort on its lines, its stanzas apart", () => {
    expect(passageWith("Se disoit la cançons ensi")).toMatch(/^Se disoit la cançons ensi\u00A0:\nGardés vous dou Nouviau Fort,\nVous qui alés ces alues\u202F;\nCar laiens prent son deport\nMessires Jehans d’Evrues\.\n\nIl a gens trop bien d’acort,/);
    expect(count(all, /Gardés vous dou Nouviau Fort,/g)).toBe(4);
  });

  it("keeps the text clean: no markup, NFC, one apostrophe, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      // The curly apostrophe throughout, though the transcriptions of tomes I and II type a straight one.
      expect(text, text).not.toContain("'");
      expect(text, text).not.toMatch(/[_*[\]{}=\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n |\n\n\n|  |\d/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends its passages on a sentence but where a list runs past a card, with French spacing and its marks paired", async () => {
    const { CUT_LIMIT, START_LIMIT } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    for (const text of cut) expect(text).toMatch(/,(?:\u202F»)?$/);
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).length / AS_CUT).toBeLessThan(START_LIMIT);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  // It reads the whole source again, which takes longer than the default timeout under a full run.
  it.skipIf(!FILES.every((file) => existsSync(file)))("keeps every letter of each paragraph, in order", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const sections = sectionsOf(FILES.map((file) => stripGutenbergBoilerplate(readFileSync(file, "utf8"))));
    expect(sections.map(([label]) => label)).toEqual(book.sections.map(([, label]) => label));
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map(({ text }) => text).join(" ")));
    }
    // And against the files themselves: the letters of a stretch of each tome's text, read past its margins, notes and
    // marks, are in the book in the same order.
    const book_ = wordsOf(all);
    for (const [needle, tome] of [
      ["Voirs est que messires Jehans li Biaus, jadis canonnes", 0],
      ["Quant li rois de France eut oy recorder comment", 1],
      ["Ceste feste fu grande et noble, ossi noble", 2],
      ["De le ville de Calais estoit chapitainne uns", 3],
      ["Ensi chevauçoient li Englès, ardant et exillant", 4],
      ["Li intention dou roy Edowart d’Engleterre", 5],
      ["Ce merkedi passèrent li rois James de", 6],
      ["Apriès celle desconfiture de Pont Volain,", 7],
    ] as const) {
      expect(book_, needle).toContain(wordsOf(needle));
      expect(readFileSync(FILES[tome], "utf8").replace(/\s+/g, " "), needle).toContain(needle);
    }
  }, 60_000);
});
