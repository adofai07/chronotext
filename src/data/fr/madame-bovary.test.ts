// Madame Bovary, Gustave Flaubert (scripts/works/fr/madame-bovary.mjs): checks the built book file directly
// (public/books/madame-bovary.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=madame-bovary --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "madame-bovary";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (text: string) => [string, Paragraph[]][];
};

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/48359.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2947;
/**
 * The passages as cut that end inside a sentence: none. Flaubert's longest period, the inn at Rouen, is cut where his
 * dash after a semicolon pauses it ("…des commis-voyageurs ; / — bons vieux gîtes…").
 */
const CUT = 0;
/** The novel's first passage and its last, as cut. */
const FIRST = "A\nMARIE-ANTOINE-JULES SENARD\nMEMBRE DU BARREAU DE PARIS\nEX-PRÉSIDENT DE L'ASSEMBLÉE NATIONALE\nET ANCIEN MINISTRE DE L'INTÉRIEUR\nCher et illustre ami,\nPermettez-moi d'inscrire votre nom en tête de ce livre";
const LAST = "Il fait une clientèle d'enfer\u202F; l'autorité le ménage et l'opinion publique le protège. Il vient de recevoir la croix d'honneur.";
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];
/** The sections: the dedication and the chapters of the three parts. */
const LABELS = [
  "Dédicace",
  ...ROMAN.slice(0, 9).map((n) => `Première partie, chapitre ${n}`),
  ...ROMAN.slice(0, 15).map((n) => `Deuxième partie, chapitre ${n}`),
  ...ROMAN.slice(0, 11).map((n) => `Troisième partie, chapitre ${n}`),
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Madame Bovary (madame-bovary)", () => {
  it("is one book, the novel with its dedication", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Madame Bovary"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Madame Bovary",
      englishTitle: "Madame Bovary",
      language: "fr",
      author: "Gustave Flaubert",
      category: "novels",
      yearLabel: "1857",
    });
    expect(work.description).toBe(
      "Mariée à Charles Bovary, médecin de campagne à Tostes puis à Yonville, Emma rêve de la vie des romans, se donne à Rodolphe puis à Léon, s'endette auprès de Lheureux et s'empoisonne à l'arsenic.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the dedication and the thirty-five chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the dedication to Senard and closes on Homais's cross, without the volume's apparatus or the trial", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(passageWith("GUSTAVE FLAUBERT.")).toMatch(/de votre dévouement\.\nGUSTAVE FLAUBERT\.\nParis, 12 avril 1857\.$/);
    expect(passageWith("Nous étions à l'étude")).toMatch(/^Nous étions à l'étude, quand le proviseur entra/);
    for (const left of ["NOTE DE L'ÉDITEUR", "Léon Dierx", "MŒURS DE PROVINCE", "QUANTIN", "FIN DE LA", "RÉQUISITOIRE", "PLAIDOIRIE", "ministère public", "Pinard", "Liste des modifications", "Au lecteur", "[Illustration"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("carries a quotation of several paragraphs or lines on with the guillemet de suite", () => {
    expect(passageWith("Mes chers enfants,")).toMatch(/lut les lignes suivantes\u00A0:\n«\u202FMes chers enfants,\n»\u202FJ'espère que la présente/);
    expect(passageWith("THÉODORE ROUAULT")).toMatch(/^»\u202FJe suis, avec bien des compliments,\n»\u202FVotre tendre père\.\n»\u202FTHÉODORE ROUAULT\.\u202F»\nElle resta quelques minutes/);
    expect(passageWith("Messieurs,\n")).toMatch(/^«\u202FMessieurs,\n»\u202FQu'il me soit permis d'abord/);
    expect(passageWith("Vers six heures, un banquet")).toMatch(/^»\u202FVers six heures, un banquet dressé/);
  });

  it("sets the songs and Rodolphe's signature on lines of their own", () => {
    expect(passageWith("Un soir, t'en souvient-il")).toMatch(/même elle se mit à chanter\u00A0:\nUn soir, t'en souvient-il, nous voguions, etc\.\nSa voix harmonieuse/);
    expect(passageWith("Il chantait une petite chanson")).toContain(
      "en suivant les voitures\u00A0:\nSouvent la chaleur d'un beau jour\nFait rêver fillette à l'amour.\nEt il y avait dans tout le reste",
    );
    expect(passageWith("Pour amasser diligemment")).toContain("béante.\nPour amasser diligemment\nLes épis que la faux moissonne,\nMa Nanette va s'inclinant\nVers le sillon qui nous les donne.");
    expect(passageWith("Il souffla bien fort")).toMatch(/^Il souffla bien fort ce jour-là,\nEt le jupon court s'envola\u202F!\nUne convulsion la rabattit/);
    expect(passageWith("«\u202FVotre ami.\u202F»")).toMatch(/Oui, c'est cela\u202F!\n«\u202FVotre ami\.\u202F»\nIl relut sa lettre\./);
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      // The print's asterisks stand only for a name left out ("par M. de ***").
      expect(text.replace("M. de ***", ""), text).not.toMatch(/[_*[\]\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Charbovari", "Yonville-l'Abbaye", "Homais", "manœuvre", "cœur", "grand'peine"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    expect(passageWith("bons vieux gîtes à balcons")).toMatch(/^—\u00A0bons vieux gîtes à balcons de bois vermoulu,/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novel, in order", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const raw = stripGutenbergBoilerplate(readFileSync(FILE, "utf8"));
    // Against the file itself: from the dedication to the "FIN" that closes the novel, less the headings.
    const start = raw.indexOf("A\n\nMARIE-ANTOINE-JULES SENARD");
    const body = raw.slice(start, raw.indexOf("\nFIN\n", start));
    const headings = /^(?:[IVX]+|MADAME BOVARY|(?:PREMIÈRE|DEUXIÈME|TROISIÈME) PARTIE|FIN DE LA (?:PREMIÈRE|DEUXIÈME) PARTIE\.?)$/gm;
    expect(wordsOf(all)).toBe(wordsOf(body.replace(headings, "")));
    const sections = sectionsOf(raw);
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map(({ text }) => text).join(" ")));
    }
  });
});
