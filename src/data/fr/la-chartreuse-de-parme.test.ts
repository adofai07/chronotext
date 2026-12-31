// La Chartreuse de Parme, Stendhal (scripts/works/fr/la-chartreuse-de-parme.mjs): checks the built book file directly
// (public/books/la-chartreuse-de-parme.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-chartreuse-de-parme --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space (or the line break
// before a line set apart); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "la-chartreuse-de-parme";
const TITLE = "La Chartreuse de Parme";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number][];
  MISPRINTS: [string, string, number][];
  PRINTED: [string, string, number][];
  PAGE_TURNS: [string, number, number, string][];
  sectionsOf: (pages: { html: string }[]) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 4277;
/** The passages as cut that end inside a sentence: one period of the archbishop's speech, cut at a comma. */
const CUT = 1;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
const LABELS = ["Avertissement", ...Array.from({ length: 28 }, (_, i) => `Chapitre ${i < 20 ? ROMAN[i] : `XX${ROMAN[i - 20]}`}`)];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "C’est dans l’hiver de 1830 et à trois cents lieues de Paris que cette nouvelle fut écrite\u202F; ainsi aucune allusion aux choses de 1839.";
const LAST = "qui comparaient son gouvernement à celui des grands-ducs de Toscane.\nTO THE HAPPY FEW.";
/** The rendered pages as the build caches them (the coverage checks are skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
const html = (revid: number) => JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** A text's letters and figures alone, without accents, in lower case, a raised o read as the o it is typed as. */
const folded = (text: string) => wordsOf(text.replaceAll("º", "o").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase());

