// Une saison en enfer, Arthur Rimbaud (scripts/works/fr/une-saison-en-enfer.mjs): checks the built book file directly
// (public/books/une-saison-en-enfer.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=une-saison-en-enfer --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a piece, with a space between them (or the
// line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "une-saison-en-enfer";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (text: string) => [string, Paragraph[]][];
};

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/56668.txt", import.meta.url);
/** Passages as cut, before any review: fewer than 250, a short work (SHORT_WORKS). */
const AS_CUT = 193;
/** The nine pieces, the first by its opening words. */
const LABELS = [
  "«\u202FJadis, si je me souviens bien…\u202F»",
  "Mauvais sang",
  "Nuit de l'enfer",
  "Délires I. Vierge folle. L'Époux infernal",
  "Délires II. Alchimie du verbe",
  "L'Impossible",
  "L'Éclair",
  "Matin",
  "Adieu",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Une saison en enfer (une-saison-en-enfer)", () => {
  it("is one book, a short work of nine pieces", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Une saison en enfer"]);
    // A short work: at least 100 passages as cut, and the reviews may join at most 60% of them.
    expect(AS_CUT).toBeGreaterThanOrEqual(100);
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Une saison en enfer",
      englishTitle: "A Season in Hell",
      language: "fr",
      author: "Arthur Rimbaud",
      category: "plays-epics",
      yearLabel: "1873",
    });
    expect(work.description).toBe(
      "Neuf proses où un damné raconte sa saison en enfer, son sang païen, les délires de la Vierge folle et de l'Époux infernal et l'alchimie du verbe, avant de vouloir être absolument moderne.",
    );
    // A Gutenberg text asks for no credit, and the text was read against the print.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the nine pieces, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on « Jadis » and closes on the date, without the title page or the table", () => {
    // The print opens the first piece with a « it never closes: grouping closes it at the end of the first passage.
    expect(texts[0]).toBe("«\u202FJadis, si je me souviens bien, ma vie était un festin où s'ouvraient tous les cœurs, où tous les vins coulaient.\u202F»");
    expect(texts.at(-1)!.endsWith("et il me sera loisible de posséder la vérité dans une âme et un corps.\navril-août, 1873.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(2);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(98);
    for (const left of ["ARTUR", "Prix", "POOT", "TABLE", "Free Literature", "Gallica", "* * *"]) expect(all, left).not.toContain(left);
  });

  it("reads as the print, its two misprints corrected", () => {
    for (const read of ["l'amour du sacrilége\u202F;", "poëtes et visionnaires", "Écoutez\u202F!.....", "Je suis veuve... —\u00A0J'étais veuve", "la clef du festin", "la domesticité mène trop loin", "le reconfort d'une bastonnade", "Assez\u202F! Voici la punition", "j'aurai pu faire de bonnes camarades", "rhythmes naïfs", "un sombre ciel"]) {
      expect(all, read).toContain(read);
    }
    for (const left of ["sacrilège", "poètes", "le clef", "domesticité même", "veuve...\u202F»"]) expect(all, left).not.toContain(left);
  });

  it("sets the poems of Alchimie du verbe on their lines, with their titles and stanzas", () => {
    expect(passageWith("Loin des oiseaux")).toBe(
      "Loin des oiseaux, des troupeaux, des villageoises,\nQue buvais-je, à genoux dans cette bruyère\nEntourée de tendres bois de noisetiers,\nDans un brouillard d'après-midi tiède et vert\u202F?\n\nQue pouvais-je boire dans cette jeune Oise,\n—\u00A0Ormeaux sans voix, gazon sans fleurs, ciel couvert\u202F!\u00A0—\nBoire à ces gourdes jaunes, loin de ma case\nChérie\u202F? Quelque liqueur d'or qui fait suer.\n\nJe faisais une louche enseigne d'auberge.\n—\u00A0Un orage vint chasser le ciel. Au soir\nL'eau des bois se perdait sur les sables vierges,\nLe vent de Dieu jetait des glaçons aux mares\u202F;\n\nPleurant, je voyais de l'or — et ne pus boire.\u00A0—",
    );
    expect(passageWith("CHANSON DE LA PLUS HAUTE TOUR")).toMatch(/dans d'espèces de romances\u00A0:\nCHANSON DE LA PLUS HAUTE TOUR\.\nQu'il vienne, qu'il vienne,\nLe temps dont on s'éprenne\.\n\nJ'ai tant fait patience\n/);
    expect(passageWith("FAIM.")).toMatch(/(?:^|\n)FAIM\.\nSi j'ai du goût, ce n'est guère\nQue pour la terre et les pierres\./);
  });

  it("carries the Vierge folle's confession on with the guillemet de suite", () => {
    expect(passageWith("Écoutons la confession")).toMatch(/^Écoutons la confession d'un compagnon d'enfer\u00A0: «\u202FÔ divin Époux, mon Seigneur,/);
    expect(passageWith("Enfin, faisons cette confidence")).toMatch(/^»\u202FEnfin, faisons cette confidence/);
    expect(count(all, /(?:^|[ \n])»\u202F/g)).toBeGreaterThanOrEqual(15);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n |\n\n\n/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Il faut être absolument moderne.", "très-certain", "Elle est retrouvée\u202F!", "cœur"]) expect(all, kept).toContain(kept);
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

  it.skipIf(!existsSync(FILE))("keeps every letter of the work, in order", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const raw = stripGutenbergBoilerplate(readFileSync(FILE, "utf8"));
    // Against the file itself: from the row of asterisks to the table, less the headings, with the errata's letters.
    const body = raw
      .slice(raw.indexOf("* * * * *"), raw.search(/^ {4}TABLE$/m))
      .replace(/^(?:MAUVAIS SANG|NUIT DE L'ENFER|DÉLIRES|I|II|VIERGE FOLLE|L'ÉPOUX INFERNAL|ALCHIMIE DU VERBE|L'IMPOSSIBLE|L'ÉCLAIR|MATIN|ADIEU)$/gm, "")
      .replace("sacrilège", "sacrilége")
      .replace("poètes", "poëtes")
      .replace("le clef", "la clef")
      .replace("domesticité même", "domesticité mène");
    expect(wordsOf(all)).toBe(wordsOf(body));
    const sections = sectionsOf(raw);
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs.map((paragraph) => (typeof paragraph === "symbol" ? "" : paragraph.text)).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
  });

  it.skipIf(!existsSync(FILE))("ends a passage at each of the print's rules, which no review's merge crosses", async () => {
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
          expect(ends.has(scene), `${label}: a passage runs across the rule before paragraph ${i + 1}`).toBe(true);
          breaks++;
        }
      }
    }
    expect(breaks).toBe(14);
  });
});
