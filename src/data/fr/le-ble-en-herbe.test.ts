// Le Blé en herbe, Colette (scripts/works/fr/le-ble-en-herbe.mjs): checks the built book file directly
// (public/books/le-ble-en-herbe.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=le-ble-en-herbe --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-ble-en-herbe";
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
const AS_CUT = 829;
/** The passages as cut that end inside a sentence: none. */
const CUT = 0;
/** The scene breaks the print marks (a wider space or an ornament), after each of which a passage opens. */
const BREAKS = 2;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII"];
const LABELS = ROMAN.map((c) => `Chapitre ${c}`);
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "—\u00A0Tu vas à la pêche, Vinca\u202F?";
const LAST = "Je ne lui aurai donné que cela… que cela…\u202F»";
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

describe("Le Blé en herbe (le-ble-en-herbe)", () => {
  it("is one book, Le Blé en herbe", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Blé en herbe"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Blé en herbe",
      englishTitle: "The Ripening Seed",
      language: "fr",
      author: "Colette",
      category: "novels",
      yearLabel: "1923",
    });
    expect(work.description).toBe(
      "Sur la côte bretonne, Philippe et Vinca, amis d'enfance de seize et quinze ans, voient leur amour troublé quand une dame en blanc, Mme Dalleray, fait de Philippe son amant d'un été.",
    );
    // Wikisource asks for no credit, the transcription as the module mends it needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Le Blé en herbe"]);
  });

  it("has its sections, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on Vinca going fishing and closes on Philippe's thoughts, without the half-title, the FIN or the table", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Le blé en herbe", "TABLE DES MATIÈRES", "ne fait pas partie", "FIN", "Flammarion"]) expect(all, left).not.toContain(left);
  });

  it("takes the corrections of the print's misprints and of the letters the scan loses, and keeps the print's spelling", async () => {
    const { MISPRINTS, PRINTED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(MISPRINTS).toHaveLength(34);
    for (const misprint of ["échangaient", "tibutant", "arrrêter", "cet?? ?ombe", "Li-/", "impa???"]) expect(all, misprint).not.toContain(misprint);
    expect(all).not.toMatch(/\?\p{L}/u);
    expect(PRINTED).toEqual([["l’arome", "l’arôme", 1]]);
    expect(passageWith("l’arome terrestre")).toContain("l’arome terrestre des petites brèches");
  });

  it("puts right where the transcription departs from the scan, and closes the quotations the print closes with one mark", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(5);
    expect(passageWith("un peu hautain.")).toContain("un air d’étonnement un peu hautain.");
    expect(passageWith("Des bêtises. J’ai mis des pattes")).toBeTruthy();
    expect(passageWith("une sorte de docilité, dans la voix de Mme Dalleray".slice(2))).toContain("dans la voix de Mme Dalleray, émerveilla Philippe");
    expect(passageWith("plus qu’une Vinca consternée")).toContain("Mais ce n’était plus qu’une Vinca consternée");
    expect(passageWith("emmenons Lisette.")).toContain("emmenons Lisette.\u202F»\u202F»");
    // The print keeps "J'en ai seize" without its full stop, and so does the text.
    expect(passageWith("J’en ai seize")).toContain("J’en ai seize —\u00A0Seize ans…");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(texts.filter((text) => text.includes("\n")).length).toBe(0);
    for (const kept of ["Vinca", "Philippe", "Dalleray", "Ker-Anna", "Lisette", "cœur", "Mme"]) expect(all, kept).toContain(kept);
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
