// Cinq semaines en ballon, Jules Verne (scripts/works/fr/cinq-semaines-en-ballon.mjs): checks the built book file directly
// (public/books/cinq-semaines-en-ballon.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=cinq-semaines-en-ballon --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space (or the line break
// before a line set apart), up to 683 characters; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "cinq-semaines-en-ballon";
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
const AS_CUT = 2209;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const roman = (n: number) => ["", "X", "XX", "XXX", "XL"][Math.floor(n / 10)] + ["", ...ROMAN][n % 10];
const LABELS = Array.from({ length: 44 }, (_, i) => `Chapitre ${i === 0 ? "premier" : roman(i + 1)}`);
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Il y avait une grande affluence d’auditeurs, le 14 janvier 1862, à la séance de la Société royale géographique de Londres";
const LAST = "dans cette immense contrée comprise entre les quatorzième et trente-troisième degrés de longitude.";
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

describe("Cinq semaines en ballon (cinq-semaines-en-ballon)", () => {
  it("is one book, Cinq semaines en ballon", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Cinq semaines en ballon"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Cinq semaines en ballon",
      englishTitle: "Five Weeks in a Balloon",
      language: "fr",
      author: "Jules Verne",
      category: "novels",
      yearLabel: "1863",
    });
    expect(work.description).toBe(
      "Le docteur Samuel Fergusson, son ami Dick Kennedy et son domestique Joe traversent l'Afrique d'est en ouest à bord du Victoria, un ballon dont le docteur règle l'altitude sans perdre de gaz.",
    );
    // Wikisource asks for no credit, the validated text needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Cinq semaines en ballon"]);
  });

  it("has the 44 chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens at the Royal Geographical Society and closes on the explorers who follow", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the chapters' summaries, the captions, the contents and the notes", () => {
    for (const gone of ["La fin d’un discours très applaudi", "Présentation du docteur Samuel Fergusson. —", "TABLE DES MATIÈRES", "Vue de Zanzibar", "Portrait de Joe.", "Le palais du sultan africain", "CHAPITRE"]) {
      expect(all, gone).not.toContain(gone);
    }
  });

  it("keeps the docteur's reckoning and the initials on the rock on lines of their own", () => {
    expect(passageWith("Fergusson… 135 livres.")).toContain("calculs\u00A0:\nFergusson… 135 livres.\nKennedy… 153 livres.\n");
    expect(passageWith("Café, eau-de-vie, 386 livres.")).toContain("\nViande, pemmican,\nBiscuits, thé,\nCafé, eau-de-vie, 386 livres.\nEau… 400 livres.\n");
    expect(passageWith("Total… 4000 livres.")).not.toMatch(/[_=]{3}/);
    expect(texts.filter((text) => /\nA\. D\.(?:\n|$)/.test(text))).toHaveLength(1);
  });

  it("follows the print where the transcription departs from it", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    for (const [, read] of ERRATA) expect(plain, read).toContain(read.replace(/[\u00A0\u202F]/g, " "));
    expect(plain).toContain("Dans un mois, dans six mois");
    expect(plain).toContain("— “Wig a more ! Wig a more !” comme disent");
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
