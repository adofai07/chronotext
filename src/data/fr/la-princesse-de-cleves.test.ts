// La Princesse de Clèves, Madame de La Fayette (scripts/works/fr/la-princesse-de-cleves.mjs): checks the built book file
// directly (public/books/la-princesse-de-cleves.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-princesse-de-cleves --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a part, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "la-princesse-de-cleves";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; PARTS: [number, string, string, string, string[], string][] };
type Wikisource = { wikisource: (lang: string) => { renderedText: (html: string) => { paragraphs: (string | symbol)[] } } };

/** The four parts' pages as the build caches them, rendered (the coverage check is skipped without them). */
const REVIDS = [9098471, 9100722, 9100723, 9100724];
const FILES = REVIDS.map((revid) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url));
/** Passages as cut, before any review. */
const AS_CUT = 1293;
const LABELS = ["Première partie", "Seconde partie", "Troisième partie", "Quatrième partie"];
const FIRST = "La magnificence et la galanterie n’ont jamais paru en France avec tant d’éclat que dans les dernières années du règne de Henri II.";
const LAST = "et sa vie, qui fut assez courte, laissa des exemples de vertu inimitables.";
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const lettersOf = (text: string) => text.normalize("NFC").replace(/[^\p{L}\p{N}]/gu, "");

describe("La Princesse de Clèves (la-princesse-de-cleves)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["La Princesse de Clèves"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "La Princesse de Clèves",
      englishTitle: "The Princess of Clèves",
      language: "fr",
      author: "Madame de La Fayette",
      category: "novels",
      yearLabel: "1678",
    });
    expect(work.description).toBe(
      "À la cour d'Henri II, Mlle de Chartres épouse le prince de Clèves sans l'aimer, s'éprend du duc de Nemours, avoue cette passion à son mari et, veuve, renonce à celui qu'elle aime.",
    );
    // A Wikisource text asks for no credit, and every page of it is validated.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the four parts, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens at the court of Henri II and closes on the princess's retreat, without the headings or the closing lines", () => {
    expect(texts[0]).toBe(FIRST);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["LA PRINCESSE", "DE CLÈVES.", "SECONDE PARTIE", "fin de la première partie", "dernière partie", "LE LIBRAIRE AU LECTEUR"]) expect(all, left).not.toContain(left);
  });

  it("keeps the 1820 printing's spelling and Mme de Thémines's letter in its marks", () => {
    for (const kept of ["par-tout", "guères", "très-fâché", "madame de Clèves"]) expect(all, kept).toContain(kept);
    expect(passageWith("Je vous ai trop aimé pour vous laisser croire")).toContain("et la trouva telle\u00A0: «\u202FJe vous ai trop aimé");
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]\u2060-\u2064\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "fr"), text).toBe(true);
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!FILES.every((file) => existsSync(file)))("keeps every letter of each part, in order, as fr.wikisource renders it", async () => {
    const { wikisource } = await load<Wikisource>("../../../scripts/lib/sources/wikisource.mjs");
    const { PARTS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    for (const [i, file] of FILES.entries()) {
      const { paragraphs } = wikisource("fr").renderedText(JSON.parse(readFileSync(file, "utf8")).parse.text);
      const [, , label, , heading, closing] = PARTS[i];
      const words = paragraphs.filter((p): p is string => typeof p === "string");
      // The page's paragraphs less the headings over the part and the line that closes it.
      expect(words.slice(0, heading.length)).toEqual(heading);
      expect(words.at(-1)).toBe(closing);
      const passages = book.passages.filter(([section]) => section === i).map(([, , text]) => text);
      expect(lettersOf(passages.join(" ")), label).toBe(lettersOf(words.slice(heading.length, -1).join(" ")));
    }
  });
});
