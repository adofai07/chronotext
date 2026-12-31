// Der Abentheurliche Simplicissimus Teutsch, Grimmelshausen (scripts/works/de/simplicissimus.mjs): checks the built
// book file directly (public/books/simplicissimus.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=simplicissimus --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "simplicissimus";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { kind: string; text: string } | symbol;
type Part = { dirName: string; sha256: string; fixes: [string, string, number?][] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PARTS: Part[];
  ERRATA: [string, string, number?][];
  CUT_LIMIT: number;
  LONGEST: number;
  simplicissimus: (xmls: string[]) => { label: string; paragraphs: Paragraph[] }[];
};

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 3211;
/** The passages as cut that end inside a sentence: the print's longest periods, cut after a virgule (CUT_LIMIT). */
const CUT = 169;
/** The chapters of each book, and the Continuatio's labels (its verses, its 27 chapters and its Beschluß). */
const CHAPTERS: [string, number][] = [
  ["Erstes Buch", 34],
  ["Zweytes Buch", 31],
  ["Drittes Buch", 24],
  ["Viertes Buch", 26],
  ["Fünfftes Buch", 24],
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone, in small letters (the capitals after an initial are set small). */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();

describe("Der Abentheurliche Simplicissimus Teutsch (simplicissimus)", () => {
  it("is one book, the five books and the Continuatio", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Der Abentheurliche Simplicissimus Teutsch"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Der Abentheurliche Simplicissimus Teutsch",
      englishTitle: "Simplicius Simplicissimus",
      language: "de",
      author: "Hans Jakob Christoffel von Grimmelshausen",
      category: "novels",
      yearLabel: "1668–1669",
    });
    expect(work.description).toBe(
      "Simplicius wächst unwissend im Spessart auf, lernt beim Einsiedel lesen und beten und zieht durch den Dreißigjährigen Krieg als Narr, als Jäger von Soest, als Liebhaber in Paris und als Räuber, bis er der Welt entsagt und nach einem Schiffbruch als Einsiedler auf einer Insel im Meer lebt.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/grimmelshausen_simplicissimus_1669" });
    expect(work.caution).toBeUndefined();
  });

  it("has the frontispiece's verses, the chapters of the five books and the Continuatio, in order", () => {
    const labels = book.sections.map(([, label]) => label);
    expect(new Set(labels).size).toBe(labels.length);
    expect(labels[0]).toBe("Titelkupfer");
    for (const [name, count] of CHAPTERS) {
      const chapters = labels.filter((label) => label.startsWith(`${name}, `));
      expect(chapters, name).toHaveLength(count);
      expect(chapters[0], name).toBe(`${name}, Das Erste Capitel`);
    }
    expect(labels.filter((label) => label.startsWith("Viertes Buch")).slice(19, 23)).toEqual([
      "Viertes Buch, Das XX. Capitel",
      "Viertes Buch, Das XXI. Capitel",
      "Viertes Buch, Das XXII. Capitel",
      "Viertes Buch, Das XXIII. Capitel",
    ]);
    const continuatio = labels.filter((label) => label.startsWith("Continuatio"));
    expect(continuatio).toHaveLength(29);
    expect(continuatio[0]).toBe("Continuatio");
    expect(continuatio[1]).toBe("Continuatio, Das I. Capitel");
    expect(continuatio.at(-2)).toBe("Continuatio, Das XXVII. Capitel");
    expect(continuatio.at(-1)).toBe("Continuatio, Beschluß");
    expect(labels).toHaveLength(1 + CHAPTERS.reduce((n, [, count]) => n + count, 0) + 29);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens on the Phoenix verses and the first chapter, and closes on the Beschluß", () => {
    expect(texts[0].startsWith("Ich wurde durchs Fewer wie Phoenix geborn.")).toBe(true);
    // The reviews join the Phoenix verses' two parts, each line on its own.
    expect(texts[0]).toMatch(/^Ich wurde durchs Fewer wie Phoenix geborn\.\nIch flog durch die Lüffte! wurd doch nit verlorn,\nIch wandert durchs Wasser, Ich raißt über Landt,\n/);
    expect(passageWith("Es eröffnet sich zu dieser unserer Zeit")).toMatch(/^Es eröffnet sich zu dieser unserer Zeit \(von welcher man glaubt\/ daß es die letzte seye\)/);
    expect(passageWith("nemlich ein seeliges ENDE.")).toMatch(/GOtt verleyhe uns allen seine Gnade\/ daß wir allesampt das jenige von ihm erlangen\/ woran uns am meisten gelegen\/ nemlich ein seeliges ENDE\.$/);
    expect(texts.at(-1)).toBe("Der Leser leb wol. dat. Rheinnec den 22. Apprilis Anno 1668.\nH. I. C. V. G.\nP. zu Cernhein.");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps the verses in their lines, a line too long for the measure joined, and the Relation's title a line", () => {
    expect(passageWith("Die Lampe leucht dir fein")).toContain(
      "Die Lampe leucht dir fein/ doch must du sie auch laben\nMit fett Oliven-Safft/ die Flamm sonst bald verlischt:\nGetreuer Dienst durch Lohn gemehrt wird/ und erfrischt;\nSoldaten Dapfferkeit will Unterhaltung haben.",
    );
    expect(passageWith("O wunderbares thun!")).toMatch(/^O wunderbares thun! O unbeständigs stehen\nWann einer mähnt er steh\/ so muß er fürter gehen\/\nO schlüpfferigster Standt! dem vor vermeinte Ruh\n/);
    expect(passageWith("Auffs lieblichste erklingen")).toContain("Laß deine Stimm mit Freudenschall/\nAuffs lieblichste erklingen :/:\n");
    expect(passageWith("Relation Jean Carnilissen")).toMatch(/^Relation Jean Carnilissen von Harlem eines Holländischen Schiff-Capitains an German Schleiffheim von Sulsfort seinen guten Freund\/ vom Simplicissimo\nEs weiß sich ohnzweiffel/);
  });

  it("keeps the print's spelling and slips, and puts right the transcription's long s and gaps", () => {
    for (const kept of ["Herꝛ", "ꝛc.", "sam\u0303t", "GOtt", "vorhanben", "Solbaten", "mein Knau", "eine Stund lebene", "Du böse Bof", "Ich", "Inhalt"]) expect(all, kept).toContain(kept);
    for (const read of ["Speisen", "Einsidel", "eiserne Männer", "Sächsischen", "ererst etlichen alten Weibern", "welcher 24. Meilen", "wartete ; ein wunderlichs"]) expect(all, read).toContain(read);
    for (const left of ["Speifen", "Einfidel", "eiferne", "Sächfischen", "Jch ", "Jnhalt", "JCh", "ICh", "„", "Jnhalt deß", "Monpelgart", "Fillion"]) expect(all, left).not.toContain(left);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_'"ſ\u0364¬\u2015\u2063\u300C\u300D\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060]|^\s|\s$| \n|\n |  /u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("cuts its longest periods again, so that half its passages are shorter than check-book's median allows", async () => {
    const { LONGEST } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const lengths = texts.map((text) => text.length).sort((a, b) => a - b);
    // As cut, the median is under check-book's bound (360 characters, scaled for German: 378); the reviews' merges
    // lengthen it, within the corpus tests' (480, scaled: 504).
    expect(lengths[Math.floor(lengths.length / 2)]).toBeLessThanOrEqual(504);
    // As cut, a passage longer than LONGEST is one the cut found no clause end in, outside a quotation or bracket (5 at
    // most); the reviews join passages up to a card's length, and 212 of their blocks run past LONGEST.
    expect(texts.filter((text) => text.length > LONGEST).length).toBeLessThanOrEqual(212);
  });

  it("keeps the Latin of a citation whole, its full stops ending no sentence before a figure", () => {
    for (const text of texts) expect(text, text).not.toMatch(/^\d+\. |(?:lib|cap|fol|Tom|Septentrional)\.$|Proverbior:$/);
    for (const kept of ["Aristot. lib. 3. de Anima", "Syrach cap. 10.", "Historiarum, fol. 60.", "Proverbior: 26."]) expect(all, kept).toContain(kept);
  });

  it("ends every passage on a sentence but the longest periods, with no quotation marks to pair", async () => {
    const { CUT_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    for (const text of cut) expect(text, text).toMatch(/\/$|lebene$|spricht$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the six books, in order", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { dtaTei } = await load<{ dtaTei: (key: string, dirName: string) => Promise<string> }>("../../../scripts/works/de/_dta.mjs");
    const { frakturI } = await load<{ frakturI: (text: string) => string }>("../../../scripts/works/de/_fraktur-i.mjs");
    const xmls = await Promise.all(module.PARTS.map((part) => dtaTei("kernBelletristik", part.dirName)));
    // The TEI files read without the DTA helper: the frontispiece's verses and the body of the five books, the
    // Continuatio's opening verses, body and Beschluß, with the module's fixes, without the title pages, tables of
    // contents, running heads, signatures and catchwords, the chapters' headings (labels) and the misreadings the DTA
    // corrects; ſ and the small e over a vowel as the module writes them, and the I the DTA keys as J.
    const strip = (xml: string) =>
      xml
        .replace(/<titlePage\b[\s\S]*?<\/titlePage>/g, "")
        .replace(/<div type="contents">[\s\S]*?<\/div>/g, "")
        .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
        .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
        .replace(/<head>[\s\S]*?<\/head>/g, "")
        .replace(/<choice><sic>[\s\S]*?<\/sic>(?:<corr>([\s\S]*?)<\/corr>|<corr\/>)<\/choice>/g, (_, corr = "") => corr)
        .replace(/<choice><(orig|abbr)>([\s\S]*?)<\/\1><(?:reg|expan)>[\s\S]*?<\/(?:reg|expan)><\/choice>/g, "$2")
        .replace(/[¬-]<lb\/>\s*(?=\p{Ll})/gu, "")
        .replace(/<lb\/>|<\/?(?:p|div|l|lg|item|list|salute|closer|dateline)\b[^>]*>/g, " ")
        .replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&");
    let source = "";
    for (const [p, part] of module.PARTS.entries()) {
      let xml = xmls[p];
      for (const [from, to] of part.fixes) xml = xml.replaceAll(from, to);
      source += strip(xml.slice(xml.indexOf("<text>"), xml.lastIndexOf("</text>")));
    }
    source = frakturI(source.replace(/ſ/g, "s").replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"]).normalize("NFC"));
    // The errata are single words, so they are made in the text with its blanks, where each stands as often as it says.
    for (const [from, to, times = 1] of module.ERRATA) {
      expect(source.split(from).length - 1, from).toBe(times);
      source = source.replaceAll(from, to);
    }
    expect(wordsOf(all)).toBe(wordsOf(source));
  });
});
