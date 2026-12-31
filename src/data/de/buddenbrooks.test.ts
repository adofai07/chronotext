// Buddenbrooks, Thomas Mann (scripts/works/de/buddenbrooks.mjs): checks the built book file directly
// (public/books/buddenbrooks.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=buddenbrooks --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out), never across a scene break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "buddenbrooks";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Section = { label: string; scenes: { text: string }[][] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  GUTENBERG: number;
  HEADINGS: { lines: string[]; label: string }[];
  ERRATA: [string, string, number?][];
  ABBREVIATIONS: Set<string>;
  START_LIMIT: number;
  MARKS: Record<string, string>;
  readBuddenbrooks: (text: string) => Section[];
};

/** The Gutenberg file the module pins, as the build caches it (the checks against the source are skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/34811.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 5660;
/** The rows of asterisks inside the chapters. */
const SCENE_BREAKS = 14;
/** The passages that may end on no sentence's end: a sentence longer than a card, cut at a comma. */
const CUT = 11;
/** The parts and how many chapters each has. */
const PARTS: [string, number][] = [
  ["Erster Teil", 10],
  ["Zweiter Teil", 7],
  ["Dritter Teil", 15],
  ["Vierter Teil", 11],
  ["Fünfter Teil", 9],
  ["Sechster Teil", 11],
  ["Siebenter Teil", 8],
  ["Achter Teil", 9],
  ["Neunter Teil", 4],
  ["Zehnter Teil", 9],
  ["Elfter Teil", 4],
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Buddenbrooks (buddenbrooks)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Buddenbrooks"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Buddenbrooks",
      englishTitle: "Buddenbrooks",
      language: "de",
      author: "Thomas Mann",
      category: "novels",
      yearLabel: "1901",
    });
    expect(work.description).toBe(
      "Über vier Generationen erzählt der Roman vom Niedergang der norddeutschen Kaufmannsfamilie Buddenbrook, von Tonys gescheiterten Ehen, Christians Haltlosigkeit und Thomas’ erschöpfter Pflichterfüllung bis zum frühen Tod des musikalischen Hanno.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the ninety-seven chapters of the eleven parts, in order", async () => {
    const { HEADINGS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const ordinals = ["Erstes", "Zweites", "Drittes", "Viertes", "Fünftes", "Sechstes", "Siebentes", "Achtes", "Neuntes", "Zehntes", "Elftes", "Zwölftes", "Dreizehntes", "Vierzehntes", "Fünfzehntes"];
    const labels = PARTS.flatMap(([part, chapters]) => ordinals.slice(0, chapters).map((ordinal) => `${part}, ${ordinal} Kapitel`));
    expect(labels).toHaveLength(97);
    expect(HEADINGS.map(({ label }) => label)).toEqual(labels);
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens on Tony's catechism and closes on Sesemi Weichbrodt's „Es ist so!“, without the book's matter", () => {
    expect(texts[0].startsWith("„Was ist das. — Was — ist das ...“ „Je, den Düwel ook, c’est la question, ma très chère demoiselle!“")).toBe(true);
    expect(texts.at(-1)!.endsWith("„Es ist so!“ sagte sie mit ihrer ganzen Kraft und blickte alle herausfordernd an. Sie stand da, eine Siegerin in dem guten Streite, den sie während der Zeit ihres Lebens gegen die Anfechtungen von seiten ihrer Lehrerinnenvernunft geführt hatte, bucklig, winzig und bebend vor Überzeugung, eine kleine, strafende, begeisterte Prophetin.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Transkription", "Mit Genehmigung von", "Copyright", "Alle Rechte", "Buch-Gemeinschaft", "Seydel", "Erster Teil", "Erstes Kapitel", "Druckfehler", "inkonsistente"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the print's „…“ and ‚…‘ for the transcription's marks, and makes the erratum", async () => {
    const { MARKS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(MARKS).toEqual({ "»": "„", "«": "“", "`": "‚", "´": "‘" });
    expect(all).not.toMatch(/[»«›‹]/);
    // A passage that ends inside a quotation inside another closes both, and the next opens both again.
    expect(passageWith("‚Lenoir‘, sagt er")).toMatch(/‚Lenoir, Sergeant\.‘“$/);
    expect(passageWith("Was wünscht der Herr?")).toMatch(/^„‚Was wünscht der Herr\?‘/);
    expect(all).toContain("Und sie versuchte, ihn an den Schultern emporzuheben. „Ich verabscheue dich nicht! Wie kannst du dergleichen sagen!...“");
    for (const kept of ["Kurantmark", "Complaisancen", "Pöppenrade", "siebenzig", "Komp.", "Comp.", "Breitenstraße", "Breiten Straße", "Mme. Permaneder", "Riekchen Severin", "c’est la question", "hl. Taufe"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("keeps the verse, the letters' datelines, salutations and signatures on lines of their own", () => {
    // The reviews join the poem's stanzas, a blank line between them, to the line that introduces it.
    expect(passageWith("Hochverehrte!")).toBe(
      "Und dann wendete er und begann mit seiner schon etwas zitternden Stimme:\nHochverehrte! — Nicht versäumen\nDarf es mein bescheiden Lied,\nEuch zu nah’n in diesen Räumen,\nDie der Himmel euch beschied.\n\nDir soll’s, Freund im Silberhaare,\nUnd der würd’gen Gattin dein,\nEurer Kinder trautem Paare,\nFreudevoll gewidmet sein!\n\nTüchtigkeit und zücht’ge Schöne\nSich vor unserem Blick verband, —\nVenus Anadyomene\nUnd Vulcani fleiß’ge Hand.",
    );
    expect(passageWith("Lebet wohl im prächt’gen Hause")).toMatch(/\nHeute diese Zeilen schrieb! —\nEr verbeugte sich, und ein einmütiger, begeisterter Beifall brach los\.$/);
    expect(passageWith("Der Omnibus fährt")).toContain("zum Beispiel:\n„Der Omnibus fährt durch die Stadt ...“\noder\n„Kiek, doa sitt’n Brummer an de Wand ...“\nso konnte er plötzlich stillschweigen");
    // A dateline and a salutation go with the letter after them.
    expect(passageWith("Den 30. April 1846.")).toMatch(/^Den 30\. April 1846\.\nMeine liebe Mama,\ntausend Dank für Deinen Brief/);
    expect(passageWith("Amsterdam, den 20. Juli 56.")).toMatch(/^Amsterdam, den 20\. Juli 56\.\nHotel „Het Haasje“\nMeine liebe Mutter!\nSoeben in den Besitz/);
    expect(passageWith("München, den 2. April 1857.")).toContain("folgenden Brief vor:\nMünchen, den 2. April 1857.\nAm Marienplatz Nr. 5.\nMeine liebe Mama,\nich bitte um Verzeihung");
    // A letter the print quotes whole: its salutation runs on into it, and each of its passages reads as a quotation.
    expect(passageWith("„Lieber Papa!")).toMatch(/^„Lieber Papa!\nO Gott, wie habe ich mich geärgert!/);
    expect(passageWith("Deine gehorsame Tochter")).toMatch(/ Er ist nicht reich, .*\nDeine gehorsame Tochter\nAntonie\.\nPS\. Der Ring ist niedriges Gold/s);
    expect(passageWith("Dein gehorsamer Sohn")).toMatch(/\nIn treuer Liebe\nDein gehorsamer Sohn\nT\.$/);
    // The one paragraph that opens a passage of its own: no card holds it with the period after it.
    expect(texts).toContain("Taufe!... Taufe in der Breiten Straße!");
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_=*`´'"[\]{}<>\u00A0\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F『』「」»«›‹]|--|^\s|\s$|  | \n|\n /u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, but a few cut at a comma, never on an abbreviation, its marks paired", async () => {
    const { ABBREVIATIONS, START_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).length).toBeLessThanOrEqual(CUT);
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).length / AS_CUT).toBeLessThan(START_LIMIT);
    for (const text of texts) {
      const last = /(\p{L}+)\.[“‘]*$/u.exec(text)?.[1].toLowerCase();
      expect(last && ABBREVIATIONS.has(last), text).toBeFalsy();
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect((text.match(/‚/g) ?? []).length, text).toBe((text.match(/‘/g) ?? []).length);
    }
    // Thomas's tale of Graf Strelitz quotes inside his speech in the same marks, and its last “ closes both.
    expect(passageWith("Ich sitze längst.")).toContain("„Oh, nicht nötig! Ich sitze längst.““");
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novel, in order, and no passage runs across a scene break", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const raw = stripGutenbergBoilerplate(readFileSync(FILE, "utf8"));
    // Against the file itself: from the first part's heading to the closing "Ende", less the headings.
    const body = raw.slice(raw.indexOf("\nErster Teil\n"), raw.indexOf("=Ende="));
    const headings = /^(?:\S+ter Teil|\S+es Kapitel)$/gm;
    expect(letters(all)).toBe(letters(body.replace(headings, "")));
    // Each row of asterisks falls between two passages of its chapter.
    const sections = module.readBuddenbrooks(raw);
    let breaks = 0;
    sections.forEach((section, s) => {
      const ends = new Set<number>();
      let at = 0;
      for (const [index, , text] of book.passages) if (index === s) ends.add((at += letters(text).length));
      let offset = 0;
      for (const scene of section.scenes.slice(0, -1)) {
        offset += letters(scene.map(({ text }) => text).join("")).length;
        expect(ends.has(offset), `${section.label}: a passage runs across a scene break`).toBe(true);
        breaks++;
      }
    });
    expect(breaks).toBe(SCENE_BREAKS);
  });
});
