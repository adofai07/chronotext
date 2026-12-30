// Nana, Émile Zola (scripts/works/fr/nana.mjs): checks the built book file directly (public/books/nana.json), so it
// runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=nana --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break before a line of the song and the prose after it); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "nana";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number][];
  MISPRINTS: [string, string, number][];
  PRINTED: [string, string, number][];
  CENTRED: string[];
  sectionsOf: (pages: { html: string }[]) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 3827;
/** The passages as cut that end inside a sentence: none. */
const CUT = 0;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV"];
const LABELS = ROMAN.map((c) => `Chapitre ${c}`);
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "À neuf heures, la salle du théâtre des Variétés était encore vide.";
const LAST = "—\u00A0À Berlin\u202F! à Berlin\u202F! à Berlin\u202F!";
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

describe("Nana (nana)", () => {
  it("is one book, Nana", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Nana"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Nana",
      englishTitle: "Nana",
      language: "fr",
      author: "Émile Zola",
      category: "novels",
      yearLabel: "1880",
    });
    expect(work.description).toBe(
      "Révélée dans la Blonde Vénus au théâtre des Variétés, Nana, la fille de Gervaise, devient la courtisane qui ruine le comte Muffat et ses amants, avant de mourir de la petite vérole à la veille de la guerre de 1870.",
    );
    // Wikisource asks for no credit, the validated text needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Nana"]);
  });

  it("has the fourteen chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens in the empty theatre and closes on the cry from the boulevard, without the table", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FIN.", "TABLE DES MATIÈRES", "ne fait pas partie", "Chapitre I", "Rougon-Macquart"]) expect(all, left).not.toContain(left);
  });

  it("sets the two lines of Nana's song on lines of their own", async () => {
    const { CENTRED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(CENTRED).toEqual(["Lorsque Vénus rôde le soir…", "À minuit, c’est Vénus qui passe…"]);
    expect(passageWith("Et elle entama son grand air")).toMatch(/Et elle entama son grand air\u00A0:\nLorsque Vénus rôde le soir…$/);
    expect(passageWith("elle commença le second couplet")).toMatch(/elle commença le second couplet\u00A0:\nÀ minuit, c’est Vénus qui passe…$/);
    // The song quoted again in the street stays in its sentence.
    expect(passageWith("en fredonnant")).toContain("en fredonnant\u00A0: «\u202FLorsque Vénus rôde le soir…\u202F».");
    expect(texts.filter((text) => text.includes("\n"))).toHaveLength(2);
  });

  it("takes the misprints the transcription corrects, and keeps the print's spelling where a correction would change it", async () => {
    const { MISPRINTS, PRINTED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(MISPRINTS.map(([print]) => print)).toEqual(["bon mal", "prit", "slale"]);
    expect(all).not.toMatch(/slale|bon mal mal an/);
    expect(passageWith("bon an mal an")).toContain("ses maîtresses lui dévoraient, bon an mal an, une ferme");
    expect(passageWith("sans que Fauchery")).toContain("sans que Fauchery prît la peine de le questionner");
    expect(PRINTED).toEqual([["gigotter", "gigoter", 1]]);
    expect(passageWith("pour le regarder gigotter")).toContain("Elle emportait son fils au soleil pour le regarder gigotter\u202F;");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Muffat", "Bordenave", "Blonde Vénus", "Napoléon Ier", "Satin", "cœur"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!PAGES.every(([, revid]) => existsSync(cached(revid)))) return context.skip();
    const sections = sectionsOf(PAGES.map(([, revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    expect(sections.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map(({ text }) => text).join(" ")));
    }
  });
});
