// Plenarprotokolle des Deutschen Bundestages (scripts/works/de/plenarprotokolle-des-deutschen-bundestages.mjs): checks
// the built book file directly (public/books/plenarprotokolle-des-deutschen-bundestages.json), so it runs before the
// work is in the catalog, and compares it with the module's reading of the Bundestag's pinned XML in .cache/bundestag
// (that suite is skipped when the ZIPs are not cached). Rebuild with
//   node scripts/build-books.mjs --only=plenarprotokolle-des-deutschen-bundestages --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, as the cut parted them (a line
// break where a line starts, a space inside a line), so the checks on a section's text compare letters and figures.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const ID = "plenarprotokolle-des-deutschen-bundestages";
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
const AS_CUT = 7357;

type Line = { text: string; note: boolean };
type Paragraph = { kind: string; text: string };
type Turn = { speaker: string; paragraphs: Paragraph[] };
type Section = { id: string; label: string; lines: Line[]; turns: number; lists: number[]; dropped: { kind: string; text: string }[]; stats: Record<string, number> };
type Unit = { section: string; text: string; joinBefore?: string; opens?: string; closes?: string };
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
    joiner?: string;
    books: { title: string; load: () => Promise<Section[]>; units: (sections: Section[], helpers: Helpers) => Unit[] }[];
  };
  SITTINGS: { id: string; label: string }[];
  ERRATA: Record<string, [string, string, number?][]>;
  LOST_HYPHENS: Record<string, [string, string, number?][]>;
  CK_BREAKS: Record<string, [string, string, number?][]>;
  SPEAKERS: Record<string, { unlisted: string[]; silent: string[] }>;
  ABBREVIATION_END: RegExp;
  printedTypography: (text: string, where?: string) => { text: string; stats: Record<string, number> };
  contentsSpeakers: (contents: string) => Set<string>;
  sittingSection: (id: string) => Promise<Section>;
  readSitting: (id: string) => Promise<{ spoken: string; dropped: { text: string }[] }>;
  withoutRollCalls: (turns: Turn[]) => { turns: Turn[]; lists: { lines: number }[] };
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
const { endsComplete } = await importScript<{ endsComplete: (text: string, lang: string) => boolean }>("lib/corpus-rules.mjs");
/** The units helpers a German work module gets from the build (chunkHelpers in scripts/build-books.mjs). */
const helpers: Helpers = {
  lang: "de",
  splitSentences: (text: string, options: Options = {}) => splitSentences(text, { lang: "de", ...options }),
  groupProse: (paragraphs: string[], options: Options = {}) => groupProse(paragraphs, { quoteStyle: detectQuoteStyle(paragraphs.join(" ")), lang: "de", ...options }),
  detectQuoteStyle,
};
/** True when `passages` are the units in order, some neighbours of a section joined as the reviews join them (joinUnits). */
const joinedFrom = (units: Unit[], passages: string[]) => {
  let at = 0;
  const runs = passages.every((text) => {
    let block: Unit | undefined = units[at];
    for (let end = at + 1; block && block.text.length <= text.length; end++) {
      if (block.text === text) {
        at = end;
        return true;
      }
      block = end < units.length && units[end].section === block.section ? joinUnits(block, units[end], " ", "de") : undefined;
    }
    return false;
  });
  return runs && at === units.length;
};

