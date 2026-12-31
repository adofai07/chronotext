// Jürg Jenatsch, Conrad Ferdinand Meyer (scripts/works/de/juerg-jenatsch.mjs): checks the built book file directly
// (public/books/juerg-jenatsch.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=juerg-jenatsch --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "juerg-jenatsch";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string][];
  TEXTGRID: { uri: string; sha256: string };
};

/** The keyed text as the build caches it (the check against the source is skipped without it). */
const TEI = new URL("../../../.cache/textgrid/sd2m.0.xml", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1784;
/** The chapters of the three books, as the keyed text heads them. */
const NUMBERS = ["Erstes", "Zweites", "Drittes", "Viertes", "Fünftes", "Sechstes", "Siebentes", "Achtes", "Neuntes", "Zehntes", "Elftes", "Zwölftes", "Dreizehntes", "Vierzehntes"];
const LABELS = [
  ...NUMBERS.slice(0, 7).map((n) => `Erstes Buch, ${n} Kapitel`),
  ...NUMBERS.slice(0, 7).map((n) => `Zweites Buch, ${n} Kapitel`),
  ...NUMBERS.map((n) => `Drittes Buch, ${n} Kapitel`),
  "Drittes Buch, Letztes Kapitel",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/** The novel's letters as the TEI has them, read without the module's reader: its body without headings. */
function keyedLetters(tei: string) {
  const body = tei.slice(tei.indexOf("<body"), tei.indexOf("</body>"));
  return letters(
    body
      .replace(/<desc>[\s\S]*?<\/desc>/g, "")
      .replace(/<head\b[\s\S]*?<\/head>/g, "")
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .normalize("NFC"),
  );
}

describe("Jürg Jenatsch (juerg-jenatsch)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Jürg Jenatsch"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Jürg Jenatsch",
      englishTitle: "Jürg Jenatsch",
      language: "de",
      author: "Conrad Ferdinand Meyer",
      category: "novels",
      // The book of 1876; the novel first ran in Die Literatur in 1874, and the text is that of 1882.
      yearLabel: "1876",
      credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:sd2m.0" },
    });
    expect(work.description).toMatch(/^Der Bündner Pfarrer Jürg Jenatsch wird im Dreißigjährigen Krieg/);
    expect(work.caution).toBeUndefined();
  });

  it("has the chapters of the three books, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(new Set(order).size).toBe(LABELS.length);
  });

  it("opens on the Julier pass and closes on Jenatsch's burial, without the title", () => {
    expect(texts[0].startsWith("Die Mittagssonne stand über der kahlen, von Felshäuptern umragten Höhe des Julierpasses")).toBe(true);
    expect(texts.at(-1)!.endsWith("ihn mit ungewöhnlichen, seinen Verdiensten um das Land angemessenen Ehren zu bestatten.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Eine Bündnergeschichte", "Erstdruck", "Laaths"]) expect(all, left).not.toContain(left);
  });

  it("keeps the text clean, with the edition's guillemets and the long dash: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]'"–„“”\u00A0\u2060『』「」\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|\.\.\.|\. \. \.|^\s|\s$| {2}| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
    // The edition's spelling, and its correction of the print's misprint "Wir könntet".
    for (const kept of ["Murmeltieres", "venezianisch", "Intrigen", "verfemt", "»Wie könntet Ihr an mir zweifeln?«", "Ludwig XIII. und Richelieu", "Bun dì"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("sets Pancraz's salutation on a line of its own and reads the title of Serbelloni's paper with its sentence", () => {
    expect(passageWith("Hochmögender Herr Oberst,")).toMatch(/und las:\n»Hochmögender Herr Oberst,\nich erdreiste mich/);
    expect(passageWith("Pater Pancraz.«")).toMatch(/täglich betende Pater Pancraz\.« Das Schreiben des Kapuziners/);
    expect(passageWith("Progetto ossia Idea")).toContain("hervorgegangenen Buchstaben Progetto ossia Idea geschrieben stand.");
    expect(passageWith("So zog er über das Gebirge.")).toMatch(/\nSo zog er über das Gebirge\.$/);
  });

  it("starts a passage at each of the edition's blank lines inside a chapter", () => {
    for (const opening of ["Hier verjagte der sausende Sturm", "Am Abende des Tages, der den Hauptmann", "Der Eindruck seiner Gegenwart war für Lucretia", "Und Lucretia war es gewesen"]) {
      expect(texts.some((text) => text.startsWith(opening)), opening).toBe(true);
    }
  });

  it("ends every passage on a sentence, with its quotation marks paired, the single ones too", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect(count(text, /›/g), text).toBe(count(text, /‹/g));
    }
  });

  it("makes the errata, where the keyed text departs from the print it was keyed from", () => {
    for (const read of [
      "»So seid ihr aber, ihr Zürcher«, fuhr Planta fort",
      "Das Mordbeil habe der alte Kastellan Lucas",
      "Während der Sommer- und Herbstmonate eines einzigen Jahres",
      "als dich ein schmähliches Ende nehmen lassen.",
      "einer gewissen geheimen Feme gegenüber",
      "Kurz, sie hat den stärkern Jürg",
      "den Pfarrer Alexander in Ardenn, mitzunehmen hast",
      "mit Jubel — und fluchte wütend",
      "form- und regellos",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const keyed of ["Krad", "Mordheil", "Malland", "Sommer«", "wor den", "standhaft den Augen blick", "Gastbaus", "Kurz sie hat"]) {
      expect(all, keyed).not.toContain(keyed);
    }
  });

  it.skipIf(!existsSync(TEI))("keeps every letter of the novel, in order, but where an erratum changes one", async () => {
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
