// Märchen-Almanache, Wilhelm Hauff (scripts/works/de/maerchen-almanache.mjs): checks the built book file directly
// (public/books/maerchen-almanache.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=maerchen-almanache --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a piece, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "maerchen-almanache";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Almanac = { title: string; texts: { uri: string; sha256: string }[]; errata: [string, string][]; pieces: string[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ALMANACS: Almanac[];
  HEADS: Record<string, { drop: string[]; label: string }>;
  OTHER_HANDS: string[];
};

/** The keyed texts as the build caches them (the check against the source is skipped without them). */
const cached = (uri: string) => new URL(`../../../.cache/textgrid/${uri.replace("textgrid:", "")}.xml`, import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2738;
const TITLES = ["Märchen-Almanach auf das Jahr 1826", "Märchen-Almanach auf das Jahr 1827", "Märchen-Almanach auf das Jahr 1828"];
const LABELS = [
  [
    "Märchen als Almanach",
    "Die Karawane",
    "Die Geschichte von Kalif Storch",
    "Die Geschichte von Kalif Storch, II",
    "Die Geschichte von Kalif Storch, III",
    "Die Geschichte von Kalif Storch, IV",
    "Die Geschichte von Kalif Storch, V",
    "Die Geschichte von dem Gespensterschiff",
    "Die Geschichte von der abgehauenen Hand",
    "Die Errettung Fatmes",
    "Die Geschichte von dem kleinen Muck",
    "Das Märchen vom falschen Prinzen",
  ],
  ["Der Scheik von Alessandria und seine Sklaven", "Der Zwerg Nase", "Abner, der Jude, der nichts gesehen hat", "Der Affe als Mensch", "Die Geschichte Almansors"],
  ["Das Wirtshaus im Spessart", "Die Sage vom Hirschgulden", "Das kalte Herz, Erste Abteilung", "Saids Schicksale", "Die Höhle von Steenfoll", "Das kalte Herz, Zweite Abteilung"],
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A passage's index by a snippet of its text. */
const indexOf = (needle: string) => texts.findIndex((text) => text.includes(needle));
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * A text's letters as the TEI has them, read without the module's reader: its front, body and back (a frame story
 * opens in a front division) without Directmedia's descriptions, the headings, the notes, and the paragraphs the
 * module leaves out (`dropped`, as plain text).
 */
function keyedLetters(tei: string, dropped: Set<string>) {
  const body = tei.slice(tei.indexOf("<text>"), tei.indexOf("</text>"));
  const plain = (xml: string) => xml.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  return letters(
    body
      .replace(/<desc>[\s\S]*?<\/desc>/g, "")
      .replace(/<head\b[\s\S]*?<\/head>/g, "")
      .replace(/<note\b[\s\S]*?<\/note>/g, "")
      .replace(/<p\b[^>]*>([\s\S]*?)<\/p>/g, (p, inner: string) => (dropped.has(plain(inner)) ? "" : p))
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .normalize("NFC"),
  );
}

describe("Märchen-Almanache (maerchen-almanache)", () => {
  it("is three books, the almanacs of 1826, 1827 and 1828", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(TITLES);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Märchen-Almanache",
      language: "de",
      author: "Wilhelm Hauff",
      category: "fairy-tales-kids",
      // The almanacs "auf das Jahr 1826" to "1828" came out in the autumns of 1825 to 1827.
      yearLabel: "1825–1827",
      credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:pkd2.0" },
    });
    expect(work.englishTitle).toMatch(/Hauff's Fairy Tales/);
    expect(work.description).toMatch(/^In drei Rahmenerzählungen/);
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(TITLES);
  });

  it("has each almanac's pieces, in order, as the edition heads them", () => {
    expect(book.sections).toEqual(LABELS.flatMap((labels, b) => labels.map((label) => [b, label])));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens with Märchen als Almanach and closes in the Spessart", () => {
    expect(texts[0].startsWith("In einem schönen fernen Reiche, von welchem die Sage lebt, daß die Sonne in seinen ewig grünen Gärten niemals untergehe")).toBe(true);
    expect(texts.at(-1)!.endsWith("nur friedliche und freundliche Erinnerungen hatte, wenn er zurückdachte an das Wirtshaus im Spessart.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    const firstOf = (b: number) => texts[book.passages.findIndex(([section]) => book.sections[section][0] === b)];
    expect(firstOf(1).startsWith("Der Scheik von Alessandria, Ali Banu, war ein sonderbarer Mann")).toBe(true);
    expect(firstOf(2).startsWith("Vor vielen Jahren, als im Spessart die Wege noch schlecht")).toBe(true);
  });

  it("leaves out the edition's lines for the pieces by other hands, and opens the frame again after a break", async () => {
    const { OTHER_HANDS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    for (const line of OTHER_HANDS) expect(all).not.toContain(line.slice(1, 30));
    expect(all).not.toMatch(/\[|\]|Es folgt|Schöll|Morier|Wilhelm Grimm/);
    // Hauff's frame around them stays: it speaks of the tale of the baked head the slaves have just heard.
    expect(all).toContain("So die Geschichte von dem gebackenen Kopf, die wir soeben gehört haben.");
    const k = indexOf("Der Scheik äußerte seinen Beifall über diese Erzählung.");
    expect(texts[k - 1].endsWith("begab sich daselbst folgende sonderbare Geschichte.«")).toBe(true);
  });

  it("leaves out the subtitles and the bracketed numeral the labels take, and keeps a letter's signature on its own line", () => {
    for (const heading of ["Ein Märchen", "Erste Abteilung", "Zweite Abteilung", "Eine schottländische Sage", "[I]"]) {
      expect(texts.some((text) => text.startsWith(heading) || text.includes(`\n${heading}\n`)), heading).toBe(false);
    }
    expect(passageWith("König Sadi.‹").endsWith("wenn er es nicht sogleich meinem Sohne ausliefert. –\nKönig Sadi.‹")).toBe(true);
    expect(passageWith("Ihre unglückliche\nGemahlin.«\nEr reichte den merkwürdigen Brief")).toBeTruthy();
  });

  it("sets the songs and spells as verse, and the edition's marks with the apostrophe curved", () => {
    expect(all).toContain("»Kleiner Muck, kleiner Muck,\nWohnst in einem großen Haus,");
    expect(all).toContain("»Schatzhauser im grünen Tannenwald,\nBist schon viel’ hundert Jahre alt,");
    expect(all).not.toMatch(/['"„“‚‘]|\.\.\./);
    // Hauff's forms, which the edition keeps.
    for (const kept of ["um die eilfte Stunde", "aus zehen Röhren", "Käfigt", "Drometar", "zu Ruhe gesetzt"]) expect(all, kept).toContain(kept);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060『』]|^\s|\s$|  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends nearly every passage on a sentence, with its quotation marks paired", () => {
    // A sentence longer than a card is cut at its clauses: 5 of the passages as cut end inside one (0.2%), and the frame
    // ends on a colon where the edition leaves out the piece it announces.
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).length).toBeLessThanOrEqual(5);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect((text.match(/›/g) ?? []).length, text).toBe((text.match(/‹/g) ?? []).length);
    }
  });

  it("makes the errata, where the keying splits or misspells a word", () => {
    for (const read of ["und wenden mir altklug den Rücken zu", "erstaunt über die Anklage, und sprach", "wogten in Zaleukos’ Brust", "einen tüchtigen Biß hinein", "gute Geschäfte gemacht", "ist entflohen", "keinen Barbier mehr gebraucht,", "bis der Widerstand aufhörte"]) {
      expect(all, read).toContain(read);
    }
    for (const keyed of ["wen den mir", "die Anlage,", "Biß hin ein", "ge macht", "enflohen", "sei nen", "Vater land", "ent schlossen"]) expect(all, keyed).not.toContain(keyed);
  });

  it.skipIf(!existsSync(cached("textgrid:pkd3.0")))("keeps every letter of each almanac, in order, but where an erratum changes one or a line is left out", async () => {
    const { ALMANACS, HEADS, OTHER_HANDS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    // The lines the module leaves out: the edition's lines for pieces by other hands, the subtitles and the bracketed
    // numeral the labels take, and Kalif Storch's numerals, which head its parts.
    const dropped = new Set([...OTHER_HANDS, ...Object.values(HEADS).flatMap((head) => head.drop), "II", "III", "IV", "V"]);
    ALMANACS.forEach((almanac, b) => {
      const source = almanac.errata.reduce(
        (out, [from, to]) => {
          const [x, y] = [letters(from), letters(to)];
          if (x === y) return out;
          expect(out.split(x).length - 1, from).toBe(1);
          return out.replace(x, y);
        },
        almanac.texts.map((text) => keyedLetters(readFileSync(cached(text.uri), "utf8"), dropped)).join(""),
      );
      const own = letters(texts.filter((_, i) => book.sections[book.passages[i][0]][0] === b).join(""));
      expect(own, almanac.title).toBe(source);
    });
  });
});
