// Die Chronik der Sperlingsgasse, Wilhelm Raabe (scripts/works/de/die-chronik-der-sperlingsgasse.mjs): checks the
// built book file directly (public/books/die-chronik-der-sperlingsgasse.json), so it runs before the work is in the
// catalog. Rebuild with
//   node scripts/build-books.mjs --only=die-chronik-der-sperlingsgasse --no-catalog
// The boundary and placement reviews may later join neighbouring passages of an entry, with a space between them (or
// the line break a cut took out), never across a scene break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "die-chronik-der-sperlingsgasse";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Scene = { text: string }[];
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  LABELS: string[];
  readChronicle: (source: { text: string; html: string }) => { label: string; scenes: Scene[] }[];
};
type Boilerplate = { stripGutenbergBoilerplate: (raw: string) => string };

/** The Gutenberg files the module pins, as the build caches them (the checks against the source are skipped without them). */
const TEXT = new URL("../../../.cache/gutenberg/46411.txt", import.meta.url);
const HTML = new URL("../../../.cache/web/de/gutenberg/pg46411-images.html", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1248;
/** The blanks, rows of dashes and asterisks that part the scenes inside the entries. */
const SCENE_BREAKS = 15;
/** The preface and the entries, as the print heads them. */
const LABELS = [
  "Pro domo, Vorrede zur dritten Auflage",
  "Am 15. November",
  "Am 20. November",
  "Am 30. November",
  "Am 2. Dezember",
  "Am Nachmittag",
  "Am 3. Dezember",
  "Am 5. Dezember",
  "Am 10. Dezember",
  "Am 24. Dezember",
  "Am 1. Januar",
  "Am 5. Januar",
  "Am 10. Januar",
  "Am 11. Januar",
  "Am 12. Januar",
  "Am 25. Januar",
  "Am 10. Februar",
  "Am 28. Februar",
  "Abends 11 Uhr",
  "Am 7. März",
  "Am 14. März",
  "Am Abend",
  "Am 21. März. Abend",
  "Am 15. April",
  "Am 1. Mai. Abend",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
const count = (text: string, mark: string) => text.split(mark).length - 1;

describe("Die Chronik der Sperlingsgasse (die-chronik-der-sperlingsgasse)", () => {
  it("is one book, the chronicle", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Die Chronik der Sperlingsgasse"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Die Chronik der Sperlingsgasse",
      englishTitle: "The Chronicle of Sparrow Lane",
      language: "de",
      author: "Wilhelm Raabe",
      category: "novels",
      yearLabel: "1856",
    });
    expect(work.description).toBe(
      "Der alte Johannes Wachholder schreibt von November bis Mai in seiner Stube in der Sperlingsgasse einer großen Stadt die Erinnerungen an seine Jugendliebe Marie, an ihre Tochter Elise, die er großgezogen hat, und an die Nachbarn und Freunde der kleinen Gasse auf.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has Raabe's preface and the chronicle's entries, in order", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(module.LABELS).toEqual(LABELS);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on the preface and closes on the chronicle's Amen, without the book's matter", () => {
    expect(texts[0].startsWith("Wenn es gewittert, verkriechen sich die Vögel unter dem Busch. Das wäre fast als ein gutes und warnendes Beispiel auch für dieses kleine Buch zu nehmen; es will sich aber nicht warnen lassen, und vielleicht darf es auch nicht.")).toBe(true);
    expect(passageWith("Stuttgart, im Februar 1864.")).toBe("Stuttgart, im Februar 1864.\nDer Verfasser.");
    expect(texts.at(-1)).toBe("— Amen! Das sei das Ende der Chronik der Sperlingsgasse!");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Grote’sche", "155. Auflage", "Vorrede zur dritten Auflage", "Bosch", "Fechner", "Fischer & Wittig", "Neue Ausgabe", "Transkription", "Pro domo"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("makes the errata, gives the Greek in Greek letters, and keeps the print's spelling", () => {
    expect(passageWith("Liebe und Getreue!")).toContain("„Unter Verantwortlichkeit der Redaktion.“\n„Liebe und Getreue!\nEben hatte ich");
    expect(passageWith("wieder in Marsch")).toContain("Damit setzt sich das Haus Pümpel & Komp. wieder in Marsch.“ Ich lachte herzlich über diese Schilderung.");
    expect(passageWith("Δαιμονίη")).toContain("— ‚Δαιμονίη!‘ murmele ich dumpf");
    expect(passageWith("κατ’ ἐξοχήν")).toContain("„the fatherland“ κατ’ ἐξοχήν.");
    expect(all).not.toContain("Griechisch");
    for (const kept of ["Tür", "Dr. Wimmer", "Wandsbecker Bote", "wanden sich", "Yorick", "Chronik ein so zerfetztes"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("sets verse and the lines the print sets apart on lines of their own", () => {
    expect(passageWith("Es trägt mein Lieb ein schwarzes Kleid,\nDarunter trägt sie groß Herzeleid\nIn ihren jungen Tagen …‘")).toContain("alten Liedes:\n‚Es trägt mein Lieb");
    expect(passageWith("Fräulein Elise Ralff.")).toContain("zu lesen:\nFräulein Elise Ralff.\nAlle 2 St. einen Eßlöffel voll.");
    expect(passageWith("Dr. WIMMER")).toContain("Buchstaben:\nDr. WIMMER\nP. P. C.\nAus dem offenen Fenster");
  });

  it("closes and reopens the stories and letters the print quotes over many paragraphs", () => {
    // Franz's story, opened once and closed paragraphs later, and old Burchhard's inside it.
    expect(passageWith("Höre, Johannes, ich muß Dir eine Geschichte erzählen.")).toMatch(/plötzlich begann: „Höre, Johannes, ich muß Dir eine Geschichte erzählen\. Es wird gut sein, daß Du sie kennst;/);
    expect(passageWith("Der Oheim war zurückgekehrt in sein einsames Waldhaus")).toMatch(/^„Der Oheim war zurückgekehrt/);
    expect(passageWith("Was ist da weiter zu berichten!")).toMatch(/^„Plötzlich fuhr der Erzähler fast barsch auf: „Was ist da weiter zu berichten![^]*““$/);
    // Dr. Wimmer's letter, and Strobel's account of the Wimmers inside an open speech.
    expect(passageWith("Ich lugte durch die Ritze eines Fensterladens")).toMatch(/^„Lange Jahre waren hingegangen, [^]* Ich lugte[^]*vor einem andern Haus\.“$/);
    expect(passageWith("Yankee doodle doodle dandy!")).toMatch(/^„„— Vorwärts! Yankee doodle doodle dandy!“ Damit setzt sich/);
  });

  it("ends no passage on the P. Scr. that opens a postscript", () => {
    expect(texts.filter((text) => text.includes("P. Scr.")).length).toBeGreaterThanOrEqual(6);
    expect(texts.filter((text) => /P\. Scr\.[“]*$/.test(text))).toEqual([]);
    expect(passageWith("P. Scr. Verehrtester")).toContain("P. Scr. Verehrtester, überreichen Sie doch");
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=#<>^"'ſ¬\uFFFC\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060»«『』「」›‹]|--|\.\.\.|^\s|\s$|  | \n|\n |–/u);
      expect(text, text).not.toMatch(/(?<![\p{L}\p{M}])J[^aeiouäöüy\P{L}]/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect(count(text, "‚"), text).toBe(count(text, "‘"));
    }
  });

  it.skipIf(!existsSync(TEXT) || !existsSync(HTML))("keeps every letter of the chronicle, in order, and no passage runs across a scene break", async () => {
    const { stripGutenbergBoilerplate } = await load<Boilerplate>("../../../scripts/lib/gutenberg.mjs");
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const text = stripGutenbergBoilerplate(readFileSync(TEXT, "utf8"));
    const html = readFileSync(HTML, "utf8");
    // The plain-text file itself: from the preface's heading to the transcribers' notes, less the headings, with the
    // Greek it gives in Latin letters in Greek ones.
    const plain = text.replace(/\r\n?/g, "\n").replace("[Griechisch: Daimoniê]", "Δαιμονίη").replace("[Griechisch: kat' exochên]", "κατ’ ἐξοχήν");
    const start = plain.indexOf("^Pro domo^");
    const headings = new Set(["^Pro domo^", "Vorrede zur dritten Auflage", ...LABELS.slice(1).map((label) => `${label}.`)]);
    const body = plain
      .slice(start, plain.indexOf("Anmerkungen zur Transkription", start))
      .split("\n")
      .filter((line) => !headings.has(line.trim()))
      .join("\n");
    expect(letters(all)).toBe(letters(body));
    // Each break falls between two passages of its entry.
    const sections = module.readChronicle({ text, html });
    let breaks = 0;
    sections.forEach((section, s) => {
      const ends = new Set<number>();
      let at = 0;
      for (const [index, , passage] of book.passages) if (index === s) ends.add((at += letters(passage).length));
      let offset = 0;
      for (const scene of section.scenes.slice(0, -1)) {
        offset += letters(scene.map((block) => block.text).join("")).length;
        expect(ends.has(offset), `${section.label}: a passage runs across a scene break`).toBe(true);
        breaks++;
      }
    });
    expect(breaks).toBe(SCENE_BREAKS);
  });
});
