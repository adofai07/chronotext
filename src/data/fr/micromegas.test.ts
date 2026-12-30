// Micromégas, Voltaire (scripts/works/fr/micromegas.mjs): checks the built book file directly
// (public/books/micromegas.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=micromegas --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "micromegas";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Spec = { pages: [string, number, string, unknown][]; misprints: [string, string, number][]; errata: [string, string, string, number][]; mended: [string, string, string, number][] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; SPEC: Spec; ERRATA: Spec["errata"] };
type Reader = { molandSections: (pages: { html: string }[], spec: Spec) => { label: string; paragraphs: Paragraph[] }[] };

/** Passages as cut, before any review. */
const AS_CUT = 137;
const TITLE = "Micromégas";
const ENGLISH = "Micromégas";
const YEAR = "1752";
const DESCRIPTION =
  "Un géant de l'étoile Sirius et un nain de Saturne voyagent de planète en planète jusqu'à la Terre, où ils découvrent les hommes, atomes pensants qui savent mesurer les astres et ignorent ce qu'est leur âme.";
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Dans une de ces planètes qui tournent autour de l’étoile nommée Sirius, il y avait un jeune homme de beaucoup d’esprit";
const LAST = "il ne vit rien qu’un livre tout blanc\u00A0: «\u202FAh\u202F! dit-il, je m’en étais bien douté.\u202F»";
const KEPT = ["Micromégas", "Sirius", "Saturne", "Saturnien", "Sirien", "Locke", "Leuwenhoek", "très-jolie"];
/** The rendered pages as the build caches them (the coverage check is skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** A text with every kind of space as a plain one. */
const plain = (text: string) => text.replace(/[\s\u00A0\u202F]+/g, " ");

describe("Micromégas (micromegas)", () => {
  it("is one book, Micromégas, long enough for a short work", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Micromégas"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule); a short work keeps 100 as cut.
    expect(AS_CUT).toBeGreaterThanOrEqual(100);
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: TITLE,
      englishTitle: ENGLISH,
      language: "fr",
      author: "Voltaire",
      category: "novels",
      yearLabel: YEAR,
    });
    expect(work.description).toBe(DESCRIPTION);
    // Wikisource asks for no credit, and the transcription, collated with the scan and put right where it departs from
    // it, needs no caution.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the seven chapters, in order, labelled as the print sets them", () => {
    expect(book.sections.map(([, label]) => label)).toEqual([
      "Chapitre I. Voyage d’un habitant du monde de l’étoile Sirius dans la planète de Saturne",
      "Chapitre II. Conversation de l’habitant de Sirius avec celui de Saturne",
      "Chapitre III. Voyage des deux habitants de Sirius et de Saturne",
      "Chapitre IV. Ce qui leur arrive sur le globe de la terre",
      "Chapitre V. Expériences et raisonnements des deux voyageurs",
      "Chapitre VI. Ce qui leur arriva avec les hommes",
      "Chapitre VII. Conversation avec les hommes",
    ]);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens near Sirius and closes on the blank book, without the title page, headings or notes", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(2);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(98);
    for (const left of ["HISTOIRE PHILOSOPHIQUE", "CHAPITRE", "Voyez, tome", "(B.)", "Fontenelle."]) expect(all, left).not.toContain(left);
  });

  it("follows the print where the transcription departs from it", async () => {
    const { ERRATA, SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(28);
    for (const [, , read] of ERRATA) expect(plain(all), read).toContain(plain(read));
    for (const gone of [/s’est plu à vous manifester/, /leur conta le/, /Alors monsieur Micromégas/, /au-delà/, /il y a eu quelqu’un/]) expect(all).not.toMatch(gone);
    for (const kept of ["ils allèrent aisément de lune en lune", "son origine, son mouvement", "tout cela est clair", "Alors M. Micromégas", "dit celui-ci", "il y eut quelqu’un"]) {
      expect(all, kept).toContain(kept);
    }
    expect(SPEC.misprints).toEqual([["idées.", "idées. »", 1]]);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2029\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$|\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of KEPT) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, never on an abbreviation, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => /\b(?:M|MM|Mme|Mlle|St|chap)\.$/.test(text))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { molandSections } = await load<Reader>("../../../scripts/works/fr/candide.mjs");
    if (!SPEC.pages.every(([, revid]) => existsSync(cached(revid)))) return context.skip();
    const sections = molandSections(
      SPEC.pages.map(([, revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })),
      SPEC,
    );
    expect(sections.map(({ label }) => label)).toEqual(book.sections.map(([, label]) => label));
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map(({ text }) => text).join(" ")));
    }
  });
});
