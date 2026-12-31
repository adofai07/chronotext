// Geschichte des dreyßigjährigen Kriegs, Friedrich Schiller (scripts/works/de/geschichte-des-dreissigjaehrigen-kriegs.mjs):
// checks the built book file directly (public/books/geschichte-des-dreissigjaehrigen-kriegs.json), so it runs before
// the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=geschichte-des-dreissigjaehrigen-kriegs --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a book, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "geschichte-des-dreissigjaehrigen-kriegs";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown>;
  ERRATA: [string, string, number?][];
  FURNITURE: RegExp[];
  CONTINUATION: { heading: string; label: string };
  loadBooks: () => Promise<string[]>;
};

/** The dump's index, as the build caches it (the check against the source is skipped without it). */
const DUMP_INDEX = new URL("../../../.cache/wsdump/dewikisource-20261201-pages-articles-multistream-index.txt.bz2", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 3520;
/** The sections, in order: the five books and the continuation of the third. */
const LABELS = ["Erstes Buch", "Zweytes Buch", "Drittes Buch", "Fortsetzung des dritten Buchs", "Viertes Buch", "Fünftes Buch"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Geschichte des dreyßigjährigen Kriegs (geschichte-des-dreissigjaehrigen-kriegs)", () => {
  it("is one book, the five books and the continuation of the third, in order", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Geschichte des dreyßigjährigen Kriegs"]);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Geschichte des dreyßigjährigen Kriegs",
      englishTitle: "History of the Thirty Years' War",
      language: "de",
      author: "Friedrich Schiller",
      category: "history-documents",
      yearLabel: "1790–1792",
    });
    expect(work.description).toBe(
      "Schiller erzählt den Krieg vom Prager Fenstersturz und der Schlacht am Weißen Berg über Gustav Adolfs Siegeszug bis zu seinem Tod bei Lützen, von Wallensteins Aufstieg und Ermordung in Eger bis zum Westfälischen Frieden, in den fünf Büchern seines Damenkalenders.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("opens on the Reformation and closes on Schiller's farewell to his readers, without the titles", () => {
    expect(texts[0].startsWith("Seit dem Anfang des Religionskriegs in Deutschland bis zum Münsterischen Frieden, ist in der politischen Welt Europens kaum etwas Grosses und Merkwürdiges geschehen, woran die Reformation nicht den vornehmsten Antheil gehabt hätte.")).toBe(true);
    expect(texts.at(-1)).toMatch(/für das ich schrieb, und von dem ich hier Abschied nehme\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Geschichte des dreyßigjährigen Kriegs", "Ende des ersten Theils", "Fortsetzung des dritten Buchs", "Simmra Haber", "Erstes Buch."]) expect(all, left).not.toContain(left);
  });

  it("keeps Wikisource's corrections of the print's misprints and the print's spelling, its dashes the German works' dash", () => {
    for (const read of ["Geheimniß", "Sanktion", "Ein panischer Schrecken", "so schreckliche Nacht", "Deputirter", "Gerücht", "die Gunst der Sterne", "wenn sich Staaten nicht", "Nimburg an der Elbe", "werden.“ — „Der Vorschlag"]) {
      expect(all, read).toContain(read);
    }
    for (const kept of ["Grosses", "Schuz", "jezt", "gieng", "Beynahe", "privatvortheil", "Spize"]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/–|''|\{\{|\}\}|<!--|<ref/);
    expect(passageWith("Fremde Soldaten in seine Festungen")).toContain("sey er ganz und gar nicht gesonnen — Seine Truppen brauche er selbst —");
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_'ſ\u0364¬\uE000-\uF8FF\u0000-\u001F\u2060\u001E『』]|^\s|\s$|  | [,.;:!?]/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but for two periods cut at a comma, with its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut).toHaveLength(2);
    for (const text of cut) expect(text).toMatch(/,$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(DUMP_INDEX))("keeps every word of the five books, in order", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    // The subpages' wikitext read without the cleaner: the furniture out, the continuation's heading, comments,
    // Schiller's two footnotes and any other markup gone.
    const source = (await module.loadBooks())
      .map((wikitext) => module.FURNITURE.reduce((text, furniture) => text.replace(furniture, ""), wikitext))
      .join(" ")
      .replace(`{{Headline|120|0.1|${module.CONTINUATION.heading}}}`, "")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<ref>[\s\S]*?<\/ref>/g, "")
      .replace(/<[^>]+>|'{2,}/g, "");
    expect(source).not.toMatch(/\{\{|\[\[/);
    let expected = wordsOf(source.normalize("NFC"));
    for (const [from, to, times = 1] of module.ERRATA) {
      if (wordsOf(from) === wordsOf(to)) continue;
      expect(expected.split(wordsOf(from)).length - 1, from).toBe(times);
      expected = expected.replaceAll(wordsOf(from), wordsOf(to));
    }
    expect(wordsOf(all)).toBe(expected);
  });
});
