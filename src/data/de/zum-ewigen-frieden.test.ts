// Zum ewigen Frieden, Immanuel Kant (scripts/works/de/zum-ewigen-frieden.mjs): checks the built book file directly
// (public/books/zum-ewigen-frieden.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=zum-ewigen-frieden --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them,
// never across a row of stars; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "zum-ewigen-frieden";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Sections = { label: string; scenes: { text: string }[][] }[];
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  HEADINGS: { lines: string[]; label: string }[];
  BOLD: [string, string][];
  CUT_LIMIT: number;
  START_LIMIT: number;
  RUN_IN: string[];
  readFrieden: (text: string) => Sections;
};
type Gutenberg = { stripGutenbergBoilerplate: (text: string) => string };

/** The Gutenberg file the module pins, as the build caches it (the checks against it are skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/46873.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 238;
/** The passages as cut that end on a comma: Kant's periods longer than a card, cut there. */
const CUT = 12;
/** The rows of stars inside the sections. */
const SCENE_BREAKS = 6;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Zum ewigen Frieden (zum-ewigen-frieden)", () => {
  it("is one book, a short work: more than 100 passages as cut, in nine sections", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Zum ewigen Frieden"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    expect(book.sections).toHaveLength(9);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Zum ewigen Frieden",
      englishTitle: "Perpetual Peace: A Philosophical Sketch",
      language: "de",
      author: "Immanuel Kant",
      category: "history-documents",
      yearLabel: "1795",
    });
    expect(work.description).toMatch(/^Kant entwirft in der Form eines Friedensvertrags sechs Präliminarartikel und drei Definitivartikel/);
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the work's parts, in order, as the print heads them", async () => {
    const { HEADINGS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(book.sections).toEqual(HEADINGS.map(({ label }) => [0, label]));
    expect(book.sections.map(([, label]) => label)).toEqual([
      "Zum ewigen Frieden",
      "Erster Abschnitt, welcher die Präliminarartikel zum ewigen Frieden unter Staaten enthält",
      "Zweyter Abschnitt, welcher die Definitivartikel zum ewigen Frieden unter Staaten enthält",
      "Zweyter Abschnitt, Erster Definitivartikel zum ewigen Frieden",
      "Zweyter Abschnitt, Zweyter Definitivartikel zum ewigen Frieden",
      "Zweyter Abschnitt, Dritter Definitivartikel zum ewigen Frieden",
      "Zusatz, Von der Garantie des ewigen Friedens",
      "Anhang, I. Ueber die Mishelligkeit zwischen der Moral und der Politik, in Absicht auf den ewigen Frieden",
      "Anhang, II. Von der Einhelligkeit der Politik mit der Moral nach dem transscendentalen Begriffe des öffentlichen Rechts",
    ]);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on the Dutch innkeeper's sign and closes on peace as a task, without the book's matter or the footnotes", () => {
    expect(texts[0]).toBe(
      "Ob diese satyrische Ueberschrift auf dem Schilde jenes holländischen Gastwirths, worauf ein Kirchhof gemahlt war, die Menschen überhaupt, oder besonders die Staatsoberhäupter, die des Krieges nie satt werden können, oder wohl gar nur die Philosophen gelte, die jenen süßen Traum träumen, mag dahin gestellt seyn.",
    );
    expect(texts.at(-1)!.endsWith("eine Aufgabe, die nach und nach aufgelöst, ihrem Ziele (weil die Zeiten, in denen gleiche Fortschritte geschehen, hoffentlich immer kürzer werden) beständig näher kommt.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(2);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(98);
    // The title page, the transcription's notes, the footnotes (their first words) and the lists of corrections.
    for (const left of ["Nicolovius", "Anmerkungen zur", "Unterstrich", "Ein Erbreich ist nicht ein Staat", "Gemeiniglich nimmt man an", "Mallet dü Pan", "Garve", "Verbesserungen", "Seite 9", "ÄNDERUNGEN", "TN:"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the print's quotation marks „…“ back and its bold words in its case, and keeps the text clean", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_=*|{}<>[\]'"–»«›‹‚‘\u00A0\u2060『』「」\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| {2}|\n|\p{Lu}{3,}/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
    // The first Präliminarartikel, a paragraph of its own, which the reviews join to the one that explains it.
    expect(texts[3].startsWith("1. „Es soll kein Friedensschluß für einen solchen gelten, der mit dem geheimen Vorbehalt des Stoffs zu einem künftigen Kriege gemacht worden.“ Denn alsdenn wäre er ja ein bloßer Waffenstillstand,")).toBe(true);
    expect(passageWith("Das Völkerrecht soll auf einen")).toContain("Das Völkerrecht soll auf einen Föderalism freyer Staaten gegründet seyn.");
    expect(passageWith("Weltbürgerrecht soll auf Bedingungen")).toContain("„Das Weltbürgerrecht soll auf Bedingungen der allgemeinen Hospitalität eingeschränkt seyn.“");
    for (const kept of ["Republikanism", "Beherrschung", "Volk und Volk thun einander nicht Unrecht", "Clausula salvatoria", "miles perpetuus", "eilf Kegel", "transscendentale Formel"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("ends every passage on a sentence, but the periods cut at a comma, and pairs its quotation marks", async () => {
    const { CUT_LIMIT, START_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut).toHaveLength(CUT);
    for (const text of cut) expect(text, text).toMatch(/,$/);
    expect(CUT / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    // A run-in heading stays with the sentence it heads: it opens a passage, and none ends on one.
    const { RUN_IN } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(RUN_IN).toEqual(["excusa", "nega", "impera", "betrifft"]);
    for (const heading of ["1. Fac et excusa. Ergreife", "2. Si fecisti nega. Was du", "3. Diuide et impera. Das ist", "2. Was das Völkerrecht betrifft. — Nur unter"]) {
      expect(texts.filter((text) => text.startsWith(heading)), heading).toHaveLength(1);
    }
    expect(texts.filter((text) => /(?:excusa|nega|impera|betrifft)\.$/.test(text))).toEqual([]);
    // An item of Kant's lettered list ("a) „Wenn einer…") opens a line of the text, as the corpus tests read it.
    expect(texts.filter((text) => /^\p{Ll}/u.test(text) && !/^\p{Ll}\) /u.test(text)).length / AS_CUT).toBeLessThan(START_LIMIT);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the work, in order, but the footnotes, and no passage runs across a row of stars", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<Gutenberg>("../../../scripts/lib/gutenberg.mjs");
    const lines = readFileSync(FILE, "utf8").replace(/\r/g, "").split("\n");
    const from = lines.findIndex((line) => line === "Zum ewigen Frieden.");
    const to = lines.findIndex((line) => line === "Verbesserungen zum ewigen Frieden.");
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    // Blocks between blank lines; a footnote is an indented block opening with its number in brackets, and the
    // indented blocks after it but the next Präliminarartikel.
    const headings = new Set(module.HEADINGS.flatMap(({ lines: heading }) => heading));
    const kept: string[] = [];
    let inNote = false;
    let notes = 0;
    for (const block of lines.slice(from, to).join("\n").split(/\n\s*\n/)) {
      const first = block.trim().split("\n")[0]?.trim() ?? "";
      const indented = /^\s/.test(block.replace(/^\n+/, ""));
      if (indented && (/^\[\d+\] /.test(first) || (inNote && !/^\d\. »/.test(first) && !/^\*/.test(first)))) {
        if (/^\[\d+\] /.test(first)) notes++;
        inNote = true;
        continue;
      }
      inNote = false;
      if (!block.trim().split("\n").every((line) => headings.has(line.trim()))) kept.push(block);
    }
    expect(notes).toBe(16);
    const source = module.BOLD.reduce((out, [was, read]) => out.replace(letters(was), letters(read)), letters(kept.join("\n").replace(/\[\d+\]/g, "")));
    expect(letters(texts.join(""))).toBe(source);
    // Each row of stars falls between two passages of its section.
    const sections = module.readFrieden(stripGutenbergBoilerplate(readFileSync(FILE, "utf8")));
    let breaks = 0;
    sections.forEach((section, s) => {
      const ends = new Set<number>();
      let at = 0;
      for (const [index, , text] of book.passages) if (index === s) ends.add((at += letters(text).length));
      let offset = 0;
      for (const scene of section.scenes.slice(0, -1)) {
        offset += letters(scene.map(({ text }) => text).join("")).length;
        expect(ends.has(offset), `${section.label}: a passage runs across a row of stars`).toBe(true);
        breaks++;
      }
    });
    expect(breaks).toBe(SCENE_BREAKS);
  });
});
