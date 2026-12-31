// Pole Poppenspäler, Theodor Storm (scripts/works/de/pole-poppenspaeler.mjs): checks the built book file directly
// (public/books/pole-poppenspaeler.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=pole-poppenspaeler --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them (or
// the line break a cut took out), never across a scene break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "pole-poppenspaeler";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Scene = { text: string }[];
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  DTA_DIR: string;
  ERRATA: [string, string, number?][];
  readNovella: (xml: string) => { story: Scene[]; afterword: Scene[] };
};
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_komplett_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 450;
/** The asterisms that part the story's scenes. */
const SCENE_BREAKS = 7;
/** The five stages of the story, then Storm's afterword. */
const LABELS = ["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss", "Nachwort"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Pole Poppenspäler (pole-poppenspaeler)", () => {
  it("is one book, the Novelle", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Pole Poppenspäler"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, credits the DTA, and needs no caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Pole Poppenspäler",
      englishTitle: "Paul the Puppeteer",
      language: "de",
      author: "Theodor Storm",
      category: "novels",
      yearLabel: "1875",
    });
    expect(work.description).toBe(
      "Der Drechslermeister Paul Paulsen erzählt, wie er als Junge die Puppenspielerfamilie Tendler aus Bayern und ihre Tochter Lisei kennenlernte, ihnen den zerbrochenen Kasperl reparierte und Jahre später Lisei wiederfand, die er heiratete, während ihn die Stadt seither Pole Poppenspäler nennt.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/storm_waldwinkel_1875" });
    expect(work.caution).toBeUndefined();
  });

  it("is cited by the five stages of the story, each a fifth of its passages as cut, then the afterword", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // Each stage is a fifth of the story's passages as cut, in order; the reviews join passages only within a stage, so
    // after them the stages hold unequal shares, every one of them some.
    for (let stage = 0; stage < 5; stage++) expect(order).toContain(stage);
    expect(order.filter((s) => s === 5).length).toBeGreaterThanOrEqual(3);
  });

  it("opens on the narrator's turning and closes on Storm's afterword, without the volume's other novella", () => {
    expect(texts[0]).toBe(
      "Ich hatte in meiner Jugend einige Fertigkeit im Drechseln, und beschäftigte mich sogar wohl etwas mehr damit, als meinen gelehrten Studien zuträglich war; wenigstens geschah es, daß mich eines Tags der Subrector bei Rückgabe eines nicht eben fehlerlosen Exercitiums seltsamer Weise fragte, ob ich vielleicht wieder eine Nähschraube zu meiner Schwester Geburtstag gedrechselt hätte.",
    );
    expect(passageWith("Es waren prächtige Leute")).toMatch(/Es waren prächtige Leute, der Paulsen und sein Puppenspieler-Lisei\.$/);
    expect(texts.at(-1)).toBe(
      "Ein paar nicht eben erhebliche Stellen, welche in der Jugendzeitung, wenn auch unter Zustimmung des Verfassers, so doch nach dessen Ueberzeugung ohne zureichenden Grund, unterdrückt wurden, sind in dem vorstehenden Abdruck wieder hergestellt.",
    );
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // Waldwinkel's opening and its people, and the table of contents.
    for (const left of ["Richard", "Franzi", "Inhalt", "(1873/4)", "Waldwinkel"]) expect(all, left).not.toContain(left);
  });

  it("keeps the print's text where de.wikisource's pages now differ, sets its dashes, and makes the errata", () => {
    for (const kept of ["Doctor Faust’s Höllenfahrt", "„Da schau mir nur das Buberl,“ sagte sie", "er is schon dabei", "„Wurstel“", "Principalkasperl", "erwiederte", "Uebrigen", "an die Hausthür begleitet", "die Ohren hin- und herbewegen und die Unterlippe", "„a + b gleich x — c“"]) {
      expect(all, kept).toContain(kept);
    }
    expect(all).toContain("ein Gespräch mit dem Puppenspielerkinde");
    expect(all).toContain("liebs Brüderl!“ dabei hackte er mir");
    expect(all).toContain("schrieen ein Paar Strandvögel");
    expect(all).not.toMatch(/dem dem|Dabei hackte|Doktor|Tür\b/);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*"'ſ¬\u0364\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060『』「」»«‛–]|^\s|\s$|  | \n|\n | [;:!?]/u);
      expect(text, text).not.toMatch(/(?<![\p{L}\p{M}])J[^aeiouäöüy\P{L}]/u);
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

  it.skipIf(!existsSync(ZIP))("keeps every letter of the novella and the afterword, in order, and no passage runs across a scene break", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const xml = await dtaTei("komplettBelletristik", module.DTA_DIR);
    // The TEI read without the DTA helper: from the novella's heading to the end of the body, without the headings.
    const body = xml.slice(xml.indexOf("<head>Pole Poppenspäler.</head>"), xml.indexOf("</body>"));
    let expected = letters(
      body
        .replace(/<head>[\s\S]*?<\/head>/g, "")
        .replace(/<choice><sic>[\s\S]*?<\/sic>(?:<corr>([\s\S]*?)<\/corr>|<corr\/>)<\/choice>/g, (_, corr = "") => corr)
        .replace(/<[^>]+>/g, "")
        .replace(/ſ/g, "s")
        .normalize("NFC"),
    );
    for (const [from, to, times = 1] of module.ERRATA) {
      if (letters(from) === letters(to)) continue;
      expect(expected.split(letters(from)).length - 1, from).toBe(times);
      expected = expected.replaceAll(letters(from), letters(to));
    }
    expect(letters(texts.join(""))).toBe(expected);
    const { story, afterword } = module.readNovella(xml);
    expect(story).toHaveLength(SCENE_BREAKS + 1);
    expect(afterword).toHaveLength(1);
    const ends = new Set<number>();
    let at = 0;
    for (const text of texts) ends.add((at += letters(text).length));
    let offset = 0;
    for (const scene of story) {
      offset += letters(scene.map(({ text }) => text).join("")).length;
      expect(ends.has(offset), "a passage runs across a scene break").toBe(true);
    }
  });
});
