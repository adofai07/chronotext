// Lebens-Ansichten des Katers Murr, E. T. A. Hoffmann (scripts/works/de/lebens-ansichten-des-katers-murr.mjs): checks
// the built book file directly (public/books/lebens-ansichten-des-katers-murr.json), so it runs before the work is in
// the catalog. Rebuild with
//   node scripts/build-books.mjs --only=lebens-ansichten-des-katers-murr --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out), never across a seam between Murr's memoirs and Kreisler's leaves; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "lebens-ansichten-des-katers-murr";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Section = { heading: string; titles: string[]; book: number; closing: string[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string][];
  SECTIONS: Section[];
  ABBREVIATIONS: Set<string>;
};

/** The keyed text as the build caches it (the check against the source is skipped without it). */
const TEI = new URL("../../../.cache/textgrid/q5t3.0.xml", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2974;
const LABELS: [number, string][] = [
  [0, "Vorwort des Herausgebers"],
  [0, "Vorrede des Autors"],
  [0, "Vorwort, Unterdrücktes des Autors"],
  [0, "Erster Abschnitt, Gefühle des Daseins. Die Monate der Jugend"],
  [0, "Zweiter Abschnitt, Lebenserfahrungen des Jünglings. Auch ich war in Arkadien"],
  [1, "Dritter Abschnitt, Die Lehrmonate. Launisches Spiel des Zufalls"],
  [1, "Vierter Abschnitt, Ersprießliche Folgen höherer Kultur. Die reiferen Monate des Mannes"],
  [1, "Nachschrift des Herausgebers"],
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
 * The novel's letters as the TEI has them, read without the module's reader: the body without its headings, the
 * descriptions Directmedia sets over each part, the footnotes and their calls.
 */
function keyedLetters(tei: string) {
  const body = tei.slice(tei.indexOf("<body"), tei.indexOf("</body>"));
  return letters(
    body
      .replace(/<head\b[\s\S]*?<\/head>/g, "")
      .replace(/<desc\b[\s\S]*?<\/desc>/g, "")
      .replace(/<note\b[\s\S]*?<\/note>/g, "")
      .replace(/<ref type="noteAnchor"[\s\S]*?<\/ref>/g, "")
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .normalize("NFC"),
  );
}

describe("Lebens-Ansichten des Katers Murr (lebens-ansichten-des-katers-murr)", () => {
  it("is two books, the two volumes", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Erster Band", "Zweiter Band"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Lebens-Ansichten des Katers Murr",
      englishTitle: "The Life and Opinions of the Tomcat Murr",
      language: "de",
      author: "E. T. A. Hoffmann",
      category: "novels",
      // The two volumes came out in December 1819 and December 1821, dated 1820 and 1822.
      yearLabel: "1819–1821",
      credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:q5t3.0" },
    });
    expect(work.description).toMatch(/^Der gelehrte Kater Murr schreibt seine selbstgefällige Lebensgeschichte/);
    expect(work.caution).toBeUndefined();
  });

  it("has the prefaces, the four Abschnitte and the Nachschrift in order, by heading and the titles under it", () => {
    expect(book.sections).toEqual(LABELS);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(all).not.toContain("Gefühle des Daseins");
    expect(all).not.toContain("Unterdrücktes des Autors");
  });

  it("opens with the editor's preface and closes with his postscript, without the footnotes", () => {
    expect(texts[0].startsWith("Keinem Buche ist ein Vorwort nötiger, als gegenwärtigem,")).toBe(true);
    expect(texts.at(-1)!.endsWith("was von jenen Bemerkungen und Reflexionen des Katers der weitern Mitteilung wert erscheint.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(all).not.toContain("Fußnoten");
    expect(all).not.toContain("Taschenbuch zum geselligen");
  });

  it("keeps the prefaces' datelines and signatures on lines of their own, joined to the paragraph before", () => {
    expect(passageWith("E. T. A. Hoffmann")).toMatch(/frappant getroffen\.\nBerlin, im November 1819\nE\. T\. A\. Hoffmann$/);
    expect(passageWith("Murr (Étudiant en belles lettres)")).toMatch(/\nBerlin, im Mai \(18 — \)\nMurr \(Étudiant en belles lettres\)$/);
    expect(passageWith("(Homme de lettres très renommé)")).toMatch(/\nBerlin, im Mai \(18-\)\nMurr\n\(Homme de lettres très renommé\)(?:$|\nN\. S\.)/);
    expect(passageWith("\nd.H.")).toMatch(/\nd\.H\.$/);
  });

  it("parts the leaves of Kreisler's biography from Murr's memoirs where the print marks the seam", () => {
    // A seam inside a speech that the print closes after it opens its passage with the mark grouping adds.
    const seams = texts.filter((text) => /^»?\((?:Mak\. Bl\.|M\. f\. f\.)\)/.test(text));
    expect(seams).toHaveLength(30);
    expect(all).toContain("(Mak. Bl.) »— — ebenso gut");
    // The print breaks off in mid-sentence before a seam: the passage before ends on its dash.
    expect(texts[texts.indexOf(seams[0]) - 1].endsWith("Doch ich muß rücksichte meiner —")).toBe(true);
  });

  it("sets the funeral speech's title and dedication, the cats' songs and Murr's poems as verse", () => {
    expect(all).toContain("Trauerrede\nam Grabe des zu früh verblichenen Katers Muzius,\nder Phil. und Gesch. Befliss.,");
    expect(all).toContain("der Poes. und Bereds. Befliss.\n»Teure in Betrübnis versammelte Brüder!\nWackre hochherzige Bursche!");
    expect(all).not.toContain("TRAUERREDE");
    expect(all).toContain("»Gar zu spitzig klafft der Spitz,\nGar zu grob der Pudel.");
  });

  it("keeps the edition's marks, the curved apostrophe and the long dash", () => {
    expect(all).not.toMatch(/['"–„“”‚‘]|\.\.\./);
    expect(all).toContain("in Kochs ›musikalischem Lexikon‹ nach");
    for (const text of texts) expect((text.match(/›/g) ?? []).length, text).toBe((text.match(/‹/g) ?? []).length);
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

  it("ends every passage on a sentence, a seam's dash or a signature, with its quotation marks paired", async () => {
    const { ABBREVIATIONS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    // The two signatures without a stop, a stanza that runs on into the next, and three sentences longer than a card cut
    // at a comma.
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).length).toBeLessThanOrEqual(6);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      const last = /(\p{L}+)\.[«‹]*$/u.exec(text)?.[1]?.toLowerCase();
      if (last) expect([...ABBREVIATIONS], text).not.toContain(last);
    }
  });

  it("makes the errata, where the keyed text departs from the first edition", () => {
    for (const read of [
      "Der Meister trat herein, sah, was geschehen,",
      "sprang hinauf auf den Tisch",
      "und erschrak beinahe über den mächtigen vollen Klang",
      "daß Sie sich mit ihm aussöhnen werden.«",
      "geheimnisvoll säuselnder Atem!",
      "eine Melodie nach der andern",
      "gerade den anmutigsten Fleck der ganzen Gegend",
      "auf die anmutigste Weise.",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const keyed of ["unmutigst", "er schrak", "wer den", "Melo die", "säuseln der"]) expect(all, keyed).not.toContain(keyed);
  });

  it.skipIf(!existsSync(TEI))("keeps every letter of the novel, in order, but where an erratum changes one", async () => {
    const { ERRATA, SECTIONS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    let source = keyedLetters(readFileSync(TEI, "utf8")).replace("TRAUERREDE", "Trauerrede");
    // The titles under the headings, which the labels take.
    // (Each the first time it occurs: "Auch ich war in Arkadien" is quoted again in the text.)
    for (const title of SECTIONS.flatMap((section) => section.titles)) {
      expect(source.split(letters(title)).length - 1, title).toBeGreaterThanOrEqual(1);
      source = source.replace(letters(title), "");
    }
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
