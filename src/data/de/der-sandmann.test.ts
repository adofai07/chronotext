// Der Sandmann, E. T. A. Hoffmann (scripts/works/de/der-sandmann.mjs): checks the built book file directly
// (public/books/der-sandmann.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=der-sandmann --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section; the checks hold before and
// after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "der-sandmann";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Block = { text: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  readStory: (xml: string) => { label: string; scenes: Block[][] }[];
  DTA_DIR: string;
};
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 304;
const LABELS = ["Erster Brief, Nathanael an Lothar", "Zweiter Brief, Clara an Nathanael", "Dritter Brief, Nathanael an Lothar", "Erzählung"];
/** The passages of a section, by its label. */
const sectionTexts = (label: string) => book.passages.filter(([s]) => book.sections[s][1] === label).map(([, , text]) => text);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * The story's letters as the TEI file has them, read without the DTA helper: from its heading to the next story's, its
 * body without the headings, running heads, signatures and catchwords, the corrections the DTA marks taken, long s and
 * the small e over a vowel as the module writes them.
 */
function sourceLetters(xml: string) {
  const start = xml.indexOf('<hi rendition="#b #g">Der Sandmann</hi>');
  const end = xml.indexOf('<hi rendition="#g">Ignaz Denner.</hi>');
  const text = xml
    .slice(start, end)
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    .replace(/<choice><sic>[\s\S]*?<\/sic><corr>([\s\S]*?)<\/corr><\/choice>/g, "$1")
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/ſ/g, "s")
    .replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"])
    .normalize("NFC");
  return letters(text.replace(/^Der Sandmann/, ""));
}

describe("Der Sandmann (der-sandmann)", () => {
  it("is one book, the story", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Der Sandmann"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Der Sandmann",
      englishTitle: "The Sandman",
      language: "de",
      author: "E. T. A. Hoffmann",
      category: "novels",
      yearLabel: "1816",
    });
    expect(work.description).toBe(
      "Der Student Nathanael erkennt im Wetterglashändler Coppola den Advokaten Coppelius wieder, den Sandmann seiner Kindheit, verliebt sich durch dessen Perspektiv in Spalanzanis Automat Olimpia und stürzt sich im Wahnsinn vom Turm, erzählt in drei Briefen und dem Bericht des Erzählers.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/hoffmann_nachtstuecke01_1817" });
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the three letters and the narrator's account, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on Nathanael's first letter and closes on Clara's quiet happiness, without the volume's other stories", () => {
    expect(texts[0].startsWith("Gewiß seid ihr alle voll Unruhe, daß ich so lange — lange nicht geschrieben.")).toBe(true);
    expect(texts.at(-1)!.endsWith("das ihr der im Innern zerrissene Nathanael niemals hätte gewähren können.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(sectionTexts(LABELS[0]).at(-1)!.endsWith("in ruhigerer Gemüthsstimmung. Lebe wohl ꝛc. ꝛc.")).toBe(true);
    expect(sectionTexts(LABELS[1]).at(-1)!.endsWith("Ewig, mein herzinnigstgeliebter Nathanael ꝛc. ꝛc. ꝛc.")).toBe(true);
    expect(sectionTexts(LABELS[2]).at(-1)!.endsWith("Deshalb schreibe ich auch heute nicht an Sie. Tausend Grüße ꝛc. ꝛc. ꝛc.")).toBe(true);
    expect(sectionTexts(LABELS[3])[0]).toMatch(/^Seltsamer und wunderlicher kann nichts erfunden werden/);
    for (const left of ["Ignaz Denner", "Jesuiterkirche", "Sanctus", "Nachtstücke", "Realschulbuchhandlung", "Der Sandmann ."]) expect(all, left).not.toContain(left);
  });

  it("joins the two paragraphs the DTA ends inside a sentence, and sets the two closing marks the print leaves out", () => {
    expect(passageWith("Etwas entsetzliches ist in mein Leben getreten!")).toContain("die mir bisher alle Gedanken verstörte! — Etwas entsetzliches ist in mein Leben getreten!");
    // Unjoined, "— Da" would end a passage and "packte ihn der Wahnsinn" open the next in lower case.
    expect(all).toContain("daß sie seine Brust trafen. — Da packte ihn der Wahnsinn mit glühenden Krallen");
    expect(texts.some((text) => /^packte|— Da$/.test(text))).toBe(false);
    expect(passageWith("„Mit ihr zu tanzen!")).toContain("„Mit ihr zu tanzen! — mit ihr!“ das war nun dem Nathanael das Ziel aller Wünsche");
    expect(all).toContain("halt — fort — laß los!“ — Es waren Spalanzani’s und des gräßlichen Coppelius Stimmen");
  });

  it("keeps the print's spelling and slips, takes the DTA's corrections and sets the print's apostrophe", () => {
    // The print leaves out the full stop after "wollte", and Coppola speaks his Italian German ("Sköne Oke").
    for (const kept of ["seyn", "niemahls", "Fantasie", "Wetterglashändler", "wollte Deshalb schreibe ich", "Sköne Oke"]) expect(all, kept).toContain(kept);
    for (const corrected of ["Sehkraft", "Siegmund", "halbleise", "Augen auf.“ — Gräßlich malte"]) expect(all, corrected).toContain(corrected);
    expect(all).not.toMatch(/Sehraft|Sigemund|hableise/);
    expect(all).toContain("ich bitt’ Euch sehr!");
    expect(all).not.toMatch(/[ſ\u0364¬']/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060]|^\s|\s$|  | \n|\n /);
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

  it.skipIf(!existsSync(ZIP))("keeps every letter of the story, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { DTA_DIR } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { ckAtBreaks } = await load<{ ckAtBreaks: (xml: string) => string }>("../../../scripts/works/de/_line-breaks.mjs");
    // A "ck" the print breaks at a line's end as "k-k" is spelt as within a line, as the module reads it.
    expect(letters(texts.join(""))).toBe(sourceLetters(ckAtBreaks(await dtaTei("kernBelletristik", DTA_DIR))));
  });

  it.skipIf(!existsSync(ZIP))("ends a passage at the rule inside the narrator's account, which no review's merge crosses", async () => {
    // The module marks the passage after a rule (`breakBefore`), so that neither review joins it to the one before.
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { readStory, DTA_DIR } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const sections = readStory(await dtaTei("kernBelletristik", DTA_DIR));
    expect(sections.map(({ label, scenes }) => [label, scenes.length])).toEqual([...LABELS.slice(0, 3).map((label) => [label, 1]), ["Erzählung", 2]]);
    const ends = new Set<number>();
    let at = 0;
    for (const text of sectionTexts("Erzählung")) ends.add((at += letters(text).length));
    const first = letters(sections[3].scenes[0].map(({ text }) => text).join(""));
    expect(ends.has(first.length)).toBe(true);
    expect(passageWith("Wie erstaunte Nathanael, als er in seine Wohnung wollte")).toMatch(/^Wie erstaunte Nathanael/);
  });
});
