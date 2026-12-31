// Lettres de mon moulin, Alphonse Daudet (scripts/works/fr/lettres-de-mon-moulin.mjs): checks the built book file
// directly (public/books/lettres-de-mon-moulin.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=lettres-de-mon-moulin --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "lettres-de-mon-moulin";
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
  ROOT: [string, number];
  QUOTATIONS: { reopened: number; closeBefore: string[] };
  sectionsOf: (pages: ({ html: string } | null)[]) => { label: string; paragraphs: (Paragraph | symbol)[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 1166;
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Par devant maître Honorat Grapazi, notaire à la résidence de Pampérigouste,";
const LAST = "Ah\u202F! Paris\u202F!… Paris\u202F!… Toujours Paris\u202F!";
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
  if (!existsSync(cached(mod.ROOT[1]))) return null;
  return mod.sectionsOf([page(mod.ROOT[1]), ...mod.PAGES.map(([, revid]) => page(revid))]);
};

/** The sections: the letters, and the parts the print numbers. */
const LABELS = [
  "Avant-propos",
  "Installation",
  "La Diligence de Beaucaire",
  "Le Secret de maître Cornille",
  "La Chèvre de M. Seguin",
  "Les Étoiles",
  "L’Arlésienne",
  "La Mule du pape",
  "Le Phare des Sanguinaires",
  "L’Agonie de la Sémillante",
  "Les Douaniers",
  "Le Curé de Cucugnan",
  "Les Vieux",
  "Ballades en prose",
  "Ballades en prose, I. La Mort du Dauphin",
  "Ballades en prose, II. Le Sous-préfet aux champs",
  "Le Portefeuille de Bixiou",
  "La Légende de l’homme à la cervelle d’or",
  "Le Poète Mistral",
  "Les Trois Messes basses, I",
  "Les Trois Messes basses, II",
  "Les Trois Messes basses, III",
  "Les Oranges",
  "Les Deux Auberges",
  "À Milianah",
  "Les Sauterelles",
  "L’Élixir du révérend père Gaucher",
  "En Camargue, I. Le Départ",
  "En Camargue, II. La Cabane",
  "En Camargue, III. À l’espère ! (À l’affût !)",
  "En Camargue, IV. Le Rouge et le blanc",
  "En Camargue, V. Le Vaccarès",
  "Nostalgies de caserne"
];

describe("Lettres de mon moulin (lettres-de-mon-moulin)", () => {
  it("is one book, Lettres de mon moulin", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Lettres de mon moulin"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Lettres de mon moulin",
      englishTitle: "Letters from My Windmill",
      language: "fr",
      author: "Alphonse Daudet",
      category: "series-canons",
      yearLabel: "1869",
    });
    expect(work.description).toBe(
      "Depuis un moulin de Provence, les lettres de Daudet à ses amis de Paris : la chèvre de M. Seguin qui se bat contre le loup, le secret de maître Cornille, la mule du pape, le curé de Cucugnan et l'élixir du père Gaucher.",
    );
    // Wikisource asks for no credit, the transcription as the module mends it needs no caution, and the letters are prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Lettres de mon moulin"]);
  });

  it("has its sections, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the deed of sale and closes on Paris, without the FIN or the table", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FIN", "TABLE", "fin de la table"]) expect(all, left).not.toContain(left);
    // The dedications and subtitles are kept, in capitals where the print sets them in small ones.
    expect(passageWith("À M. Pierre Gringoire, poète lyrique à Paris.")).toBeTruthy();
    expect(passageWith("CONTE DE NOËL.")).toBeTruthy();
  });

  it("takes the print's misprints the transcription corrects, keeps its spellings, and puts right its departures", async () => {
    const { ERRATA, MISPRINTS, PRINTED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(2);
    expect(MISPRINTS).toHaveLength(9);
    expect(PRINTED).toHaveLength(3);
    expect(passageWith("les poules parlent de passer la nuit")).toBeTruthy();
    expect(all).not.toContain("les poulets parlent");
    // One line in the print, as French spacing sets its two marks.
    expect(passageWith("Vous en venez")).toContain("Vous en venez\u202F!\u202F!… Eh bien\u202F?");
    expect(all).toContain("siroco");
    for (const misprint of ["n’y en en a", "quand j’était"]) expect(all, misprint).not.toContain(misprint);
  });

  it("reads the print's quotations in today's way", async () => {
    const { QUOTATIONS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(QUOTATIONS.reopened).toBe(73);
    expect(QUOTATIONS.closeBefore).toHaveLength(6);
    expect(passageWith("Pauvre vieux Bartoli")).toBeTruthy();
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u007F-\u009F'<>]|^\s|\s$| \n|\n |\s,|_|--|\[|\]/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Gringoire", "Seguin", "Cornille", "Cucugnan", "Bixiou", "Gaucher", "Mistral", "cœur"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends its passages on a sentence, with guillemets paired, and none on an abbreviation", () => {
    // The deed of sale is one sentence over its paragraphs, each ending on a comma: its first passage ends on one.
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([texts[0]]);
    expect(texts[0].endsWith("à ce présent et ce acceptant,\u202F»")).toBe(true);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
    expect(texts.filter((text) => /(?:^|[\s\u00A0])(?:M|MM|Mme|Mlle|St|chap)\.?$/u.test(text.trim()))).toEqual([]);
    // A few periods longer than a card open their next passage on a clause, under the corpus tests' 0.3%.
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).length / AS_CUT).toBeLessThanOrEqual(0.003);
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
