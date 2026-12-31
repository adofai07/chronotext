// La Tulipe noire, Alexandre Dumas (scripts/works/fr/la-tulipe-noire.mjs): checks the built book file directly
// (public/books/la-tulipe-noire.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-tulipe-noire --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space (or the line break
// before a line set apart), up to 683 characters, but never across the scene break; the checks hold before and after.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "la-tulipe-noire";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ROOT: [string, number];
  PAGES: [string, number][];
  sectionsOf: (pages: { html: string }[]) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 1928;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI", "XXVII", "XXVIII", "XXIX", "XXX", "XXXI", "XXXII"];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Le 20 août 1672, la ville de la Haye, si vivante, si blanche, si coquette que l’on dirait que tous les jours sont des dimanches";
const LAST = "sur le mur de sa prison\u00A0: «\u202FOn a quelquefois assez souffert pour avoir le droit de ne jamais dire\u00A0: Je suis trop heureux.\u202F»";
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

describe("La Tulipe noire (la-tulipe-noire)", () => {
  it("is one book, La Tulipe noire", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["La Tulipe noire"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "La Tulipe noire",
      englishTitle: "The Black Tulip",
      language: "fr",
      author: "Alexandre Dumas",
      category: "novels",
      yearLabel: "1850",
    });
    expect(work.description).toBe(
      "Dans la Hollande de 1672, au lendemain du massacre des frères de Witt, le tulipier Cornélius van Baerle, jeté en prison à Lœvestein, fait fleurir avec Rosa, la fille du geôlier, la tulipe noire que lui dispute l'envieux Boxtel.",
    );
    // Wikisource asks for no credit, the validated text needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["La Tulipe noire"]);
  });

  it("has the 32 chapters and the Conclusion, in order", () => {
    const labels = book.sections.map(([b, label]) => {
      expect(b).toBe(0);
      return label;
    });
    expect(labels).toHaveLength(33);
    labels.slice(0, 32).forEach((label, i) => expect(label.startsWith(`Chapitre ${ROMAN[i]}. `), label).toBe(true));
    expect(labels.slice(0, 2)).toEqual(["Chapitre I. Un peuple reconnaissant", "Chapitre II. Les deux frères"]);
    expect(labels[6]).toBe("Chapitre VII. L’homme heureux fait connaissance avec le malheur");
    expect(labels.slice(-2)).toEqual(["Chapitre XXXII. Une dernière prière", "Conclusion"]);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens at the Hague on 20 August 1672 and closes on Grotius's line", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the title over the first chapter and the closing line", () => {
    expect(all).not.toMatch(/LA\s+TULIPE NOIRE(?! EST)/);
    expect(all).not.toMatch(/\bFIN\b|TABLE/);
  });

  it("keeps the letters' salutations, signatures and dates, and the song of the flowers, on lines of their own", () => {
    expect(passageWith("Corneille écrivit")).toMatch(/Corneille écrivit\u00A0:\n«\u202FCher filleul,\n»\u202FBrûle le dépôt que je t’ai confié/);
    expect(passageWith("Jean, les larmes aux yeux")).toMatch(/\n»\u202FCorneille de Witt\.\n»\u202F20 août 1672\.\u202F»\nJean, les larmes aux yeux/);
    expect(passageWith("Rosa Gryphus.")).toMatch(/(^|\n)»\u202FRosa Gryphus\.\u202F»\n/);
    expect(passageWith("Nous sommes les filles du feu secret")).toMatch(
      /(^|\n)Nous sommes les filles du feu secret,\nDu feu qui circule dans les veines de la terre\u202F;\nNous sommes les filles de l’aurore et de la rosée,\n/,
    );
  });

  it("marks the scene break of the Conclusion", () => {
    const conclusion = book.sections.length - 1;
    const scene = book.passages.findIndex(([section, , text]) => section === conclusion && text.startsWith("De son côté, Cornélius, le même jour, partit pour Dordrecht"));
    expect(scene).toBeGreaterThan(0);
    expect(book.passages[scene - 1][2]).toMatch(/il remonta dans son carrosse et partit\.$/);
  });

  it("takes the transcription's corrections of the print's misprints, but keeps the print's spellings", () => {
    expect(all).toContain("au-dessus de la tête de Cornélius");
    expect(all).not.toContain("audessus");
    for (const kept of ["les brisans populaires", "nouveaux arrivans", "son fallot", "sous ses verroux", "parties d’oxigène", "et du chèvre-feuille", "de bourguemestre"]) expect(all, kept).toContain(kept);
    // The hero's name as the print spells it, mostly "Baerle", now and then "Baërle".
    expect(all.split("Baerle").length - 1).toBeGreaterThan(150);
    expect(all.split("Baërle").length - 1).toBeGreaterThan(10);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and no space before a comma or a full stop.
    const bad = /[\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2015']|^\s|\s$| \n|\n |[ \u00A0\u202F][,.]|_|--|\[|\]|\*|↑/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, as French ends one, but where a long one is cut, with its guillemets paired", () => {
    // Sentences longer than a card are cut at a comma where no ; or : will do, under the corpus's limit of 0.5%.
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(Math.floor(AS_CUT * 0.005));
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, ROOT, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const revids = [ROOT, ...PAGES].map(([, revid]) => revid);
    if (!revids.every((revid) => existsSync(cached(revid)))) return context.skip();
    const sections = sectionsOf(revids.map((revid) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    expect(sections.map(({ label }) => label)).toEqual(book.sections.map(([, label]) => label));
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const source = paragraphs.flatMap((p) => (typeof p === "symbol" ? [] : [p.text]));
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(source.join(" ")));
    }
  });
});
