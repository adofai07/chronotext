// Undine, Friedrich de la Motte Fouqué (scripts/works/de/undine.mjs): checks the built book file directly
// (public/books/undine.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=undine --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "undine";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; DTA_DIR: string };
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the check against the source is skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 656;
/** The chapters' headings and the titles the print sets under them. */
const LABELS = [
  "Erstes Kapitel, Wie der Ritter zu dem Fischer kam",
  "Zweites Kapitel, Auf welche Weise Undine zu dem Fischer gekommen war",
  "Drittes Kapitel, Wie sie Undinen wiederfanden",
  "Viertes Kapitel, Von dem, was dem Ritter im Walde begegnet war",
  "Fünftes Kapitel, Wie der Ritter auf der Seespitze lebte",
  "Sechstes Kapitel, Von einer Trauung",
  "Siebentes Kapitel, Was sich weiter am Hochzeitabende begab",
  "Achtes Kapitel, Der Tag nach der Hochzeit",
  "Neuntes Kapitel, Wie der Ritter seine junge Frau mit sich führte",
  "Zehntes Kapitel, Wie sie in der Stadt lebten",
  "Eilftes Kapitel, Bertaldas Namensfeier",
  "Zwölftes Kapitel, Wie sie aus der Reichsstadt abreisten",
  "Dreizehntes Kapitel, Wie sie auf Burg Ringstetten lebten",
  "Vierzehntes Kapitel, Wie Bertalda mit dem Ritter heimfuhr",
  "Funfzehntes Kapitel, Die Reise nach Wien",
  "Sechzehntes Kapitel, Von Huldbrands fürderm Ergehn",
  "Siebenzehntes Kapitel, Des Ritters Traum",
  "Achtzehntes Kapitel, Wie der Ritter Huldbrand Hochzeit hielt",
  "Neunzehntes Kapitel, Wie der Ritter Huldbrand begraben ward",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * The story's letters as the TEI file has them, read without the DTA helper: its body without the headings, the titles
 * under them, the running heads, signatures and catchwords, the corrections the DTA marks taken, long s and the small e
 * over a vowel as the module writes them.
 */
function sourceLetters(xml: string) {
  const text = xml
    .slice(xml.indexOf("<body>"), xml.indexOf("</body>"))
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    .replace(/<choice><sic>[\s\S]*?<\/sic><corr>([\s\S]*?)<\/corr><\/choice>/g, "$1")
    .replace(/<(head|argument)\b[^>]*>[\s\S]*?<\/\1>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/ſ/g, "s")
    .replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"])
    .normalize("NFC");
  return letters(text);
}

describe("Undine (undine)", () => {
  it("is one book, the story", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Undine"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Undine",
      englishTitle: "Undine",
      language: "de",
      author: "Friedrich de la Motte Fouqué",
      category: "novels",
      yearLabel: "1811",
    });
    expect(work.description).toBe(
      "Der Ritter Huldbrand von Ringstetten nimmt beim alten Fischer am Waldsee die Wassernixe Undine zur Frau, die durch die Ehe eine Seele gewinnt, verstößt sie um Bertaldas willen auf der Donau und stirbt an ihrem Kuss am Tag seiner Hochzeit mit Bertalda.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/fouque_undine_1811" });
    expect(work.caution).toBeUndefined();
  });

  it("has the nineteen chapters, in order, each with the title the print sets under its heading", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens at the fisherman's door and closes on the spring round Huldbrand's grave, without the journal's matter", () => {
    expect(texts[0].startsWith("Es mögen nun wohl schon viele hundert Jahre her sein, da gab es einmal einen alten guten Fischer,")).toBe(true);
    expect(texts.at(-1)!.endsWith("dies sei die arme, verstossene Undine, die auf diese Art noch immer mit freundlichen Armen ihren Liebling umfasse.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The chapters' titles are their labels, not their text.
    expect(all).not.toContain("Wie der Ritter zu dem Fischer kam");
    for (const left of ["Todesbundes", "Stilling", "Jahreszeiten", "Redaktion", "Einladung", "Hitzig", "Inhalt"]) expect(all, left).not.toContain(left);
  });

  it("sets Undine's songs line by line", () => {
    expect(passageWith("Aus dunst’gem Thal die Welle,")).toContain("Huldbranden umschlingend:\nAus dunst’gem Thal die Welle,\nSie rann und sucht’ ihr Glück;\nSie kam in’s Meer zur Stelle,\nUnd rinnt nicht mehr zurück.");
    expect(passageWith("Morgen so hell,")).toContain("und sang folgende Worte:\nMorgen so hell,\nBlumen so bunt,\nGräser so duftig und hoch\nAn wallenden See’s Gestade!");
    expect(passageWith("Leeres Haus! O Wort der Klage,")).toContain("Leeres Haus! O Wort der Klage,\nDem, der einst ein holdes Kind\n");
  });

  it("keeps the print's spelling, takes the DTA's corrections and joins the word broken with a faint hyphen", () => {
    for (const kept of ["kos’t", "einseegnen", "schaamhaft", "Ringstetten"]) expect(all, kept).toContain(kept);
    for (const corrected of ["Erinnerung", "Rufen", "grünen Rasen", "überhaupt", "ergreife"]) expect(all, corrected).toContain(corrected);
    expect(all).not.toMatch(/Erinnernng|Rnfen|überhanpt|ergrreife/);
    expect(all).toContain("dicht an des übergetretnen Baches Rand");
    expect(all).not.toMatch(/[ſ\u0364¬']|überge tretnen/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060]|^\s|\s$|  | \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every letter of the story, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { DTA_DIR } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { ckAtBreaks } = await load<{ ckAtBreaks: (xml: string) => string }>("../../../scripts/works/de/_line-breaks.mjs");
    // A "ck" the print breaks at a line's end as "k-k" is spelt as within a line, as the module reads it.
    expect(letters(texts.join(""))).toBe(sourceLetters(ckAtBreaks(await dtaTei("kernBelletristik", DTA_DIR))));
  });
});
