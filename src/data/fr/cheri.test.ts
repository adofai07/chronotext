// Chéri, Colette (scripts/works/fr/cheri.mjs): checks the built book file directly
// (public/books/cheri.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=cheri --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "cheri";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ROOT?: [string, number];
  PAGES: [string, number, unknown][];
  MISPRINTS: [string, string, number][];
  PRINTED: [string, string, number][];
  ERRATA: [string, string, string][];
  sectionsOf: (pages: ({ html: string } | null)[]) => { label: string; paragraphs: (Paragraph | symbol)[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 1080;
/** The passages as cut that end inside a sentence: none. */
const CUT = 0;
/** The scene breaks the print marks (a wider space or an ornament), after each of which a passage opens. */
const BREAKS = 15;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const LABELS = ROMAN.map((c) => `Chapitre ${c}`);
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "—\u00A0Léa\u202F! Donne-le-moi, ton collier de perles\u202F!";
const LAST = "et qu’en marchant il gonflait d’air sa poitrine, comme un évadé.";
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
  const revids = [...(mod.ROOT ? [mod.ROOT[1]] : []), ...mod.PAGES.map(([, revid]) => revid)];
  if (!revids.every((revid) => existsSync(cached(revid)))) return null;
  return mod.sectionsOf([mod.ROOT ? page(mod.ROOT[1]) : null, ...mod.PAGES.map(([, revid]) => page(revid))]);
};

describe("Chéri (cheri)", () => {
  it("is one book, Chéri", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Chéri"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Chéri",
      englishTitle: "Chéri",
      language: "fr",
      author: "Colette",
      category: "novels",
      yearLabel: "1920",
    });
    expect(work.description).toBe(
      "Après six ans de liaison, Léa de Lonval, courtisane vieillissante, voit Chéri, le fils de son amie Charlotte Peloux, épouser la jeune Edmée, puis le renvoie à sa femme quand il revient à elle.",
    );
    // Wikisource asks for no credit, the transcription as the module mends it needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Chéri"]);
  });

  it("has its sections, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on Léa's pearls and closes on Chéri gone like a man escaped, without the table", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["TABLE DES MATIÈRES", "ne fait pas partie", "FIN", "Grasset"]) expect(all, left).not.toContain(left);
  });

  it("takes the misprints the transcription corrects, and keeps the print's spelling where a correction would change it", async () => {
    const { MISPRINTS, PRINTED, ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(MISPRINTS).toHaveLength(23);
    for (const misprint of ["rookings", "enthousisame", "maintenent", "inconsience", "soufletta", "parce-"]) expect(all, misprint).not.toContain(misprint);
    expect(PRINTED).toEqual([["arome", "arôme", 1]]);
    expect(passageWith("respirant le vert arome")).toContain("le vert arome des gazons");
    // The transcription follows the scan wherever it was read.
    expect(ERRATA).toEqual([]);
  });

  it("sets Léa's letter's salutation and closing lines apart, and closes the thoughts the print leaves open", () => {
    expect(passageWith("Ma chère Charlotte,")).toContain("\n«\u202FMa chère Charlotte,\n»\u202FTu ne m’en voudras pas");
    expect(passageWith("Ton incorrigible,")).toContain("»\u202FTon incorrigible,\n»\u202FLéa.\u202F»");
    expect(passageWith("des gens impossibles, impossibles, impossibles")).toContain("impossibles, impossibles…\u202F»");
    expect(passageWith("Mais si, ma Lolotte")).toContain("«\u202F—\u00A0Mais si, ma Lolotte");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    // The letters' lines set apart: the reviews join the two passages that hold them into one.
    expect(texts.filter((text) => text.includes("\n")).length).toBe(1);
    for (const kept of ["Léa", "Peloux", "Edmée", "Charlotte", "cœur", "Mme", "Louis XVI"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired, and none on an abbreviation", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
    // The sentence rules are given the abbreviations the text uses (M., Mme, Mlle …), so no passage ends on one.
    expect(texts.filter((text) => /(?:^|[\s\u00A0])(?:M|MM|Mme|Mmes|Mlle|Mlles|St|Ste|chap)\.?$/u.test(text.trim()))).toEqual([]);
  });

  it("ends a passage at every scene break, which the next passage opens after", async (context) => {
    const read = await sections();
    if (!read) return context.skip();
    let breaks = 0;
    for (const [s, { label, paragraphs }] of read.entries()) {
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
    expect(breaks).toBe(BREAKS);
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
