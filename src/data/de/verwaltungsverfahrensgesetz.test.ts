// Verwaltungsverfahrensgesetz (scripts/works/de/verwaltungsverfahrensgesetz.mjs): checks the built book file directly
// (public/books/verwaltungsverfahrensgesetz.json), so it runs before the work is in the catalog, and compares it with
// the module's own reading of the law's pinned build from gesetze-im-internet.de in .cache/gii (that suite is skipped
// when it is not cached). Rebuild with
//   node scripts/build-books.mjs --only=verwaltungsverfahrensgesetz --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, as the cut parted them, so the
// checks on a section's text join its passages with a line break and compare letters.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const ID = "verwaltungsverfahrensgesetz";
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
const AS_CUT = 346;

type Block = { headings: string[]; lines: string[]; enbez: string };
type Section = { label: string; blocks: Block[] };
type Unit = { section: string; text: string; joinBefore?: string };
type Helpers = { lang: string; splitSentences: unknown; groupProse: unknown; detectQuoteStyle: unknown };
type Module = {
  default: {
    id: string;
    description: string;
    credit?: { text: string; url?: string };
    caution?: string;
    books: { title: string; load: () => Promise<Section[]>; units: (sections: Section[], helpers: Helpers) => Unit[] }[];
  } & Record<string, unknown>;
  BUILD: { abbrev: string; builddate: string; sha256: string };
  DROPPED: Record<string, unknown>;
  KEPT: Record<string, number>;
  PASSAGE_END: RegExp;
  ABBREVIATION_END: RegExp;
  vwvfgSections: () => Promise<Section[]>;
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
/** True when `passages` are the module's `units` in order, some neighbours joined as the reviews join them (joinUnits). */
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
/** A unit's heading line ("§ 35 Begriff des Verwaltungsaktes"), not a line that opens on a reference ("§ 4 Abs. 1 …"). */
const UNIT_LINE = /^§ (\d+)[a-z]? (?!Abs\. |Absatz )/;

describe("Verwaltungsverfahrensgesetz (verwaltungsverfahrensgesetz)", () => {
  it("is one book, a section per Abschnitt of its eight Teile, or per Teil where it has none", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Verwaltungsverfahrensgesetz"]);
    expect(labels).toEqual([
      "Teil I, Abschnitt 1: Anwendungsbereich, örtliche Zuständigkeit, elektronische Kommunikation",
      "Teil I, Abschnitt 2: Amtshilfe",
      "Teil I, Abschnitt 3: Europäische Verwaltungszusammenarbeit",
      "Teil II, Abschnitt 1: Verfahrensgrundsätze",
      "Teil II, Abschnitt 2: Fristen, Termine, Wiedereinsetzung",
      "Teil II, Abschnitt 3: Amtliche Beglaubigung",
      "Teil III, Abschnitt 1: Zustandekommen des Verwaltungsaktes",
      "Teil III, Abschnitt 2: Bestandskraft des Verwaltungsaktes",
      "Teil III, Abschnitt 3: Verjährungsrechtliche Wirkungen des Verwaltungsaktes",
      "Teil IV: Öffentlich-rechtlicher Vertrag",
      "Teil V, Abschnitt 1: Förmliches Verwaltungsverfahren",
      "Teil V, Abschnitt 1a: Verfahren über eine einheitliche Stelle",
      "Teil V, Abschnitt 2: Planfeststellungsverfahren",
      "Teil VI: Rechtsbehelfsverfahren",
      "Teil VII, Abschnitt 1: Ehrenamtliche Tätigkeit",
      "Teil VII, Abschnitt 2: Ausschüsse",
      "Teil VIII: Schlussvorschriften",
    ]);
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("gives its metadata in German, and credits gesetze-im-internet.de", async () => {
    const work = (await loadModule()).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Verwaltungsverfahrensgesetz",
      englishTitle: "Administrative Procedure Act",
      language: "de",
      author: "Deutschland",
      category: "history-documents",
      yearLabel: "1976",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Vom Anwendungsbereich und den Grundsätzen des Verfahrens über den Verwaltungsakt und den öffentlich-rechtlichen Vertrag bis zur Planfeststellung und zu den Ausschüssen, das Gesetz über das Verwaltungsverfahren der Bundesbehörden in seiner geltenden Fassung.",
    );
    expect(work.credit).toEqual({ text: "gesetze-im-internet.de (Bundesministerium der Justiz und Bundesamt für Justiz)", url: "https://www.gesetze-im-internet.de/vwvfg/" });
    expect(work.caution).toBeUndefined();
  });

  it("opens on Teil I's headings and § 1, and closes on § 102b", () => {
    expect(texts[0].startsWith("Teil I\nAnwendungsbereich, örtliche Zuständigkeit, elektronische Kommunikation, Amtshilfe, europäische Verwaltungszusammenarbeit\nAbschnitt 1\nAnwendungsbereich, örtliche Zuständigkeit, elektronische Kommunikation\n§ 1 Anwendungsbereich\n(1) Dieses Gesetz gilt für die öffentlich-rechtliche Verwaltungstätigkeit der Behörden\n1. des Bundes,")).toBe(true);
    expect(sectionText(labels.length - 1).startsWith("Teil VIII\nSchlussvorschriften\n§ 94 Übertragung gemeindlicher Aufgaben\n")).toBe(true);
    expect(texts.at(-1)!.startsWith("§ 102b Übergangsvorschrift zu den §§ 72 bis 78\n")).toBe(true);
    expect(texts.at(-1)!.endsWith("wenn das Gesetz über die Umweltverträglichkeitsprüfung anzuwenden ist und dieses auf das Verwaltungsverfahrensgesetz verweist.")).toBe(true);
  });

  it("gives the units in order, § 1 to § 102b, and leaves out the repealed ones and § 103's placeholder", () => {
    const numbers = all
      .split("\n")
      .map((line) => UNIT_LINE.exec(line)?.[1])
      .filter((n): n is string => Boolean(n))
      .map(Number);
    expect(numbers).toHaveLength(126);
    expect(numbers.every((n, i) => i === 0 || n >= numbers[i - 1])).toBe(true);
    expect(all).toContain("\n§ 35 Begriff des Verwaltungsaktes\nVerwaltungsakt ist jede Verfügung, Entscheidung oder andere hoheitliche Maßnahme");
    expect(all).not.toMatch(/^§ (?:97|98|99|103)\b/m);
    expect(all).not.toMatch(/weggefallen\)|Inkrafttreten\)|Inhaltsübersicht|\+\+\+/);
    for (const text of texts) {
      const last = text.split("\n").at(-1)!;
      expect(UNIT_LINE.test(last) || /^(?:Teil [IVX]+|Abschnitt \d+[a-z]?)$/.test(last), last).toBe(false);
      expect(text).not.toMatch(/^\s|\s$|\n\s|\s\n| {2}/);
    }
  });

  it("sets the print's quotation marks and apostrophe", () => {
    expect(all).not.toMatch(/["']/);
    expect(all).toContain("erklärt: „Ich versichere an Eides statt, dass ich nach bestem Wissen die reine Wahrheit gesagt und nichts verschwiegen habe.“");
    expect(all).toContain("nach dem Höchstzahlverfahren d’Hondt zu wählen");
  });

  it("ends passages where a sentence, a clause or an item ends, but for one lead-in of a list, and on no abbreviation", async () => {
    const { PASSAGE_END, ABBREVIATION_END } = await loadModule();
    const open = texts.filter((text) => !PASSAGE_END.test(text));
    expect(open.length / AS_CUT).toBeLessThanOrEqual(0.005);
    expect(open.every((text) => text.endsWith("Auf Vertrauen kann sich der Begünstigte nicht berufen, wenn er"))).toBe(true);
    const lower = texts.filter((text) => /^\p{Ll}/u.test(text) && !/^\p{Ll}{1,3}\) /u.test(text));
    expect(lower.length / AS_CUT).toBeLessThanOrEqual(0.003);
    expect(texts.filter((text) => ABBREVIATION_END.test(text))).toEqual([]);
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
});

const cached = existsSync(new URL("../../../.cache/gii/vwvfg-20261216215504.zip", import.meta.url));

describe.skipIf(!cached)("verwaltungsverfahrensgesetz against the cached GII build", () => {
  it("keeps every line the module reads, section by section, and counts what it leaves out", async () => {
    const module = await loadModule();
    expect(module.BUILD).toEqual({ abbrev: "vwvfg", builddate: "20261216215504", sha256: "d42c34325683effa34759906002d0c7d10af7a55780be5b8b4e79b4a55b4e9c8" });
    const sections = await module.vwvfgSections();
    expect(module.KEPT).toEqual({ units: 126, sections: 17 });
    expect(module.DROPPED).toEqual({ repealed: 3, repealedLines: 0, placeholders: 1, emptyHeadings: [] });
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
