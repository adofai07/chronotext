// La Cousine Bette, Honoré de Balzac (scripts/works/fr/la-cousine-bette.mjs): checks the built book file directly
// (public/books/la-cousine-bette.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-cousine-bette --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "la-cousine-bette";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] } };

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/74126.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 3738;
/** The passages as cut that end inside a sentence: the longest periods, cut at a comma. */
const CUT = 1;
/** The novel's first passage and its last, as cut. */
const FIRST =
  "A DON MICHELE ANGELO CAJETANI, PRINCE DE TÉANO.\nCe n’est ni au prince romain, ni à l’héritier de l’illustre maison de Cajetani qui a fourni des papes à la Chrétienté, c’est au savant commentateur de Dante que je dédie ce petit fragment d’une longue histoire.";
const LAST =
  "—\u00A0Les ancêtres peuvent s’opposer au mariage de leurs enfants, mais les enfants ne peuvent pas empêcher les folies des ancêtres en enfance, dit maître Hulot à maître Popinot, le second fils de l’ancien ministre du commerce, qui lui parlait de ce mariage.";
/** The five stages of the story, which cite the passages. */
const STAGES = ["Début", "Première partie", "Milieu", "Dernière partie", "Fin"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("La Cousine Bette (la-cousine-bette)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["La Cousine Bette"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "La Cousine Bette",
      englishTitle: "Cousin Bette",
      language: "fr",
      author: "Honoré de Balzac",
      category: "novels",
      yearLabel: "1847",
    });
    expect(work.description).toBe(
      "Dans le Paris de la monarchie de Juillet, Lisbeth Fischer, la parente pauvre des Hulot, se venge de sa famille en livrant le baron, libertin sans frein, à la rapace Valérie Marneffe.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("is cited by the five stages of the story, in order", () => {
    expect(book.sections).toEqual(STAGES.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(STAGES.length - 1);
  });

  it("opens on the dedication of Les Parents pauvres and closes on Victorin's word on his father's marriage", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(passageWith("De votre affectionné serviteur")).toMatch(/des PARENTS PAUVRES\nDe votre affectionné serviteur,\nDE BALZAC\.\nParis, août-septembre 1846\.\nVers le milieu du mois de juillet/);
    for (const left of ["PREMIER ÉPISODE", "LE PÈRE PRODIGUE", "LES PARENTS PAUVRES.", "DEUXIÈME ÉPISODE", "Illustration", "(LA COUSINE BETTE.)", "MADAME MARNELLE", "Disponible dans le volume", "Note de transcription", "gutenberg.org"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the letters, notices and verses apart, each line a line, a signature with its letter", () => {
    expect(passageWith("WENCESLAS\u202F!\u202F»")).toMatch(/au dernier des Steinbock\u202F!\n»\u202FWENCESLAS\u202F!\u202F»\nMademoiselle Fischer/);
    expect(passageWith("Ton camarade, STIDMANN")).toMatch(/et qui n’est que\n»\u202FTon camarade, STIDMANN\.\u202F»\nP\. S\. «\u202FJ’ai dit au prince/);
    expect(passageWith("Votre humble servante")).toMatch(/comme toujours,\n»\u202FMadame la baronne,\n»\u202FVotre humble servante,\n»\u202FJ\. M\.\u202F»$/);
    expect(passageWith("RELACHE PAR INDISPOSITION.")).toMatch(/ce mot sacramentel\u00A0:\nRELACHE PAR INDISPOSITION\.$/);
    expect(passageWith("C’est Vénus tout entière")).toMatch(/et dit\u00A0:\nC’est Vénus tout entière à sa proie attachée\.$/);
    expect(passageWith("Cet esclave est venu")).toMatch(/\n\. \. \. \. Cet esclave est venu,\nIl a montré son ordre, et n’a rien obtenu\.$/);
    expect(passageWith("CABINET D’AFFAIRES.")).toContain("et sur la porte\u00A0:\nCABINET D’AFFAIRES.");
    expect(passageWith("Alger, le...")).toMatch(/\nA Son Excellence le président du conseil\.\n\(CONFIDENTIELLE\.\)\nAlger, le\.\.\.\n«\u202FMon cher prince,/);
    // The newspaper items follow one another, each a paragraph on a line, without the rows of asterisks between them.
    expect(all).not.toMatch(/\*/);
  });

  it("closes the conversation the print leaves open, as Wikisource's transcription does, and no others", () => {
    expect(all).toContain("il est temps de prendre un bâton de vieillesse.\u202F» La cousine Bette avait regardé fixement la baronne");
    // The two the print leaves open at the end of their paragraphs, closed where their passage ends.
    expect(passageWith("la preuve, c’est l’amoureux")).toMatch(/c’est l’amoureux, avait dit Hortense\.\u202F»$/);
    expect(passageWith("soixante-douze...\u202F»")).toContain("en s’interrompant, soixante-douze...\u202F»");
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*=[\]{}\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Lisbeth", "Hulot", "madame Marneffe", "Wenceslas", "long-temps", "Saint-Siége", "Finis Poloniæ"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but the longest periods, with French spacing and its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    for (const text of cut) expect(text, text).toMatch(/,(?:\u202F»)?$/);
    // Crevel's speech, which Lisbeth reports in « » inside her own, is longer than a card: where its passages part, both
    // quotations are closed and reopened.
    expect(passageWith("Avec Valérie pour femme")).toMatch(/que veut vendre madame de Serizy\.\u202F»\u202F»$/);
    expect(passageWith("Je serai Crevel de Presles")).toMatch(/^«\u202F«\u202FJe serai Crevel de Presles,.*le philanthrope\u202F\?\u202F»\u202F»$/);
    expect(passageWith("Je suis un homme, moi")).toMatch(/^«\u202F«\u202FD’ailleurs, j’ai rendu mes comptes/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novel, in order, as the transcription has it", () => {
    const lines = readFileSync(FILE, "utf8").replace(/\r/g, "").split("\n");
    const from = lines.findIndex((line) => line.trim() === "A DON MICHELE ANGELO CAJETANI, PRINCE DE TÉANO.");
    const to = lines.findIndex((line, i) => i > from && line.trim() === "DEUXIÈME ÉPISODE.");
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    const source = lines
      .slice(from, to)
      .join("\n")
      // The plates and their captions, the transcribers' note and its call, the headings over the novel.
      .replace(/\[Illustration[^\]]*\]/g, "")
      .replace(/^ *\[\*\] Disponible[^\n]*\n[^\n]*\(Note de transcription\.\)$/gm, "")
      .replaceAll("[*]", "")
      .replace(/^ *(?:PREMIER ÉPISODE|LA COUSINE BETTE|PREMIÈRE PARTIE|LE PÈRE PRODIGUE)\.$/gm, "");
    expect(source).not.toMatch(/Illustration|Disponible|\[/);
    expect(wordsOf(all)).toBe(wordsOf(source));
  });
});
