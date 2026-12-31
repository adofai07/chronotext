// Kinder- und Hausmärchen, Jacob und Wilhelm Grimm (scripts/works/de/kinder-und-hausmaerchen.mjs): checks the built
// book file directly (public/books/kinder-und-hausmaerchen.json), so it runs before the work is in the catalog. Rebuild
// with
//   node scripts/build-books.mjs --only=kinder-und-hausmaerchen --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a tale, with a space between them (or the
// line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "kinder-und-hausmaerchen";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Volume = { title: string; index: string; revid: number; front: [string, string] | null; text: [string, string] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; VOLUMES: Volume[] };
type Page = { text: string; revid: number };
type Dump = {
  wsPage: (title: string, options: { revid: number }) => Promise<Page>;
  dumpPages: (titles: string[]) => Promise<Map<string, Page | null>>;
  indexPageTitles: (text: string, title: string) => string[];
  seiteParts: (text: string) => { body: string };
};

/** The dump's index as the build caches it (the check against the source is skipped without it). */
const INDEX = new URL("../../../.cache/wsdump/dewikisource-20261201-pages-articles-multistream-index.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 5860;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
const labels = book.sections.map(([, label]) => label);

/**
 * The letters of an index's pages from `first` to `last`, read from the dump without the module's reader: each page's
 * labelled section "text", without Wikisource's notes, the tales' headings and the front matter's, and every template
 * and tag, a centred line's words kept.
 */
async function sourceLetters(dump: Dump, volume: Volume, [first, last]: [string, string]) {
  const index = await dump.wsPage(volume.index, { revid: volume.revid });
  const titles = dump.indexPageTitles(index.text, volume.index);
  const span = titles.slice(titles.indexOf(first), titles.indexOf(last) + 1);
  expect(span.length).toBeGreaterThan(1);
  const pages = await dump.dumpPages(span);
  const text = span
    .map((title) => {
      const body = dump.seiteParts(pages.get(title)!.text).body;
      return (/<section begin=text \/>([\s\S]*?)(?:<section end=text \/>|$)/.exec(body)?.[1] ?? body).replace(/\{\{\s*LeereSeite\s*\}\}/g, "");
    })
    .join("\n")
    .replace(/<ref\b[\s\S]*?<\/ref>/g, "")
    .replace(/^\{\|.*$|^\|\}.*$|^\|\s*$/gm, "")
    .replace(/\{\{LineCenterSize\|100\|20\|'''\d+\*?\.\s*<br\s*\/?>[^'{}]+'''\}\}/g, "")
    .replace(/\{\{Center\|'''\d+\*?\.'''\}\}\s*<br\s*\/?>\s*\{\{Center\|'''[^'{}]+'''\}\}/g, "")
    .replace(/\{\{LineCenterSize\|100\|20\|''(?:Erstes|Zweites|Drittes) Märchen\.''\}\}/g, "")
    .replace(/\{\{Center\|'''(?:[IVX]+|Kinderlegenden|Vorrede)\.'''\}\}/g, "")
    .replace(/\{\{Center\|An die Frau\}\}\s*\{\{Center\|'''Bettina von Arnim\.'''\}\}/g, "")
    .replace(/\{\{(?:Center|Right)\|([^{}]*)\}\}/g, "$1")
    .replace(/\{\{[^{}]*\}\}/g, "")
    .replace(/<[^>]+>/g, "")
    .normalize("NFC");
  return letters(text);
}

describe("Kinder- und Hausmärchen (kinder-und-hausmaerchen)", () => {
  it("is two books, the two volumes", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Erster Band", "Zweiter Band"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Kinder- und Hausmärchen",
      englishTitle: "Grimms' Fairy Tales",
      language: "de",
      author: "Jacob und Wilhelm Grimm",
      category: "fairy-tales-kids",
      yearLabel: "1812–1815",
    });
    expect(work.description).toBe(
      "Vom Froschkönig bis zum goldenen Schlüssel die zweihundert Märchen der Brüder Grimm in ihrer letzten Ausgabe, mit Rotkäppchen, Hänsel und Gretel, Aschenputtel, Rumpelstilzchen und Schneewittchen, den Mundartmärchen und den zehn Kinderlegenden.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the dedication, the Vorrede, the 201 tales and the ten legends, in order", () => {
    expect(labels.slice(0, 4)).toEqual(["An die Frau Bettina von Arnim", "Vorrede", "1. Der Froschkönig oder der eiserne Heinrich", "2. Katze und Maus in Gesellschaft"]);
    expect(labels).toContain("38. Die Hochzeit der Frau Füchsin, Zweites Märchen");
    expect(labels).toContain("39. Die Wichtelmänner, Drittes Märchen");
    expect(labels).toContain("105. Märchen von der Unke, III");
    expect(labels).toContain("151*. Die zwölf faulen Knechte");
    expect(labels.slice(-1)).toEqual(["Kinderlegenden, 10. Die Haselruthe"]);
    const numbers = labels.map((label) => /^(Kinderlegenden, )?(\d+\*?)\./.exec(label)).filter(Boolean).map((m) => `${m![1] ? "L" : ""}${m![2]}`);
    const tales = [...new Set(numbers)];
    expect(tales).toEqual([...Array.from({ length: 200 }, (_, i) => String(i + 1)).flatMap((n) => (n === "151" ? [n, "151*"] : [n])), ...Array.from({ length: 10 }, (_, i) => `L${i + 1}`)]);
    expect(book.sections.filter(([b]) => b === 0).at(-1)![1]).toBe("86. Der Fuchs und die Gänse");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(new Set(order).size).toBe(labels.length);
  });

  it("opens on the motto and the letter to Bettina von Arnim, closes on the hazel rod, without the books' matter", () => {
    expect(texts[0].startsWith("Sage vergeht nie ganz, die verbreitete, welche der Völker\nredende Lippe umschwebt: denn sie ist unsterbliche Göttin.\nHesiod 763.")).toBe(true);
    // The reviews join the motto to the letter, which opens on a line of its own.
    expect(texts[0]).toContain("Hesiod 763.\nLiebe Bettine, dieses Buch kehrt abermals bei Ihnen ein,");
    expect(all).toContain("Berlin im Frühjahr 1843.\nWilhelm Grimm.");
    expect(all).toContain("\nBerlin am 23ten Mai 1857.");
    expect(texts.at(-1)!.endsWith("gegen Nattern, Schlangen und was sonst auf der Erde kriecht, der sicherste Schutz.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Große Ausgabe", "Siebente Auflage", "Inhalt.", "Dieterich", "Kästner", "Anmerkungen (Wikisource)", "Vorlage:", "in die sich Kinder selbst so gern"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("opens a paragraph where a page opens one, and parts Rothkäppchen's second ending as the print's rule does", () => {
    // Pages that open with a new paragraph (p. 40, the Bürle's second cow), which the reviews join to the one before
    // with the space that joins paragraphs.
    expect(passageWith("Über eine Zeit erhandelte er sich wieder eine Kuh")).toContain("daß er ganz verdrießlich heim kam. Über eine Zeit erhandelte er sich wieder eine Kuh");
    expect(passageWith("Es wird auch erzählt, daß einmal, als Rothkäppchen")).toMatch(/^Es wird auch erzählt, daß einmal, als Rothkäppchen/);
  });

  it("keeps the verse on its lines, the dialects and the print's spelling, and sets the dashes", () => {
    expect(all).toContain("„Königstochter, jüngste,\nmach mir auf,\nweißt du nicht was gestern\ndu zu mir gesagt\nbei dem kühlen Brunnenwasser?\nKönigstochter, jüngste,\nmach mir auf.“");
    expect(all).toContain("als ihr eine Fretsche (Frosch) wast (wart).“");
    for (const kept of ["Manntje, Manntje, Timpe Te,", "Spieglein, Spieglein an der Wand,", "gieng", "fieng", "Thür", "Sneewittchen", "Hänsel", "Grethel", "Rumpelstilzchen"]) {
      expect(all, kept).toContain(kept);
    }
    expect(all).not.toContain("–");
    expect(all).toContain("—");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    // The one asterisk is the print's, in the Vorrede's reference to the tale numbered 151*.
    expect(all.match(/\*/g)).toHaveLength(1);
    expect(all).toContain("(Nr 151 *)");
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060『』‹›]|^\s|\s$|  | \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
  });

  it("sets a quotation inside another in ‚…‘ and closes the print's ‘So gib ihn her’", () => {
    expect(all).not.toContain('"');
    expect(passageWith("wenn du sprächst ‚Köpf")).toContain("wenn du sprächst ‚Köpf alle runter, nur meiner nicht!‘ so wären unsere Köpfe");
    expect(passageWith("Hunkepuus")).toContain(
      "gerufen ‚da kommt unser Hunkepuus wieder an.‘ Sie fragten auch ‚hinter welcher Hecke hast du derweil gelegen und geschlafen?‘ Er sprach aber ‚ich habe das beste gethan, und ohne mich wäre es schlecht gegangen.‘ Da ward er noch mehr ausgelacht.“",
    );
    expect(passageWith("So gib ihn her")).toMatch(/^„So gib ihn her“ sagte der heil\. Petrus\./);
  });

  it("ends every passage on a sentence but where a rhyme carries one on, with its quotation marks paired", () => {
    // "heil." before a saint's name and the Vorrede's "Hag." end no sentence: no passage ends on one.
    expect(texts.filter((text) => /(?:\bheil|\bHag)\.$/.test(text))).toEqual([]);
    expect(passageWith("(MS Hag.")).toMatch(/\(MS Hag\. 2, 66b, 94b\)\.\nErdmannsdorf in Schlesien am 30\. September 1850\.$/);
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    // The pilgrim's errand in "Der alte Hildebrand", twice, and the table's rhyme in "Einäuglein", twice.
    expect(cut).toHaveLength(4);
    expect(cut.length / texts.length).toBeLessThanOrEqual(0.005);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(INDEX))("keeps every letter of the two volumes but their headings and matter, in order", async () => {
    const dump = await load<Dump>("../../../scripts/lib/sources/wsdump.mjs");
    const { VOLUMES } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    for (const [b, volume] of VOLUMES.entries()) {
      const source = (volume.front ? await sourceLetters(dump, volume, volume.front) : "") + (await sourceLetters(dump, volume, volume.text));
      expect(letters(texts.filter((_, i) => book.sections[book.passages[i][0]][0] === b).join("")), volume.title).toBe(source);
    }
  });
});
