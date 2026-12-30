// Ein Hungerkünstler, Franz Kafka (scripts/works/de/ein-hungerkuenstler.mjs): checks the built book file directly
// (public/books/ein-hungerkuenstler.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=ein-hungerkuenstler --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a story, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "ein-hungerkuenstler";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Page = { title: string; revid: number };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; CUT_LIMIT: number; STORIES: Page[] };
type Dump = { expandWork: (title: string, options: { revid: number }) => Promise<{ wikitext: string }> };

/** The dump's index as the build caches it (the check against the source is skipped without it). */
const INDEX = new URL("../../../.cache/wsdump/dewikisource-20261201-pages-articles-multistream-index.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 294;
/** The four stories, in the print's order. */
const TITLES = ["Erstes Leid", "Eine kleine Frau", "Ein Hungerkünstler", "Josefine, die Sängerin oder das Volk der Mäuse"];
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * A story's letters as its page's wikitext has them, read without the module's cleaning: the text between
 * {{BlockSatzStart}} and {{BlockSatzEnd}}, without the centred heading; its no-break spaces, written as entities, spaces.
 */
function storyLetters(wikitext: string) {
  return letters(
    wikitext
      .slice(wikitext.indexOf("{{BlockSatzStart}}"), wikitext.indexOf("{{BlockSatzEnd}}"))
      .replace(/\{\{Center\|[^{}]*\}\}/g, "")
      .replace(/\{\{[^{}]*\}\}/g, "")
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/g, " ")
      .normalize("NFC"),
  );
}

describe("Ein Hungerkünstler (ein-hungerkuenstler)", () => {
  it("is the four stories, each a book of its own with one section", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(TITLES);
    expect(book.sections).toEqual(TITLES.map((title, k) => [k, title]));
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Ein Hungerkünstler",
      englishTitle: "A Hunger Artist",
      language: "de",
      author: "Franz Kafka",
      category: "series-canons",
      yearLabel: "1924",
    });
    expect(work.description).toMatch(/^Kafkas letztes Buch, vier Geschichten/);
    expect(work.books.map((b) => b.title)).toEqual(TITLES);
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("opens each story where the print opens it and closes the book on Josefine forgotten, without the book's matter", () => {
    const firsts = TITLES.map((_, k) => texts[book.passages.findIndex(([section]) => section === k)]);
    expect(firsts[0].startsWith("Ein Trapezkünstler – bekanntlich ist diese hoch in den Kuppeln")).toBe(true);
    expect(firsts[1].startsWith("Es ist eine kleine Frau; von Natur aus recht schlank")).toBe(true);
    expect(firsts[2].startsWith("In den letzten Jahrzehnten ist das Interesse an Hungerkünstlern sehr zurückgegangen.")).toBe(true);
    expect(firsts[3].startsWith("Unsere Sängerin heißt Josefine.")).toBe(true);
    expect(texts.at(-1)!.endsWith("in gesteigerter Erlösung vergessen sein wie alle ihre Brüder.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["ROMANE", "SCHMIEDE", "COPYRIGHT", "EINBANDENTWURF", "Salter", "Bibliotheksstempel", "ERSTES LEID", "VIER GESCHICHTEN"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the print's dashes and keeps its spelling and its slips", () => {
    expect(all).toContain("auch wenn wir einmal – was aber nicht geschieht – das Verlangen nach dem Glück");
    expect(all).not.toMatch(/['"—]|(?<!\p{L})-|-(?=[.;:!?“])/u);
    for (const kept of ["„Ihr sollte es aber nicht bewundern“", "die äußern Zeichen eines geheimen Leides", "zu sehn", "Varietébühnen"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("ends a passage at the blank line the print leaves in the title story", () => {
    const k = texts.findIndex((text) => text.startsWith("Doch vergingen wieder viele Tage, und auch das nahm ein Ende."));
    expect(k).toBeGreaterThan(0);
    expect(texts[k - 1].endsWith("er arbeitete ehrlich, aber die Welt betrog ihn um seinen Lohn.")).toBe(true);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]\uE000-\uF8FF\u0000-\u001F\u2060『』‹›]|^\s|\s$|  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends a passage on a sentence but where a period longer than a card is cut at a comma, with its quotation marks paired", async () => {
    const { CUT_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.every((text) => text.endsWith(",")), cut.join("\n")).toBe(true);
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(INDEX))("keeps every letter of the four stories, in order", async () => {
    const { expandWork } = await load<Dump>("../../../scripts/lib/sources/wsdump.mjs");
    const { STORIES } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const source: string[] = [];
    for (const story of STORIES) source.push(storyLetters((await expandWork(story.title, { revid: story.revid })).wikitext));
    expect(source[3].startsWith("UnsereSängerinheißtJosefine")).toBe(true);
    expect(letters(texts.join(""))).toBe(source.join(""));
  });
});
