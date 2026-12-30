// Traumnovelle, Arthur Schnitzler (scripts/works/de/traumnovelle.mjs): checks the built book file directly
// (public/books/traumnovelle.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=traumnovelle --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "traumnovelle";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Page = { title: string; revid: number };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; PAGE: Page; ERRATA: [string, string][] };
type Dump = { expandWork: (title: string, options: { revid: number }) => Promise<{ wikitext: string }> };

/** The dump's index as the build caches it (the check against the source is skipped without it). */
const INDEX = new URL("../../../.cache/wsdump/dewikisource-20261201-pages-articles-multistream-index.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 655;
/** The seven chapters, by their numbers as printed. */
const LABELS = ["1", "2", "3", "4", "5", "6", "7"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * The story's letters as the page's wikitext has them, read without the module's cleaning: the text between
 * {{BlockSatzStart}} and {{BlockSatzEnd}}, the letter-spaced words kept, without the centred lines (the title pages, the
 * chapters' numbers, the "Ende") and the copyright block, from the story's first words to its last.
 */
function storyLetters(wikitext: string) {
  const text = letters(
    wikitext
      .slice(wikitext.indexOf("{{BlockSatzStart}}"), wikitext.indexOf("{{BlockSatzEnd}}"))
      .replace(/\{\{SperrSchrift\|([^{}]*)\}\}/g, "$1")
      .replace(/\{\{LineCenterSize\|[^{}]*\}\}/g, "")
      .replace(/<div\b[\s\S]*?<\/div>/g, "")
      .replace(/\{\{[^{}]*\}\}/g, "")
      .replace(/<[^>]+>/g, "")
      .normalize("NFC"),
  );
  const start = text.indexOf("VierundzwanzigbrauneSklaven");
  const end = text.lastIndexOf("derneueTagbegann") + "derneueTagbegann".length;
  return text.slice(start, end);
}

describe("Traumnovelle (traumnovelle)", () => {
  it("is one book, the novella", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Traumnovelle"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Traumnovelle",
      englishTitle: "Dream Story",
      language: "de",
      author: "Arthur Schnitzler",
      category: "novels",
      yearLabel: "1926",
    });
    expect(work.description).toMatch(/^Nach einer Redoute/);
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the seven chapters in order, each opening where the print opens it", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    const firsts = LABELS.map((_, k) => texts[order.indexOf(k)]);
    expect(firsts[0].startsWith("„Vierundzwanzig braune Sklaven ruderten die prächtige Galeere")).toBe(true);
    expect(firsts[1].startsWith("Auf der Straße mußte er den Pelz öffnen.")).toBe(true);
    expect(firsts[4].startsWith("Es war vier Uhr morgens, als er die Treppe zu seiner Wohnung hinaufschritt.")).toBe(true);
    expect(firsts[6].startsWith("Durch die finsteren menschenleeren Gassen eilte er nach Hause")).toBe(true);
  });

  it("opens on the tale the child reads and closes on the new day, without the book's matter", () => {
    expect(texts.at(-1)!.endsWith("einem hellen Kinderlachen von nebenan der neue Tag begann.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FISCHER", "TITELBILD", "Hans Meid", "Auflage", "Copyright", "TRAUMNOVELLE"]) expect(all, left).not.toContain(left);
  });

  it("makes the errata, where the transcription departs from the print", () => {
    for (const read of [
      "„Diese entspricht Ihrer Größe, hier der passende Hut, nehmen Sie, rasch.“",
      "zwei schlanke junge Herren in Frack und weißer Krawatte",
      "unter den schwarzen Seidenspitzen der Larve leuchtete einer blutroter Mund.",
      "Die andern männlichen Masken strömten herein",
      "Er schwor sich zu, nicht zu ruhen",
      "Von den zwölf oder vierzehn Leichentischen waren nur die geringere Anzahl belegt.",
      "durchdrang sein Herz.",
      "„Neun Uhr,“ sagte der Vater, „es ist Zeit schlafen zu gehen.“",
      "„Meine Herren,“ rief Gibiser",
      "um sieben Uhr an die Zimmertür klopfte, und, mit den gewohnten Geräuschen von der Straße her",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const transcribed of ["Dieses entspricht", "junge Herrn in", "seine Herz", "Mittagsstunde", "Die ändern"]) expect(all, transcribed).not.toContain(transcribed);
    // The last sentence, its commas as printed, in the last passage.
    expect(passageWith("So lagen sie beide schweigend")).toMatch(/klopfte, und, mit den gewohnten Geräuschen/);
  });

  it("keeps the print's spelling, its dialect and its marks, the apostrophe curved and the dashes long", () => {
    for (const kept of ["Fridolin", "Albertine", "Nachtigall", "„Mir kann nichts passieren, heechstens", "Jetzt äben?", "mir zu ‚vergennen‘", "„Na, um so besser,“ sagte Adler, „ich hab’ schon geglaubt"]) {
      expect(all, kept).toContain(kept);
    }
    // The print's em dash, which Wikisource keys as an en dash.
    expect(all).toContain("Und für ein paar Wochen berufsunfähig? — Oder ein Auge heraus? — Oder gar Blutvergiftung —?");
    expect(all).not.toMatch(/['"–]|(?<!\p{L})-|-(?=[.;:!?“])/u);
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

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(INDEX))("keeps every letter of the story, in order, but where an erratum changes one", async () => {
    const { expandWork } = await load<Dump>("../../../scripts/lib/sources/wsdump.mjs");
    const { PAGE, ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    // The errata that change letters, each made once in the source's letters as the module makes it in the text.
    const source = ERRATA.reduce((out, [from, to]) => {
      const [a, b] = [letters(from), letters(to)];
      if (a === b) return out;
      expect(out.split(a).length - 1, from).toBe(1);
      return out.replace(a, b);
    }, storyLetters((await expandWork(PAGE.title, { revid: PAGE.revid })).wikitext));
    expect(letters(texts.join(""))).toBe(source);
  });
});
