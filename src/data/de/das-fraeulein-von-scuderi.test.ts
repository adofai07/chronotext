// Das Fräulein von Scuderi, E. T. A. Hoffmann (scripts/works/de/das-fraeulein-von-scuderi.mjs): checks the built book
// file directly (public/books/das-fraeulein-von-scuderi.json), so it runs before the work is in the catalog. Rebuild
// with
//   node scripts/build-books.mjs --only=das-fraeulein-von-scuderi --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them (or the
// line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "das-fraeulein-von-scuderi";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string][];
  SUBTITLE: string;
  FRAME_AFTER: { opening: string; paragraphs: number };
};

/** The keyed text as the build caches it (the check against the source is skipped without it). */
const TEI = new URL("../../../.cache/textgrid/q5r4.0.xml", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 506;
/** The five stages of the story. */
const LABELS = ["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"];
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * The tale's letters as the TEI has them, read without the module's reader: the body (the frame before the tale is the
 * TEI's front) without its heading and its notes.
 */
function keyedLetters(tei: string) {
  const body = tei.slice(tei.indexOf("<body"), tei.indexOf("</body>"));
  return letters(
    body
      .replace(/<head\b[\s\S]*?<\/head>/g, "")
      .replace(/<note\b[\s\S]*?<\/note>/g, "")
      .replace(/<ref type="noteAnchor"[\s\S]*?<\/ref>/g, "")
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .normalize("NFC"),
  );
}

describe("Das Fräulein von Scuderi (das-fraeulein-von-scuderi)", () => {
  it("is one book, the tale", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Das Fräulein von Scuderi"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Das Fräulein von Scuderi",
      englishTitle: "Mademoiselle de Scudéri",
      language: "de",
      author: "E. T. A. Hoffmann",
      category: "novels",
      // The Taschenbuch für das Jahr 1820, out in 1819; the text is the Serapions-Brüder's of 1820.
      yearLabel: "1819",
      credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:q5r4.0" },
    });
    expect(work.description).toMatch(/^Im Paris Ludwigs XIV\. versetzt eine Mordserie/);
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

  it("opens in the Rue Saint-Honoré and closes with the jewels given to the church, without the frame", () => {
    expect(texts[0].startsWith("In der Straße St. Honoré war das kleine Haus gelegen, welches Magdaleine von Scuderi")).toBe(true);
    expect(texts.at(-1)!.endsWith("Das übrige fiel dem Schatz der Kirche zu St. Eustache anheim.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const frame of ["Erzählung aus dem Zeitalter Ludwig des Vierzehnten", "Sylvester", "Serapionsbr", "Theodor las"]) expect(all, frame).not.toContain(frame);
  });

  it("sets the thieves' couplet as verse, each time it is quoted", () => {
    const couplets = texts.filter((text) => /Un amant, qui craint les voleurs,\nn’est point digne d’amour/.test(text));
    expect(couplets).toHaveLength(3);
    expect(all).toContain("mit niedergeschlagenen Augen:\n»Un amant, qui craint les voleurs,\nn’est point digne d’amour.«");
  });

  it("keeps the edition's marks, the curved apostrophe and the long dash", () => {
    expect(all).not.toMatch(/['"–„“”‚‘]|\.\.\./);
    expect(all).toContain("Spät um Mitternacht — es mochte im Herbste des Jahres 1680 sein — wurde an dieses Haus hart und heftig angeschlagen");
    for (const text of texts) expect((text.match(/›/g) ?? []).length, text).toBe((text.match(/‹/g) ?? []).length);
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

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it("makes the errata, where the keyed text departs from the 1820 print", () => {
    for (const read of [
      "sich die Stirne reibend wie einer",
      "Meister René, wär’ ich schön wie die Marquise",
      "des entsetzlichsten, schneidendsten Todesschmerzes",
      "sicheres Merkmal frevelicher Bosheit",
      "Mit diesem gellenden Ausruf",
      "Ihr gellendes Hilfsgeschrei",
      "Ich hinter ihm her. Es ging nach der",
      "das siedende Blut durch alle Adern.",
      "Erstaunen das ihnen geraubte Geschmeide",
      "Olivier als Mörder seines Meisters",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const keyed of ["reihend", "geltend", "schneidensten", "freveliger", "Mör der"]) expect(all, keyed).not.toContain(keyed);
  });

  it.skipIf(!existsSync(TEI))("keeps every letter of the tale, in order, but where an erratum changes one", async () => {
    const { ERRATA, SUBTITLE, FRAME_AFTER } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    let source = keyedLetters(readFileSync(TEI, "utf8"));
    // The subtitle the keyed text sets as the tale's first paragraph, and the frame's talk after the tale.
    expect(source.startsWith(letters(SUBTITLE))).toBe(true);
    source = source.slice(letters(SUBTITLE).length);
    const frame = source.indexOf(letters(FRAME_AFTER.opening));
    expect(frame).toBeGreaterThan(0);
    source = source.slice(0, frame);
    // The errata that change letters, each made once in the source's letters as the module makes it in the text.
    for (const [from, to] of ERRATA) {
      const [a, b] = [letters(from), letters(to)];
      if (a === b) continue;
      expect(source.split(a).length - 1, from).toBe(1);
      source = source.replace(a, b);
    }
    expect(letters(texts.join(""))).toBe(source);
  });
});
