// La Chanson de Roland in Joseph Bédier's edition (scripts/works/fr/la-chanson-de-roland.mjs): checks the built book file
// directly (public/books/la-chanson-de-roland.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-chanson-de-roland --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a laisse, with a line break between them;
// the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "la-chanson-de-roland";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGE: [string, number];
  LAISSES: number;
  ERRATA: [string, string, number][];
  MISPRINTS: [string, string, number][];
  CORRECTIONS: [string, string, number][];
  roman: (n: number) => string;
  laissesOf: (page: { html: string }) => { label: string; lines: string[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 555;
/** The passages as cut that end inside a sentence: two laisses close on the refrain "AOI" with no full stop, as printed. */
const CUT = 2;
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Carles li reis, nostre emperere magnes,\nSet anz tuz pleins ad estet en Espaigne\u00A0:";
const LAST = "Pluret des oilz, sa barbe blanche tiret.\nCi falt la geste que Turoldus declinet.";
/** The rendered page as the build caches it (the coverage check is skipped without it). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("La Chanson de Roland (la-chanson-de-roland)", () => {
  it("is one book, the poem", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["La Chanson de Roland"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "La Chanson de Roland",
      englishTitle: "The Song of Roland",
      language: "fr",
      author: "Anonyme",
      category: "plays-epics",
      yearLabel: "c. 1100 / 1922",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Dans le texte en ancien français du manuscrit d'Oxford édité par Joseph Bédier, Roland, trahi par Ganelon, meurt à Roncevaux avec l'arrière-garde de Charlemagne, qui le venge sur les Sarrasins de Marsile et de Baligant puis fait juger le traître.",
    );
    // Wikisource asks for no credit, the validated text needs no caution, and the lines need no verse numbers.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the 291 laisses, in order", async () => {
    const { roman, LAISSES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const labels = Array.from({ length: LAISSES }, (_, i) => `Laisse ${roman(i + 1)}`);
    expect(LAISSES).toBe(291);
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    expect(labels).toContain("Laisse CCLXXXVI");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LAISSES - 1);
  });

  it("opens on Charlemagne in Spain and closes on Turold's last line, without the title or the line numbers", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(all).not.toMatch(/\d/);
    expect(all).not.toMatch(/^(LA|CHANSON|DE ROLAND)$/m);
    // The opening words of the first laisses are set as a word opening a sentence, not in the print's capitals.
    expect(all).not.toMatch(/\b(CARLES|LI reis)\b/);
    expect(passageWith("Li reis Marsilie esteit en Sarraguce")).toBeTruthy();
    expect(passageWith("D’Affrike i ad un Affrican venut")).toBeTruthy();
  });

  it("keeps the refrain AOI and Bédier's marks of the manuscript's gaps", () => {
    expect(all.match(/ AOI\.?$/gm)?.length).toBeGreaterThan(170);
    expect(passageWith("Carles se pasmet, ne s’en pout astenir.")).toContain("Carles se pasmet, ne s’en pout astenir. AO.");
    expect(passageWith("Par mi le cors.")).toContain("Par mi le cors. . . . . . . . . .");
    expect(all).toContain("Esprieris, icil fut filz […] Burdel […]");
  });

  it("mends the transcription's slips and the print's unclosed speeches, as read on the scan", async () => {
    const { ERRATA, MISPRINTS, CORRECTIONS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(19);
    expect(MISPRINTS).toHaveLength(3);
    expect(CORRECTIONS.map(([print]) => print)).toEqual(["15", "Rollaut", ".", ","]);
    for (const slip of ["garnemenz", "garnement ", "cunreer,\nDe garnemenz", "ad cet ", "En cet tirer", "repairet virement", "un par de", "confusion !", "recouvrance", "ne voit Deus", "a meillor sied", "l’ancienne", "sempres garantir"]) {
      expect(all, slip).not.toContain(slip);
    }
    expect(passageWith("N’en i ad cel ki durement ne plurt.")).toBeTruthy();
    expect(passageWith("Alde respunt\u00A0: «\u202FCest mot mei est estrange.")).toBeTruthy();
    expect(passageWith("Succurrat nos li reis od sun barnet.\u202F»")).toBeTruthy();
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Rollant", "Oliver", "Guenes", "Durendal", "Rencesvals", "Baligant", "Ço", "païs"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends its passages where a sentence ends, with the speeches' guillemets paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut).toHaveLength(CUT);
    expect(cut.every((text) => text.endsWith(" AOI"))).toBe(true);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the poem, in order", async (context) => {
    const { laissesOf, PAGE } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!existsSync(cached(PAGE[1]))) return context.skip();
    const laisses = laissesOf({ html: JSON.parse(readFileSync(cached(PAGE[1]), "utf8")).parse.text as string });
    expect(laisses.map(({ label }) => label)).toEqual(book.sections.map(([, label]) => label));
    for (const [s, { label, lines }] of laisses.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join("\n")), label).toBe(wordsOf(lines.join("\n")));
    }
  });
});
