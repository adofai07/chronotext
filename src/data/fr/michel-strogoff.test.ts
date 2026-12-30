// Michel Strogoff, Jules Verne (scripts/works/fr/michel-strogoff.mjs): checks the built book file directly
// (public/books/michel-strogoff.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=michel-strogoff --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space (or the line break
// before a line set apart), up to 683 characters; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "michel-strogoff";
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
const AS_CUT = 2931;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const roman = (n: number) => ["", "X", "XX", "XXX", "XL"][Math.floor(n / 10)] + ["", ...ROMAN][n % 10];
const TITLES = [
  ["Une fête au Palais-Neuf", "Russes et Tartares", "Michel Strogoff", "De Moscou à Nijni-Novgorod", "Un arrêté en deux articles", "Frère et sœur", "En descendant le Volga", "En remontant la Kama", "En tarentass nuit et jour", "Un orage dans les monts Ourals", "Voyageurs en détresse", "Une provocation", "Au-dessus de tout, le devoir", "Mère et fils", "Les marais de la Baraba", "Un dernier effort", "Versets et chansons"],
  ["Un camp tartare", "Une attitude d’Alcide Jolivet", "Coup pour coup", "L’entrée triomphale", "Regarde de tous tes yeux, regarde\u202F!", "Un ami de grande route", "Le passage de l’Yeniseï", "Un lièvre qui traverse la route", "Dans la steppe", "Baïkal et Angara", "Entre deux rives", "Irkoutsk", "Un courrier du czar", "La nuit du 5 au 6 octobre", "Conclusion"],
];
const LABELS = TITLES.flatMap((titles, p) => titles.map((title, i) => `${p === 0 ? "Première" : "Deuxième"} partie, chapitre ${roman(i + 1)}. ${title}`));
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "«\u202FSire, une nouvelle dépêche.";
const LAST = "c’est l’histoire de ses épreuves qui méritait d’être racontée.";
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

describe("Michel Strogoff (michel-strogoff)", () => {
  it("is one book, Michel Strogoff", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Michel Strogoff"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Michel Strogoff",
      englishTitle: "Michael Strogoff",
      language: "fr",
      author: "Jules Verne",
      category: "novels",
      yearLabel: "1876",
    });
    expect(work.description).toBe(
      "Courrier du czar, Michel Strogoff traverse la Sibérie envahie par les Tartares de Féofar-Khan pour porter au grand-duc, à Irkoutsk, l'avertissement de la trahison d'Ivan Ogareff.",
    );
    // Wikisource asks for no credit, the validated text needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Michel Strogoff"]);
  });

  it("has the two parts' 32 chapters, with their titles, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens at the Palais-Neuf and closes on Michel Strogoff's trials", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the parts' lines, the story that shares the volume, the captions and the notes", () => {
    for (const gone of ["PREMIÈRE PARTIE", "DEUXIÈME PARTIE", "FIN DE LA PREMIÈRE PARTIE", "Un drame au Mexique", "Église de l’Assomption, à Moscou", "(Page"]) {
      expect(all, gone).not.toContain(gone);
    }
  });

  it("keeps the decree, the songs and the telegrams on lines of their own", () => {
    expect(passageWith("ARRÊTÉ DU GOUVERNEUR")).toContain("\n«\u202FARRÊTÉ DU GOUVERNEUR DE NIJNI-NOVGOROD.\n»\u202F1º Défense");
    expect(passageWith("Le corail luit")).toContain("\nLe corail luit sur ma peau brune,\nL’épingle d’or à mon chignon\u202F!\nJe vais chercher fortune\nAu pays de…");
    expect(passageWith("Daily-Telegraph, Londres.")).toContain("\n«\u202FDaily-Telegraph, Londres.\n»\u202FDe Kolyvan");
    expect(passageWith("Il est un petit homme,")).toContain("\nIl est un petit homme,\nTout habillé de gris,\nDans Paris\u202F!…");
  });

  it("follows the print where the transcription departs from it", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    for (const [, read] of ERRATA) expect(plain, read).toContain(read.replace(/[\u00A0\u202F]/g, " "));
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
