// Bürgerliches Gesetzbuch (scripts/works/de/buergerliches-gesetzbuch.mjs): checks the built book file directly
// (public/books/buergerliches-gesetzbuch.json), so it runs before the work is in the catalog, and compares it with the
// module's own reading of the law's pinned build from gesetze-im-internet.de in .cache/gii, and with the XML itself
// read apart from the module (those suites are skipped when the build is not cached). Rebuild with
//   node scripts/build-books.mjs --only=buergerliches-gesetzbuch --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, as the cut parted them (a line
// break where a line starts, a space inside a line), so the checks on a section's text join its passages with a line
// break and compare letters where a cut may fall inside a line.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const ID = "buergerliches-gesetzbuch";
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
const AS_CUT = 4544;
const BOOKS = ["Buch 1: Allgemeiner Teil", "Buch 2: Recht der Schuldverhältnisse", "Buch 3: Sachenrecht", "Buch 4: Familienrecht", "Buch 5: Erbrecht"];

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
  BOOKS: string[];
  CUT_LIMIT: number;
  START_LIMIT: number;
  DROPPED: { repealed: number; repealedLines: number; placeholders: number; repealedOther: number; emptyHeadings: string[] };
  CLEANED: Record<string, number>;
  KEPT: Record<string, number>;
  PASSAGE_END: RegExp;
  ABBREVIATION_END: RegExp;
  CODE_ABBREVIATIONS: string[];
  cutSentence: (sentence: string) => string[];
  bgbSections: () => Promise<Section[]>;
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

