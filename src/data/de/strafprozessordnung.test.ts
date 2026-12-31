// Strafprozeßordnung (scripts/works/de/strafprozessordnung.mjs): checks the built book file directly
// (public/books/strafprozessordnung.json), so it runs before the work is in the catalog, and compares it with the
// module's own reading of the law's pinned build from gesetze-im-internet.de in .cache/gii (that suite is skipped when
// it is not cached). Rebuild with
//   node scripts/build-books.mjs --only=strafprozessordnung --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, as the cut parted them (a line
// break where a line starts, a space inside a line), so the checks on a section's text join its passages with a line
// break and compare letters where a cut may fall inside a line.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const ID = "strafprozessordnung";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const labels = book.sections.map(([, label]) => label);
/** The text of a section: its passages joined with line breaks. */
const sectionText = (index: number) =>
  book.passages
    .filter(([section]) => section === index)
    .map(([, , text]) => text)
    .join("\n");
/** What is compared with the source: letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** Passages as cut, before any review. */
const AS_CUT = 1765;

type Block = { headings: string[]; lines: string[]; enbez: string };
type Section = { label: string; blocks: Block[] };
type Unit = { section: string; text: string; joinBefore?: string };
type Helpers = { lang: string; splitSentences: unknown; groupProse: unknown; detectQuoteStyle: unknown };
type Module = {
  default: {
    id: string;
    title: string;
    englishTitle: string;
    language: string;
    author: string;
    category: string;
    yearLabel: string;
    description: string;
    credit?: { text: string; url?: string };
    caution?: string;
    joiner: string;
    books: { title: string; load: () => Promise<Section[]>; units: (sections: Section[], helpers: Helpers) => Unit[] }[];
  };
  BUILD: { abbrev: string; builddate: string; sha256: string };
  CUT_LIMIT: number;
  START_LIMIT: number;
  DROPPED: Record<string, unknown>;
  KEPT: Record<string, number>;
  PASSAGE_END: RegExp;
  ABBREVIATION_END: RegExp;
  STATUTE_ABBREVIATIONS: string[];
  giiTypography: (text: string, what?: string) => string;
  stpoSections: () => Promise<Section[]>;
};
/** A script's module, imported by URL as the work modules are (the scripts carry no type declarations). */
const importScript = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(`../../../scripts/${path}`, import.meta.url).href)) as T;
const loadModule = () => importScript<Module>(`works/de/${ID}.mjs`);
type Options = Record<string, unknown>;
const { detectQuoteStyle, groupProse, splitSentences } = await importScript<{
  detectQuoteStyle: (text: string) => string;
  groupProse: (paragraphs: string[], options: Options) => string[];
  splitSentences: (text: string, options: Options) => string[];
}>("lib/chunker.mjs");
const { joinUnits } = await importScript<{ joinUnits: (a: Unit, b: Unit, joiner: string, lang?: string) => Unit }>("lib/repeats.mjs");
/** The units helpers a German work module gets from the build (chunkHelpers in scripts/build-books.mjs). */
const helpers: Helpers = {
  lang: "de",
  splitSentences: (text: string, options: Options = {}) => splitSentences(text, { lang: "de", ...options }),
  groupProse: (paragraphs: string[], options: Options = {}) => groupProse(paragraphs, { quoteStyle: detectQuoteStyle(paragraphs.join(" ")), lang: "de", ...options }),
  detectQuoteStyle,
};
/**
 * True when `passages` are the module's `units` in order, some neighbours joined as the reviews join them, with what
 * the cut took out between them (a line break, or the unit's own `joinBefore`; joinUnits).
 */
const joinedFrom = (units: Unit[], passages: string[]) => {
  let at = 0;
  const runs = passages.every((text) => {
    let block: Unit | undefined = units[at];
    for (let end = at + 1; block && block.text.length <= text.length; end++) {
      if (block.text === text) {
        at = end;
        return true;
      }
      block = end < units.length && units[end].section === block.section ? joinUnits(block, units[end], "\n", "de") : undefined;
    }
    return false;
  });
  return runs && at === units.length;
};
/**
 * The numbers of the units' labels, in order: "§ 100a Telekommunikationsüberwachung" → 100. A line of the text may also
 * open on a reference ("§ 116a Abs. 1 gilt entsprechend.", "§ 329 Absatz 1, 3, 6 und 7 ist…"), which is none.
 */
const UNIT_LINE = /^§ (\d+)[a-z]? (?!Abs\. |Absatz )/;
const unitNumbers = (text: string) =>
  text
    .split("\n")
    .map((line) => UNIT_LINE.exec(line)?.[1])
    .filter((n): n is string => Boolean(n))
    .map(Number);

