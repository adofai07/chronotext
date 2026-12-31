// Les Malheurs de Sophie, comtesse de Ségur (scripts/works/fr/les-malheurs-de-sophie.mjs): checks the built book file
// directly (public/books/les-malheurs-de-sophie.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=les-malheurs-de-sophie --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them; the
// checks hold before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "les-malheurs-de-sophie";
const TITLE = "Les Malheurs de Sophie";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string; speaker?: string };
type Source = { source: string; text: string; pages: { page: number; label: string | null; start: number; end: number }[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string; load: () => Source }[] };
  CHAPTERS: [string, string][];
  ROMAN: string[];
  ERRATA: [string, string][];
  OPENED: string[];
  sectionsOf: (source: Source) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 927;
const CHAPTERS = [
  "La poupée de cire", "L’enterrement", "La chaux", "Les petits poissons", "Le poulet noir", "L’abeille", "Les cheveux mouillés",
  "Les sourcils coupés", "Le pain des chevaux", "La crème et le pain chaud", "L’écureuil", "Le thé", "Les loups", "La joue écorchée",
  "Élisabeth", "Les fruits confits", "Le chat et le bouvreuil", "La boîte à ouvrage", "L’âne", "La petite voiture", "La tortue", "Le départ",
];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII"];
const LABELS = ["À ma petite-fille", ...CHAPTERS.map((title, i) => `${ROMAN[i]}. ${title}`)];
/** Each chapter's first words (the passage that opens the chapter starts with them). */
const OPENINGS = [
  "«\u202FMa bonne, ma bonne, dit un jour Sophie", "Camille et Madeleine arrivèrent un matin", "La petite Sophie n’était pas obéissante.",
  "Sophie était étourdie\u202F;", "Sophie allait tous les matins", "Sophie et son cousin Paul jouaient un jour", "Sophie était coquette\u202F;",
  "Une autre chose que Sophie désirait beaucoup", "Sophie était gourmande. Sa maman", "Sophie était gourmande, nous l’avons déjà dit",
  "Un jour Sophie se promenait avec son cousin Paul", "C’était le 19 juillet", "Sophie n’était pas très obéissante", "Sophie était colère\u202F;",
  "Sophie était assise un jour", "Sophie rentrait de la promenade", "Sophie et Paul se promenaient un jour", "Quand Sophie voyait quelque chose",
  "Sophie avait été très sage depuis quinze jours", "Sophie, voyant que sa maman", "Sophie aimait les bêtes\u00A0:", "«\u202FPaul, dit un jour Sophie,",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Les Malheurs de Sophie (les-malheurs-de-sophie)", () => {
  it("is one book, Les Malheurs de Sophie", () => {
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
      englishTitle: "Sophie's Misfortunes",
      language: "fr",
      author: "Comtesse de Ségur",
      category: "fairy-tales-kids",
      yearLabel: "1858",
    });
    expect(work.description).toBe(
      "Gourmande, coléreuse et désobéissante, la petite Sophie de Réan fait fondre sa poupée de cire, sale les poissons de sa mère et mange en cachette les fruits confits, jusqu'au jour où elle part pour l'Amérique avec son cousin Paul.",
    );
    // A text read from a public-domain scan asks for no credit; read by OCR and corrected, but not proofread as a whole,
    // so the reader is told a few words may be wrong.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBe("ocr");
    expect(work.books.map((b) => b.title)).toEqual([TITLE]);
  });

  it("has the dedication and the twenty-two chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
    const first = (section: number) => book.passages.find(([s]) => s === section)![2];
    OPENINGS.forEach((opening, i) => expect(first(i + 1).startsWith(opening), opening).toBe(true));
  });

  it("opens on the dedication to Élisabeth Fresneau and closes on Paul and the Vacances", () => {
    expect(texts[0].startsWith("ÉLISABETH FRESNEAU\nChère enfant, tu me dis souvent\u00A0: Oh\u202F! grand’mère, que je vous aime\u202F!")).toBe(true);
    expect(passageWith("COMTESSE DE SÉGUR,")).toContain("à vous qui n’avez pas tous les défauts de Sophie.\nCOMTESSE DE SÉGUR,\nnée ROSTOPCHINE.");
    expect(texts.at(-1)!.endsWith("vous le saurez en lisant les Vacances, où vous le retrouverez.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the furniture: the title, the numerals, the captions, the foot lines and the note", () => {
    for (const gone of ["MALHEURS DE SOPHIE", "DE SÉGUR. -", "(Page", "Ils plantèrent deux lilas", "Mme de Réan appelait les domestiques.", "la tête sous la gouttière.", "Ce jardia", "Voir les Contes de fées", "BLONDINE1"]) {
      expect(all, gone).not.toContain(gone);
    }
    // No figure but the date of Sophie's birthday.
    expect([...new Set(all.match(/\p{N}+/gu))]).toEqual(["19"]);
    // The caption between two halves of a sentence is gone, and the sentence whole.
    expect(all).toContain("La journée se termina gaiement\u202F;");
    expect(all).toContain("Sophie et Paul courent pour le ramasser");
  });

  it("sets each speech under its speaker's heading, in capitals, with the direction the print gives", () => {
    expect(passageWith("Où est la caisse")).toContain("LA BONNE. Où est la caisse\u202F?");
    expect(all).toContain("MADELEINE, regardant la poupée. La poupée est aveugle, elle n’a pas d’yeux.");
    expect(all).toContain("SOPHIE ET PAUL, ensemble. Quoi\u202F? quel malheur\u202F?");
    expect(all).toContain("SOPHIE et PAUL, ensemble. Oh\u202F! maman, oh\u202F! ma tante");
    expect(all).toContain("PAUL fait un signe moqueur. Au revoir");
    // Every speaker's name is the print's: none of the misreadings is left.
    for (const misread of ["PATIL", "PAHL", "SODHIE", "PAEL", "DAUL", "PAIIL", "PAÚL", "GAMILLE", "AUBEBT", "MADANE", "CHISINIER", "BÉAN", "DATE."]) expect(all, misread).not.toContain(misread);
    // The song of chapter I is verse.
    expect(passageWith("Vive maman\u202F!\nDe baisers")).toContain("Vive maman\u202F!\nDe baisers je la mange.\nVive maman\u202F!\nElle est notre bon ange.");
  });

  it("keeps the print's readings, its misprints among them", async () => {
    const { ERRATA, OPENED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA.length).toBeGreaterThan(200);
    expect(OPENED).toHaveLength(5);
    for (const printed of ["Assseyez-vous", "Paree que les maçons", "les voiei enfermés", "je ne serais par embarrassée", "Mme de Réau", "j’aie eue raison", "Élisabeth Chêneau", "Voyons, mes entants", "Beau-Minon protondément", "sur la grand’route", "Etes-vous encore", "Ne t’effraye pas"]) {
      expect(all, printed).toContain(printed);
    }
    // The circumflexes Surya lost, put back where the print sets them, and "diner" where it does not.
    for (const word of ["dînette", "fête du village", "bientôt dîner", "dîna avec la soupe", "fâcha", "pâle et l’air souffrant", "l’âne", "forêt", "lâcha Sophie"]) expect(all, word).toContain(word);
    expect(all).toContain("que le diner soit servi");
    // Small capitals in the text, in capitals.
    expect(all).toContain("Appelons-le plutôt CHARMANT.");
    expect(all).toContain("la SIBYLLE");
    expect(all).toContain("un POULET, un ÉCUREUIL, un CHAT, un ÂNE");
  });

  it("sets the guillemets as today's typography reads the print's", () => {
    // The guillemet the print repeats at the start of each line of a quotation inside another is gone.
    expect(all).toContain("j’aurais parié que c’est Sophie qui a fait ce beau coup. —\u00A0Oh\u202F! madame, lui ai-je répondu, Sophie n’est pas capable");
    expect(all).not.toMatch(/\p{L} «\u202F\p{Ll}/u);
    // The letter Mme de Réan reads carries her speech on.
    expect(passageWith("Ma chère amie, je viens d’acheter")).toMatch(/en m’envoyant la boîte à ouvrage\.\n»\u202FMa chère amie, je viens d’acheter une charmante boîte/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F'"„*=]|^\s|\s$| \n|\n |\s,|_|--|\[|\]|[\u0400-\u04FF\u0370-\u03FF]/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired, and none on an abbreviation", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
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