describe("Bürgerliches Gesetzbuch (buergerliches-gesetzbuch)", () => {
  it("is five books, a Buch each, a section per Titel or per Abschnitt where it has none", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(BOOKS);
    expect(labels).toHaveLength(112);
    expect(book.sections.slice(0, 4)).toEqual([
      [0, "Abschnitt 1, Titel 1: Natürliche Personen, Verbraucher, Unternehmer"],
      [0, "Abschnitt 1, Titel 2: Juristische Personen"],
      [0, "Abschnitt 2: Sachen und Tiere"],
      [0, "Abschnitt 3, Titel 1: Geschäftsfähigkeit"],
    ]);
    expect(book.sections).toContainEqual([1, "Abschnitt 8, Titel 27: Unerlaubte Handlungen"]);
    expect(book.sections).toContainEqual([1, "Abschnitt 2: Gestaltung rechtsgeschäftlicher Schuldverhältnisse durch Allgemeine Geschäftsbedingungen"]);
    expect(book.sections).toContainEqual([3, "Abschnitt 1, Titel 7: Scheidung der Ehe"]);
    expect(book.sections.at(-1)).toEqual([4, "Abschnitt 9: Erbschaftskauf"]);
    // Each book's sections in order, the books in order.
    expect(book.sections.map(([index]) => index).every((index, i, list) => i === 0 || index === list[i - 1] || index === list[i - 1] + 1)).toBe(true);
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
      title: "Bürgerliches Gesetzbuch",
      englishTitle: "German Civil Code",
      language: "de",
      author: "Deutschland",
      category: "history-documents",
      yearLabel: "1896",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Vom Allgemeinen Teil über das Recht der Schuldverhältnisse, das Sachenrecht und das Familienrecht bis zum Erbrecht, das deutsche bürgerliche Recht in seiner geltenden Fassung.",
    );
    expect(work.credit).toEqual({ text: "gesetze-im-internet.de (Bundesministerium der Justiz und Bundesamt für Justiz)", url: "https://www.gesetze-im-internet.de/bgb/" });
    expect(work.credit!.text).not.toMatch(/^Source/);
    // Born digital: no caution.
    expect(work.caution).toBeUndefined();
    // One entry, whose units carry their Buch.
    expect(work.books.map((b) => b.title)).toEqual([BOOKS[0]]);
    expect((await loadModule()).BOOKS).toEqual(BOOKS);
  });

  it("opens on the Buch 1's headings and § 1, and closes on § 2385", () => {
    expect(texts[0]).toBe(
      "Buch 1\nAllgemeiner Teil\nAbschnitt 1\nPersonen\nTitel 1\nNatürliche Personen, Verbraucher, Unternehmer\n§ 1 Beginn der Rechtsfähigkeit\nDie Rechtsfähigkeit des Menschen beginnt mit der Vollendung der Geburt.\n§ 2 Eintritt der Volljährigkeit\nDie Volljährigkeit tritt mit der Vollendung des 18. Lebensjahres ein.",
    );
    // Each book opens on its Buch's heading.
    BOOKS.forEach((title, index) => {
      const first = book.passages.find(([section]) => book.sections[section][0] === index)![2];
      expect(first.startsWith(`${title.replace(": ", "\n")}\nAbschnitt 1\n`), title).toBe(true);
    });
    expect(sectionText(labels.length - 1).startsWith("Abschnitt 9\nErbschaftskauf\n§ 2371 Form\nEin Vertrag, durch den der Erbe die ihm angefallene Erbschaft verkauft")).toBe(true);
    expect(
      texts.at(-1)!.endsWith("hat der Schenker den Mangel arglistig verschwiegen, so ist er verpflichtet, dem Beschenkten den daraus entstehenden Schaden zu ersetzen."),
    ).toBe(true);
    expect(texts.at(-1)!.startsWith("(2) Im Falle einer Schenkung ist der Schenker nicht verpflichtet")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("gives the units in order, § 1 to § 2385, each heading once, each a line of its own", () => {
    const numbers = unitNumbers(all);
    expect(numbers[0]).toBe(1);
    expect(numbers.at(-1)).toBe(2385);
    expect(numbers.every((n, i) => i === 0 || n >= numbers[i - 1])).toBe(true);
    expect(numbers).toHaveLength(2484);
    expect(all).toContain("\n§ 823 Schadensersatzpflicht\n(1) Wer vorsätzlich oder fahrlässig das Leben, den Körper, die Gesundheit, die Freiheit, das Eigentum oder ein sonstiges Recht eines anderen widerrechtlich verletzt");
    // Every heading of the structure, designation and title on lines of their own, once.
    expect(all.split("\n").filter((line) => /^Buch \d$/.test(line))).toEqual(["Buch 1", "Buch 2", "Buch 3", "Buch 4", "Buch 5"]);
    expect(all).toContain("Titel 27\nUnerlaubte Handlungen\n§ 823 ");
    expect(all).toContain("Kapitel 3\nGütergemeinschaft\nUnterkapitel 1\nAllgemeine Vorschriften\n§ 1415 Vereinbarung durch Ehevertrag\n");
    // No passage ends on a heading, a unit's label or an item's label or caption.
    for (const text of texts) {
      const last = text.split("\n").at(-1)!;
      expect(UNIT_LINE.test(last) || /^(?:Buch|Abschnitt|Titel|Untertitel|Kapitel|Unterkapitel) \d+[a-z]?$/.test(last), last).toBe(false);
      expect(/^(?:\d+[a-z]?\.|\p{Ll}{1,3}\))(?: \([^()]*\))?$/u.test(last), last).toBe(false);
      expect(text).not.toMatch(/^\s|\s$|\n\s|\s\n| {2}/);
    }
  });

  it("keeps an item's caption with its text, and the lines GII sets inside an Absatz", () => {
    // §§ 308 and 309: the caption in parentheses on its line, the item's text on the next, never parted.
    expect(all).toContain("1a. (Zahlungsfrist)\neine Bestimmung, durch die sich der Verwender eine unangemessen lange Zeit für die Erfüllung einer Entgeltforderung");
    const captions = all.split("\n").filter((line) => /^(?:\d+[a-z]?\.|\p{Ll}{1,3}\)) \([^()]*\)$/u.test(line));
    expect(captions).toHaveLength(35);
    // § 232: the forms of security on lines of their own.
    expect(all).toContain("§ 232 Arten\n(1) Wer Sicherheit zu leisten hat, kann dies bewirken\ndurch Hinterlegung von Geld oder Wertpapieren,\n");
  });

  it("leaves out the contents, the repealed units and lines, and juris's notes, and sets the print's marks", () => {
    expect(all).not.toMatch(/weggefallen\)|aufgehoben\)|Inhaltsübersicht|Anhang EV|\+\+\+|Textnachweis|nicht amtlich|\*\)/);
    expect(all).not.toMatch(/["']/);
    expect(all).not.toMatch(/ - /);
    expect(all).toContain("nach einem mehrere Monate umfassenden Zeitraum – Jahr, halbes Jahr, Vierteljahr – bestimmt ist");
    expect(all).toContain("(1) Der Basiszinssatz beträgt 3,62 Prozent.");
    expect(all).toContain("Die öffentlichen Behörden und die Verkehrsanstalten des Reichs, der Bundesstaaten und der Gemeinden");
    expect((all.match(/„/g) ?? []).length).toBe(9);
    expect(all.normalize("NFC")).toBe(all);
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
    // None ends on an abbreviation ("Abs.", "Nr.", "S."); one that ends on the word "Art." ends a sentence, and no
    // figure opens the next passage.
    expect(texts.filter((text) => ABBREVIATION_END.test(text))).toEqual([]);
    texts.forEach((text, i) => {
      if (/\bArt\.$/.test(text) && i + 1 < texts.length) expect(texts[i + 1], text.slice(-60)).not.toMatch(/^(?:\d|[IVX]+\b)/);
    });
  });

  it("keeps passages to a card's length, pairs their quotation marks and repeats none in any book", () => {
    for (const text of texts) {
      expect(text.length).toBeGreaterThanOrEqual(50);
      expect(text.length).toBeLessThanOrEqual(715);
      expect((text.match(/„/g) ?? []).length).toBe((text.match(/“/g) ?? []).length);
    }
    const key = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    expect(new Set(texts.map(key)).size).toBe(texts.length);
  });

  it("cuts a sentence longer than a card at its clauses or commas, never in a list of citations", async () => {
    const { cutSentence, CODE_ABBREVIATIONS } = await loadModule();
    const sentence =
      "Dasselbe gilt für Verbindlichkeiten aus Rechtsgeschäften, die der Minderjährige gemäß §§ 107, 108 oder § 111 mit Zustimmung seiner Eltern vorgenommen hat, und für Verbindlichkeiten aus Rechtsgeschäften, die die Eltern im Rahmen ihrer Vertretungsmacht im Namen des Kindes vorgenommen haben.";
    const pieces = cutSentence(sentence);
    expect(pieces.join(" ")).toBe(sentence);
    expect(pieces.every((piece) => !/§§ 107,$/.test(piece))).toBe(true);
    expect(pieces[0].endsWith("vorgenommen hat,")).toBe(true);
    // A sentence a card holds stays whole.
    expect(cutSentence("Die Rechtsfähigkeit des Menschen beginnt mit der Vollendung der Geburt.")).toHaveLength(1);
    expect(CODE_ABBREVIATIONS).toEqual(expect.arrayContaining(["abl", "bgbl", "rgbl", "usw", "nrn", "buchst"]));
  });
});

