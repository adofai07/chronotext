// Wilhelm Meisters Lehrjahre, Johann Wolfgang von Goethe (scripts/works/de/wilhelm-meisters-lehrjahre.mjs): checks the
// built book file directly (public/books/wilhelm-meisters-lehrjahre.json), so it runs before the work is in the
// catalog. Rebuild with
//   node scripts/build-books.mjs --only=wilhelm-meisters-lehrjahre --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out), never across a break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "wilhelm-meisters-lehrjahre";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { kind: string; text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  VOLUMES: { dirName: string; fixes: [string, string, number?][] }[];
  ERRATA: [string, string, number?][];
  lehrjahre: (xmls: string[]) => { label: string; paragraphs: Paragraph[] }[];
};

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 4883;
/** The passages as cut that end inside a sentence: long periods cut at a comma. */
const CUT = 5;
const ORDINALS = [
  "Erstes", "Zweytes", "Drittes", "Viertes", "Fünftes", "Sechstes", "Siebentes", "Achtes", "Neuntes", "Zehntes", "Eilftes", "Zwölftes", "Dreyzehntes",
  "Vierzehntes", "Funfzehntes", "Sechszehntes", "Siebzehntes", "Achtzehntes", "Neunzehntes", "Zwanzigstes",
];
/** Each book's chapters as the print heads them. */
const chapters = (book: string, n: number, spelt: Record<number, string> = {}) =>
  ORDINALS.slice(0, n).map((ordinal, i) => `${book} Buch, ${spelt[i + 1] ?? ordinal} Capitel`);
