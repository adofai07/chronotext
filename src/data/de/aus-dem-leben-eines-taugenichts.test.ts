// Aus dem Leben eines Taugenichts, Joseph von Eichendorff (scripts/works/de/aus-dem-leben-eines-taugenichts.mjs):
// checks the built book file directly (public/books/aus-dem-leben-eines-taugenichts.json), so it runs before the work
// is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=aus-dem-leben-eines-taugenichts --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "aus-dem-leben-eines-taugenichts";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; DTA_DIR: string };
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the check against the source is skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 717;
/** The passages as cut that end inside a sentence: one long period of the second chapter, cut at a comma. */
const CUT = 1;
const LABELS = ["Erstes", "Zweites", "Drittes", "Viertes", "Fünftes", "Sechstes", "Siebentes", "Achtes", "Neuntes", "Zehntes"].map((n) => `${n} Kapitel`);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * The novella's letters as the TEI file has them, read without the DTA helper: from the first chapter's heading to
 * Das Marmorbild's, without the headings, running heads, signatures and catchwords, the corrections the DTA marks
 * taken, long s and the small e over a vowel as the module writes them.
 */
function sourceLetters(xml: string) {
  const start = xml.indexOf("<head><hi rendition=\"#g\">Erſtes Kapitel.</hi>");
  const end = xml.indexOf("<head> <hi rendition=\"#g\">Das Marmorbild</hi>");
  const text = xml
    .slice(start, end)
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    .replace(/<choice><sic>[\s\S]*?<\/sic><corr>([\s\S]*?)<\/corr><\/choice>/g, "$1")
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/ſ/g, "s")
    .replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"])
    .normalize("NFC");
  return letters(text);
}

describe("Aus dem Leben eines Taugenichts (aus-dem-leben-eines-taugenichts)", () => {
  it("is one book, the novella", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Aus dem Leben eines Taugenichts"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Aus dem Leben eines Taugenichts",
      englishTitle: "Memoirs of a Good-for-Nothing",
      language: "de",
      author: "Joseph von Eichendorff",
      category: "novels",
      yearLabel: "1826",
    });
    expect(work.description).toBe(
      "Der Müllerssohn, den der Vater als Taugenichts in die Welt schickt, wird Gärtner und Zolleinnehmer auf einem Schloss bei Wien, zieht mit seiner Geige über die Berge nach Italien und Rom und findet daheim die schöne gnädige Frau wieder, die keine Gräfin ist.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/eichendorff_taugenichts_1826" });
    expect(work.caution).toBeUndefined();
  });

  it("has the ten chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens at the mill and closes on „und es war alles, alles gut!“, without Das Marmorbild or the poems", () => {
    expect(texts[0].startsWith("Das Rad an meines Vaters Mühle braußte und rauschte schon wieder recht lustig,")).toBe(true);
    expect(texts.at(-1)!.endsWith("und die Donau rauschte dazwischen herauf — und es war alles, alles gut!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Novelle.", "Das Marmorbild", "Florio", "Fortunato", "Gedichte", "Vereinsbuchhandlung", "Inhalt"]) expect(all, left).not.toContain(left);
  });

  it("sets the songs line by line, as the first edition prints them", () => {
    expect(passageWith("Wem Gott will rechte Gunst erweisen,")).toMatch(
      /auf der Landstraße fortgehend:\nWem Gott will rechte Gunst erweisen,\nDen schickt er in die weite Welt,\nDem will er seine Wunder weisen\nIn Feld und Wald und Strom und Feld\./,
    );
    expect(passageWith("Die Trägen, die zu Hause liegen,")).toContain("Die Trägen, die zu Hause liegen,\nErquicket nicht das Morgenroth,\nSie wissen nur vom Kinderwiegen\nVon Sorgen, Last und Noth um Brodt.");
    // The reviews join a song's stanzas, and the songs to their prose: 21 passages hold them.
    expect(texts.filter((text) => text.includes("\n")).length).toBeGreaterThanOrEqual(21);
  });

  it("keeps the print's spelling and slips, takes the DTA's corrections and sets the print's apostrophe", () => {
    for (const kept of ["braußte", "Brodt", "Kammeraden", "Mitagsstunde", "nach W."]) expect(all, kept).toContain(kept);
    for (const corrected of ["Geschwindigkeit", "Papagey", "Stiefelknecht", "Geburtstag", "Stundenlang"]) expect(all, corrected).toContain(corrected);
    expect(all).not.toMatch(/\b(?:nnd|uud|Uud|nnr|nns)\b|Geschindigkeit|Siefelknecht|Geburstag/);
    expect(all).toContain("Bauer, mieth’ mich");
    // The commas the transcription keys as low single quotation marks.
    expect(all).toContain("hielt mir schnell die Finger auf den Mund, faßte mich");
    expect(all).not.toContain("‚");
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

  it("ends every passage on a sentence but one long period, cut at a comma, with its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    for (const text of cut) expect(text, text).toMatch(/krähten die Hähne so frisch über die leisewogenden Kornfelder herüber,$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every letter of the novella, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { DTA_DIR } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(letters(texts.join(""))).toBe(sourceLetters(await dtaTei("kernBelletristik", DTA_DIR)));
  });
});
