// Immensee, Theodor Storm (scripts/works/de/immensee.mjs): checks the built book file directly
// (public/books/immensee.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=immensee --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import { decodeSections } from "../decode";
import type { CompactWork } from "../types";

const ID = "immensee";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Chapter = { label: string; scenes: { text: string }[][] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  DTA_DIR: string;
  TEI_FIXES: [string, string][];
  readStory: (xml: string) => Chapter[];
};
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 256;
/** The chapters' headings, in order: the first and the last are both "Der Alte". */
const LABELS = [
  "Der Alte",
  "Die Kinder",
  "Im Walde",
  "Da stand das Kind am Wege",
  "Daheim",
  "Ein Brief",
  "Immensee",
  "Meine Mutter hat’s gewollt",
  "Elisabeth",
  "Der Alte",
];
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
 * The story's letters as the TEI file has them, read without the DTA helper: its body after the module's fixes (the
 * DTA's one correction it does not take), without the headings, the running heads and signatures, the DTA's other
 * corrections taken, long s and the small e over a vowel as the module writes them. The errata change no letter.
 */
function sourceLetters(xml: string, fixes: [string, string][]) {
  const fixed = fixes.reduce((out, [from, to]) => out.split(from).join(to), xml);
  const text = fixed
    .slice(fixed.indexOf("<body>"), fixed.indexOf("</body>"))
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    .replace(/<choice><sic>[\s\S]*?<\/sic><corr>([\s\S]*?)<\/corr><\/choice>/g, "$1")
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/ſ/g, "s")
    .replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"])
    .normalize("NFC");
  return letters(text);
}

describe("Immensee (immensee)", () => {
  it("is one book, the story", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Immensee"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Immensee",
      englishTitle: "Immensee",
      language: "de",
      author: "Theodor Storm",
      category: "novels",
      yearLabel: "1849",
    });
    expect(work.description).toBe(
      "Der alte Reinhardt erinnert sich an Elisabeth, seine Gefährtin aus Kindertagen, die während seiner Studienjahre auf Wunsch ihrer Mutter seinen Schulfreund Erich heiratete, und an den Besuch auf Erichs Gut am Immensee, nach dem er für immer fortging.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/storm_immensee_1852" });
    expect(work.caution).toBeUndefined();
  });

  it("has the ten chapters in order, the first and the last both headed Der Alte", () => {
    // The book file lists each label once; the reader shows the chapters as runs of passages.
    expect(book.sections).toEqual([...new Set(LABELS)].map((label) => [0, label]));
    expect(decodeSections(book).map(({ title }) => title)).toEqual(LABELS);
  });

  it("opens on the old man's walk home and closes on his studies, without the book's matter", () => {
    expect(texts[0].startsWith("An einem Spätherbstnachmittage ging ein alter wohlgekleideter Mann langsam die Straße hinab.")).toBe(true);
    expect(texts.at(-1)!.endsWith("und vertiefte sich in Studien, an denen er einst die Kraft seiner Jugend geübt hatte.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Duncker", "Hofbuchhändler", "Giesecke", "Miniatur", "Verlage"]) expect(all, left).not.toContain(left);
  });

  it("sets the songs and rhymes line by line", () => {
    expect(passageWith("Hier an der Bergeshalde")).toContain("in seinen alten Pergamentband:\nHier an der Bergeshalde\nVerstummet ganz der Wind;\nDie Zweige hängen nieder,\nDarunter sitzt das Kind.");
    expect(passageWith("Heute, nur heute")).toContain("mit tiefer leidenschaftlicher Stimme:\nHeute, nur heute\nBin ich so schön;\nMorgen, ach morgen\nMuß Alles vergehn!");
    expect(passageWith("Meine Mutter hat’s gewollt,")).toContain("Meine Mutter hat’s gewollt,\nDen Andern ich nehmen sollt’;\nWas ich zuvor besessen,");
    expect(passageWith("Ueber die braune Haid")).toMatch(/Ach, könnt’ ich betteln gehen\nUeber die braune Haid!$/);
    expect(passageWith("Er wäre fast verirret")).toMatch(/zu sich selbst:\nEr wäre fast verirret\nUnd wußte nicht hinaus;\nDa stand das Kind am Wege\nUnd winkte ihm nach Haus!\nDann trat er an sein Pult/);
  });

  it("keeps the print's spelling, and sets the transcription's slips right", () => {
    for (const kept of ["nahbelegenen Holzungen", "erstan weh", "auf stieg’ die große", "allmählig", "Reinhards heiße Stirn", "zu schlagen Allmählig"]) expect(all, kept).toContain(kept);
    expect(all).not.toContain("nahgelegenen");
    expect(passageWith("Nie, sagte er")).toContain("Nie, sagte er. Sie ließ ihre Hand sinken");
    expect(all).toContain("endlich sah er sie in einiger Entfernung");
    expect(all).not.toMatch(/[ſ\u0364¬']| [;:!?]/);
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

  it.skipIf(!existsSync(ZIP))("keeps every letter of the story, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { DTA_DIR, TEI_FIXES } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(letters(texts.join(""))).toBe(sourceLetters(await dtaTei("kernBelletristik", DTA_DIR), TEI_FIXES));
  });

  it.skipIf(!existsSync(ZIP))("holds each chapter's text as read, with nothing added inside a passage", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { DTA_DIR, readStory } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const chapters = readStory(await dtaTei("kernBelletristik", DTA_DIR));
    // No rule falls inside a chapter.
    expect(chapters.map(({ scenes }) => scenes.length)).toEqual(LABELS.map(() => 1));
    const source = blanks(chapters.flatMap(({ scenes }) => scenes.flat().map(({ text }) => text)).join(" "));
    for (const text of texts) expect(source.includes(blanks(text)), text).toBe(true);
  });
});
