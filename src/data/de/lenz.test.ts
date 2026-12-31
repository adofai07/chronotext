// Lenz, Georg Büchner (scripts/works/de/lenz.mjs): checks the built book file directly (public/books/lenz.json), so it
// runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=lenz --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out), never across a break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "lenz";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { kind: string; text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  DIR_NAME: string;
  CUT_LIMIT: number;
  ERRATA: [string, string, number?][];
  lenz: (xml: string) => Paragraph[];
};

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 196;
/** The passages as cut that end inside a sentence: the long sentence of the storm in the mountains, cut at a comma. */
const CUT = 1;
const STAGES = ["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Lenz (lenz)", () => {
  it("is one book, a short tale", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Lenz"]);
    // The reviews may join at most 75% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Lenz",
      englishTitle: "Lenz",
      language: "de",
      author: "Georg Büchner",
      category: "novels",
      yearLabel: "1839 / 1879",
    });
    expect(work.description).toBe(
      "Der Dichter Lenz wandert durchs Gebirge ins Steinthal zum Pfarrer Oberlin nach Waldbach, findet dort für kurze Zeit Ruhe, predigt und spricht mit Kaufmann über die Kunst, bis Angst und Wahnsinn ihn wieder ergreifen und man ihn nach Straßburg bringt.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/buechner_werke_1879" });
    expect(work.caution).toBeUndefined();
  });

  it("is cited by the five stages of the story, in order", () => {
    expect(book.sections).toEqual(STAGES.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(STAGES.length - 1);
  });

  it("opens in the mountains and closes in Straßburg, without Franzos's notes", () => {
    expect(texts[0]).toMatch(/^Den 20\. ging Lenz durchs Gebirg\. Die Gipfel und hohen Bergflächen im Schnee/);
    expect(texts.at(-1)).toMatch(/^Am folgenden Morgen, bei trübem, regnerischem Wetter, traf er in Straßburg ein\..*sein Dasein war ihm eine nothwendige Last\. — — So lebte er hin\. \.\.\.\.\.\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(4);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(96);
    for (const left of ["Novellen-Fragment", "Friederike Biron", "Goethes Geliebte", "Original-Briefe", "K. E. F.", "Anmerkung", "Telegraf", "Gutzkow"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the songs in their lines, the quotation marks as the print does, and puts right the transcription", () => {
    expect(passageWith("Laß in mir die heil’gen")).toMatch(/die Stimmen wieder an:\nLaß in mir die heil’gen Schmerzen,\nTiefe Bronnen ganz aufbrechen;\nLeiden sei all’ mein Gewinnst,\nLeiden sei mein Gottesdienst\.$/);
    expect(passageWith("Auf dieser Welt hab’ ich")).toMatch(/dann kamen die Worte:\nAuf dieser Welt hab’ ich kein’ Freud’,\nIch hab’ mein Schatz, und der ist weit\.\nDas fiel auf ihn,/);
    // The hymn's last line ends a sentence of its own, and a passage may open there; the reviews join the two again.
    expect(passageWith("O Gott! in Deines")).toMatch(
      /:\nO Gott! in Deines Lichtes Welle,\nIn Deines glüh’nden Mittags Helle,\nSind meine Augen wund gewacht\.\nWird es denn niemals wieder Nacht\?\nOberlin blickte ihn unwillig an und wollte gehen\. Lenz huschte/,
    );
    expect(passageWith("„Sehen Sie“, fing er wieder an")).toContain("„Sehen Sie“, fing er wieder an, „wenn sie so durchs Zimmer ging");
    for (const read of ["wenn ich nur unterscheiden könnte", "einige Zeilen dazu zu setzen.", "willkürlich umzugehn;", "als existire er allein,", "im Weggehn wandte er sich"]) {
      expect(all, read).toContain(read);
    }
    for (const left of ["unterschreiben", "setzten", "umzugehen", "existirte", "Weggehn,"]) expect(all, left).not.toContain(left);
    for (const kept of ["Gebirg", "erschrack", "Bellesoße", "zitternd. ....."]) expect(all, kept).toContain(kept);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_'"ſ\u0364¬\u300C\u300D\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060]|^\s|\s$| \n|\n |  | [:;!?]/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but one, with its quotation marks paired", async () => {
    const { CUT_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    for (const text of cut) expect(text, text).toMatch(/gebogen,$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the story, in order, and no passage runs across its break", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { dtaTei } = await load<{ dtaTei: (key: string, dirName: string) => Promise<string> }>("../../../scripts/works/de/_dta.mjs");
    const xml = await dtaTei("kernBelletristik", module.DIR_NAME);
    // The TEI file read without the DTA helper: from the story's first paragraph to Franzos's note after it, without
    // the running heads, signatures and footnotes, ſ as the module writes it.
    const start = xml.indexOf("<p>Den 20. ging Lenz durchs Gebirg.");
    const text = xml.slice(start, xml.indexOf("<div n=\"3\">", start));
    const source = text
      .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
      .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
      .replace(/-<lb\/>\s*/g, "")
      .replace(/<lb\/>|<\/?(?:p|div|l|lg)\b[^>]*>/g, " ")
      .replace(/<[^>]+>/g, "")
      .replace(/ſ/g, "s")
      .normalize("NFC");
    let expected = wordsOf(source);
    for (const [from, to, times = 1] of module.ERRATA) {
      expect(expected.split(wordsOf(from)).length - 1, from).toBe(times);
      expected = expected.replaceAll(wordsOf(from), wordsOf(to));
    }
    expect(wordsOf(all)).toBe(expected);
    // The printed rule before the journey to Straßburg falls between two passages.
    const paragraphs = module.lenz(xml);
    const starts = new Set<number>();
    let at = 0;
    for (const text of texts) {
      starts.add(at);
      at += wordsOf(text).length;
    }
    let offset = 0;
    let breaks = 0;
    for (const paragraph of paragraphs) {
      if (typeof paragraph === "symbol") {
        breaks++;
        expect(starts.has(offset), `a break at ${offset}`).toBe(true);
      } else offset += wordsOf(paragraph.text).length;
    }
    expect(offset).toBe(at);
    expect(breaks).toBe(1);
  });
});
