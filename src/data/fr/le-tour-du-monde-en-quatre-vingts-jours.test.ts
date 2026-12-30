// Le Tour du monde en quatre-vingts jours, Jules Verne (scripts/works/fr/le-tour-du-monde-en-quatre-vingts-jours.mjs):
// checks the built book file directly (public/books/le-tour-du-monde-en-quatre-vingts-jours.json), so it runs before
// the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=le-tour-du-monde-en-quatre-vingts-jours --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-tour-du-monde-en-quatre-vingts-jours";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  TITLES: string[];
  sectionsOf: (body: string) => [string, string[]][];
};

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/46541.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1913;
/** The novel's first passage and its last, as cut. */
const FIRST =
  "En l'année 1872, la maison portant le numéro 7 de Saville-row, Burlington Gardens, —\u00A0maison dans laquelle Shéridan mourut en 1814, —\u00A0était habitée par Phileas Fogg, esq.,";
const LAST = "En vérité, ne ferait-on pas, pour moins que cela, le Tour du Monde\u202F?";
/** The two passages that end inside a sentence: two long ones, cut at a comma. */
const CUT = ["la ville fortifiée de Buxar,", "quelques femmes peu jolies,"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Le Tour du monde en quatre-vingts jours (le-tour-du-monde-en-quatre-vingts-jours)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Tour du monde en quatre-vingts jours"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Tour du monde en quatre-vingts jours",
      englishTitle: "Around the World in Eighty Days",
      language: "fr",
      author: "Jules Verne",
      category: "novels",
      yearLabel: "1873",
    });
    expect(work.description).toBe(
      "Du pari conclu au Reform-Club jusqu'au retour à Londres, le voyage de Phileas Fogg et de Passepartout autour du monde en quatre-vingts jours, poursuivis par l'inspecteur Fix.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the thirty-seven chapters in order, each cited by its number and its title", async () => {
    const { TITLES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(TITLES).toHaveLength(37);
    const numerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
    const roman = (n: number) => "X".repeat(Math.floor(n / 10)) + (n % 10 ? numerals[(n % 10) - 1] : "");
    const labels = TITLES.map((title, i) => `Chapitre ${roman(i + 1)}. ${title}`);
    expect(book.sections.map(([, label]) => label.replace(/\u202F/g, " ").replace(/ ([?!;])/g, "$1"))).toEqual(labels);
    expect(book.sections[0][1]).toBe("Chapitre I. Dans lequel Phileas Fogg et Passepartout s'acceptent réciproquement, l'un comme maître, l'autre comme domestique");
    expect(book.sections[34][1]).toBe("Chapitre XXXV. Dans lequel Passepartout ne se fait pas répéter deux fois l'ordre que son maître lui donne");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(36);
  });

  it("opens on Saville-row and closes on the last question, without the edition's apparatus", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FIN", "TABLE DES MATIÈRES", "Corrections", "Au lecteur", "Illustration", "planisphère", "GAUTHIER-VILLARS", "Gauthier-Villars"]) {
      expect(all, left).not.toContain(left);
    }
    // Verne's footnote on the salaries of India goes with its call.
    expect(all).not.toContain("Le traitement des fonctionnaires civils");
    expect(passageWith("brigadiers à 60,000")).toContain("sous-lieutenants à 7,000 francs, brigadiers à 60,000, généraux à 100,000.");
  });

  it("sets the itinerary, the telegram, the notebook, the poster and the dates on lines of their own", () => {
    expect(passageWith("De Suez à Bombay, paquebot 13 ——")).toContain(
      "De Londres à Suez par le Mont-Cenis et Brindisi, railways et paquebots 7 jours.\nDe Suez à Bombay, paquebot 13 ——\nDe Bombay à Calcutta, railway 3 ——\n" +
        "De Calcutta à Hong-Kong (Chine), paquebot 13 ——\nDe Hong-Kong à Yokohama (Japon), paquebot 6 ——\nDe Yokohama à San-Francisco, paquebot 22 ——\n" +
        "De San-Francisco à New-York, railroad 7 ——\nDe New-York à Londres, paquebot et railway 9 ——\nTotal 80 jours.",
    );
    expect(passageWith("Suez à Londres.")).toContain(
      "ainsi conçue\u00A0:\n«\u202FSuez à Londres.\n»\u202FRowan, directeur police, administration centrale, Scotland place.\n" +
        "»\u202FJe file voleur de Banque, Phileas Fogg. Envoyez sans retard mandat d'arrestation à Bombay (Inde anglaise).\n»\u202FFIX, détective.\u202F»\nL'effet de cette dépêche",
    );
    expect(passageWith("Quitté Londres, mercredi 2 octobre")).toContain(
      "les notes suivantes\u00A0:\n«\u202FQuitté Londres, mercredi 2 octobre, 8 heures 45 soir.\n»\u202FArrivé à Paris, jeudi 3 octobre, 7 heures 20 matin.\n",
    );
    expect(passageWith("Total des heures dépensées")).toContain("»\u202FTotal des heures dépensées\u00A0: 158 1/2, soit en jours\u00A0: 6 jours 1/2.\u202F»");
    expect(passageWith("TROUPE JAPONAISE ACROBATIQUE")).toContain(
      "libellée en anglais\u00A0:\nTROUPE JAPONAISE ACROBATIQUE\nDE\nL'HONORABLE WILLIAM BATULCAR\nDERNIÈRES REPRÉSENTATIONS\n" +
        "Avant leur départ pour les États-Unis d'Amérique\nDES\nLONGS-NEZ-LONGS-NEZ\nSous l'invocation directe du dieu Tingou.\nGRANDE ATTRACTION\u202F!\n«\u202FLes États-Unis",
    );
    expect(passageWith("21 décembre, samedi, Liverpool")).toContain(
      "Sur la ligne qui portait ces mots\u00A0:\n«\u202F21 décembre, samedi, Liverpool,\u202F»\nil ajouta\u00A0:\n«\u202F80e jour, 11 h. 40 du matin,\u202F»\net il attendit.",
    );
    // The praise of Aouda is a paragraph of the text.
    expect(passageWith("Sa luisante chevelure")).toContain("il s'exprime ainsi\u00A0: «\u202FSa luisante chevelure, régulièrement divisée en deux parts, encadre");
  });

  it("puts right two quotations, each closing with its own mark", () => {
    // The print closes the exchange and the "mal donne" it ends on with one mark: the second is put in.
    expect(passageWith("mal donne")).toContain("car il y a «\u202Fmal donne.\u202F»\u202F» Andrew Stuart reprit les cartes");
    // The question carries on into the next two lines: a passage that ends after it closes it, as at any cut.
    expect(passageWith("Maintenant ce navire")).toMatch(/«\u202FMaintenant ce navire m'appartient\u202F\?(?:\u202F»$| —\u00A0Certes)/);
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["complétement", "très-sérieusement", "roi-poëte", "Indous"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but two long ones cut at a comma, with French spacing and its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr")).map((text) => text.slice(-CUT[0].length - 20))).toHaveLength(CUT.length);
    for (const end of CUT) expect(texts.some((text) => text.endsWith(end)), end).toBe(true);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
    // French spacing, set at load: a narrow no-break space before ? ! ; » and after «, a no-break one before :.
    expect(all).toContain("«\u202FIl faut avouer, monsieur Ralph, reprit-il,");
    expect(all).not.toMatch(/[^\u202F\s«?!][?!;»]|[^\u00A0\s\d]:(?!\d)/);
    expect(all).toContain("—\u00A0Englishman\u202F!! répondit l'autre. —\u00A0Nous nous retrouverons\u202F!");
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novel, in order", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const sections = sectionsOf(stripGutenbergBoilerplate(readFileSync(FILE, "utf8")));
    expect(sections).toHaveLength(37);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      expect(book.sections[s][1]).toBe(label);
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.join(" ")));
    }
  });
});
