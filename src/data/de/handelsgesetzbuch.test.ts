// Handelsgesetzbuch (scripts/works/de/handelsgesetzbuch.mjs): checks the built book file directly
// (public/books/handelsgesetzbuch.json), so it runs before the work is in the catalog, and compares it with the
// module's own reading of the law's pinned build from gesetze-im-internet.de in .cache/gii, and with the XML itself
// read apart from the module (those suites are skipped when the build is not cached). Rebuild with
//   node scripts/build-books.mjs --only=handelsgesetzbuch --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, as the cut parted them (a line
// break where a line starts, a space inside a line), so the checks on a section's text join its passages with a line
// break and compare letters where a cut may fall inside a line.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const ID = "handelsgesetzbuch";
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
const AS_CUT = 2071;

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
  ABBREVIATIONS: string[];
  hgbSections: () => Promise<Section[]>;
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
const { cutSentence } = await importScript<{ cutSentence: (sentence: string) => string[] }>("works/de/buergerliches-gesetzbuch.mjs");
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

describe("Handelsgesetzbuch (handelsgesetzbuch)", () => {
  it("is one book, a section per Unterabschnitt or Titel under an Abschnitt, or per Abschnitt where it has neither", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Handelsgesetzbuch"]);
    expect(labels).toHaveLength(52);
    expect(labels.slice(0, 4)).toEqual([
      "Erstes Buch, Erster Abschnitt: Kaufleute",
      "Erstes Buch, Zweiter Abschnitt: Handelsregister; Unternehmensregister",
      "Erstes Buch, Dritter Abschnitt: Handelsfirma",
      "Erstes Buch, Fünfter Abschnitt: Prokura und Handlungsvollmacht",
    ]);
    // The Erstes Buch's Vierter Abschnitt has no unit left and no section.
    expect(labels.filter((label) => label.startsWith("Erstes Buch, Vierter Abschnitt"))).toEqual([]);
    expect(labels).toContain("Zweites Buch, Erster Abschnitt, Erster Titel: Errichtung der Gesellschaft");
    expect(labels).toContain("Drittes Buch, Zweiter Abschnitt, Erster Unterabschnitt: Jahresabschluß der Kapitalgesellschaft und Lagebericht");
    // The title GII breaks over two lines is cited as the HGB joins two titles elsewhere.
    expect(labels).toContain("Drittes Buch, Zweiter Abschnitt, Sechster Unterabschnitt: Straf- und Bußgeldvorschriften, Ordnungsgelder");
    expect(labels).toContain("Fünftes Buch, Zweiter Abschnitt, Erster Unterabschnitt: Seefrachtverträge");
    expect(labels.at(-1)).toBe("Fünftes Buch, Achter Abschnitt: Verfahrensvorschriften");
    const bucher = labels.map((label) => /^(\S+) Buch/.exec(label)![1]);
    expect([...new Set(bucher)]).toEqual(["Erstes", "Zweites", "Drittes", "Viertes", "Fünftes"]);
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
      title: "Handelsgesetzbuch",
      englishTitle: "German Commercial Code",
      language: "de",
      author: "Deutschland",
      category: "history-documents",
      yearLabel: "1897",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Vom Handelsstand und dem Handelsregister über die Handelsgesellschaften, die Handelsbücher und die Handelsgeschäfte bis zum Seehandel, das deutsche Handelsrecht in seiner geltenden Fassung.",
    );
    expect(work.credit).toEqual({ text: "gesetze-im-internet.de (Bundesministerium der Justiz und Bundesamt für Justiz)", url: "https://www.gesetze-im-internet.de/hgb/" });
    expect(work.credit!.text).not.toMatch(/^Source/);
    // Born digital: no caution.
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(book.books);
  });

  it("opens on the Erstes Buch's headings and § 1, and closes on § 619", () => {
    expect(texts[0]).toBe(
      "Erstes Buch\nHandelsstand\nErster Abschnitt\nKaufleute\n§ 1\n(1) Kaufmann im Sinne dieses Gesetzbuchs ist, wer ein Handelsgewerbe betreibt.\n(2) Handelsgewerbe ist jeder Gewerbebetrieb, es sei denn, daß das Unternehmen nach Art oder Umfang einen in kaufmännischer Weise eingerichteten Geschäftsbetrieb nicht erfordert.",
    );
    expect(texts.at(-1)).toBe(
      "§ 619 Zustellungen an den Kapitän oder Schiffer\nEine Klage eines Schiffsgläubigers auf Duldung der Zwangsvollstreckung in ein Schiff sowie ein Urteil oder ein Beschluss in einem Verfahren über einen Arrest in ein Schiff können dem Kapitän dieses Schiffes oder, soweit ein Binnenschiff betroffen ist, dem Schiffer zugestellt werden.",
    );
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("gives the units in order, § 1 to § 619, each heading once, each a line of its own", () => {
    const numbers = unitNumbers(all);
    expect(numbers[0]).toBe(1);
    expect(numbers.at(-1)).toBe(619);
    expect(numbers.every((n, i) => i === 0 || n >= numbers[i - 1])).toBe(true);
    expect(numbers).toHaveLength(663);
    // Every heading of the structure, designation and title on lines of their own, once.
    expect(all.split("\n").filter((line) => /^\S+ Buch$/.test(line))).toEqual(["Erstes Buch", "Zweites Buch", "Drittes Buch", "Viertes Buch", "Fünftes Buch"]);
    expect(all).toContain("Drittes Buch\nHandelsbücher\nErster Abschnitt\nVorschriften für alle Kaufleute\nErster Unterabschnitt\nBuchführung. Inventar\n§ 238 Buchführungspflicht\n");
    // No passage ends on a heading, a unit's label or an item's label.
    for (const text of texts) {
      const last = text.split("\n").at(-1)!;
      expect(UNIT_LINE.test(last) || /^(?:\S+ Buch|\S+ Abschnitt|\S+ Unterabschnitt|\S+ Titel|\S+ Untertitel)$/.test(last), last).toBe(false);
      expect(/^(?:\d+[a-z]?\.|\p{Ll}{1,3}\)|[IVX]+\.|[A-Z]\.)$/u.test(last), last).toBe(false);
      expect(text).not.toMatch(/^\s|\s$|\n\s|\s\n| {2}/);
    }
  });

  it("sets the schemes of §§ 266 and 275 as lists, an item and its label on each line", () => {
    expect(all).toContain(
      "(2) Aktivseite\nA. Anlagevermögen:\nI. Immaterielle Vermögensgegenstände:\n1. Selbst geschaffene gewerbliche Schutzrechte und ähnliche Rechte und Werte;\n2. entgeltlich erworbene Konzessionen",
    );
    expect(all).toContain("(3) Passivseite\nA. Eigenkapital:\nI. Gezeichnetes Kapital;\nII. Kapitalrücklage;\nIII. Gewinnrücklagen:\n1. gesetzliche Rücklage;");
    expect(all).toContain("8. sonstige Verbindlichkeiten,\ndavon aus Steuern,\ndavon im Rahmen der sozialen Sicherheit.\nD. Rechnungsabgrenzungsposten.");
    expect(all).toContain("(2) Bei Anwendung des Gesamtkostenverfahrens sind auszuweisen:\n1. Umsatzerlöse\n2. Erhöhung oder Verminderung des Bestands an fertigen und unfertigen Erzeugnissen\n");
    // Each "davon" line stays with its item.
    for (const text of texts) expect(text, text.slice(0, 60)).not.toMatch(/^davon /);
    // The items of § 267 GII opens with an empty element are one line each.
    expect(all).toContain("1. 7 500 000 Euro Bilanzsumme.\n2. 15 000 000 Euro Umsatzerlöse in den zwölf Monaten vor dem Abschlußstichtag.\n3. Im Jahresdurchschnitt fünfzig Arbeitnehmer.");
    expect(all).toContain("1. 25 000 000 Euro Bilanzsumme.\n2. 50 000 000 Euro Umsatzerlöse");
  });

  it("leaves out the repealed units and lines and the empty headings, keeps the law's slips, and sets the print's marks", () => {
    expect(all).not.toMatch(/weggefallen\)|aufgehoben\)|Inhaltsübersicht|Anhang EV|\+\+\+|Textnachweis|nicht amtlich|\*\)/);
    expect(all).not.toMatch(/\nVierter Abschnitt\nHandelsbücher\n/);
    expect(all).not.toMatch(/["']/);
    expect(all.normalize("NFC")).toBe(all);
    expect((all.match(/„/g) ?? []).length).toBe(48);
    expect(all).toContain("§ 89b\n(1) Der Handelvertreter kann von dem Unternehmer");
    expect(all).toContain("\n§ 258 Vorlegung im Rechtsstreit\n");
    // The titles GII breaks over two lines keep them.
    expect(all).toContain("\n§ 257 Aufbewahrung von Unterlagen\nAufbewahrungsfristen\n(1) Jeder Kaufmann ist verpflichtet");
    expect(all).toContain("\n§ 300 Konsolidierungsgrundsätze\nVollständigkeitsgebot\n");
    expect(all).toContain("Sechster Unterabschnitt\nStraf- und Bußgeldvorschriften\nOrdnungsgelder\nErster Titel\nStraf- und Bußgeldvorschriften\n§ 331 Unrichtige Darstellung\n");
  });

  it("ends passages where a sentence, a clause, an item of a list or a scheme's line ends, but for lead-ins and sentences longer than a card", async () => {
    const { PASSAGE_END, ABBREVIATION_END, CUT_LIMIT, START_LIMIT } = await loadModule();
    const open = texts.filter((text) => !PASSAGE_END.test(text));
    expect(CUT_LIMIT).toBe(0.02);
    expect(open.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    // A passage that ends inside a sentence ends at a comma, on the lead-in of the list the next one opens with, at the
    // end of an item of a list longer than a card, or, where a stretch longer than a card has no comma, before an "und"
    // or "oder" that opens a phrase (the 795 characters of § 340n Abs. 1, cut before an "oder als"; "… entspricht" /
    // "und unter Beachtung …", § 322 Abs. 3).
    texts.forEach((text, i) => {
      if (!PASSAGE_END.test(text)) expect(/,$/.test(text) || /^(?:\d+[a-z]?\. |\p{Ll}{1,3}\) |(?:und|oder|sowie) \p{Ll})/u.test(texts[i + 1] ?? ""), text.slice(-80)).toBe(true);
    });
    expect(PASSAGE_END.test("11. sonstige Zinsen und ähnliche Erträge,\ndavon aus verbundenen Unternehmen")).toBe(true);
    // A passage after such a cut, or after a cut at the semicolon of a long sentence, opens in lower case, as an item
    // of a lettered list does, which opens a line of the law.
    const lower = texts.filter((text) => /^\p{Ll}/u.test(text) && !/^\p{Ll}{1,3}\) /u.test(text));
    expect(START_LIMIT).toBe(0.02);
    expect(lower.length / AS_CUT).toBeLessThanOrEqual(START_LIMIT);
    // None ends on an abbreviation ("Abs.", "Nr.", "S."), nor parts "§ 266 Abs. 2 A. III. 5".
    expect(texts.filter((text) => ABBREVIATION_END.test(text))).toEqual([]);
    expect(all).toContain("im Sinn des § 266 Abs. 2 A. III. 5 bestimmt, sind Rückstellungen");
    texts.forEach((text, i) => {
      if (/\bArt\.$/.test(text) && i + 1 < texts.length) expect(texts[i + 1], text.slice(-60)).not.toMatch(/^(?:\d|[IVX]+\b)/);
    });
  });

  it("cuts the comma-free 795 characters of § 340n Abs. 1 between the persons it names", () => {
    const at = texts.findIndex((text) => text.includes("§ 340n Bußgeldvorschriften\n(1) Ordnungswidrig handelt, wer als Geschäftsleiter im Sinne des § 1 Absatz 2"));
    expect(at).toBeGreaterThan(0);
    expect(texts[at].endsWith("eines Wertpapierinstituts im Sinne des § 340 Absatz 4a Satz 1")).toBe(true);
    expect(texts[at + 1].startsWith("oder als Geschäftsleiter im Sinne des § 1 Absatz 8 Satz 1 und 2 des Zahlungsdiensteaufsichtsgesetzes")).toBe(true);
    expect(texts[at + 1].endsWith("oder als Mitglied des Aufsichtsrats eines der vorgenannten Unternehmen")).toBe(true);
    const lead = `${texts[at].split("\n").at(-1)} ${texts[at + 1]}`;
    expect(lead.length).toBe(823);
    const pieces = cutSentence(lead);
    expect(pieces.join(" ")).toBe(lead);
    expect(pieces.length).toBeGreaterThan(1);
    expect(pieces.slice(1).every((piece) => piece.startsWith("oder als "))).toBe(true);
  });

  it("keeps passages to a card's length, pairs their quotation marks and repeats none", async () => {
    for (const text of texts) {
      expect(text.length).toBeGreaterThanOrEqual(60);
      expect(text.length).toBeLessThanOrEqual(715);
      expect((text.match(/„/g) ?? []).length).toBe((text.match(/“/g) ?? []).length);
    }
    const key = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    expect(new Set(texts.map(key)).size).toBe(texts.length);
    expect((await loadModule()).ABBREVIATIONS).toEqual(expect.arrayContaining(["abl", "bgbl", "rgbl", "iii"]));
  });
});

