// Journal de Eugène Delacroix (scripts/works/fr/journal-de-delacroix.mjs): checks the built book file directly
// (public/books/journal-de-delacroix.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=journal-de-delacroix --no-catalog
// The boundary and placement reviews may later join neighbouring passages of an entry, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "journal-de-delacroix";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Volume = { title: string; gutenberg: number; start: string; end: string; errata: [string, string, number][]; html: { name: string } };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  VOLUMES: Volume[];
  sectionsOf: (sources: { text: string; html: string }[]) => { label: string; book: string; paragraphs: Paragraph[] }[];
  applyErrata: (text: string, errata: [string, string, number][], what: string) => string;
};

/** The Gutenberg files and HTML the module pins, as the build caches them (the coverage checks are skipped without them). */
const FILES = [54020, 54421, 54600].map((id) => new URL(`../../../.cache/gutenberg/${id}.txt`, import.meta.url));
const PAGES = [54020, 54421, 54600].map((id) => new URL(`../../../.cache/web/fr/gutenberg/pg${id}-images.html`, import.meta.url));
const CACHED = [...FILES, ...PAGES].every((file) => existsSync(file));
/** Passages as cut, before any review. */
const AS_CUT = 7099;
/**
 * The passages as cut that end on no sentence's mark: the accounts, whose lines end on a sum ("13 fr. 50"), and a
 * long period or two cut at a comma.
 */
