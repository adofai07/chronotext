// Candide, ou l'Optimisme, Voltaire (scripts/works/fr/candide.mjs): checks the built book file directly
// (public/books/candide.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=candide --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "candide";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Spec = { pages: [string, number, string, unknown][]; misprints: [string, string, number][]; errata: [string, string, string, number][]; mended: [string, string, string, number][] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; SPEC: Spec; ERRATA: Spec["errata"] };
type Reader = { molandSections: (pages: { html: string }[], spec: Spec) => { label: string; paragraphs: Paragraph[] }[] };

/** Passages as cut, before any review. */
const AS_CUT = 610;
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Il y avait en Vestphalie, dans le château de M. le baron de Thunder-ten-tronckh, un jeune garçon à qui la nature avait donné les mœurs les plus douces.";
const LAST = "«\u202F—\u00A0Cela est bien dit, répondit Candide, mais il faut cultiver notre jardin.\u202F»";
/** The rendered pages as the build caches them (the coverage check is skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** A text with every kind of space as a plain one. */
const plain = (text: string) => text.replace(/[\s\u00A0\u202F]+/g, " ");

describe("Candide, ou l'Optimisme (candide)", () => {
  it("is one book, Candide", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Candide, ou l'Optimisme"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Candide, ou l'Optimisme",
      englishTitle: "Candide, or Optimism",
      language: "fr",
      author: "Voltaire",
      category: "novels",
      yearLabel: "1759",
    });
    expect(work.description).toBe(
      "Chassé du château de Thunder-ten-tronckh, Candide court le monde, de la guerre à l'Inquisition et de l'Eldorado à Constantinople, et voit l'optimisme de son maître Pangloss démenti à chaque pas.",
    );
    // Wikisource asks for no credit, and the transcription, collated with the scan and put right where it departs from
    // it, needs no caution.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the thirty chapters, in order, labelled with their titles", async () => {
    const { SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(SPEC.pages).toHaveLength(30);
    expect(book.sections).toEqual(SPEC.pages.map(([, , label]) => [0, label]));
    expect(book.sections[0][1]).toBe("Chapitre I. Comment Candide fut élevé dans un beau château, et comment il fut chassé d’icelui");
    expect(book.sections[29][1]).toBe("Chapitre XXX. Conclusion");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(29);
  });

  it("opens in Westphalia and closes in the garden, without the title page, the notes or the closing FIN", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FIN DE CANDIDE", "TRADUIT DE L’ALLEMAND", "docteur Ralph", "CHAPITRE", "Voyez, tome", "Beuchot", "(B.)", "Garnier"]) expect(all, left).not.toContain(left);
  });

  it("follows the print where the transcription departs from it", async () => {
    const { ERRATA, SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(96);
    for (const [, , read] of ERRATA) expect(plain(all), read).toContain(plain(read));
    // Another edition's spellings and words, which the print does not have.
    for (const gone of [/\bpaient\b/, /\bpaie\b/, /\bpaiement\b/, /évènements/, /n’osait pas/, /habitent la patrie/, /au ciel d’envoyer/]) expect(all).not.toMatch(gone);
    for (const kept of ["ne payent jamais rien", "en payement les cailloux", "des événements de cet univers", "il n’osa pas dire", "qui habitent dans la patrie des Césars", "plut au Ciel d’envoyer"]) {
      expect(all, kept).toContain(kept);
    }
    expect(passageWith("tomba à la renverse")).toContain("tomba à la renverse\u00A0: et, croyant");
    // The print's own quotation marks, mended where nothing closes or a second mark opens.
    expect(SPEC.mended).toHaveLength(2);
    expect(passageWith("votre gloire est assurée")).toContain("votre gloire est assurée.\u202F» On lui met");
    expect(passageWith("détruits par les Espagnols")).toContain("détruits par les Espagnols. Les princes");
    // The misprints the transcription mends, marked or not, stay mended.
    expect(SPEC.misprints).toEqual([[".", ". »", 1]]);
    for (const mended of ["à Smyrne, de Smyrne à Constantinople", "nommons or et pierreries", "abordèrent à Portsmouth", "c’était une furie"]) expect(all, mended).toContain(mended);
  });

  it("closes the old woman's story where chapter XI ends, and carries it on in chapter XII", () => {
    const eleven = book.passages.filter(([section]) => section === 10).map(([, , text]) => text);
    expect(eleven.at(-1)!).toMatch(/coglioni\u202F!\u202F»$/);
    const twelve = book.passages.find(([section]) => section === 11)![2];
    expect(twelve.startsWith("«\u202F")).toBe(true);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2029\u2060-\u2064\uE000-\uF8FF\u0000-\u001F']|^\s|\s$|\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Pangloss", "Cunégonde", "Cacambo", "Martin", "Pococurante", "Eldorado", "très-volontiers", "mœurs"]) expect(all, kept).toContain(kept);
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
