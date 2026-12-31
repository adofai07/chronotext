// De l'esprit des lois, Montesquieu (scripts/works/fr/de-l-esprit-des-lois.mjs): checks the built book file directly
// (public/books/de-l-esprit-des-lois.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=de-l-esprit-des-lois --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "de-l-esprit-des-lois";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  FRONT: [string, number, string][];
  BOOKS: [number, number[]][];
  MISPRINTS: [string, string, number][];
  PRINTED: [string, string, number][];
  ERRATA: [number, number, string, string][];
  OPENINGS: string[];
  sectionsOf: (pages: { html: string }[]) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 5134;
/** The passages as cut that end inside a sentence: two periods too long for a card, cut at a colon or semicolon. */
const CUT = 2;
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Pour l’intelligence des quatre premiers Livres de cet Ouvrage, il faut observer que ce que j’appelle la vertu dans la République";
const LAST = "Italiam, Italiam…. Je finis le traité des fiefs où la plupart des auteurs l’ont commencé.";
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
/** Roman numerals, to 49. */
const roman = (n: number) => {
  let out = "";
  let rest = n;
  for (const [value, letters] of [[40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]] as [number, string][]) for (; rest >= value; rest -= value) out += letters;
  return out;
};

describe("De l'esprit des lois (de-l-esprit-des-lois)", () => {
  it("is one book, the work", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["De l'esprit des lois"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "De l'esprit des lois",
      englishTitle: "The Spirit of the Laws",
      language: "fr",
      author: "Montesquieu",
      category: "history-documents",
      yearLabel: "1748",
    });
    expect(work.description).toBe(
      "Montesquieu y rapporte les lois de chaque peuple à la nature et au principe de son gouvernement, au climat, au sol, au commerce, à la religion et aux mœurs, distingue les trois pouvoirs dont la séparation garantit la liberté et retrace l'histoire des lois féodales des Francs.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the Avertissement, the Préface and every chapter of the thirty-one books, in order", async () => {
    const { BOOKS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(BOOKS.map(([b]) => b)).toEqual(Array.from({ length: 31 }, (_, i) => i + 1));
    const labels = [
      "Avertissement de l’auteur",
      "Préface",
      ...BOOKS.flatMap(([b, revids]) =>
        revids.map((_, c) => `Livre ${b === 1 ? "premier" : roman(b)}, chapitre ${revids.length === 1 ? "unique" : c === 0 ? "premier" : roman(c + 1)}`),
      ),
    ];
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    expect(book.sections).toHaveLength(607);
    expect(labels).toContain("Livre XI, chapitre VI");
    expect(labels).toContain("Livre XXVII, chapitre unique");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens on the Avertissement and closes on the treatise of fiefs, without the editors' matter or the notes", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Fin de l’Esprit des Lois", "Fin du second Volume", "CHAPITRE", "LIVRE", "d’Alembert", "Lysimaque", "PRÉFACE", "AVERTISSEMENT"]) {
      expect(all, left).not.toContain(left);
    }
    expect(passageWith("Il n’y a point encore de liberté, si la puissance de juger")).toContain("n’est pas séparée de la puissance législative & de l’exécutrice.");
  });

  it("keeps Montesquieu's epigraphs and verses as lines, with the transcription's slips mended", async () => {
    const { ERRATA, OPENINGS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA.map(([, , , printed]) => printed)).toEqual(["on pourroit oublier les lois de l’amitié", "Docuit quæ maximus Atlas.", "In nova fert animus mutatas dicere formas"]);
    expect(passageWith("Docuit quæ maximus Atlas.")).toMatch(/^Docuit quæ maximus Atlas\.\nVirgil\. Æneid\.\nLes matieres qui suivent/);
    expect(passageWith("In nova fert animus")).toMatch(/^In nova fert animus mutatas dicere formas\nCorpora\. \. \. \. \. \. \.\nOvid\. Metam\.\nLes Francs étant sortis/);
    expect(passageWith("O Vénus\u202F! ô mere de l’Amour\u202F!")).toContain("O Vénus\u202F! ô mere de l’Amour\u202F!\nDès le premier jour que ton astre ramene,\nLes zéphirs");
    expect(OPENINGS).toEqual(["LES", "SI", "IL"]);
    expect(all).not.toMatch(/\b(LES|SI|IL) [a-zé]/);
    expect(all).not.toContain("les lots de l’amitié");
  });

  it("takes the corrections of misprints, keeps the print's spelling, and closes its old-style quotations", async () => {
    const { MISPRINTS, PRINTED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(MISPRINTS.map(([print]) => print)).toEqual(["elles", "conquérant", "qu’ils", "différets", "la", "peut", "nequ quàm", "neurent"]);
    expect(PRINTED.map(([print]) => print)).toEqual(["déclara-il", "sénat", "put", "relâchat"]);
    expect(passageWith("voulant se concilier les esprits")).toContain("déclara-il");
    expect(passageWith("des conquérans très-cruels")).toBeTruthy();
    expect(passageWith("Je suis content de moi")).toContain("«\u202FJe suis content de moi, dit Chamides");
    expect(all).toContain("j’espere d’acquérir.\u202F»");
  });

  it("keeps the text clean: no markup, no long s, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u017F\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["connoître", "étoit", "& ", "loi", "sénat", "Romains", "Francs", "fiefs"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends its passages on a sentence, with the guillemets paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
    // No passage ends on an abbreviation the text uses.
    expect(texts.filter((text) => /\b(liv|chap|tom|ch|pag|S|M)\.$/.test(text))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, FRONT, BOOKS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const revids = [...FRONT.map(([, revid]) => revid), ...BOOKS.flatMap(([, list]) => list)];
    if (!revids.every((revid) => existsSync(cached(revid)))) return context.skip();
    const sections = sectionsOf(revids.map((revid) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    expect(sections.map(({ label }) => label)).toEqual(book.sections.map(([, label]) => label));
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map(({ text }) => text).join(" ")));
    }
  });
});
