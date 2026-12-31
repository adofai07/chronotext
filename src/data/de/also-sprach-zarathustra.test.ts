// Also sprach Zarathustra, Friedrich Nietzsche (scripts/works/de/also-sprach-zarathustra.mjs): checks the built book
// file directly (public/books/also-sprach-zarathustra.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=also-sprach-zarathustra --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a speech, with a space between them (or
// the line break a cut took out), never across a break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "also-sprach-zarathustra";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Part = { title: string; dirName: string; fixes?: [string, string][] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; PARTS: Part[]; LINE_QUOTES: Record<string, number> };

/** The DTA's ZIP the module reads, as the build caches it (the check against the source is skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_wissenschaft_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2764;
const BOOKS = ["Erster Theil", "Zweiter Theil", "Dritter Theil", "Vierter und letzter Theil"];
/** The sections of each part: the first part's 34 (its preface's ten pieces among them), the others' with their mottos. */
const SECTIONS = [34, 23, 61, 59];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The labels of `book`'s sections. */
const labelsOf = (b: number) => book.sections.filter(([n]) => n === b).map(([, label]) => label);

describe("Also sprach Zarathustra (also-sprach-zarathustra)", () => {
  it("is four books, the four parts", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(BOOKS);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Also sprach Zarathustra",
      englishTitle: "Thus Spoke Zarathustra",
      language: "de",
      author: "Friedrich Nietzsche",
      category: "plays-epics",
      yearLabel: "1883–1885",
    });
    expect(work.description).toBe(
      "Zarathustra steigt nach zehn Jahren der Einsamkeit von seinem Berg herab, lehrt den Übermenschen, den Willen zur Macht und die ewige Wiederkunft, zieht sich in seine Höhle zurück und empfängt dort zuletzt die höheren Menschen.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/nietzsche_zarathustra01_1883" });
    expect(work.caution).toBeUndefined();
  });

  it("labels the speeches by their titles and the numbered pieces by their numbers, in order", () => {
    expect(SECTIONS.map((_, b) => labelsOf(b).length)).toEqual(SECTIONS);
    expect(labelsOf(0).slice(0, 11)).toEqual([...Array.from({ length: 10 }, (_, i) => `Zarathustra’s Vorrede, ${i + 1}`), "Von den drei Verwandlungen"]);
    expect(labelsOf(0).at(-1)).toBe("Von der schenkenden Tugend, 3");
    for (const b of [1, 2, 3]) expect(labelsOf(b)[0]).toBe("Motto");
    expect(labelsOf(2)).toContain("Von alten und neuen Tafeln, 30");
    expect(labelsOf(2).filter((label) => label.startsWith("Von alten und neuen Tafeln, "))).toEqual(Array.from({ length: 30 }, (_, i) => `Von alten und neuen Tafeln, ${i + 1}`));
    expect(labelsOf(3).at(-1)).toBe("Das Zeichen");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on Zarathustra leaving his home and closes on him leaving his cave, without the volumes' matter", () => {
    expect(texts[0].startsWith("Als Zarathustra dreissig Jahr alt war, verliess er seine Heimat und den See seiner Heimat und gieng in das Gebirge. Hier genoss er seines Geistes und seiner Einsamkeit und wurde dessen zehn Jahre nicht müde.")).toBe(true);
    expect(texts.at(-1)).toBe("„Diess ist mein Morgen, mein Tag hebt an: herauf nun, herauf, du grosser Mittag!“ — — Also sprach Zarathustra und verliess seine Höhle, glühend und stark, wie eine Morgensonne, die aus dunklen Bergen kommt.");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The printers' lines, the contents, the end line of the 1891 volume and the Dionysos-Dithyramben it adds.
    for (const left of ["Druck von", "INHALT", "Ende von Also sprach", "Dithyramben", "Letzter Wille", "Zwischen Raubvögeln", "Von der Armuth des Reichsten"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the mottos under their sources and the songs on their lines, each quotation opened once", () => {
    expect(passageWith("Zarathustra, von der schenkenden Tugend (I. p. 112.)")).toMatch(/lieben“\.\nZarathustra, von der schenkenden Tugend \(I\. p\. 112\.\)$/);
    expect(passageWith("Sprach die Sibylle")).toMatch(/\n„Weh, nun geht’s schief!\nVerfall! Verfall! Nie sank die Welt so tief!\nRom sank zur Hure und zur Huren-Bude,\nRom’s Caesar sank zum Vieh, Gott selbst — ward Jude!“$/);
    expect(all).toContain("Eins!\nOh Mensch! Gieb Acht!\nZwei!\nWas spricht die tiefe Mitternacht?");
    expect(all).toContain("Elf!\n— will tiefe, tiefe Ewigkeit!“\nZwölf!");
    expect(all).not.toMatch(/\n„(?:Aus tiefem|Die Welt ist|Und tiefer|Tief ist|Lust —|Weh spricht|Doch alle|— will|Verfall!|Rom)/);
    expect(passageWith("(Oder: das Ja- und Amen-Lied.)")).toMatch(/^\(Oder: das Ja- und Amen-Lied\.\)\nWenn ich ein Wahrsager bin/);
  });

  it("takes the DTA's corrections and the fixes, and keeps the print's spelling", () => {
    for (const read of ["Nordwind bin ich reifen Feigen", "starke Fittige", "Als Zarathustra diess zu seinem Herzen gesagt"]) expect(all, read).toContain(read);
    expect(passageWith("gegen den Wind zu speien!“")).toMatch(/gegen den Wind zu speien!“ Also sprach Zarathustra\.$/);
    for (const kept of ["dreissig", "Diess", "gieng", "Thiere", "Zarathustra’s", "Übermensch", "Hinterweltler"]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/ſ|Nordwird|sarke Fittige| nnd /);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*'"ſ\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u00A0\u2060『』‹›]|^\s|\s$|  | \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
  });

  it("ends nearly every passage on a sentence, with its quotation marks paired", () => {
    // Sentences longer than a card cut at a comma, and one the print breaks into two paragraphs: 4 of 2,764.
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).length).toBeLessThanOrEqual(5);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the four parts, in order", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { dtaTei } = await load<{ dtaTei: (key: string, dirName: string) => Promise<string> }>("../../../scripts/works/de/_dta.mjs");
    // The TEI files read without the DTA helper: each body without the running heads and signatures, the notes, the
    // contents, the headings (the labels), the Dionysos-Dithyramben and the end line; the DTA's corrections taken.
    let source = "";
    for (const part of module.PARTS) {
      let xml = await dtaTei("kernWissenschaft", part.dirName);
      for (const [from, to] of part.fixes ?? []) xml = xml.replace(from, to);
      let body = xml.slice(xml.indexOf("<body>"), xml.lastIndexOf("</body>"));
      const dithyrambs = body.indexOf("Dionysos -Dithyramben.");
      if (dithyrambs >= 0) body = body.slice(0, body.lastIndexOf("<div", dithyrambs));
      source += body
        .replace(/<div type="contents">[\s\S]*?<\/div>/g, "")
        .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
        .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
        .replace(/<head>[\s\S]*?<\/head>/g, "")
        .replace(/<choice><sic>[\s\S]*?<\/sic><corr>([\s\S]*?)<\/corr><\/choice>/g, "$1")
        .replace(/<p>Ende von <hi rendition="#g">Also sprach Zarathustra<\/hi>\.<\/p>/, "")
        .replace(/¬\s*<lb\/>\s*/g, "")
        .replace(/<lb\/>|<\/?(?:p|div|head|l|lg|item|list|cit|quote|bibl)\b[^>]*>/g, " ")
        .replace(/<[^>]+>/g, "");
    }
    // A long s the DTA keys once, as the module writes it.
    expect(letters(all)).toBe(letters(source.replace(/ſ/g, "s").normalize("NFC")));
  });
});
