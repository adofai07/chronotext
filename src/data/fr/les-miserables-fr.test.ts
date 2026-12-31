// Les Misérables, Victor Hugo (scripts/works/fr/les-miserables-fr.mjs): checks the built book file directly
// (public/books/les-miserables-fr.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=les-miserables-fr --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space (or the line break
// before a line set apart), up to 683 characters; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/les-miserables-fr.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string, string, string][];
  START_LIMIT: number;
  pageList: () => [number, string][];
  sectionsOf: (pages: { html: string }[]) => { label: string; paragraphs: { text: string; kind: string }[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 13449;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV"];
const ORDINALS = ["premier", "deuxième", "troisième", "quatrième", "cinquième", "sixième", "septième", "huitième", "neuvième", "dixième", "onzième", "douzième", "treizième", "quatorzième", "quinzième"];
const PARTS = ["Première partie", "Deuxième partie", "Troisième partie", "Quatrième partie", "Cinquième partie"];
/** The chapters of each book of the five parts (0: a book with no chapters, cited alone). */
const CHAPTERS = [
  [14, 13, 9, 3, 13, 2, 11, 5],
  [19, 3, 11, 5, 10, 11, 8, 9],
  [13, 8, 8, 6, 6, 9, 4, 22],
  [6, 4, 8, 2, 6, 3, 4, 7, 3, 5, 6, 8, 3, 7, 4],
  [24, 6, 12, 0, 8, 4, 2, 4, 6],
];
const LABELS = [
  "Préface",
  ...CHAPTERS.flatMap((books, p) =>
    books.flatMap((n, b) => {
      const label = `${PARTS[p]}, livre ${ORDINALS[b]}`;
      return n ? ROMAN.slice(0, n).map((c) => `${label}, chapitre ${c}`) : [label];
    }),
  ),
];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Tant qu’il existera, par le fait des lois et des mœurs, une damnation sociale";
const LAST = "La chose simplement d’elle-même arriva,\nComme la nuit se fait lorsque le jour s’en va.";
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
/** A text with its no-break spaces as spaces, and without guillemets (which a quotation carried on turns over). */
const plain = (text: string) => text.replace(/[«»][\u00A0\u202F]?/g, "").replace(/[\u00A0\u202F]/g, " ");

describe("Les Misérables (les-miserables-fr)", () => {
  it("is one book, Les Misérables", () => {
    expect(book.id).toBe("les-miserables-fr");
    expect(book.books).toEqual(["Les Misérables"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/fr/les-miserables-fr.mjs")).default;
    expect(work).toMatchObject({
      id: "les-miserables-fr",
      title: "Les Misérables",
      englishTitle: "Les Misérables",
      language: "fr",
      author: "Victor Hugo",
      category: "novels",
      yearLabel: "1862",
    });
    expect(work.description).toBe(
      "Du bagnard Jean Valjean, que la bonté de l'évêque Myriel arrache au mal, à Fantine, à Cosette qu'il élève, à Marius et aux barricades de juin 1832, sous la traque obstinée de l'inspecteur Javert.",
    );
    // Wikisource asks for no credit, the proofread text needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Les Misérables"]);
  });

  it("has the preface and the five parts' 365 chapters, in order", () => {
    expect(LABELS).toHaveLength(366);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the preface and closes on the four lines on Jean Valjean's stone", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts[0].endsWith("\nHauteville-House, 1862.")).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    const javert = book.sections.findIndex(([, label]) => label === "Cinquième partie, livre quatrième");
    expect(book.passages.find(([section]) => section === javert)![2]).toMatch(/^Javert s’était éloigné à pas lents de la rue de l’Homme-Armé\./);
  });

  it("leaves out the footnotes, the plates' captions and the edition's notes", () => {
    for (const gone of ["Volume IV", "DAELLI", "Daelli", "Fagot, ancien forçat", "APPARITION AU PÈRE MABEUF", "Pantin [", "[1]"]) {
      expect(all, gone).not.toContain(gone);
    }
    // Each caption repeated a passage of its chapter, which is there once.
    expect(texts.filter((text) => text.includes("Avant que le père Mabeuf, qui s’effarait aisément"))).toHaveLength(1);
    expect(texts.filter((text) => text.includes("La bande grossissait à chaque instant."))).toHaveLength(1);
  });

  it("keeps the lines the print sets apart on lines of their own", () => {
    expect(passageWith("NOTE POUR RÉGLER")).toMatch(/(^|\n)NOTE POUR RÉGLER LES DÉPENSES DE MA MAISON\.\nPour le petit séminaire\u00A0: quinze cents livres\.\n/);
    expect(passageWith("Souper fr. 3")).toMatch(/\nNote du monsieur du n° 1\nSouper fr\. 3\nChambre fr\. 10\n/);
    expect(passageWith("Salpêtre")).toMatch(/\nSalpêtre 12 onces\.\nSoufre 2 onces\.\nCharbon 2 onces et demie\.\nEau 2 onces\.$/);
    expect(passageWith("Chute des Girondins")).toMatch(/\nChute des Girondins\. Derbac\. Maubuée\.\nWashington\./);
    expect(passageWith("Fabantou, artiste")).toMatch(/\nhomme vraiment magnanime,\nvotre très humble\net très obéissant serviteur,\n»\u202FP\. Fabantou, artiste dramatique\.\u202F»$/);
    expect(passageWith("Soy de Badajoz")).toMatch(/\nSoy de Badajoz\.\nAmor me llama\nToda mi alma,\n\nEs en mi ojos/);
  });

  it("sets the print's small capitals, numéro and dashes as the print shows them", () => {
    expect(passageWith("UNE MÈRE VOCALE")).toContain("UNE MÈRE VOCALE. —\u00A0Pourquoi pleurez-vous");
    expect(all).toContain("le siècle de Louis XIV");
    expect(all).toContain("rue du Faubourg-Poissonnière, n° 5 (bis)");
    expect(all).not.toMatch(/\bno\s\d/);
    expect(all).not.toMatch(/[\u2015\u2500]/);
  });

  it("follows the print where the transcription departs from it", async () => {
    const { ERRATA } = await load<Module>("../../../scripts/works/fr/les-miserables-fr.mjs");
    expect(ERRATA).toHaveLength(30);
    for (const [, , read] of ERRATA) {
      for (const part of read.split("\u2029")) expect(plain(all), part).toContain(plain(part));
    }
    expect(all).not.toContain("Nous y étions ensemble");
    // A colon the transcription sets against the word after it (IV 574).
    expect(all).not.toMatch(/:(?=\p{L})/u);
    expect(all).not.toContain("s’écrie\u00A0: «\u202FEh mais");
    // The print starts a paragraph there, where the transcription runs the two on; the passages as cut part them, and
    // the reviews join the two paragraphs again with the space that joins paragraphs.
    expect(texts.filter((text) => /sans rompre le silence\. Un physionomiste/.test(text))).toHaveLength(1);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and no space before a comma.
    const bad = /[\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\[|\]/;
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

  it("opens few passages in lower case, where a long period is cut at its clauses", async () => {
    const { START_LIMIT } = await load<Module>("../../../scripts/works/fr/les-miserables-fr.mjs");
    const lower = texts.filter((text) => /^\p{Ll}/u.test(text));
    expect(lower.length / AS_CUT).toBeLessThan(START_LIMIT);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, pageList } = await load<Module>("../../../scripts/works/fr/les-miserables-fr.mjs");
    const pages = pageList();
    if (!pages.every(([revid]) => existsSync(cached(revid)))) return context.skip();
    const sections = sectionsOf(pages.map(([revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    expect(sections.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map(({ text }) => text).join(" ")));
    }
  });
});
