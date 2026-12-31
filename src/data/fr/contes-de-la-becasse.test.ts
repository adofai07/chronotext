// Contes de la bécasse, Guy de Maupassant (scripts/works/fr/contes-de-la-becasse.mjs): checks the built book file
// directly (public/books/contes-de-la-becasse.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=contes-de-la-becasse --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "contes-de-la-becasse";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Story = { title: string; sections: { label: string; paragraphs: ({ text: string } | symbol)[] }[] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; storiesOf: (body: string, html: string) => Story[] };

/** The Gutenberg file and the ebook's HTML the module pins, as the build caches them (the coverage check is skipped without them). */
const FILE = new URL("../../../.cache/gutenberg/11714.txt", import.meta.url);
const HTML = new URL("../../../.cache/web/fr/gutenberg/pg11714-images.html", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 907;
/** The seventeen stories, one book each, as the table titles them. */
const STORIES = [
  "La Bécasse", "Ce cochon de Morin", "La Folle", "Pierrot", "Menuet", "La Peur", "Farce normande", "Les Sabots", "La Rempailleuse",
  "En mer", "Un Normand", "Le Testament", "Aux Champs", "Un Coq chanta", "Un Fils", "Saint-Antoine", "L'Aventure de Walter Schnaffs",
];
/** The sections: each story by its title, Ce cochon de Morin by its three parts. */
const SECTIONS: [number, string][] = STORIES.flatMap((title, b): [number, string][] => (b === 1 ? [[1, "I"], [1, "II"], [1, "III"]] : [[b, title]]));
/** The dedications over the stories, from the second on. */
const DEDICATIONS = [
  "A M. Oudinot.", "A Robert de Bannières.", "A Henry Roujon.", "A Paul Bourget.", "A J. K. Huysmans.", "A A. de Joinville.",
  "A Léon Fontaine.", "A Léon Hennique.", "A Henry Céara.", "A Paul Alexis.", "A Paul Hervieu.", "A Octave Mirbeau.",
  "A René Billotte.", "A René Maizeroy.", "A X. Charmes.", "A Robert Pinchon.",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Contes de la bécasse (contes-de-la-becasse)", () => {
  it("is the seventeen stories, one book each, in the book's order", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(STORIES);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Contes de la bécasse",
      englishTitle: "Tales of the Woodcock",
      language: "fr",
      author: "Guy de Maupassant",
      category: "series-canons",
      yearLabel: "1883",
    });
    expect(work.description).toBe(
      "Des histoires que le vieux baron des Ravots fait conter à ses amis devant une tête de bécasse jusqu'à l'aventure de Walter Schnaffs, les dix-sept contes du recueil, avec La Peur, Aux Champs et La Rempailleuse.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("cites a story by its title, Ce cochon de Morin by its parts", () => {
    expect(book.sections).toEqual(SECTIONS);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(SECTIONS.length - 1);
  });

  it("opens on the old baron des Ravots and closes on the colonel decorated, without the title page or the table", () => {
    expect(texts[0].startsWith("Le vieux baron des Ravots avait été pendant quarante ans le roi des chasseurs de sa province.")).toBe(true);
    expect(texts.at(-1)!.endsWith("qui enleva cette affaire à la tête des gardes nationaux de La Roche-Oysel, fut décoré.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["SEIZIÈME ÉDITION", "TABLE", "FIN", "1894", "Gutenberg", "*"]) expect(all, left).not.toContain(left);
  });

  it("keeps each story's dedication on a line of its own over its first passage", () => {
    for (const [b, dedication] of DEDICATIONS.entries()) {
      const first = book.passages.find(([section]) => book.sections[section][0] === b + 1)!;
      expect(first[2].startsWith(`${dedication}\n`), dedication).toBe(true);
    }
  });

  it("sets the row of dots in Un Normand and the testament's signature on lines of their own", () => {
    expect(passageWith(".".repeat(41))).toMatch(/\u202F»\n\.{41}\nCette supplique se termine ainsi\u00A0:/);
    expect(passageWith("MATHILDE DE CROIXLUCE")).toMatch(/mon dernier désir\.\n«\u202FMATHILDE DE CROIXLUCE\.\u202F»$/);
  });

  it("puts right the transcription's misreadings and pairs the print's quotation marks", () => {
    for (const [right, wrong] of [["du Fanal des Charentes", "du nal des"], ["l'œil troublé", "l'œil trouble,"], ["perclus de saisissement", "perdus de saisissement"]]) {
      expect(all, right).toContain(right);
      expect(all, wrong).not.toContain(wrong);
    }
    // The print's own misprints stay.
    for (const kept of ["enbaumée", "leur fourches", "Non de D..."]) expect(all, kept).toContain(kept);
    expect(passageWith("Ça, mon ami, dis-je à Labarbe")).toMatch(/traitât de «\u202Fcochon\u202F»\u202F\?\u202F»$/);
    // Labarbe's speech closes with the words he quotes, each with its own mark.
    expect(passageWith("Tiens, Labarbe n'a pas volé")).toMatch(/après vous avoir vue\u00A0: «\u202FTiens, Labarbe n'a pas volé ce qui lui arrive, mais il a de la chance tout de même\.\u202F»\u202F» Elle se remit à rire/);
    expect(passageWith("Voilà le seul amour profond")).toMatch(/dans ma vie\. Le médecin se tut\./);
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]#\u2060-\u2064\u001F\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["cœur", "œil", "œuvre", "œsophage", "moelleux", "moelles"]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/\b(?:coeur|oeil|oeuvre|oesophage)\b/);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "fr"), `…${text.slice(-40)}`).toBe(true);
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE) || !existsSync(HTML))("keeps every letter of every story, in order", async () => {
    const { storiesOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const stories = storiesOf(stripGutenbergBoilerplate(readFileSync(FILE, "utf8")), readFileSync(HTML, "utf8"));
    expect(stories.map(({ title }) => title)).toEqual(STORIES);
    const sections = stories.flatMap(({ sections: list }, b) => list.map((section) => [b, section] as const));
    expect(sections.map(([b, { label }]) => [b, label])).toEqual(SECTIONS);
    for (const [s, [, { label, paragraphs }]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const source = paragraphs.filter((p): p is { text: string } => typeof p !== "symbol").map(({ text }) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(source.join(" ")));
    }
  });
});