describe("La Chartreuse de Parme (la-chartreuse-de-parme)", () => {
  it("is one book, La Chartreuse de Parme", () => {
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
      englishTitle: "The Charterhouse of Parma",
      language: "fr",
      author: "Stendhal",
      category: "novels",
      yearLabel: "1839",
    });
    expect(work.description).toBe(
      "Fabrice del Dongo erre à Waterloo sans comprendre la bataille, puis, protégé à la cour de Parme par sa tante la duchesse Sanseverina et le comte Mosca, s'éprend dans la tour Farnèse de Clélia Conti, la fille de son geôlier.",
    );
    // Wikisource asks for no credit, the validated text needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual([TITLE]);
  });

  it("has Stendhal's Avertissement and the twenty-eight chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the Avertissement and closes on the dedication to the happy few", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(passageWith("lesquelles sont blâmables.")).toMatch(/lesquelles sont blâmables\.\n23 janvier 1839\.$/);
    expect(passageWith("Le 15 mai 1796, le général Bonaparte")).toMatch(/^Le 15 mai 1796, le général Bonaparte fit son entrée dans Milan/);
  });

  it("leaves out the edition's preface, its title pages and tables, and the footnotes", () => {
    for (const gone of ["Sarcey", "PRÉFACE", "C’est en 1842 que mourut l’auteur", "Réimpression textuelle", "TABLE DES MATIÈRES", "LIBRAIRIE L. CONQUET", "On prononce markésine", "Tr. J. F. M. 31", "FIN"]) {
      expect(all, gone).not.toContain(gone);
    }
  });

  it("takes the misprints the transcription corrects, and keeps the print's reading where a correction would change it", async () => {
    const { MISPRINTS, PRINTED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    for (const misprint of ["demi-cerle", "duchese", "probament", "n’en n’ayez", "tentavive", "occcupés", "princese", "Modone"]) {
      expect(MISPRINTS.map(([print]) => print), misprint).toContain(misprint);
      expect(all, misprint).not.toContain(misprint);
    }
    expect(passageWith("duchesse parlait assez lentement")).toContain("La duchesse parlait assez lentement");
    expect(passageWith("disait le dernier vers du sonnet")).toContain("disait le dernier vers du sonnet, j’aurais trouvé mon paradis");
    expect(PRINTED.map(([print, read]) => [print, read])).toEqual([
      ["Corrége", "Corrège"],
      ["", "— "],
    ]);
    expect(passageWith("le grand peintre du pays après le divin")).toContain("après le divin Corrége,");
    expect(passageWith("me voici en rapport avec les empoisonneurs")).toMatch(/(^| )Grand Dieu\u202F! s’écria-t-elle, me voici en rapport/);
  });

  it("follows the print where the transcription departs from it, at its slips and where its pages turn", async () => {
    expect(passageWith("daigné m’accorder.")).toContain("le Ciel a daigné m’accorder.\u202F»");
    expect(passageWith("lui faisait une mauvaise plaisanterie en l’appelant")).toContain("en l’appelant général. Tu me la paieras");
    expect(passageWith("Peste\u202F! dit le prince")).toMatch(/(^| )—\u00A0Peste\u202F! dit le prince, quel sacre\u202F!/);
    expect(passageWith("ventre à terre. Ah\u202F!")).toContain("ventre à terre. Ah\u202F! nous sommes attaqués, se dit-il\u202F;");
    expect(all).not.toMatch(/[–]|(^|\n)- /u);
    const { sectionsOf, PAGES, PAGE_TURNS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(PAGE_TURNS).toHaveLength(11);
    if (!PAGES.every(([, revid]) => existsSync(cached(revid)))) return;
    const paragraphs = sectionsOf(PAGES.map(([, revid]) => ({ html: html(revid) }))).flatMap((section) => section.paragraphs.map(({ text }) => text));
    // Joined where the print runs a paragraph on over the turn of a page, parted where it begins a new one.
    const joined = [
      "nous sommes attaqués, se dit-il",
      "La vieille femme ouvrit d’un grand sang-froid",
      "Le brigadier qui les commandait",
      "Les seules représentations de Ludovic",
      "Vous dites que vous avez de l’amitié pour moi",
      "Notre souverain actuel n’est pas sûr",
      "Ces figures-là n’imposaient guère au prince",
      "Puis, se disant",
      "Fabrice avait fait annoncer",
    ];
    for (const words of joined) {
      expect(paragraphs.filter((text) => text.includes(words)), words).toHaveLength(1);
      expect(paragraphs.filter((text) => text.startsWith(words)), words).toEqual([]);
    }
    for (const words of ["Il serait difficile de décrire le désespoir du pauvre ministre.", "—\u00A0Ah çà, mon ami, parlons en hommes"]) {
      expect(paragraphs.filter((text) => text.startsWith(words)), words).toHaveLength(1);
    }
  });

  it("keeps the lines set apart on lines of their own, and a long verse whole line by line", () => {
    expect(passageWith("Ina pense a te.")).toMatch(/les mots suivants\u00A0:\nIna pense a te\.\nÉvidemment/);
    expect(passageWith("Gina Pietranera.")).toMatch(/\n»\u202FGina Pietranera\.\u202F»\n/);
    expect(passageWith("Come face al mancar dell’alimento.")).toMatch(/s’éteindra\nCome face al mancar dell’alimento\.\n\(Comme la petite lampe/);
    expect(passageWith("LE JARDINIER ET SON SEIGNEUR")).toMatch(/^LE JARDINIER ET SON SEIGNEUR\nUn amateur de jardinage,\nDemi-bourgeois, demi-manant,\n/);
    expect(passageWith("déjeunons, dit-il")).toContain("\n—\u00A0Çà, déjeunons, dit-il\u202F; vos poulets sont-ils tendres\u202F?\n");
    expect(passageWith("Petits princes, videz vos débats")).toContain("Tous les lièvres de la province.\n\nPetits princes, videz vos débats entre vous\u202F;\n");
    expect(passageWith("Beaux yeux qui m’avez appris à aimer.")).toMatch(/\nNon, vous ne me verrez jamais changer,\nBeaux yeux qui m’avez appris à aimer\.$/);
    // The words the print sets in small capitals, typed in lower case, read in capitals; a raised o is º.
    expect(all).toContain("GRÂCE À LA BONTÉ DU PRINCE");
    expect(passageWith("via Larga, nº 79.")).toContain("Pelegrino, via Larga, nº 79.\u202F»");
    // Every passage that sets a line apart is one of these, the Avertissement's date, the signatures, the verse.
    // The passages with lines set apart (14 after the reviews join two of them).
    expect(texts.filter((text) => text.includes("\n")).length).toBe(14);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\[|\]/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Fabrice", "Sanseverina", "Clélia", "Mosca", "Waterloo", "cœur", "poëte", "très-gai"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but one, with its guillemets paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!PAGES.every(([, revid]) => existsSync(cached(revid)))) return context.skip();
    const sections = sectionsOf(PAGES.map(([, revid]) => ({ html: html(revid) })));
    expect(sections.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map(({ text }) => text).join(" ")));
    }
  });

  it("keeps every word of the transcription as Wikisource renders it, but the edition's preface", async (context) => {
    const { PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!PAGES.every(([, revid]) => existsSync(cached(revid)))) return context.skip();
    type Wikisource = { wikisource: (lang: string) => { renderedText: (html: string) => { paragraphs: (string | symbol)[] } } };
    const { renderedText } = (await load<Wikisource>("../../../scripts/lib/sources/wikisource.mjs")).wikisource("fr");
    // The rendering's paragraphs of every page but the first (the preface and the half-title), headings aside; its
    // corrections read as corrected, and its small capitals as typed, hence the comparison without case or accents.
    const rendered = PAGES.slice(1).flatMap(([, revid]) => renderedText(html(revid)).paragraphs.filter((p): p is string => typeof p === "string"));
    expect(folded(all)).toBe(folded(rendered.join(" ")));
  });
});
