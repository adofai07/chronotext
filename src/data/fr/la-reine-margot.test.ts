// La Reine Margot, Alexandre Dumas (scripts/works/fr/la-reine-margot.mjs): checks the built book file directly
// (public/books/la-reine-margot.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-reine-margot --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space (or the line break
// before a line set apart), up to 683 characters; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "la-reine-margot";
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
const AS_CUT = 5619;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI", "XXVII", "XXVIII", "XXIX", "XXX", "XXXI", "XXXII", "XXXIII", "XXXIV", "XXXV"];
/** How many chapters each volume has. */
const VOLUMES = [31, 35];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Le lundi, dix-huitième jour du mois d’août 1572, il y avait grande fête au Louvre.";
const LAST = "Henri poussa un soupir et disparut dans l’obscurité.";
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

describe("La Reine Margot (la-reine-margot)", () => {
  it("is one book, La Reine Margot", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["La Reine Margot"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "La Reine Margot",
      englishTitle: "Queen Margot (Marguerite de Valois)",
      language: "fr",
      author: "Alexandre Dumas",
      category: "novels",
      yearLabel: "1845",
    });
    expect(work.description).toBe(
      "Des noces de Marguerite de Valois et d'Henri de Navarre à la Saint-Barthélemy et à la mort de Charles IX, la reine Margot, son amant La Mole et son ami Coconnas pris dans les complots de Catherine de Médicis.",
    );
    // Wikisource asks for no credit, the validated text needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["La Reine Margot"]);
  });

  it("has the two volumes' chapters, each numbered from I, in order", () => {
    const labels = book.sections.map(([b, label]) => {
      expect(b).toBe(0);
      return label;
    });
    const prefixes = VOLUMES.flatMap((n, v) => ROMAN.slice(0, n).map((c) => `Tome ${ROMAN[v]}, chapitre ${c}. `));
    expect(labels).toHaveLength(prefixes.length);
    labels.forEach((label, i) => expect(label.startsWith(prefixes[i]), label).toBe(true));
    expect(labels[0]).toBe("Tome I, chapitre I. Le Latin de M. de Guise");
    expect(labels[12]).toBe("Tome I, chapitre XIII. Comme il y a des clefs qui ouvrent les portes auxquelles elles ne sont pas destinées");
    expect(labels[31]).toBe("Tome II, chapitre I. Fraternité");
    expect(labels.slice(-2)).toEqual(["Tome II, chapitre XXXIV. Le Roi est mort\u00A0: vive le roi\u202F!", "Tome II, chapitre XXXV. Épilogue"]);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens on the wedding feast at the Louvre and closes on Henri's flight", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the footnotes, the volumes' headings and the closing line", () => {
    for (const gone of ["Qui est ma portière", "Je suis seule\u202F; entrez, mon cher", "↑", "VOLUME", "fin de la reine margot"]) expect(all, gone).not.toContain(gone);
    // The Latin the footnotes translated stays, as the characters speak it.
    expect(passageWith("Sola sum")).toMatch(/\nSola sum\u202F; introito, carissime\.$/);
  });

  it("keeps the verse, the lines set apart and the letters' closing lines on lines of their own", () => {
    expect(passageWith("Pourquoi doncques")).toMatch(/^Pourquoi doncques, quand je veux\nOu mordre tes beaux cheveux,\n/);
    expect(passageWith("Pourquoi doncques")).toMatch(/T’aura mise en sa nacelle\u202F\?\n\nAprès ton dernier trépas,\n/);
    expect(passageWith("Et vera incessu")).toMatch(/comme dit Virgilius Maro\u00A0:\nEt vera incessu patuit dea\.\n—\u00A0Eh bien\u202F\?/);
    expect(passageWith("Annibal comte de Coconnas")).toMatch(
      /\n»\u202FDe Votre Altesse royale,\n»\u202FMonseigneur,\n»\u202FLe très humble et très obéissant\n»\u202FAnnibal comte de Coconnas,\n»\u202Fami inséparable de M\. de La Mole\.\u202F»$/,
    );
    // The dashes of the epitaph take their no-break spaces (French spacing); read here as spaces.
    expect(passageWith("Ci-gît").replace(/[\u00A0\u202F]/g, " ")).toMatch(/\nCi-gît, — mais c’est mal entendu,\nPour lui le mot est trop honnête, —\nIci l’amiral est pendu\nPar les pieds, à faute de tête\.$/);
  });

  it("takes the transcription's corrections of the print's misprints, but where the print reads right", () => {
    expect(all).not.toMatch(/massare|tapisseserie|Piémonmontais|doucecement|flambloyant/);
    expect(all).toContain("une pommade que venait de lui donner René");
    expect(all).toContain("C’est un beau garçon que mon huguenot, mais pas autre chose");
    expect(all).toMatch(/—\u00A0Venez çà, \p{Lu}\p{Ll}+\u202F! dit la reine mère\./u);
    expect(all).toContain("une barette de son maître");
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
