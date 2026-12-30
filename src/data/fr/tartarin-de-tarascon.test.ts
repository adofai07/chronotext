// Tartarin de Tarascon, Alphonse Daudet (scripts/works/fr/tartarin-de-tarascon.mjs): checks the built book file
// directly (public/books/tartarin-de-tarascon.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=tartarin-de-tarascon --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "tartarin-de-tarascon";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Errata = [string, string, number][];
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (text: string) => [string, Paragraph[]][];
  novelText: (text: string) => string;
  LABELS: string[];
  EPISODES: { heading: string[]; repeated?: string; chapters: string[][] }[];
  ERRATA: Errata;
  RUNS_ON: string[];
};

/** The Gutenberg file the module pins, as the build caches it (the coverage checks are skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/10687.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 699;
/** The one passage as cut that ends on no sentence: the dedication. */
const DEDICATION = "A MON AMI\nGONZAGUE PRIVAT";
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone, the ligature œ read as the .txt writes it ("oe"). */
const wordsOf = (text: string) => text.replace(/œ/g, "oe").replace(/Œ/g, "OE").replace(/[^\p{L}\p{N}]/gu, "");

describe("Tartarin de Tarascon (tartarin-de-tarascon)", () => {
  it("is one book, the novel with its dedication and epigraph", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Tartarin de Tarascon"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Tartarin de Tarascon",
      englishTitle: "Tartarin of Tarascon",
      language: "fr",
      author: "Alphonse Daudet",
      category: "novels",
      yearLabel: "1872",
    });
    expect(work.description).toMatch(/^Tartarin, rentier de Tarascon nourri de récits de chasse/);
    // A Gutenberg text asks for no credit.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the dedication, the epigraph and the thirty-four chapters of the three episodes, in order", async () => {
    const { LABELS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(LABELS).toHaveLength(36);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    expect(LABELS.slice(0, 3)).toEqual(["Dédicace", "Épigraphe", "Premier épisode, chapitre I. Le jardin du baobab"]);
    expect(LABELS).toContain("Premier épisode, chapitre II. Coup d'œil général jeté sur la bonne ville de Tarascon\u202F; les chasseurs de casquettes");
    expect(LABELS).toContain("Deuxième épisode, chapitre I. La traversée. Les cinq positions de la chéchia. Le soir du troisième jour. Miséricorde");
    expect(LABELS).toContain("Troisième épisode, chapitre VI. Enfin\u202F!...");
    expect(LABELS.at(-1)).toBe("Troisième épisode, chapitre VIII. Tarascon\u202F! Tarascon\u202F!");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the dedication and closes on Tartarin's next tale, without Cerf's apparatus or the page and line numbers", () => {
    expect(texts[0]).toBe(DEDICATION);
    expect(texts[1]).toBe("En France tout le monde\nest un peu de Tarascon.");
    expect(texts[2].startsWith("Ma première visite à Tartarin de Tarascon est restée dans ma vie comme une date inoubliable")).toBe(true);
    expect(texts.at(-1)!.endsWith("«\u202FFigurez-vous, disait-il, qu'un certain soir, en plein Sahara....\u202F»")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["BARRY CERF", "INTRODUCTION", "EXERCISES", "NOTE:", "Page ", "END OF THE TEXT", "Gutenberg", "Wisconsin"]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).not.toMatch(/\[\d+\]/);
  });

  it("runs a paragraph on across a page where the print does", () => {
    expect(passageWith("des bananiers, des palmiers")).toContain("des manguiers, des bananiers, des palmiers, un baobab, des nopals");
    expect(passageWith("Les pas approchaient. Les voix devenaient distinctes")).toBeTruthy();
  });

  it("puts the transcription's misreadings right and keeps Tartarin's own speech", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(27);
    for (const read of ["la casquette au bout du canon", "tout bas les uns", "Branle-bas de combat", "d'un peu trop farouche", "qui ont le diable au corps", "Pas le sou, pas de lions", "qu'on prononce au mouain", "chez l'armurier Costecalde", "Ça ne vaut pas le lion\u202F!", "la partie dure, un scintillement", "Ils étaient là. Déjà Tartarin"]) {
      expect(all, read).toContain(read);
    }
    for (const kept of ["préince", "Teurs", "tron de ler", "autremain"]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/\b(?:an bout|has les|out le|I')|<|  /);
  });

  it("keeps the romances and the dialogue of the two Tartarins on lines of their own", () => {
    expect(passageWith("blanche étoile")).toContain("c'est\u00A0:\nToi, blanche étoile que j'adore\u202F;\nCelle de l'armurier Costecalde\u00A0:\nVeux-tu venir au pays des cabanes\u202F?");
    expect(passageWith("TARTARIN-QUICHOTTE, très exalté")).toMatch(/^TARTARIN-QUICHOTTE, très exalté\u00A0:\nCouvre-toi de gloire, Tartarin\.\nTARTARIN-SANCHO, très calme\u00A0:\nTartarin, couvre-toi de flanelle\./);
    expect(passageWith("Robert, toi que j'aime")).toContain("\nRobert, toi que j'aime\nEt qui reçus ma foi,\nTu vois mon effroi (bis),\nGrâce pour toi-même\nEt grâce pour moi.");
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]{}\u2060-\u2064\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Tartarin", "Bézuquet", "Costecalde", "Bravida", "Barbassou", "Baïa", "Grégory du Monténégro", "cœur", "œil", "bœuf"]) {
      expect(all, kept).toContain(kept);
    }
    expect(all).not.toMatch(/(?:coeur|oeil|boeuf|moeurs|oeuf|choeur|noeud)/);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but the dedication, with French spacing and its quotation marks paired", () => {
    for (const text of texts) {
      if (text !== DEDICATION) expect(endsComplete(text.trim(), "fr"), text).toBe(true);
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novel, in order", async () => {
    const { sectionsOf, EPISODES, ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const raw = stripGutenbergBoilerplate(readFileSync(FILE, "utf8"));
    // Against the file itself, its misreadings put right: from the dedication to "END OF THE TEXT", less the
    // transcribers' note, the page and line numbers, the title and the headings.
    let body = raw.replace(/\r\n?/g, "\n");
    body = body.slice(body.indexOf("A MON AMI\nGONZAGUE PRIVAT"), body.indexOf("\nEND OF THE TEXT\n"));
    body = body.replace(/\nNOTE: Although[\s\S]*?GUTENBERG PROJECT\.\n/, "\n").replace(/\[(?:5|10|15|20|25|30)\]/g, "").replace(/\n\n+Page \d+\.?\n\n+/g, "\n\n");
    body = ERRATA.reduce((text, [printed, read]) => text.replace(printed, read), body).replace(/(?<=[\s(«])I'(?=\p{L})/gu, "l'");
    const headings = new Set(["TARTARIN DE TARASCON", ...EPISODES.flatMap(({ heading, repeated, chapters }) => [...heading, ...(repeated ? [repeated] : []), ...chapters.flat().map((line) => line.trim())])]);
    body = body
      .split("\n")
      .filter((line, i, lines) => !(headings.has(line.trim()) && !(line === "TARTARIN DE TARASCON" && lines[i + 1] === "CAISSE D'ARMES.")) && !/^[IVX]+$/.test(line))
      .join("\n");
    expect(wordsOf(all)).toBe(wordsOf(body));
    const sections = sectionsOf(`${raw}\n`);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs.map((paragraph) => (typeof paragraph === "symbol" ? "" : paragraph.text)).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
  });
});
