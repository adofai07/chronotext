// La Maison Tellier, Guy de Maupassant (scripts/works/fr/la-maison-tellier.mjs): checks the built book file directly
// (public/books/la-maison-tellier.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-maison-tellier --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "la-maison-tellier";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Story = { title: string; sections: { label: string; paragraphs: ({ text: string } | symbol)[] }[] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; storiesOf: (body: string) => Story[] };

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/11596.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1177;
/** The nine stories, one book each, in the order of the book. */
const STORIES = [
  "La Maison Tellier", "Les Tombales", "Sur l'eau", "Histoire d'une fille de ferme", "En famille", "Le Papa de Simon",
  "Une partie de campagne", "Au printemps", "La Femme de Paul",
];
/** The sections: the dedication, then each story by its title or by the parts the print numbers. */
const SECTIONS: [number, string][] = [
  [0, "Dédicace"], [0, "I"], [0, "II"], [0, "III"], [1, "Les Tombales"], [2, "Sur l'eau"],
  [3, "I"], [3, "II"], [3, "III"], [3, "IV"], [3, "V"], [4, "En famille"], [5, "Le Papa de Simon"],
  [6, "Une partie de campagne"], [7, "Au printemps"], [8, "La Femme de Paul"],
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("La Maison Tellier (la-maison-tellier)", () => {
  it("is the nine stories, one book each, in the book's order", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(STORIES);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "La Maison Tellier",
      englishTitle: "Madame Tellier's Establishment",
      language: "fr",
      author: "Guy de Maupassant",
      category: "series-canons",
      yearLabel: "1881",
    });
    expect(work.description).toBe(
      "De la maison de Fécamp dont les filles s'en vont à une première communion jusqu'à la Grenouillère de La Femme de Paul, les neuf nouvelles du recueil, avec Histoire d'une fille de ferme et Une partie de campagne.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("cites a story by its title, or by the parts the print numbers, the dedication first", () => {
    expect(book.sections).toEqual(SECTIONS);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(SECTIONS.length - 1);
  });

  it("opens on the dedication to Turgenev and closes on Madeleine led away, without the title page or the table", () => {
    expect(texts[0]).toBe("À IVAN TOURGUENEFF\nHommage d'une affection profonde et d'une grande admiration\nGUY DE MAUPASSANT.");
    expect(texts[1].startsWith("On allait là, chaque soir, vers onze heures, comme au café, simplement.")).toBe(true);
    expect(texts.at(-1)!.endsWith("plus familière et plus confiante, elle partit à tout petits pas.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["TABLE", "1891", "Gutenberg", "*"]) expect(all, left).not.toContain(left);
  });

  it("sets the songs, Hugo's lines and the letter's closing lines on lines of their own", () => {
    expect(passageWith("Ma grand'mère, un soir à sa fête")).toContain(
      "commença la Grand'mère\u00A0:\nMa grand'mère, un soir à sa fête,\nDe vin pur ayant bu deux doigts,\nNous disait, en branlant la tête\u00A0:\nQue d'amoureux j'eus autrefois\u202F!",
    );
    expect(passageWith("O flots")).toContain(
      "Le poète a dit en parlant de l'Océan\u00A0:\nO flots, que vous savez de lugubres histoires\u202F!\nFlots profonds, redoutés des mères à genoux,\n",
    );
    expect(passageWith("Aimait le macaroni")).toMatch(/\nLe maestro Rossini\nAimait le macaroni \.\.\.\nOn ne l'écoutait point\./);
    expect(passageWith("CÉSAIRE DENTU")).toMatch(/si tu peux\.\n»\u202FPour ta mère affectionnée,\n»\u202FCÉSAIRE DENTU, adjoint\.\u202F»\nElle ne dit pas un mot/);
  });

  it("puts right the transcription's misreadings and pairs the print's quotation marks", () => {
    for (const [right, wrong] of [
      ["jouait le rôle", "jouait la rôle"], ["broderie blanche", "broderie branche"], ["être né dans", "être ne dans"],
      ["en parlant de l'Océan", "en pariant"], ["des hardes", "des bardes"], ["4° Passer à l'église", "Passera"],
      ["je veux la voir", "je yeux"], ["un voleur", "un valeur"], ["Qu'est-ce qui te fait", "Q'est-ce"],
      ["genoux cassés", "genoux casses"], ["tout près du", "tout prés du"], ["l'éloignait", "l´éloignait"],
    ]) {
      expect(all, right).toContain(right);
      expect(all, wrong).not.toContain(wrong);
    }
    // The print's own misprint stays.
    expect(all).toContain("Il se réunissaient");
    expect(passageWith("moi je m'appelle Henri")).toContain("—\u00A0«\u202FHenriette,\u202F» dit-elle. —\u00A0«\u202FTiens\u202F! moi je m'appelle Henri,\u202F» reprit-il.");
    // The clerk's speech closes with the warning he quotes, each with its own mark.
    expect(passageWith("un passant dont le nez gèle")).toContain("je vous dis\u00A0: «\u202FPrenez garde à l'amour\u202F; il est en train de vous pincer");
    expect(passageWith("un passant dont le nez gèle")).toMatch(/dont le nez gèle\.\u202F»\u202F»$/);
  });

  it("carries the clerk's tale in Au printemps on with the guillemet de suite", () => {
    expect(passageWith("C'était l'an dernier, à pareille époque")).toMatch(/(?:^|\s)»\u202FC'était l'an dernier, à pareille époque\./);
    expect(all).not.toMatch(/(?:^|\s)«\u202FC'était l'an dernier/);
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]#\u2060-\u2064\u001F\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["cœur", "œil", "sœur", "chœur", "vœux", "mœurs", "moelle", "grand'mère", "vermout", "Champs-Elysées"]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/\b(?:coeur|oeil|soeur|choeur|voeux|moeurs)\b/);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "fr"), `…${text.slice(-40)}`).toBe(true);
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of every story, in order", async () => {
    const { storiesOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const stories = storiesOf(stripGutenbergBoilerplate(readFileSync(FILE, "utf8")));
    expect(stories.map(({ title }) => title)).toEqual(STORIES);
    const sections = stories.flatMap(({ sections: list }, b) => list.map((section) => [b, section] as const));
    expect(sections.map(([b, { label }]) => [b, label])).toEqual(SECTIONS);
    for (const [s, [, { label, paragraphs }]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const source = paragraphs.filter((p): p is { text: string } => typeof p !== "symbol").map(({ text }) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(source.join(" ")));
    }
  });
});
