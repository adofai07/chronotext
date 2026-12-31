// Das Grundgesetz und die Verfassungen von 1867 und 1919 (scripts/works/de/grundgesetz-und-verfassungen.mjs): checks the
// built book file directly (public/books/grundgesetz-und-verfassungen.json), so it runs before the work is in the
// catalog, and compares it with the sources: the Grundgesetz's and the WRV's pinned builds from gesetze-im-internet.de
// in .cache/gii, and the two pages of de.wikisource in .cache/wsdump, read here without the module's reader (those
// suites are skipped when the sources are not cached). Rebuild with
//   node scripts/build-books.mjs --only=grundgesetz-und-verfassungen --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, as the cut parted them, so the
// checks on a section's text join its passages with a line break and compare letters.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const ID = "grundgesetz-und-verfassungen";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const labels = book.sections.map(([, label]) => label);
const BOOKS = ["Grundgesetz für die Bundesrepublik Deutschland", "Verfassung des Norddeutschen Bundes (1867)", "Verfassung des Deutschen Reichs (1919)"];
/** The text of a section: its passages joined with line breaks. */
const sectionText = (index: number) =>
  book.passages
    .filter(([section]) => section === index)
    .map(([, , text]) => text)
    .join("\n");
/** The text of a book: its sections' passages joined with line breaks. */
const bookText = (index: number) =>
  book.passages
    .filter(([section]) => book.sections[section][0] === index)
    .map(([, , text]) => text)
    .join("\n");
/** The labels of a book's sections. */
const bookLabels = (index: number) => book.sections.filter(([b]) => b === index).map(([, label]) => label);
/** What is compared with the sources: letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** Passages as cut, before any review. */
const AS_CUT = 863;

type Block = { headings: string[]; lines: string[] };
type Section = { book: string; label: string; blocks: Block[] };
type Unit = { book: string; section: string; text: string; joinBefore?: string };
type Helpers = { lang: string; splitSentences: unknown; groupProse: unknown; detectQuoteStyle: unknown };
type Spec = { year: number; title: string; page: string; revid: number; sha256: string; errata: [string, string, number?][]; regroup: [string[], string[] | "join"][] };
type Module = {
  default: Record<string, unknown> & {
    description: string;
    credit?: { text: string; url?: string };
    caution?: string;
    books: { title: string; load: () => Promise<Section[]>; units: (sections: Section[], helpers: Helpers) => Unit[] }[];
  };
  CONSTITUTIONS: Spec[];
  GG_BUILD: { abbrev: string; builddate: string; sha256: string };
  WRV_BUILD: { abbrev: string; builddate: string; sha256: string };
  GG_COUNTS: Record<string, number>;
  CUT_LIMIT: number;
  START_LIMIT: number;
  PASSAGE_END: RegExp;
  ABBREVIATION_END: RegExp;
  ggSections: () => Promise<Section[]>;
  constitutionBook: (spec: Spec) => Promise<Section[]>;
  constitutionWikitext: (spec: Spec) => Promise<string>;
  regroupLines: (lines: { kind: string; text: string }[], regroup: Spec["regroup"]) => { kind: string; text: string }[];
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
      block = end < units.length && units[end].section === block.section && units[end].book === block.book ? joinUnits(block, units[end], "\n", "de") : undefined;
    }
    return false;
  });
  return runs && at === units.length;
};
/** The numbers of a text's article lines, in order: "Art. 12a" (the Grundgesetz), "Artikel 6." (1867), "Artikel 6" (1919). */
const articleNumbers = (text: string, line: RegExp) =>
  text
    .split("\n")
    .map((l) => line.exec(l)?.[1])
    .filter((n): n is string => Boolean(n))
    .map(Number);

