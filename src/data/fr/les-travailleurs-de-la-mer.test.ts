// Les Travailleurs de la mer, Victor Hugo (scripts/works/fr/les-travailleurs-de-la-mer.mjs): checks the built book file
// directly (public/books/les-travailleurs-de-la-mer.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=les-travailleurs-de-la-mer --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space (or the line
// break before a line set apart), up to 683 characters; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/les-travailleurs-de-la-mer.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (volumes: string[]) => [string, { text: string; before: string }[]][];
};

/** The Gutenberg files as the build caches them (the coverage check is skipped without them). */
const SOURCES = [79493, 79659].map((id) => new URL(`../../../.cache/gutenberg/${id}.txt`, import.meta.url));
/** Passages as cut, before any review. */
const AS_CUT = 3880;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII"];
const PARTS = ["Première", "Deuxième", "Troisième"];
const ORDINALS = ["premier", "deuxième", "troisième", "quatrième", "cinquième", "sixième", "septième"];
/** The chapters of each book of each part. */
const CHAPTERS = [
  [8, 4, 13, 7, 9, 7, 3],
  [13, 11, 6, 7],
  [2, 2, 5],
];
const LABELS = [
  "Dédicace",
  "Préface",
  ...ROMAN.map((roman) => `L'Archipel de la Manche, chapitre ${roman}`),
  ...CHAPTERS.flatMap((books, p) => books.flatMap((n, b) => ROMAN.slice(0, n).map((roman) => `${PARTS[p]} partie, livre ${ORDINALS[b]}, chapitre ${roman}`))),
];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST =
  "Je dédie ce livre au rocher d'hospitalité et de liberté, à ce coin de vieille terre normande où vit le noble petit peuple de la mer, à l'île de Guernesey, sévère et douce, mon asile actuel, mon tombeau probable.\nV. H.";
