// Das Schloß, Franz Kafka (scripts/works/de/das-schloss.mjs): checks the built book file directly
// (public/books/das-schloss.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=das-schloss --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "das-schloss";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Chapter = { title: string; revid: number };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; CUT_LIMIT: number; MAIN: Chapter; CHAPTERS: Chapter[]; ERRATA: [string, string, number?][] };
type Dump = { expandWork: (title: string, options: { revid: number }) => Promise<{ wikitext: string }> };

/** The dump's index as the build caches it (the check against the source is skipped without it). */
const INDEX = new URL("../../../.cache/wsdump/dewikisource-20261201-pages-articles-multistream-index.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1717;
/** The eighteen chapters, by number, the fifteenth parted at Kafka's four headings. */
const LABELS = [
  ...Array.from({ length: 15 }, (_, k) => String(k + 1)),
  "15, Amalias Geheimnis",
  "15, Amalias Strafe",
  "15, Bittgänge",
  "15, Olgas Pläne",
  "16",
  "17",
  "18",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * A chapter's letters as its page's wikitext has them, read without the module's cleaning: the text in the page's table
 * up to the end of the table or the heading of Wikisource's notes, without the notes themselves, its comments, the
 * headings Kafka sets in the fifteenth chapter, its templates and its markup.
 */
function chapterLetters(wikitext: string) {
  const start = wikitext.indexOf('padding-right:10px;" |\n');
  const notes = wikitext.indexOf("=== Anmerkungen (Wikisource) ===");
  const end = notes >= 0 ? notes : wikitext.indexOf("\n|}", start);
  return letters(
    wikitext
      .slice(start + 'padding-right:10px;" |'.length, end)
      .replace(/<ref\b[\s\S]*?<\/ref>/g, "")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<div\b[^>]*>[\s\S]*?<\/div>/g, "")
      .replace(/\{\{[^{}]*\}\}/g, "")
      .replace(/<[^>]+>/g, "")
      .normalize("NFC"),
  );
}

describe("Das Schloß (das-schloss)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Das Schloß"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Das Schloß",
      englishTitle: "The Castle",
      language: "de",
      author: "Franz Kafka",
      category: "novels",
      yearLabel: "1926",
    });
    expect(work.description).toMatch(/^Der Landvermesser K\. kommt in ein verschneites Dorf/);
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the chapters in order, the fifteenth parted at Kafka's headings", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(new Set(order).size).toBe(LABELS.length);
  });

  it("opens on K.'s arrival and closes on the door shut behind Frieda and Jeremias, without the book's matter", () => {
    expect(texts[0].startsWith("Es war spät abends, als K. ankam. Das Dorf lag in tiefem Schnee.")).toBe(true);
    expect(texts.at(-1)!.endsWith("um Jeremias ins Bett zu bringen, dann wurde die Tür geschlossen.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // Each chapter opens where the print opens it, on a new page.
    const firsts = LABELS.map((_, k) => texts[book.passages.findIndex(([section]) => section === k)]);
    expect(firsts[1].startsWith("Als sie – K. erkannte es an einer Wegbiegung – fast beim Wirtshaus waren")).toBe(true);
    expect(firsts[15].startsWith("„Urteile selbst,“ sagte Olga, „übrigens klingt es sehr einfach")).toBe(true);
    expect(firsts[18].startsWith("„Nun galt es wieder, irgendeine Beschäftigung für den Vater zu finden")).toBe(true);
    expect(firsts.at(-1)!.startsWith("Da sah K., wie er ziellos umherblickte")).toBe(true);
    // The title page and its back, Brod's afterword's excerpt and Wikisource's notes; the headings are labels only.
    for (const left of ["KURT WOLFF", "POESCHEL", "COPYRIGHT", "Nachwort", "Brod", "Vorlage", "Anmerkungen", "AMALIAS", "Amalias Geheimnis", "Olgas Pläne"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("takes Wikisource's corrections and the errata, sets the print's dashes and marks, and keeps its spelling and slips", () => {
    // Wikisource's corrections of the print's misprints, each noted with the scan's reading.
    expect(all).toContain("„und was macht er?“");
    expect(all).toContain("sie war ohne Abschied von K. fortgegangen, so, als wisse sie");
    expect(all).toContain("die vor Aufregung blinden Augen des Barnabas");
    // The errata: marks the transcription keys otherwise than the print sets them.
    expect(all).toContain("„und selbst jetzt –.“ K. sah sie fragend an.");
    expect(all).toContain("wenn es sein muß wirklich bei Bar–“.");
    expect(all).toContain("Nennen Sie ihn ‚er‘ oder sonstwie");
    expect(all).toContain("„Gern,“ sagte K., „aber was ich von ihm will");
    expect(all).toContain("„Nun sehen Sie, Frau Wirtin,“ sagte K., „nicht zu Klamm");
    expect(all).toContain("„In dieser wie auch wohl in vieler anderen Hinsicht“, sagte K. „Aus den Gelüsten der Knechte");
    expect(all).not.toMatch(/(?<!\p{L})K,/u);
    // Words the transcription has otherwise than the print, as a later edition has them, and two slips of its own.
    for (const read of ["Der Vorsteher schüttelte lachend den Kopf", "„Nicht gefunden?“ sagte der Vorsteher", "als sei er im Eifer der Erzählung zu weit", "Im Schloß funktioniert das Telephon offenbar", "einen Blick auf die Papiere", "daß Amalia hätte Sortini folgen"]) {
      expect(all, read).toContain(read);
    }
    for (const transcribed of ["lächelnd den Kopf", "Eifer des Erzählens", "Telefon", "Bück", "Amaha"]) expect(all, transcribed).not.toContain(transcribed);
    expect(all).not.toContain("z.B.");
    expect(all.split("z. B.").length - 1).toBe(42);
    // The print's dash, keyed as a hyphen or an em dash; its quotation marks, keyed straight.
    expect(passageWith("„Die abgefeimten Lumpen!")).toContain("Bei Barnabas! Hört ihr –“ und sie wandte sich");
    expect(all).toContain("gegen die Straße zu – eine Nebenstraße, die K. nicht kannte – von einer hohen weißen Mauer");
    expect(all).not.toMatch(/[—"']|(?<!\p{L})-|-(?=[.;:!?“])/u);
    expect(all).toContain("„Ja, es ist ein schönes Tuch“, sagte Gardana und hüllte sich ein.");
    // The print's spelling and its slips, kept: "Trumph", "Friede" for Frieda (marked "sic!" by Wikisource), "K?".
    for (const kept of ["Schloß-Kastellans", "telephonieren", "Bureau", "großen Trumph aus", "„Gewiß, ich,“ sagte Friede fast böse", "nicht wahr K?“", "Barnabas’schen"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]\uE000-\uF8FF\u0000-\u001F\u2060『』‹›]|^\s|\s$|  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends a passage on a sentence but where a period longer than a card is cut at a comma, with its quotation marks paired", async () => {
    const { CUT_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.every((text) => text.endsWith(",") || text.endsWith(",“")), cut.join("\n")).toBe(true);
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(INDEX))("keeps every letter of the eighteen chapters, in order, but where an erratum changes one", async () => {
    const { expandWork } = await load<Dump>("../../../scripts/lib/sources/wsdump.mjs");
    const { CHAPTERS, ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const source: string[] = [];
    for (const chapter of CHAPTERS) source.push(chapterLetters((await expandWork(chapter.title, { revid: chapter.revid })).wikitext));
    expect(source[0].startsWith("EswarspätabendsalsKankam")).toBe(true);
    // The errata that change letters, each made once in the source's letters as the module makes it in the text.
    const read = ERRATA.reduce((out, [from, to]) => {
      const [a, b] = [letters(from), letters(to)];
      if (a === b) return out;
      expect(out.split(a).length - 1, from).toBe(1);
      return out.replace(a, b);
    }, source.join(""));
    expect(letters(texts.join(""))).toBe(read);
  });
});
