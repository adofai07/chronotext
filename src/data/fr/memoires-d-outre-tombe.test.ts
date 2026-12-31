// Mémoires d'outre-tombe, Chateaubriand (scripts/works/fr/memoires-d-outre-tombe.mjs): checks the built book file
// directly (public/books/memoires-d-outre-tombe.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=memoires-d-outre-tombe --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a book, with a space between them,
// never across a scene break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "memoires-d-outre-tombe";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number, number][];
  LISTED: string[];
  MISPRINTS: [string, string, number][];
  PRINTED: [string, string, number][];
  ERRATA: [string, string, string, string][];
  sectionsOf: (pages: { html: string }[]) => { label: string; book: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 14732;
const TOMES = ["Tome premier", "Tome deuxième", "Tome troisième", "Tome quatrième", "Tome cinquième", "Tome sixième"];
const BOOKS: [string, number][] = [
  ["Première partie", 9],
  ["Deuxième partie", 5],
  ["Troisième partie", 15],
  ["Quatrième partie", 10],
];
const ROMAN = ["premier", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];
const LABELS = ["Préface testamentaire", "Avant-propos", ...BOOKS.flatMap(([part, books]) => ROMAN.slice(0, books).map((numeral) => `${part}, livre ${numeral}`))];
/** The first section of each tome. */
const FIRST_OF_TOME = ["Préface testamentaire", "Première partie, livre VII", "Deuxième partie, livre V", "Troisième partie, livre V", "Troisième partie, livre XII", "Quatrième partie, livre III"];
/** The rendered pages as the build caches them (the coverage check is skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
const page = (revid: number) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string });
/** A text with its no-break spaces as plain ones, for matching. */
const plain = (text: string) => text.replace(/[\u00A0\u202F]/g, " ");
/** The one passage containing `needle`, no-break spaces read as spaces (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => plain(text).includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
const MODULE = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
const HAVE = MODULE.PAGES.every(([, revid]) => existsSync(cached(revid)));

describe("Mémoires d'outre-tombe (memoires-d-outre-tombe)", () => {
  it("is six books, the print's volumes", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(TOMES);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", () => {
    expect(MODULE.default).toMatchObject({
      id: ID,
      title: "Mémoires d'outre-tombe",
      englishTitle: "Memoirs from Beyond the Grave",
      language: "fr",
      author: "François-René de Chateaubriand",
      category: "memoirs-letters",
      yearLabel: "1849–1850 / 1910",
    });
    expect(MODULE.default.description).toMatch(/^De son enfance à Saint-Malo et à Combourg/);
    expect(MODULE.default.credit).toBeUndefined();
    expect(MODULE.default.caution).toBeUndefined();
    expect(MODULE.default.format).toBeUndefined();
  });

  it("takes the Préface, the Avant-propos and the books, and none of Biré's pages", () => {
    expect(MODULE.PAGES.map(([name]) => name)).toEqual(LABELS.map((label) => label.replace(", livre ", "/Livre ")));
    expect(MODULE.LISTED[0]).toBe("Introduction");
    expect(MODULE.LISTED.at(-1)).toBe("Index alphabétique des noms propres");
    expect(MODULE.LISTED.filter((name) => name.startsWith("Appendice/"))).toHaveLength(6 + 12 + 12 + 6 + 9 + 13 + 7);
  });

  it("has the books of the four parts in order, each volume opening on its first book", () => {
    expect(book.sections.map(([, label]) => label)).toEqual(LABELS);
    const tomes = book.sections.map(([b]) => b);
    for (const [t, first] of FIRST_OF_TOME.entries()) expect(tomes[LABELS.indexOf(first)], first).toBe(t);
    expect(tomes.every((b, i) => i === 0 || b === tomes[i - 1] || b === tomes[i - 1] + 1)).toBe(true);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on the Préface testamentaire's epigraph and closes on the last words of the Mémoires", () => {
    expect(plain(texts[0])).toBe("Sicut nubes… quasi naves… velut umbra.\n(Job).\nParis, 1er décembre 1833.");
    expect(texts.at(-1)!.endsWith("après quoi je descendrai hardiment, le crucifix à la main, dans l’éternité.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the summaries, the title pages, the plates, the closing line and the Supplément", () => {
    for (const left of [
      "Naissance de mes frères et sœurs. — Je viens au monde",
      "ANNÉES DE JEUNESSE",
      "CARRIÈRE POLITIQUE",
      "Garnier frères",
      "Sarazin",
      "Vorxet",
      "MADAME ROLAND",
      "FIN DES MÉMOIRES",
      "SUPPLÉMENT",
      "Voici la vie de ma sœur Julie",
      "Julie-Agathe, fille de messire",
      "GÉNÉALOGIE",
      "Ce livre a été écrit en 1839",
    ]) {
      expect(all, left).not.toContain(left);
    }
    // The epigraph is there over the Préface testamentaire and under the Avant-propos's dates, not over the first part.
    expect(texts.filter((text) => /^Sicut nubes|\nSicut nubes/.test(text))).toHaveLength(2);
    // Chateaubriand's own headings over the documents he copies stay, each opening a line.
    expect(texts.filter((text) => /(?:^|\n)À MADAME RÉCAMIER\.\n/.test(text)).length).toBeGreaterThanOrEqual(15);
    expect(passageWith("JOURNAL DU DUC D’ENGHIEN.")).toMatch(/^JOURNAL DU DUC D’ENGHIEN\.\n/);
  });

  it("puts right the transcription's departures from the print", () => {
    expect(MODULE.ERRATA.length).toBe(24);
    // A paragraph that opens with « inside a letter carries its quotation on (the guillemet de suite).
    expect(plain(passageWith("J’ai les ordres du roi d’inviter Votre Excellence"))).toContain("« Monsieur le vicomte,\n» J’ai les ordres du roi");
    expect(passageWith("les muphtis et les imans, Suleiman, Ibrahim et Muhamed")).toBeTruthy();
    expect(passageWith("luy venoient luy parler sans empeschement")).toBeTruthy();
    expect(passageWith("pour nous délaisser, nous nous sommes baignés")).toBeTruthy();
    expect(passageWith("Washington et Bonaparte sortirent du sein de la démocratie : nés tous deux de la liberté, le premier lui fut fidèle, le second la trahit.")).toBeTruthy();
    expect(passageWith("Cet homme qui frappe peu")).toBeTruthy();
    for (const left of ["Saleiman", "Cette homme", "Leur sort, d’après leur choix", "Le nom de Washington se répandra", "pour nous délasser", "La République de Washington"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("decides every correction the transcription marks", () => {
    const count = (list: [string, string, number][]) => list.reduce((n, [, , times]) => n + times, 0);
    expect(count(MODULE.MISPRINTS) + count(MODULE.PRINTED)).toBe(270);
    expect(MODULE.PRINTED.map(([print]) => print)).toContain("Rosambo");
    expect(passageWith("Mon père me menait quand et lui à la chasse")).toBeTruthy();
    expect(passageWith("le Christophe Colomb de la France")).toBeTruthy();
  });

  it("closes the quotations the print leaves open, as French sets them now", () => {
    expect(plain(passageWith("Fr. de Fénelon."))).toContain("» Fr. de Fénelon. »\nC’était là le vrai nouvel Homère");
    expect(plain(passageWith("Je ne suis qu’un « accident heureux."))).toContain("accident heureux. » »");
    expect(plain(passageWith("venir lui parler. — Savez-vous, me dit-il"))).not.toContain("— « Savez-vous");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // Square brackets only round the dots of words the print leaves out of a document ("l'article […] de la loi").
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\uFEFF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\[(?!…\])|(?<!\[…)\]/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(720, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Combourg", "Lucile", "Bonaparte", "Récamier", "Charles X", "cœur"]) expect(all, kept).toContain(kept);
  });

  it("sets datelines, letters' headings and verse on lines of their own", () => {
    expect(texts.filter((text) => /(?:^|\n)Prague, [^\n]*1833\.\n/.test(text)).length).toBeGreaterThanOrEqual(10);
    expect(texts.filter((text) => /(?:^|\n)Venise, septembre 1833\.\n/.test(text)).length).toBeGreaterThanOrEqual(8);
    expect(passageWith("Allons retrouver dans sa prison Son Altesse Royale")).toMatch(/\nJe la suivis, mais je pleurai\nDe ne pouvoir plus suivre qu’elle\.$/);
  });

  it("ends nearly every passage on a sentence, never on an abbreviation, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr")).length).toBeLessThanOrEqual(Math.floor(AS_CUT * 0.001));
    expect(texts.filter((text) => /(?:^|[\s’])(?:M|MM|Mme|Mlle|Mgr|St|Ste)\.$/u.test(text))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr")).length).toBeLessThanOrEqual(2);
  });

  it.skipIf(!HAVE)("keeps every letter of the text, in order", () => {
    const read = MODULE.sectionsOf(MODULE.PAGES.map(([, revid]) => page(revid)));
    expect(read.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of read.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs.map((paragraph) => (typeof paragraph === "symbol" ? "" : paragraph.text)).join(" ");
      // The guillemets grouping adds where it cuts a quotation are no letters of the text.
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
  });
});
