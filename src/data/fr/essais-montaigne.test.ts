// Essais, Michel de Montaigne (scripts/works/fr/essais-montaigne.mjs): checks the built book file directly
// (public/books/essais-montaigne.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=essais-montaigne --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "essais-montaigne";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Section = { book: string; label: string; blocks: { text: string }[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (texts: string[]) => { sections: Section[]; openings: string[] };
  VOLUMES: { gutenberg: number; start: RegExp; end: RegExp }[];
};

/** The Gutenberg files the module pins, as the build caches them (the coverage checks are skipped without them). */
const FILES = [48529, 49168, 58801].map((id) => new URL(`../../../.cache/gutenberg/${id}.txt`, import.meta.url));
/** Passages as cut, before any review. */
const AS_CUT = 9154;
/**
 * The passages as cut that end inside a sentence: nine, each a period of Montaigne's longer than a card with no ; or
 * : left to cut it at, cut after a comma.
 */
const CUT = 9;
const BOOKS = ["Livre premier", "Livre second", "Livre troisième"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/**
 * A text's letters and figures alone, in lower case and with v read as u (the chapters' openings in capitals are set
 * in the print's lower case, "QVAND" as "Quand").
 */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase().replaceAll("v", "u");

describe("Essais (essais-montaigne)", () => {
  it("is the three books", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(BOOKS);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Essais",
      englishTitle: "Essays",
      language: "fr",
      author: "Michel de Montaigne",
      category: "memoirs-letters",
      yearLabel: "1580–1588",
    });
    expect(work.description).toBe(
      "Les trois livres où Montaigne s'essaie sur l'amitié, les cannibales, l'éducation des enfants, la mort, l'expérience et sur lui-même, dans le texte de 1595.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has « Au lecteur » and the 107 chapters, in order", () => {
    const labels = (b: number) => book.sections.filter(([n]) => n === b).map(([, label]) => label);
    expect(labels(0).slice(0, 3)).toEqual(["Au lecteur", "Chapitre I. Par diuers moyens on arrive à pareille fin", "Chapitre II. De la tristesse"]);
    expect(labels(0)).toHaveLength(58);
    expect(labels(0)).toContain("Chapitre XXV. De l'Institution des enfans, à Madame Diane de Foix, Contesse de Gurson");
    expect(labels(0)).toContain("Chapitre XXX. Des Cannibales");
    expect(labels(1)).toHaveLength(37);
    expect(labels(1)).toContain("Chapitre XII. Apologie de Raimond de Sebonde");
    expect(labels(2)).toHaveLength(13);
    expect(labels(2).at(-1)).toBe("Chapitre XIII. De l'Experience");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on « Au lecteur » and closes on Horace, without Michaud's translation or notes", () => {
    expect(texts[0]).toMatch(/^C'est icy vn Liure de bonne foy, Lecteur\. Il t'aduertit dés l'entree,/);
    expect(texts.at(-1)!.endsWith("Cum mente, nec turpem senectam\nDegere, nec Cythara carentem.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["=Nota", "collationné", "collection Payen", "Michaud", "TRADUCTION", "ORIGINAL", "Suite", "FIN DV", "FIN DES ESSAIS", "LIVRE", "CHAPITRE", "Ce livre, lecteur, est un livre de bonne foi", "La soumission vous concilie", "Illustration"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the 1595 spelling, the chapters' openings in its own lower case", () => {
    for (const kept of ["c'est moy que ie peins", "Que sçay-ie", "vn", "auoit", "ie", "Ie suis des plus exempts", "La plus commune façon d'amollir les cœurs", "Quand nous", "I'ay souuent ouy dire", "Encor' vn traict", "L'empereur Vespasien", "Au prix", "Obstupui", "[qui luy estoit merueilleusement à main]"]) {
      expect(all, kept).toContain(kept);
    }
    for (const left of ["QVAND", "I'AY", "LA plus", "IE suis", "ENCOR'"]) expect(all, left).not.toContain(left);
  });

  it("sets the verse it quotes on its lines, and La Boétie's sonnets with their numerals", () => {
    expect(passageWith("diriguisse malis")).toMatch(/auoir esté en fin transmuee en rocher,\ndiriguisse malis\u00A0:\npour exprimer cette morne,/);
    expect(passageWith("Pardon amour, pardon")).toMatch(/^SONNETS\nI\nPardon amour, pardon, ô Seigneur ie te voüe\nLe reste de mes ans,/);
    expect(passageWith("Ia reluisoit la benoiste iournée")).toMatch(/^XXIX\nIa reluisoit la benoiste iournée\n/);
    // Each sonnet after the first opens a passage of its own, after a hard break, which no merge crosses: none runs the
    // end of one sonnet into the next one's numeral.
    expect(texts.filter((text) => /^[IVXL]+\n/.test(text))).toHaveLength(28);
    expect(texts.filter((text) => /\n[IVXL]+\n/.test(text.replace(/^SONNETS\nI\n/, "")))).toEqual([]);
    expect(passageWith("A Madame d'Estissac.")).toMatch(/^A Madame d'Estissac\.\nMadame, si l'estrangeté ne me sauue/);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|=|--|^\s|\s$| \n|\n |\n\n\n|  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends its passages on a sentence, with French spacing and its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    for (const text of cut) expect(text).toMatch(/,$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!FILES.every((file) => existsSync(file)))("keeps every letter of the 1595 text, in order", async () => {
    const { sectionsOf, VOLUMES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const raws = FILES.map((file) => stripGutenbergBoilerplate(readFileSync(file, "utf8")));
    // Against the files themselves: each volume's original text, less the headings, the chapters' titles and
    // Michaud's lines.
    const body = raws
      .map((raw, v) => raw.slice(raw.search(VOLUMES[v].start), raw.search(VOLUMES[v].end)))
      .join("\n")
      .replace(/^ {2}CHAPITRE [IVXL]+\.\n\n {2}_[^_]*_\.?$/gm, "")
      .replace(/^ {2}=Nota\.=[^]*?\n\n/m, "")
      .replace(/^ {2}(?:AV LECTEVR|LIVRE (?:PREMIER|SECOND|TROISIÈME)\.(?: \(ORIGINAL\))?|\(_Suite\.?_\)\.?|FIN DV (?:PREMIER|SECOND) LIVRE\.(?: \(ORIGINAL\))?|FIN DES ESSAIS\. \(ORIGINAL\))$/gm, "");
    expect(wordsOf(all)).toBe(wordsOf(body));
    const { sections, openings } = sectionsOf(raws);
    expect(openings).toHaveLength(105);
    expect(sections.map(({ book: title, label }) => [BOOKS.indexOf(title), label])).toEqual(book.sections);
    for (const [s, { label, blocks }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(blocks.map(({ text }) => text).join(" ")));
    }
  });
});
