// Les Petites Filles modèles, comtesse de Ségur (scripts/works/fr/les-petites-filles-modeles.mjs): checks the built book
// file directly (public/books/les-petites-filles-modeles.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=les-petites-filles-modeles --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them; the
// checks hold before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "les-petites-filles-modeles";
const TITLE = "Les Petites Filles modèles";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string; speaker?: string };
type Source = { source: string; text: string; pages: { page: number; label: string | null; start: number; end: number }[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string; load: () => Source }[] };
  ERRATA: [string, string][];
  OPENED: string[];
  sectionsOf: (source: Source) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 1413;
const LABELS = ["Préface","I. Camille et Madeleine","II. La promenade, l’accident","III. Marguerite","IV. Réunion sans séparation","V. Les fleurs cueillies et remplacées","VI. Un an après. — Le chien enragé","VII. Camille punie","VIII. Les hérissons","IX. Poires volées","X. La poupée mouillée","XI. Jeannette la voleuse","XII. Visite chez Sophie","XIII. Visite au potager","XIV. Départ","XV. Sophie mange du cassis ; ce qui en résulte","XVI. Le cabinet de pénitence","XVII. Le lendemain","XVIII. Le rouge-gorge","XIX. L’illumination","XX. La pauvre femme","XXI. Installation de Françoise et de Lucie","XXII. Sophie veut exercer la charité","XXIII. Les récits","XXIV. Visite chez Hurel","XXV. Un événement tragique","XXVI. La petite vérole","XXVII. La fête","XXVIII. La partie d’ânes"];
/** Each section's first words (the passage that opens the section starts with them). */
const OPENINGS = [
  "Mes Petites filles modèles ne sont pas",
  "Mme de Fleurville était la mère de deu",
  "Un jour, Madeleine peignait sa poupée\u202F",
  "MADELEINE. Prends tout ce que tu voudr",
  "Pendant que les enfants jouaient, le m",
  "«\u202FMon Dieu\u202F! mon Dieu\u202F! que je m’ennui",
  "Un jour, Marguerite, Camille et Madele",
  "Il y avait, à une lieue du château de ",
  "Un jour, Camille et Madeleine lisaient",
  "Quelques jours après l’aventure des hé",
  "Après avoir bien joué, bien causé, pri",
  "Madeleine avait reçu les éloges que mé",
  "«\u202FMais chairs amie, veuné dinné chés m",
  "Sophie, qui avait toujours le cœur bie",
  "Sophie avait peur de rentrer au salon.",
  "Sophie était depuis quinze jours à Fle",
  "Une heure après, Camille, Madeleine et",
  "La journée du lendemain se passa assez",
  "Un mois après, Camille et Madeleine ét",
  "Depuis un an que Sophie était à Fleurv",
  "«\u202FMes chers enfants, dit un jour Mme d",
  "CAMILLE. Maman, voulez-vous nous perme",
  "Sophie avait été fortement impressionn",
  "Camille et Madeleine attendaient avec ",
  "«\u202FLa calèche découverte et le phaéton ",
  "Quelque temps se passa depuis cette vi",
  "Un jour, Camille se plaignit de mal de",
  "Depuis quelques jours tout était en ru",
  "MARGUERITE. Maman, pourquoi ne montons",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Les Petites Filles modèles (les-petites-filles-modeles)", () => {
  it("is one book, Les Petites Filles modèles", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual([TITLE]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: TITLE,
      englishTitle: "The Good Little Girls",
      language: "fr",
      author: "Comtesse de Ségur",
      category: "fairy-tales-kids",
      yearLabel: "1858",
    });
    expect(work.description).toBe(
      "Au château de Fleurville, les sages Camille et Madeleine accueillent la petite Marguerite et sa mère après un accident de voiture, puis la malheureuse Sophie, que sa belle-mère maltraite et que leur exemple corrige peu à peu.",
    );
    // A text read from a public-domain scan asks for no credit; read by OCR and corrected, but not proofread as a whole,
    // so the reader is told a few words may be wrong.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBe("ocr");
    expect(work.books.map((b) => b.title)).toEqual([TITLE]);
  });

  it("has the Préface and the twenty-eight chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    expect(LABELS).toHaveLength(29);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
    const first = (section: number) => book.passages.find(([s]) => s === section)![2];
    OPENINGS.forEach((opening, i) => expect(first(i).startsWith(opening), opening).toBe(true));
  });

  it("opens on the Préface and closes on the promise of the Vacances", () => {
    expect(texts[0].startsWith("Mes Petites filles modèles ne sont pas une création\u202F;")).toBe(true);
    expect(passageWith("Née ROSTOPCHINE.")).toContain("Comtesse DE SÉGUR,\nNée ROSTOPCHINE.");
    expect(texts.at(-1)!.endsWith("Mais j’espère bien pouvoir les raconter un jour à mes petits lecteurs.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the furniture: the numerals, the book's title, the closing word", () => {
    expect(all).not.toContain("PETITES FILLES MODÈLES");
    expect(all).not.toMatch(/\bFIN\b/u);
    // No figure but the trousseau's counts, the sums, the lampions and the epitaph's date.
    expect([...new Set(all.match(/\p{N}+/gu))].sort()).toEqual(["1", "1856", "2", "20", "200", "25", "35", "4", "6"]);
  });

  it("sets each speech under its speaker's heading, in capitals, with the direction the print gives", () => {
    expect(all).toContain("MADELEINE (riant).");
    expect(all).toContain("MARGUERITE, avec vivacité.");
    expect(all).toContain("CAMILLE et MADELEINE, très-précipitamment.");
    // Sophie's letter in her own spelling, its signature on a line of its own, its « the guillemet de suite.
    expect(all).toContain("«\u202FMais chairs amie, veuné dinné chés moi demin");
    expect(passageWith("Sofie votr ami")).toContain("»\u202FSofie votr ami.\u202F»");
  });

  it("keeps the print's readings, put right where Surya misread them", async () => {
    const { ERRATA, OPENED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA.length).toBeGreaterThan(140);
    expect(OPENED).toHaveLength(24);
    for (const word of ["Où demeurez-vous\u202F?", "ne montons-nous jamais", "qu’on m’aidât", "après dîner", "quand on n’a pas assez dormi", "se jeta dans les bras", "un vieux chêne"]) expect(all, word).toContain(word);
    for (const misread of ["quando", "quandod", "se jata", "nraidât", "tù", "môn", "sceur", "précipitament", "pleurest-tu", "demeurez — vous"]) expect(all, misread).not.toContain(misread);
    // The print's own forms stay.
    for (const printed of ["remercîments", "très-fatiguée", "mamzelle", "querir", "fainiant", "chiffonée", "Mme Fichini boite un peu"]) expect(all, printed).toContain(printed);
  });

  it("sets the guillemets as today's typography reads the print's", () => {
    // The guillemet the print repeats at the start of each line of a quotation inside another is gone.
    expect(all).toContain("«\u202FNon, répondis-je, je ne les ai pas vues\u202F; mais ne sont-elles pas dans le jardin\u202F?");
    expect(all).not.toMatch(/\p{L} «\u202F\p{Ll}/u);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F'"„*=•<>|]|^\s|\s$| \n|\n |\s,|_|--|\[|\]|[\u0400-\u04FF\u0370-\u03FF]/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired, and none on an abbreviation", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr")).length).toBeLessThanOrEqual(Math.floor(texts.length * 0.005));
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
    expect(texts.filter((text) => /(?:^|[\s\u00A0])(?:M|MM|Mme|Mmes|Mlle|Mlles)\.?$/u.test(text.trim()))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async () => {
    const mod = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const read = mod.sectionsOf(mod.default.books[0].load());
    expect(read.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of read.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map((paragraph) => paragraph.text).join(" ")));
    }
  });
});
