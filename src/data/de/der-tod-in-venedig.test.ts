// Der Tod in Venedig, Thomas Mann (scripts/works/de/der-tod-in-venedig.mjs): checks the built book file directly
// (public/books/der-tod-in-venedig.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=der-tod-in-venedig --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them,
// never across the scene break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "der-tod-in-venedig";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Section = { label: string; scenes: { text: string }[][] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  LABELS: string[];
  ERRATA: [string, string, number?][];
  START_LIMIT: number;
  readNovella: (text: string) => Section[];
};

/** The Gutenberg file the module pins, as the build caches it (the checks against the source are skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/12108.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 636;
/** The passages that may end on no sentence's end: a sentence longer than a card, cut at a comma. */
const CUT = 2;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Der Tod in Venedig (der-tod-in-venedig)", () => {
  it("is one book, the novella", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Der Tod in Venedig"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Der Tod in Venedig",
      englishTitle: "Death in Venice",
      language: "de",
      author: "Thomas Mann",
      category: "novels",
      yearLabel: "1912",
    });
    expect(work.description).toBe(
      "Der alternde Schriftsteller Gustav von Aschenbach reist nach Venedig, verfällt dort der Schönheit des polnischen Knaben Tadzio, bleibt trotz der heimlich grassierenden Cholera in der Stadt und stirbt am Strand des Lido.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the five chapters, in order", async () => {
    const { LABELS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(LABELS).toEqual(["Erstes Kapitel", "Zweites Kapitel", "Drittes Kapitel", "Viertes Kapitel", "Fünftes Kapitel"]);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on Aschenbach's walk and closes on the news of his death, without the transcription's matter", () => {
    expect(texts[0]).toBe(
      "Gustav Aschenbach oder von Aschenbach, wie seit seinem fünfzigsten Geburtstag amtlich sein Name lautete, hatte an einem Frühlingsnachmittag des Jahres 19.., das unserem Kontinent monatelang eine so gefahrdrohende Miene zeigte, von seiner Wohnung in der Prinz-Regentenstraße zu München aus, allein einen weiteren Spaziergang unternommen.",
    );
    expect(texts.at(-1)).toBe(
      "Minuten vergingen, bis man dem seitlich im Stuhle Hinabgesunkenen zur Hilfe eilte. Man brachte ihn auf sein Zimmer. Und noch desselben Tages empfing eine respektvoll erschütterte Welt die Nachricht von seinem Tode.",
    );
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Die Texte folgen", "Hyperionverlag", "Erstes Kapitel"]) expect(all, left).not.toContain(left);
  });

  it("spaces the print's dashes and makes the errata", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(passageWith("Eindruck bei")).toMatch(/^So — und vielleicht trug sein erhöhter und erhöhender Standort zu diesem Eindruck bei — hatte seine Haltung/);
    expect(passageWith("zur Faust")).toContain("»Sehen Sie, Aschenbach hat von jeher nur so gelebt« — und der Sprecher schloß die Finger seiner Linken fest zur Faust —; »niemals so« — und er ließ");
    expect(ERRATA).toHaveLength(14);
    for (const [keyed, read] of ERRATA) {
      expect(all, read).toContain(read);
      expect(all, keyed).not.toContain(keyed);
    }
    for (const kept of ["Prinz-Regentenstraße", "»motus animi continuus«", "Knieen", "Styl", "Polenser Handelsgehülfen"]) expect(all, kept).toContain(kept);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_=*`´'"[\]{}<>\u00A0\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F『』「」„“‚‘]|--|\p{L}—|—\p{L}|^\s|\s$|  | \n|\n /u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, but two cut at a comma, with its quotation marks paired", async () => {
    const { START_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).length).toBeLessThanOrEqual(CUT);
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).length / AS_CUT).toBeLessThan(START_LIMIT);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novella, in order, and no passage runs across the scene break", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const raw = stripGutenbergBoilerplate(readFileSync(FILE, "utf8"));
    // Against the file itself: from the first chapter's heading to the end, less the headings.
    const body = raw.slice(raw.indexOf("\nErstes Kapitel\n"));
    expect(letters(all)).toBe(letters(body.replace(/^\S+es Kapitel$/gm, "")));
    const sections = module.readNovella(raw);
    let breaks = 0;
    sections.forEach((section, s) => {
      const ends = new Set<number>();
      let at = 0;
      for (const [index, , text] of book.passages) if (index === s) ends.add((at += letters(text).length));
      let offset = 0;
      for (const scene of section.scenes.slice(0, -1)) {
        offset += letters(scene.map(({ text }) => text).join("")).length;
        expect(ends.has(offset), `${section.label}: a passage runs across a scene break`).toBe(true);
        breaks++;
      }
    });
    expect(breaks).toBe(1);
    expect(passageWith("Einige Tage später verließ Gustav von Aschenbach")).toMatch(/^Einige Tage später/);
  });
});
