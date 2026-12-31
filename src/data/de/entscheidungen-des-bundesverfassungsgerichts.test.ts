// Entscheidungen des Bundesverfassungsgerichts (scripts/works/de/entscheidungen-des-bundesverfassungsgerichts.mjs):
// checks the built book file directly (public/books/entscheidungen-des-bundesverfassungsgerichts.json), so it runs
// before the work is in the catalog, and compares it with the court's pages vendored under scripts/sources/bverfg/,
// read with scripts/works/de/_bverfg.mjs. Rebuild with
//   node scripts/build-books.mjs --only=entscheidungen-des-bundesverfassungsgerichts --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, as the cut parted them (a line
// break where a line starts, a space inside a line), so the checks on a section's text compare letters and figures.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const ID = "entscheidungen-des-bundesverfassungsgerichts";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
/** The labels of a book's sections, by the book's index. */
const labelsOf = (bookIndex: number) => book.sections.filter(([b]) => b === bookIndex).map(([, label]) => label);
/** The text of a book's sections, its passages joined with line breaks. */
const bookText = (bookIndex: number) =>
  book.passages
    .filter(([section]) => book.sections[section][0] === bookIndex)
    .map(([, , text]) => text)
    .join("\n");
/** What is compared with the source: letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** Passages as cut, before any review. */
const AS_CUT = 6737;

