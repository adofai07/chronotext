// Bel-Ami, Guy de Maupassant (scripts/works/fr/bel-ami.mjs): checks the built book file directly
// (public/books/bel-ami.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=bel-ami --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "bel-ami";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number][];
  ERRATA: [string, string, string][];
  COQUILLES: { keepPrint: [string, string, number][] };
  PARAGRAPH: string;
  sectionsOf: (pages: { html: string }[]) => { sections: { label: string; paragraphs: Paragraph[] }[] };
};

/** Passages as cut, before any review. */
const AS_CUT = 2997;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const LABELS = [
  ...ROMAN.slice(0, 8).map((c) => `Première partie, chapitre ${c}`),
  ...ROMAN.map((c) => `Deuxième partie, chapitre ${c}`),
];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Quand la caissière lui eut rendu la monnaie de sa pièce de cent sous, Georges Duroy sortit du restaurant.";
const LAST = "les petits cheveux frisés de ses tempes, toujours défaits au sortir du lit.";
/** The rendered pages as the build caches them (the checks that read them are skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => plain(text).includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** A text with every kind of space as a plain one. */
const plain = (text: string) => text.replace(/[\s\u00A0\u202F]+/g, " ");

describe("Bel-Ami (bel-ami)", () => {
  it("is one book, Bel-Ami", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Bel-Ami"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Bel-Ami",
      englishTitle: "Bel-Ami",
      language: "fr",
      author: "Guy de Maupassant",
      category: "novels",
      yearLabel: "1885",
    });
    expect(work.description).toMatch(/^Ancien sous-officier sans le sou, Georges Duroy/);
    // Wikisource asks for no credit, the validated text, put right where it departs from the scan, needs no caution,
    // and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Bel-Ami"]);
  });

  it("has the two parts' eighteen chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens at the cheap restaurant and closes on the wedding, without the closing FIN or Conard's matter", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FIN", "TABLE DES MATIÈRES", "ne fait pas partie", "VARIANTES", "APPENDICE", "OPINION DE LA PRESSE", "PREMIÈRE PARTIE", "manuscrit de Bel-Ami se compose", "Aux critiques de Bel-Ami"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("follows the print where the transcription departs from it", async () => {
    const { ERRATA, PARAGRAPH } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(274);
    for (const [, , read] of ERRATA) {
      for (const part of read.split(PARAGRAPH).flatMap((p) => p.split("\n"))) expect(plain(all), read).toContain(plain(part));
    }
    // Words, a word order, words the transcription adds and drops, marks.
    expect(passageWith("Il pensa : « J’irai jusqu’à la Madeleine")).toContain("se dit-il, et je reviendrai tout doucement.");
    expect(passageWith("On les connaît toutes depuis dix ans")).toBeTruthy();
    expect(passageWith("lui semblait bien lente à venir")).toBeTruthy();
    expect(passageWith("L’autre lui rendit son salut avec courtoisie")).toBeTruthy();
    expect(passageWith("deux cent cinquante francs par mois et tes voitures payées")).toBeTruthy();
    expect(passageWith("Garçon, deux bocks ? »")).toBeTruthy();
    expect(passageWith("c’est là la grande difficulté : la note juste")).toBeTruthy();
    for (const gone of ["et sans regarder personne", "depuis six ans", "s’apercevant brusquement", "Tu comprends l’affaire ?"]) expect(plain(all), gone).not.toContain(gone);
  });

  it("keeps the print's spelling where the proofreaders changed it, and takes their corrections of its misprints", async () => {
    const { COQUILLES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(COQUILLES.keepPrint).toEqual([["tête à tête", "tête-à-tête", 1]]);
    expect(passageWith("qui suit les repas en tête à tête.")).toBeTruthy();
    expect(passageWith("tournant sur eux-mêmes")).toBeTruthy();
    expect(passageWith("On eût dit que le premier coup de fleuret")).toBeTruthy();
  });

  it("sets the lines the print sets apart on lines of their own: the notary's letterhead, without its rule", () => {
    expect(passageWith("Étude de Me Lamaneur")).toContain("Étude de Me Lamaneur\nNotaire,\n17, rue des Vosges.\nMadame,\nJ’ai l’honneur");
    expect(passageWith("Recevez, etc.")).toContain("Recevez, etc. Lamaneur.");
    expect(passageWith("Et je cherche le mot de cet obscur problème")).toContain("Et je cherche le mot de cet obscur problème\nDans le ciel noir et vide où flotte un astre blême.");
    // Rival's instructions, a quotation the print leaves open, closed at the end of their paragraph.
    expect(passageWith("vous tirerez avant qu’on ait prononcé trois.")).toContain("prononcé trois.\u202F» Et Duroy");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2029\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u007F-\u009F']|^\s|\s$|\s,|_|--|\[|\]|\*|\. \./;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Duroy", "Forestier", "Madeleine", "Mme de Marelle", "Walter", "Laroche-Mathieu", "Norbert de Varenne", "cœur"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, never on an abbreviation, with its guillemets paired", () => {
    // But one: the long period on Algiers as Duroy sets about his first article (Première partie, chapitre III), which has no ; or :
    // to cut at, is cut after a comma.
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr")).map((text) => text.slice(0, 50))).toEqual(["Une ardeur de travail l’ayant soudain ressaisi, il"]);
    expect(texts.filter((text) => /(?:^|[\s(«])(?:M|MM|Mme|Mmes|Mlle|Me|Dr|St)\.?$/u.test(text.trim()))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it.skipIf(!existsSync(cached(7045668)))("keeps every letter of the text, in order", async () => {
    const { sectionsOf, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!PAGES.every(([, revid]) => existsSync(cached(revid)))) return;
    const { sections } = sectionsOf(PAGES.map(([, revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    expect(sections.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const source = paragraphs.map((p) => (typeof p === "symbol" ? "" : p.text)).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(source));
    }
  });

  it.skipIf(!existsSync(cached(7045668)))("ends a passage at each row of dots the print sets between two scenes", async () => {
    // The module marks the passage after a break (`breakBefore`), so that neither review joins it to the one before.
    const { sectionsOf, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!PAGES.every(([, revid]) => existsSync(cached(revid)))) return;
    const { sections } = sectionsOf(PAGES.map(([, revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    let breaks = 0;
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const ends = new Set<number>();
      let at = 0;
      for (const [section, , text] of book.passages) if (section === s) ends.add((at += wordsOf(text).length));
      let scene = 0;
      for (const p of paragraphs) {
        if (typeof p === "symbol") {
          expect(ends.has(scene), `${label}: a passage runs across the row of dots`).toBe(true);
          breaks++;
        } else scene += wordsOf(p.text).length;
      }
    }
    expect(breaks).toBe(2);
    expect(all).not.toMatch(/\. \. \./);
  });
});