describe("Plenarprotokolle des Deutschen Bundestages (plenarprotokolle-des-deutschen-bundestages)", () => {
  it("is one book, a section per sitting in date order, labelled as the page head names it", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Plenarprotokolle des Deutschen Bundestages"]);
    expect(labels).toEqual([
      "1. Wahlperiode, 1. Sitzung, Bonn, 7. September 1949",
      "1. Wahlperiode, 5. Sitzung, Bonn, 20. September 1949",
      "1. Wahlperiode, 6. Sitzung, Bonn, 21. September 1949",
      "2. Wahlperiode, 132. Sitzung, Bonn, 6. März 1956",
      "6. Wahlperiode, 183. Sitzung, Bonn, 27. April 1972",
      "6. Wahlperiode, 187. Sitzung, Bonn, 17. Mai 1972",
      "11. Wahlperiode, 228. Sitzung, Berlin, 4. Oktober 1990",
      "12. Wahlperiode, 34. Sitzung, Bonn, 20. Juni 1991",
    ]);
    // The reviews may join passages, never under 40% of those as cut.
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("gives its metadata in German, credits the Bundestag and says the source was machine-read", async () => {
    const work = (await loadModule()).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Plenarprotokolle des Deutschen Bundestages",
      englishTitle: "Plenary Records of the German Bundestag",
      language: "de",
      author: "Deutscher Bundestag",
      category: "history-documents",
      yearLabel: "1949–1991",
      caution: "machine-read",
    });
    expect(work.description).toBe(
      "Acht Sitzungen des Bundestages im Wortlaut des Stenographischen Berichts, von der Eröffnung durch Paul Löbe und Adenauers erster Regierungserklärung über die Wehrverfassung, das Misstrauensvotum gegen Willy Brandt und die Ostverträge bis zur ersten gesamtdeutschen Sitzung im Reichstag und der Entscheidung für Berlin.",
    );
    expect(work.credit).toEqual({ text: "Deutscher Bundestag, Plenarprotokolle (Stenographische Berichte)", url: "https://www.bundestag.de/services/opendata" });
    expect(work.credit!.text).not.toMatch(/^Source/);
    expect(work.joiner).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(book.books);
  });

  it("opens each sitting on its opening and closes it on the closing note", () => {
    expect(texts[0]).toBe(
      "Die Sitzung wird um 16 Uhr 5 Minuten eingeleitet mit der Ouvertüre „Weihe des Hauses“, Opus 124 von Ludwig van Beethoven.\nAlterspräsident Löbe: Meine Damen und Herren! Abgeordnete des Deutschen Bundestags! Nach einem alten Brauch wird die erste Sitzung eines neuen Parlaments durch das an Jahren älteste Mitglied des Hauses eröffnet.",
    );
    expect(texts.at(-1)).toBe("Ich schließe damit unsere Sitzung und berufe den Deutschen Bundestag wieder für Freitag, den 21. Juni 1991, 9 Uhr ein.\nUnd jetzt wird gefeiert!\n(Schluß der Sitzung: 21.49 Uhr)");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    const openings = ["Die Sitzung wird um 16 Uhr 5 Minuten", "Die Sitzung wird um 14 Uhr 13 Minuten", "Die Sitzung wird um 14 Uhr 21 Minuten", "Die Sitzung wird um 11 Uhr", "Beginn: 10.00 Uhr", "Beginn: 14.00 Uhr", "Beginn: 10.00 Uhr", "Beginn: 10.00 Uhr"];
    labels.forEach((label, i) => {
      expect(sectionText(i).startsWith(openings[i]), label).toBe(true);
      expect(sectionText(i), label).toMatch(/\n\(Schluß der Sitzung: [^)\n]+\)$/);
      expect(sectionText(i).match(/\(Schluß der Sitzung/g), label).toHaveLength(1);
    });
  });

  it("opens every turn with its speaker's label as printed, the misread ones put right", () => {
    expect(all).toContain("\nPräsident Dr. Köhler: Danke schön!");
    expect(all).toContain("\nDr. Adenauer, Bundeskanzler: Meine Damen und Herren!");
    expect(all).toContain("\nDr. Schumacher (SPD): Meine Damen und Herren! Die Erklärung der Bundesregierung");
    expect(all).toContain("\nBrandt, Bundeskanzler (von den Regierungsparteien mit Beifall begrüßt): ");
    expect(all).toContain("\nHaar, Parlamentarischer Staatssekretär beim Bundesminister für Verkehr und für das Post- und Fernmeldewesen: Nach Eingang");
    expect(all).toContain("\nDr. Schiller, Bundesminister für Wirtschaft und Finanzen: Herr Präsident! Meine sehr verehrten Damen und Herren!");
    expect(all).toContain("\nHans Wallow (SPD) (überreicht dem Präsidenten sein Redemanuskript):\n(Heiterkeit und Beifall)\nHerr Präsident!");
    expect(all).not.toMatch(/Alterspräsident Labe|'Dr\. Schmitt|und l Finanzen|Funcke;/);
    // The print's own slips in a label stay.
    expect(all).toContain("\nDasch, (CDU/CSU): ");
  });

  it("leaves out the contents, the page and running heads, the footnotes, the Anlagen and the roll-call lists", () => {
    expect(all).not.toMatch(/Deutscher Bundestag —|Wahlperiode —|Inhalt:|\*\)|\* \)|Siehe Anlage|Stehe Anlage|Liste der (?:beurlaubten|entschuldigten) Abgeordneten/);
    expect(all).not.toMatch(/^(?:\(Dr\. Schumacher\)|\(Alterspräsident Löbe\)|Präsident von Hassel)$/m);
    expect(all).not.toMatch(/Endgültiges Ergebnis|^Ergebnis:$|^Enthaltungen$|^Ja$|^Nein$/m);
    // The chair reads the result out, and that stays.
    expect(all).toContain("496 uneingeschränkt stimmberechtigte Abgeordnete haben ihre Stimme abgegeben.");
    expect(all).toContain("\nDamit ist der Antrag abgelehnt.");
  });

  it("puts right the misreadings read on the page images and sets the print's typography", () => {
    for (const misread of ["Funkte", "unid", "bitonalen", "Allier-ten", "NotwendickPit", "Bundepräsident", "Desnotie", "GrundBesetz", "Berner-kung", "Tolleginnen", "Iden besten", "damm,"]) {
      expect(all, misread).not.toContain(misread);
    }
    expect(all).toContain("diese beiden Punkte miteinander");
    expect(all).toContain("eine absolute Notwendigkeit für uns sein.");
    expect(all).toContain("Graf von Spreti sein Mandat");
    expect(all).toContain("Kollegen Dr. Gille, daß");
    expect(all).toContain("Müller-Hermann");
    expect(all).toContain("Schrecken");
    expect(all).not.toMatch(/MüllerHermann|StalinÄra|Schrekken|Blokkade|S p r e t i|u n d Freiheit|V o r ?s i/);
    // The print's own slips stay.
    for (const printed of ["Wir treten numehr in die", "um daran wieder anzuküpfen", "europäischen Reealitäten anzuerkennen", "um die Zunkunft Deutschlands", "zwischen unseren- beiden Völkern"]) expect(all, printed).toContain(printed);
    // „ closes with “, an apostrophe inside a word is ’, and nothing straight is left.
    expect(all).not.toMatch(/["'`_•]/);
    expect(all).toContain("Vor Tisch las man’s anders!");
    expect(all).toContain("(Vorsitz: Vizepräsident Frau Funcke)");
    for (const text of texts) expect((text.match(/„/g) ?? []).length, text.slice(0, 80)).toBe((text.match(/[“]/g) ?? []).length);
  });

  it("ends passages where a sentence or a note ends, never on an abbreviation, and keeps every note whole", async () => {
    const { ABBREVIATION_END } = await loadModule();
    const open = texts.filter((text) => !endsComplete(text, "de"));
    expect(open.length / AS_CUT).toBeLessThanOrEqual(0.005);
    expect(texts.filter((text) => ABBREVIATION_END.test(text)).map((t) => t.slice(-20))).toEqual(["der Altsparer aller Art.", "grundsätzlicher Art.", "e patriotischer Art."].map((t) => t.slice(-20)));
    // No passage parts a note on the room: its brackets pair in every passage that opens one.
    for (const text of texts) {
      for (const line of text.split("\n")) if (line.startsWith("(") && !/^\(\w{1,3}\) /.test(line)) expect(line, line.slice(0, 60)).toMatch(/\)$/);
    }
  });

  it("keeps passages to a card's length and repeats none", () => {
    for (const text of texts) {
      expect(text.length).toBeGreaterThanOrEqual(42);
      expect(text.length).toBeLessThanOrEqual(683);
      expect(text).not.toMatch(/^\s|\s$|\n\s|\s\n| {2}/);
    }
    const key = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    expect(new Set(texts.map(key)).size).toBe(texts.length);
  });

  it("sets the print's typography and refuses a closing mark with none open", async () => {
    const { printedTypography } = await loadModule();
    expect(printedTypography('Er sagte: ,,Ja" und der CDU/ CSU geht\'s (V o r sitz : X)').text).toBe("Er sagte: „Ja“ und der CDU/CSU geht’s (Vorsitz: X)");
    expect(() => printedTypography('zu" offen')).toThrow(/closing mark with no „ open/);
    expect(() => printedTypography("ein 'Wort")).toThrow(/apostrophe that is not inside a word/);
  });
});

