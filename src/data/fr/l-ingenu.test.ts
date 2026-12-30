// L'Ingénu, Voltaire (scripts/works/fr/l-ingenu.mjs): checks the built book file directly
// (public/books/l-ingenu.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=l-ingenu --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "l-ingenu";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Spec = { pages: [string, number, string, unknown][]; misprints: [string, string, number][]; errata: [string, string, string, number][]; mended: [string, string, string, number][] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; SPEC: Spec; ERRATA: Spec["errata"] };
type Reader = { molandSections: (pages: { html: string }[], spec: Spec) => { label: string; paragraphs: Paragraph[] }[] };

/** Passages as cut, before any review. */
const AS_CUT = 515;
const TITLE = "L'Ingénu";
const ENGLISH = "The Ingenu";
const YEAR = "1767";
const DESCRIPTION =
  "Débarqué en Basse-Bretagne, un jeune Huron baptisé malgré lui s'éprend de la belle Saint-Yves, découvre la cour de Louis XIV et la Bastille, d'où elle ne le tire qu'au prix de son honneur et de sa vie.";
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Un jour saint Dunstan, Irlandais de nation et saint de profession, partit d’Irlande sur une petite montagne";
const LAST = "Combien d’honnêtes gens dans le monde ont pu dire\u00A0: Malheur n’est bon à rien\u202F!";
const KEPT = ["l’Ingénu", "Saint-Yves", "Kerkabon", "Gordon", "Louvois", "Bastille", "Huron", "très-bon"];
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

describe("L'Ingénu (l-ingenu)", () => {
  it("is one book, L'Ingénu", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["L'Ingénu"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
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

  it("has the twenty chapters, in order, labelled with the titles the print sets under them", () => {
    const labels = book.sections.map(([, label]) => label);
    expect(labels).toHaveLength(20);
    expect(labels[0]).toBe("Chapitre I. Comment le prieur de Notre-Dame de la Montagne et mademoiselle sa sœur rencontrèrent un Huron");
    expect(labels[19]).toBe("Chapitre XX. La belle Saint-Yves meurt, et ce qui en arrive");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(19);
  });

  it("opens on saint Dunstan's mountain and closes on Gordon's motto, without the title page, headings, notes or FIN", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FIN DE L’INGÉNU", "HISTOIRE VÉRITABLE", "P. QUESNEL", "CHAPITRE", "Voyez, tome", "(B.)", "RENCONTRÈRENT"]) expect(all, left).not.toContain(left);
  });

  it("keeps the verse it quotes on lines of its own", () => {
    expect(passageWith("cet affreux château, palais de la vengeance")).toContain("cet affreux château, palais de la vengeance,\nQui renferme souvent le crime et l’innocence.");
    expect(passageWith("Nos dulcia linquimus arva")).toContain("Nos dulcia linquimus arva,\nNos patriam fugimus.");
  });

  it("follows the print where the transcription departs from it", async () => {
    const { ERRATA, SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(44);
    for (const [, , read] of ERRATA) expect(plain(all), read).toContain(plain(read));
    // The guillemets the transcription swaps in chapter IV: the prior's speech closes, and Mlle de Saint-Yves's question
    // opens.
    expect(passageWith("venez avec nous.")).toContain(
      "venez avec nous.\u202F» Mlle de Saint-Yves, en entendant ce discours, disait tout bas à sa compagne\u00A0: «\u202FMademoiselle, croyez-vous",
    );
    for (const gone of [/qu’il n’en avait faites/, /notre confidente/, /sauvant la vie à son mari/, /à leurs toilettes/]) expect(all).not.toMatch(gone);
    for (const kept of ["qu’il n’en avait fait dans", "la confidente lit la lettre", "ne crut point faire mal en sauvant son mari", "Nous ne mourons comme eux avec indifférence"]) {
      expect(all, kept).toContain(kept);
    }
    // The print's exchange on the three languages, set with dashes, closes with no guillemet.
    expect(SPEC.mended).toEqual([["Chapitre I", "après le bas-breton. »", "après le bas-breton.", 276]]);
    expect(passageWith("après le bas-breton")).toMatch(/après le bas-breton\.$/);
    // The misprints the transcription mends, marked or not, stay mended.
    expect(SPEC.misprints).toHaveLength(5);
    for (const mended of ["dans une jeune fille", "ils sont plus dangereux", "monte au vaisseau amiral"]) expect(all, mended).toContain(mended);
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
