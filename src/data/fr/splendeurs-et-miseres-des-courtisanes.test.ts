// Splendeurs et misères des courtisanes, Honoré de Balzac (scripts/works/fr/splendeurs-et-miseres-des-courtisanes.mjs):
// checks the built book file directly (public/books/splendeurs-et-miseres-des-courtisanes.json), so it runs before the
// work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=splendeurs-et-miseres-des-courtisanes --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a part, with a space between them (or the
// line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "splendeurs-et-miseres-des-courtisanes";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  VOLUMES: { gutenberg: number }[];
  sectionsOf: (volumes: string[]) => [string, Paragraph[]][];
};

/** The three Gutenberg files the module pins, as the build caches them (the coverage check is skipped without them). */
const FILES = [60551, 67264, 77519].map((id) => new URL(`../../../.cache/gutenberg/${id}.txt`, import.meta.url));
/** Passages as cut, before any review. */
const AS_CUT = 4652;
/** The passages as cut that open inside a sentence: Balzac's longest periods, cut at a comma. */
const OPEN = 3;
/** The dedication's first passage, the novel's first passage and its last, as cut. */
const DEDICATION = "A S. A. LE PRINCE ALFONSO SERAFINO DI PORCIA.\nLaissez-moi mettre votre nom en tête d’une œuvre essentiellement parisienne et méditée chez vous ces jours derniers.";
const FIRST = "En 1824, au dernier bal de l’Opéra, plusieurs masques furent frappés de la beauté d’un jeune homme";
const LAST = "Après avoir exercé ses fonctions pendant environ quinze ans, Jacques Collin s’est retiré vers 1845.";
/** The sections: the dedication and the four parts. */
const LABELS = [
  "Dédicace",
  "Première partie. Esther heureuse",
  "Deuxième partie. A combien l’amour revient aux vieillards",
  "Troisième partie. Où mènent les mauvais chemins",
  "Quatrième partie. La dernière incarnation de Vautrin",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** The first passage of section `s`. */
const firstOf = (s: number) => book.passages.find(([section]) => section === s)![2];
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The paragraphs' text, scene breaks aside. */
const textOf = (paragraphs: Paragraph[]) => paragraphs.flatMap((p) => (typeof p === "symbol" ? [] : [p.text])).join(" ");

describe("Splendeurs et misères des courtisanes (splendeurs-et-miseres-des-courtisanes)", () => {
  it("is one book, the novel in its four parts with its dedication", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Splendeurs et misères des courtisanes"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Splendeurs et misères des courtisanes",
      englishTitle: "The Splendors and Miseries of Courtesans",
      language: "fr",
      author: "Honoré de Balzac",
      category: "novels",
      yearLabel: "1838–1847",
    });
    expect(work.description).toBe(
      "Sous la soutane de l'abbé Carlos Herrera, le forçat Vautrin pousse Lucien de Rubempré vers un grand mariage, en vendant au baron de Nucingen la courtisane Esther, qui aime Lucien.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the dedication and the four parts, from three volumes, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(firstOf(2)).toMatch(/^Depuis huit jours, Nucingen allait marchander la livraison/);
    expect(firstOf(3)).toMatch(/^Le lendemain, à six heures, deux voitures menées en poste/);
    expect(firstOf(4)).toMatch(/^—\u00A0Qu’y a-t-il, Madeleine\u202F\? dit madame Camusot/);
  });

  it("opens on the dedication to the prince di Porcia and closes on Jacques Collin's retirement, without the volumes' matter", () => {
    expect(texts[0]).toBe(DEDICATION);
    expect(passageWith("Août 1838.")).toMatch(/je vous prie de rappeler\nVotre sincèrement affectionné,\nDE BALZAC\.\nAoût 1838\.$/);
    expect(firstOf(1).startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(passageWith("Paris, mars 1846.")).toMatch(/plus ou moins vrais\.\nParis, mars 1846\.$/);
    for (const left of ["Au lecteur", "LA MAISON NUCINGEN", "UN PRINCE DE LA BOHÊME", "L’INITIÉ", "FIN DU ONZIÈME VOLUME", "TABLE DES MATIÈRES", "Corrections", "remplacé par «", "Illustration", "MARTINET", "HOUSSIAUX"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("leaves out Balzac's footnote on the parricides, with its call", () => {
    expect(passageWith("non culpabilité")).toContain("un verdict de non culpabilité, tandis que dans tel autre");
    expect(all).not.toMatch(/PARRICIDES|circonstances atténuantes|\[1\]/);
  });

  it("keeps the letters, the will and the documents on lines of their own", () => {
    expect(passageWith("Lundi, 13 mai 1830")).toMatch(/signée par celle qu’on croyait la victime d’un crime\.\nESTHER A LUCIEN\.\nLundi, 13 mai 1830\n\(MON DERNIER JOUR, A DIX HEURES DU MATIN\.\)\n«\u202FMon Lucien, je n’ai pas une heure à vivre\./);
    expect(passageWith("GEORGES D’ESTOURNY")).toMatch(/sur ses cartes\u00A0:\nGEORGES D’ESTOURNY\.$/);
    expect(passageWith("CECI EST MON TESTAMENT")).toContain("Voici ce qu’il écrivit.\n»\u202FCECI EST MON TESTAMENT.\n»\u202FA la Conciergerie, ce quinze mai 1830.");
  });

  it("closes the speeches the fourth part's print leaves open, and the duchess's words after the cry they quote", () => {
    expect(passageWith("de l’apoplexie de Pichegru")).toMatch(/l’apoplexie de Pichegru\.\.\.\u202F»$/);
    expect(passageWith("quartier des tantes")).toContain("en faisant un geste de dégoût. —\u00A0«\u202FJe ne mène pas là Votre Seigneurie, dit-il, car c’est le quartier des tantes...\u202F» —\u00A0«\u202FHao\u202F! fit lord Durham, et qu’est-ce\u202F?\u202F» —\u00A0«\u202FC’est le troisième sexe, milord.\u202F»");
    expect(passageWith("trois cent mille francs...")).toContain("vous lègue trois cent mille francs...\u202F» —\u00A0Pauvre\u202F!");
    expect(passageWith("est la vérité...")).toMatch(/Ce que je vous dis est la vérité\.\.\.\u202F» —\u00A0Avec vous, Jacques Collin,/);
    expect(passageWith("plus fort que vous.")).toBe("»\u202FJe tiens l’honneur de trois grandes familles, et vous ne tenez que la vie de trois forçats, reprit Jacques Collin, je suis plus fort que vous.\u202F»");
    expect(passageWith("en vous embrassant...")).toMatch(/l’exemple en vous embrassant\.\.\.\u202F»$/);
    // The print closes the duchess's words and the cry they quote with one mark: the second is put in.
    expect(passageWith("sauvez-moi, et plus jamais")).toMatch(/de la Méditerranée\u00A0: —\u00A0«\u202FMon Dieu\u202F! sauvez-moi, et plus jamais\u202F!\u202F»\u202F»/);
  });

  it("gives Lucien's last letter in both parts that print it, the fourth part's copy in passages of its own", () => {
    const copies = book.passages.filter(([, , text]) => text.includes("Mon cher abbé, je n’ai reçu que des bienfaits de vous"));
    expect(copies.map(([section]) => section)).toEqual([3, 4]);
    expect(copies[1][2]).toMatch(/^A L’ABBÉ CARLOS HERRERA\.\n«\u202FMon cher abbé/);
    // The fourth part's copy runs on from one paragraph into the next, where the third part's ends with its paragraph.
    expect(copies[1][2]).toContain("pour me sauver.\n»\u202FVous m’aviez donné pleinement le droit");
    expect(copies[0][2]).toMatch(/pour me sauver\.\u202F»$/);
    expect(count(all, /grandiose statue du mal et de la corruption/g)).toBe(2);
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length, no passage twice", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]{}=\u02BF\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["long-temps", "complétement", "poëte", "Trompe-la-Mort", "Nucingen", "cœur"]) expect(all, kept).toContain(kept);
    // Not even with other punctuation (the repeats the build would join to a neighbour: repeatKey in scripts/lib/repeats.mjs).
    const key = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    expect(new Set(texts.map(key)).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "fr"), text).toBe(true);
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).length).toBeLessThanOrEqual(OPEN);
  });

  it.skipIf(!FILES.every((file) => existsSync(file)))("keeps every letter of each section, in order", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const sections = sectionsOf(FILES.map((file) => stripGutenbergBoilerplate(readFileSync(file, "utf8"))));
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(textOf(paragraphs)));
    }
  });

  it.skipIf(!FILES.every((file) => existsSync(file)))("ends a passage at each scene break, which no review's merge crosses", async () => {
    // The module marks the passage after a break (`breakBefore`), so that neither review joins it to the one before.
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const sections = sectionsOf(FILES.map((file) => stripGutenbergBoilerplate(readFileSync(file, "utf8"))));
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
    expect(breaks).toBe(2);
  });
});
