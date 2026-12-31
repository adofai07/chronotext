// Fables, Jean de La Fontaine (scripts/works/fr/fables-la-fontaine.mjs): checks the built book file directly
// (public/books/fables-la-fontaine.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=fables-la-fontaine --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a fable, with the line break (or the
// blank line) a cut took out; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "fables-la-fontaine";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Section = { book: string; label: string; blocks: { text: string }[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (text: string) => Section[];
  BOOKS: [string, number][];
};

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/56327.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1811;
const BOOKS = ["premier", "deuxième", "troisième", "quatrième", "cinquième", "sixième", "septième", "huitième", "neuvième", "dixième", "onzième", "douzième"].map(
  (name) => `Livre ${name}`,
);
/** How many fables each book has in this printing. */
const FABLES = [22, 20, 18, 22, 21, 21, 18, 27, 19, 16, 9, 27];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** The label of the section a passage holding `needle` is in. */
const sectionOf = (needle: string) => book.sections[book.passages.find(([, , text]) => text.includes(needle))![0]];
/** A text's letters and figures alone, in lower case. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();

describe("Fables (fables-la-fontaine)", () => {
  it("is twelve books", () => {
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
      title: "Fables",
      englishTitle: "Fables",
      language: "fr",
      author: "Jean de La Fontaine",
      category: "fairy-tales-kids",
      yearLabel: "1668–1694",
    });
    expect(work.description).toBe(
      "De La Cigale et la Fourmi au Juge arbitre, l'Hospitalier et le Solitaire, les douze livres de fables en vers où La Fontaine fait parler les bêtes, après Ésope et Pilpay, pour instruire les hommes.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the front matter, the 240 fables and the ten pieces between them, book by book", () => {
    const labels = (b: number) => book.sections.filter(([n]) => n === b).map(([, label]) => label);
    expect(labels(0).slice(0, 6)).toEqual([
      "Épître à Monseigneur le Dauphin",
      "Préface",
      "La Vie d'Ésope le Phrygien",
      "A Monseigneur le Dauphin",
      "I. La Cigale et la Fourmi",
      "II. Le Corbeau et le Renard",
    ]);
    expect(labels(5).at(-1)).toBe("Épilogue");
    expect(labels(6).slice(0, 3)).toEqual(["Avertissement", "A Madame de Montespan", "I. Les Animaux malades de la peste"]);
    expect(labels(10).at(-1)).toBe("Épilogue");
    expect(labels(11).slice(0, 2)).toEqual(["Épître à Monseigneur le duc de Bourgogne", "I. Les Compagnons d'Ulysse"]);
    expect(labels(11).at(-1)).toBe("XXVII. Le Juge arbitre, l'Hospitalier et le Solitaire");
    for (const [b, fables] of FABLES.entries()) expect(labels(b).filter((label) => /^[IVXL]+\. /.test(label)), BOOKS[b]).toHaveLength(fables);
    expect(book.sections).toHaveLength(250);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // Titles as the table of fables sets them, but where the heading over the fable spells otherwise.
    expect(book.sections).toContainEqual([5, "XVIII. Le Chartier embourbé"]);
    // The verses to the Duke of Burgundy between the fourth and fifth fables of book XII, which the print does not
    // number.
    expect(sectionOf("Comment composerai-je une fable nommée")).toEqual([11, "A Monseigneur le duc de Bourgogne qui avoit demandé à M. de La Fontaine une fable qui fut nommée le Chat et la Souris"]);
    expect(sectionOf("Maître corbeau, sur un arbre perché")).toEqual([0, "II. Le Corbeau et le Renard"]);
  });

  it("opens on the epistle to the Dauphin and closes on the twelfth book's last lesson, without the notes", () => {
    expect(texts[0]).toMatch(/^MONSEIGNEUR,\nS'il y a quelque chose d'ingénieux dans la république des lettres,/);
    expect(texts.at(-1)!.endsWith("Je la présente aux rois, je la propose aux sages\u00A0:\nPar où saurois-je mieux finir\u202F?")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Illustration", "GRANDVILLE", "GARNIER", "FIN DU LIVRE", "TABLE DES FABLES", "ÉPITAPHE", "Jean s'en alla comme il étoit venu", "Note de La Fontaine", "Note des Éditeurs", "Poli pour luisant", "Restes de repas", "Liste des modifications", "Au lecteur", "[1]"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the verse on its lines, with the lines under a title and the stanzas apart", () => {
    expect(passageWith("La cigale, ayant chanté")).toBe(
      "La cigale, ayant chanté\nTout l'été,\nSe trouva fort dépourvue\nQuand la bise fut venue\u00A0:\nPas un seul petit morceau\nDe mouche ou de vermisseau.",
    );
    expect(passageWith("Nenni.")).toContain("n'y suis-je point encore\u202F?\u00A0—\nNenni. —\u00A0M'y voici donc\u202F? —\u00A0Point du tout. —\u00A0M'y voilà\u202F?\u00A0—\nVous n'en approchez point.");
    expect(passageWith("A M. D. M.")).toMatch(/^A M\. D\. M\.\nL'invention des arts étant un droit d'aînesse,\n/);
    expect(passageWith("Imitation de Théocrite")).toMatch(/^Imitation de Théocrite\nA MADAME DE LA MÉSANGÈRE\.\nAimable fille d'une mère\n/);
    expect(passageWith("Prince, l'unique objet")).toMatch(/^A MONSEIGNEUR LE DUC DE BOURGOGNE\.\nPrince, l'unique objet du soin des immortels,\n/);
    expect(passageWith("Laissez dire les sots").endsWith("\nCela décida leur querelle.\n\nLaissez dire les sots\u00A0: le savoir a son prix.")).toBe(true);
    expect(passageWith("Donnoit tantôt contre un marbre")).toContain("Donnoit tantôt contre un marbre,\nContre un passant, contre un arbre\u202F;\n");
    expect(passageWith("Desperat tractata")).toMatch(/faire de bon\u00A0:\nEt quæ\nDesperat tractata nitescere posse relinquit\.\nC'est ce que j'ai fait/);
    expect(passageWith("très-fidèle serviteur")).toMatch(/avec un zèle respectueux,\nVotre très-humble, très-obéissant et très-fidèle serviteur,\nDE LA FONTAINE\.$/);
  });

  it("carries a quotation of several lines on with the guillemet de suite", () => {
    expect(passageWith("Seigneur aventurier")).toContain("«\u202FSeigneur aventurier, s'il te prend quelque envie\n»\u202FDe voir ce que n'a vu nul chevalier errant,\n");
    expect(passageWith("Biaux chires leups")).toMatch(/«\u202FBiaux chires leups, n'écoutez mie\n»\u202FMère tenchent chen fieux qui crie\.\u202F»$/);
    expect(count(all, /^»\u202F/gm)).toBe(11);
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n |\n\n\n/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Je chantois, ne vous déplaise", "connoître", "sacrilége", "paîrai", "Avant l'oût, foi d'animal", "MONSEIGNEUR", "cœur"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "fr"), text).toBe(true);
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the fables, in order", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const raw = stripGutenbergBoilerplate(readFileSync(FILE, "utf8"));
    // Against the file itself: from the epistle to the epitaph, less the pictures, the notes and their calls, the
    // numerals and titles of the fables (the line or two after each numeral), the headings and the books' closing
    // lines.
    const body = raw
      .slice(raw.indexOf("[Illustration: A Monseigneur Le Dauphin]"), raw.indexOf("ÉPITAPHE DE LA FONTAINE"))
      .replace(/^ {2}\[\d+\] [^]*?(?=\n\s*\n)/gm, "")
      .replace(/^\s*\(_Note (?:de La Fontaine|des Éditeurs)\._\)$/gm, "")
      .replace(/\[\d+\]/g, "")
      .replace(/^\s*\[Illustration[^\]]*\]$/gm, "")
      .replace(/^ {2}[IVXL]+\n\n {2}[^\n]+(?:\n {2}[^\n]+)?$/gm, "")
      .replace(/^\s*(?:FIN DU LIVRE \S+\.|PRÉFACE|LA VIE D'ÉSOPE|LE PHRYGIEN|A MONSEIGNEUR LE DAUPHIN|ÉPILOGUE|AVERTISSEMENT|A|MADAME DE MONTESPAN|MONSEIGNEUR LE DUC DE BOURGOGNE|QUI AVOIT DEMANDÉ A M\. DE LA FONTAINE UNE FABLE QUI FUT NOMMÉE|LE CHAT ET LA SOURIS\.)$/gm, "");
    expect(wordsOf(all)).toBe(wordsOf(body));
    const sections = sectionsOf(raw);
    expect(sections.map(({ book: title, label }) => [BOOKS.indexOf(title), label])).toEqual(book.sections);
    for (const [s, { label, blocks }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(blocks.map(({ text }) => text).join(" ")));
    }
  });
});
