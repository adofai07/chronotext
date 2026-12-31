// Mademoiselle de Maupin, Théophile Gautier (scripts/works/fr/mademoiselle-de-maupin.mjs): checks the built book file
// directly (public/books/mademoiselle-de-maupin.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=mademoiselle-de-maupin --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "mademoiselle-de-maupin";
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
const AS_CUT = 2768;
/** The passages as cut that end inside a sentence: long sentences cut at a comma or a semicolon. */
const CUT = 7;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII"];
const LABELS = ["Préface", ...ROMAN.map((n) => `Chapitre ${n}`)];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Une des choses les plus burlesques de la glorieuse époque où nous avons le bonheur de vivre";
const LAST = "et dites-vous quelquefois mon nom dans un baiser.\u202F»";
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

describe("Mademoiselle de Maupin (mademoiselle-de-maupin)", () => {
  it("is one book, Mademoiselle de Maupin", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Mademoiselle de Maupin"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Mademoiselle de Maupin",
      englishTitle: "Mademoiselle de Maupin",
      language: "fr",
      author: "Théophile Gautier",
      category: "novels",
      yearLabel: "1835–1836",
    });
    expect(work.description).toMatch(/^Las des femmes .*Madeleine de Maupin.*\.$/);
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the preface and the seventeen chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the preface and closes on Madeleine's letter, without the print's title or FIN", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(passageWith("Tu te plains, mon cher ami, de la rareté de mes lettres.")).toBeTruthy();
    for (const left of ["DE MAUPIN", "PRÉFACE", "FIN.", "TABLE"]) expect(all, left).not.toContain(left);
  });

  it("decides the transcription's corrections, and puts right its departures from the print", async () => {
    const { MISPRINTS, PRINTED, ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(MISPRINTS).toHaveLength(17);
    expect(PRINTED.map(([print]) => print)).toEqual(["à priori", ";", ",", "aime"]);
    for (const misprint of ["m’aprçus", "ia donné", "gran de", "m’embraser"]) expect(all, misprint).not.toContain(misprint);
    expect(passageWith("admise à priori")).toBeTruthy();
    expect(ERRATA).toHaveLength(7);
    for (const printed of ["Je ne sais —\u202F; mais vous m’en dites.", "meilleure contenance. —\u00A0Il savait", "entrebâillé. —\u00A0Je passai", "se tourmenter ainsi. —\u00A0Il avait quelquefois"]) {
      expect(all, printed).toContain(printed);
    }
    // The print's spelling stays where the witnesses read today's.
    for (const kept of ["un divin poëte", "incomplétement", "in-8º par jour"]) expect(all, kept).toContain(kept);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses. The print's asterisks stand for names
    // it leaves out ("le petit D***").
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u007F-\u009F'<>]|^\s|\s$| \n|\n |\s,|_|--|\[|\]|(?<!\*)\*(?!\*)/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["d’Albert", "Rosette", "Théodore", "Rosalinde", "cœur", "Silvio"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("sets the dialogues' speakers, the preface's quoted lines and its date on lines of their own", () => {
    expect(passageWith("ROSETTE, voyant que je ne dors plus.\nÔ le vilain dormeur\u202F!")).toBeTruthy();
    expect(passageWith("MOI, bâillant.\nHaaa\u202F!")).toBeTruthy();
    expect(passageWith("Ici l’on rasera gratis DEMAIN.")).toMatch(/\nIci l’on rasera gratis DEMAIN\.$/);
    expect(passageWith("Mai 1834.")).toMatch(/\nMai 1834\.$/);
    // No passage ends on a speaker's name.
    expect(texts.filter((text) => /(?:^|\n)(?:ROSETTE|MOI|THÉODORE)\b[^\n]*$/.test(text))).toEqual([]);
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
