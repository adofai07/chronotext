// Le Capitaine Fracasse, Théophile Gautier (scripts/works/fr/le-capitaine-fracasse.mjs): checks the built book file
// directly (public/books/le-capitaine-fracasse.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=le-capitaine-fracasse --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-capitaine-fracasse";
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
const AS_CUT = 4266;
/** The passages as cut that end inside a sentence: two long sentences cut at a comma, where no ; or : will do. */
const CUT = 2;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII"];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Voici un roman dont l’annonce figurait, il y a une trentaine d’années déjà, —\u00A0le temps marche si vite\u202F! —\u00A0sur la couverture des livres de Renduel";
const LAST = "Il n’avait plus rien à faire puisque vous m’apportez le bonheur.\u202F»";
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

describe("Le Capitaine Fracasse (le-capitaine-fracasse)", () => {
  it("is one book, Le Capitaine Fracasse", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Capitaine Fracasse"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Capitaine Fracasse",
      englishTitle: "Captain Fracasse",
      language: "fr",
      author: "Théophile Gautier",
      category: "novels",
      yearLabel: "1863",
    });
    expect(work.description).toMatch(/^Sous Louis XIII, le baron de Sigognac .*\.$/);
    // Wikisource asks for no credit, the text measured against its scans needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the foreword and the twenty-two chapters, in order", async () => {
    const { PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const labels = PAGES.map(([, , , label]) => label);
    expect(labels[0]).toBe("Avant-propos");
    expect(labels.slice(1).map((label) => label.split(".")[0])).toEqual(ROMAN.map((n) => `Chapitre ${n}`));
    expect(labels[1]).toBe("Chapitre I. Le château de la Misère");
    expect(labels.at(-1)).toBe("Chapitre XXII. Le château du Bonheur");
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens on Gautier's foreword and closes on the treasure, without the print's titles or the table", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(passageWith("N’allons pas faire une préface")).toContain("explication.\nTh. G.\nOctobre 1863.");
    for (const left of ["TABLE DES", "ÉPILOGUE", "Épilogue.", "CAPITAINE FRACASSE", "AVANT-PROPOS", "FIN."]) expect(all, left).not.toContain(left);
  });

  it("decides the transcription's corrections, and puts right its departures from the print", async () => {
    const { MISPRINTS, PRINTED, ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(MISPRINTS).toHaveLength(17);
    expect(PRINTED.map(([print]) => print)).toEqual(["Edgard Poë", "squammes", "callemande", "Silvie", "raccolait", "petillants", "pepin", "d’une duché"]);
    for (const misprint of ["conrenable", "molleusement", "parasiies", "ronronant"]) expect(all, misprint).not.toContain(misprint);
    expect(passageWith("comme dit Edgard Poë")).toContain("navrant poëme du Corbeau");
    expect(ERRATA).toHaveLength(276);
    // Read on the scans: the print's words, numbers, marks and spellings.
    for (const printed of ["rustiques figulines de Bernard Palissy", "jeta les guides au domestique", "puisque nous sommes sur le talent de nos comédiens", "il eût suffi de deux pepins de pomme", "froids éclairs d’acier annonçant", "« Humph\u202F! fit Hérode", "dire « oui\u202F;\u202F» puis, au long", "Comite de galère", "gravure d’Albert Durer"]) {
      expect(all, printed).toContain(printed.replace("« ", "«\u202F"));
    }
    for (const read of ["rustiques figurines", "jeta les brides", "sommes fixés sur", "deux pépins", "d’Albert Dürer"]) expect(all, read).not.toContain(read);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u007F-\u009F'<>]|^\s|\s$| \n|\n |\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Sigognac", "Isabelle", "Chiquita", "Vallombreuse", "cœur", "Louis XIII", "poëte"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("sets the verse, the letters' lines and the foreword's signature on lines of their own", () => {
    const song = passageWith("Vive le pur sang de la vigne");
    expect(song).toContain("Vive ce rubis en liqueur\u202F!\n\nNous autres prêtres de la treille,");
    expect(passageWith("Cuando esta vivora pica,\nNo hay remedio en la botica.")).toContain("en espagnol\u00A0:\nCuando");
    expect(passageWith("«\u202FChère Isabelle,\n» Je vous envoie ces fleurs".replace("» ", "»\u202F"))).toBeTruthy();
    expect(texts.filter((text) => text.includes("\n"))).toHaveLength(13);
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
