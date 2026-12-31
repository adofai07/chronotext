// Adolphe, Benjamin Constant (scripts/works/fr/adolphe.mjs): checks the built book file directly
// (public/books/adolphe.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=adolphe --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "adolphe";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number, unknown][];
  MISPRINTS: [string, string, number][];
  PRINTED: [string, string, number][];
  ERRATA: [string, string, string][];
  START_LIMIT: number;
  sectionsOf: (pages: ({ html: string } | null)[]) => { label: string; paragraphs: (Paragraph | symbol)[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 663;
const ROMAN = ["premier", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const LABELS = ["Préface de la troisième édition", "Avis de l’éditeur", ...ROMAN.map((n) => `Chapitre ${n}`), "Lettre à l’éditeur", "Réponse"];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Ce n’est pas sans quelque hésitation que j’ai consenti à la réimpression de ce petit ouvrage";
const LAST = "l’on se trouve seulement avoir ajouté des remords aux regrets et des fautes aux souffrances.";
/** The rendered pages as the build caches them (the checks against them are skipped without them). */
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
/** The work's sections as its module reads them from the cached pages, or null without them. */
const sections = async () => {
  const mod = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
  if (!mod.PAGES.every(([, revid]) => existsSync(cached(revid)))) return null;
  return mod.sectionsOf([null, ...mod.PAGES.map(([, revid]) => page(revid))]);
};

describe("Adolphe (adolphe)", () => {
  it("is one book, Adolphe", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Adolphe"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Adolphe",
      englishTitle: "Adolphe",
      language: "fr",
      author: "Benjamin Constant",
      category: "novels",
      yearLabel: "1816",
    });
    expect(work.description).toBe(
      "Le jeune Adolphe séduit par vanité Ellénore, la compagne du comte de P***, qui quitte tout pour le suivre ; il n'ose ni l'aimer ni la quitter, et elle meurt d'apprendre qu'il voulait rompre.",
    );
    // Wikisource asks for no credit, the transcription as the module mends it needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Adolphe"]);
  });

  it("has its sections, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on Constant's preface and closes on the publisher's answer, without Planche's essay or the Réflexions", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FIN D’ADOLPHE", "RÉFLEXIONS", "Wallstein", "Planche", "seconde édition", "TABLE"]) expect(all, left).not.toContain(left);
  });

  it("puts right where the transcription departs from the scan", async () => {
    const { ERRATA, MISPRINTS, PRINTED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(34);
    expect(MISPRINTS).toHaveLength(2);
    expect(PRINTED).toEqual([]);
    expect(passageWith("le projet de changer son genre de vie")).toBeTruthy();
    expect(passageWith("Si je voulais ressaisir mon courage")).toBeTruthy();
    expect(passageWith("une confiance sans bornes")).toBeTruthy();
    expect(passageWith("à la soutenir dans ses peines")).toBeTruthy();
    expect(passageWith("Nous lisions ensemble des poëtes anglais")).toBeTruthy();
    expect(passageWith("je ne pouvais plus lui confier mes pensées")).toBeTruthy();
    // The baron's speech is set without guillemets, as the print sets it.
    expect(passageWith("cette femme qui vous rend si malheureux.")).not.toContain("»");
    for (const departure of ["confiance sans nombre", "sans ses peines", "pouvais déjà plus", "elle me dévorent", "poètes", "On m’assure, monsieur"]) {
      expect(all, departure).not.toContain(departure);
    }
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u007F-\u009F'<>]|^\s|\s$| \n|\n |\s,|_|--|\[|\]/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(texts.filter((text) => text.includes("\n"))).toEqual([]);
    for (const kept of ["Ellénore", "Adolphe", "M. de T***", "comte de P***", "Cerenza", "cœur"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends its passages on a sentence, with guillemets paired, and none on an abbreviation", async () => {
    const { START_LIMIT } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    // One long period is cut at a comma (0.15%), under the corpus tests' 0.5%.
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr")).length).toBeLessThanOrEqual(1);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
    expect(texts.filter((text) => /(?:^|[\s\u00A0])(?:M|MM|Mme|Mlle|St|chap)\.?$/u.test(text.trim()))).toEqual([]);
    // The periods longer than a card open their next passage on a clause, in lower case.
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).length / AS_CUT).toBeLessThanOrEqual(START_LIMIT);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const read = await sections();
    if (!read) return context.skip();
    expect(read.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of read.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs.flatMap((paragraph) => (typeof paragraph === "symbol" ? [] : [paragraph.text])).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
  });
});
