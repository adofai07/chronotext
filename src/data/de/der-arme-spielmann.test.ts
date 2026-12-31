// Der arme Spielmann, Franz Grillparzer (scripts/works/de/der-arme-spielmann.mjs): checks the built book file directly
// (public/books/der-arme-spielmann.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=der-arme-spielmann --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "der-arme-spielmann";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string, number?][];
};

/** The keyed text as the build caches it (the check against the source is skipped without it). */
const TEI = new URL("../../../.cache/textgrid/nq0f.0.xml", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 361;
/** The five stages of the story. */
const LABELS = ["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"];
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/** The story's letters as the TEI has them, read without the module's reader: the body without its three headings. */
function keyedLetters(tei: string) {
  const body = tei.slice(tei.indexOf("<body"), tei.indexOf("</body>"));
  return letters(
    body
      .replace(/<head\b[\s\S]*?<\/head>/g, "")
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .normalize("NFC"),
  );
}

describe("Der arme Spielmann (der-arme-spielmann)", () => {
  it("is one book, the story", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Der arme Spielmann"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Der arme Spielmann",
      englishTitle: "The Poor Musician (The Poor Fiddler)",
      language: "de",
      author: "Franz Grillparzer",
      category: "novels",
      // The Iris for 1848, out in Pest in 1847.
      yearLabel: "1847",
      credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:nq0f.0" },
    });
    expect(work.description).toMatch(/^Ein Erzähler trifft beim Wiener Volksfest in der Brigittenau/);
    expect(work.caution).toBeUndefined();
  });

  it("has the five stages of the story, in order, each a fifth of its passages as cut", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // Each stage is a fifth of the passages as cut, in order; the reviews join passages only within a stage, so after them
    // the stages hold unequal shares, every one of them some.
    for (let stage = 0; stage < 5; stage++) expect(order).toContain(stage);
  });

  it("opens at the Brigittenau fair and closes on the butcher's wife in tears, without the headings", () => {
    expect(texts[0].startsWith("In Wien ist der Sonntag nach dem Vollmonde im Monat Juli jedes Jahres samt dem darauf folgenden Tage")).toBe(true);
    expect(texts.at(-1)!.endsWith("Sie hatte sich umgewendet, und die Tränen liefen ihr stromweise über die Backen.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Franz Grillparzer", "Erstdruck", "Entstanden"]) expect(all, left).not.toContain(left);
  });

  it("sets the long dash and keeps the edition's guillemets and spelling", () => {
    expect(all).not.toMatch(/['"–„“]/);
    for (const kept of ["Endlich — und er zog meine ganze Aufmerksamkeit auf sich — ein alter", "»Einen Walzer spiel!« riefen sie", "Tuckmauser", "Grieslerladen", "zuschanden", "imstande", "meinem Studium", "Klavizimbel"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]\uE000-\uF8FF\u0000-\u001F\u2015\u2042『』]|^\s|\s$|  /);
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

  it("makes the errata, where the keyed text has slips", () => {
    for (const read of [
      "die Schmerzen seiner Verwundung dem allgemeinen Mitleid",
      "seiner verbildeten Brust herabspielte",
      "in einem fadenscheinigen, aber nicht unreinlichen Moltonüberrock",
      "Was der Musik, mit Ausnahme jenes Liedes",
      "fuhr ich fort",
      "Gott hatte mir zwei linke Hände erschaffen",
      "den Rücken mir zugekehrt",
      "klagten über Ohrenfolter",
      "Hohe Ehre, fuhr er fort. Der Herr Hofrat",
      "nach der Kunst? Ich erklärte ihm",
      "Ich sagte, daß ich die Geige spiele",
      "es waren auswendig zu sagende Verse des Horaz",
      "zu Gast geladen war — die Mutter lebte seit lange nicht mehr — fand man",
      "wo wollen Sie hin? fragte sie.",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const keyed of ["Verwundrug", "her abspielte", "faden scheinigen", "tritt Ausnahme", "Zim mer", "Schub lade", "fahr ich", "Ohrfolter", "fort Der", "zusagende"]) expect(all, keyed).not.toContain(keyed);
  });

  it.skipIf(!existsSync(TEI))("keeps every letter of the story, in order, but where an erratum changes one", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const source = ERRATA.reduce((out, [from, to]) => {
      const [a, b] = [letters(from), letters(to)];
      if (a === b) return out;
      expect(out.split(a).length - 1, from).toBe(1);
      return out.replace(a, b);
    }, keyedLetters(readFileSync(TEI, "utf8")));
    expect(letters(texts.join(""))).toBe(source);
  });
});