const CUT = 30;
/** The three volumes, one book each. */
const BOOKS = ["Tome premier", "Tome deuxième", "Tome troisième"];
/** The sections: the years as headed, and the two notebooks of 1832. */
const SECTIONS: [number, string][] = [
  ...["1822", "1823", "1824", "1825", "1830", "Voyage au Maroc", "Voyage en Espagne", "1834", "1840", "1843", "1844", "1846", "1847", "1849", "1850"].map((label) => [0, label] as [number, string]),
  ...["1850", "1851", "1852", "1853", "1854"].map((label) => [1, label] as [number, string]),
  ...["1855", "1856", "1857", "1858", "1859", "1860", "1861", "1862", "1863"].map((label) => [2, label] as [number, string]),
];
const FIRST = "Louroux, mardi 3 septembre 1822. —\u00A0Je mets à exécution le projet formé tant de fois d'écrire un journal.";
const LAST = "Beaucoup ont l'œil faux ou inerte\u202F; ils voient littéralement les objets, mais l'exquis, non.";
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Journal de Eugène Delacroix (journal-de-delacroix)", () => {
  it("is the three volumes, one book each, cited by year", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(BOOKS);
    expect(book.sections).toEqual(SECTIONS);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Journal de Eugène Delacroix",
      englishTitle: "The Journal of Eugène Delacroix",
      language: "fr",
      author: "Eugène Delacroix",
      category: "memoirs-letters",
      yearLabel: "1893–1895",
    });
    expect(work.description).toBe(
      "De 1822 à 1863, le peintre note ses journées de travail, ses tableaux et ses comptes, ses lectures, la musique de Chopin et de Mozart, ses voyages au Maroc et en Espagne, et ses pensées sur la couleur et sur le beau.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("opens on the first entry and closes on the last, without Flat's study, the notes or the tables", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["ÉTUDE SUR LE MAITRE", "Paul FLAT", "Catalogue Robaut", "Corresp.", "FIN DU TOME", "TABLE", "[Illustration", "Fac-similé", "dernière des notes"]) {
      expect(all, left).not.toContain(left);
    }
    // The calls of the footnotes go with them ("Lisette[2]", "1822 [1].--").
    expect(all).not.toMatch(/\[\d+\]/);
  });

  it("keeps the accounts on their lines, without the marks of their columns", () => {
    expect(passageWith("A Provost, environ")).toBe("A Provost, environ............................ 8 fr.\nA Émilie Robert, aujourd'hui.................. 12 fr.");
    expect(passageWith("Hommes jouant aux échecs")).toMatch(/\n—\u00A0Weill a emporté ce matin\u00A0:\nL'Odalisque, et m'a donné 200 fr\.\nHommes jouant aux échecs 200\nHomme dévoré par le lion 500\n—\u00A0\(Lefebvre\)\n/);
    expect(passageWith("Marchand d'oranges")).toMatch(/^Vue de Tanger\.+\nMarchand d'oranges\.+ 1\.500\nSaint Thomas\.+\nLa Fiancée d'Abydos\.+\n/);
    expect(passageWith("pour le Maréchal marocain")).toContain("pour le Maréchal marocain.... 800\n1er marché avec Weill\u00A0:");
  });

  it("puts right the transcription's slips, read against the printing", () => {
    expect(passageWith("le petit Samaritain pour")).toMatch(/le petit Samaritain pour Beugniet\. Le matin, trouvé à peu près sur la toile la composition du plafond de l'Hôtel de ville\.$/);
    expect(passageWith("Revoir l'ouvrage de Cochin")).toMatch(/français et étrangers\.$/);
    expect(passageWith("se lave les pieds")).toContain("La Femme qui se lave les pieds, paysage de Tanger.");
    expect(passageWith("1er jour. Ahïn-El-Daliah")).toMatch(/^5 mars 1832\. —\u00A0/);
    expect(passageWith("Travaillé à la petite Fiancée d'Abydos")).toMatch(/Fiancée d'Abydos\.\nà l'Ugolin\.\nà la Desdémone\.\nà Lady Macbeth\./);
    expect(passageWith("jamais mouché la chandelle")).toContain("vous n'avez donc jamais mouché la chandelle avec vos doigts\u202F!\u202F»");
    expect(passageWith("Déjà le 9")).toContain("Dimanche 9 mai. —\u00A0Déjà le 9\u202F!");
    expect(passageWith("Homme qui raccommodait")).toContain("sous le bras. —\u00A0Homme qui raccommodait");
    expect(all).not.toMatch(/—\s*>|\s-\p{L}/u);
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      // The one bracket of the journal's own is a date it adds ("Cette réflexion [au 20 février]").
      expect(text.replace("[au 20 février]", ""), text).not.toMatch(/[_[\]{}\u2060-\u2064\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["œuvre", "cœur", "Chopin", "Mme Sand", "Ingres", "Rubens", "Champrosay"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but the accounts, with French spacing and its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(count(text, /"/g), text).toBe(0);
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!CACHED)("keeps every letter of the journal, in order", async () => {
    const module = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const sources = FILES.map((file, v) => ({ text: stripGutenbergBoilerplate(readFileSync(file, "utf8")), html: readFileSync(PAGES[v], "utf8") }));
    const sections = module.sectionsOf(sources);
    expect(sections.map(({ book: title, label }) => [BOOKS.indexOf(title), label])).toEqual(SECTIONS);
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const words = paragraphs.flatMap((p) => (typeof p === "symbol" ? [] : [p.text])).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(words));
    }
    // Against each file itself (its footnotes' calls gone, its errata applied): every passage's letters run on in it,
    // in order, what lies between them being headings, footnotes, rows of asterisks and the editors' study.
    for (const [v, volume] of module.VOLUMES.entries()) {
      const raw = sources[v].text.replace(/\r\n?/g, "\n");
      const body = module.applyErrata(raw.slice(raw.indexOf(volume.start), raw.indexOf(volume.end)).replace(/[ \t]*\n?[ \t]*\[\d+\]/g, "").replace(/^\[Illustration[^\]]*\]\n/gm, ""), volume.errata, ID);
      const letters = wordsOf(body).toLowerCase();
      let at = 0;
      for (const [section, , text] of book.passages.filter(([section]) => book.sections[section][0] === v)) {
        const want = wordsOf(text).toLowerCase();
        const found = letters.indexOf(want, at);
        expect(found, `${book.sections[section][1]}: ${text.slice(0, 60)}`).toBeGreaterThanOrEqual(0);
        at = found + want.length;
      }
    }
  });
});
