// Der Schimmelreiter, Theodor Storm (scripts/works/de/der-schimmelreiter.mjs): checks the built book file directly
// (public/books/der-schimmelreiter.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=der-schimmelreiter --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "der-schimmelreiter";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Scene = { text: string }[];
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  DTA_DIR: string;
  DEDICATION: string[];
  readStory: (xml: string) => { dedication: Scene[]; story: Scene[] };
};
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 921;
/** The dedication, then the five stages of the story. */
const LABELS = ["Widmung", "Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"];
/** The rules the print sets between the story's scenes. */
const RULES = 23;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** A text with its blanks and line breaks as single spaces. */
const blanks = (text: string) => text.replace(/\s+/g, " ").trim();

/**
 * The dedication's and the story's letters as the TEI file has them, read without the DTA helper: the dedication, and
 * the body without the running heads, signatures and catchwords, the DTA's corrections (the book's own list of
 * misprints) taken, long s as the module writes it; then the erratum that changes letters ("küßt" → "küßte").
 */
function sourceLetters(xml: string) {
  const dedication = /<div type="dedication">([\s\S]*?)<\/div>/.exec(xml)![1];
  const text = (dedication + xml.slice(xml.indexOf("<body>"), xml.indexOf("</body>")))
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    .replace(/<choice><sic>[\s\S]*?<\/sic><corr>([\s\S]*?)<\/corr><\/choice>/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/ſ/g, "s")
    .normalize("NFC");
  const out = letters(text);
  expect(out.split("küßtermitunter").length - 1).toBe(1);
  return out.replace("küßtermitunter", "küßteermitunter");
}

describe("Der Schimmelreiter (der-schimmelreiter)", () => {
  it("is one book, the Novelle", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Der Schimmelreiter"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Der Schimmelreiter",
      englishTitle: "The Rider on the White Horse",
      language: "de",
      author: "Theodor Storm",
      category: "novels",
      yearLabel: "1888",
    });
    expect(work.description).toBe(
      "In einem Wirtshaus hinterm Deich erzählt der Schulmeister einem Reisenden, dem im Sturm ein Reiter auf einem Schimmel begegnet ist, vom Deichgrafen Hauke Haien, der gegen das Misstrauen der Bauern einen neuen Deich baut und in der Sturmflut von 1756 mit Frau und Kind untergeht.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/storm_schimmelreiter_1888" });
    expect(work.caution).toBeUndefined();
  });

  it("has the dedication and the five stages of the story, in order, each a fifth of the story's passages as cut", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.filter((section) => section === 0)).toHaveLength(1);
    // Each stage is a fifth of the story's passages as cut, in order; the reviews join passages only within a stage, so
    // after them the stages hold unequal shares, every one of them some.
    for (let stage = 1; stage <= 5; stage++) expect(order).toContain(stage);
  });

  it("opens on the dedication and the narrator's grandmother, closes on the ride over the Hauke-Haien-Deich, without the book's matter", () => {
    expect(texts[0]).toBe("Meinem Sohn\nErnst Storm,\nRechtsanwalt und Notar\nin Husum\nzugeeignet.");
    expect(texts[1].startsWith("Was ich zu berichten beabsichtige, ist mir vor reichlich einem halben Jahrhundert im Hause meiner Urgroßmutter")).toBe(true);
    expect(texts.at(-1)!.endsWith("ritt ich über den Hauke-Haien-Deich zur Stadt hinunter.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // Storm's glosses for inland readers, the copyright line, the list of misprints, the printer and the advertisements.
    for (const left of ["binnenländische", "Bestickung, Belegung", "Alle Rechte", "Druckfehler", "Altenburg", "Paetel", "Miniatur-Format"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("makes the corrections of the book's own list of misprints and the erratum, and keeps the print's spelling", () => {
    expect(all).toContain("blieb der Gang nordwärts nach dem Haf hinaus");
    expect(all).toContain("eine weite Strecke noch nach Süden auf dem Deich der Stadt zu");
    expect(all).toContain("Weidefläche, die sich zu Osten an der Landseite des Deiches");
    expect(all).toContain("„Das war ein Wurf, sagte Zacharies und warf sein Weib aus der Luke!”");
    expect(all).toContain("als geschähe es, damit nur überhaupt Etwas gesprochen werde");
    expect(all).not.toMatch(/westwärts nach dem Haf|Zacharias|geschähe es nur/);
    expect(passageWith("mitunter ihre Stirn")).toContain("dann küßte er mitunter ihre Stirn");
    expect(all).toContain("äußerste Nord-West-Ecke");
    for (const kept of ["frug", "itzt", "Hauke Haien’s", "Hölp mi! Hölp mi! Du bist ja båwen Wåter ….", "Hahnenkraht", "Der Junge war Tags darauf zu Boden gelaufen"]) {
      expect(all, kept).toContain(kept);
    }
    expect(all).not.toMatch(/[ſ¬'–]/);
  });

  it("keeps the print's closing mark, and closes and reopens the schoolmaster's tale where a passage starts or ends inside it", () => {
    // The print closes „ with ”, and so do the marks grouping adds.
    expect(all).not.toContain("“");
    expect(passageWith("ich weiß schon! Also:")).toMatch(/„Nun, wo blieben wir denn\? — — Ja, ja; ich weiß schon! Also:”$/);
    expect(passageWith("den besten Theil daran gethan")).toMatch(/^„Und Hauke setzte sich; es schien ihm Selbstverstand/);
    expect(passageWith("Es ist mir nicht unbekannt, Herr")).toMatch(/^„Es ist mir nicht unbekannt, Herr,” unterbrach sich der Erzähler, „daß/);
    expect(passageWith("Weiß Gott, Herr!")).toMatch(/^„Weiß Gott, Herr!” unterbrach sich der Schulmeister;/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060『』‹›]|^\s|\s$|  | \n|\n /);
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

  it.skipIf(!existsSync(ZIP))("keeps every letter of the dedication and the story, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { DTA_DIR } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(letters(texts.join(""))).toBe(sourceLetters(await dtaTei("kernBelletristik", DTA_DIR)));
  });

  it.skipIf(!existsSync(ZIP))("ends a passage at each of the print's rules, which no review's merge crosses, and adds no mark inside a passage", async () => {
    // The module marks the passage after a rule (`breakBefore`), so that neither review joins it to the one before.
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { DTA_DIR, readStory } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { dedication, story } = readStory(await dtaTei("kernBelletristik", DTA_DIR));
    expect(story).toHaveLength(RULES + 1);
    const ends = new Set<number>();
    let at = 0;
    for (const text of texts.slice(1)) ends.add((at += letters(text).length));
    let scene = 0;
    for (const blocks of story.slice(0, -1)) {
      scene += letters(blocks.map(({ text }) => text).join("")).length;
      expect(ends.has(scene), "a passage runs across a printed rule").toBe(true);
    }
    // A passage is the text as read, but for the quotation marks grouping sets at its ends where it cuts one.
    const source = blanks([...dedication, ...story].flat().map(({ text }) => text).join(" "));
    for (const text of texts) expect(source.includes(blanks(text.replace(/^[„”]+/, "").replace(/[„”]+$/, ""))), text).toBe(true);
  });
});