describe("Strafprozeßordnung (strafprozessordnung)", () => {
  it("is one book, a section per Abschnitt of its eight Bücher, or per Buch where it has none", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Strafprozeßordnung"]);
    expect(labels).toHaveLength(44);
    expect(labels.slice(0, 6)).toEqual([
      "Erstes Buch, Erster Abschnitt: Sachliche Zuständigkeit der Gerichte",
      "Erstes Buch, Zweiter Abschnitt: Gerichtsstand",
      "Erstes Buch, Dritter Abschnitt: Ausschließung und Ablehnung der Gerichtspersonen",
      "Erstes Buch, Vierter Abschnitt: Aktenführung und Kommunikation im Verfahren",
      "Erstes Buch, Abschnitt 4a: Gerichtliche Entscheidungen",
      "Erstes Buch, Abschnitt 4b: Verfahren bei Zustellungen",
    ]);
    expect(labels).toContain("Viertes Buch: Wiederaufnahme eines durch rechtskräftiges Urteil abgeschlossenen Verfahrens");
    expect(labels).toContain("Sechstes Buch, Abschnitt 2a: Beschleunigtes Verfahren");
    expect(labels.at(-1)).toBe("Achtes Buch, Fünfter Abschnitt: Anwendbarkeit des Bundesdatenschutzgesetzes");
    // The Zweites Buch's Dritter Abschnitt is repealed and has no section.
    expect(labels.filter((label) => label.startsWith("Zweites Buch, Dritter Abschnitt"))).toEqual([]);
    const bucher = labels.map((label) => /^(\S+) Buch/.exec(label)![1]);
    expect([...new Set(bucher)]).toEqual(["Erstes", "Zweites", "Drittes", "Viertes", "Fünftes", "Sechstes", "Siebentes", "Achtes"]);
    // The reviews may join passages, never under 40% of those as cut.
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("gives its metadata in German, and credits gesetze-im-internet.de", async () => {
    const work = (await loadModule()).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Strafprozeßordnung",
      englishTitle: "Code of Criminal Procedure",
      language: "de",
      author: "Deutschland",
      category: "history-documents",
      yearLabel: "1877",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Von der Zuständigkeit der Gerichte über das Ermittlungsverfahren, die Hauptverhandlung und die Rechtsmittel bis zur Strafvollstreckung und zum Schutz der Daten, das deutsche Strafverfahrensrecht in seiner geltenden Fassung.",
    );
    expect(work.credit).toEqual({ text: "gesetze-im-internet.de (Bundesministerium der Justiz und Bundesamt für Justiz)", url: "https://www.gesetze-im-internet.de/stpo/" });
    expect(work.credit!.text).not.toMatch(/^Source/);
    // Born digital: no caution.
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(book.books);
  });

  it("opens on the Erstes Buch's headings and § 1, and closes on § 500", () => {
    expect(texts[0]).toBe(
      "Erstes Buch\nAllgemeine Vorschriften\nErster Abschnitt\nSachliche Zuständigkeit der Gerichte\n§ 1 Anwendbarkeit des Gerichtsverfassungsgesetzes\nDie sachliche Zuständigkeit der Gerichte wird durch das Gesetz über die Gerichtsverfassung bestimmt.",
    );
    expect(sectionText(labels.length - 1).startsWith("Fünfter Abschnitt\nAnwendbarkeit des Bundesdatenschutzgesetzes\n§ 500 Entsprechende Anwendung\n(1) Soweit öffentliche Stellen der Länder")).toBe(true);
    expect(texts.at(-1)!.endsWith("2. nur mit der Maßgabe, dass die Landesbeauftragte oder der Landesbeauftragte an die Stelle der oder des Bundesbeauftragten tritt.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("gives the units in order, § 1 to § 500, each heading once, each a line of its own", () => {
    const numbers = unitNumbers(all);
    expect(numbers[0]).toBe(1);
    expect(numbers.at(-1)).toBe(500);
    expect(numbers.every((n, i) => i === 0 || n >= numbers[i - 1])).toBe(true);
    expect(numbers).toHaveLength(674);
    expect(all).toContain("\n§ 100a Telekommunikationsüberwachung\n(1) Auch ohne Wissen der Betroffenen darf die Telekommunikation überwacht und aufgezeichnet werden, wenn");
    // Every heading of the structure, designation and title on lines of their own, once.
    expect(all.split("\n").filter((line) => /^\S+ Buch$/.test(line))).toEqual(["Erstes Buch", "Zweites Buch", "Drittes Buch", "Viertes Buch", "Fünftes Buch", "Sechstes Buch", "Siebentes Buch", "Achtes Buch"]);
    expect(all).toContain("Viertes Buch\nWiederaufnahme eines durch rechtskräftiges Urteil abgeschlossenen Verfahrens\n§ 359 ");
    // No passage ends on a heading or a unit's label.
    for (const text of texts) {
      const last = text.split("\n").at(-1)!;
      expect(UNIT_LINE.test(last) || /^(?:\S+ Buch|\S+ Abschnitt|Abschnitt \d+[a-z])$/.test(last), last).toBe(false);
      expect(text).not.toMatch(/^\s|\s$|\n\s|\s\n| {2}/);
    }
  });

  it("leaves out the contents, the repealed units and lines, and juris's notes, and sets the print's quotation marks", () => {
    expect(all).not.toMatch(/weggefallen\)|Inhaltsübersicht|Anhang EV|\+\+\+|Textnachweis|nicht amtlich/);
    expect(all).not.toMatch(/^Dritter Abschnitt\n\(weggefallen\)/m);
    expect(all).not.toMatch(/["']/);
    expect(all).toContain("„Ich schwöre es, so wahr mir Gott helfe“.");
    expect(all).toContain("„Sie schwören bei Gott dem Allmächtigen und Allwissenden, dass Sie nach bestem Wissen die reine Wahrheit gesagt und nichts verschwiegen haben“");
  });

  it("ends passages where a sentence, a clause or an item of a list ends, but for lead-ins and sentences longer than a card", async () => {
    const { PASSAGE_END, ABBREVIATION_END, CUT_LIMIT, START_LIMIT } = await loadModule();
    const open = texts.filter((text) => !PASSAGE_END.test(text));
    expect(CUT_LIMIT).toBe(0.008);
    expect(open.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    // A passage after such a cut, or after a cut at the semicolon or colon of a long sentence, opens in lower case, as
    // an item of a lettered list does, which opens a line of the law.
    const lower = texts.filter((text) => /^\p{Ll}/u.test(text) && !/^\p{Ll}{1,3}\) /u.test(text));
    expect(START_LIMIT).toBe(0.01);
    expect(lower.length / AS_CUT).toBeLessThanOrEqual(START_LIMIT);
    // None ends on an abbreviation ("Abs.", "Nr.", "S."), nor on the number that opens an item alone.
    expect(texts.filter((text) => ABBREVIATION_END.test(text))).toEqual([]);
    expect(texts.filter((text) => /(?:^|\n)(?:\d+[a-z]?\.|\p{Ll}{1,3}\))$/u.test(text))).toEqual([]);
  });

  it("keeps passages to a card's length, pairs their quotation marks and repeats none", () => {
    for (const text of texts) {
      expect(text.length).toBeGreaterThanOrEqual(60);
      expect(text.length).toBeLessThanOrEqual(715);
      expect((text.match(/„/g) ?? []).length).toBe((text.match(/“/g) ?? []).length);
    }
    const key = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    expect(new Set(texts.map(key)).size).toBe(texts.length);
  });

  it("sets GII's straight quotation marks as „…“, pair by pair, and refuses an odd one", async () => {
    const { giiTypography } = await loadModule();
    expect(giiTypography('sie erklärt: "Ich schwöre es". Dann "Ja".')).toBe("sie erklärt: „Ich schwöre es“. Dann „Ja“.");
    expect(giiTypography("nach dem Höchstzahlverfahren d'Hondt")).toBe("nach dem Höchstzahlverfahren d’Hondt");
    expect(() => giiTypography('ein "Wort')).toThrow(/odd number/);
    expect(() => giiTypography("ein 'Wort'")).toThrow(/apostrophe/);
  });
});

const cached = existsSync(new URL("../../../.cache/gii/stpo-20261228215510.zip", import.meta.url));

describe.skipIf(!cached)("strafprozessordnung against the cached GII build", () => {
  it("keeps every line the module reads, section by section, and counts what it leaves out", async () => {
    const module = await loadModule();
    expect(module.BUILD).toEqual({ abbrev: "stpo", builddate: "20261228215510", sha256: "23d35deac896865b928cf39c25d9aae50565b584dc3099fc9d026148636ad03b" });
    const sections = await module.stpoSections();
    expect(module.KEPT).toEqual({ units: 674, sections: 44 });
    expect(module.DROPPED).toEqual({ repealed: 10, repealedLines: 9, placeholders: 0, emptyHeadings: ["Dritter Abschnitt (weggefallen)"] });
    expect(sections.map((section) => section.label)).toEqual(labels);
    sections.forEach((section, i) => {
      const lines = section.blocks.flatMap((block) => [...block.headings, ...block.lines]);
      expect(letters(sectionText(i)), section.label).toBe(letters(lines.join("\n")));
    });
  });

  it("gives the passages the module groups, in order, as cut or as the reviews join them", async () => {
    const module = await loadModule();
    const [only] = module.default.books;
    const units = only.units(await only.load(), helpers);
    expect(units).toHaveLength(AS_CUT);
    expect(joinedFrom(units, texts)).toBe(true);
  });
});