type Block = { rn: number | null; kind: string; cls: string; text: string; label: string | null };
type Parts = { leitsaetze: Block[]; tenor: Block[]; gruende: Block[]; sondervoten: { title: string; blocks: Block[] }[] };
type Section = { label: string; lines: string[] };
type Decision = { key: string; sections: Section[]; left: string[]; marks: number };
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
    books: { title: string; load: () => Decision; units: (decision: Decision, helpers: Helpers) => Unit[] }[];
  };
  BOOKS: { key: string; title: string }[];
  CUT_LIMIT: number;
  START_LIMIT: number;
  ABBREVIATION_END: RegExp;
  ERRATA: Record<string, [string, string][]>;
  readDecision: (key: string) => Decision;
  prepareHtml: (html: string) => string;
  germanQuotes: (lines: string[], where: string) => { lines: string[]; marks: number };
};
type Reader = {
  DECISIONS: Record<string, { file: string; bverfge: string; sha256: string }>;
  decisionHtml: (key: string) => string;
  decisionBlocks: (html: string) => Block[];
  decisionParts: (blocks: Block[]) => Parts;
};
/** A script's module, imported by URL as the work modules are (the scripts carry no type declarations). */
const importScript = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(`../../../scripts/${path}`, import.meta.url).href)) as T;
const loadModule = () => importScript<Module>(`works/de/${ID}.mjs`);
const loadReader = () => importScript<Reader>("works/de/_bverfg.mjs");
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
/**
 * True when `passages` are the units in order, some neighbours of a section joined as the reviews join them, with what
 * the cut took out between them (a unit's own `joinBefore`, else a space; joinUnits).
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
      block = end < units.length && units[end].section === block.section ? joinUnits(block, units[end], " ", "de") : undefined;
    }
    return false;
  });
  return runs && at === units.length;
};

const TITLES = [
  "Elfes (1957)",
  "Lüth (1958)",
  "Volkszählung (1983)",
  "Soldaten sind Mörder (1995)",
  "Mauerschützen (1996)",
  "Luftsicherheitsgesetz (2006)",
  "Lissabon (2009)",
  "NPD-Verbot (2017)",
  "Klimaschutz (2021)",
];

describe("Entscheidungen des Bundesverfassungsgerichts (entscheidungen-des-bundesverfassungsgerichts)", () => {
  it("is nine books, one per decision in date order, each in its Leitsätze, Entscheidungsformel and the Gründe by their Gliederung", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(TITLES);
    expect(book.sections).toHaveLength(136);
    expect(book.books.map((_, i) => labelsOf(i).length)).toEqual([4, 7, 17, 16, 11, 15, 14, 33, 19]);
    for (const [i] of book.books.entries()) expect(labelsOf(i).slice(0, 2)).toEqual(["Leitsätze", "Entscheidungsformel"]);
    expect(labelsOf(0)).toEqual(["Leitsätze", "Entscheidungsformel", "Gründe, I.", "Gründe, II."]);
    expect(labelsOf(1)).toEqual(["Leitsätze", "Entscheidungsformel", "Gründe, A.", "Gründe, B. I.", "Gründe, B. II.", "Gründe, B. III.", "Gründe, B. IV."]);
    expect(labelsOf(3).at(-1)).toBe("Abweichende Meinung der Richterin Dr. Haas");
    expect(labelsOf(7).slice(-4)).toEqual(["Gründe, D. I.", "Gründe, D. II.", "Gründe, E.", "Gründe, F."]);
    expect(labelsOf(8).slice(-2)).toEqual(["Gründe, D. I.", "Gründe, D. II. und E."]);
    // Every section label is a known part, and none comes twice in a book.
    for (const [i] of book.books.entries()) {
      const labels = labelsOf(i);
      expect(new Set(labels).size).toBe(labels.length);
      for (const label of labels) expect(label).toMatch(/^(?:Leitsätze|Entscheidungsformel|Gründe, [A-H]\.(?: [IVX]+\.)?(?: und [A-H]\.)?|Gründe, [IVX]+\.|Abweichende Meinung der Richterin Dr\. Haas)$/);
    }
    // The reviews may join passages, never under 40% of those as cut.
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(book.sections.length - 1);
  });

  it("gives its metadata in German, with no caution and no credit (the dataset is CC0)", async () => {
    const work = (await loadModule()).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Entscheidungen des Bundesverfassungsgerichts",
      englishTitle: "Decisions of the Federal Constitutional Court of Germany",
      language: "de",
      author: "Bundesverfassungsgericht",
      category: "history-documents",
      yearLabel: "1957–2021",
    });
    expect(work.description).toBe(
      "Neun Entscheidungen, die das Verfassungsrecht der Bundesrepublik geprägt haben, von der allgemeinen Handlungsfreiheit im Elfes-Urteil über die Ausstrahlungswirkung der Grundrechte, die informationelle Selbstbestimmung, „Soldaten sind Mörder“, die Mauerschützen, den Abschuss entführter Flugzeuge, den Vertrag von Lissabon und das NPD-Verbotsverfahren bis zum Klimaschutz.",
    );
    expect(work.caution).toBeUndefined();
    expect(work.credit).toBeUndefined();
    // Passages are joined with a space where a cut fell inside a line; a cut between lines records its line break.
    expect(work.joiner).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(TITLES);
  });

  it("opens on Elfes's first Leitsatz, gives each decision's Leitsätze and Tenor, and closes on Klimaschutz's vote", () => {
    expect(texts[0].startsWith("1. Art. 11 GG betrifft nicht die Ausreisefreiheit.\n2. Die Ausreisefreiheit ist als Ausfluß der allgemeinen Handlungsfreiheit durch Art. 2 Abs. 1 GG innerhalb der Schranken der verfassungsmäßigen Ordnung gewährleistet.")).toBe(true);
    expect(texts.at(-1)).toBe("Die Auslagenentscheidung beruht auf § 34a Abs. 2 und 3 BVerfGG.\nDiese Entscheidung ist einstimmig ergangen.");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The numbers the page shows before a Leitsatz or a line of the Tenor, where the court sets them in a numbered list.
    expect(bookText(1).startsWith("1. Die Grundrechte sind in erster Linie Abwehrrechte des Bürgers gegen den Staat;")).toBe(true);
    expect(bookText(6)).toContain("\n4. a) Das Gesetz über die Ausweitung und Stärkung der Rechte des Bundestages");
    expect(bookText(6)).toContain("Integrationsverantwortung) und gegebenenfalls in einem verfassungsgerichtlichen Verfahren eingefordert werden kann.\nb) Ein Gesetz im Sinne des Art. 23 Abs. 1 Satz 2 GG");
    // Where the list shows none (Elfes's Tenor), none is added.
    expect(bookText(0)).toContain("\nDie Verfassungsbeschwerde wird zurückgewiesen.\nVon Rechts wegen\n");
    expect(bookText(3)).toContain("Zum Verhältnis von Meinungsfreiheit und Ehrenschutz bei Kollektivurteilen über Soldaten.\n1. Das Urteil des Amtsgerichts Ansbach");
    expect(bookText(7)).toContain("\n2. Die Anträge des Antragstellers werden zurückgewiesen.\n3. Der Antrag der Antragsgegnerin auf Erstattung ihrer notwendigen Auslagen wird abgelehnt.\n");
  });

  it("leaves out the Rubrum, the Leitsätze' heading lines, the Gliederung, the headings, the signatures and the tables", () => {
    expect(all).not.toMatch(/IM NAMEN DES VOLKES|Im Namen des Volkes\n|^BUNDESVERFASSUNGSGERICHT$|Urkundsbeamtin|für Recht erkannt:|^Leitsätze$|L e i t s|zum Urteil des Ersten Senats vom|BVerfGE 7,198 ff\.|^Gliederung|Inhaltsverzeichnis/m);
    expect(all).not.toMatch(/- Bevollmächtigte|Promenadeplatz|unter Mitwirkung der Richterinnen und Richter/);
    expect(all).not.toMatch(/^(?:[A-H]\.|[IVXL]+\.|G r ü n d e :|Gründe:)$/m);
    expect(all).not.toMatch(/Abweichende Meinung der Richterin|Beschlusß|Sentas|Zitiervorschlag|ECLI/);
    // The judges' signatures under the Gründe: Elfes's ends with its last paragraph.
    expect(bookText(0).endsWith("als gerechtfertigt erwiesen hat.")).toBe(true);
    // The Klimaschutzgesetz's two tables and their headings.
    expect(all).not.toMatch(/Anlage 1 \(zu den §§ 4 und 5\) Sektoren|Anlage 2 \(zu § 4\)|Energiewirtschaft 280|Common Reporting Formats/);
    expect(letters(all)).toContain(letters("gilt seine Zustimmung zu der unveränderten Rechtsverordnung als erteilt. § 8 Sofortprogramm bei Überschreitung der Jahresemissionsmengen"));
  });

  it("sets the retyped decisions' straight marks as „…“, ‚…‘ and ’, and puts right the court's slips in its marks", async () => {
    const { germanQuotes, ERRATA } = await loadModule();
    expect(all).not.toMatch(/["']/);
    expect(all).toContain("Woche des deutschen Films");
    expect(bookText(1)).toContain("seinen ‚Jud Süß‘-Film");
    expect(bookText(1)).toContain("un des droits les plus précieux de l’homme");
    expect(bookText(1)).toContain("den Goebbels’schen Befehl");
    expect(bookText(1)).toContain("\n„Das Schwurgericht hat ebensowenig widerlegt, daß Veit Harlan");
    expect(bookText(1)).toContain("als ein „Angriffsverhalten“ wie es nach der Rechtsprechung");
    expect(bookText(0)).toContain("gefährdet; … “\nArt. 11 Abs. 1 GG gewährleistet");
    expect(bookText(7)).toContain("mit den Worten „Ich bin ein Nazi“ einem Festivalteilnehmer");
    expect(Object.values(ERRATA).flat()).toHaveLength(10);
    // The words Klimaschutz's page keeps broken where the court's PDF broke them at a line's end, joined.
    for (const word of ["dem vorindustriellen Niveau", "Rahmstorf/Schellnhuber", "die Konzentration menschlich", "<Gestaltungs->Freiheit"]) expect(all, word).toContain(word);
    expect(all).not.toMatch(/vorin- dustriellen|Rahms- torf|Konzen- tration|Gestal- tungs/);
    expect(germanQuotes(['Er sagte "ja" und ging.', "'Jud Süß'-Film, geht's"], "test").lines).toEqual(["Er sagte „ja“ und ging.", "‚Jud Süß‘-Film, geht’s"]);
    expect(germanQuotes(['"Ein Absatz,', 'der weitergeht."'], "test").lines).toEqual(["„Ein Absatz,", "der weitergeht.“"]);
    expect(() => germanQuotes(['offen "bleibt'], "test")).toThrow(/left open/);
    expect(() => germanQuotes(['zu"'], "test")).toThrow(/closing quotation mark with none open/);
    // Every „ pairs with a “ in its passage, or a passage cut inside a quotation closes and reopens it.
    for (const text of texts) expect((text.match(/„/g) ?? []).length, text.slice(0, 80)).toBe((text.match(/“/g) ?? []).length);
  });

  it("ends passages where a sentence or a clause ends, but for a few long sentences cut at a comma, and never on an abbreviation", async () => {
    const { ABBREVIATION_END, CUT_LIMIT, START_LIMIT } = await loadModule();
    const open = texts.filter((text) => !endsComplete(text, "de"));
    expect(CUT_LIMIT).toBe(0.0065);
    expect(open.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    const lower = texts.filter((text) => /^\p{Ll}/u.test(text) && !/^\p{Ll}{1,4}\) /u.test(text));
    expect(START_LIMIT).toBe(0.006);
    expect(lower.length / AS_CUT).toBeLessThanOrEqual(START_LIMIT);
    // A single letter ends a passage only where it ends the sentence: a party's numeral, an anonymised name.
    expect(texts.filter((text) => ABBREVIATION_END.test(text)).map((text) => text.slice(-30))).toEqual([
      "echte des Antragstellers zu I.",
      "svorsitzende der JN-Sachsen R.",
    ]);
    expect(texts.filter((text) => /(?<!\p{L})(?:Art|Abs|Nr|Rn|vgl|Aufl|Bd|Rs|Slg|BGBl|ff)\.$/u.test(text))).toEqual([]);
  });

  it("keeps passages to a card's length and repeats none", () => {
    for (const text of texts) {
      expect(text.length).toBeGreaterThanOrEqual(39);
      expect(text.length).toBeLessThanOrEqual(683);
      expect(text).not.toMatch(/^\s|\s$|\n\s|\s\n| {2}/);
    }
    const key = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    expect(new Set(texts.map(key)).size).toBe(texts.length);
  });
});

describe("entscheidungen-des-bundesverfassungsgerichts against the vendored pages", () => {
  it("keeps every word of the Leitsätze, the Tenor, the Gründe and the dissent, in order, and nothing else", async () => {
    const { BOOKS } = await loadModule();
    const { prepareHtml } = await loadModule();
    const { DECISIONS, decisionHtml, decisionBlocks, decisionParts } = await loadReader();
    expect(BOOKS.map((b) => b.key)).toEqual(Object.keys(DECISIONS));
    BOOKS.forEach(({ key }, i) => {
      const parts = decisionParts(decisionBlocks(prepareHtml(decisionHtml(key))));
      const isHeading = (b: Block) => b.kind === "heading" && /^(?:[A-H]\.|[IVXL]+\.|B\. -I\.)$/.test(b.text.trim());
      const annex = (b: Block) => /^Anlage [12] \(zu /.test(b.text);
      const kept = [
        ...parts.leitsaetze.filter((b) => b.kind === "item"),
        ...parts.tenor,
        ...parts.gruende.filter((b) => !isHeading(b) && b.kind !== "table" && !annex(b)),
        ...parts.sondervoten.flatMap((d) => d.blocks),
      ];
      const source = kept.map((b) => `${b.label ?? ""}${b.text}`).join("");
      expect(letters(bookText(i)), key).toBe(letters(source));
    });
  });

  it("numbers a list as the page shows it, and reads the page's line breaks", async () => {
    const { prepareHtml } = await loadModule();
    const page = (inner: string) => `<html><div class="text">${inner}</div><div class="l-widget"></div></html>`;
    expect(prepareHtml(page('<ol class="ls"><li class="ls">A</li><li class="ls">B</li></ol>'))).toContain('<li data-aufz="2. " class="ls">B');
    expect(prepareHtml(page('<ol start="3" style="list-style-type: decimal;"><li>C</li></ol>'))).toContain('<li data-aufz="3. ">C');
    expect(prepareHtml(page('<ol start="2" style="list-style-type: none;"><li>D</li></ol>'))).toContain("<li>D");
    expect(prepareHtml(page('<ol><li data-aufz="a) ">E</li></ol>'))).toContain('<li data-aufz="a) ">E');
    expect(prepareHtml(page("a<br />b"))).toContain("a\uE000b");
    expect(() => prepareHtml(page('<ol style="list-style-type: lower-roman;"><li>F</li></ol>'))).toThrow(/whose items have no labels/);
  });

  it("gives the passages the module groups, in order, as cut or as the reviews join them", async () => {
    const module = await loadModule();
    const units = module.default.books.flatMap((b) => b.units(b.load(), helpers).map((unit) => ({ ...unit, section: `${b.title} / ${unit.section}` })));
    expect(units).toHaveLength(AS_CUT);
    expect(joinedFrom(units, texts)).toBe(true);
  });
});
