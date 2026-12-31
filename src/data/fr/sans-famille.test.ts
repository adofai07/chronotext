// Sans famille, Hector Malot (scripts/works/fr/sans-famille.mjs): checks the built book file directly
// (public/books/sans-famille.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=sans-famille --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "sans-famille";
const TITLE = "Sans famille";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ROOT: [string, number];
  PAGES: [string, number, unknown][];
  MISPRINTS: [string, string, number][];
  PRINTED: [string, string, number][];
  sectionsOf: (pages: ({ html: string } | null)[]) => { label: string; paragraphs: (Paragraph | symbol)[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 4546;
/** The passages as cut that end inside a sentence: the novel's last, before the song's score the print engraves. */
const CUT = 1;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII"];
const FIRST_PART = [
  "Au village", "Un père nourricier", "La troupe du signor Vitalis", "La maison maternelle", "En route", "Mes débuts", "J’apprends à lire",
  "Par monts et par vaux", "Je rencontre un géant chaussé de bottes de sept lieues", "Devant la justice", "En bateau", "Mon premier ami",
  "Enfant trouvé", "Neige et loups", "Monsieur Joli-Cœur", "Entrée à Paris", "Un padrone de la rue de Lourcine", "Les carrières de Gentilly",
  "Lise", "Jardinier", "La famille dispersée",
];
const SECOND_PART = [
  "En avant", "Une ville noire", "Rouleur", "L’inondation", "Dans la remontée", "Sauvetage", "Une leçon de musique", "La vache du prince",
  "Mère Barberin", "L’ancienne et la nouvelle famille", "Barberin", "Recherches", "La famille Driscoll", "Père et mère honoreras",
  "Capi perverti", "Les beaux langes ont menti", "L’oncle d’Arthur : — M. James Milligan", "Les nuits de Noël", "Les peurs de Mattia",
  "Bob", "Le Cygne", "Les beaux langes ont dit vrai", "En famille",
];
const LABELS = [
  ...FIRST_PART.map((title, i) => `Première partie, chapitre ${ROMAN[i]}. ${title}`),
  ...SECOND_PART.map((title, i) => `Deuxième partie, chapitre ${ROMAN[i]}. ${title}`),
];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Je suis un enfant trouvé.";
const LAST = "Mattia, meilleur musicien que moi, écrit cette chanson, et la voici\u00A0:";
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
  const revids = [mod.ROOT[1], ...mod.PAGES.map(([, revid]) => revid)];
  if (!revids.every((revid) => existsSync(cached(revid)))) return null;
  return mod.sectionsOf([page(mod.ROOT[1]), ...mod.PAGES.map(([, revid]) => page(revid))]);
};

describe("Sans famille (sans-famille)", () => {
  it("is one book, Sans famille", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual([TITLE]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: TITLE,
      englishTitle: "Nobody's Boy",
      language: "fr",
      author: "Hector Malot",
      category: "fairy-tales-kids",
      yearLabel: "1878",
    });
    expect(work.description).toBe(
      "Enfant trouvé vendu par le mari de sa nourrice au vieux musicien ambulant Vitalis, Rémi parcourt la France avec ses chiens et le singe Joli-Cœur, survit à la mine inondée et à Londres avec son ami Mattia, et retrouve enfin sa mère, Mme Milligan.",
    );
    // Wikisource asks for no credit, the transcription measured against its scan needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual([TITLE]);
  });

  it("has its sections, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the foundling and closes before the song's score, without the parts' titles or the table", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["PREMIÈRE PARTIE", "DEUXIÈME PARTIE", "partitions musicales", "TABLE", "Dentu"]) expect(all, left).not.toContain(left);
  });

  it("takes the misprints the transcription corrects, and keeps the print's forms where a correction would change them", async () => {
    const { MISPRINTS, PRINTED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(MISPRINTS).toHaveLength(48);
    expect(PRINTED).toHaveLength(8);
    for (const misprint of ["contraitée", "la quelle", "Ricardo", "m’éveillait la nuit"]) expect(all, misprint).not.toContain(misprint);
    expect(passageWith("Et de sa jambe traînante")).toContain("—\u00A0Et de sa jambe traînante");
    expect(all).toContain("Cent-vingt hommes manquent");
  });

  it("sets the letters' salutations and signatures apart, and carries a letter's quotation on", () => {
    expect(passageWith("Ma chère femme,")).toContain("«\u202FMa chère femme,\n»\u202FJe suis à l’hôpital");
    expect(passageWith("Ta mère nourrice,")).toContain("»\u202FTa mère nourrice,\n»\u202FVe Barberin.\u202F»");
    expect(passageWith("Mattia.\u202F»\nEn parlant de Cristina")).toMatch(/\n»\u202FMattia\.\u202F»\nEn parlant de Cristina/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Rémi", "Vitalis", "Joli-Cœur", "Capi", "Mattia", "Barberin", "Milligan", "très-éloignés"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired, and none on an abbreviation", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
    expect(texts.filter((text) => /(?:^|[\s\u00A0])(?:M|MM|Mme|Mmes|Mlle|Mlles|St|Ste)\.?$/u.test(text.trim()))).toEqual([]);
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
