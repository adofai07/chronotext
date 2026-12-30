// Voyage au centre de la Terre, Jules Verne (scripts/works/fr/voyage-au-centre-de-la-terre.mjs): checks the built book
// file directly (public/books/voyage-au-centre-de-la-terre.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=voyage-au-centre-de-la-terre --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space (or the line break
// before a line set apart), up to 683 characters; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "voyage-au-centre-de-la-terre";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
/** The text with French spacing's no-break spaces read as spaces, as an erratum is written. */
const plain = all.replace(/[\u00A0\u202F]/g, " ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Section = { label: string; paragraphs: ({ text: string } | symbol)[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number][];
  ERRATA: [string, string, number][];
  sectionsOf: (pages: { html: string }[]) => Section[];
};

/** Passages as cut, before any review. */
const AS_CUT = 1933;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const roman = (n: number) => ["", "X", "XX", "XXX", "XL"][Math.floor(n / 10)] + ["", ...ROMAN][n % 10];
const LABELS = Array.from({ length: 45 }, (_, i) => `Chapitre ${roman(i + 1)}`);
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Le 24 mai 1863, un dimanche, mon oncle, le professeur Lidenbrock, revint précipitamment vers sa petite maison";
const LAST = "membre correspondant de toutes les sociétés scientifiques, géographiques et minéralogiques des cinq parties du monde.";
/** The rendered pages as the build caches them (the coverage check is skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Voyage au centre de la Terre (voyage-au-centre-de-la-terre)", () => {
  it("is one book, Voyage au centre de la Terre", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Voyage au centre de la Terre"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Voyage au centre de la Terre",
      englishTitle: "Journey to the Center of the Earth",
      language: "fr",
      author: "Jules Verne",
      category: "novels",
      yearLabel: "1864",
    });
    expect(work.description).toBe(
      "Sur la foi d'un cryptogramme runique, le professeur Lidenbrock, son neveu Axel et le guide Hans descendent par le cratère du Sneffels jusqu'à une mer souterraine peuplée de monstres d'un autre âge.",
    );
    // Wikisource asks for no credit, the validated text needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Voyage au centre de la Terre"]);
  });

  it("has the 45 chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens in the Königstrasse and closes on the professor's fame", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the title, the closing line, the captions, the contents and the notes", () => {
    for (const gone of ["VOYAGE\nAU CENTRE", "FIN", "TABLE DES MATIÈRES", "Le clocher de Frelsers-Kirk", "Vue de Reykjawik", "Descente verticale", "(Page", "ne fait pas partie de l’ouvrage"]) {
      expect(all, gone).not.toContain(gone);
    }
  });

  it("keeps the cryptogram, the documents and the readings on lines of their own", () => {
    expect(passageWith("m.rnlls")).toContain("suivants\u00A0:\nm.rnlls esreuel seecJde\nsgtssmf unteief niedrke\n");
    expect(passageWith("J m n e G e")).toContain("\nJ m n e G e\ne e , t r n\nt’ b m i a\u202F!\na i a t ü\ni e p e b\n");
    expect(passageWith("In Sneffels")).toMatch(/\nIn Sneffels Yoculis craterem kem delibat\numbra Scartaris Julii intra calendas descende,\n/);
    expect(passageWith("Lundi 1er juillet.")).toMatch(/\nLundi 1er juillet\.\nChronomètre\u00A0: 8 h\. 17 m\. du matin\.\n/);
    expect(passageWith("1º Un thermomètre")).toMatch(/\n1º Un thermomètre centigrade/);
    expect(passageWith("Immanis pecoris")).toMatch(/^Immanis pecoris custos, immanior ipse\u202F!\nOui\u202F!/);
    // The rows of dots between the words exchanged through the rock are lines of their own.
    expect(texts.reduce((n, text) => n + (text.match(/(?:^|\n)(?:\. ){24}\.(?=\n|$)/g) ?? []).length, 0)).toBe(37);
  });

  it("follows the print where the transcription departs from it", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    for (const [, read] of ERRATA) expect(plain, read).toContain(read.replace(/[\u00A0\u202F]/g, " "));
    expect(plain).toContain("Je le répéterai dès qu’il me parviendra, et vous observerez");
    expect(plain).not.toContain("avec toute la patience");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F'\u2000-\u200A]|^\s|\s$| \n|\n |_|--|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, as French ends one, but where a long one is cut, with its guillemets paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(Math.floor(AS_CUT * 0.005));
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!PAGES.every(([, revid]) => existsSync(cached(revid)))) return context.skip();
    const sections = sectionsOf(PAGES.map(([, revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    expect(sections.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const source = paragraphs.flatMap((p) => (typeof p === "symbol" ? [] : [p.text])).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(source));
    }
  }, 60_000);
});
