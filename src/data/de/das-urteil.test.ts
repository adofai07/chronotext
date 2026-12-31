// Das Urteil, Franz Kafka (scripts/works/de/das-urteil.mjs): checks the built book file directly
// (public/books/das-urteil.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=das-urteil --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them (or the
// line break after the dedication); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "das-urteil";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; DEDICATION: string; ERRATA: [string, string, number?][] };
type Gutenberg = { stripGutenbergBoilerplate: (raw: string) => string };

/** The Gutenberg file as the build caches it (the check against the source is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/21593.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 91;
const STAGES = ["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Das Urteil (das-urteil)", () => {
  it("is one book, a short tale", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Das Urteil"]);
    // The reviews may join at most 75% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Das Urteil",
      englishTitle: "The Judgment",
      language: "de",
      author: "Franz Kafka",
      category: "novels",
      yearLabel: "1913",
    });
    expect(work.description).toMatch(/^Der junge Kaufmann Georg Bendemann hat seinem Jugendfreund in Petersburg endlich von seiner Verlobung geschrieben/);
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("is cited by the five stages of the story, in order", () => {
    expect(book.sections).toEqual(STAGES.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(STAGES.length - 1);
  });

  it("opens with Kafka's dedication and closes on the traffic over the bridge, without the book's matter", () => {
    expect(texts[0]).toMatch(/^FÜR F\.\nEs war an einem Sonntagvormittag im schönsten Frühjahr\. Georg Bendemann, ein junger Kaufmann,/);
    expect(texts.at(-1)!.endsWith("In diesem Augenblick ging über die Brücke ein geradezu unendlicher Verkehr.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(4);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(96);
    for (const left of ["EINE GESCHICHTE", "KURT WOLFF", "Haberland", "jüngste Tag", "Copyright", "Von demselben Verfasser", "Betrachtungen", "Geheftet"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the print's quotation marks and dash, and keeps the book's readings and its spelling", () => {
    // The print's „…“, which the transcription keys as »…«, and its long dash.
    expect(passageWith("„Er wird also gar nicht")).toMatch(/^„Er wird also gar nicht zu unserer Hochzeit kommen,“ sagte sie, „und ich habe doch das Recht, alle deine Freunde kennen zu lernen\.“ „Ich will ihn nicht stören,“/);
    expect(all).toContain("die Enden umflatterten ihn — „mein Vater ist noch immer ein Riese“, sagte sich Georg.");
    expect(all).toContain("„Georg,“ sagte der Vater und zog den zahnlosen Mund in die Breite, „hör’ einmal!");
    expect(all).not.toMatch(/[»«'"–]|--/);
    // The book's readings, where the Arkadia text of 1913 has others, read on the scan of 1916.
    for (const read of ["Was wollte man einem solchen Manne schreiben", "„Nach Petersburg?“ fragte der Vater.", "rief leise: „Liebe Eltern, ich habe euch doch immer geliebt“, und ließ sich hinabfallen.", "Er wird also gar nicht zu unserer Hochzeit kommen", "nur insofern etwas geändert hat", "verstünde —, und so bliebe er dann trotz allem in seiner Fremde"]) {
      expect(all, read).toContain(read);
    }
    for (const kept of ["Rußland", "zum letztenmal", "„Eigentlich kränkt es mich doch“, hielt er es"]) expect(all, kept).toContain(kept);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060『』‹›]|^\s|\s$| \n|\n |  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    // The dedication's line break is the only one.
    expect(texts.filter((text) => text.includes("\n"))).toEqual([texts[0]]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "de"), text).toBe(true);
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the dedication and the story, in order", async () => {
    const { stripGutenbergBoilerplate } = await load<Gutenberg>("../../../scripts/lib/gutenberg.mjs");
    const { DEDICATION, ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(ERRATA).toEqual([]);
    const text = stripGutenbergBoilerplate(readFileSync(FILE, "utf8"));
    const source = letters(text.slice(text.indexOf(DEDICATION), text.indexOf("Von demselben Verfasser erschien ferner:")));
    expect(source.startsWith("FÜRFEswaraneinemSonntagvormittag")).toBe(true);
    expect(letters(texts.join(""))).toBe(source);
  });
});
