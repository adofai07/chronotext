// Nußknacker und Mausekönig, E. T. A. Hoffmann (scripts/works/de/nussknacker-und-mausekoenig.mjs): checks the built
// book file directly (public/books/nussknacker-und-mausekoenig.json), so it runs before the work is in the catalog.
// Rebuild with
//   node scripts/build-books.mjs --only=nussknacker-und-mausekoenig --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "nussknacker-und-mausekoenig";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string][];
  LABELS: string[];
  TITLE: string;
  FRAME: string;
  TEXTGRID: { uri: string; sha256: string };
};

/** The keyed text as the build caches it (the check against the source is skipped without it). */
const TEI = new URL("../../../.cache/textgrid/q5rm.0.xml", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 462;
const LABELS = [
  "Der Weihnachtsabend",
  "Die Gaben",
  "Der Schützling",
  "Wunderdinge",
  "Die Schlacht",
  "Die Krankheit",
  "Das Märchen von der harten Nuß",
  "Fortsetzung des Märchens von der harten Nuß",
  "Beschluß des Märchens von der harten Nuß",
  "Onkel und Neffe",
  "Der Sieg",
  "Das Puppenreich",
  "Die Hauptstadt",
  "Beschluß",
];
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * The tale's letters as the TEI has them, read without the module's reader: the body without its headings and the
 * footnotes the keyed text gathers after it (of the Serapions-Brüder's other pieces).
 */
function keyedLetters(tei: string) {
  const body = tei.slice(tei.indexOf("<body"), tei.indexOf("</body>"));
  return letters(
    body
      .replace(/<head\b[\s\S]*?<\/head>/g, "")
      .replace(/<note\b[\s\S]*?<\/note>/g, "")
      .replace(/<ref type="noteAnchor"[\s\S]*?<\/ref>/g, "")
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .normalize("NFC"),
  );
}

describe("Nußknacker und Mausekönig (nussknacker-und-mausekoenig)", () => {
  it("is one book, the tale's fourteen chapters", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Nußknacker und Mausekönig"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Nußknacker und Mausekönig",
      englishTitle: "The Nutcracker and the Mouse King",
      language: "de",
      author: "E. T. A. Hoffmann",
      category: "fairy-tales-kids",
      // First printed in the Kinder-Mährchen of 1816; the text is the Serapions-Brüder's of 1819.
      yearLabel: "1816",
      credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:q5rm.0" },
    });
    expect(work.description).toMatch(/^Am Weihnachtsabend schließt die kleine Marie Stahlbaum/);
    expect(work.caution).toBeUndefined();
  });

  it("has the fourteen chapters in order, labelled by their headings", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on Christmas Eve and closes in the doll kingdom, without the title or the frame's sentence", () => {
    expect(texts[0].startsWith("Am vierundzwanzigsten Dezember durften die Kinder des Medizinalrats Stahlbaum den ganzen Tag über durchaus nicht in die Mittelstube hinein,")).toBe(true);
    expect(texts.at(-1)!.endsWith("kurz, die allerherrlichsten, wunderbarsten Dinge erblicken kann, wenn man nur darnach Augen hat.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(all).not.toContain("Das war das Märchen vom Nußknacker und Mausekönig");
    expect(all).not.toContain("Nußknacker und Mausekönig Der Weihnachtsabend");
  });

  it("keeps the edition's marks, the curved apostrophe and the long dash", () => {
    expect(all).not.toMatch(/['"–„“”‚‘]|\.\.\./);
    expect(all).toContain("»Schlagt den Generalmarsch, getreuer Vasalle Tambour!« schrie Nußknacker sehr laut");
    expect(all).toContain("Prr — puff ging es! — Marie fiel herab aus unermeßlicher Höhe.");
    expect(all).toContain("mit Auf- und Zuschnappen");
    for (const text of texts) expect((text.match(/›/g) ?? []).length, text).toBe((text.match(/‹/g) ?? []).length);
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

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it("makes the errata, where the keyed text departs from the 1819 print", () => {
    for (const read of [
      "Bald arbeitete sich auch der Mausekörper",
      "Seit der Zeit fanden die Wärterinnen nichts geraten, als ihr Nüsse zu bringen.",
      "die Entzauberung der Prinzessin",
      "wie wehe es tut",
      "durch das Mauerloch.",
      "hab’ ich ja doch manches zu besorgen",
      "gar nicht mehr zu denken.",
      "mit den andern herumspazieren",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const keyed of ["Mäusekörper", "Entzaubrung", "Mauseloch", "den ken", "an dern", "konnten die Wärterinnen"]) expect(all, keyed).not.toContain(keyed);
    // The 1963 edition's own readings stay.
    expect(all).toContain("mit gedehntem Ton");
    expect(all).toContain("Christian Elias Droßelmeier");
  });

  it.skipIf(!existsSync(TEI))("keeps every letter of the tale, in order, but where an erratum changes one", async () => {
    const { ERRATA, FRAME } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    let source = keyedLetters(readFileSync(TEI, "utf8"));
    // The frame's sentence after the tale, which the module leaves out.
    expect(source.endsWith(letters(FRAME))).toBe(true);
    source = source.slice(0, -letters(FRAME).length);
    // The errata that change letters, each made once in the source's letters as the module makes it in the text.
    for (const [from, to] of ERRATA) {
      const [a, b] = [letters(from), letters(to)];
      if (a === b) continue;
      expect(source.split(a).length - 1, from).toBe(1);
      source = source.replace(a, b);
    }
    expect(letters(texts.join(""))).toBe(source);
  });
});
