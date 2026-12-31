// Le Roman de Tristan et Iseut, Joseph Bédier (scripts/works/fr/le-roman-de-tristan-et-iseut.mjs): checks the built
// book file directly (public/books/le-roman-de-tristan-et-iseut.json), so it runs before the work is in the catalog.
// Rebuild with
//   node scripts/build-books.mjs --only=le-roman-de-tristan-et-iseut --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-roman-de-tristan-et-iseut";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (text: string) => [string, Paragraph[]][];
  CHAPTERS: [string, string[], string][];
};

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/42256.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 899;
/** The passages as cut that end on no sentence: one, the dedication, which ends on Bédier’s name. */
const CUT = 1;
/** The sections: the dedication, then the nineteen chapters as the table of chapters names them. */
const LABELS = [
  "Dédicace",
  "I. Les enfances de Tristan",
  "II. Le Morholt d’Irlande",
  "III. La quête de la Belle aux cheveux d’or",
  "IV. Le philtre",
  "V. Brangien livrée aux serfs",
  "VI. Le grand pin",
  "VII. Le nain Frocin",
  "VIII. Le saut de la chapelle",
  "IX. La forêt du Morois",
  "X. L’ermite Ogrin",
  "XI. Le gué Aventureux",
  "XII. Le jugement par le fer rouge",
  "XIII. La voix du rossignol",
  "XIV. Le grelot merveilleux",
  "XV. Iseut aux Blanches Mains",
  "XVI. Kaherdin",
  "XVII. Dinas de Lidan",
  "XVIII. Tristan fou",
  "XIX. La mort",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Le Roman de Tristan et Iseut (le-roman-de-tristan-et-iseut)", () => {
  it("is one book, the tale with its dedication", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Roman de Tristan et Iseut"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Roman de Tristan et Iseut",
      englishTitle: "The Romance of Tristan and Iseult",
      language: "fr",
      author: "Joseph Bédier",
      category: "novels",
      yearLabel: "1900",
    });
    expect(work.description).toBe(
      "Neveu du roi Marc de Cornouailles, Tristan ramène d'Irlande Iseut la Blonde, promise à son oncle, mais tous deux boivent en mer le philtre qui les lie d'un amour plus fort que la loi, l'exil et la mort.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the dedication and the nineteen chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the dedication and closes on the bramble over the tombs, without the preface or the notes", () => {
    expect(texts[0]).toBe("A\nMON CHER DU TERTRE\nHOMMAGE FILIAL\nJOSEPH BÉDIER");
    expect(texts[1]).toMatch(/^Du wærest zwâre baz genant\u00A0:\nJuvente bele et la riant\u202F!\n\(Gottfried de Strasbourg\.\)\nSeigneurs, vous plaît-il d’entendre un beau conte d’amour et de mort\u202F\?/);
    expect(texts.at(-1)!.endsWith("contre l’injustice, contre le dépit, contre la peine, contre tous les maux d’amour\u202F!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["PRÉFACE", "GASTON PARIS", "Gaston Paris", "NOTE ADDITIONNELLE", "Francisque Michel", "L’ÉDITEUR", "M. Piazza", "TABLE DES CHAPITRES", "ACHEVÉ", "SOIXANTE-NEUVIÈME", "JAPON", "Note de transcription", "LE ROMAN DE", "FIN", "[1]"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the quotation over each chapter on its lines, with its attribution", () => {
    expect(passageWith("Tristrem seyd")).toMatch(/^Tristrem seyd\u00A0: «\u202FYwis,\nY wil defende it as knizt\.\u202F»\n\(Sir Tristrem\.\)\n/);
    expect(passageWith("Amor condusse noi")).toMatch(/^Amor condusse noi ad una morte\.\n\(Dante, Inf\., ch\. V\.\)\n/);
    // The one in prose, over chapter IX, is a paragraph.
    expect(passageWith("Nous avons perdu le monde")).toMatch(/^«\u202FNous avons perdu le monde, et le monde nous\u202F; que vous en samble, Tristan, ami\u202F\? —\u00A0Amie,/);
    expect(count(texts.join("\n"), /^\((?:Gottfried de Strasbourg|Thomas|Béroul)\.\)$/gm)).toBe(9);
  });

  it("closes the quotations the print leaves open, and both levels where it cuts Tristan's letter", () => {
    expect(passageWith("c’est mon lévrier")).toMatch(/«\u202FMon ami vrai, c’est mon lévrier\.\u202F»\u202F» Et le roi Marc/);
    expect(passageWith("mauvais fou")).toMatch(/Va-t’en, mauvais fou\u202F!\u202F»$/);
    // Tristan’s letter, quoted inside the chaplain’s reading, runs on over six passages after the first.
    const letter = texts.filter((text) => text.startsWith("«\u202F«\u202F"));
    expect(letter).toHaveLength(6);
    // Each closes both levels; the reviews join the narration after the letter's end to its last passage.
    for (const text of letter) expect(text).toContain("\u202F»\u202F»");
    expect(passageWith("Tristan mande d’abord salut")).toMatch(/debout devant le roi\u00A0: «\u202FSeigneurs, dit-il, Tristan mande d’abord salut et amour au roi et à toute sa baronnie\. «\u202FRoi, ajoute-t-il,.*\u202F»\u202F»$/s);
    expect(passageWith("je ramènerai Iseut en Irlande")).toMatch(/^«\u202F«\u202F.*elle sera reine en son pays\.\u202F»\u202F» Quand les barons cornouaillais/s);
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["A grand déconfort", "Etranger", "grand’joie", "Iseut aux Blanches Mains", "cœur", "la tête d’une guivre"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the tale, in order", async () => {
    const { sectionsOf, CHAPTERS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const raw = stripGutenbergBoilerplate(readFileSync(FILE, "utf8"));
    // Against the file itself: the dedication, then from the first chapter to the table of chapters, less the
    // headings.
    const start = raw.indexOf("LE ROMAN DE\n\nTRISTAN ET ISEUT\n\n\nI\n");
    const body = raw.slice(start, raw.indexOf("TABLE DES CHAPITRES", start));
    const headings = new RegExp(`^(?:LE ROMAN DE|TRISTAN ET ISEUT|[IVX]+|${CHAPTERS.flatMap(([, lines]) => lines).join("|")})$`, "gm");
    expect(wordsOf(all)).toBe(wordsOf(`A MON CHER DU TERTRE HOMMAGE FILIAL JOSEPH BÉDIER ${body.replace(headings, "")}`));
    const sections = sectionsOf(raw);
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs.map((paragraph) => (typeof paragraph === "symbol" ? "" : paragraph.text)).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
  });

  it.skipIf(!existsSync(FILE))("ends a passage at each scene break, which no review's merge crosses", async () => {
    // The module marks the passage after a break (`breakBefore`), so that neither review joins it to the one before.
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const sections = sectionsOf(stripGutenbergBoilerplate(readFileSync(FILE, "utf8")));
    let breaks = 0;
    for (const [s, [label, paragraphs]] of sections.entries()) {
      // Where each passage of the section ends and each scene before a break ends, counted in letters from its start.
      const ends = new Set<number>();
      let at = 0;
      for (const [section, , text] of book.passages) if (section === s) ends.add((at += wordsOf(text).length));
      let scene = 0;
      for (const [i, paragraph] of paragraphs.entries()) {
        if (typeof paragraph !== "symbol") scene += wordsOf(paragraph.text).length;
        else {
          expect(ends.has(scene), `${label}: a passage runs across the scene break before paragraph ${i + 1}`).toBe(true);
          breaks++;
        }
      }
    }
    expect(breaks).toBe(35);
  });
});
