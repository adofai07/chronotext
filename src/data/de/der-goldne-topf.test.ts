// Der goldne Topf, E. T. A. Hoffmann (scripts/works/de/der-goldne-topf.mjs): checks the built book file directly
// (public/books/der-goldne-topf.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=der-goldne-topf --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a Vigilie, with a space between them (or
// the line break a cut took out), never across a break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "der-goldne-topf";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Page = { title: string; revid: number; revisions: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGE: Page;
  LABELS: string[];
  ERRATA: [string, string][];
  ABBREVIATIONS: Set<string>;
};
type Shared = { wsWikitext: (title: string, page: Page) => Promise<string> };
type Wsdump = { cleanDeWikitext: (text: string, opts?: Record<string, unknown>) => string };

/** The dump's index the source is read through, as the build caches it (the check against the source is skipped without it). */
const INDEX = new URL("../../../.cache/wsdump/dewikisource-20261201-pages-articles-multistream-index.txt.bz2", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 654;
const LABELS = ["Erste", "Zweite", "Dritte", "Vierte", "Fünfte", "Sechste", "Siebente", "Achte", "Neunte", "Zehnte", "Eilfte", "Zwölfte"].map((n) => `${n} Vigilie`);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Der goldne Topf (der-goldne-topf)", () => {
  it("is one book, the twelve Vigilien", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Der goldne Topf"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Der goldne Topf",
      englishTitle: "The Golden Pot",
      language: "de",
      author: "E. T. A. Hoffmann",
      category: "novels",
      // First printed in the Fantasiestücke's third volume, 1814; the text is the revised edition of 1819.
      yearLabel: "1814",
    });
    expect(work.description).toMatch(/^Der ungeschickte Student Anselmus verliebt sich in Dresden/);
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the twelve Vigilien in order, each opening with Hoffmann's argument, a passage of its own", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    const firsts = LABELS.map((_, s) => texts[order.indexOf(s)]);
    expect(firsts[0]).toBe("Die Unglücksfälle des Studenten Anselmus. Des Conrektors Paulmann Sanitätsknaster und die goldgrünen Schlangen.");
    expect(firsts[4]).toBe("Die Frau Hofräthinn Anselmus. — Cicero de officiis. — Meerkatzen und anderes Gesindel. — Die alte Liese. — Das Aequinoctium.");
    expect(firsts[11]).toBe("Nachricht von dem Rittergut, das der Anselmus als des Archivarius Lindhorst Schwiegersohn bezogen, und wie er dort mit der Serpentina lebt. — Beschluß.");
    for (const s of LABELS.keys()) expect(texts[order.indexOf(s) + 1], LABELS[s]).not.toMatch(/^—/);
  });

  it("opens at the Black Gate on Ascension Day and closes with Lindhorst's words on Atlantis, without title or end line", () => {
    expect(texts[1].startsWith("Am Himmelfahrtstage, Nachmittags um drei Uhr, rannte ein junger Mensch in Dresden durchs schwarze Thor,")).toBe(true);
    expect(texts.at(-1)!.endsWith("der sich der heilige Einklang aller Wesen als tiefstes Geheimniß der Natur offenbaret?»")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(all).not.toContain("Ein Mährchen aus der neuen Zeit");
    expect(all).not.toContain("Ende des Mährchens");
  });

  it("sets the print's marks: its guillemets «…», the long dash and the curved apostrophe", () => {
    expect(all).not.toMatch(/[„“"'–‚‘‹›]/);
    expect(all).toContain("chend: «Lamentir’ der Herr nicht so schrecklich in der Finsterniß,");
    expect(all).toContain("ein Schlückchen über den Durst thun. Das passirt auch wol einem Mann Gottes — der Herr ist ja doch wol ein Kandidat.");
    expect(all).toContain("«Ach, die schönen niedlichen Ohrringe,» ruft Veronika ganz laut,");
    // The print's spelling stays.
    for (const kept of ["Speziesthaler", "Conradi’s Laden", "Hofräthinn", "Magenliqueurs", "abage Satanas!", "seyn", "Hr. Anselmus"]) expect(all, kept).toContain(kept);
  });

  it("keeps Lindhorst's letter whole with its subscription on lines of their own", () => {
    expect(passageWith("Mit Achtung\n")).toMatch(/von Hörensagen kennen\. Mit Achtung\nEw\. Wohlgeboren\nergebenster\nder Salamander Lindhorst\np\. t\. Königl\. geh\. Archivarius\.\nDies freilich etwas rauhe/);
    expect(texts.filter((text) => text.includes("\n"))).toHaveLength(1);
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

  it("ends every passage on a sentence but a few long ones cut at a comma, with its quotation marks paired", async () => {
    const { ABBREVIATIONS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    // Three sentences longer than a card, cut at a clause.
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).length).toBeLessThanOrEqual(3);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      // No passage ends on an abbreviation.
      const last = /(\p{L}+)\.»?$/u.exec(text)?.[1];
      if (last) expect(["Hr", "Hrn", "Ew", ...[...ABBREVIATIONS].map((a) => a[0].toUpperCase() + a.slice(1)), ...ABBREVIATIONS], text).not.toContain(last);
    }
  });

  it("makes the errata, where the transcription departs from the 1819 print", () => {
    for (const read of [
      "als ertönten die Blüthen wie aufgehangene Kristallglöckchen",
      "während der Arbeit jeden Tag einen Speziesthaler",
      "die zuletzt als Königinn herrschte",
      "unter dem Hollunderbusch hörte",
      "mußte er zuweilen unwillkührlich an Veronika denken",
      "Gelächters am schwarzen Thor.",
      "wenn ich Dich nicht wiedersehe, Dich nicht habe",
      "siehst Du plötzlich in der Ferne",
      "Der Vater ist Deinetwegen heute",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const transcribed of ["aufgegangene", "Lamentier", "Holunderbusch", "Schwarze Thor", "Schwarzen Thor", "jeder Tag"]) expect(all, transcribed).not.toContain(transcribed);
  });

  it.skipIf(!existsSync(INDEX))("keeps every word of the tale, in order, but where an erratum changes one", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { wsWikitext } = await load<Shared>("../../../scripts/works/de/die-waffen-nieder.mjs");
    const { cleanDeWikitext } = await load<Wsdump>("../../../scripts/lib/sources/wsdump.mjs");
    const wikitext = await wsWikitext(module.PAGE.title, module.PAGE);
    // The page read without the module's reader: the text between the wiki's block mark and its notes, rendered by the
    // dump helper's cleaner (notes and markup gone), without the heading over the tale, the Vigilien's headings (their
    // arguments stay) and the line that ends it.
    const text = wikitext
      .slice(wikitext.indexOf("{{BlockSatzStart}}") + 18, wikitext.indexOf("== Anmerkungen"))
      .replace(/'''II\.'''<br>\s*'''Der goldne Topf\.'''<br>\s*'''Ein Mährchen aus der neuen Zeit\.'''/, "")
      .replace(/'''\S+ Vigilie\.'''/g, "")
      .replace("Ende des Mährchens.", "");
    let expected = letters(cleanDeWikitext(text, { templates: { right: (t: { positional: string[] }) => t.positional[0], idt: () => "", idt2: () => "" } }).replace(/\u001E\w*\u001E/g, ""));
    for (const [from, to] of module.ERRATA) {
      if (letters(from) === letters(to)) continue;
      expect(expected.split(letters(from)).length - 1, from).toBe(1);
      expected = expected.replace(letters(from), letters(to));
    }
    expect(letters(all)).toBe(expected);
  });
});
