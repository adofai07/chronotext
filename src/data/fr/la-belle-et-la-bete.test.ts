// La Belle et la Bête, Mme Leprince de Beaumont (scripts/works/fr/la-belle-et-la-bete.mjs): checks the built book file
// directly (public/books/la-belle-et-la-bete.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-belle-et-la-bete --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them; the
// checks hold before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault, taleStagesFor } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "la-belle-et-la-bete";
const TITLE = "La Belle et la Bête";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Source = { source: string; text: string; pages: { page: number; label: string | null; start: number; end: number }[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string; load: () => Source }[] };
  ERRATA: [string, string][];
  CLOSED: string[];
  paragraphsOf: (source: Source) => Paragraph[];
};

/** Passages as cut, before any review. */
const AS_CUT = 113;
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("La Belle et la Bête (la-belle-et-la-bete)", () => {
  it("is one book, La Belle et la Bête, a short tale", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual([TITLE]);
    // A short tale's reviews may join at most three quarters of its passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: TITLE,
      englishTitle: "Beauty and the Beast",
      language: "fr",
      author: "Jeanne-Marie Leprince de Beaumont",
      category: "fairy-tales-kids",
      yearLabel: "1756",
    });
    expect(work.description).toBe(
      "Pour sauver son père, qui a cueilli une rose dans le jardin d'un monstre, la Belle va vivre au château de la Bête, apprend à aimer sa bonté sous sa laideur, et son amour rompt l'enchantement qui retenait un prince.",
    );
    // A text read from a public-domain scan asks for no credit; read by OCR and corrected, but not proofread as a whole,
    // so the reader is told a few words may be wrong.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBe("ocr");
  });

  it("is cited by the five stages of the story, in order, from its first words to its last", () => {
    expect(book.sections).toEqual(taleStagesFor("fr").map((label: string) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(4);
    expect(texts[0].startsWith("Il y avait une fois un marchand qui était extrêmement riche.")).toBe(true);
    expect(texts.at(-1)!.endsWith("et dans un bonheur parfait, parce qu’il était fondé sur la vertu.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(4);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(96);
  });

  it("leaves out the volume's title page and the tale's title", () => {
    for (const gone of ["CONTES MORAUX", "JEUNESSE", "C O N T E", "LA BELLE ET LA BÊTE", "●", "<|"]) expect(all, gone).not.toContain(gone);
    expect([...new Set(all.match(/\p{N}+/gu) ?? [])]).toEqual([]);
  });

  it("keeps the print's readings, put right where Surya misread them", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA.length).toBeGreaterThan(35);
    // Its spelling, accents and slips stay.
    for (const printed of ["six enfans", "de son tems", "orgueil abbaissé", "des coîffures", "toutes sortes de bagâtelles", "mon déjeûner", "je me trouve forte heureuse", "en trouvant dans grande salle", "enchantaient la vûe", "il entendait heurler"]) {
      expect(all, printed).toContain(printed);
    }
    // Surya's misreadings are put right.
    for (const word of ["un duc", "Ah\u202F!", "leurs caresses", "il apportait", "un grand miroir", "son cœur"]) expect(all, word).toContain(word);
    for (const misread of ["un due", "Ali", "carresses", "appôrtait", "grând", "luî", "dirènt", "disàit", "plein plein", "trèsbelles"]) expect(all, misread).not.toContain(misread);
  });

  it("sets the guillemets as today's typography reads the print's", async () => {
    const { CLOSED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(CLOSED).toHaveLength(3);
    // The guillemet the print repeats at the start of each line of a quotation is gone.
    expect(all).toContain("on disait\u00A0: «\u202Felles ne méritent pas qu’on les plaigne\u202F; nous sommes bien aises de voir leur orgueil abbaissé");
    // A speech the print never closes is closed where the narration takes up again.
    expect(all).toContain("pour demander pardon à Dieu.\u202F» Le marchand se jeta à genoux");
    expect(all).toContain("il lui faut faire de grandes caresses\u202F»\u202F; et, ayant pris cette résolution");
    // The hyphen the print spaces is a hyphen, the space before its commas gone.
    expect(all).toContain("Est-ce sa faute si elle est si laide");
    expect(all).not.toMatch(/ ,|\( | \)/u);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F'"„*=•<>|]|^\s|\s$| \n|\n |\s,|_|--|\[|\]/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the tale, in order", async () => {
    const mod = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const paragraphs = mod.paragraphsOf(mod.default.books[0].load());
    expect(wordsOf(texts.join(" "))).toBe(wordsOf(paragraphs.map((paragraph) => paragraph.text).join(" ")));
  });
});
