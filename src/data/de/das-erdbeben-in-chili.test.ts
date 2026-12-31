// Das Erdbeben in Chili, Heinrich von Kleist (scripts/works/de/das-erdbeben-in-chili.mjs): checks the built book file directly
// (public/books/das-erdbeben-in-chili.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=das-erdbeben-in-chili --no-catalog
// A short tale (SHORT_TALES in src/data/books.test.ts). The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "das-erdbeben-in-chili";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string][];
  TEXTGRID: { uri: string; sha256: string };
};

/** The keyed text as the build caches it (the check against the source is skipped without it). */
const TEI = new URL("../../../.cache/textgrid/r0tx.0.xml", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 127;
/** The five stages of the story. */
const LABELS = ["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/** The story's letters as the TEI has them, read without the module's reader: the body without its headings. */
function keyedLetters(tei: string) {
  const body = tei.slice(tei.indexOf("<body"), tei.indexOf("</body>"));
  return letters(
    body
      .replace(/<head\b[\s\S]*?<\/head>/g, "")
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .normalize("NFC"),
  );
}

describe("Das Erdbeben in Chili (das-erdbeben-in-chili)", () => {
  it("is one book, the story, a short tale", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Das Erdbeben in Chili"]);
    // The reviews may join at most 75% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Das Erdbeben in Chili",
      englishTitle: "The Earthquake in Chile",
      language: "de",
      author: "Heinrich von Kleist",
      category: "novels",
      // The Erzählungen of 1810; the Morgenblatt printed the story as "Jeronimo und Josephe" in 1807.
      yearLabel: "1810",
      credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:r0tx.0" },
    });
    expect(work.description).toMatch(/^Das große Erdbeben von 1647 rettet in St. Jago/);
    expect(work.caution).toBeUndefined();
  });

  it("has the five stages of the story, in order, each a fifth of its passages as cut", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // Each stage is a fifth of the passages as cut, in order; the reviews join passages only within a stage, so after them
    // the stages hold unequal shares, every one of them some.
    for (let stage = 0; stage < 5; stage++) expect(order).toContain(stage);
  });

  it("opens with Jeronimo at the pillar, closes with Don Fernando's foster son, without the heading", () => {
    expect(texts[0].startsWith("In St. Jago, der Hauptstadt des Königreichs Chili, stand gerade in dem Augenblicke der großen Erderschütterung vom Jahre 1647")).toBe(true);
    expect(texts.at(-1)!.endsWith("so war es ihm fast, als müßt er sich freuen.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(4);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(96);
    expect(all).not.toContain("Entstanden");
  });

  it("sets the print's marks: „…“, the long dash and the curved apostrophe", () => {
    expect(all).not.toMatch(/['"–»«›‹]|(?<!\p{L})-|-(?=[.;:!?“])/u);
    expect(all).toContain("und schlug den Arm um Josephen: „ich bin Don Fernando Ormez, Sohn des Commendanten der Stadt, den ihr alle kennt.“");
    expect(all).toContain("riefen: sie ist’s, sie ist’s! und: bringt sie zu Tode!");
    expect(all).toContain("liebreich mit dem Haupte zu. — In Jeronimos und Josephens Brust");
    // The 1978 edition sets the second cry in the pattern of the others, where the print has "und er ist Jeronimo Rugera;".
    expect(passageWith("und: sie sind die gotteslästerlichen Menschen! eine dritte")).toContain("und: er ist Jeronimo Rugera! eine andere");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]\uE000-\uF8FF\u0000-\u001F\u2060『』]|^\s|\s$|  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, or a clause of one, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it("makes the errata, where the keyed text departs from the 1810 print", () => {
    for (const read of [
      "und sie mit Bescheidenheit fragte",
      "als sich schon die Nachricht verbreitete",
      "allen Fürsten der Hölle übergab!",
      "welche schwer an den Füßen verwundet",
      "indem sie an Jeronimos Armen zuckte",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const keyed of ["Beschei denheit", "Nach richt", "über gab", "in den Füßen", "Jeronimos Arm zuckte"]) {
      expect(all, keyed).not.toContain(keyed);
    }
  });

  it.skipIf(!existsSync(TEI))("keeps every letter of the story, in order, but where an erratum changes one", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    // The errata that change letters, each made once in the source's letters as the module makes it in the text.
    const source = ERRATA.reduce((out, [from, to]) => {
      const [a, b] = [letters(from), letters(to)];
      if (a === b) return out;
      expect(out.split(a).length - 1, from).toBe(1);
      return out.replace(a, b);
    }, keyedLetters(readFileSync(TEI, "utf8")));
    expect(letters(texts.join(""))).toBe(source);
  });
});
