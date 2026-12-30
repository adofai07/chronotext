// Die schwarze Spinne, Jeremias Gotthelf (scripts/works/de/die-schwarze-spinne.mjs): checks the built book file
// directly (public/books/die-schwarze-spinne.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=die-schwarze-spinne --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired, taleStagesFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "die-schwarze-spinne";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; DTA_DIR: string };
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the check against the source is skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review, a fifth of them in each stage. */
const AS_CUT = 560;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * The story's letters as the TEI file has them, read without the DTA helper: from its heading to the next story's,
 * without the headings, running heads, signatures and catchwords, the corrections the DTA marks taken, and long s as the
 * module writes it.
 */
function sourceLetters(xml: string) {
  const start = xml.indexOf('<hi rendition="#b #g">Die ſchwarze Spinne.</hi>');
  const end = xml.indexOf('<hi rendition="#b #g">Der Ritter von Brandis</hi>');
  const text = xml
    .slice(start, end)
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    .replace(/<choice><sic>[\s\S]*?<\/sic><corr>([\s\S]*?)<\/corr><\/choice>/g, "$1")
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/ſ/g, "s")
    .normalize("NFC");
  return letters(text.replace(/^Die schwarze Spinne/, ""));
}

describe("Die schwarze Spinne (die-schwarze-spinne)", () => {
  it("is one book, the story", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Die schwarze Spinne"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Die schwarze Spinne",
      englishTitle: "The Black Spider",
      language: "de",
      author: "Jeremias Gotthelf",
      category: "novels",
      yearLabel: "1842",
    });
    expect(work.description).toBe(
      "Bei einer Kindstaufe im Emmental erzählt der Großvater, wie die Bauern dem Grünen ein ungetauftes Kind versprachen, wie Christine zur schwarzen Spinne wurde, die das Tal mit dem Tod heimsuchte, bis man sie in den Fensterpfosten bannte, und wie sie zwei Jahrhunderte später noch einmal losbrach.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/gotthelf_sagen_1842" });
    expect(work.caution).toBeUndefined();
  });

  it("is cited by the five stages of the story, which has no parts of its own", () => {
    expect(book.sections).toEqual(taleStagesFor("de").map((label) => [0, label]));
    expect(book.sections.map(([, label]) => label)).toEqual(["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"]);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on the sunrise over the valley and closes on the spider's power, without the preface or the other stories", () => {
    expect(texts[0].startsWith("Ueber die Berge hob sich die Sonne, leuchtete in klarer Majestät in ein freundliches aber enges Thal")).toBe(true);
    expect(texts.at(-1)!.endsWith("das weiß der, der Alles weiß, und Jedem seine Kräfte zutheilt, den Spinnen wie den Menschen.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Viele aus Norden und Süden", "Diese Büchlein", "Brandis", "Margrithli", "Vögelein", "Jent", "Solothurn", "Vorwort"]) expect(all, left).not.toContain(left);
  });

  it("sets the four sayings round the plate as verse", () => {
    expect(passageWith("O Mensch faß in Gedanken,")).toContain("von sinnigen Sprüchen, z. B.:\nO Mensch faß in Gedanken,\nDrei Batzen gilt z’Pfund Anken.");
    expect(all).toMatch(/Gott gibt dem Menschen Gnad,\nIch aber wohn’ im Maad\.\n\nIn der Hölle, da ist es heiß,\nUnd der Hafner schafft mit Fleiß\.\n\nDie Kuh, die frißt das Gras,\nDer Mensch, der muß ins Grab\.(\n| )Neben den Käse/);
  });

  it("keeps the print's spelling, takes the DTA's corrections, and sets the full stop the print sets faintly", () => {
    for (const kept of ["Gotte", "Züpfe", "Weinwarm", "stund", "im Verschuß", "veronnen", "„„Besinnet euch"]) expect(all, kept).toContain(kept);
    for (const corrected of ["unerträglich", "zuverlässigern", "Christine"]) expect(all, corrected).toContain(corrected);
    expect(all).not.toMatch(/unerträgltch|\bnnd\b|getanft|\bzn\b|Cchristine/);
    // The passage closes the grandfather's tale there with the mark grouping adds, which a merge takes out again.
    expect(all).toMatch(/und auf lange wich der Schlaf von ihr\.“? „So hatte sie auch einmal/);
    expect(all).not.toMatch(/[ſ¬']/);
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
    expect(letters(texts.join(""))).toBe(sourceLetters(await dtaTei("kernBelletristik", DTA_DIR)));
  });
});
