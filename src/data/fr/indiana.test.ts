// Indiana, George Sand (scripts/works/fr/indiana.mjs): checks the built book file
// directly (public/books/indiana.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=indiana --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "indiana";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number, string, string][];
  MISPRINTS: [string, string, number][];
  PRINTED: [string, string, number][];
  ERRATA: [string, string, string, string][];
  sectionsOf: (pages: { html: string }[]) => { label: string; paragraphs: (Paragraph | symbol)[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 2132;
/** The passages as cut that end inside a sentence: one long sentence cut at a comma. */
const CUT = 1;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI", "XXVII", "XXVIII", "XXIX", "XXX"];
const PARTS = ["Première partie", "Deuxième partie", "Troisième partie", "Quatrième partie"];
const LABELS = ["Notice", "Préface de 1832", "Préface de l’édition de 1842", ...ROMAN.map((n, c) => `${PARTS[Math.floor(c / 8)]}, chapitre ${n}`), "Conclusion"];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "J’ai écrit Indiana durant l’automne de 1831. C’est mon premier roman\u202F;";
const LAST = "souvenez-vous de notre chaumière indienne.\u202F»";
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

describe("Indiana (indiana)", () => {
  it("is one book, Indiana", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Indiana"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({ id: ID, title: "Indiana", englishTitle: "Indiana", language: "fr", author: "George Sand", category: "novels", yearLabel: "1832" });
    expect(work.description).toMatch(/^Mariée à un vieux colonel .*sir Ralph.*\.$/);
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the notice, the two prefaces, the thirty chapters of the four parts and the conclusion, in order", () => {
    // Parts of eight chapters each: chapters I, IX, XVII and XXV open them.
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on Sand's notice and closes on the conclusion, without the print's titles, captions or table", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(passageWith("GEORGE SAND.\nNohant, mai 1852.")).toBeTruthy();
    for (const left of ["INDIANA", "PRÉFACE", "(Page 7.)", "Mais ce sang, Monsieur. (Page", "TABLE", "PREMIÈRE PARTIE"]) expect(all, left).not.toContain(left);
  });

  it("decides the transcription's corrections, and sets back the print's spelling", async () => {
    const { MISPRINTS, PRINTED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(MISPRINTS.map(([print]) => print)).toEqual(["timides", "Iodiana", "Raimon", "XV", "XVI", "seuls"]);
    expect(PRINTED.map(([print]) => print)).toEqual(["compacte", "assidument"]);
    for (const misprint of ["Iodiana", "Raimon"]) expect(all, misprint).not.toContain(misprint);
    expect(passageWith("un brouillard compacte")).toBeTruthy();
    expect(all.split("complétement")).toHaveLength(9);
    expect(all).not.toContain("complètement");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u007F-\u009F'<>]|^\s|\s$| \n|\n |\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Raymon", "Ralph", "Noun", "Delmare", "Bernica", "cœur"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("sets the notes' and letters' lines and the conclusion's dedication on lines of their own", () => {
    expect(passageWith("«\u202FVotre mari est ici.\nRalph.\u202F»")).toBeTruthy();
    expect(passageWith("LETTRE DE MADAME DELMARE\nÀ M. DE RAMIÈRE.")).toContain("\nDe l’Île Bourbon, 3 juin 18..");
    expect(passageWith("À J. NÉRAUD.\nAu mois de janvier dernier")).toBeTruthy();
    expect(texts.filter((text) => text.includes("\n"))).toHaveLength(5);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
    // No passage ends on an abbreviation.
    expect(texts.filter((text) => /\b(?:M|MM|Mme|Mlle|St)\.$/.test(text))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!PAGES.every(([, revid]) => existsSync(cached(revid)))) return context.skip();
    const sections = sectionsOf(PAGES.map(([, revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    expect(sections.map(({ label }) => label)).toEqual(PAGES.map(([, , , label]) => label));
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const source = paragraphs.filter((paragraph): paragraph is Paragraph => typeof paragraph !== "symbol").map(({ text }) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(source.join(" ")));
    }
  });
});
