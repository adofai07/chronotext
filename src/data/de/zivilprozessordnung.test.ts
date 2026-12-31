// Zivilprozessordnung (scripts/works/de/zivilprozessordnung.mjs): checks the built book file directly
// (public/books/zivilprozessordnung.json), so it runs before the work is in the catalog, and compares it with the
// module's own reading of the law's pinned build from gesetze-im-internet.de in .cache/gii, and with the XML itself
// read apart from the module (those suites are skipped when the build is not cached). Rebuild with
//   node scripts/build-books.mjs --only=zivilprozessordnung --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, as the cut parted them (a line
// break where a line starts, a space inside a line), so the checks on a section's text join its passages with a line
// break and compare letters where a cut may fall inside a line.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const ID = "zivilprozessordnung";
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
const AS_CUT = 2145;

type Block = { headings: string[]; lines: string[]; enbez: string };
type Section = { book?: string; label: string; blocks: Block[] };
type Unit = { book?: string; section: string; text: string; joinBefore?: string };
type Helpers = { lang: string; splitSentences: unknown; groupProse: unknown; detectQuoteStyle: unknown };
type Build = { abbrev: string; builddate: string; sha256: string };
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
  BUILD: Build;
  CUT_LIMIT: number;
  START_LIMIT: number;
  DROPPED: { repealed: number; repealedLines: number; placeholders: number; repealedOther: number; emptyHeadings: string[] };
  CLEANED: Record<string, number>;
  KEPT: Record<string, number>;
  PASSAGE_END: RegExp;
  ABBREVIATION_END: RegExp;
  NOTE_CALLS: { enbez: string; text: string }[];
  zpoSections: () => Promise<Section[]>;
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
      block = end < units.length && units[end].section === block.section && units[end].book === block.book ? joinUnits(block, units[end], "\n", "de") : undefined;
    }
    return false;
  });
  return runs && at === units.length;
};
/**
 * A unit's heading line, "§ 823 Schadensersatzpflicht" → 823. A line of the text may also open on a reference ("§ 312a
 * Absatz 5 ist …", "§ 1357 gilt entsprechend."), which is none.
 */
const UNIT_LINE = /^§ (\d+)[a-z]*(?: (?!Abs\. |Absatz |Satz |Nr\. |Nummer |gilt |ist |sind |findet |finden |bleibt |bleiben |und |oder |bis |in |des |der |wird |kann )|$)/u;
const unitNumbers = (text: string) =>
  text
    .split("\n")
    .map((line) => UNIT_LINE.exec(line)?.[1])
    .filter((n): n is string => Boolean(n))
    .map(Number);

/** An XML fragment's text: its tags as spaces, its entities decoded, its spaces tidied. */
const plain = (xml: string) =>
  xml
    .replace(/<[^>]+>/g, " ")
    .replace(/&(quot|apos|lt|gt|amp);/g, (_, name: string) => ({ quot: '"', apos: "'", lt: "<", gt: ">", amp: "&" })[name] ?? "")
    .replace(/\s+/g, " ")
    .trim();
/**
 * The law's text as its XML has it, read apart from the module, as one string: each heading of its structure
 * (designation and title) but those with no unit under them (`emptyHeadings`), and each unit's label, title and text,
 * but the header, the Inhaltsübersicht, the Anhang EV, the units juris lists as "(XXXX) …" and those whose whole text
 * is "(weggefallen)", the footnotes and the text GII marks <noindex>; and without the Absätze and items that read only
 * "(weggefallen)" or "(aufgehoben)" after their label (or a run of Absätze: "(3) bis (7)"), which it counts.
 */
