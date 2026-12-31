// Illusions perdues, Honoré de Balzac (scripts/works/fr/illusions-perdues.mjs): checks the built book file directly
// (public/books/illusions-perdues.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=illusions-perdues --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a part, with a space between them (or the
// line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "illusions-perdues";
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
const FILE = new URL("../../../.cache/gutenberg/54723.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 5550;
/** The passages as cut that end inside a sentence, and those that open inside one: Balzac's longest periods, cut at a comma. */
const CUT = 1;
const OPEN = 4;
/** The dedication's first passage, the novel's first passage and its last, as cut. */
const DEDICATION = "A MONSIEUR VICTOR HUGO.\nVous qui, par le privilége des Raphaël et des Pitt, étiez déjà grand poète";
const FIRST = "A l'époque où commence cette histoire, la presse de Stanhope et les rouleaux à distribuer l'encre ne fonctionnaient pas encore dans les petites imprimeries de provinces.";
const LAST = "Il se dit persécuté par les républicains.\n1835-1843.";
/** The sections: the dedication and the three parts. */
const LABELS = ["Dédicace", "Première partie. Les deux poètes", "Deuxième partie. Un grand homme de province à Paris", "Troisième partie. Ève et David"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The paragraphs' text, scene breaks aside. */
const textOf = (paragraphs: Paragraph[]) => paragraphs.flatMap((p) => (typeof p === "symbol" ? [] : [p.text])).join(" ");

describe("Illusions perdues (illusions-perdues)", () => {
  it("is one book, the novel in its three parts with its dedication", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Illusions perdues"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Illusions perdues",
      englishTitle: "Lost Illusions",
      language: "fr",
      author: "Honoré de Balzac",
      category: "novels",
      yearLabel: "1837–1843",
    });
    expect(work.description).toBe(
      "Le jeune poète Lucien de Rubempré quitte Angoulême pour Paris, où le journalisme et la librairie le corrompent, tandis que son ami l'imprimeur David Séchard s'épuise à inventer un papier nouveau.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the dedication and the three parts, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(passageWith("Ni Lucien, ni madame de Bargeton, ni Gentil")).toMatch(/^Ni Lucien, ni madame de Bargeton, ni Gentil/);
    expect(book.passages.find(([section]) => section === 3)![2]).toMatch(/^Le lendemain, Lucien fit viser son passe-port/);
  });

  it("opens on the dedication to Victor Hugo and closes on Balzac's dates, without the volume's matter", () => {
    expect(texts[0].startsWith(DEDICATION)).toBe(true);
    expect(passageWith("Votre sincère admirateur").endsWith("n'en excepte aucune\u202F?\nJe suis heureux, monsieur, de pouvoir me dire ainsi\nVotre sincère admirateur et ami,\nDE BALZAC.")).toBe(true);
    expect(book.passages.find(([section]) => section === 1)![2].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    for (const left of ["Au lecteur", "HUITIÈME VOLUME", "TABLE DES MATIÈRES", "Corrections", "remplacé par «", "Illustration", "MARTINET", "HOUSSIAUX"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the poems, the songs and the documents on lines of their own", () => {
    expect(passageWith("Du sein de ces torrents")).toMatch(/^A ELLE\.\nDu sein de ces torrents de gloire et de lumière,\nOù, sur des sistres d'or, les anges attentifs,\nAux pieds de Jéhova redisent la prière\nDe nos astres plaintifs\u202F;\n\nSouvent un chérubin/);
    expect(passageWith("LA MARGUERITE")).toContain("DEUXIÈME SONNET.\nLA MARGUERITE.\nJe suis la marguerite, et j'étais la plus belle\nDes fleurs dont s'étoilait le gazon velouté.");
    expect(passageWith("ignoble CHARDON")).toContain("Honnit, siffla, railla ce calice vulgaire.\n\nPuis, le maître, en passant, la brisa sans pardon\u202F;");
    expect(passageWith("COMTE SIXTE")).toContain("carte de visite\u00A0:\nLE COMTE SIXTE DU CHATELET\n\nGentilhomme ordinaire de la Chambre du Roi,\nPréfet de la Charente, Conseiller d'Etat.");
    expect(passageWith("Pharmacie de POSTEL")).toMatch(/sur un fond vert\u00A0:\nPharmacie de POSTEL, successeur de CHARDON\.\nLe nom de son père/);
    // The newspaper's ⁂ stays, the print's own mark.
    expect(count(all, /⁂/g)).toBe(4);
  });

  it("sets the two accounts as lines, without the rules and the » for no centimes", () => {
    expect(passageWith("Protêt 12 35")).toMatch(
      /^Principal 1,000\nProtêt 12 35\nCommission à un demi pour cent 5\nCommission de courtage d'un quart p\. cent 2 50\nTimbre de notre retraite et du présent 1 35\nIntérêts et ports de lettres 3\n1,024 20\nChange de place à un et un quart pour 0\/0 sur 1,024 20\. 13 25\n1,037 45\nMille trente-sept francs/,
    );
    expect(passageWith("Compte de retour\u00A0: 1,037 fr. 45 c.")).toMatch(/elle a été copiée\.\nBillet du 30 avril dernier, souscrit par Séchard fils, ordre Lucien de Rubempré \(2 mai\)\. Compte de retour\u00A0: 1,037 fr\. 45 c\.\n\(5 Mai\.\)\n/);
    expect(passageWith("Total 889")).toContain("Arrêt confirmatif du jugement 250\nTotal 889\nBillet du 31 mai 1,037 45\nDénonciation à Lucien 8 75\n1,046 20\n");
    expect(all).not.toMatch(/\d\u202F»|----|====|—-/);
  });

  it("puts in the two closing guillemets the print leaves out, and carries on with » the quotations it reopens with «", () => {
    expect(passageWith("mille choses à vous dire")).toMatch(/mille choses à vous dire\u202F\?\u202F»$/);
    expect(passageWith("aime encore personne")).toContain("surtout quand je n'aime encore personne.\u202F» Lucien ne pensait plus à Camusot.");
    expect(passageWith("Ton ÈVE.")).toContain("»\u202FTon ÈVE.\u202F»");
    expect(all).toContain("»\u202FTon frère,\n»\u202FLUCIEN.\u202F»");
    expect(passageWith("conduit par le travail")).toMatch(/conduit par le travail\.\n»\u202FLUCIEN\.\u202F»$/);
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]{}=\u02BF\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["privilége", "très-redoutable", "collége", "Rubempré", "Ève", "œuvre"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but Balzac's longest periods, cut at a comma, with French spacing and its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    for (const text of cut) expect(text, text).toMatch(/,$/);
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).length).toBeLessThanOrEqual(OPEN);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of each section, in order", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const sections = sectionsOf(stripGutenbergBoilerplate(readFileSync(FILE, "utf8")));
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(textOf(paragraphs)));
    }
  });
});