const cached = existsSync(new URL("../../../.cache/bundestag/pp12.zip", import.meta.url));

describe.skipIf(!cached)("plenarprotokolle-des-deutschen-bundestages against the Bundestag's XML", () => {
  it("checks every sitting's speakers against its table of contents and counts what it leaves out", async () => {
    const module = await loadModule();
    const sections = await Promise.all(module.SITTINGS.map(({ id }) => module.sittingSection(id)));
    expect(sections.map((s) => s.label)).toEqual(labels);
    expect(sections.map((s) => s.turns)).toEqual([24, 37, 21, 100, 254, 39, 155, 267]);
    expect(sections.map((s) => s.lists)).toEqual([[], [], [], [], [], [336, 327, 328], [], [438, 424, 445]]);
    const dropped: Record<string, number> = {};
    for (const s of sections) for (const d of s.dropped) dropped[d.kind] = (dropped[d.kind] ?? 0) + 1;
    expect(dropped).toEqual({ "page-head": 256, "running-head": 302, footnote: 35 });
    const stats: Record<string, number> = {};
    for (const s of sections) for (const [k, v] of Object.entries(s.stats)) stats[k] = (stats[k] ?? 0) + v;
    expect(stats).toEqual({ slashes: 14, chairs: 10, openings: 3, closings: 347, apostrophes: 6 });
    expect(Object.values(module.ERRATA).flat()).toHaveLength(83);
    expect(Object.values(module.LOST_HYPHENS).flat().reduce((n, [, , k]) => n + (k ?? 1), 0)).toBe(37);
    expect(Object.values(module.CK_BREAKS).flat().reduce((n, [, , k]) => n + (k ?? 1), 0)).toBe(18);
  });

  it("keeps every word of each sitting's spoken part, in order, but what it leaves out", async () => {
    const module = await loadModule();
    for (const [i, { id }] of module.SITTINGS.entries()) {
      const section = await module.sittingSection(id);
      const lines = letters(section.lines.map((l) => l.text).join("\n"));
      // The book holds the module's lines, the reviews' joins aside.
      expect(letters(sectionText(i)), id).toBe(lines);
      // And the lines are the record's spoken part (with the errata), its words in order, but for the page heads,
      // running heads and footnotes the reader drops and the roll-call lists, and the labels' colons aside.
      const { spoken, dropped } = await module.readSitting(id);
      const source = letters(spoken);
      let at = 0;
      let missing = -1;
      for (let k = 0; k < lines.length && missing < 0; k++) {
        at = source.indexOf(lines[k], at);
        if (at < 0) missing = k;
        else at++;
      }
      expect(missing < 0 ? null : lines.slice(missing, missing + 40), `${id}: letters of the lines that the record does not have in order`).toBeNull();
      const left = source.length - lines.length;
      const droppedLetters = letters(dropped.map((d) => d.text).join(""));
      expect(left, id).toBeGreaterThanOrEqual(droppedLetters.length);
      if (!section.lists.length) expect(left, id).toBe(droppedLetters.length);
    }
  });

  it("gives the passages the module groups, in order, as cut or as the reviews join them", async () => {
    const module = await loadModule();
    const [only] = module.default.books;
    const units = only.units(await only.load(), helpers);
    expect(units).toHaveLength(AS_CUT);
    expect(joinedFrom(units, texts)).toBe(true);
  });
});
