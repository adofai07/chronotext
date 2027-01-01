// Mémoires d'un âne, comtesse de Ségur (scripts/works/fr/memoires-d-un-ane.mjs): checks the built book file directly
// (public/books/memoires-d-un-ane.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=memoires-d-un-ane --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them; the
// checks hold before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "memoires-d-un-ane";
const TITLE = "Mémoires d'un âne";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string; speaker?: string };
type Source = { source: string; text: string; pages: { page: number; label: string | null; start: number; end: number }[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string; load: () => Source }[] };
  ERRATA: [string, string][];
  LAYOUT: [string, string][];
  OPENED: string[];
  sectionsOf: (source: Source) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 1454;
const CHAPTERS = [
  "Le marché", "La poursuite", "Les nouveaux maîtres", "Le pont", "Le cimetière", "La cachette", "Le médaillon", "L’incendie",
  "La course d’ânes", "Les bons maîtres", "Cadichon malade", "Les voleurs", "Les souterrains", "Thérèse", "La chasse", "Médor",
  "Les enfants de l’école", "Le baptême", "L’âne savant", "La grenouille", "Le poney", "La punition", "La conversion", "Les voleurs",
  "La réparation", "Le bateau",
];
const ROMAN = [
  "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII",
  "XXIII", "XXIV", "XXV", "XXVI",
];
const LABELS = ["À mon petit maître", "Mémoires d’un âne", ...CHAPTERS.map((title, i) => `${ROMAN[i]}. ${title}`), "Conclusion"];
/** Each section's first words (the passage that opens the section starts with them). */
const OPENINGS = [
  "M. HENRI DE SÉGUR\nMon petit Maître, vous avez", "Je ne me souviens pas de mon enfance\u202F; je fus", "Les hommes n’étant pas tenus de savoir tout",
  "Le lendemain, après avoir mangé et bu, je son", "Je vécus tranquillement un mois dans cette fo", "Il y avait six ânes rangés dans la cour\u202F;",
  "Nous marchions au pas, et nous approchions du", "J’étais heureux, je l’ai déjà dit\u202F; mon bonhe", "J’avais été acheté par un monsieur et une dam",
  "Un soir que je commençais à m’endormir, je fu", "Je vivais misérablement à cause de la saison", "Je restai donc seul dans le pré\u202F; j’étais tri",
  "Le lendemain, je n’eus d’autre occupation que", "Tous les enfants se trouvaient réunis dans la", "Le dîner ne fut pas long\u202F; les gendarmes étai",
  "Mes petites maîtresses (car j’avais autant de", "Le lendemain, devait avoir lieu, comme je l’a", "Je connaissais Médor depuis longtemps\u202F;",
  "Médor s’était écarté un jour de la maison où", "Pierre et Camille devaient être parrain et ma", "Un jour, je vis accourir les enfants dans le",
  "Le garçon orgueilleux qui avait tué mon ami M", "Ma vengeance aurait dû être assouvie, mais el", "Je restai seul jusqu’au soir\u202F; personne ne vi",
  "Depuis le jour où j’avais déchiré le visage d", "«\u202FIl ne fait pas encore assez nuit, Finot\u202F;", "Pendant que je cherchais en vain ce que je po",
  "JACQUES. «\u202FQuel dommage qu’on ne puisse pas f", "Depuis ce jour, mon petit maître Jacques semb",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Mémoires d'un âne (memoires-d-un-ane)", () => {
  it("is one book, Mémoires d'un âne", () => {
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
      englishTitle: "Memoirs of a Donkey",
      language: "fr",
      author: "Comtesse de Ségur",
      category: "fairy-tales-kids",
      yearLabel: "1860",
    });
    expect(work.description).toBe(
      "L'âne Cadichon raconte lui-même sa vie, des mauvais tours qu'il joua à ses premiers maîtres jusqu'à la famille où, devenu sage et savant, il finit ses jours aimé du petit Jacques.",
    );
    // A text read from a public-domain scan asks for no credit; read by OCR and corrected, but not proofread as a whole,
    // so the reader is told a few words may be wrong.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBe("ocr");
    expect(work.books.map((b) => b.title)).toEqual([TITLE]);
  });

  it("has the dedication, the opening, the twenty-six chapters and the conclusion, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
    const first = (section: number) => book.passages.find(([s]) => s === section)![2];
    OPENINGS.forEach((opening, i) => expect(first(i).startsWith(opening), opening).toBe(true));
  });

  it("opens on the dedication to Henri de Ségur and closes on Cadichon's resolve", () => {
    expect(passageWith("Ane savant.")).toContain("à votre fidèle serviteur.\nCADICHON,\nAne savant.");
    expect(texts.at(-1)!.endsWith("je mettrai mes forces et mon intelligence au service de mes maîtres.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the furniture: the numerals, the captions, the signatures, the running head and what Surya made up", () => {
    for (const gone of ["(Page", "CASTELL", "Castell", "PARISE", "BAMBLEMAIRE", "Folio", "Revoluzione", "WORLD", "A MON PETIT MAÎTRE", "MÉMOIRES D’UN ANE"]) {
      expect(all, gone).not.toContain(gone);
    }
    expect(all).not.toMatch(/\bFIN\b/u);
    // No figure but the numbers the children give their donkeys.
    expect([...new Set(all.match(/\p{N}+/gu))].sort()).toEqual(["1", "2", "3", "4", "5", "6"]);
    // A caption between two halves of a sentence is gone, and the sentence whole.
    expect(all).toContain("Enfin Caroline aperçoit une longue perche, la ramasse et la présente à Charles, qui la saisit. Son poids entraîne Caroline");
    expect(all).toContain("je ne pouvais réparer le mal");
    expect(all).toContain("C’était ingrat, c’était lâche.");
  });

  it("sets each speech under its speaker's heading, in capitals, with the direction the print gives", () => {
    expect(all).toContain("CÉCILE, d’un air moqueur. Pourquoi n’aimes-tu pas les cimetières\u202F?");
    expect(all).toContain("LE PAPA de Louis.");
    // The headings the print sets with no stop, and its misprint, as it prints them.
    expect(all).toContain("CAROLINE Où est ton papa\u202F?");
    expect(all).toContain("HENRIETT Ils vont nous gronder");
    for (const misread of ["ÉLISADETH", "ÉLISANETU", "ÇAMILLE", "AUGUSTÉ"]) expect(all, misread).not.toContain(misread);
    // The children's song is verse, and so is Louis's rhyme.
    expect(passageWith("A la foire tu viendras")).toContain("Cadichon, Cadichon,\nA la foire tu viendras\u202F;\nL’âne savant tu verras\u202F;");
    expect(passageWith("Très facile")).toContain("LOUIS. Très facile, comme tu vois\u202F;\nPas difficile, comme tu crois.\nVois-tu\u202F? en voilà encore.");
  });

  it("keeps the print's readings, put right where Surya misread them", async () => {
    const { ERRATA, LAYOUT, OPENED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA.length).toBeGreaterThan(250);
    expect(LAYOUT.length).toBeGreaterThan(60);
    expect(OPENED).toHaveLength(4);
    for (const word of ["frotter les reins", "Imbécile\u202F!", "ma maîtresse", "un vieux chêne", "Tout est-il prêt\u202F?", "et les mêla avec"]) expect(all, word).toContain(word);
    for (const misread of ["rouns", "corelo", "moiflours", "jouesse", "Inbécile", "maitresse", "chène", "prèt"]) expect(all, misread).not.toContain(misread);
    // The print's own forms stay.
    for (const printed of ["Ane savant", "A la foire", "Ecoute, Jeannot", "les perdreaux", "Otez-la, ôtez-la", "si nous leur én donnons"]) expect(all, printed).toContain(printed);
  });

  it("sets the guillemets as today's typography reads the print's", () => {
    // The guillemet the print repeats at the start of each line of a quotation is gone.
    expect(all).toContain("«\u202FBête comme un âne, ignorant comme un âne, têtu comme un âne\u202F»");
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
