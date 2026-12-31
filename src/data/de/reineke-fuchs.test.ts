// Reineke Fuchs, Johann Wolfgang von Goethe (scripts/works/de/reineke-fuchs.mjs): checks the built book file directly
// (public/books/reineke-fuchs.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=reineke-fuchs --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a canto, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "reineke-fuchs";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string][];
  TEXTGRID: { uri: string; sha256: string };
};

/** The keyed text as the build caches it (the check against the source is skipped without it). */
const TEI = new URL("../../../.cache/textgrid/11h5b.0.xml", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 794;
/** The twelve cantos, as the edition heads them. */
const CANTOS = ["Erster", "Zweiter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebenter", "Achter", "Neunter", "Zehnter", "Eilfter", "Zwölfter"].map((n) => `${n} Gesang`);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/** The poem's letters as the TEI has them, read without the module's reader: the body without headings and Directmedia's lines. */
function keyedLetters(tei: string) {
  const body = tei.slice(tei.indexOf("<body"), tei.indexOf("</body>"));
  return letters(
    body
      .replace(/<(head|desc|note)\b[\s\S]*?<\/\1>/g, "")
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .normalize("NFC"),
  );
}

describe("Reineke Fuchs (reineke-fuchs)", () => {
  it("is one book, the poem", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Reineke Fuchs"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Reineke Fuchs",
      englishTitle: "Reynard the Fox",
      language: "de",
      author: "Johann Wolfgang von Goethe",
      category: "plays-epics",
      // The first edition, in Goethe's Neue Schriften, 1794.
      yearLabel: "1794",
      joiner: "\n",
      credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:11h5b.0" },
    });
    expect(work.description).toMatch(/^Vom Pfingsthof des Königs Nobel/);
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the twelve cantos in order", () => {
    expect(book.sections).toEqual(CANTOS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(CANTOS.length - 1);
  });

  it("opens at Whitsun and closes on the poet's Amen, without the title", () => {
    expect(texts[0].startsWith("Pfingsten, das liebliche Fest, war gekommen; es grünten und blühten\nFeld und Wald; auf Hügeln und Höhn, in Büschen und Hecken\n")).toBe(true);
    expect(texts.at(-1)!.endsWith("Endigt sich unser Gedicht von Reinekens Wesen und Taten.\nUns verhelfe der Herr zur ewigen Herrlichkeit! Amen.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(all).not.toContain("In zwölf Gesängen");
    expect(all).not.toMatch(/Erstdruck|Gesang\n/);
  });

  it("keeps each hexameter on a line of its own, and the edition's guillemets paired", () => {
    for (const text of texts) {
      // A blank line parts two verse paragraphs.
      for (const line of text.split("\n").filter(Boolean)) {
        expect(line.length, line).toBeLessThan(110);
        expect(line, line).toMatch(/^[»›(]*\p{Lu}/u);
      }
    }
    expect(passageWith("Kratzefuß, Tochter Hennings des Hahns")).toContain("»Kratzefuß, Tochter Hennings des Hahns, die beste der Hennen,");
    // No verse paragraph begins inside a sentence: a blank line follows a line that ends one, or a colon.
    for (const text of texts) for (const seam of text.matchAll(/([^\n]*)\n\n/g)) expect(seam[1], text).toMatch(/[.!?…:][«‹»›]*$/u);
    expect(all).toContain("sie sahen die Schwänzchen\nHängen vom Rücken herab");
    expect(all).toContain("doch soll es ihm nimmer gelingen,\nSeine Lüge zur Wahrheit zu machen");
  });

  it("makes the errata, where the keyed text departs from the old printings", async () => {
    for (const read of [
      "Endlich, rief er ihn an",
      "Hinzen führt ich nach Mäusen",
      "Solche Buße leg’ ich Euch auf",
      "und aller Rat ist vergebens",
      "ihr könnt es mit Ehren",
      "da sahn wir von weitem",
      "vergebet mir nun die sündigen Werke!",
      "Wo sie erschien, sah jeder auf sie",
      "es schmerz’ Euch der Leib",
      "der andre Nimmersatt",
      "das sagt’ er",
      "ich habe sie immer gegessen",
      "die Burg des Königs erblickte",
      "und so besteht es zu Rechte",
      "Ich will es erfahren",
      "sollen erfahren, wie Reineke schändlich gelogen",
      "Und von den Füßen und lachten darob",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const keyed of ["Endlid", "fahrt ich", "und Euer Rat ist", "Werkel", "seh jeder", "es schmerzt’ Euch", "der andere Nimmersatt", "sagt’er", "immerge gessen", "erblick te", "Rech te", "er fahren", "wie, Reineke", "von den Fußen"]) {
      expect(all, keyed).not.toContain(keyed);
    }
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(ERRATA).toHaveLength(17);
  });

  it("sets the curved apostrophe and the long dash", () => {
    expect(all).not.toMatch(/['"–„“”]/);
    expect(all).toContain("verschont’ er");
    expect((all.match(/—/g) ?? []).length).toBe(17);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060]|^\s|\s$| \n|\n |  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends nearly every passage on a sentence, with its quotation marks paired", () => {
    // A sentence longer than a card is cut at a line's end: a few passages end inside one, within the 0.5% allowed.
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).length).toBeLessThanOrEqual(Math.floor(texts.length * 0.005));
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect((text.match(/›/g) ?? []).length, text).toBe((text.match(/‹/g) ?? []).length);
    }
  });

  it.skipIf(!existsSync(TEI))("keeps every letter of the poem, in order, but where an erratum changes one", async () => {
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
