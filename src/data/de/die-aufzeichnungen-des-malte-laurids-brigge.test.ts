// Die Aufzeichnungen des Malte Laurids Brigge, Rainer Maria Rilke (scripts/works/de/die-aufzeichnungen-des-malte-
// laurids-brigge.mjs): checks the built book file directly (public/books/die-aufzeichnungen-des-malte-laurids-brigge.json),
// so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=die-aufzeichnungen-des-malte-laurids-brigge --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "die-aufzeichnungen-des-malte-laurids-brigge";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string, number?][];
  NOTES: string[];
};

/** The keyed text as the build caches it (the check against the source is skipped without it). */
const TEI = new URL("../../../.cache/textgrid/tbvd.0.xml", import.meta.url);
/** Passages as cut, before any review, in each Bändchen. */
const AS_CUT = [761, 732];
/** The five stages of each Bändchen. */
const STAGES = ["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"];
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The passages of Bändchen `b`. */
const inBook = (b: number) => book.passages.filter(([section]) => book.sections[section][0] === b).map(([, , text]) => text);

/**
 * The novel's letters as the TEI has them, read without the module's reader: the body without its headings, the
 * anchors of Rilke's footnotes (their figures) and the footnotes, and without the last line ("Ende der Aufzeichnungen").
 */
function keyedLetters(tei: string) {
  const body = tei.slice(tei.indexOf("<body"), tei.indexOf('<div type="footnotes">'));
  return letters(
    body
      .replace(/<head\b[\s\S]*?<\/head>/g, "")
      .replace(/<ref type="noteAnchor"[\s\S]*?<\/ref>/g, "")
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .normalize("NFC"),
  ).replace(/EndederAufzeichnungen$/, "");
}

describe("Die Aufzeichnungen des Malte Laurids Brigge (die-aufzeichnungen-des-malte-laurids-brigge)", () => {
  it("is two books, the Bändchen of 1910", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Erstes Bändchen", "Zweites Bändchen"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    for (const b of [0, 1]) {
      expect(inBook(b).length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT[b] * 0.4));
      expect(inBook(b).length).toBeLessThanOrEqual(AS_CUT[b]);
    }
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Die Aufzeichnungen des Malte Laurids Brigge",
      englishTitle: "The Notebooks of Malte Laurids Brigge",
      language: "de",
      author: "Rainer Maria Rilke",
      category: "novels",
      yearLabel: "1910",
      credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:tbvd.0" },
    });
    expect(work.description).toMatch(/^Der junge dänische Dichter Malte Laurids Brigge/);
    expect(work.caution).toBeUndefined();
  });

  it("has the five stages of each Bändchen, in order, each a fifth of its passages as cut", () => {
    expect(book.sections).toEqual([0, 1].flatMap((b) => STAGES.map((label) => [b, label])));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // Each stage is a fifth of its Bändchen's passages as cut, in order; the reviews join passages only within a stage,
    // so after them the stages hold unequal shares, every one of them some.
    for (let section = 0; section < 10; section++) expect(order).toContain(section);
  });

  it("opens on the rue Toullier and closes on the prodigal son, without the headings, the last line or the footnotes", () => {
    expect(texts[0].startsWith("11. September, rue Toullier.\nSo, also hierher kommen die Leute, um zu leben")).toBe(true);
    expect(inBook(0).at(-1)!.endsWith("Abelone, ich bilde mir ein, du bist da. Begreifst du, Abelone? Ich denke, du mußt begreifen.")).toBe(true);
    expect(inBook(1)[0].startsWith("Nun sind auch die Teppiche der Dame à la Licorne nicht mehr")).toBe(true);
    expect(texts.at(-1)!.endsWith("Er war jetzt furchtbar schwer zu lieben, und er fühlte, daß nur Einer dazu imstande sei. Der aber wollte noch nicht.")).toBe(true);
    for (const left of ["Rainer Maria Rilke", "Ende der Aufzeichnungen", "Im Manuskript an den Rand geschrieben", "Ein Briefentwurf"]) expect(all, left).not.toContain(left);
  });

  it("sets the 1910 print's typography: the long dash, the curved apostrophe, guillemets", () => {
    expect(all).not.toMatch(/['"–„“‚‘]/);
    for (const kept of ["Man wird sie entbinden — man kann das.", "Maison d’Accouchement", "›Ich mag nicht mehr;‹ sie", "Herzaß", "Bufett"]) expect(all, kept).toContain(kept);
  });

  it("sets the datelines on a line of their own and the two songs as verse", () => {
    expect(all).toContain("Und noch in dieser Nacht reisten wir.");
    expect(texts.some((text) => text.startsWith("Bibliothèque Nationale.\nIch sitze und lese einen Dichter."))).toBe(true);
    expect(all).toContain("Sie sang:\n»Du, der ichs nicht sage, daß ich bei Nacht\nweinend liege,\nderen Wesen mich müde macht\nwie eine Wiege.");
    expect(all).toContain("in uns ertrügen?«\n(kurze Pause und zögernd):\n»Sieh dir die Liebenden an,\nwenn erst das Bekennen begann,\nwie bald sie lügen.«");
    expect(all).toContain("»Du machst mich allein. Dich einzig kann ich vertauschen.\nEine Weile bist dus, dann wieder ist es das Rauschen,\noder es ist ein Duft ohne Rest.");
    expect(all).toContain("weil ich niemals dich anhielt, halt ich dich fest.«");
  });

  it("opens each note of the 1910 print after a hard break", async () => {
    const { NOTES } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const breaks = book.passages.filter(([, , text], i) => i > 0 && NOTES.some((words) => text.startsWith(words))).length;
    // Each note's first passage starts with its opening words (the reviews never merge across a hard break).
    expect(breaks).toBe(NOTES.length);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2015\u2042『』]|^\s|\s$|  | \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).length / texts.length).toBeLessThanOrEqual(0.005);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it("reads as the 1910 print where the keyed text has slips or reads otherwise", () => {
    for (const read of [
      "auch mir winkende und nickende",
      "den nun freigewordenen Raum vorüberging",
      "wie das eigentlich mit mir wäre",
      "Denn schon waren viele Leute um ihn, und ich sah ihn nicht mehr.",
      "Wie ein leeres Papier trieb ich",
      "Der Löwe hat nichts zu tun",
      "daß wir stehenbleiben mußten",
      "ich fiel einfach aus",
      "obwohl es eigentlich nichts gibt nach einem notwendigen Abschied",
      "in der Gallerie auf Urnekloster",
      "Tag und Nacht: ja er wird",
      "»Wir?«, fragte ich, »ist sie denn oben?«",
      "Ich lachte noch während ich mich verkleidete",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const keyed of ["giebt", "Hülfe", "Galerie", "Schooß", "um ich,", "Wie in leeres", "wirste henbleiben", "dar auf", "Den Löwe"]) expect(all, keyed).not.toContain(keyed);
  });

  it.skipIf(!existsSync(TEI))("keeps every letter of the novel, in order, but where an erratum changes one", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const source = ERRATA.reduce((out, [from, to, times = 1]) => {
      const [a, b] = [letters(from), letters(to)];
      if (a === b) return out;
      expect(out.split(a).length - 1, from).toBe(times);
      return out.replaceAll(a, b);
    }, keyedLetters(readFileSync(TEI, "utf8")));
    expect(letters(texts.join(""))).toBe(source);
  });
});