function sourceText(xml: string, emptyHeadings: string[]) {
  let repealedLines = 0;
  const parts: string[] = [];
  for (const norm of xml.split(/(?=<norm\b)/).slice(1)) {
    const unit = /<gliederungseinheit>([\s\S]*?)<\/gliederungseinheit>/.exec(norm)?.[1];
    if (unit) {
      const bez = plain(/<gliederungsbez>([\s\S]*?)<\/gliederungsbez>/.exec(unit)?.[1] ?? "");
      const titel = plain(/<gliederungstitel>([\s\S]*?)<\/gliederungstitel>/.exec(unit)?.[1] ?? "");
      if (!emptyHeadings.includes(`${bez} ${titel}`.trim())) parts.push(bez, titel);
      continue;
    }
    const enbez = /<enbez>([\s\S]*?)<\/enbez>/.exec(norm)?.[1];
    if (!enbez || /^(?:Inhaltsübersicht|Anhang EV|\(XXXX\))/.test(plain(enbez))) continue;
    const body = /<text\b[^>]*>([\s\S]*?)<\/text>/.exec(norm)?.[1] ?? "";
    const text = plain(body.replace(/<Footnotes>[\s\S]*?<\/Footnotes>|<noindex>[\s\S]*?<\/noindex>/g, " "));
    if (/^(?:-|–|\(weggefallen\)|weggefallen|\(aufgehoben\))?$/.test(text)) continue;
    const kept = text.replace(/(?:\(\d+[a-z]?\)(?: bis \(\d+[a-z]?\))?|\d+[a-z]?\.|[a-z]{1,3}\))\s*\((?:weggefallen|aufgehoben)\)/g, () => {
      repealedLines++;
      return " ";
    });
    parts.push(plain(enbez), plain(/<titel\b[^>]*>([\s\S]*?)<\/titel>/.exec(norm)?.[1] ?? ""), kept);
  }
  return { text: parts.join(" ").normalize("NFC"), repealedLines };
}
/** Where two strings of letters part, and a little of each from there, for a failing comparison. */
const firstDifference = (a: string, b: string) => {
  let at = 0;
  while (at < a.length && a[at] === b[at]) at++;
  return at === a.length && at === b.length ? null : { at, source: a.slice(at, at + 60), book: b.slice(at, at + 60) };
};

