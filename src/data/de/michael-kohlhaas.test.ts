// Michael Kohlhaas, Heinrich von Kleist (scripts/works/de/michael-kohlhaas.mjs): checks the built book file directly
// (public/books/michael-kohlhaas.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=michael-kohlhaas --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "michael-kohlhaas";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string][];
  TEXTGRID: { uri: string; sha256: string };
};

/** The keyed text as the build caches it (the check against the source is skipped without it). */
const TEI = new URL("../../../.cache/textgrid/r0th.0.xml", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 621;
/** The five stages of the story. */
const LABELS = ["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/** The story's letters as the TEI has them, read without the module's reader: the body without its headings. */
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

describe("Michael Kohlhaas (michael-kohlhaas)", () => {
  it("is one book, the story", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Michael Kohlhaas"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Michael Kohlhaas",
      englishTitle: "Michael Kohlhaas",
      language: "de",
      author: "Heinrich von Kleist",
      category: "novels",
      // The Erzählungen of 1810; the Phöbus printed the story's first part in 1808.
      yearLabel: "1810",
      credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:r0th.0" },
    });
    expect(work.description).toMatch(/^Der Rosshändler Michael Kohlhaas/);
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

  it("opens on the Havel, closes with Kohlhaas's descendants in Mecklenburg, without the headings", () => {
    expect(texts[0].startsWith("An den Ufern der Havel lebte, um die Mitte des sechzehnten Jahrhunderts, ein Roßhändler, namens Michael Kohlhaas")).toBe(true);
    expect(texts.at(-1)!.endsWith("Vom Kohlhaas aber haben noch im vergangenen Jahrhundert, im Mecklenburgischen, einige frohe und rüstige Nachkommen gelebt.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(all).not.toContain("Aus einer alten Chronik");
    expect(all).not.toContain("Entstanden");
  });

  it("sets the print's marks: „…“ and ‚…‘, the long dash and the curved apostrophe", () => {
    expect(all).not.toMatch(/['"–»«›‹]|(?<!\p{L})-|-(?=[.;:!?“])/u);
    expect(all).toContain("Kohlhaas erwiderte: „ja, gestrenger Herr, diese Kapsel!“ — und damit streifte er sie vom Nacken ab");
    expect(all).toContain("spricht sie: ‚mitnichten, Hoheit!‘ und wendet sich");
    expect(all).toContain("Was gibt’s hier Neues? fragte er");
  });

  it("keeps the placard's dateline and signature with it, and cuts no sentence at a withheld name or after etc.", () => {
    expect(passageWith("die über die Missetat und die Gottlosigkeit verhängt ist.").endsWith("verhängt ist.“ „Wittenberg, usw. Martin Luther.“")).toBe(true);
    expect(passageWith("Wir etc. etc. Kurfürst von Sachsen")).toContain("„Wir etc. etc. Kurfürst von Sachsen, erteilen,");
    expect(passageWith("wenn der H... A... die Pferde nicht wiedernehmen will")).toBeTruthy();
    for (const text of texts) expect(text, text).not.toMatch(/(?:etc\.|usw\.|d\. h\.|H\.\.\.)$/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]\uE000-\uF8FF\u0000-\u001F\u2060『』]|^\s|\s$|  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, or a clause of one, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it("makes the errata, where the keyed text departs from the 1810 print", () => {
    for (const read of [
      "Der Schloßvogt erwiderte: weil der Schlingel trotzig",
      "keine großen Umstände machen würde",
      "„Kohlhaasisches Mandat“",
      "durch diesen Verlust erbittert",
      "die über den Roßhändler schwebte",
      "zur bloßen Aufrechthaltung und Sicherheit",
      "das Vorgeben desselben zur Aufrechthaltung der an ihm",
      "den Reukauf, d. h. die Leistung",
      "mit heißen Küssen seine Brust. „Nun also!“",
      "schon in Flammen; so warf Kohlhaas",
      "man ihm antwortete: ja: so ließ er",
      "in seiner zerrissenen Brust herum: — denn",
      "stand: ob er Kohlhaas, der Roßhändler",
      "anschaffen müsse, um ihm einen solchen",
      "Kuchen und Brot an; und schon",
      "Knechts Herse, den Kohlhaas, mit Erlaubnis",
      "deinerseits Genugtuung zu geben",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const keyed of ["er widerte", "ma chen", "Man dat", "Verlast", "über dem Roßhändler", "Aufrechterhaltung", "Licht hin setzen", "deiner seits", "d.h."]) {
      expect(all, keyed).not.toContain(keyed);
    }
  });

  it.skipIf(!existsSync(TEI))("keeps every letter of the story, in order, but where an erratum changes one", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    // The errata that change letters, each made once in the source's letters as the module makes it in the text.
    const source = ERRATA.reduce((out, [from, to]) => {
      const [a, b] = [letters(from), letters(to)];
      if (a === b) return out;
      expect(out.split(a).length - 1, from).toBe(1);
      return out.replace(a, b);
    }, keyedLetters(readFileSync(TEI, "utf8")));
    expect(letters(texts.join(""))).toBe(source);
  });
});
