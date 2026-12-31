// Bahnwärter Thiel, Gerhart Hauptmann (scripts/works/de/bahnwaerter-thiel.mjs): checks the built book file directly
// (public/books/bahnwaerter-thiel.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=bahnwaerter-thiel --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a part, with a space between them, never
// across the asterisks of the third part; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "bahnwaerter-thiel";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; ERRATA: [string, string, number?][] };
type Gutenberg = { stripGutenbergBoilerplate: (raw: string) => string };

/** The Gutenberg file as the build caches it (the check against the source is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/29376.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 294;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Bahnwärter Thiel (bahnwaerter-thiel)", () => {
  it("is one book, the story", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Bahnwärter Thiel"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Bahnwärter Thiel",
      englishTitle: "Lineman Thiel",
      language: "de",
      author: "Gerhart Hauptmann",
      category: "novels",
      yearLabel: "1892",
    });
    expect(work.description).toMatch(/^Der Bahnwärter Thiel, der in seinem Wärterhäuschen im märkischen Kiefernforst/);
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the three parts in order, labelled by their numbers", () => {
    expect(book.sections).toEqual(["1", "2", "3"].map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    const firsts = [0, 1, 2].map((k) => texts[book.passages.findIndex(([section]) => section === k)]);
    expect(firsts[1].startsWith("An einem Junimorgen gegen sieben Uhr kam Thiel aus dem Dienst.")).toBe(true);
    expect(firsts[2].startsWith("Obgleich Thiel den Weg in seine Waldeinsamkeit")).toBe(true);
  });

  it("opens in the church at Neu-Zittau and closes in the Charité, without the volume's other matter", () => {
    expect(texts[0].startsWith("Allsonntäglich saß der Bahnwärter Thiel in der Kirche zu Neu-Zittau, ausgenommen die Tage, an denen er Dienst hatte oder krank war und zu Bette lag.")).toBe(true);
    expect(texts.at(-1)!.endsWith("Noch bei der Einlieferung hielt er das braune Mützchen in Händen und bewachte es mit eifersüchtiger Sorgfalt und Zärtlichkeit.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The two scenes the asterisks part in the third part each open a passage.
    expect(texts.some((text) => text.startsWith("»Minna,« flüsterte der Wärter wie aus einem Traum erwacht"))).toBe(true);
    expect(texts.some((text) => text.startsWith("Der schlesische Schnellzug war gemeldet und Thiel mußte auf seinen Posten."))).toBe(true);
    // The transcribers' note, the title page, the contents, Der Apostel and the publisher's lists.
    for (const left of ["Transkription", "Fischers Bibliothek", "S. Fischer", "Der Apostel", "Zürich", "Auflage", "Sammlung von Schriften", "Bahnwärter Thiel 7"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the dash and apostrophes, keeps the guillemets, and undoes the transcribers' changes the print of 1892 does not support", () => {
    expect(passageWith("»Ein fruchtbares Wetter,« dachte Thiel")).toContain("»Ein fruchtbares Wetter,« dachte Thiel, als er aus tiefem Nachdenken erwachte und aufschaute.");
    expect(all).toContain("spiegelten die trübe Natur noch trüber wieder.");
    expect(all).toContain("die Straße, wo er Tobiaschen sogleich aufgriff,");
    expect(all).toContain("nach der Irrenabteilung der Charité überführt wurde.");
    for (const transcribed of ["furchtbares Wetter", "trüber wider", "Tobiäschen sogleich"]) expect(all, transcribed).not.toContain(transcribed);
    expect(all).toContain("»Was gibt’s?«");
    expect(all).toContain("Bahn- oder Telegraphenarbeiter");
    expect(all).not.toMatch(/[„“‚‘'"–_]|--/);
    for (const kept of ["Kossätenhofes", "das alte heilge Schweigen", "»Paß auf ...« rief Thiel ihr nach"]) expect(all, kept).toContain(kept);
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

  it("ends every passage on a sentence, with its guillemets paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "de"), text).toBe(true);
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect(text, text).not.toMatch(/usw\.$/);
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the three parts, in order, but where an erratum changes one", async () => {
    const { stripGutenbergBoilerplate } = await load<Gutenberg>("../../../scripts/lib/gutenberg.mjs");
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const text = stripGutenbergBoilerplate(readFileSync(FILE, "utf8"));
    const story = text.slice(text.indexOf("\n1\n"), text.indexOf("\nDer Apostel\n", text.indexOf("\n1\n")));
    const source = letters(
      story
        .split("\n")
        .filter((line) => !/^[123]$/.test(line.trim()))
        .join("\n"),
    );
    expect(source.startsWith("AllsonntäglichsaßderBahnwärterThiel")).toBe(true);
    const read = ERRATA.reduce((out, [from, to]) => {
      const [a, b] = [letters(from), letters(to)];
      if (a === b) return out;
      expect(out.split(a).length - 1, from).toBe(1);
      return out.replace(a, b);
    }, source);
    expect(letters(texts.join(""))).toBe(read);
  });
});
