// In der Strafkolonie, Franz Kafka (scripts/works/de/in-der-strafkolonie.mjs): checks the built book file directly
// (public/books/in-der-strafkolonie.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=in-der-strafkolonie --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them, never
// across the asterisks that part the last scene; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "in-der-strafkolonie";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; ERRATA: [string, string, number?][] };
type Gutenberg = { stripGutenbergBoilerplate: (raw: string) => string };

/** The Gutenberg file as the build caches it (the check against the source is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/25791.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 217;
/** The passages as cut that end inside a sentence: one of the officer's periods, cut at a comma. */
const CUT = 1;
const STAGES = ["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("In der Strafkolonie (in-der-strafkolonie)", () => {
  it("is one book, a short tale", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["In der Strafkolonie"]);
    // The reviews may join at most 75% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "In der Strafkolonie",
      englishTitle: "In the Penal Colony",
      language: "de",
      author: "Franz Kafka",
      category: "novels",
      yearLabel: "1919",
    });
    expect(work.description).toMatch(/^Ein Forschungsreisender soll in einer Strafkolonie der Hinrichtung eines Soldaten beiwohnen/);
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("is cited by the five stages of the story, in order", () => {
    expect(book.sections).toEqual(STAGES.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(STAGES.length - 1);
  });

  it("opens on the apparatus and closes on the knotted rope, without the title page or the colophon", () => {
    expect(texts[0]).toBe("„Es ist ein eigentümlicher Apparat,“ sagte der Offizier zu dem Forschungsreisenden und überblickte mit einem gewissermassen bewundernden Blick den ihm doch wohlbekannten Apparat.");
    expect(texts.at(-1)!.endsWith("aber der Reisende hob ein schweres geknotetes Tau vom Boden, drohte ihnen damit und hielt sie dadurch von dem Sprunge ab.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(4);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(96);
    // The scene after the asterisks opens a passage.
    expect(texts.some((text) => text.startsWith("Als der Reisende, mit dem Soldaten und dem Verurteilten hinter sich, zu den ersten Häusern der Kolonie kam"))).toBe(true);
    for (const left of ["KURT WOLFF", "Copyright", "Drugulin", "Exemplaren", "1919"]) expect(all, left).not.toContain(left);
  });

  it("sets the print's quotation marks and dash, puts right the transcription, and keeps the print's spelling", () => {
    // The print's „…“ and ‚…‘, which the transcription keys as »…« and '…', and its long dash.
    expect(all).toContain("„‚Sei gerecht!‘ — heisst es,“ sagte er, „jetzt können Sie es doch lesen.“");
    expect(passageWith("Wirf die Peitsche weg")).toContain("rief: ‚Wirf die Peitsche weg, oder ich fresse dich.‘ — Das ist der Sachverhalt.");
    expect(all).toContain("Sie werden etwa sagen: ‚Bei uns ist das Gerichtsverfahren ein anderes‘, oder ‚Bei uns wird der Angeklagte vor dem Urteil verhört‘");
    expect(all).not.toMatch(/[»«'"–]|--/);
    // The errata, each read on the scan.
    expect(all).toContain("denn er reise nur mit der Absicht zusehen und keineswegs etwa, um fremde Gerichtsverfassungen zu ändern.");
    expect(all).toContain("schien von der Ahnung irgendeines grossen Umschwungs getroffen zu sein.");
    expect(all).not.toContain("ß");
    // The print's "ss" for ß and its spelling of the commandant's office.
    for (const kept of ["gewissermassen", "nicht sehr gross.", "ausser dem Offizier", "Beratungen in der Kommandatur statt"]) expect(all, kept).toContain(kept);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]\uE000-\uF8FF\u0000-\u001F\u2060『』‹›]|^\s|\s$|  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but one, with its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut).toHaveLength(CUT);
    expect(cut[0]).toMatch(/es genügt,“$/);
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(0.005);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect((text.match(/‚/g) ?? []).length, text).toBe((text.match(/‘/g) ?? []).length);
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the story, in order, but where an erratum changes one", async () => {
    const { stripGutenbergBoilerplate } = await load<Gutenberg>("../../../scripts/lib/gutenberg.mjs");
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const text = stripGutenbergBoilerplate(readFileSync(FILE, "utf8"));
    const source = letters(text.slice(text.indexOf("»Es ist ein eigentümlicher Apparat,«"), text.indexOf("Dieses Buch wurde als viertes")));
    const read = ERRATA.reduce((out, [from, to]) => {
      const [a, b] = [letters(from), letters(to)];
      if (a === b) return out;
      expect(out.split(a).length - 1, from).toBe(1);
      return out.replace(a, b);
    }, source);
    expect(letters(texts.join(""))).toBe(read);
  });
});