const cached = existsSync(new URL("../../../.cache/gii/bgb-20261222215511.zip", import.meta.url));

describe.skipIf(!cached)("buergerliches-gesetzbuch against the cached GII build", () => {
  it("keeps every line the module reads, section by section, and counts what it leaves out", async () => {
    const module = await loadModule();
    expect(module.BUILD).toEqual({ abbrev: "bgb", builddate: "20261222215511", sha256: "3ad14cc923e726f594dec554a0429c3226ec3c8bd6e21111626f72559be6ad20" });
    const sections = await module.bgbSections();
    expect(module.KEPT).toEqual({ units: 2484, sections: 112 });
    expect(module.DROPPED).toEqual({ repealed: 65, repealedLines: 19, placeholders: 0, repealedOther: 1, emptyHeadings: [] });
    expect(module.CLEANED).toEqual({ composed: 0, noteCalls: 0, dashes: 2, emptyItems: 0 });
    expect(sections.map((section) => [BOOKS.indexOf(section.book!), section.label])).toEqual(book.sections);
    sections.forEach((section, i) => {
      const lines = section.blocks.flatMap((block) => [...block.headings, ...block.lines]);
      expect(letters(sectionText(i)), section.label).toBe(letters(lines.join("\n")));
    });
  });

  it("keeps every word of the law in force in order, as the XML gives it", async () => {
    const module = await loadModule();
    const { giiZip } = await importScript<{ giiZip: (abbrev: string, build: Build) => Promise<string> }>("works/de/_gii.mjs");
    const source = sourceText(await giiZip("bgb", module.BUILD), module.DROPPED.emptyHeadings);
    expect(source.repealedLines).toBe(module.DROPPED.repealedLines + module.DROPPED.repealedOther);
    expect(firstDifference(letters(source.text), letters(all))).toBeNull();
  });

  it("gives the passages the module groups, in order, as cut or as the reviews join them", async () => {
    const module = await loadModule();
    const [only] = module.default.books;
    const units = only.units(await only.load(), helpers);
    expect(units).toHaveLength(AS_CUT);
    expect([...new Set(units.map((unit) => unit.book))]).toEqual(BOOKS);
    expect(joinedFrom(units, texts)).toBe(true);
  });
});
