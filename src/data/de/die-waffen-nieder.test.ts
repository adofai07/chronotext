// Die Waffen nieder!, Bertha von Suttner (scripts/works/de/die-waffen-nieder.mjs): checks the built book file directly
// (public/books/die-waffen-nieder.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=die-waffen-nieder --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a book, with a space between them (or
// the line break a cut took out), never across a break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "die-waffen-nieder";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Part = { page: string; revid: number; revisions: string; accept?: string[] };
type Block = { text: string; verse?: boolean };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PARTS: Part[];
  ERRATA: [string, string][];
  FIXES: Record<string, [string, string][]>;
  wsWikitext: (title: string, part: Part) => Promise<string>;
  novel: (wikitexts: string[]) => { label: string; scenes: Block[][] }[];
};
type Wsdump = { cleanDeWikitext: (text: string, opts?: Record<string, unknown>) => string };

/** The dump's index the source is read through, as the build caches it (the checks against the source are skipped without it). */
const INDEX = new URL("../../../.cache/wsdump/dewikisource-20261201-pages-articles-multistream-index.txt.bz2", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 3278;
const LABELS = [
  "Erstes Buch, 1859",
  "Zweites Buch, Friedenszeit",
  "Drittes Buch, 1864",
  "Viertes Buch, 1866",
  "Fünftes Buch, Friedenszeit",
  "Sechstes Buch, 1870/71",
  "Epilog, 1889",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Die Waffen nieder! (die-waffen-nieder)", () => {
  it("is one book, the novel's six books and its epilogue", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Die Waffen nieder!"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Die Waffen nieder!",
      englishTitle: "Lay Down Your Arms",
      language: "de",
      author: "Bertha von Suttner",
      category: "novels",
      yearLabel: "1889",
    });
    expect(work.description).toBe(
      "Aus ihren roten Heften erzählt die Generalstochter Martha, wie sie ihren ersten Mann im Krieg von 1859 verliert, mit ihrem zweiten, Friedrich Tilling, die Kriege von 1864, 1866 und 1870 durchlebt und zur Gegnerin des Krieges wird, bis Friedrich im belagerten Paris als vermeintlicher Spion erschossen wird.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the six books and the epilogue in order, labelled by heading and year", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(new Set(order).size).toBe(LABELS.length);
  });

  it("opens on Martha at seventeen and closes on her vision of Friedrich in the garden, without the volumes' matter", () => {
    expect(texts[0].startsWith("Mit siebzehn Jahren war ich ein recht überspanntes Ding. Das könnte ich wohl heute nicht mehr wissen, wenn die aufbewahrten Tagebuchblätter nicht wären.")).toBe(true);
    expect(texts.at(-1)!.endsWith("„Nicht wahr“ — lächelt er zu mir herüber — „wir sind ein glückliches altes Paar?“ Weh’ mir! — — —")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The title page, the volumes' ends and the printer's line; the footnotes (Boulanger, Weill's letters, the
    // translation of Hodgson Pratt's letter) and the wiki's notes.
    for (const left of ["Neunundzwanzigste Auflage", "Ende des ersten Bandes", "Pierson", "Eine Lebensgeschichte", "18 Jahre später wie folgt beurteilt", "Briefe hervorragender Männer an Alexander Weill", "Gnädige Frau. Sie haben mich mit einer Anfrage", "Vorlage", "Anführungszeichen", "Wikisource"]) {
      expect(all, left).not.toContain(left);
    }
    expect(texts.filter((text) => /(^|\n)Ende\.$/.test(text))).toEqual([]);
  });

  it("applies the readings of the scans and keeps the print's spelling", () => {
    for (const read of [
      "Zeit. „Der Krieg ist ausgebrochen“.",
      "desto besser. „Aber wie — flog es mir",
      "ermüden konnte, „der Unsinn: vom Affen",
      "„Ah, da bist Du ja!“ „Der Bediente sagte",
      "Die wird’s ihnen gehörig geben!“ (Die",
      "zu Deiner Ehre und des Vaterlands Besten.“ „Gott mit uns,“",
      "umringt „à mort — à mort le Prussien!“ — vor ein Patriotentribunal",
      "save our children from the famine",
      "on this occasion and elaborating with enthusiasm",
      "in order to consider every case",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const left of ["„Ich verscheuchte", "„Es fiel aber nicht", "an die Lippen.“", "mein Kind.“", "Vaterlandes Besten", "Prussien!““", "de famine", "considor", "oft just", "and of elaborating"]) {
      expect(all, left).not.toContain(left);
    }
    for (const kept of ["thun", "Thräne", "giebt", "Excellenz", "Komteß", "j’ai l’honneur", "„c’est la guerre!"]) expect(all, kept).toContain(kept);
    // The print's long dash, which the transcription keys as an en dash or a spaced hyphen; a range of figures keeps its
    // en dash.
    expect(all.match(/–/g)).toHaveLength(1);
    expect(all).toContain("wöchentlich 4–5000 auf");
    expect(all).not.toContain(" - ");
    // A question asked inside a parenthesis stays with the sentence it stands in.
    expect(passageWith("die öffentliche Meinung?")).toContain("Die öffentliche Meinung (wer ist das, die öffentliche Meinung? Wohl die Leitartikelschreiber?) in Preußen ist entrüstet");
    // Grammont's sentence, which the transcription parts at a page's end, is one.
    expect(passageWith("Rechten eines Nachbarstaates")).toContain("Rechten eines Nachbarstaates uns verpflichtet, zu dulden");
  });

  it("sets the lines apart on lines of their own, joined to the paragraph they belong to", () => {
    expect(passageWith("Friedrichstr. 8")).toMatch(/Es lautete:\n„Berlin, Friedrichstr\. 8, 30\. März 1863\.\n1 Uhr nachts\.\nTeure Gräfin!/);
    expect(passageWith("Ihr zu Tode betrübter")).toMatch(/Ihr zu Tode betrübter\nFriedrich Tilling\.“\nDiesen Brief besitze ich noch\./);
    expect(passageWith("International Arbitration")).toMatch(/geschrieben hat:\nInternational Arbitration and Peace\nAssociation\. London 41, Outer Temple\nJuly 1889\.\nMadame, You have honoured me/);
    expect(passageWith("Yours truly")).toMatch(/my profound esteem\.\nYours truly\nHodgson Pratt\.\nDie interparlamentarische Konferenz/);
    expect(passageWith("Benedek.“")).toMatch(/Es lebe der Kaiser!\nBenedek\.“$/);
    expect(passageWith("Grumitz, 28. Juni 1866.")).toMatch(/von welchen Gefühlen ich damals erfüllt war\.\nGrumitz, 28\. Juni 1866\.\n„Teurer: Ich lebe nicht/);
    expect(passageWith("Meine Rüstung ist die defensive")).toMatch(/fortgeführt:\nMeine Rüstung ist die defensive,\nDeine Rüstung ist die offensive,\nIch muß rüsten, weil du rüstest,/);
    // Every line break is a line set apart's or a poem's: no paragraph of prose is cut across one.
    for (const text of texts) for (const line of text.split("\n")) expect(line.length, line).toBeLessThanOrEqual(683);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      // The print's asterisks for a name withheld ("der Minister ***") stay.
      expect(text, text).not.toMatch(/[_'ſ\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u00A0\u2060『』‹›{}<>|=]|^\s|\s$|  | \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends nearly every passage on a sentence, with its quotation marks paired", () => {
    // A sentence longer than a card, cut at a comma, and the source under a poem: 2 of 3,278 (a speech broken off with the
    // print's dash ends its passage as a sentence does).
    const open = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(open.length / AS_CUT).toBeLessThanOrEqual(0.005);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(INDEX))("keeps every word of the novel, in order, and no passage runs across a break", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { cleanDeWikitext } = await load<Wsdump>("../../../scripts/lib/sources/wsdump.mjs");
    const wikitexts = await Promise.all(module.PARTS.map((part) => module.wsWikitext(part.page, part)));
    // The pages read without the module's reader: the text between the wiki's block marks, its page-join fix made,
    // rendered by the dump helper's cleaner (notes and markup gone), without each book's heading and year and the
    // volumes' matter.
    let source = "";
    for (const [p, part] of module.PARTS.entries()) {
      let text = wikitexts[p];
      for (const [from, to] of module.FIXES[part.page] ?? []) text = text.replace(from, to);
      text = text.slice(text.indexOf("{{BlockSatzStart}}") + 18, text.indexOf("{{BlockSatzEnd}}"));
      const clean = cleanDeWikitext(text, { templates: { kapitel: () => "" } })
        .replace(/^.*?Buch\.\s*\n.*?\n|^Epilog\.\s*\n1889\.\s*\n/, "")
        .replace(/Ende des ersten Bandes\.|Ende\.\s*\S*\s*Gedruckt von E\. Pierson’s Verlag \(R\. Lincke\) in Dresden\./g, "")
        // The cleaner's scene-break marks.
        .replace(/\u001E\w*\u001E/g, "");
      source += clean;
    }
    let expected = letters(source);
    for (const [from, to] of module.ERRATA) {
      if (letters(from) === letters(to)) continue;
      expect(expected.split(letters(from)).length - 1, from).toBe(1);
      expected = expected.replace(letters(from), letters(to));
    }
    expect(letters(all)).toBe(expected);
    // Each scene break of a book falls between two passages.
    const sections = module.novel(wikitexts);
    expect(sections.map(({ label }) => label)).toEqual(LABELS);
    let breaks = 0;
    for (const [s, { scenes }] of sections.entries()) {
      const starts = new Set<number>();
      let at = 0;
      for (const [section, , text] of book.passages) {
        if (section !== s) continue;
        starts.add(at);
        at += letters(text).length;
      }
      let offset = 0;
      for (const [k, scene] of scenes.entries()) {
        if (k > 0) {
          breaks++;
          expect(starts.has(offset), `${LABELS[s]} at ${offset}`).toBe(true);
        }
        offset += scene.reduce((sum, block) => sum + letters(block.text).length, 0);
      }
      expect(offset).toBe(at);
    }
    expect(breaks).toBeGreaterThan(60);
  });
});
