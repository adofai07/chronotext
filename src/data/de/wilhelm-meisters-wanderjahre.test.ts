// Wilhelm Meisters Wanderjahre, Johann Wolfgang von Goethe (scripts/works/de/wilhelm-meisters-wanderjahre.mjs): checks
// the built book file directly (public/books/wilhelm-meisters-wanderjahre.json), so it runs before the work is in the
// catalog. Rebuild with
//   node scripts/build-books.mjs --only=wilhelm-meisters-wanderjahre --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them;
// the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "wilhelm-meisters-wanderjahre";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string][];
  TEXTGRID: { uri: string; sha256: string };
  POEMS: { uri: string; title: string | null; close?: string }[];
};

/** The keyed texts as the build caches them (the check against the source is skipped without them). */
const TEI = new URL("../../../.cache/textgrid/11h9j.0.xml", import.meta.url);
const POEM_TEIS = ["11gv7.0", "11h47.0"].map((id) => new URL(`../../../.cache/textgrid/${id}.xml`, import.meta.url));
/** Passages as cut, before any review. */
const AS_CUT = 3588;
/** The chapters of each book, as the edition numbers them, and the sayings that close the second and third. */
const ORDINALS = ["Erstes", "Zweites", "Drittes", "Viertes", "Fünftes", "Sechstes", "Siebentes", "Achtes", "Neuntes", "Zehntes", "Eilftes", "Zwölftes", "Dreizehntes", "Vierzehntes", "Funfzehntes", "Sechzehntes", "Siebzehntes", "Achtzehntes"];
const SECTIONS = [
  ...ORDINALS.slice(0, 12).map((n) => `Erstes Buch, ${n} Kapitel`),
  ...ORDINALS.slice(0, 11).map((n) => `Zweites Buch, ${n} Kapitel`),
  "Zweites Buch, Betrachtungen im Sinne der Wanderer",
  ...ORDINALS.slice(0, 18).map((n) => `Drittes Buch, ${n} Kapitel`),
  "Drittes Buch, Aus Makariens Archiv",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The headings that label the sections instead of standing in the text. */
const LABELS = /^(?:\S+ Kapitel|Betrachtungen im Sinne der Wanderer|Aus Makariens Archiv)$/;

/**
 * A keyed text's letters, read without the module's reader: the body without Directmedia's lines and notes, and
 * without the headings that label the sections (a chapter's number, the sayings' titles); the other headings stand
 * in the text.
 */
function keyedLetters(tei: string) {
  return letters(
    tei
      .replace(/<(desc|note)\b[\s\S]*?<\/\1>/g, "")
      .replace(/<head\b[^>]*>([\s\S]*?)<\/head>/g, (_, text: string) => (LABELS.test(text.replace(/<[^>]+>/g, "").trim()) ? "" : text))
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .normalize("NFC"),
  );
}
const bodyOf = (tei: string) => tei.slice(tei.indexOf("<body"), tei.indexOf("</body>"));

describe("Wilhelm Meisters Wanderjahre (wilhelm-meisters-wanderjahre)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Wilhelm Meisters Wanderjahre"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Wilhelm Meisters Wanderjahre",
      englishTitle: "Wilhelm Meister's Journeyman Years",
      language: "de",
      author: "Johann Wolfgang von Goethe",
      category: "novels",
      // The first version came out in 1821; the text is the final one of 1829, which the description names.
      yearLabel: "1821",
      credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:11h9j.0" },
    });
    expect(work.description).toMatch(/Fassung von 1829/);
    expect(work.caution).toBeUndefined();
  });

  it("has the chapters of the three books and the two collections of sayings, in order", () => {
    expect(book.sections).toEqual(SECTIONS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(SECTIONS.length - 1);
  });

  it("opens on the flight into Egypt and closes on the poem and the line the 1829 print ends with", () => {
    expect(texts[0].startsWith("Die Flucht nach Ägypten\nIm Schatten eines mächtigen Felsen saß Wilhelm an grauser, bedeutender Stelle")).toBe(true);
    expect(texts.at(-1)!.endsWith("Wie sie das Feste läßt zu Geist verrinnen,\nWie sie das Geisterzeugte fest bewahre.\n(Ist fortzusetzen.)")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(all).not.toMatch(/Die Entsagenden|Erstdruck|Im ernsten Beinhaus war’s\]/);
  });

  it("sets the headings inside a chapter, and the dates, on lines of their own at the head of their text", () => {
    for (const heading of ["Die pilgernde Törin", "Der Mann von funfzig Jahren", "Die neue Melusine", "Die gefährliche Wette", "Nicht zu weit", "Lenardo an die Tante", "Zwischenrede", "Lenardos Tagebuch\nMontag, den 15.", "Lenardos Tagebuch\nFortsetzung", "Kunst, Ethisches, Natur"]) {
      expect(texts.some((text) => text.startsWith(`${heading}\n`)), heading).toBe(true);
    }
    expect(passageWith("Es ist eingepackt.").startsWith("Morgens.\nEs ist eingepackt.")).toBe(true);
    expect(all).not.toMatch(/\n(?:\S+ Kapitel|Betrachtungen im Sinne der Wanderer|Aus Makariens Archiv)\n/);
  });

  it("keeps the songs, the poems and the slates' inscriptions in their lines", () => {
    expect(passageWith("Vermächtnis\n")).toContain("Vermächtnis\nKein Wesen kann zu Nichts zerfallen!\nDas Ew’ge regt sich fort in allen,");
    // The line the Berliner Ausgabe's keying breaks in the wrong place.
    expect(passageWith("Das alte Wahre, faß es an!")).toContain("Das alte Wahre, faß es an!\nVerdank es, Erdensohn, dem Weisen,\n");
    expect(passageWith("Im ernsten Beinhaus war’s")).toMatch(/^Im ernsten Beinhaus war’s, wo ich beschaute,\nWie Schädel Schädeln angeordnet paßten;\n/);
    expect(passageWith("Felix\nliebt")).toContain("eingegrabene Inschrift:\n»Felix\nliebt\nHersilien.\nDer Stallmeister\nkommt bald.«");
    expect(passageWith("Zu Deutsch:")).toContain("Zu Deutsch:\n»Ich sah’s in meisterlichen Händen\n— Wie denk’ ich gern der schönen Zeit! —\n");
  });

  it("makes the errata, where the keyed text departs from the old print and the modern keyings", () => {
    for (const read of [
      "einen Augenblick stillhielten",
      "neben meinem Heiligen",
      "ein sauber gefaßter Brunnen sendet",
      "»Ich möchte vieles gern vergessen",
      "beim ersten Eintritt gewahrten",
      "durch die erste Hand verrichtet werden",
      "aus dem Kammer- in den Chorton",
      "Sie fuhr fort:",
      "wie Kastor und Pollux",
      "er sich befand, die Trümmer und",
      "zu ihrer rechten Seite zu sitzen.",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const keyed of ["Augen blick", "mei nem", "gefaßter so Brunnen", "Ich machte vieles", "niemenden", "Einritt", "vernichtet werden", "Kammerin", "Sie fahr", "Kastor und so", "befand die Trümmer", "sitzen: Unbewußt", "zu fällig"]) {
      expect(all, keyed).not.toContain(keyed);
    }
    // The edition's readings, which the MDZ's copy of the 1829 print does not have, stay.
    for (const kept of ["prächtig und schön von außen", "eine gewisse Einwirkung", "in der Ahnung gelebt", "die Schleife des umgeschlungenen Bandes"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("sets the curved apostrophe, the long dash, and a hyphen's space before und", () => {
    expect(all).not.toMatch(/['"–„“”]|\p{L}-und /u);
    expect(all).toContain("ein großer Lust- und Spielplatz");
    expect((all.match(/—/g) ?? []).length).toBe(286);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_=|{}<>[\]\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060]|^\s|\s$| \n|\n |  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its quotation marks paired, and none on an abbreviation", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).map((text) => text.slice(-40))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect((text.match(/›/g) ?? []).length, text).toBe((text.match(/‹/g) ?? []).length);
      expect(text, text).not.toMatch(/(?:^|\s)(?:St|Ew|z\. B|d\. h|u\. s\. w|usw|N)\.$/);
    }
  });

  it.skipIf(!existsSync(TEI) || !POEM_TEIS.every((file) => existsSync(file)))("keeps every letter of the novel and the poems, in order, but where an erratum changes one", async () => {
    const { ERRATA, POEMS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    // The novel's body up to its third book, the first poem, the third book, the second poem and the line under it.
    const body = bodyOf(readFileSync(TEI, "utf8"));
    const third = body.indexOf('n="/Literatur/M/Goethe, Johann Wolfgang/Romane/Wilhelm Meisters Wanderjahre/Drittes Buch"');
    const at = body.lastIndexOf("<div", third);
    const poems = POEM_TEIS.map((file) => keyedLetters(bodyOf(readFileSync(file, "utf8")).replace(/<head\b[\s\S]*?<\/head>/g, "")));
    const keyed =
      keyedLetters(body.slice(0, at)) + letters(POEMS[0].title ?? "") + poems[0] + keyedLetters(body.slice(at)) + poems[1] + letters(POEMS[1].close ?? "");
    const source = ERRATA.reduce((out, [from, to]) => {
      const [a, b] = [letters(from), letters(to)];
      if (a === b) return out;
      expect(out.split(a).length - 1, from).toBe(1);
      return out.replace(a, b);
    }, keyed);
    expect(letters(texts.join(""))).toBe(source);
  });
});