const LABELS = [
  ...chapters("Erstes", 17),
  ...chapters("Zweytes", 14),
  ...chapters("Drittes", 12),
  ...chapters("Viertes", 20),
  ...chapters("Fünftes", 16, { 13: "Dreizehntes", 16: "Sechzehntes" }),
  "Sechstes Buch, Bekenntnisse einer schönen Seele",
  ...chapters("Siebentes", 9),
  ...chapters("Achtes", 10),
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Wilhelm Meisters Lehrjahre (wilhelm-meisters-lehrjahre)", () => {
  it("is one book, the novel's eight books", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Wilhelm Meisters Lehrjahre"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Wilhelm Meisters Lehrjahre",
      englishTitle: "Wilhelm Meister's Apprenticeship",
      language: "de",
      author: "Johann Wolfgang von Goethe",
      category: "novels",
      yearLabel: "1795–1796",
    });
    expect(work.description).toBe(
      "Der Kaufmannssohn Wilhelm Meister verlässt das Elternhaus für das Theater, zieht mit einer Schauspielertruppe, mit Mignon und dem Harfner durchs Land, spielt den Hamlet und findet durch die Turmgesellschaft zu Natalie.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/goethe_lehrjahre01_1795" });
    expect(work.caution).toBeUndefined();
  });

  it("has the chapters of the eight books as the print heads them, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on Barbara waiting for Mariane and closes on Wilhelm's happiness", () => {
    expect(texts[0]).toBe("Das Schauspiel dauerte sehr lange. Die alte Barbara trat einigemal ans Fenster und horchte, ob die Kutschen nicht rasseln wollten.");
    expect(texts.at(-1)).toBe(
      "Ich kenne den Werth eines Königreichs nicht, versetzte Wilhelm, aber ich weiß, daß ich ein Glück erlangt habe, das ich nicht verdiene, und das ich mit nichts in der Welt vertauschen möchte.",
    );
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps the songs in their lines and stanzas, and the singers' names on lines of their own", () => {
    expect(passageWith("Kennst du das Land? wo die Citronen blühn")).toMatch(/^Kennst du das Land\? wo die Citronen blühn,\nIm dunkeln Laub die Gold-Orangen glühn,\n/);
    expect(passageWith("Wer nie sein Brod mit Thränen as,")).toContain("\nWer nie sein Brod mit Thränen as,\nWer nie die kummervollen Nächte\nAuf seinem Bette weinend sas,\nDer kennt euch nicht, ihr himmlischen Mächte.");
    expect(passageWith("Bring ihn herein den Alten.")).toContain("Bring ihn herein den Alten.\n\nGegrüßet seyd ihr hohe Herrn,");
    expect(all).toContain("Nur wer die Sehnsucht kennt,\nWeiß was ich leide!");
    expect(passageWith("Erstling der Jugend")).toMatch(/(^|\n)Chor\.\nErstling der Jugend in unserm Kreise, sey willkommen!/);
    expect(passageWith("Ach! wie ungern brachten wir ihn her!")).toMatch(/(^|\n)Knaben\.\nAch! wie ungern brachten wir ihn her!/);
    expect(passageWith("Wohl verwahrt ist nun der Schatz!")).toMatch(/fingen zugleich ihren Gesang an\.\nDie Jünglinge\.\nWohl verwahrt ist nun der Schatz!/);
  });

  it("closes a quotation with «, as German sets guillemets, and applies the readings of the scans", () => {
    expect(passageWith("Sollte Shakespear daran gedacht haben?")).toContain("»Sollte Shakespear daran gedacht haben?«");
    expect(passageWith("Folgendermaßen lautete der Brief")).toContain("Folgendermaßen lautete der Brief: »Unter der lieben Hülle der Nacht,");
    expect(all).toContain("es ist schon tief in der Nacht.«");
    expect(all).not.toMatch(/[\p{L}.,;:!?…’)]»(?=\s|$)/u);
    expect(all).not.toMatch(/[„“]/);
    for (const read of [
      "schnellere Fortschritte",
      "erst wieder an gewahr",
      "Empfindung, Innigkeit",
      "weiter fortzusetzen",
      "und Lothario nicht",
      "im äussersten Fall",
      "diese ehernen Zierrathen",
      "druckte ihre Hand",
      "zur trefflichsten",
      "Verdacht fiel auf Philinen",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const kept of ["seyn", "Shakespear", "Philine", "Aurelie", "Serlo", "Lothario", "Natalie"]) expect(all, kept).toContain(kept);
    // A compound's hyphen, which the transcription keys as an en dash.
    for (const hyphen of ["schwarz-grün-braune Jacke", "National-Theaters", "Die Tanz- und Fecht-Stunden"]) expect(all, hyphen).toContain(hyphen);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_'ſ\u0364¬\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060]|^\s|\s$| \n|\n |  | [:;!?]|–|\p{L} - \p{L}/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    for (const left of ["Nachricht an den Buchbinder", "Capellmeister Reichard", "Oster-Messe", "Michaelis-Messe", "J. F. Unger"]) expect(all, left).not.toContain(left);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but a few long periods, with its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    for (const text of cut) expect(text, text).toMatch(/,$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the four volumes, in order, and no passage runs across a break", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { dtaTei } = await load<{ dtaTei: (key: string, dirName: string) => Promise<string> }>("../../../scripts/works/de/_dta.mjs");
    const xmls = await Promise.all(module.VOLUMES.map((volume) => dtaTei("kernBelletristik", volume.dirName)));
    const { ckAtBreaks } = await load<{ ckAtBreaks: (xml: string) => string }>("../../../scripts/works/de/_line-breaks.mjs");
    // The TEI files read without the DTA helper: the body, without the running heads, signatures and catchwords, the
    // notes, the misreadings the DTA corrects and the headings that are labels (all but the youths' name in the
    // exequies), with the module's fixes, ſ and the small e over a vowel as the module writes them.
    let source = "";
    for (const [v, volume] of module.VOLUMES.entries()) {
      let xml = xmls[v];
      for (const [from, to] of volume.fixes) xml = xml.replaceAll(from, to);
      // A "ck" the print breaks at a line's end as "k-k" is spelt as within a line, as the module reads it.
      xml = ckAtBreaks(xml);
      source += xml
        .slice(xml.indexOf("<body>"), xml.lastIndexOf("</body>"))
        .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
        .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
        .replace(/<choice><sic>[\s\S]*?<\/sic>(?:<corr>([\s\S]*?)<\/corr>|<corr\/>)<\/choice>/g, (_, corr = "") => corr)
        .replace(/<head>((?:(?!<\/head>)[\s\S])*)<\/head>/g, (whole, inner: string) => (/Jünglinge/.test(inner) ? whole : ""))
        // A line's end or a block's edge parts words; any other tag sits inside a word or between its marks.
        .replace(/<lb\/>|<\/?(?:p|div|head|l|lg|item|list)\b[^>]*>/g, " ")
        .replace(/<[^>]+>/g, "");
    }
    source = source.replace(/ſ/g, "s").replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"]).normalize("NFC");
    let expected = wordsOf(source);
    for (const [from, to, times = 1] of module.ERRATA) {
      expect(expected.split(wordsOf(from)).length - 1, from).toBe(times);
      expected = expected.replaceAll(wordsOf(from), wordsOf(to));
    }
    expect(wordsOf(all)).toBe(expected);
    // Each break of a chapter (a printed rule) falls between two passages.
    const sections = module.lehrjahre(xmls);
    expect(sections.map(({ label }) => label)).toEqual(LABELS);
    let breaks = 0;
    for (const [s, { paragraphs }] of sections.entries()) {
      const starts = new Set<number>();
      let at = 0;
      for (const [section, , text] of book.passages) {
        if (section !== s) continue;
        starts.add(at);
        at += wordsOf(text).length;
      }
      let offset = 0;
      for (const paragraph of paragraphs) {
        if (typeof paragraph === "symbol") {
          breaks++;
          expect(starts.has(offset), `${LABELS[s]} at ${offset}`).toBe(true);
        } else offset += wordsOf(paragraph.text).length;
      }
      expect(offset).toBe(at);
    }
    expect(breaks).toBe(13);
  });
});
