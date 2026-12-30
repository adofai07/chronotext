// Peter Schlemihls wundersame Geschichte, Adelbert von Chamisso (scripts/works/de/peter-schlemihls-wundersame-geschichte.mjs):
// checks the built book file directly (public/books/peter-schlemihls-wundersame-geschichte.json), so it runs before
// the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=peter-schlemihls-wundersame-geschichte --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "peter-schlemihls-wundersame-geschichte";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; LABELS: string[]; LEFT_OUT: string[] };
type Boilerplate = { stripGutenbergBoilerplate: (raw: string) => string };

/** The Gutenberg file the module pins, as the build caches it (the check against the source is skipped without it). */
const TEXT = new URL("../../../.cache/gutenberg/31538.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 476;
/** Chamisso's poem, his letter to Hitzig, and the story's eleven chapters. */
const LABELS = ["An meinen alten Freund Peter Schlemihl", "An Julius Eduard Hitzig von Adelbert von Chamisso", ...Array.from({ length: 11 }, (_, i) => String(i + 1))];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
const count = (text: string, mark: string) => text.split(mark).length - 1;

describe("Peter Schlemihls wundersame Geschichte (peter-schlemihls-wundersame-geschichte)", () => {
  it("is one book, the tale with Chamisso's poem and letter", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Peter Schlemihls wundersame Geschichte"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Peter Schlemihls wundersame Geschichte",
      englishTitle: "Peter Schlemihl's Remarkable Story",
      language: "de",
      author: "Adelbert von Chamisso",
      category: "novels",
      yearLabel: "1814",
    });
    expect(work.description).toBe(
      "Peter Schlemihl verkauft dem geheimnisvollen Mann im grauen Rock seinen Schatten für einen nie leer werdenden Glückssäckel, wird als Schattenloser von den Menschen gemieden und verliert seine Braut Mina, weist aber den Tausch seiner Seele gegen den Schatten zurück und durchwandert mit Siebenmeilenstiefeln als Naturforscher die Welt.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has Chamisso's poem, his letter and the eleven chapters, in order, and leaves out the others' pieces", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(module.LABELS).toEqual(LABELS);
    expect(module.LEFT_OUT).toEqual(["An Ebendenselben von Fouqué", "An Fouqué von Hitzig", "An Adelbert von Chamisso"]);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    for (const left of ["Bewahren, lieber Eduard", "Nennhausen", "Da haben wir denn nun die Folgen", "Cruikshank", "Trifft Frank’ und Deutscher", "Explicit", "Ende.", "Fußnote", "Reclam", "Geiger", "Inhalt"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("opens on the poem of 1834 and closes on Schlemihl's last counsel", () => {
    expect(texts[0]).toBe("Da fällt nun deine Schrift nach vielen Jahren\nMir wieder in die Hand, und — wundersam! —\nDer Zeit gedenk’ ich, wo wir Freunde waren,\nAls erst die Welt uns in die Schule nahm.");
    expect(passageWith("Berlin, August 1834.")).toMatch(/Doch ungestört gesunden Schlafes schlafen\.\nBerlin, August 1834\.$/);
    expect(texts.at(-1)).toBe(
      "Du aber, mein Freund, willst du unter den Menschen leben, so lerne verehren zuvörderst den Schatten, sodann das Geld. Willst du nur dir und deinem bessern Selbst leben, o so brauchst du keinen Rat.",
    );
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps the letter's place, signature and postscript, without the publisher's footnote call, and makes the errata", () => {
    expect(passageWith("Kunersdorf, den 27. September 1813.")).toMatch(
      /^Kunersdorf, den 27\. September 1813\.\nAdelbert von Chamisso\.\nP\. S\. Ich lege dir eine Zeichnung bei[^]*hat er sie mir gerne geschenkt\.$/,
    );
    expect(passageWith("Die eignen Worte des Mannes waren:")).toContain("waren: ›Sagen Sie dem Herrn Peter Schlemihl, er würde mich");
    expect(passageWith("versichern ihn meines Dankes.")).toContain("versichern ihn meines Dankes.‹ Ich frug ihn");
    expect(passageWith("PETER SCHLEMIHL")).toContain("mein Name\nPETER SCHLEMIHL\nganz richtig geschrieben.");
    for (const kept of ["fürchterlichen", "Tür", "Siebenmeilenstiefel", "Bendel", "Mina"]) expect(all, kept).toContain(kept);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=#+<>"'ſ¬\uFFFC\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060„“『』「」‚‘]|--|\[\d|^\s|\s$|  | \n|\n |–/u);
      expect(text, text).not.toMatch(/(?<![\p{L}\p{M}])J[^aeiouäöüy\P{L}]/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(count(text, "›"), text).toBe(count(text, "‹"));
    }
  });

  it.skipIf(!existsSync(TEXT))("keeps every letter of Chamisso's pieces, in order", async () => {
    const { stripGutenbergBoilerplate } = await load<Boilerplate>("../../../scripts/lib/gutenberg.mjs");
    // The plain-text file itself: from the poem's heading to the "Explicit." under the story, less the headings, the
    // two letters that are not Chamisso's and the publisher's footnotes after them, and the call of the one in his
    // letter.
    const plain = stripGutenbergBoilerplate(readFileSync(TEXT, "utf8")).replace(/\r\n?/g, "\n");
    const start = plain.indexOf("An meinen alten Freund Peter Schlemihl.");
    let body = plain.slice(start, plain.indexOf("#Explicit.#", start));
    const others = body.indexOf("An Ebendenselben von Fouqué.");
    body = body.slice(0, others) + body.slice(body.indexOf("\nPeter Schlemihls wundersame Geschichte.\n", others));
    body = body
      .replace("geschenkt.[1]", "geschenkt.")
      .replace(/^(?:An meinen alten Freund Peter Schlemihl\.|An Julius Eduard Hitzig von Adelbert von Chamisso\.|Peter Schlemihls wundersame Geschichte\.|\d+\.)$/gm, "");
    expect(letters(all)).toBe(letters(body));
  });
});
