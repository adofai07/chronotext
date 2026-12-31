// Histoire de ma vie, George Sand (scripts/works/fr/histoire-de-ma-vie.mjs): checks the built book file directly
// (public/books/histoire-de-ma-vie.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=histoire-de-ma-vie --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them,
// never across a scene break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "histoire-de-ma-vie";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number][];
  ROOT_REVID: number;
  MISPRINTS: [string, string, number][];
  ERRATA: [string, string, string, string][];
  sectionsOf: (pages: { root: { html: string }; chapters: { html: string }[] }) => { label: string; book: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 13140;
const VOLUMES = ["Tome premier", "Tome deuxième", "Tome troisième", "Tome quatrième"];
const PARTS: [string, number][] = [
  ["Première partie", 14],
  ["Deuxième partie", 16],
  ["Troisième partie", 14],
  ["Quatrième partie", 15],
  ["Cinquième partie", 13],
];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI"];
const LABELS = [...PARTS.flatMap(([part, chapters]) => ROMAN.slice(0, chapters).map((numeral) => `${part}, chapitre ${numeral}`)), "Conclusion"];
/** The first chapter of each volume. */
const FIRST_OF_VOLUME = ["Première partie, chapitre I", "Deuxième partie, chapitre V", "Troisième partie, chapitre VIII", "Quatrième partie, chapitre X"];
const LAST = "où la charité envers tous nous commande de marcher.\n14 juin 1855.";
/** The rendered pages as the build caches them (the coverage check is skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
const page = (revid: number) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string });
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
const MODULE = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
const HAVE = [MODULE.ROOT_REVID, ...MODULE.PAGES.map(([, revid]) => revid)].every((revid) => existsSync(cached(revid)));

describe("Histoire de ma vie (histoire-de-ma-vie)", () => {
  it("is four books, the print's volumes", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(VOLUMES);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", () => {
    expect(MODULE.default).toMatchObject({
      id: ID,
      title: "Histoire de ma vie",
      englishTitle: "Story of My Life",
      language: "fr",
      author: "George Sand",
      category: "memoirs-letters",
      yearLabel: "1854–1855",
    });
    expect(MODULE.default.description).toMatch(/^Des lettres de son père, l'officier Maurice Dupin/);
    expect(MODULE.default.credit).toBeUndefined();
    expect(MODULE.default.caution).toBeUndefined();
    expect(MODULE.default.format).toBeUndefined();
  });

  it("has the chapters of the five parts and the Conclusion, in order, each volume opening on its first chapter", () => {
    expect(book.sections.map(([, label]) => label)).toEqual(LABELS);
    const volumes = book.sections.map(([b]) => b);
    for (const [v, first] of FIRST_OF_VOLUME.entries()) expect(volumes[LABELS.indexOf(first)], first).toBe(v);
    expect(volumes.every((b, i) => i === 0 || b === volumes[i - 1] || b === volumes[i - 1] + 1)).toBe(true);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on Sand's epigraph and closes on the Conclusion's date", () => {
    expect(texts[0].startsWith("Charité envers les autres\u202F;\nDignité envers soi-même\u202F;\nSincérité devant Dieu.\nTelle est l’épigraphe du livre que j’entreprends\n15 avril 1847.")).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the summaries, the parts' titles, the closing lines and the publisher's Appendice", () => {
    for (const left of ["Pourquoi ce livre ? — C’est un devoir", "HISTOIRE D’UNE FAMILLE", "FIN DU DEUXIÈME VOLUME", "FIN DE LA TROISIÈME PARTIE", "Louis Ulbach", "L’Éditeur de ces Mémoires", "CONCLUSION", "Calmann"]) {
      expect(all, left).not.toContain(left);
    }
    // Sand's own headings over the letters she copies stay.
    expect(texts.filter((text) => text.split("\n").includes("LETTRES DE 1794"))).toHaveLength(1);
    // Chapter VII of the fifth part, which the page before also runs into, is there once.
    expect(passageWith("J’ai dit précédemment qu’après mon retour d’Italie, 1834")).toBeTruthy();
  });

  it("puts right the transcription's departures from the print, and gives très its hyphen as the print does", () => {
    expect(MODULE.ERRATA.length).toBe(35);
    expect(passageWith("à la date du 19 octobre 1748, ledit extrait contenant")).toBeTruthy();
    expect(passageWith("c’est-à-dire qu’elle voulut un divertissement complet")).toBeTruthy();
    expect(passageWith("égoïsmes complétement barbares")).toBeTruthy();
    expect(passageWith("«\u202FIl m’a fort ennuyé, et je ne l’ai jamais blessé")).toMatch(/^«\u202FIl m’a fort ennuyé/);
    expect(passageWith("propreté parfaite, nous l’avons visité")).toBeTruthy();
    for (const left of ["possessions d’icelui", "Saint-Gervais et Saint-Protais", "le Sieur de Montglas", "la Dauphine, fille", "c’est à-dire", "c’est-à dire", "c’est à dire"]) expect(all, left).not.toContain(left);
    expect(all.match(/\btrès-/g)!.length).toBeGreaterThan(650);
    expect(all.match(/\btrès /g) ?? []).toHaveLength(6);
    expect(passageWith("je le crois très-vide")).toBeTruthy();
  });

  it("takes the misprints the transcription corrects", () => {
    expect(MODULE.MISPRINTS.map(([print]) => print)).toEqual(["quil", "eu", "exdemlaire", "s’allong"]);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\uFEFF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\[|\]/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    // Asterisks only as Sand sets them for a name she leaves out ("? ***, qui n'a jamais", "la D'**", "quoique *").
    expect(texts.filter((text) => /\*(?!\*|[\s,.;:!?’\u202F\u00A0])|[\p{L}\d]\*(?![*\s,.;:!?\u202F\u00A0])/u.test(text))).toEqual([]);
    for (const kept of ["Nohant", "Deschartres", "Maurice", "Sophie", "Chopin", "Balzac", "cœur"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("sets the letters' headings, datelines and signatures on lines of their own", () => {
    expect(texts.filter((text) => text.includes("Je t’embrasse de toute mon âme.\nMaurice"))).toHaveLength(2);
    expect(texts.filter((text) => /\nLETTRE [IVX]+\n/.test(text) || /^LETTRE [IVX]+\n/.test(text)).length).toBeGreaterThan(50);
  });

  it("ends nearly every passage on a sentence, never on an abbreviation, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr")).length).toBeLessThanOrEqual(Math.floor(AS_CUT * 0.002));
    expect(texts.filter((text) => /(?:^|[\s’])(?:M|MM|Mme|Mlle|Mgr|St)\.$/u.test(text))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr")).length).toBeLessThanOrEqual(2);
  });

  it.skipIf(!HAVE)("keeps every letter of the text, in order", () => {
    const read = MODULE.sectionsOf({ root: page(MODULE.ROOT_REVID), chapters: MODULE.PAGES.map(([, revid]) => page(revid)) });
    expect(read.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of read.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs.map((paragraph) => (typeof paragraph === "symbol" ? "" : paragraph.text)).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
  });
});
