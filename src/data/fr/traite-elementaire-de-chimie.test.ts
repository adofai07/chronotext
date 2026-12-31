// Traité élémentaire de chimie, Antoine-Laurent Lavoisier (scripts/works/fr/traite-elementaire-de-chimie.mjs): checks
// the built book file directly (public/books/traite-elementaire-de-chimie.json), so it runs before the work is in the
// catalog. Rebuild with
//   node scripts/build-books.mjs --only=traite-elementaire-de-chimie --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "traite-elementaire-de-chimie";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (texts: string[]) => [string, Paragraph[]][];
};

/** The Gutenberg files the module pins, as the build caches them (the coverage check is skipped without them). */
const FILES = [52487, 52488].map((id) => new URL(`../../../.cache/gutenberg/${id}.txt`, import.meta.url));
/** Passages as cut, before any review. */
const AS_CUT = 2209;
/**
 * The passages as cut that end inside a sentence: the two whose sentence runs on into a table left out ("…sont
 * eux-mêmes composés de", "…pesant savoir,").
 */
const CUT = 2;
const FIRST = "Je n'avois pour objet lorsque j'ai entrepris cet ouvrage, que de donner plus de développement au Mémoire";
const LAST = "& qu'une expansion trop rapide de ce fluide si éminemment élastique ne produise point une explosion.";
const ROMAN = ["premier", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII"];
/** The sections: the Discours préliminaire, the three parts. */
const LABELS = [
  "Discours préliminaire",
  ...ROMAN.map((n) => `Première partie, chapitre ${n}`),
  "Seconde partie, avertissement",
  "Seconde partie, observations",
  "Troisième partie, introduction",
  ...ROMAN.slice(0, 8).map((n) => `Troisième partie, chapitre ${n}`),
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone, in lower case (the print sets each chapter's first word in capitals). */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();

describe("Traité élémentaire de chimie (traite-elementaire-de-chimie)", () => {
  it("is one book, the Discours préliminaire and the three parts", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Traité élémentaire de chimie"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Traité élémentaire de chimie",
      englishTitle: "Elements of Chemistry",
      language: "fr",
      author: "Antoine-Laurent Lavoisier",
      category: "history-documents",
      yearLabel: "1789",
    });
    expect(work.description).toMatch(/^Du calorique et de l'analyse de l'air/);
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("opens on the Discours préliminaire and closes on the last furnace, without the tables or the apparatus", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of [
      // The tables, their captions and notes, and the calculations set out in columns.
      "TABLEAU",
      "Tableau des",
      "Matériaux de la fermentation pour un quintal",
      "Pour le produit A",
      "353 pouces : x ::",
      "Toutes ces combinaisons étoient inconnues aux anciens",
      "Fractions décimales",
      // The footnotes, the notes the errata add, the headings and the matter at the end of tome II.
      "Je donnerai ailleurs la définition de la liqueur",
      "On a critiqué même avec assez d'amertume",
      "Ajout dans l'errata",
      "CHAPITRE",
      "OBSERVATIONS",
      "§ I.",
      "EXTRAIT des Registres",
      "Fautes à corriger",
      "Paulze Lavoisier",
      "Liste des modifications",
    ]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the print's capitalised first words as words opening a sentence, and its lists line by line", () => {
    expect(passageWith("un phénomène constant dans la nature")).toMatch(/^C'est un phénomène constant/);
    expect(passageWith("des substances les plus abondamment répandues")).toMatch(/^L'oxygène est une des substances/);
    expect(passageWith("ces derniers tems on avoit regardé l'eau")).toMatch(/^Jusqu'à ces derniers tems/);
    expect(all).not.toMatch(/(?:^|[.!?»] )(?:C'EST|JE|LA|LES|NOUS|L'OXYGÈNE|JUSQU'A) /);
    expect(passageWith("La potasse.")).toMatch(/ces bases que je nomme salifiables, sont\u00A0:\nLa potasse\.\nLa soude\.\nL'ammoniaque\.\nLa chaux\.\nLa magnésie\.\nLa baryte\.\nL'alumine\.\nEt toutes les substances métalliques\./);
    expect(passageWith("Trois alkalis.")).toMatch(/savoir\u00A0:\nTrois alkalis\.\nQuatre terres\.\nEt dix-sept substances métalliques\.$/);
    expect(passageWith("»\u202FCe moyen est d'autant plus difficile")).toMatch(/sur les sciences\u202F»\.$/);
  });

  it("ends no passage inside a reference to a plate or a figure", () => {
    // A passage that opened on the number after "fig.", "pl.", "§." or "liv." would open on a figure or a numeral.
    expect(texts.filter((text) => /^(?:[IVXL]+|\d+)[,.;& ]/.test(text))).toEqual([]);
    expect(passageWith("La capacité intérieure ffff")).toContain("fig. 3, pl. VI, est formée d'un grillage de fil de fer");
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]{}|\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["connoître", "tems", "calorique", "oxygène", "gazomètre", "υδορ", "le moût de raisin = acide carbonique + alkool."]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends its passages on a sentence but where one runs on into a table, with French spacing and quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toHaveLength(CUT);
    expect(passageWith("sont eux-mêmes composés de")).toMatch(/sont eux-mêmes composés de$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!FILES.every((file) => existsSync(file)))("keeps every letter of the text it reads, in order", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const raws = FILES.map((file) => stripGutenbergBoilerplate(readFileSync(file, "utf8")).replace(/\r\n?/g, "\n"));
    const sections = sectionsOf(raws);
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , passage]) => passage);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map((paragraph) => paragraph.text).join(" ")));
    }
    // And against the files: every paragraph set flush left in the runs of text the work takes, but the headings and
    // titles (in capitals, or wholly in italics) and the footnotes, is in the book, word for word and in order.
    const whole = wordsOf(all);
    const runs: [number, string, string][] = [
      [0, "\nDISCOURS\nPRÉLIMINAIRE.\n", "\n  TABLE\n  DES CHAPITRES\n"],
      [0, "\nPREMIERE PARTIE.\n", "\n_Fin du Tome premier._\n"],
      [1, "\nTROISIÈME PARTIE.\n", "\n_FIN._\n"],
    ];
    let at = 0;
    let count = 0;
    for (const [t, from, to] of runs) {
      const begin = raws[t].indexOf(from);
      const run = raws[t].slice(begin, raws[t].indexOf(to, begin));
      for (const block of run.split(/\n\s*\n/)) {
        const joined = block.replace(/\s*\n\s*/g, " ").trim();
        if (!/^[^\s[]/.test(block) || !/\p{Ll}/u.test(joined.replace(/_/g, "")) || /^_[^_]*_\.?$/.test(joined) || /^§\./.test(joined)) continue;
        // The one capitalised first word that is not read letter for letter: "JUSQU'A", set as "Jusqu'à".
        const words = wordsOf(joined.replace(/\[(?:\d+|[A-Z])\]/g, "").replace(/^JUSQU'A /, "Jusqu'à "));
        const found = whole.indexOf(words, at);
        expect(found, joined.slice(0, 60)).toBeGreaterThanOrEqual(at);
        at = found + words.length;
        count++;
      }
    }
    expect(count).toBeGreaterThan(800);
  });
});
