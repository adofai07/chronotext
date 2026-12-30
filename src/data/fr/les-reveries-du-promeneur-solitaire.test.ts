// Les Rêveries du promeneur solitaire, Jean-Jacques Rousseau (scripts/works/fr/les-reveries-du-promeneur-solitaire.mjs):
// checks the built book file directly (public/books/les-reveries-du-promeneur-solitaire.json), so it runs before the work
// is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=les-reveries-du-promeneur-solitaire --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a Promenade, with a space between them
// (or the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "les-reveries-du-promeneur-solitaire";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (text: string) => [string, Paragraph[]][];
  ERRATA: [string, string, number][];
};

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/65434.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 838;
const FIRST = "Me voici donc seul sur la terre, n'ayant plus de frère, de prochain, d'ami, de société, que moi-même.";
const LAST = "de rendre un jour à la meilleure des femmes l'assistance que j'en avois reçue. . . .";
const ORDINALS = ["Première", "Seconde", "Troisième", "Quatrième", "Cinquième", "Sixième", "Septième", "Huitième", "Neuvième", "Dixième"];
const LABELS = ORDINALS.map((ordinal) => `${ordinal} promenade`);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Les Rêveries du promeneur solitaire (les-reveries-du-promeneur-solitaire)", () => {
  it("is one book, the ten Promenades", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Les Rêveries du promeneur solitaire"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Les Rêveries du promeneur solitaire",
      englishTitle: "Reveries of the Solitary Walker",
      language: "fr",
      author: "Jean-Jacques Rousseau",
      category: "memoirs-letters",
      yearLabel: "1782 / 1882",
    });
    expect(work.description).toMatch(/^Seul et se croyant proscrit de tous, Rousseau/);
    // A Gutenberg text asks for no credit, and the transcription was read against the print.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("opens on the first Promenade and breaks off with the unfinished tenth, without the publisher's matter", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["NOTE DE L'ÉDITEUR", "Petits Chefs-d'œuvre", "SOMMAIRES", "Rousseau se regarde comme isolé", "Figure", "Librairie des Bibliophiles", "PROMENADE"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("reads as the print does where the transcription slipped", () => {
    expect(passageWith("ne pouvant plus agir sans")).toContain("ne pouvant plus agir sans nuire à autrui");
    expect(passageWith("deux rangs d'arbres")).toContain("borde l'île dans sa longueur");
    expect(passageWith("aux atteintes des")).toContain("aux atteintes des méchans.");
    expect(passageWith("qu'il n'a pas dépendu")).toContain("qu'il n'a pas dépendu de nous d'éviter");
    expect(passageWith("tenoit mon")).toContain("tenoit mon ame dans la même agitation");
    expect(all.match(/désormais nuls pour moi|devoient être nuls pour moi/g)).toHaveLength(2);
    for (const slip of [" nuis pour", "médians", "Pile dans", "mourrois d'envie", "Magnanime", " 'que", " 'plus", "croient y eux"]) expect(all, slip).not.toContain(slip);
  });

  it("sets the lines of verse on lines of their own", () => {
    expect(passageWith("Je deviens vieux en apprenant toujours.")).toMatch(/^Je deviens vieux en apprenant toujours\.\nSolon répétoit souvent ce vers/);
    expect(passageWith("Magnanima menzogna")).toBe("Magnanima menzogna\u202F! or quando è il vero\nSì bello, che si possa a te preporre\u202F!");
    expect(passageWith("Nous avons été jadis")).toMatch(/ceux de Lacédémone\u00A0:\nNous avons été jadis\nJeunes, vaillans et hardis\.$/);
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      // The print's asterisks stand only for a name left out ("Mme ***", "M. F***").
      expect(text.replace(/\*\*\*/g, ""), text).not.toMatch(/[_*[\]\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["paroît", "sentimens", "connoissance", "cœur", "Mme ***", "M. F***", "herboriser"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the Promenades, in order", async () => {
    const { sectionsOf, ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const raw = stripGutenbergBoilerplate(readFileSync(FILE, "utf8")).replace(/\r\n?/g, "\n");
    // Against the file itself, its slips mended: from the first Promenade to the publisher's summaries, less the
    // headings and the figures.
    let text = raw;
    for (const [printed, read] of ERRATA) text = text.replaceAll(printed, read);
    const start = text.indexOf("\nPREMIÈRE PROMENADE\n\n\nMe voici");
    const body = text.slice(start, text.indexOf("\nSOMMAIRES\nDES PROMENADES", start));
    const headings = /^(?:[A-ZÈ]+ PROMENADE|\[Figure \d\d\])$/gm;
    expect(wordsOf(all)).toBe(wordsOf(body.replace(headings, "")));
    const sections = sectionsOf(raw);
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , passage]) => passage);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map((paragraph) => paragraph.text).join(" ")));
    }
  });
});
