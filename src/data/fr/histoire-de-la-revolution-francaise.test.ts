// Histoire de la Révolution française, Jules Michelet (scripts/works/fr/histoire-de-la-revolution-francaise.mjs): checks
// the built book file directly (public/books/histoire-de-la-revolution-francaise.json), so it runs before the work is in
// the catalog. Rebuild with
//   node scripts/build-books.mjs --only=histoire-de-la-revolution-francaise --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break before a line set apart); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "histoire-de-la-revolution-francaise";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number, number][];
  ERRATA: [string, string, string, string][];
  MENDED: [string, string, string][];
  ABBREVIATIONS: string[];
  sectionsOf: (pages: { html: string }[]) => { title: string; sections: { label: string; paragraphs: Paragraph[] }[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 19740;
/** The passages as cut that end inside a sentence: a sentence too long for a card, cut after a comma. */
const CUT = 1;
const TOMES = ["Tome premier", "Tome deuxième", "Tome troisième", "Tome quatrième", "Tome cinquième", "Tome sixième", "Tome septième"];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"];
/** The books of the work as the volumes hold them, each [tome, book, first chapter, last chapter]. */
const LIVRES: [number, string, number, number][] = [
  [0, "premier", 1, 7], [0, "II", 1, 9], [1, "III", 1, 12], [1, "IV", 1, 13], [2, "V", 1, 11], [2, "VI", 1, 10], [3, "VII", 1, 8],
  [3, "VIII", 1, 8], [4, "IX", 1, 13], [4, "X", 1, 9], [5, "X", 10, 11], [5, "XI", 1, 6], [5, "XII", 1, 7], [5, "XIII", 1, 9],
  [5, "XIV", 1, 5], [6, "XV", 1, 4], [6, "XVI", 1, 5], [6, "XVII", 1, 7], [6, "XVIII", 1, 6], [6, "XIX", 1, 5], [6, "XX", 1, 4],
  [6, "XXI", 1, 10],
];
/** Each tome's sections in order: its prefaces, its chapters and its conclusion. */
const SECTIONS: string[][] = TOMES.map((_, t) => {
  const chapters = LIVRES.filter(([tome]) => tome === t).flatMap(([, livre, from, to]) =>
    Array.from({ length: to - from + 1 }, (_, c) => `Livre ${livre}, chapitre ${from + c === 1 ? "premier" : ROMAN[from + c - 1]}`),
  );
  const before = [["Introduction", "Préface", "Avant-propos, I", "Avant-propos, II"], ["Introduction"], ["Préface de 1868"], [], [], ["Préface de la Terreur"], []][t];
  return [...before, ...chapters, ...(t === 1 || t === 6 ? ["Conclusion"] : [])];
});
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Cette œuvre laborieuse, qui a rempli huit années de ma vie, n’a pas eu la bonne fortune des improvisations venues en temps paisible.";
const LAST = "Grands cœurs\u202F! qui, de leur sang, nous ont fait la Patrie\u202F!";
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

describe("Histoire de la Révolution française (histoire-de-la-revolution-francaise)", () => {
  it("is seven books, the volumes", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(TOMES);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Histoire de la Révolution française",
      englishTitle: "History of the French Revolution",
      language: "fr",
      author: "Jules Michelet",
      category: "history-documents",
      yearLabel: "1847–1853",
    });
    expect(work.description).toBe(
      "Des élections de 1789 et de la prise de la Bastille aux fédérations, à la Terreur et à la chute de Robespierre au 9 thermidor, Michelet raconte la Révolution comme l'œuvre du peuple de France.",
    );
    // Wikisource asks for no credit, the proofread text and its put-right slips need no caution, and the work is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(TOMES);
  });

  it("has each volume's prefaces, chapters and conclusions, in order", () => {
    expect(book.sections).toEqual(SECTIONS.flatMap((labels, t) => labels.map((label) => [t, label])));
    expect(book.sections).toHaveLength(179);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(book.sections.length - 1);
  });

  it("opens on the Introduction of 1868 and closes on the conclusion, without headings, summaries or furniture", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    // The two lines of Virgil before it are set as the print sets them, as verse.
    expect(texts.at(-1)).toContain("Egregias animas qui sanguine nobis\nHanc Patriam peperere suo.\n");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // Headings, the chapters' summaries, the printer's lines, the half-title and the transcription's stray marks.
    for (const left of [
      "CHAPITRE PREMIER",
      "LIVRE PREMIER",
      "TABLE DES MATIÈRES",
      "IMPRIMERIE",
      "Le peuple entier appelé à élire les électeurs",
      "Procession des États généraux. —",
      "bloc smaller",
      "</noinclude>",
      "DE LA RÉVOLUTION",
      "projet de necker",
      "§ 1.",
      "ǎ",
      ")>",
      "))",
      "{",
      "•",
    ]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("puts right the transcription's slips, and pairs the print's quotation marks", async () => {
    const { ERRATA, MENDED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA.every(([, read, printed, scan]) => read !== printed && /^t\. [1-7]\.djvu\/\d+$/.test(scan))).toBe(true);
    expect(passageWith("Je vous remercie, Benoît.")).toContain("Je vous remercie, Benoît.\u202F»");
    expect(passageWith("Sachons supporter notre sort.")).toContain("«\u202FSachons supporter notre sort.\u202F»");
    expect(passageWith("qui d’abord lui fit adopter")).toContain("Cette sympathie universelle, qui d’abord lui fit adopter");
    expect(passageWith("La fatalité l’avait comme attelé")).not.toMatch(/\bi La fatalité/);
    // The names and words the scans' text layer misreads, as the scans print them.
    for (const misread of ["Gollot", "Garnot", "Ganclaux", "Goustard", "Ghalier", "Gustine", "Gorday", "Ghassagnon", "Gharette", "Tintérieur", "Serait*", "dis-je, \"", "septembre pétait"]) {
      expect(all, misread).not.toContain(misread);
    }
    for (const read of ["Collot d’Herbois", "Carnot", "Canclaux", "Coustard", "Chalier", "Custine", "Charlotte Corday", "Chassagnon", "Charette", "Serait-elle"]) expect(all, read).toContain(read);
    for (const read of ["lui ôtaient toute résistance", "si cruellement agité", "le traître fit tout", "Ah\u202F! f… bêtes\u202F!"]) expect(all, read).toContain(read);
    // Hyphens and spaces set where the print has none, or left out where it has one.
    for (const read of ["de pardon, dit-il. En servant", "comment avez-vous assez", "disait-elle, défiez-vous", "les soixante-treize que sauva", "Conservait-il quelque doute", "Merlin (de Thionville)", "lui fut si dévoué", "déterminée de robespierristes"]) expect(all, read).toContain(read);
    expect(all).not.toMatch(/\p{L}- (?:il|elle)\b|avez -vous|soixante -treize|\p{L} -il\b|Thion ville|si -dévoué|robes pierristes/u);
    expect(MENDED.length).toBeGreaterThan(40);
    // A single » that closes two quotations reads as two.
    expect(passageWith("il faut savoir souffrir quelquefois.")).toContain("souffrir quelquefois.\u202F»\u202F»");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F'"{}<>*[\]/]|^\s|\s$| \n|\n |\s,|_|--/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Mirabeau", "Robespierre", "Danton", "Vergniaud", "cœur", "1°", "Mme de Genlis", "Madame Roland", "Louis XVI"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, never on an abbreviation, with its guillemets paired", async () => {
    const { ABBREVIATIONS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    const abbreviation = new RegExp(`(?:^|[\\s(«\u202F\u00A0])(?:${ABBREVIATIONS.join("|")})\\.$`, "i");
    expect(texts.filter((text) => abbreviation.test(text))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!PAGES.every(([, revid]) => existsSync(cached(revid)))) return context.skip();
    const books = sectionsOf(PAGES.map(([, revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    expect(books.map(({ title }) => title)).toEqual(TOMES);
    let s = 0;
    for (const { sections } of books) {
      for (const { label, paragraphs } of sections) {
        const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
        const source = paragraphs.map((paragraph) => (typeof paragraph === "symbol" ? "" : paragraph.text)).join(" ");
        expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(source));
        s += 1;
      }
    }
  });
});