const LAST = "A l'instant où le navire s'effaça à l'horizon, la tête disparut sous l'eau. Il n'y eut plus rien que la mer.";
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Les Travailleurs de la mer (les-travailleurs-de-la-mer)", () => {
  it("is one book, Les Travailleurs de la mer", () => {
    expect(book.id).toBe("les-travailleurs-de-la-mer");
    expect(book.books).toEqual(["Les Travailleurs de la mer"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/fr/les-travailleurs-de-la-mer.mjs")).default;
    expect(work).toMatchObject({
      id: "les-travailleurs-de-la-mer",
      title: "Les Travailleurs de la mer",
      englishTitle: "The Toilers of the Sea",
      language: "fr",
      author: "Victor Hugo",
      category: "novels",
      yearLabel: "1866",
    });
    expect(work.description).toBe(
      "De l'archipel de la Manche au rocher des Douvres, Gilliatt arrache à la mer la machine de la Durande pour gagner la main de Déruchette.",
    );
    // A Gutenberg text asks for no credit, the text needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Les Travailleurs de la mer"]);
  });

  it("has the dedication, the preface, L'Archipel de la Manche and the three parts' chapters, in order", () => {
    expect(LABELS).toHaveLength(2 + 22 + 97);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
    // L'Archipel de la Manche comes before the first part, as the edition places it.
    const section = (needle: string) => book.sections[book.passages.find(([, , text]) => text.includes(needle))![0]][1];
    expect(section("Il y a là une laborieuse fourmilière humaine.")).toBe("L'Archipel de la Manche, chapitre I");
    expect(section("Il s'appelait Gilliatt.")).toBe("Première partie, livre premier, chapitre I");
  });

  it("opens on the dedication to Guernsey and closes on the sea", () => {
    expect(texts[0]).toBe(FIRST);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(passageWith("le cœur humain.")).toMatch(/l'anankè suprême, le cœur humain\.\nHauteville-House, mars 1866\.$/);
  });

  it("leaves out the transcriber's note, the title pages, the illustrations, the tables, the footnotes and the editors' notes", () => {
    for (const gone of [
      "Au lecteur",
      "Cette version numérisée",
      "ŒUVRES COMPLÈTES",
      "HETZEL-QUANTIN",
      "Illustration",
      "Mongin",
      "Wittmann",
      "TABLE",
      "Imp. de l'Edition",
      // Hugo's footnotes: the Guernsey words glossed, the subscription figures, the Spanish at Plainmont.
      "Charles-Asplet",
      "la proportion des sommes souscrites",
      "Pau, poteau",
      "Ogny, aujourd'hui",
      "Me donner le balai",
      "Asi, entendido",
      "Sois gentleman y soy caballero",
      "Basque. Mauvais temps",
      "Des quadruples",
      // The editors' NOTES on the manuscript.
      "Commencé le 4 juin 1864",
      "les lignes qui suivent sont biffées",
      "JOLI MÉTIER QUE LA BIBLE",
      // The couplet that titles première partie, livre quatrième, chapitre IV heads it and is no line of its text.
      "Pour l'oncle et le tuteur",
      "Vers d'une comédie inédite",
    ]) {
      expect(all, gone).not.toContain(gone);
    }
    // The anchors go with the notes.
    expect(passageWith("Voici ce que disaient les fantômes")).toContain("Voici ce que disaient les fantômes\u00A0: —\u00A0Ainsi, c'est entendu\u202F? —\u00A0Entendu.");
  });

  it("keeps the verse, the dedication's initials, the date and the letters' lines on lines of their own", () => {
    expect(passageWith("Dont commença mer à meller,")).toContain(
      "dans ses vieux vers\u00A0:\nDont commença mer à meller,\nUndes à croistre et à troubler,\nNoircir il cieux, noircir la nue\u202F;\nTost fust la mer toute espandue.",
    );
    expect(passageWith("Hale, Pier', hale, Jean,")).toMatch(/\nHale, Pier', hale, Jean,\nL' Guernesey vian\.$/);
    expect(all).toMatch(/Comme une charogne\.(?:\n| )Gniaq' gniaq' gniaq' mon doux Jésus\nQui ait l'odeur bonne\.\nIl est mélancolique/);
    // Rantaine's letter: each paragraph on a line of its own. The print opens each with « again; the quotation runs on,
    // carried on with the guillemet de suite, as French sets it now, and closes after the signature.
    expect(passageWith("Il lut ceci")).toMatch(/Il lut ceci\u00A0:\n«\u202FEn mer, ce 10 mars\.\n»\u202FMess Lethierry, de Saint-Sampson,/);
    expect(passageWith("RANTAINE.").endsWith("je vous avertis.\n»\u202FVotre autre homme de confiance,\n»\u202FRANTAINE.\u202F»")).toBe(true);
    expect(passageWith("Deux consultations")).toMatch(/une note ainsi conçue\u00A0: «\u202FDeux consultations\u202F; »\u202F1º Pour M\. le duc, un louis\./);
    expect(texts.filter((text) => /\u202F» «\u202F/.test(text))).toEqual([]);
    expect(passageWith("J'écris à Brême")).toContain("ceci\u00A0:\n«\u202FJ'écris à Brême pour du bois.");
    // A line breaks only where the print sets a line apart: next to every break, one of the two lines is short, or is a
    // paragraph of a letter set apart, opening with « or carrying the quotation on with » (no paragraph of prose is
    // broken).
    const letter = (line: string) => /^[«»]\u202F/.test(line);
    for (const text of texts) {
      const lines = text.split("\n");
      lines.slice(1).forEach((line, i) => expect(line.length < 60 || lines[i].length < 60 || letter(line) || letter(lines[i]), line).toBe(true));
    }
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n |_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, as French ends one, but where a long one is cut, with its guillemets paired", () => {
    // Thirteen sentences longer than a card are cut at a comma where no ; or : will do.
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    const ends = [
      "qu'à la sainte Vierge,",
      "cent vingt canons,",
      "déposé leur bilan,",
      "la Charité-sur-Loire,",
      "du guetteur de nuit\u202F»,",
      "Gilliatt tirait le haut,",
      "l'avant de la Durande,",
      "l'autre extrémité,",
      "se déchaîne de là,",
      "observés par Horsburgh,",
      "les glaces éternelles,",
      "des astres et des tombes,",
      "se dégageait d'elle,",
    ];
    expect(cut).toHaveLength(ends.length);
    cut.forEach((text, i) => expect(text.endsWith(ends[i]), text.slice(-40)).toBe(true));
    expect(texts.filter((text) => quotesUnpaired(text, "fr") || count(text, /“/g) !== count(text, /”/g))).toEqual([]);
  });

  it.skipIf(!SOURCES.every((source) => existsSync(source)))("keeps every letter of the novel, in order", async () => {
    const { sectionsOf } = await load<Module>("../../../scripts/works/fr/les-travailleurs-de-la-mer.mjs");
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const sections = sectionsOf(SOURCES.map((source) => stripGutenbergBoilerplate(readFileSync(source, "utf8"))));
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map(({ text }) => text).join(" ")));
    }
  });
});
