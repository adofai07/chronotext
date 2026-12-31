// Lichtenstein, Wilhelm Hauff (scripts/works/de/lichtenstein.mjs): checks the built book file directly
// (public/books/lichtenstein.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=lichtenstein --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "lichtenstein";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string][];
  PARTS: { title: string; chapters: string[] }[];
  TEXTGRID: { uri: string; sha256: string };
};

/** The keyed text as the build caches it (the check against the source is skipped without it). */
const TEI = new URL("../../../.cache/textgrid/pkft.0.xml", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2727;
/** The chapters' labels: the part and the chapter, as the edition heads them. */
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV"];
const LABELS = [
  "Erster Teil, Einleitung",
  ...ROMAN.map((n) => `Erster Teil, ${n}`),
  ...ROMAN.slice(0, 11).map((n) => `Zweiter Teil, ${n}`),
  ...ROMAN.slice(0, 11).map((n) => `Dritter Teil, ${n}`),
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * The novel's letters as the TEI has them, read without the module's reader: the body without Directmedia's
 * descriptions, the headings, the note calls and Hauff's notes.
 */
function keyedLetters(tei: string) {
  const body = tei.slice(tei.indexOf("<body"), tei.indexOf("</body>"));
  return letters(
    body
      .replace(/<desc>[\s\S]*?<\/desc>/g, "")
      .replace(/<head\b[\s\S]*?<\/head>/g, "")
      .replace(/<ref type="noteAnchor"[\s\S]*?<\/ref>/g, "")
      .replace(/<note\b[\s\S]*?<\/note>/g, "")
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .normalize("NFC"),
  );
}

describe("Lichtenstein (lichtenstein)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Lichtenstein"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Lichtenstein",
      englishTitle: "Lichtenstein",
      language: "de",
      author: "Wilhelm Hauff",
      category: "novels",
      // Stuttgart: Franckh, 1826, the three parts in one year.
      yearLabel: "1826",
      credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:pkft.0" },
    });
    expect(work.description).toMatch(/^Im Frühjahr 1519 verlässt der junge Georg von Sturmfeder/);
    expect(work.caution).toBeUndefined();
  });

  it("has the three parts' chapters, in order", async () => {
    const { PARTS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(PARTS.flatMap((part) => part.chapters.map((chapter) => `${part.title}, ${chapter}`))).toEqual(LABELS);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens with the motto of the Einleitung and closes on the spirits of Lichtenstein", () => {
    expect(texts[0]).toBe(
      [
        "Von der Parteien Gunst und Haß verwirrt",
        "Schwankt sein Charakterbild in der Geschichte;",
        "Doch euren Augen soll ihn jetzt die Kunst",
        "Auch euren Herzen menschlich näher bringen: –",
        "Sie sieht den Menschen in des Lebens Drang",
        "Und wälzt die größre Hälfte seiner Schuld",
        "Den unglückseligen Gestirnen zu.",
        "Schiller",
      ].join("\n"),
    );
    expect(texts[1].startsWith("Die Sage, womit sich die folgenden Blätter beschäftigen, gehört jenem Teil des südlichen Teutschlands an")).toBe(true);
    expect(texts.at(-1)!.endsWith("die uns ihre romantischen Sagen zuflüsterten, wir glauben es waren – die »Geister von Lichtenstein.«")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps each chapter's motto, its lines and its author's name, at the head of the chapter", () => {
    const first = (label: string) => texts[book.passages.findIndex(([section]) => book.sections[section][1] === label)];
    expect(first("Erster Teil, I").startsWith("Was soll doch dies Trommeten sein?\nWas deutet dies Geschrei?\nWill treten an das Fensterlein,\nIch ahne, was es sei.\nL. Uhland\nNach den ersten trüben Tagen des März 1519")).toBe(true);
    // The motto the keying runs into one line, set in the print's three (part 2, p. 94).
    expect(first("Zweiter Teil, V").startsWith("Durch diese hohle Gasse muß er kommen,\nEs führt kein andrer Weg nach Küßnacht.\nHier vollend ich’s – die Gelegenheit ist günstig.\nSchiller\n")).toBe(true);
    for (const label of LABELS) expect(first(label), label).toMatch(/\n/);
  });

  it("sets the edition's marks, the apostrophe curved and the ellipsis, and leaves out the notes and Directmedia's lines", () => {
    expect(all).not.toMatch(/['"„“‚‘]|\.\.\./);
    expect(all).toContain("»Wie ist denn seine…, ich meine Ihr sagtet, er habe eine Tochter, der Lichtenstein?«");
    expect(all).toContain("U. H. Z. W. U. T. »Uhzwut? was bedeutet dieser Name?« fragte er.");
    // Hauff's forms, which the edition keeps, and readings of the print of 1826 the later editions change.
    for (const kept of ["Teutschlands", "eilfmal", "Dinte", "die man mit Lunden losbrannte", "auf den Fildern zeigten tiefe Spuren", "die Angeln seiner Türe garrten"]) {
      expect(all, kept).toContain(kept);
    }
    expect(all).not.toMatch(/Erstdruck|Entstanden|Fußnote/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060『』]|^\s|\s$|  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends nearly every passage on a sentence, with its quotation marks paired", () => {
    // A sentence longer than a card is cut at its clauses: 11 of the passages as cut end inside one (0.4%), under the
    // corpus's 0.5%.
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).length).toBeLessThanOrEqual(11);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect((text.match(/›/g) ?? []).length, text).toBe((text.match(/‹/g) ?? []).length);
    }
  });

  it("makes the errata, where the keyed text departs from the print of 1826", () => {
    for (const read of [
      "Daher wählte sein Oheim für ihn diese Laufbahn.",
      "»Überhaupt wäre es gut",
      "Überrascht blieb Georg",
      "wie reime ich das zusammen?",
      "wer ist dieser in der hellblauen",
      "Georg schöpfte wieder freier Atem.",
      "glaubte fest, man werde es in der Kriegskunst",
      "seine schöne Frau nur für sich allein haben zu wollen",
      "um eilf Uhr kommt der Mann vor das Schloß",
      "das kleine Heer unter die Waffen riefen",
    ]) {
      expect(all, read).toContain(read);
    }
    expect(passageWith("aus einem Traum erwacht")).toContain("wie aus einem Traum erwacht, sich ansahen");
    for (const keyed of ["Laufhahn", "Oberhaupt wäre", "räume ich", "die ser", "Men schen", "freien Atem", "schöne junge Frau", "Waden riefen", "Rechenschafe", "fünzig"]) {
      expect(all, keyed).not.toContain(keyed);
    }
  });

  it.skipIf(!existsSync(TEI))("keeps every letter of the novel, in order, but where an erratum changes one", async () => {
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
