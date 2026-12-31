// Die Leute von Seldwyla, Gottfried Keller (scripts/works/de/die-leute-von-seldwyla.mjs): checks the built book file
// directly (public/books/die-leute-von-seldwyla.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=die-leute-von-seldwyla --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a story, with a space between them (or the
// line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "die-leute-von-seldwyla";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string][];
  START_LIMIT: number;
  STORIES: { uri: string; sha256: string; book: string }[];
};

/** The keyed texts as the build caches them (the check against the source is skipped without them). */
const cached = (uri: string) => new URL(`../../../.cache/textgrid/${uri.replace("textgrid:", "")}.xml`, import.meta.url);
const FIRST_TEI = cached("textgrid:qr9j.0");
/** Passages as cut, before any review. */
const AS_CUT = 4226;
/** The sections of each volume: Keller's introduction, the stories, the chapters of "Das verlorne Lachen". */
const LABELS = [
  [0, "Einleitung"],
  [0, "Pankraz, der Schmoller"],
  [0, "Romeo und Julia auf dem Dorfe"],
  [0, "Frau Regel Amrain und ihr Jüngster"],
  [0, "Die drei gerechten Kammacher"],
  [0, "Spiegel, das Kätzchen"],
  [1, "Einleitung"],
  [1, "Kleider machen Leute"],
  [1, "Der Schmied seines Glückes"],
  [1, "Die mißbrauchten Liebesbriefe"],
  [1, "Dietegen"],
  [1, "Das verlorne Lachen, Erstes Kapitel"],
  [1, "Das verlorne Lachen, Zweites Kapitel"],
  [1, "Das verlorne Lachen, Drittes Kapitel"],
  [1, "Das verlorne Lachen, Viertes Kapitel"],
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/** A story's letters as its TEI has them, read without the module's reader: its front and body without headings. */
function keyedLetters(tei: string) {
  const text = tei.slice(tei.indexOf("<text>"), tei.indexOf("</text>"));
  return letters(
    text
      .replace(/<desc>[\s\S]*?<\/desc>/g, "")
      .replace(/<head\b[\s\S]*?<\/head>/g, "")
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .normalize("NFC"),
  );
}

describe("Die Leute von Seldwyla (die-leute-von-seldwyla)", () => {
  it("is two books, the collection's volumes", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Erster Band", "Zweiter Band"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Die Leute von Seldwyla",
      englishTitle: "The People of Seldwyla",
      language: "de",
      author: "Gottfried Keller",
      category: "series-canons",
      // The first volume of 1856 and the second of 1873–1874.
      yearLabel: "1856–1874",
      credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:qsth.0" },
    });
    expect(work.description).toMatch(/^Zehn Erzählungen aus der erfundenen Schweizer Kleinstadt Seldwyla/);
    expect(work.caution).toBeUndefined();
  });

  it("has Keller's introductions and the ten stories, in order", () => {
    expect(book.sections).toEqual(LABELS);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(new Set(order).size).toBe(LABELS.length);
  });

  it("opens on what Seldwyla means and closes on the pastor's new trade, without the edition's matter", () => {
    expect(texts[0].startsWith("Seldwyla bedeutet nach der älteren Sprache einen wonnigen und sonnigen Ort")).toBe(true);
    expect(texts.at(-1)!.endsWith("denn er, der Pfarrer, glaubte nicht leicht, was ihm einer vorgab.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The second volume's introduction opens its book.
    const second = book.passages.findIndex(([section]) => book.sections[section][0] === 1);
    expect(texts[second].startsWith("Seit die erste Hälfte dieser Erzählungen erschienen")).toBe(true);
    for (const left of ["Ein Märchen", "Erstdruck", "Sämtliche Werke"]) expect(all, left).not.toContain(left);
  });

  it("keeps the text clean, with the edition's guillemets and the long dash: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]'"–„“”\u00A0\u2060『』「」\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|\.\.\.|^\s|\s$| {2}| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
    // The edition's forms, among them the first edition's readings it keeps.
    for (const kept of ["Es war ein seltsamer Mann", "Werkführers", "zutulicher", "Goldgülden", "hievon", "eilf", "Jukundi", "Wolfhartsgeeren"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("sets the letters' salutations and the sermon's Amen on lines of their own, and reads the signature with its sentence", () => {
    expect(passageWith("Teuerste Freundin meiner Seele!")).toMatch(/folgender Brief:\n»Teuerste Freundin meiner Seele!/);
    expect(passageWith("»Edler Mann!")).toMatch(/zu Hause fand:\n»Edler Mann!/);
    expect(passageWith("Käthchen Ambach.«")).toMatch(/womit ich mich zeichne Ihre ergebenste Käthchen Ambach\.« Als Viggi diesen Brief gelesen,/);
    expect(passageWith("Hundertmal dich selbst erneun.")).toMatch(/Hundertmal dich selbst erneun\.\n»?Amen!«\nHatte er dermaßen wohlklingend/);
  });

  it("starts a passage at each of the edition's blank lines inside a story", () => {
    for (const opening of ["So lautete die Geschichte von Pankrazens Leben", "An dem schönen Flusse, der eine halbe Stunde entfernt", "Inzwischen erhob auch Nettchen sich", "Ursula und ihre Tochter waren von dem Zusammentreffen"]) {
      expect(texts.some((text) => text.startsWith(opening)), opening).toBe(true);
    }
  });

  it("ends its passages on a sentence but for a few long periods cut at a comma, with the quotation marks paired", async () => {
    const { START_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).length / AS_CUT).toBeLessThanOrEqual(0.005);
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).length / AS_CUT).toBeLessThan(START_LIMIT);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect(count(text, /›/g), text).toBe(count(text, /‹/g));
    }
  });

  it("makes the errata, where the keyed text departs from the print it was keyed from", () => {
    for (const read of [
      "besonders mit den Händen in den Bächen",
      "nun auch einem Sternbilde glich",
      "daß Jobst ihn überhaupt gefaßt hatte",
      "nach Mailand",
      "Auf allen Wegen eilten die rüstigen Gestalten",
      "wenigstens in einem bedeutenden Tonwerk",
      "da ich darin eine große Ordnung",
      "Ich kann arbeiten, soviel ich will",
      "um sich zu küssen;",
      "schnöder Herz- und Gefühllosigkeit",
      "Stein- und Braunkohlen",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const keyed of ["Fländen", "Sterntilde", "lobst", "Malland", "Wege:", "Handlunge ", "Ich, kann", "um sich, zu", " de Schulter"]) {
      expect(all, keyed).not.toContain(keyed);
    }
  });

  it.skipIf(!existsSync(FIRST_TEI))("keeps every letter of the ten stories, in order, but where an erratum changes one", async () => {
    const { ERRATA, STORIES } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    // The errata that change letters, each made once in the source's letters as the module makes it in the text.
    const source = ERRATA.reduce(
      (out, [from, to]) => {
        const [a, b] = [letters(from), letters(to)];
        if (a === b) return out;
        expect(out.split(a).length - 1, from).toBe(1);
        return out.replace(a, b);
      },
      STORIES.map((story) => keyedLetters(readFileSync(cached(story.uri), "utf8"))).join(""),
    );
    expect(letters(texts.join(""))).toBe(source);
  });
});
