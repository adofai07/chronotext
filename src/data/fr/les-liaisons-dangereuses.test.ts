// Les Liaisons dangereuses, Pierre Choderlos de Laclos (scripts/works/fr/les-liaisons-dangereuses.mjs): checks the built
// book file directly (public/books/les-liaisons-dangereuses.json), so it runs before the work is in the catalog. Rebuild
// with
//   node scripts/build-books.mjs --only=les-liaisons-dangereuses --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them; the
// checks hold before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "les-liaisons-dangereuses";
const TITLE = "Les Liaisons dangereuses";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Source = { source: string; text: string; pages: { page: number; label: string | null; start: number; end: number }[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string; load: () => Source[] }[] };
  ERRATA: [string, string][];
  QUOTES: [string, string][];
  QUOTE_FIXES: [string, string][];
  JOINS: string[];
  sectionsOf: (sources: Source[]) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 3181;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Les Liaisons dangereuses (les-liaisons-dangereuses)", () => {
  it("is one book, Les Liaisons dangereuses", () => {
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
      englishTitle: "Dangerous Liaisons",
      language: "fr",
      author: "Pierre Choderlos de Laclos",
      category: "novels",
      yearLabel: "1782",
    });
    expect(work.description).toBe(
      "Par jeu, par vengeance et par vanité, la marquise de Merteuil et le vicomte de Valmont entreprennent de perdre la jeune Cécile Volanges et la vertueuse présidente de Tourvel, roman par lettres dont les libertins finissent eux-mêmes ruinés et déshonorés.",
    );
    // A text read from a public-domain scan asks for no credit; read by OCR and corrected, but not proofread as a whole,
    // so the reader is told a few words may be wrong.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBe("ocr");
    expect(work.books.map((b) => b.title)).toEqual([TITLE]);
  });

  it("has the Avertissement, the Préface, the 175 letters and the rest of letter XL, in order", () => {
    const labels = book.sections.map(([, label]) => label);
    expect(labels).toHaveLength(178);
    expect(labels.slice(0, 4)).toEqual([
      "Avertissement de l’éditeur",
      "Préface du rédacteur",
      "Lettre I. Cécile Volanges à Sophie Carnay, aux Ursulines de...",
      "Lettre II. La marquise de Merteuil au vicomte de Valmont, au château de...",
    ]);
    expect(labels).toContain("Suite de la lettre XL. Du vicomte de Valmont à la marquise de Merteuil");
    expect(labels.indexOf("Suite de la lettre XL. Du vicomte de Valmont à la marquise de Merteuil")).toBe(labels.findIndex((l) => l.startsWith("Lettre XLII.")) + 1);
    expect(labels.at(-1)).toBe("Lettre CLXXV. Madame de Volanges à madame de Rosemonde");
    // Numbered in order: no misread numeral survives.
    expect(labels.filter((l) => l.startsWith("Lettre ")).map((l) => l.split(".")[0])).toContain("Lettre CLIII");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on the Avertissement and closes on Mme de Volanges's last letter", () => {
    expect(texts[0].startsWith("Nous croyons devoir prévenir le Public que, malgré le titre de cet ouvrage")).toBe(true);
    expect(texts.at(-1)!.endsWith("l’est encore davantage pour nous en consoler.\nParis, ce 14 janvier 17...")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the furniture, the headings and Laclos's notes with their calls", () => {
    for (const gone of ["FIN DU TOME", "LES LIAISONS", "DANGEREUSES", "LETTRE ", "Pensionnaire du même couvent", "nous arrêter ici", "Digitized", "Google", "(1)", "(I)"]) {
      expect(all, gone).not.toContain(gone);
    }
    // The figures are the letters' dates and the like, not page numbers.
    expect(all).toContain("Paris, ce 3 août 17....");
  });

  it("sets the dates, signatures and quoted verse on lines of their own", () => {
    expect(passageWith("Dans le simple appareil")).toContain("..... Dans le simple appareil\nD’une beauté qu’on vient d’arracher au sommeil.\nRacine, tragédie de Britannicus.");
    expect(passageWith("Le bon sens du maraud")).toContain("Le bon sens du maraud quelquefois m’épouvante.\n(PIRON, Métromanie.)");
    expect(passageWith("Les sots sont ici-bas")).toContain("il faut bien s’amuser\u00A0:\nLes sots sont ici-bas pour nos menus plaisirs.");
    expect(passageWith("Signé ADELAÏDE")).toContain("Signé ADELAÏDE pour madame DE ROSEMONDE.\nDu château de... ce 14 octobre 17..");
  });

  it("sets the quotations as today's typography reads the print's guillemets", async () => {
    const { QUOTES, QUOTE_FIXES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(QUOTES.length).toBeGreaterThan(200);
    expect(QUOTE_FIXES.length).toBeGreaterThan(20);
    // A quotation opens and closes once; the guillemets the print repeats at its lines' starts are gone.
    expect(passageWith("Je croirais,\u202F» me disait-elle")).toContain("«\u202FJe croirais,\u202F» me disait-elle après avoir lu le manuscrit de cette correspondance, «\u202Frendre un vrai service à ma fille");
    expect(passageWith("On s’ennuie de tout")).toBe("«\u202FOn s’ennuie de tout, mon ange, c’est une loi de la nature\u202F; ce n’est pas ma faute.\u202F»");
    expect(passageWith("Je ne mérite, lui répondis-je")).not.toMatch(/«\u202F(?:répondis|perdrait|comme)/u);
    expect(all).not.toMatch(/\p{Ll} «\u202F\p{Ll}/u);
    expect(all).not.toMatch(/\p{Ll}\u202F» \p{Ll}/u);
  });

  it("keeps the print's readings, its slips among them", async () => {
    const { ERRATA, JOINS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA.length).toBeGreaterThan(600);
    expect(JOINS).toHaveLength(3);
    for (const printed of ["le serment surc ette lettre", "que je lu ireprochais", "attrister & flérir mon âme", "ce nouveau collége", "aussi long-temps & aussi secrètement", "Jé ne veux pas abuser", "Apprénez donc", "et je compte sur votre amitié"]) {
      expect(all, printed).toContain(printed);
    }
    for (const misread of ["esset", "assaire", "Ensin", "vousai", "luia", "madamè", "Reprenéz", "Este ce", "honnéte", "ceté confidence"]) {
      expect(all, misread).not.toMatch(new RegExp(`(?<!\\p{L})${misread}(?!\\p{L})`, "u"));
    }
    expect(all).toContain("Quand nous rentrâmes, la figure de la malade");
    // No word a line's end broke is left open, also where the next line opened with the print's „.
    expect(all.match(/\p{L}- \p{L}.{0,12}/gu) ?? []).toEqual([]);
    expect(all).toContain("je suis venu, n’est-il pas vrai, pour vous rendre vos lettres");
    expect(all).toContain("«\u202FQuoi\u202F! que dites-vous\u202F? M. de Valmont est mort\u202F!");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F'"„=]|^\s|\s$| \n|\n |\s,|_|--|\[|\]|[\u0400-\u04FF\u0370-\u03FF]/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async () => {
    const mod = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const read = mod.sectionsOf(mod.default.books[0].load());
    expect(read.map(({ label }) => label)).toEqual(book.sections.map(([, label]) => label));
    for (const [s, { label, paragraphs }] of read.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map((paragraph) => paragraph.text).join(" ")));
    }
  });
});
