// Die Wahlverwandtschaften, Johann Wolfgang von Goethe (scripts/works/de/die-wahlverwandtschaften.mjs): checks the
// built book file directly (public/books/die-wahlverwandtschaften.json), so it runs before the work is in the catalog.
// Rebuild with
//   node scripts/build-books.mjs --only=die-wahlverwandtschaften --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out), never across a break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "die-wahlverwandtschaften";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { kind: string; text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PARTS: { title: string; dirName: string; fixes: [string, string, number?][] }[];
  ERRATA: [string, string, number?][];
  wahlverwandtschaften: (xmls: string[]) => { label: string; paragraphs: Paragraph[] }[];
};

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2048;
const CHAPTERS = [
  "Erstes", "Zweytes", "Drittes", "Viertes", "Fünftes", "Sechstes", "Siebentes", "Achtes", "Neuntes", "Zehntes", "Elftes", "Zwölftes", "Dreyzehntes",
  "Vierzehntes", "Funfzehntes", "Sechzehntes", "Siebzehntes", "Achtzehntes",
];
const LABELS = ["Erster Theil", "Zweyter Theil"].flatMap((part) => CHAPTERS.map((chapter) => `${part}, ${chapter} Kapitel`));
/** The headings the print sets inside a chapter, each a line of its own over the piece it opens. */
const HEADINGS = [
  "Nachschrift der Vorsteherinn.",
  "Beylage des Gehülfen.",
  "Brief der Vorsteherinn.",
  "Brief des Gehülfen.",
  "Eduard an Charlotten.",
  "Aus Ottiliens Tagebuche.",
  "Aus Ottiliens Tagebuch.",
  "Die wunderlichen Nachbarskinder. Novelle.",
  "Eduard an Ottilien.",
  "Ottilie den Freunden.",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Die Wahlverwandtschaften (die-wahlverwandtschaften)", () => {
  it("is one book, the novel's two parts", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Die Wahlverwandtschaften"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Die Wahlverwandtschaften",
      englishTitle: "Elective Affinities",
      language: "de",
      author: "Johann Wolfgang von Goethe",
      category: "novels",
      yearLabel: "1809",
    });
    expect(work.description).toBe(
      "Eduard und Charlotte holen den Hauptmann und die junge Ottilie auf ihr Gut, die vier ziehen einander an wie die Stoffe der Chemie, und Eduards Leidenschaft für Ottilie führt zum Tod des Kindes, zur Entsagung und zu Ottiliens Tod.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/goethe_wahlverw01_1809" });
    expect(work.caution).toBeUndefined();
  });

  it("has the thirty-six chapters of the two parts, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on Eduard in his nursery and closes on the lovers at rest side by side", () => {
    expect(texts[0].startsWith("Eduard — so nennen wir einen reichen Baron im besten Mannesalter — Eduard hatte in seiner Baumschule die schönste Stunde eines Aprilnachmittags zugebracht, um frisch erhaltene Pfropfreiser auf junge Stämme zu bringen.")).toBe(true);
    expect(texts.at(-1)!.endsWith("So ruhen die Liebenden neben einander. Friede schwebt über ihrer Stätte, heitere verwandte Engelsbilder schauen vom Gewölbe auf sie herab, und welch ein freundlicher Augenblick wird es seyn, wenn sie dereinst wieder zusammen erwachen.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("sets the headings inside a chapter on lines of their own, each opening a passage", () => {
    for (const heading of HEADINGS) {
      const opened = texts.filter((text) => text.startsWith(`${heading}\n`));
      expect(opened.length, heading).toBeGreaterThanOrEqual(1);
    }
    expect(texts.filter((text) => text.startsWith("Aus Ottiliens Tagebuche.\n"))).toHaveLength(5);
    expect(passageWith("Ottilie den Freunden.")).toMatch(/^Ottilie den Freunden\.\nWarum soll ich ausdrücklich sagen, meine Geliebten/);
    expect(passageWith("Nachbarskinder. Novelle.")).toMatch(/^Die wunderlichen Nachbarskinder\. Novelle\.\nZwey Nachbarskinder von bedeutenden Häusern/);
    // Every line break is a heading's.
    for (const text of texts) for (const line of text.split("\n").slice(0, -1)) expect(HEADINGS, line).toContain(line);
  });

  it("applies the readings of the scans and keeps the print's spelling", () => {
    for (const read of ["Zustand des Kranken", "mir so liebevoll und", "stutzte einigermaßen", "so weitläuftig als", "ein gypsernes oder", "die Lufterscheinungen zu"]) {
      expect(all, read).toContain(read);
    }
    for (const left of ["dek Kranken", "liebe oll", "eingermaßen", "weitlauftig", "gypfernes", "Lusterscheinungen"]) expect(all, left).not.toContain(left);
    for (const kept of ["seyn", "Vorsteherinn", "Hauptmann", "Mittler", "Wahlverwandtschaften"]) expect(all, kept).toContain(kept);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_'ſ\u0364¬\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060]|^\s|\s$| \n|\n |  | [:;!?]|–|\p{L} - \p{L}/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "de"), text).toBe(true);
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the two parts, in order, and no passage runs across a break", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { dtaTei } = await load<{ dtaTei: (key: string, dirName: string) => Promise<string> }>("../../../scripts/works/de/_dta.mjs");
    const xmls = await Promise.all(module.PARTS.map((part) => dtaTei("kernBelletristik", part.dirName)));
    // The TEI files read without the DTA helper: the body, without the running heads, signatures and catchwords, the
    // notes, the misreadings the DTA corrects and the chapters' headings (the labels), with the module's fixes, ſ and
    // the small e over a vowel as the module writes them.
    let source = "";
    for (const [p, part] of module.PARTS.entries()) {
      let xml = xmls[p];
      for (const [from, to] of part.fixes) xml = xml.replaceAll(from, to);
      source += xml
        .slice(xml.indexOf("<body>"), xml.lastIndexOf("</body>"))
        .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
        .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
        .replace(/<choice><sic>[\s\S]*?<\/sic>(?:<corr>([\s\S]*?)<\/corr>|<corr\/>)<\/choice>/g, (_, corr = "") => corr)
        .replace(/<head>(?:(?!<\/head>)[\s\S])*?Kapitel(?:(?!<\/head>)[\s\S])*<\/head>/g, "")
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
    // Each break of a chapter (a printed rule, a heading inside it) falls between two passages.
    const sections = module.wahlverwandtschaften(xmls);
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
        } else offset += wordsOf((paragraph as { text: string }).text).length;
      }
      expect(offset).toBe(at);
    }
    expect(breaks).toBe(16);
  });
});
