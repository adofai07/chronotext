// Die Leiden des jungen Werthers, Johann Wolfgang von Goethe (scripts/works/de/die-leiden-des-jungen-werthers.mjs):
// checks the built book file directly (public/books/die-leiden-des-jungen-werthers.json), so it runs before the work
// is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=die-leiden-des-jungen-werthers --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out), never across a break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "die-leiden-des-jungen-werthers";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { kind: string; text: string } | symbol;
type Part = { title: string; dirName: string; sha256: string; fixes: [string, string, number?][] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PARTS: Part[];
  ERRATA: [string, string, number?][];
  SPACED: string[];
  werther: (xmls: string[]) => { label: string; paragraphs: Paragraph[] }[];
};

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 862;
/** The passages as cut that end inside a sentence: the two halves of one long period of 18 August, cut at commas. */
const CUT = 2;
/** The letters' dates as the print sets them, each its letter's section, in each part. */
const FIRST_DATES = [
  "am 4. May. 1771", "am 10. May", "am 12. May", "am 13. May", "am 15. May", "den 17. May", "am 22 May", "am 26. May", "am 27 May", "am 16. Juny",
  "am 19 Juny", "am 21. Juny", "am 29. Juny", "am 1. Juli", "am 6. Juli", "am 8. Juli", "am 10. Juli", "am 11. Juli", "am 13. Juli", "am 16. Juli",
  "am 18. Juli", "den 19. Juli", "den 20. Juli", "am 24. Juli", "am 26. Juli", "am 30. Juli", "am 8. Aug.", "am 10. Aug.", "am 12. Aug.", "am 15. Aug.",
  "am 18. Aug.", "am 21. Aug.", "am 22. Aug.", "am 28. Aug.", "am 30. Aug.", "am 3. Sept.", "am 10. Sept.",
];
const SECOND_DATES = [
  "am 20. Okt. 1771", "am 10. Nov.", "am 24. Dec.", "den 8. Jan. 1772", "am 20. Jan.", "am 17. Febr.", "am 20. Febr.", "am 15. Merz", "am 16. Merz",
  "am 24. Merz", "den 19. April", "am 5. May", "am 9. May", "am 25. May", "am 11. Juni", "am 18. Juni", "am 29. Juli", "am 4. August", "am 21. Aug.",
  "am 3. September", "am 6. Sept.", "am 15. Sept.", "am 10. Oktober", "am 12. Oktober", "am 19. Oktober", "am 26. Oktober", "am 27. Oktober",
  "am 30. Oktober", "am 3. November", "am 8. Nov.", "am 15. Nov.", "am 21. Nov.", "am 24. Nov.", "am 30. Nov.", "am 1. Dez.", "am 4. Dez.",
  "am 6 Dez.", "am 8 Dez.", "am 17. Dez.",
];
const EDITOR = "Zweyter Theil, Der Herausgeber an den Leser";
const LABELS = ["Vorrede", ...FIRST_DATES.map((date) => `Erster Theil, ${date}`), ...SECOND_DATES.map((date) => `Zweyter Theil, ${date}`), EDITOR];
/** The dates the editor's account sets in it, lines of its text, not labels. */
const TEXT_DATES = ["am 20. Dec.", "nach eilfe."];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Die Leiden des jungen Werthers (die-leiden-des-jungen-werthers)", () => {
  it("is one book, the novel's two parts", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Die Leiden des jungen Werthers"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Die Leiden des jungen Werthers",
      englishTitle: "The Sorrows of Young Werther",
      language: "de",
      author: "Johann Wolfgang von Goethe",
      category: "novels",
      yearLabel: "1774",
    });
    expect(work.description).toBe(
      "In Briefen an seinen Freund Wilhelm erzählt der junge Werther von Wahlheim, von seiner Liebe zu Lotte, die mit Albert verlobt ist, und von seinem Scheitern bei der Gesandtschaft, bis der Herausgeber von seinen letzten Tagen und seinem Tod berichtet.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/goethe_werther01_1774" });
    expect(work.caution).toBeUndefined();
  });

  it("has the preface, each letter under its date and the editor's account, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the editor's preface and the first letter, and closes on Werther's burial", () => {
    expect(texts[0].startsWith("Was ich von der Geschichte des armen Werthers nur habe auffinden können, habe ich mit Fleiß gesammlet, und leg es euch hier vor, und weis, daß ihr mir’s danken werdet. Ihr könnt seinem Geist und seinem Charakter eure Bewunderung und Liebe, und seinem Schicksaale eure Thränen nicht versagen.")).toBe(true);
    // The reviews join the preface's two paragraphs: the first letter opens the second passage.
    expect(texts[1].startsWith("Wie froh bin ich, daß ich weg bin! Bester Freund, was ist das Herz des Menschen!")).toBe(true);
    expect(texts.at(-1)!.endsWith("Man fürchtete für Lottens Leben. Handwerker trugen ihn. Kein Geistlicher hat ihn begleitet.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("sets the headings and dates inside a letter or the editor's account on lines of their own", () => {
    expect(passageWith("Zur Nachricht.")).toMatch(/^Zur Nachricht\.\nDanke für deine beyden Briefe\./);
    for (const date of TEXT_DATES) expect(all, date).toContain(`${date}\n`);
    expect(passageWith("am 20. Dec.")).toMatch(/^am 20\. Dec\.\nIch danke Deiner Liebe, Wilhelm/);
    expect(passageWith("nach eilfe.")).toMatch(/^nach eilfe\.\nAlles ist so still um mich her/);
    for (const song of ["Colma", "Ryno", "Alpin"]) expect(passageWith(`${song}.\n`), song).toMatch(new RegExp(`^${song}\\.\\n`));
    // No other date opens a line: each letter's is its section's label.
    for (const date of [...FIRST_DATES, ...SECOND_DATES]) expect(all, date).not.toContain(`${date}\n`);
  });

  it("applies the book's errata and the readings of the scans", () => {
    for (const read of [
      "all der Würmgen",
      "wird schwer halten",
      "Vetter? sagt’ ich, indem",
      "verwandt zu seyn? O! sagte sie",
      "von Lotten annehmen",
      "So eine wahre warme Freude",
      "Kein Und, kein Bindwörtchen",
      "Salgar versprach",
      "auf fernen Hügeln.",
      "mit einem leichtfertigen Lächeln, unsere Vetterschaft",
      "schaden zuweilen, es wäre",
      "und weis, was er an Lotten hat",
      "als eine Krankheit ansehen",
      "und murmelte das:",
      "aus seinen Armen",
      "und dem’s daher niemand",
      "Ich arbeite gern",
      "sagte Lotte, so gesteh ich",
      "auch Kraft genug",
      "den Homer verdrängt.",
      "die elendesten erbärmlichsten",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const left of ["Lette", "sür ", "Krast", "Teusels", "Menfch", "lieser", "Lächelnunsere", "zuweilenes", " ost ", "dr ngt", "velleicht", "bedecktwar", "Lufterscheinungen"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the text clean: the I the DTA keys as J, no markup, NFC, a card's length", () => {
    expect(all).not.toMatch(/(?<![\p{L}\p{M}])J[bcdfghjklmnpqrstvwxzß]/u);
    for (const kept of ["Jahr", "Jugend", "Ich weis", "Idee", "Inzidenzpunkt", "seyn", "Glük", "Mädgen"]) expect(all, kept).toContain(kept);
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_'ſ\u0364¬\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060]|^\s|\s$| \n|\n |  | [:;!?]|–|\p{L} - \p{L}/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    // The fictional editor's footnotes go, as every footnote does.
    for (const left of ["Der Leser wird sich keine Mühe geben", "Man sieht sich genöthigt", "Man hat auch hier die Namen", "Wir haben nun von Lavatern", "Man hat aus Ehrfurcht", "Druckfehler", "Weygand"]) {
      expect(all, left).not.toContain(left);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but one long period, with its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    for (const text of cut) expect(text, text).toMatch(/,$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the two parts, in order, and no passage runs across a break", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { dtaTei } = await load<{ dtaTei: (key: string, dirName: string) => Promise<string> }>("../../../scripts/works/de/_dta.mjs");
    const { frakturI } = await load<{ frakturI: (text: string) => string }>("../../../scripts/works/de/_fraktur-i.mjs");
    const xmls = await Promise.all(module.PARTS.map((part) => dtaTei("kernBelletristik", part.dirName)));
    // The TEI files read without the DTA helper: the preface and the body, without the running heads, signatures and
    // catchwords, the notes, the misreadings the DTA corrects, the letters' dates and the heading that are labels, with
    // the module's fixes to its lines' ends, ſ and the small e over a vowel as the module writes them, and the I the
    // DTA keys as J.
    let source = "";
    for (const [p, part] of module.PARTS.entries()) {
      let xml = xmls[p];
      for (const [from, to] of part.fixes) xml = xml.replaceAll(from, to);
      const text = (p === 0 ? xml.slice(xml.indexOf('<div type="preface">'), xml.indexOf("</front>")) : "") + xml.slice(xml.indexOf("<body>"), xml.lastIndexOf("</body>"));
      source += text
        .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
        .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
        .replace(/<choice><sic>[\s\S]*?<\/sic>(?:<corr>([\s\S]*?)<\/corr>|<corr\/>)<\/choice>/g, (_, corr = "") => corr)
        .replace(/<dateline>([\s\S]*?)<\/dateline>/g, (whole, date: string) => (TEXT_DATES.includes(date.replace(/<[^>]+>/g, "").trim()) ? whole : ""))
        .replace(/<head>(?:(?!<\/head>)[\s\S])*Der Herausgeber<\/hi>[\s\S]*?<\/head>/, "")
        // A line's end or a block's edge parts words; any other tag sits inside a word or between its marks.
        .replace(/<lb\/>|<\/?(?:p|div|head|dateline|l|lg|item|list)\b[^>]*>/g, " ")
        .replace(/<[^>]+>/g, "");
    }
    source = frakturI(source.replace(/ſ/g, "s").replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"]).normalize("NFC"));
    let expected = wordsOf(source);
    for (const [from, to, times = 1] of module.ERRATA) {
      expect(expected.split(wordsOf(from)).length - 1, from).toBe(times);
      expected = expected.replaceAll(wordsOf(from), wordsOf(to));
    }
    expect(wordsOf(all)).toBe(expected);
    // Each break of a section (a printed rule, a heading inside it, a wider space) falls between two passages.
    const sections = module.werther(xmls);
    expect(sections.map(({ label }) => label)).toEqual(LABELS);
    let breaks = 0;
    for (const [s, { paragraphs }] of sections.entries()) {
      const starts = new Set<number>();
      let at = 0;
      for (const [section, , text] of book.passages) {
        if (section !== s) continue;
        starts.add(at);
        at += wordsOf(text).length;
      }
      let offset = 0;
      for (const paragraph of paragraphs) {
        if (typeof paragraph === "symbol") {
          breaks++;
          expect(starts.has(offset), `${LABELS[s]} at ${offset}`).toBe(true);
        } else offset += wordsOf((paragraph as { text: string }).text).length;
      }
      expect(offset).toBe(at);
    }
    // The rules of the editor's account, the headings of the songs and the spaces inside the letters.
    expect(breaks).toBe(43);
    expect(module.SPACED).toHaveLength(21);
  });
});
