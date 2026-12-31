// Das Nibelungenlied, in Karl Simrock's Middle High German text (scripts/works/de/das-nibelungenlied.mjs): checks the
// built book file directly (public/books/das-nibelungenlied.json), so it runs before the work is in the catalog.
// Rebuild with
//   node scripts/build-books.mjs --only=das-nibelungenlied --no-catalog
// The boundary and placement reviews may later join neighbouring strophes of an Âventiure, with the blank line between
// them; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "das-nibelungenlied";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; LABELS: string[]; TITLES: string[]; SIGLA: [string, string][] };

/** The Gutenberg file the module pins, as the build caches it (the checks against it are skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/48888.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2406;
/** The strophes of Simrock's text. */
const STROPHES = 2495;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Das Nibelungenlied (das-nibelungenlied)", () => {
  it("is one book, the poem in Simrock's edition", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Der Nibelunge liet"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Das Nibelungenlied",
      englishTitle: "The Song of the Nibelungs (Nibelungenlied)",
      language: "de",
      author: "Anonym",
      category: "plays-epics",
      yearLabel: "c. 1200 / 1892",
      joiner: "\n",
    });
    expect(work.description).toMatch(/^Das mittelhochdeutsche Heldenepos, in Karl Simrocks Ausgabe/);
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the thirty-nine Âventiuren, in order, as the print heads them", async () => {
    const { LABELS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(LABELS).toHaveLength(39);
    expect(LABELS[0]).toBe("Âventiure von den Nibelungen");
    expect(LABELS[15]).toBe("Âventiure wie Sîvrit erslagen wart");
    expect(LABELS.at(-1)).toBe("Âventiure wie Gunther unde Hagene unde Kriemhilt wurden erslagen");
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the old tales and closes on der Nibelunge liet, without the edition's matter", () => {
    expect(texts[0]).toBe(
      "Uns ist in alten mæren wunders vil geseit\nvon helden lobebæren, von grôßer kuonheit,\nvon vreude und hôhgezîten, von weinen und von klagen,\nvon küener recken strîten muget ir nu wunder hœren sagen.",
    );
    expect(texts.at(-1)!.endsWith("Ine sage iu nu niht mêre von der grôßen nôt;\ndie dâ erslagen wâren, die lâßen ligen tot —\nwie ir dinc aneviengen sît der Hiunen diet,\nhie hât daß mære ein ende: daß ist der Nibelunge liet.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The title page, the transcription's notes and contents, and manuscript b's ending with the editor's note on it.
    for (const left of ["Simrock", "Cotta", "Handschriften", "Inhalt", "Anmerkungen", "Statt der letzten", "Hilprant mit zorne", "der Nibelunge nôt"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets each strophe in its four long lines, the caesura a space, without the margin's numbers or the sigla", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_~*=|{}<>[\]'"–»«›‹„“\u00A0\u2060『』「」\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\d]|--|^\s|\s$| {2}| \n|\n |\n{3}/);
      expect(text, text).not.toMatch(/(?<![\p{L}])[A-Da-d]\.(?!\p{L})/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeLessThanOrEqual(683);
      for (const strophe of text.split("\n\n")) expect(strophe.split("\n"), strophe).toHaveLength(4);
    }
    expect(new Set(texts).size).toBe(texts.length);
    expect(all.split("\n\n")).toHaveLength(STROPHES);
    // The strophes B and C add, with their sigla gone, and Simrock's accents and parentheses kept.
    // A strophe the reviews join to the two before it, a blank line between strophes.
    expect(passageWith("In ir hôhen êren troumde").endsWith("\n\nIn ir hôhen êren troumde Kríemhildè,\nwie si züge einen valken stárc schœn und wíldè,\nden ir zwên arn erkrummen, daß si daß muose sehen.\nir enkunde in dirre werlde leider nimmer geschehen."),
    ).toBe(true);
    expect(passageWith("er versuohte vil der recken")).toContain("\ner versuohte vil der recken durch ellenthaften muot.\n");
    expect(passageWith("wie ir kumet über sant")).toContain("vernemet noch baß diu mære, wie ir kumet über sant.");
    expect(passageWith("welt ir durch sîne marke")).toContain("welt ir durch sîne marke. ir sult iuch wol bewarn");
    expect(passageWith("(ich kündiu mînen muot)")).toContain("‚Nu bîtet eine wîle (ich kündiu mînen muot),");
  });

  it("ends every passage on a sentence's end, the strophes that do not end one going on with the next", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
    // Hagene's tale of Sîvrit runs over many strophes, each reopened with ‚ as the print does.
    expect(passageWith("hie kumet der starke Sîvrit")).toMatch(/^‚Er kom zuozin sô nâhen/);
  });

  it("takes the transcription's corrections of the print's misprints", () => {
    expect(all).not.toMatch(/\bnnd\b|\buud\b|Âventure|Àventiure/);
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the poem, in order, but the margin's numbers and the sigla", async () => {
    const { TITLES, SIGLA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const lines = readFileSync(FILE, "utf8").replace(/\r/g, "").split("\n");
    const from = lines.indexOf("Âventiure");
    const to = lines.findIndex((line) => line.trim().startsWith("Statt der letzten fünf Strophen"));
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    const headings = new Set(["Âventiure", ...TITLES.map((title) => `${title}.`)]);
    // Each strophe's line without the number or siglum in its margin, after a wider space at its end.
    const body = lines
      .slice(from, to)
      .filter((line) => !headings.has(line.trim()))
      .map((line) => line.replace(/\s{3,}(?:(?:[IVX]+[abc]?\.)?(?:[ABC]\.)?\d+|[ABCb]\.)$/, ""));
    const source = SIGLA.reduce((out, [was, read]) => out.replace(letters(was), letters(read)), letters(body.join("\n")));
    expect(letters(texts.join(""))).toBe(source);
  });
});