describe("Zivilprozessordnung (zivilprozessordnung)", () => {
  it("is one book, a section per Titel, or per Abschnitt or Buch where it has none", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Zivilprozessordnung"]);
    expect(labels).toHaveLength(82);
    expect(labels.slice(0, 4)).toEqual([
      "Buch 1, Abschnitt 1, Titel 1: Sachliche Zuständigkeit der Gerichte und Wertvorschriften",
      "Buch 1, Abschnitt 1, Titel 2: Gerichtsstand",
      "Buch 1, Abschnitt 1, Titel 3: Vereinbarung über die Zuständigkeit der Gerichte",
      "Buch 1, Abschnitt 1, Titel 4: Ausschließung und Ablehnung der Gerichtspersonen",
    ]);
    expect(labels).toContain("Buch 2, Abschnitt 1, Titel 7: Zeugenbeweis");
    expect(labels).toContain("Buch 3, Abschnitt 1: Berufung");
    expect(labels).toContain("Buch 7: Mahnverfahren");
    expect(labels).toContain("Buch 8, Abschnitt 2, Titel 2: Zwangsvollstreckung in das bewegliche Vermögen");
    expect(labels.at(-1)).toBe("Buch 12, Abschnitt 3: Erprobung weiterer digitaler Eingabesysteme");
    // The Buch 9 is repealed and has no section.
    expect(labels.filter((label) => label.startsWith("Buch 9"))).toEqual([]);
    const bucher = labels.map((label) => Number(/^Buch (\d+)/.exec(label)![1]));
    expect([...new Set(bucher)]).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12]);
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
      title: "Zivilprozessordnung",
      englishTitle: "Code of Civil Procedure",
      language: "de",
      author: "Deutschland",
      category: "history-documents",
      yearLabel: "1877",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Von den Gerichten und den Parteien über das Verfahren im ersten Rechtszug, die Rechtsmittel und das Mahnverfahren bis zur Zwangsvollstreckung und zum schiedsrichterlichen Verfahren, das deutsche Zivilprozessrecht in seiner geltenden Fassung.",
    );
    expect(work.credit).toEqual({ text: "gesetze-im-internet.de (Bundesministerium der Justiz und Bundesamt für Justiz)", url: "https://www.gesetze-im-internet.de/zpo/" });
    expect(work.credit!.text).not.toMatch(/^Source/);
    // Born digital: no caution.
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(book.books);
  });

  it("opens on the Buch 1's headings and § 1, and closes on § 1136", () => {
    expect(texts[0]).toBe(
      "Buch 1\nAllgemeine Vorschriften\nAbschnitt 1\nGerichte\nTitel 1\nSachliche Zuständigkeit der Gerichte und Wertvorschriften\n§ 1 Sachliche Zuständigkeit\nDie sachliche Zuständigkeit der Gerichte wird durch das Gesetz über die Gerichtsverfassung bestimmt.",
    );
    expect(sectionText(labels.length - 1).startsWith("Abschnitt 3\nErprobung weiterer digitaler Eingabesysteme\n§ 1135 Umfang der Erprobung\n")).toBe(true);
    expect(texts.at(-1)).toBe(
      "(2) Im Rahmen der Evaluierung soll untersucht werden,\n1. in welchem Umfang digitale Eingabesysteme nach § 1135 genutzt wurden, einschließlich deren Barrierefreiheit, Nutzerfreundlichkeit und Bedienbarkeit,\n2. welche Anwendungsgebiete inhaltlich und technisch erfasst werden konnten,\n3. welche Kosten und welcher Nutzen bei der Entwicklung und Anwendung der digitalen Eingabesysteme entstanden sind und\n4. inwieweit Fortentwicklungen, insbesondere hinsichtlich des Anwendungsbereichs, sowie Verstetigungen der Gesetzgebung zu den digitalen Eingabesystemen geboten sind.",
    );
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("gives the units in order, § 1 to § 1136, each heading once, each a line of its own", () => {
    const numbers = unitNumbers(all);
    expect(numbers[0]).toBe(1);
    expect(numbers.at(-1)).toBe(1136);
    expect(numbers.every((n, i) => i === 0 || n >= numbers[i - 1])).toBe(true);
    expect(numbers).toHaveLength(1052);
    expect(all).toContain("\n§ 253 Klageschrift\n(1) Die Erhebung der Klage erfolgt durch Zustellung eines Schriftsatzes (Klageschrift).");
    // Every heading of the structure, designation and title on lines of their own, once; the Buch 9 none.
    expect(all.split("\n").filter((line) => /^Buch \d+$/.test(line))).toEqual(["Buch 1", "Buch 2", "Buch 3", "Buch 4", "Buch 5", "Buch 6", "Buch 7", "Buch 8", "Buch 10", "Buch 11", "Buch 12"]);
    expect(all).toContain("Buch 7\nMahnverfahren\n§ 688 Zulässigkeit\n");
    // No passage ends on a heading, a unit's label or an item's label.
    for (const text of texts) {
      const last = text.split("\n").at(-1)!;
      expect(UNIT_LINE.test(last) || /^(?:Buch|Abschnitt|Titel|Untertitel) \d+[a-z]?$/.test(last), last).toBe(false);
      expect(/^(?:\d+[a-z]?\.|\p{Ll}{1,3}\))$/u.test(last), last).toBe(false);
      expect(text).not.toMatch(/^\s|\s$|\n\s|\s\n| {2}/);
    }
    // An item whose text is a list stays with the list: "1." / "a) …" (§ 115).
    expect(all).toContain("Von ihm sind abzusetzen:\n1.\na) die in § 82 Abs. 2 des Zwölften Buches Sozialgesetzbuch bezeichneten Beträge;");
  });

  it("leaves out the contents, the repealed units and lines, juris's notes and their calls, and sets the print's quotation marks", async () => {
    expect(all).not.toMatch(/weggefallen\)|aufgehoben\)|Inhaltsübersicht|Anhang EV|EinigVtr|\+\+\+|Textnachweis|nicht amtlich|\*\)/);
    expect(all).not.toMatch(/["']/);
    expect(all.normalize("NFC")).toBe(all);
    expect((await loadModule()).NOTE_CALLS).toEqual([
      { enbez: "§ 325a", text: "Musterentscheids *)" },
      { enbez: "§ 814", text: "abzuschätzen.*)" },
    ]);
    expect(all).toContain("§ 325a Feststellungswirkung des Musterentscheids\nFür die weitergehenden Wirkungen");
    expect(all).toContain("Kostbarkeiten sind vor der Versteigerung durch einen Sachverständigen abzuschätzen.\n(2) Eine öffentliche Versteigerung");
    // The title GII breaks inside a phrase runs on.
    expect(all).toContain("\n§ 799a Schadensersatzpflicht bei der Vollstreckung aus Urkunden durch andere Gläubiger\n");
    // The oaths and the formula, in the print's marks, on the lines GII sets them.
    expect(all).toContain("mit der Eingangsformel:\n„Sie schwören bei Gott dem Allmächtigen und Allwissenden“\nvorspricht und der Schwurpflichtige darauf die Worte spricht (Eidesformel):\n„Ich schwöre es, so wahr mir Gott helfe.“");
    expect(all).toContain("Die Vollstreckungsklausel:\n„Vorstehende Ausfertigung wird dem usw. (Bezeichnung der Partei) zum Zwecke der Zwangsvollstreckung erteilt“\nist der Ausfertigung");
    expect((all.match(/„/g) ?? []).length).toBe(9);
  });

  it("ends passages where a sentence, a clause or an item of a list ends, but for lead-ins and sentences longer than a card", async () => {
    const { PASSAGE_END, ABBREVIATION_END, CUT_LIMIT, START_LIMIT } = await loadModule();
    const open = texts.filter((text) => !PASSAGE_END.test(text));
    expect(CUT_LIMIT).toBe(0.005);
    expect(open.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    // A passage that ends inside a sentence ends at a comma, or on the lead-in of the list the next one opens with, or
    // at the end of an item of a list longer than a card.
    texts.forEach((text, i) => {
      if (!PASSAGE_END.test(text)) expect(/,$/.test(text) || /^(?:\d+[a-z]?\. |\p{Ll}{1,3}\) )/u.test(texts[i + 1] ?? ""), text.slice(-80)).toBe(true);
    });
    // A passage after such a cut, or after a cut at the semicolon of a long sentence, opens in lower case, as an item
    // of a lettered list does, which opens a line of the law.
    const lower = texts.filter((text) => /^\p{Ll}/u.test(text) && !/^\p{Ll}{1,3}\) /u.test(text));
    expect(START_LIMIT).toBe(0.005);
    expect(lower.length / AS_CUT).toBeLessThanOrEqual(START_LIMIT);
    // None ends on an abbreviation ("Abs.", "Nr.", "S.", "RGBl."); one that ends on the word "Art." ends a sentence,
    // and no figure opens the next passage.
    expect(texts.filter((text) => ABBREVIATION_END.test(text))).toEqual([]);
    texts.forEach((text, i) => {
      if (/\bArt\.$/.test(text) && i + 1 < texts.length) expect(texts[i + 1], text.slice(-60)).not.toMatch(/^(?:\d|[IVX]+\b)/);
    });
    // "RGBl. I S. 1499" is never parted.
    expect(texts.some((text) => /RGBl\.$/.test(text))).toBe(false);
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

const cached = existsSync(new URL("../../../.cache/gii/zpo-20261223215504.zip", import.meta.url));

describe.skipIf(!cached)("zivilprozessordnung against the cached GII build", () => {
  it("keeps every line the module reads, section by section, and counts what it leaves out", async () => {
    const module = await loadModule();
    expect(module.BUILD).toEqual({ abbrev: "zpo", builddate: "20261223215504", sha256: "23583088cd31018d116c6f8c9fd4b0766f08675e4d211568def4fe4eba6d65e1" });
    const sections = await module.zpoSections();
    expect(module.KEPT).toEqual({ units: 1052, sections: 82 });
    expect(module.DROPPED).toEqual({ repealed: 40, repealedLines: 12, placeholders: 0, repealedOther: 0, emptyHeadings: ["Buch 9 (weggefallen)"] });
    expect(module.CLEANED).toEqual({ composed: 0, noteCalls: 2, dashes: 0, emptyItems: 0 });
    expect(sections.map((section) => section.label)).toEqual(labels);
    sections.forEach((section, i) => {
      const lines = section.blocks.flatMap((block) => [...block.headings, ...block.lines]);
      expect(letters(sectionText(i)), section.label).toBe(letters(lines.join("\n")));
    });
  });

  it("keeps every word of the law in force in order, as the XML gives it", async () => {
    const module = await loadModule();
    const { giiZip } = await importScript<{ giiZip: (abbrev: string, build: Build) => Promise<string> }>("works/de/_gii.mjs");
    const source = sourceText(await giiZip("zpo", module.BUILD), module.DROPPED.emptyHeadings);
    expect(source.repealedLines).toBe(module.DROPPED.repealedLines + module.DROPPED.repealedOther);
    expect(firstDifference(letters(source.text), letters(all))).toBeNull();
  });

  it("gives the passages the module groups, in order, as cut or as the reviews join them", async () => {
    const module = await loadModule();
    const [only] = module.default.books;
    const units = only.units(await only.load(), helpers);
    expect(units).toHaveLength(AS_CUT);
    expect(joinedFrom(units, texts)).toBe(true);
  });
});
