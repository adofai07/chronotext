// Contes cruels, Auguste de Villiers de L'Isle-Adam (scripts/works/fr/contes-cruels.mjs): checks the built book file
// directly (public/books/contes-cruels.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=contes-cruels --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a tale's scene, with the space or line
// break between them; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "contes-cruels";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  TALES: [string[], string][];
  sectionsOf: (source: { text: string; html: string }) => { label: string; book: string; paragraphs: Paragraph[] }[];
};

/** The Gutenberg file and the ebook's HTML the module pins, as the build caches them (the coverage checks are skipped without them). */
const FILE = new URL("../../../.cache/gutenberg/62874.txt", import.meta.url);
const HTML = new URL("../../../.cache/web/fr/gutenberg/pg62874-images.html", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1919;
const TITLES = [
  "Les Demoiselles de Bienfilâtre", "Véra", "Vox populi", "Deux augures", "L'Affichage céleste", "Antonie", "La Machine à gloire",
  "Duke of Portland", "Virginie et Paul", "Le Convive des dernières fêtes", "À s'y méprendre !", "Impatience de la foule",
  "Le Secret de l'ancienne musique", "Sentimentalisme", "Le Plus Beau Dîner du monde !", "Le Désir d'être un homme",
  "Fleurs de ténèbres", "L'Appareil pour l'analyse chimique du dernier soupir", "Les Brigands", "La Reine Ysabeau",
  "Sombre récit, conteur plus sombre", "L'Intersigne", "L'Inconnue", "Maryelle", "Le Traitement du docteur Tristan",
  "Conte d'amour", "Souvenirs occultes", "L'Annonciateur",
];
const POEMS = ["I. Éblouissement", "II. L'Aveu", "III. Les Présents", "IV. Au bord de la mer", "V. Réveil", "VI. Adieu", "VII. Rencontre"];
const FIRST = "A Monsieur Théodore de Banville.\nDe la lumière\u202F!...\nDERNIÈRES PAROLES DE GŒTHE.\nPascal nous dit";
const LAST = "au bord de l’Euphrate, en cette clairière dévastée où, pendant la première nuit du monde, se cacha le Serpent.";
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const lettersOf = (text: string) => text.normalize("NFC").replace(/[^\p{L}\p{N}]/gu, "");
/** The file without Gutenberg's boilerplate, and the HTML. */
async function source() {
  const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
  return { text: stripGutenbergBoilerplate(readFileSync(FILE, "utf8")), html: readFileSync(HTML, "utf8") };
}

describe("Contes cruels (contes-cruels)", () => {
  it("is a book for each of the twenty-eight tales", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(TITLES);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Contes cruels",
      englishTitle: "Cruel Tales",
      language: "fr",
      author: "Auguste de Villiers de L'Isle-Adam",
      category: "series-canons",
      yearLabel: "1883",
    });
    expect(work.description).toBe(
      "Des demoiselles de Bienfilâtre à L'Annonciateur, les vingt-huit contes du recueil, de Véra, l'épouse morte que l'amour du comte d'Athol fait revivre, à L'Intersigne et à la Machine à gloire.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("cites each tale by its title, and Conte d'amour by its seven poems", () => {
    const expected = TITLES.flatMap((title, b) => (title === "Conte d'amour" ? POEMS.map((poem) => [b, poem]) : [[b, title]]));
    expect(book.sections).toEqual(expected);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on the first tale's dedication and closes on the Serpent, without the title pages, the table or the notes", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["CALMANN LÉVY", "SIXIÈME ÉDITION", "TABLE", "Corrections", "Au lecteur", "ÉPILOGUE", "N. B.", "Note de l’Éditeur", "SCRIBE pesait"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps each tale's dedication and epigraphs, on lines of their own, and the poems' stanzas", () => {
    expect(passageWith("A Madame la comtesse d’Osmoy.")).toMatch(/^A Madame la comtesse d’Osmoy\.\nLa forme du corps lui est plus essentielle\nque sa substance\.\nLA PHYSIOLOGIE MODERNE\.\nL’Amour est plus fort que la Mort/);
    expect(passageWith("Et que Dieu ne te récompense jamais")).toMatch(/^«\u202FEt que Dieu ne te récompense jamais\ndu bien que tu m’as fait\u202F!\u202F»\nHENRI HEINE, l’Intermezzo\.\nLa Nuit, sur le grand mystère,\nEntr’ouvre ses écrins bleus\u00A0:/);
    expect(all).toContain("Que d’étoiles dans les cieux\u202F!\n\nOn voit ses ombres dormantes");
  });

  it("sets the quotations as the corpus reads them", () => {
    // The epigraph of Le Désir d'être un homme closes both its quotations.
    expect(all).toContain("dire\u00A0: «\u202FVoilà un Homme\u202F!\u202F»\u202F»");
    // A reply of several paragraphs, carried on with the guillemet de suite, opens with « before its dash.
    expect(passageWith("Ne vous semble-t-il pas, mon ami, lui dit-elle")).toContain("«\u202F—\u00A0Ne vous semble-t-il pas, mon ami, lui dit-elle");
    expect(passageWith("Mon cher, n’espère pas me persuader").startsWith("Mon cher, n’espère pas me persuader")).toBe(true);
    // A passage that opens on a guillemet de suite takes no « before it, which would read as an empty quotation.
    expect(passageWith("Les Cieux m’ont refusé les battements divins").startsWith("»\u202FLes Cieux m’ont refusé")).toBe(true);
    expect(all).not.toMatch(/«[\s\u202F]*»/);
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/(?<!\*)\*(?!\*)/);
      expect(text, text).not.toMatch(/[_[\]\u2060-\u2064\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u007F-\u009F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Bienfilâtre", "nécromans", "Mᵉ Lecastelier", "cœur", "en se versant du thé", "dans une caverne", "elle n’est plus celle des hommes"]) expect(all, kept).toContain(kept);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    // Villiers's periods run long: a few are cut at a comma, as the corpus tests allow (0.5% of the passages).
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(Math.floor(AS_CUT * 0.005));
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the tales, in order, less the headings and the footnotes", async () => {
    const { text } = await source();
    const start = text.indexOf("\nCONTES CRUELS\n");
    const body = text.slice(start, text.indexOf("\n\nFIN\n", start)).replace(/\r\n?/g, "\n");
    const letters = lettersOf(texts.join(""));
    let at = 0;
    let notes = 0;
    for (const block of body.split(/\n\s*\n/)) {
      const trimmed = block.trim();
      const l = lettersOf(trimmed.replace(/\[\d+\]/g, ""));
      if (!l) continue;
      if (letters.startsWith(l, at)) at += l.length;
      else if (/^\[\d+\] /.test(trimmed)) notes++;
      else expect(trimmed === "_Note de l’Éditeur._" || !/\p{Ll}/u.test(trimmed), trimmed.slice(0, 80)).toBe(true);
    }
    expect(at).toBe(letters.length);
    expect(notes).toBe(9);
  });

  it.skipIf(!existsSync(FILE) || !existsSync(HTML))("ends a passage at each scene break, which no review's merge crosses", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    let breaks = 0;
    for (const [s, { label, paragraphs }] of sectionsOf(await source()).entries()) {
      const ends = new Set<number>();
      let at = 0;
      for (const [section, , text] of book.passages) if (section === s) ends.add((at += lettersOf(text).length));
      let scene = 0;
      for (const [i, paragraph] of paragraphs.entries()) {
        if (typeof paragraph !== "symbol") scene += lettersOf(paragraph.text).length;
        else {
          expect(ends.has(scene), `${label}: a passage runs across the scene break before paragraph ${i + 1}`).toBe(true);
          breaks++;
        }
      }
    }
    expect(breaks).toBe(41);
  });
});