describe("Das Grundgesetz und die Verfassungen von 1867 und 1919 (grundgesetz-und-verfassungen)", () => {
  it("is three books: the Grundgesetz, then the constitutions of 1867 and 1919, a section per Abschnitt", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(BOOKS);
    expect(bookLabels(0)).toEqual([
      "Eingangsformel und Präambel",
      "I. Die Grundrechte",
      "II. Der Bund und die Länder",
      "III. Der Bundestag",
      "IV. Der Bundesrat",
      "IV a. Gemeinsamer Ausschuß",
      "V. Der Bundespräsident",
      "VI. Die Bundesregierung",
      "VII. Die Gesetzgebung des Bundes",
      "VIII. Die Ausführung der Bundesgesetze und die Bundesverwaltung",
      "VIIIa. Gemeinschaftsaufgaben, Verwaltungszusammenarbeit",
      "IX. Die Rechtsprechung",
      "X. Das Finanzwesen",
      "X a. Verteidigungsfall",
      "XI. Übergangs- und Schlußbestimmungen",
      "Artikel 136, 137, 138, 139 und 141 der deutschen Verfassung vom 11. August 1919",
    ]);
    expect(bookLabels(1)).toEqual([
      "Publikandum",
      "Präambel",
      "I. Bundesgebiet",
      "II. Bundesgesetzgebung",
      "III. Bundesrath",
      "IV. Bundespräsidium",
      "V. Reichstag",
      "VI. Zoll- und Handelswesen",
      "VII. Eisenbahnwesen",
      "VIII. Post- und Telegraphenwesen",
      "IX. Marine und Schiffahrt",
      "X. Konsulatwesen",
      "XI. Bundes-Kriegswesen",
      "XII. Bundesfinanzen",
      "XIII. Schlichtung von Streitigkeiten und Strafbestimmungen",
      "XIV. Allgemeine Bestimmung",
      "XV. Verhältniß zu den Süddeutschen Staaten",
    ]);
    expect(bookLabels(2)).toEqual([
      "Präambel",
      "Erster Hauptteil, Erster Abschnitt: Reich und Länder",
      "Erster Hauptteil, Zweiter Abschnitt: Der Reichstag",
      "Erster Hauptteil, Dritter Abschnitt: Der Reichspräsident und die Reichsregierung",
      "Erster Hauptteil, Vierter Abschnitt: Der Reichsrat",
      "Erster Hauptteil, Fünfter Abschnitt: Die Reichsgesetzgebung",
      "Erster Hauptteil, Sechster Abschnitt: Die Reichsverwaltung",
      "Erster Hauptteil, Siebenter Abschnitt: Die Rechtspflege",
      "Zweiter Hauptteil, Erster Abschnitt: Die Einzelperson",
      "Zweiter Hauptteil, Zweiter Abschnitt: Das Gemeinschaftsleben",
      "Zweiter Hauptteil, Dritter Abschnitt: Religion und Religionsgesellschaften",
      "Zweiter Hauptteil, Vierter Abschnitt: Bildung und Schule",
      "Zweiter Hauptteil, Fünfter Abschnitt: Das Wirtschaftsleben",
      "Übergangs- und Schlußbestimmungen",
    ]);
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("gives its metadata in German, and credits gesetze-im-internet.de for the Grundgesetz", async () => {
    const work = (await loadModule()).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Das Grundgesetz und die Verfassungen von 1867 und 1919",
      englishTitle: "The Basic Law and the German Constitutions of 1867 and 1919",
      language: "de",
      author: "Deutschland",
      category: "history-documents",
      yearLabel: "1867–1949",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Das Grundgesetz für die Bundesrepublik Deutschland in seiner geltenden Fassung, mit den Artikeln der Weimarer Verfassung, die es übernimmt, und die Verfassungen des Norddeutschen Bundes von 1867 und des Deutschen Reichs von 1919, jede vom Eingang bis zu den Unterschriften.",
    );
    expect(work.credit).toEqual({ text: "gesetze-im-internet.de (Grundgesetz)", url: "https://www.gesetze-im-internet.de/gg/" });
    // The Grundgesetz is born digital; the 1867 transcription was read against every page of the scan, and the 1919
    // one measured within the bar: no caution.
    expect(work.caution).toBeUndefined();
  });

  it("gives the Grundgesetz from its Eingangsformel to Art. 146, then the five articles of 1919 it makes its own", () => {
    const gg = bookText(0);
    expect(gg.startsWith("Eingangsformel\nDer Parlamentarische Rat hat am 23. Mai 1949 in Bonn am Rhein in öffentlicher Sitzung festgestellt,")).toBe(true);
    expect(gg).toContain("\nPräambel\nIm Bewußtsein seiner Verantwortung vor Gott und den Menschen,\nvon dem Willen beseelt,");
    expect(gg).toContain("I. Die Grundrechte\nArt. 1\n(1) Die Würde des Menschen ist unantastbar. Sie zu achten und zu schützen ist Verpflichtung aller staatlichen Gewalt.");
    // Its 198 articles in force, the lettered ones among them; an article's title, where GII gives one, on its line.
    const numbers = articleNumbers(gg, /^Art\. (\d+)[a-z]?(?: (?!WRV$)\S.*)?$/);
    expect(numbers[0]).toBe(1);
    expect(numbers.at(-1)).toBe(146);
    expect(numbers.every((n, i) => i === 0 || n >= numbers[i - 1])).toBe(true);
    expect(numbers).toHaveLength(198);
    expect(gg).toContain("\nArt. 45d Parlamentarisches Kontrollgremium\n");
    expect(gg).toContain("\nArt. 146\nDieses Grundgesetz, das nach Vollendung der Einheit und Freiheit Deutschlands für das gesamte deutsche Volk gilt, verliert seine Gültigkeit an dem Tage, an dem eine Verfassung in Kraft tritt, die von dem deutschen Volke in freier Entscheidung beschlossen worden ist.");
    // The articles of 1919 that Art. 140 makes part of the Grundgesetz, after Art. 146, from GII's WRV file.
    expect(gg.split("\n").filter((line) => / WRV$/.test(line))).toEqual(["Art. 136 WRV", "Art. 137 WRV", "Art. 138 WRV", "Art. 139 WRV", "Art. 141 WRV"]);
    expect(sectionText(15).startsWith("Art. 136 WRV\n(1) Die bürgerlichen und staatsbürgerlichen Rechte und Pflichten werden durch die Ausübung der Religionsfreiheit weder bedingt noch beschränkt.")).toBe(true);
    // Repealed articles, the Anhang EV and juris's notes are left out; the oath keeps the print's quotation marks.
    expect(gg).not.toMatch(/weggefallen\)|Anhang EV|EinigVtr|\+\+\+|^Art\. (?:49|59a|74a|75|142a)$/m);
    expect(gg).toContain("„Ich schwöre, daß ich meine Kraft dem Wohle des deutschen Volkes widmen,");
    expect(gg).toContain("„Befreiung des deutschen Volkes vom Nationalsozialismus und Militarismus“");
    expect(gg).not.toMatch(/["']/);
  });

  it("gives the constitution of 1867 from the Publikandum to its signatures, the scan's readings set for the transcription's slips", () => {
    const text = bookText(1);
    expect(text.startsWith("Wir Wilhelm, von Gottes Gnaden König von Preußen etc.\nthun kund und fügen hiermit im Namen des Norddeutschen Bundes zu wissen:\nNachdem die Verfassung des Norddeutschen Bundes von Uns,")).toBe(true);
    expect(text).toContain("ist dieselbe in dem ganzen Umfange des Norddeutschen Bundesgebietes, wie folgt:\nVerfassung des Norddeutschen Bundes.\nSeine Majestät der König von Preußen,");
    expect(text).toContain("Dieser Bund wird den Namen des Norddeutschen führen und wird nachstehende Verfassung haben.\nI. Bundesgebiet.\nArtikel 1.\nDas Bundesgebiet besteht aus den Staaten Preußen mit Lauenburg,");
    const numbers = articleNumbers(text, /^Artikel (\d+)\.$/);
    expect(numbers).toEqual(Array.from({ length: 79 }, (_, i) => i + 1));
    // Art. 6: the votes of the Bundesrath, the print's table a line per state.
    expect(text).toContain("so daß Preußen mit den ehemaligen Stimmen von Hannover, Kurhessen, Holstein, Nassau und Frankfurt 17 Stimmen führt,\nSachsen 4\nHessen 1\n");
    expect(text).toContain("\nReuß ält. Linie 1\nReuß jüng. Linie 1\n");
    expect(text).toContain("\nHamburg 1\nSumma 43.\nArtikel 7.");
    expect(text.endsWith("auf den Vorschlag des Bundespräsidiums im Wege der Bundesgesetzgebung.\nunter dem 25. Juni d. J. verkündet worden und hat am 1. Juli d. J. die Gesetzeskraft erlangt.\nIndem Wir dies hiermit zur öffentlichen Kenntniß bringen, übernehmen Wir die Uns durch die Verfassung des Norddeutschen Bundes übertragenen Rechte, Befugnisse und Pflichten für Uns und Unsere Nachfolger in der Krone Preußen.\nWir befehlen, dieses Publikandum durch das Bundesgesetzblatt des Norddeutschen Bundes zu veröffentlichen.\nUrkundlich unter Unserer Höchsteigenhändigen Unterschrift und beigedrucktem Königlichen Insiegel.\nGegeben Bad Ems, den 26. Juli 1867.\n(L. S.) Wilhelm.\nGr. v. Bismarck-Schönhausen.")).toBe(true);
    // The Gesetzblatt's heading of the act and Wikisource's furniture are left out.
    expect(text).not.toMatch(/\(Nr\. 1\.\)|Gesetzestext|BEARBEITUNGSSTAND|Kategorie|\{\{|\}\}|\[\[|<[a-z]/);
    // The scan's readings where the transcription departed from it (a sample of the errata).
    expect(text).toContain("Sachsen-Meiningen, Sachsen-Altenburg");
    expect(text).toContain("Ohne Genehmigung des Reichstages kann kein Mitglied desselben");
    expect(text).toContain("Der Reichstag beschließt nach absoluter Stimmenmehrheit.");
    expect(text).toContain("Die Mitglieder des Reichstages sind Vertreter des gesammten Volkes");
    expect(text).toContain("in den Zollausschlüssen zur Sicherung der gemeinschaftlichen Zollgrenze");
    expect(text).toContain("Nach Ablauf der acht Jahre hört jede Unterscheidung auf, und fließen die Postüberschüsse in ungetheilter Aufrechnung nach dem in Artikel 49. enthaltenen Grundsatz der Bundeskasse zu.");
    expect(text).toContain("Wenn in einem Bundesstaate der Fall einer Justizverweigerung eintritt,");
    expect(text).toContain("dem stehenden Heere — und zwar die ersten drei Jahre bei den Fahnen, die letzten vier Jahre in der Reserve — und");
    expect(text).not.toMatch(/Meinigen|keine Mitglied|Bundesgesetzblatt der Norddeutschen|Konsulatswesen|eine Kontingents|–/);
  });

  it("gives the constitution of 1919 from its preamble to its signatures, its headings as the print sets them", () => {
    const text = bookText(2);
    expect(text.startsWith("Das Deutsche Volk, einig in seinen Stämmen und von dem Willen beseelt, sein Reich in Freiheit und Gerechtigkeit zu erneuen und zu festigen,")).toBe(true);
    expect(text).toContain("hat sich diese Verfassung gegeben.\nErster Hauptteil\nAufbau und Aufgaben des Reichs\nErster Abschnitt\nReich und Länder\nArtikel 1\nDas Deutsche Reich ist eine Republik.\nDie Staatsgewalt geht vom Volke aus.");
    const numbers = articleNumbers(text, /^Artikel (\d+)$/);
    expect(numbers).toEqual(Array.from({ length: 181 }, (_, i) => i + 1));
    expect(text).toContain("\nZweiter Hauptteil\nGrundrechte und Grundpflichten der Deutschen\nErster Abschnitt\nDie Einzelperson\nArtikel 109\n");
    expect(text).toContain("ist ausschließlich Sache des Reichs.\nÜbergangs- und Schlußbestimmungen\nArtikel 166\n");
    // The official corrigenda the transcription follows, its editors' notes on them left out.
    expect(text).toContain("Sie können wider ihren Willen nur kraft richterlicher Entscheidung");
    expect(text).not.toMatch(/Vorlage:|Druckfehler|Datei:|<ref|\(Nr\. 6982\)/);
    expect(text.endsWith("Sie tritt mit dem Tage ihrer Verkündung in Kraft.\nSchwarzburg, den 11. August 1919.\nDer Reichspräsident\nEbert\nDas Reichsministerium\nBauer\nErzberger\nHermann Müller\nDr. David\nNoske\nSchmidt\nSchlicke\nGiesberts\nDr. Mayer\nDr. Bell")).toBe(true);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("sets each heading on a line of its own, never at the end of a passage", () => {
    for (const text of texts) {
      const last = text.split("\n").at(-1)!;
      expect(/^(?:Art\. \d+[a-z]?(?: WRV)?|Artikel \d+\.?|[IVX]+ ?[a-z]?\. \S.*|\S+ Hauptteil|\S+ Abschnitt|Präambel|Eingangsformel)$/.test(last), last).toBe(false);
      expect(text).not.toMatch(/^\s|\s$|\n\s|\s\n| {2}/);
    }
  });

  it("ends passages where a sentence, a clause or an item ends, but for the longest periods, and on no abbreviation", async () => {
    const { PASSAGE_END, ABBREVIATION_END, CUT_LIMIT, START_LIMIT } = await loadModule();
    const open = texts.filter((text) => !PASSAGE_END.test(text));
    expect(CUT_LIMIT).toBe(0.007);
    expect(open.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    const lower = texts.filter((text) => /^\p{Ll}/u.test(text) && !/^\p{Ll}{1,3}\) /u.test(text));
    expect(START_LIMIT).toBe(0.006);
    expect(lower.length / AS_CUT).toBeLessThanOrEqual(START_LIMIT);
    expect(texts.filter((text) => ABBREVIATION_END.test(text))).toEqual([]);
    // The signatures of 1919 close the last passage, the print setting no stop after them.
    expect(PASSAGE_END.test(texts.at(-1)!)).toBe(true);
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

const giiCached = existsSync(new URL("../../../.cache/gii/gg-20260506174650.zip", import.meta.url)) && existsSync(new URL("../../../.cache/gii/wrv-20120625152447.zip", import.meta.url));
const wsCached = existsSync(new URL("../../../.cache/wsdump/dewikisource-20261201-pages-articles-multistream-index.txt.bz2", import.meta.url));

describe.skipIf(!giiCached)("grundgesetz-und-verfassungen against the cached GII builds", () => {
  it("keeps every line of the Grundgesetz and the five WRV articles the module reads, section by section", async () => {
    const module = await loadModule();
    expect(module.GG_BUILD).toEqual({ abbrev: "gg", builddate: "20260506174650", sha256: "68b3a55f7d63d0315d5f6e41a6236088c1129c356b32235ba63baeb3b10ad42c" });
    expect(module.WRV_BUILD).toEqual({ abbrev: "wrv", builddate: "20120625152447", sha256: "6f8b832a021a8f92cd6e0c12561ae60529a6ab1e047644d9f1d8ed0206150acd" });
    const sections = await module.ggSections();
    expect(module.GG_COUNTS).toEqual({ repealed: 4, repealedLines: 3, placeholders: 0, emptyHeadings: 0, articles: 205, sections: 16 });
    expect(sections.map((section) => section.label)).toEqual(bookLabels(0));
    sections.forEach((section, i) => {
      const lines = section.blocks.flatMap((block) => [...block.headings, ...block.lines]);
      expect(letters(sectionText(i)), section.label).toBe(letters(lines.join("\n")));
    });
  });
});

describe.skipIf(!giiCached || !wsCached)("grundgesetz-und-verfassungen against all its sources", () => {
  it("gives the passages the module groups, in order, as cut or as the reviews join them", async () => {
    const module = await loadModule();
    const [only] = module.default.books;
    const units = only.units(await only.load(), helpers);
    expect(units).toHaveLength(AS_CUT);
    expect(joinedFrom(units, texts)).toBe(true);
  });
});

describe.skipIf(!wsCached)("grundgesetz-und-verfassungen against the de.wikisource dump", () => {
  /**
   * A page's words read without the module's reader: its wikitext at the pinned revision with the module's errata, the
   * header box, the editors' notes, the categories and the Gesetzblatt's heading of the act taken out, then markup,
   * templates and links stripped to their words.
   */
  const words = (wikitext: string) =>
    letters(
      wikitext
        .replace(/^\{\{Gesetzestext[\s\S]*?\n\s*\}\}\n/, "")
        .replace(/<ref>[\s\S]*?<\/ref>/g, "")
        .replace(/\[\[(?:Kategorie|[a-z]{2}):[^\]]*\]\]/g, "")
        .replace(/<small>[^<]*<\/small>/g, "")
        .replace(/^==\s*(?:Verfassung|Druckfehler-Berichtigung)\s*==$/gm, "")
        .replace(/\{\{(?:Seite|idt2?|Anker)\|[^}]*\}\}|\{\{(?:idt|BlockSatzStart|references)\}\}|__TOC__/g, " ")
        .replace(/\{\{SperrSchrift\|([^}]*)\}\}/g, "$1")
        .replace(/\[\[[^|\]]*\|([^\]]*)\]\]/g, "$1")
        .replace(/<[^>]+>|'''?|align=right|border="top"|style="[^"]*"|width=\s*\d+|cellpadding=\d|cellspacing=\d|border=\d/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/_{3,}/g, ""),
    );

  it("keeps every word of each page, in order, with the errata the scans called for and nothing else", async () => {
    const module = await loadModule();
    const { applyErrata } = await importScript<{ applyErrata: (text: string, entries: Spec["errata"], label?: string) => string }>("works/ko/_ko-text.mjs");
    for (const [i, spec] of module.CONSTITUTIONS.entries()) {
      const wikitext = await module.constitutionWikitext(spec);
      expect(bookText(i + 1).length, spec.title).toBeGreaterThan(0);
      expect(letters(bookText(i + 1)), spec.title).toBe(words(applyErrata(wikitext, spec.errata)));
      for (const [from, to] of spec.errata) expect(to, from).not.toBe(from);
    }
  });

  it("pins each page's revision and wikitext", async () => {
    const module = await loadModule();
    expect(module.CONSTITUTIONS.map(({ year, page, revid }) => [year, page, revid])).toEqual([
      [1867, "Verfassung des Norddeutschen Bundes", 5108015],
      [1919, "Verfassung des Deutschen Reichs (1919)", 5098261],
    ]);
    const changed = { ...module.CONSTITUTIONS[0], sha256: "0".repeat(64) };
    await expect(module.constitutionWikitext(changed)).rejects.toThrow(/SHA-256/);
  });
});
