// L'Homme qui rit, Victor Hugo (scripts/works/fr/l-homme-qui-rit.mjs): checks the built book file directly
// (public/books/l-homme-qui-rit.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=l-homme-qui-rit --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space (or the line break
// before a line set apart), up to 683 characters; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/l-homme-qui-rit.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number][];
  ERRATA: [string, string, number][];
  sectionsOf: (pages: { html: string }[]) => [string, { text: string; before: string }[]][];
};

/** Passages as cut, before any review. */
const AS_CUT = 5464;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII"];
const ORDINALS = ["premier", "deuxième", "troisième", "quatrième", "cinquième", "sixième", "septième", "huitième", "neuvième"];
/** The chapters of each book of the two parts, and the sections of the second part's first book's chapters. */
const FIRST_PART = [7, 18, 6];
const SECOND_PART = [12, 12, 9, 8, 5, 5, 5, 8, 2];
const SECTIONS: Record<number, number> = { 1: 4, 2: 4, 3: 3, 5: 4 };
const LABELS = [
  "Préface",
  ...ROMAN.slice(0, 4).map((s) => `Première partie, chapitre préliminaire I, § ${s}`),
  ...ROMAN.slice(0, 6).map((s) => `Première partie, chapitre préliminaire II, § ${s}`),
  ...FIRST_PART.flatMap((n, b) => ROMAN.slice(0, n).map((c) => `Première partie, livre ${ORDINALS[b]}, chapitre ${c}`)),
  ...SECOND_PART.flatMap((n, b) =>
    ROMAN.slice(0, n).flatMap((c, i) => {
      const label = `Deuxième partie, livre ${ORDINALS[b]}, chapitre ${c}`;
      const sections = b === 0 ? SECTIONS[i + 1] : undefined;
      return sections ? ROMAN.slice(0, sections).map((s) => `${label}, § ${s}`) : [label];
    }),
  ),
  ...ROMAN.slice(0, 4).map((c) => `Conclusion, chapitre ${c}`),
];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "De l’Angleterre tout est grand, même ce qui n’est pas bon, même l’oligarchie.";
const LAST = "Quand Ursus revint à lui, il ne vit plus Gwynplaine, et il aperçut près du bord Homo qui hurlait dans l’ombre en regardant la mer.";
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

describe("L'Homme qui rit (l-homme-qui-rit)", () => {
  it("is one book, L'Homme qui rit", () => {
    expect(book.id).toBe("l-homme-qui-rit");
    expect(book.books).toEqual(["L'Homme qui rit"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/fr/l-homme-qui-rit.mjs")).default;
    expect(work).toMatchObject({
      id: "l-homme-qui-rit",
      title: "L'Homme qui rit",
      englishTitle: "The Man Who Laughs",
      language: "fr",
      author: "Victor Hugo",
      category: "novels",
      yearLabel: "1869",
    });
    expect(work.description).toBe(
      "De la nuit de Portland où les comprachicos abandonnent un enfant au visage mutilé jusqu'à la Chambre des lords, Gwynplaine, l'homme qui rit, entre Ursus, Dea l'aveugle et la duchesse Josiane.",
    );
    // Wikisource asks for no credit, the proofread text needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["L'Homme qui rit"]);
  });

  it("has the preface, the preliminary chapters, the two parts and the conclusion, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the preface and closes on Homo at the ship's side", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(passageWith("avril 1869.")).toMatch(/\nHauteville-House, avril 1869\.$/);
  });

  it("leaves out the footnotes and the edition's own matter", () => {
    for (const gone of ["RELIQUAT", "ÉBAUCHES DE PRÉFACE", "LE MANUSCRIT", "NOTES DE L’ÉDITEUR", "Revue de la critique", "Terminé le 23 août 1868"]) {
      expect(all, gone).not.toContain(gone);
    }
  });

  it("keeps the inscriptions' titles, the songs and the lines quoted on lines of their own", () => {
    expect(passageWith("SEULES CHOSES")).toMatch(/\n«\u202FSEULES CHOSES QU’IL IMPORTE DE SAVOIR\.\n»\u202FLe baron pair d’Angleterre porte un tortil à six perles\./);
    expect(passageWith("SATISFACTIONS QUI DOIVENT SUFFIRE")).toMatch(/\nSATISFACTIONS QUI DOIVENT SUFFIRE\nÀ CEUX QUI N’ONT RIEN\.\n«\u202FHenri Auverquerque/);
    expect(passageWith("Ora\u202F! Hora\u202F!")).toMatch(/\nOra\u202F! Hora\u202F!\nDe palabra\nNace razon,\nDa luze el son\./);
    expect(passageWith("Tunc Venus in sylvis")).toMatch(/\nTunc Venus in sylvis jungebat corpora amantum\n/);
  });

  it("spells the long s of the old texts quoted as ss", () => {
    expect(all).not.toContain("ß");
    expect(all).toContain("puissant seigneur");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and no space before a comma.
    const bad = /[\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, as French ends one, but where a long one is cut, with its guillemets paired", () => {
    // Sentences longer than a card are cut at a comma where no ; or : will do, under the corpus's limit of 0.5%.
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(Math.floor(AS_CUT * 0.005));
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("follows the print where the transcription departs from it", async () => {
    const { ERRATA } = await load<Module>("../../../scripts/works/fr/l-homme-qui-rit.mjs");
    for (const [, read] of ERRATA) expect(all.replace(/[\u00A0\u202F]/g, " "), read).toContain(read.replace(/[\u00A0\u202F]/g, " "));
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, PAGES } = await load<Module>("../../../scripts/works/fr/l-homme-qui-rit.mjs");
    if (!PAGES.every(([, revid]) => existsSync(cached(revid)))) return context.skip();
    const sections = sectionsOf(PAGES.map(([, revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, pieces]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(pieces.map(({ text }) => text).join(" ")));
    }
  });
});