const cached = existsSync(new URL("../../../.cache/gii/hgb-20261222215517.zip", import.meta.url));

describe.skipIf(!cached)("handelsgesetzbuch against the cached GII build", () => {
  it("keeps every line the module reads, section by section, and counts what it leaves out", async () => {
    const module = await loadModule();
    expect(module.BUILD).toEqual({ abbrev: "hgb", builddate: "20261222215517", sha256: "a4952ef1bced8bf633982a8da3c531c0353a3ac4648cbd4aa00e26e293f536c8" });
    const sections = await module.hgbSections();
    expect(module.KEPT).toEqual({ units: 663, sections: 52 });
    expect(module.DROPPED).toEqual({ repealed: 33, repealedLines: 15, placeholders: 0, repealedOther: 0, emptyHeadings: ["Vierter Abschnitt Handelsbücher", "Vierter Titel (weggefallen)"] });
    expect(module.CLEANED).toEqual({ composed: 0, noteCalls: 0, dashes: 0, emptyItems: 2 });
    expect(sections.map((section) => section.label)).toEqual(labels);
    sections.forEach((section, i) => {
      const lines = section.blocks.flatMap((block) => [...block.headings, ...block.lines]);
      expect(letters(sectionText(i)), section.label).toBe(letters(lines.join("\n")));
    });
  });

  it("keeps every word of the law in force in order, as the XML gives it", async () => {
    const module = await loadModule();
    const { giiZip } = await importScript<{ giiZip: (abbrev: string, build: Build) => Promise<string> }>("works/de/_gii.mjs");
    const source = sourceText(await giiZip("hgb", module.BUILD), module.DROPPED.emptyHeadings);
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
