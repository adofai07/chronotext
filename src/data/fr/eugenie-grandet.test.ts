// Eugénie Grandet, Honoré de Balzac (scripts/works/fr/eugenie-grandet.mjs): checks the built book file directly
// (public/books/eugenie-grandet.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=eugenie-grandet --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault, TALE_STAGES } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "eugenie-grandet";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  INTERLUDES: string[];
  sectionsOf: (text: string) => [string | null, Paragraph[]][];
};

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/49482.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1592;
/**
 * The passages as cut that end inside a sentence: none. Balzac's long period on Charles's garret is cut at the colon
 * before the words it introduces.
 */
const CUT = 0;
/** The dedication, the novel's first passage and its last, as cut. */
const DEDICATION =
  "A MARIA.\nQue votre nom, vous dont le portrait est le plus bel ornement de cet ouvrage, soit ici comme une branche de buis bénit, prise on ne sait à quel arbre, mais certainement sanctifiée par la religion et renouvelée, toujours verte, par des mains pieuses, pour protéger la maison.\nDE BALZAC.";
const FIRST = "Il se trouve dans certaines provinces des maisons dont la vue inspire une mélancolie égale à celle que provoquent les cloîtres les plus sombres";
const LAST = "Ni la grande Nanon, ni Cornoiller n'ont assez d'esprit pour comprendre les corruptions du monde.\nParis, septembre 1833.";
/** The sections: the dedication, then the novel's five stages. */
const LABELS = ["Dédicace", ...TALE_STAGES.fr];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The paragraphs' text, scene breaks aside. */
const textOf = (paragraphs: Paragraph[]) => paragraphs.flatMap((p) => (typeof p === "symbol" ? [] : [p.text])).join(" ");

describe("Eugénie Grandet (eugenie-grandet)", () => {
  it("is one book, the novel with its dedication", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Eugénie Grandet"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Eugénie Grandet",
      englishTitle: "Eugénie Grandet",
      language: "fr",
      author: "Honoré de Balzac",
      category: "novels",
      yearLabel: "1833",
    });
    expect(work.description).toBe(
      "À Saumur, la fille de l'avare Grandet, l'ancien tonnelier devenu millionnaire, donne son cœur et son or à son cousin Charles, qui part chercher fortune aux Indes.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("cites the dedication, then the undivided novel by its five stages, in equal runs as cut", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.filter((section) => section === 0)).toHaveLength(1);
    // Each stage is a fifth of the novel's passages as cut, in order; the reviews join passages only within a stage, so
    // after them the stages hold unequal shares, every one of them some.
    for (let s = 1; s <= 5; s++) expect(order, LABELS[s]).toContain(s);
  });

  it("opens on the dedication and the house at Saumur, and closes on Balzac's place and date, without the volume's matter", () => {
    expect(texts[0]).toBe(DEDICATION);
    expect(texts[1].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    for (const left of ["Au lecteur", "URSULE MIROUET", "Portenduère", "LES CÉLIBATAIRES", "PIERRETTE", "TABLE DES MATIÈRES", "modifications", "remplacé par", "Illustration", "MARTINET"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the letters, the notice and the songs on lines of their own", () => {
    expect(passageWith("Victor-Ange-Guillaume GRANDET")).toMatch(/^»\u202FVictor-Ange-Guillaume GRANDET\.\u202F»\n—\u00A0Vous causez donc\u202F\?/);
    expect(passageWith("Monsieur Grandet, l'un des négociants")).toMatch(/Lisez cet article\.\nMonsieur Grandet, l'un des négociants les plus estimés de Paris, s'est brûlé la cervelle/);
    expect(passageWith("Dans les gardes-françaises")).toMatch(/pas de danse\u00A0:\nDans les gardes-françaises\nJ'avais un bon papa\.$/);
    expect(passageWith("Gai, gai, gai")).toContain("—\u00A0Toujours gai, moi...\nGai, gai, gai, le tonnelier,\nRaccommodez votre cuvier\u202F!\najouta-t-il en entrant");
    expect(passageWith("Je ne suis plus Eugénie")).toContain("Nanon le ramassa.\n«\u202FMa chère cousine...\u202F»\n—\u00A0Je ne suis plus Eugénie, pensa-t-elle. Et son cœur se serra.\n«\u202FVous...\u202F»\n—\u00A0Il me disait tu\u202F!");
  });

  it("keeps the reader's words with the letter read out around them, as the print sets them inside its quotation", async () => {
    const { INTERLUDES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    for (const interlude of INTERLUDES) passageWith(interlude);
    expect(passageWith("Tan, ta, ta")).toMatch(/de si touchantes images\.\.\.\.\n—\u00A0Tan, ta, ta\. —\u00A0Tan, ta, ti\. —\u00A0Tinn, ta, ta\. —\u00A0Toûn\u202F! —\u00A0Toûn, ta, ti\. —\u00A0Tinn, ta, ta\.\.\., etc\., avait chanté Charles Grandet sur l'air de Non più andrai, en signant\u00A0:\n»\u202FVotre dévoué cousin,\n»\u202FCHARLES\.\u202F»$/);
    expect(passageWith("—\u00A0Un mois")).toContain("depuis un mois.... —\u00A0Un mois\u202F! se dit Eugénie en laissant tomber sa main. Après une pause, elle reprit la lettre. »\u202F..... Il m'a fallu faire antichambre");
    expect(passageWith("Il m'écrivait donc")).toContain("publiés..... —\u00A0Il m'écrivait donc au moment où.... se dit Eugénie.");
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]{}=\u02BF\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["cortége", "très-généreux", "Froidfond", "Nanon", "œillets", "cœur"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    expect(passageWith("sergent de voltigeurs")).toMatch(/il regarda sérieusement la grande Nanon et lui dit\u00A0:$/);
    // No passage opens inside a sentence.
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).length).toBeLessThanOrEqual(CUT);
    for (const text of texts) {
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
    // The two passages of des Grassins's letter that hold a guillemet de suite before the dots of words left out
    // ("»..... Il m'a fallu") read as paired: the corpus rules know a guillemet de suite before the dots too.
    expect(texts.filter((text) => / »\u202F\.\.\.\.\. /.test(text))).toHaveLength(2);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the dedication and the novel, in order", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const [[dedication, front], [novel, body]] = sectionsOf(stripGutenbergBoilerplate(readFileSync(FILE, "utf8")));
    expect([dedication, novel]).toEqual(["Dédicace", null]);
    const of = (sections: number[]) => book.passages.filter(([section]) => sections.includes(section)).map(([, , text]) => text).join(" ");
    expect(wordsOf(of([0]))).toBe(wordsOf(textOf(front)));
    expect(wordsOf(of([1, 2, 3, 4, 5]))).toBe(wordsOf(textOf(body)));
  });
});
