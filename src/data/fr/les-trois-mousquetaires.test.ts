// Les Trois Mousquetaires, Alexandre Dumas (scripts/works/fr/les-trois-mousquetaires.mjs): checks the built book file
// directly (public/books/les-trois-mousquetaires.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=les-trois-mousquetaires --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space (or the line break
// before a line set apart); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "les-trois-mousquetaires";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Section = { label: string; paragraphs: { text: string; kind: string }[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number][];
  sectionsOf: (root: { title: string; html: string }, pages: { title: string; html: string }[]) => { sections: Section[] };
};

/** Passages as cut, before any review. */
const AS_CUT = 6028;
/** The index page and the chapter pages as the build caches them (the coverage check is skipped without them). */
const ROOT = ["Les Trois Mousquetaires", 13894930] as const;
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
const pageOf = (revid: number, title: string) => ({ title, html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string });
const FIRST = "Il y a un an à peu près qu’en faisant à la Bibliothèque royale des recherches pour mon Histoire de Louis XIV,";
const LAST = "L’avis de ceux qui se crurent le mieux informés fut qu’il était nourri et logé dans quelque château royal aux frais de Sa généreuse Éminence.";
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const lettersOf = (text: string) => text.normalize("NFC").replace(/[^\p{L}\p{N}]/gu, "");

describe("Les Trois Mousquetaires (les-trois-mousquetaires)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Les Trois Mousquetaires"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Les Trois Mousquetaires",
      englishTitle: "The Three Musketeers",
      language: "fr",
      author: "Alexandre Dumas",
      category: "novels",
      yearLabel: "1844",
    });
    expect(work.description).toBe(
      "Monté de Gascogne à Paris pour entrer aux mousquetaires du roi, le jeune d'Artagnan se lie à Athos, Porthos et Aramis, sauve l'honneur d'Anne d'Autriche dans l'affaire des ferrets et affronte le cardinal de Richelieu et Milady.",
    );
    // Wikisource asks for no credit, every page of the text is validated, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the preface, the sixty-seven chapters and the epilogue, in order", () => {
    const labels = book.sections.map(([, label]) => label);
    expect(labels).toHaveLength(69);
    expect(labels[0]).toBe("Préface");
    expect(labels[1]).toBe("Chapitre premier. Les trois présents de M. d’Artagnan père");
    expect(labels[12]).toBe("Chapitre XII. George Villiers, duc de Buckingham");
    expect(labels[51]).toBe("Chapitre LI. Officier\u202F!");
    expect(labels[67]).toBe("Chapitre LXVII. Un messager du Cardinal");
    expect(labels[68]).toBe("Épilogue");
    const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
    const numeral = (n: number) => ["", "X", "XX", "XXX", "XL", "L", "LX"][Math.floor(n / 10)] + (n % 10 ? roman[(n % 10) - 1] : "");
    for (let n = 2; n <= 67; n++) expect(labels[n].startsWith(`Chapitre ${numeral(n)}. `), labels[n]).toBe(true);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(68);
  });

  it("opens on Dumas's preface and closes on M. Bonacieux's fate, without the headings or the closing line", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const gone of ["FIN DES TROIS MOUSQUETAIRES", "DANS LAQUELLE IL EST ÉTABLI", "CHAPITRE", "TABLE DES MATIÈRES"]) expect(all, gone).not.toContain(gone);
  });

  it("leaves out the illustrations' captions and Dumas's footnotes", () => {
    for (const caption of ["Évasion de Milady.", "Exécution de Milady.", "Athos chez le Bourreau.", "Mort de madame Bonacieux.", "La fleur de Lys.", "Le grand Chancelier chez la reine."]) {
      expect(texts.filter((text) => text.includes(caption)), caption).toEqual([]);
    }
    for (const note of ["comme on écrivait alors", "Nous savons très bien que cette locution"]) expect(all, note).not.toContain(note);
    // A paragraph the print breaks off at a plate's page is one paragraph again.
    expect(passageWith("si pareille chose était arrivée à Paris, vous vous en repentiriez")).toBeTruthy();
  });

  it("keeps the print's readings where the proofreaders normalised them, and their corrections of its misprints", () => {
    expect(passageWith("c’est un enfant, monsieur de Tréville, un véritable enfant")).toBeTruthy();
    expect(passageWith("À votre place, en vérité, Sire, je")).toBeTruthy();
    expect(passageWith("la route de Dampmartin")).toBeTruthy();
    expect(passageWith("Et l’inconnu, tout en marmottant,")).toBeTruthy();
    for (const misprint of ["marmotant", "m’ordonnne", "sentimeuts", "rallentir"]) expect(all, misprint).not.toContain(misprint);
    // The decorated initials, as their letters.
    for (const opening of ["L’affaire fit grand bruit", "Le soir, milady donna", "Tout le long de la route", "Trois jours après, les quatre"]) expect(all, opening).toContain(opening);
    expect(all).not.toMatch(/(^| )(?:D ’Artagnan|T out|Ie |I’affaire)/);
  });

  it("keeps the letters' closing lines, the verse and the lines quoted on lines of their own", () => {
    expect(passageWith("»\u202FTréville\u202F»")).toMatch(/(^|\n)»\u202FVotre affectionné\n»\u202FTréville\u202F»\n/);
    expect(passageWith("Livre à Baal sa victime")).toMatch(/\nLivre à Baal sa victime\.\nJette aux lions le martyr\u202F;\nDieu te fera repentir\u202F!…\nJe crie à lui de l’abîme\.$/);
    expect(passageWith("Timeo Danaos")).toMatch(/\n… Timeo Danaos et dona ferentes\.$/);
    expect(passageWith("Seigneur, si tu nous abandonnes")).toMatch(/\nSeigneur, si tu nous abandonnes,\nC’est pour voir si nous sommes forts,\n/);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_[\]{}<>\u2060-\u2064\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but where a long one is cut, with French spacing and its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr")).length).toBeLessThanOrEqual(Math.floor(AS_CUT * 0.005));
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
    expect(texts.filter((text) => (text.match(/“/g) ?? []).length !== (text.match(/”/g) ?? []).length)).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of each chapter, in order", { timeout: 120_000 }, async (context) => {
    const { sectionsOf, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (![ROOT[1], ...PAGES.map(([, revid]) => revid)].every((revid) => existsSync(cached(revid)))) return context.skip();
    const { sections } = sectionsOf(
      pageOf(ROOT[1], ROOT[0]),
      PAGES.map(([page, revid]) => pageOf(revid, `${ROOT[0]}/${page}`)),
    );
    expect(sections.map(({ label }) => label)).toEqual(book.sections.map(([, label]) => label));
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(lettersOf(passages.join(" ")), label).toBe(lettersOf(paragraphs.map(({ text }) => text).join(" ")));
    }
  });
});
