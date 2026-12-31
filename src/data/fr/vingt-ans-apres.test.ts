// Vingt ans après, Alexandre Dumas (scripts/works/fr/vingt-ans-apres.mjs): checks the built book file directly
// (public/books/vingt-ans-apres.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=vingt-ans-apres --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space (or the line break
// before a line set apart); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "vingt-ans-apres";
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
const AS_CUT = 7594;
/** The index page and the chapter pages as the build caches them (the coverage check is skipped without them). */
const ROOT = ["Vingt ans après", 13435601] as const;
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
const pageOf = (revid: number, title: string) => ({ title, html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string });
const FIRST = "Dans une des chambres du palais Cardinal, que nous connaissons déjà, près d’une table à coins de vermeil,";
const LAST = "Mais gardez-moi toujours ma chambre du cinquième\u00A0: on ne sait pas ce qui peut arriver.";
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const lettersOf = (text: string) => text.normalize("NFC").replace(/[^\p{L}\p{N}]/gu, "");

describe("Vingt ans après (vingt-ans-apres)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Vingt ans après"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Vingt ans après",
      englishTitle: "Twenty Years After",
      language: "fr",
      author: "Alexandre Dumas",
      category: "novels",
      yearLabel: "1845",
    });
    expect(work.description).toBe(
      "Sous la Fronde, vingt ans après leurs exploits, d'Artagnan et Porthos servent Mazarin quand Athos et Aramis le combattent, puis les quatre mousquetaires réunis tentent de sauver Charles Ier de l'échafaud et affrontent Mordaunt, le fils de Milady.",
    );
    // Wikisource asks for no credit, every page of the text is validated, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the ninety-three chapters and the conclusion, in order", () => {
    const labels = book.sections.map(([, label]) => label);
    expect(labels).toHaveLength(94);
    expect(labels[0]).toBe("Chapitre premier. Fantôme de Richelieu");
    expect(labels[1]).toBe("Chapitre II. Une ronde de nuit");
    expect(labels[12]).toBe("Chapitre XIII. Comment d’Artagnan s’aperçut en retrouvant Porthos que la fortune ne fait pas le bonheur");
    expect(labels[68]).toBe("Chapitre LXIX. White-Hall");
    // The print numbers this chapter LXXXII.
    expect(labels[71]).toBe("Chapitre LXXII. L’homme masqué");
    expect(labels[92]).toBe("Chapitre XCIII. Où il est prouvé qu’il est quelquefois plus difficile aux rois de rentrer dans la capitale de leur royaume que d’en sortir");
    expect(labels[93]).toBe("Conclusion");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(93);
  });

  it("opens in Mazarin's study and closes on d'Artagnan, captain, at the Chevrette, without the headings or the closing line", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(texts.filter((text) => /(^|\n)FIN\.$/.test(text))).toEqual([]);
    for (const gone of ["CHAPITRE", "TABLE DES MATIÈRES"]) expect(all, gone).not.toContain(gone);
  });

  it("leaves out the illustrations' captions and Dumas's footnotes", () => {
    for (const caption of ["Le Roi des Halles", "Mazarin chez la Reine.", "Serment des quatre Mousquetaires.", "Derniers adieux de Charles Ier.", "Mazarin, d’Artagnan et Porthos à Rueil."]) {
      expect(texts.filter((text) => text.includes(caption)), caption).toEqual([]);
    }
    for (const note of ["Madame de Motteville.", "Le père Vincent était le confesseur de la reine.", "Le chemin par lequel le cardinal se rendait"]) expect(all, note).not.toContain(note);
  });

  it("keeps the print's readings where the proofreaders normalised them, and their corrections of its misprints", () => {
    expect(passageWith("Bon jour, ami soleil.")).toBeTruthy();
    expect(passageWith("En descendant du marche-pied, la reine")).toBeTruthy();
    expect(passageWith("Parlez-vous Espagnol, Grammont")).toBeTruthy();
    expect(passageWith("Mlle Paulet d’un côté et Mlle de Scudéry de l’autre")).toBeTruthy();
    expect(all).not.toContain("{{{");
    for (const misprint of ["clé forée", "meurtriè e", "celui-cl", "p endre"]) expect(all, misprint).not.toContain(misprint);
    // The decorated initials, as their letters, d'Artagnan's name after them in its capital.
    for (const opening of ["Grâce aux informations prises", "Il y avait, rue des Tournelles", "D’Artagnan arrivait à la Bastille"]) expect(all, opening).toContain(opening);
    expect(all).not.toMatch(/D’artagnan|Drâce|Vl y avait/);
    // The signatures typed in lower case for small capitals.
    expect(all).toContain("»\u202FOlivier Cromwell.\u202F»");
    expect(all).toContain("Maréchal de Grammont.\u202F»");
  });

  it("keeps the songs, the verse and the letters' closing lines on lines of their own", () => {
    expect(passageWith("Un vent de Fronde\nS’est levé ce matin\u202F;")).toMatch(/\nUn vent de Fronde\nS’est levé ce matin\u202F;\nJe crois qu’il gronde\nContre le Mazarin\u202F;\nUn vent de Fronde\nS’est levé ce matin\.$/);
    expect(passageWith("Si Virgilio puer")).toMatch(/\nSi Virgilio puer aut tolerabile desit\nHospitium, caderent omnes a crinibus hydri\./);
    expect(passageWith("Port… —")).toMatch(/\nPort… —\u00A0d’Art… —\u00A02 février\.\n—\u00A0À merveille, dit Athos/);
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
