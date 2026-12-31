// Deutschland. Ein Wintermärchen, Heinrich Heine (scripts/works/de/deutschland-ein-wintermaerchen.mjs): checks the
// built book file directly (public/books/deutschland-ein-wintermaerchen.json), so it runs before the work is in the
// catalog. Rebuild with
//   node scripts/build-books.mjs --only=deutschland-ein-wintermaerchen --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a part, with a blank line between them in
// the poem (the work's joiner) and a space in the Vorwort; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "deutschland-ein-wintermaerchen";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Page = { title: string; revid: number };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; CUT_LIMIT: number; START_LIMIT: number; REVISIONS: { preface: Page; poem: Page } };
type Dump = { expandWork: (title: string, options: { revid: number }) => Promise<{ wikitext: string }> };

/** The dump's index as the build caches it (the check against the source is skipped without it). */
const INDEX = new URL("../../../.cache/wsdump/dewikisource-20261201-pages-articles-multistream-index.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 323;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI", "XXVII"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * A page's letters as its wikitext has them, read without the module's cleaning: the text between {{BlockSatzStart}}
 * and {{BlockSatzEnd}}, without Wikisource's line numbers, its notes and the Caput headings, a centred or sized line's
 * words kept.
 */
function wikiLetters(wikitext: string) {
  const body = wikitext.slice(wikitext.indexOf("{{BlockSatzStart}}"), wikitext.indexOf("{{BlockSatzEnd}}"));
  return letters(
    body
      .replace(/\{\{Zeile\|\d+\}\}/g, "")
      .replace(/\{\{LineCenterSize\|\d+\|\d+\|'''Caput [IVX]+\.\}\}/g, "")
      .replace(/\{\{(?:LineCenterSize|Linecentersize)\|\d+\|\d+\|([^{}]*)\}\}/g, "$1")
      .replace(/\{\{(?:Center|Right)\|([^{}]*(?:\{\{[Ii]dt\}\})?)\}\}/g, "$1")
      .replace(/\{\{[^{}|]*\}\}/g, "")
      .replace(/<ref\b[\s\S]*?<\/ref>/g, "")
      .replace(/<[^>]+>/g, "")
      .normalize("NFC"),
  );
}

describe("Deutschland. Ein Wintermärchen (deutschland-ein-wintermaerchen)", () => {
  it("is one book, the poem with Heine's Vorwort", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Deutschland. Ein Wintermärchen"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Deutschland. Ein Wintermärchen",
      englishTitle: "Germany. A Winter's Tale",
      language: "de",
      author: "Heinrich Heine",
      category: "plays-epics",
      yearLabel: "1844",
      joiner: "\n\n",
    });
    expect(work.description).toBe(
      "Im November 1843 reist der Dichter aus dem Pariser Exil über Aachen, Köln und den Teutoburger Wald nach Hamburg, spottet über Preußen, Zensur und Kirche, träumt im Kyffhäuser vom Kaiser Rotbart und schaut am Ende im Nachtstuhl der Göttin Hammonia die Zukunft Deutschlands.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the Vorwort and the twenty-seven Caput, in order", () => {
    expect(book.sections).toEqual([[0, "Vorwort"], ...ROMAN.map((n) => [0, `Caput ${n}`])]);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(new Set(order).size).toBe(ROMAN.length + 1);
  });

  it("opens on the Vorwort, sets its date and signature apart, and closes on Dante's hell, without the title", () => {
    expect(texts[0].startsWith("Das nachstehende Gedicht schrieb ich im diesjährigen Monath Januar zu Paris,")).toBe(true);
    expect(all).toContain("Das ist mein Patriotismus.");
    expect(passageWith("Heinrich Heine.")).toMatch(/\nHamburg, d\. 17\. Sept\. 1844\.\nHeinrich Heine\.$|^Hamburg, d\. 17\. Sept\. 1844\.\nHeinrich Heine\.$/);
    expect(passageWith("Im traurigen Monat November")).toMatch(/^Geschrieben im Januar 1844\.\n\nIm traurigen Monat November war’s,\nDie Tage wurden trüber,\n/);
    expect(texts.at(-1)!.endsWith("Nimm dich in Acht, daß wir dich nicht\nZu solcher Hölle verdammen.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Deutschland.\n", "Ein Wintermährchen.", "Vorwort.", "Caput", "Editionsrichtlinien", "Neue Gedichte (Heine)"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps each quatrain on its lines and the stanzas apart, a stanza never cut", () => {
    for (const text of texts.slice(texts.findIndex((text) => text.includes("Im traurigen Monat")))) {
      const stanzas = text.replace(/^Geschrieben im Januar 1844\.\n\n/, "").split("\n\n");
      for (const stanza of stanzas) expect(stanza.split("\n"), stanza).toHaveLength(4);
    }
  });

  it("sets the print's dashes and the errata, and keeps the print's spelling", () => {
    expect(all).not.toContain("–");
    expect(all).toContain("Sein großes „Halt!“ gesprochen —\nSeit jenem Tage blieb der Bau");
    expect(all).toContain("Hochachtung der Censur genießen, und in der Tagespresse");
    expect(all).toContain("sind das Ergebniß dieser höheren Kritik. —");
    for (const kept of ["Dort oben, und wir wir essen mit Euch", "Die hundertköpfige Hyder’;", "Den **** den sah ich nur von fern,", "Ich raste nicht, bis ich verwandl", "Helmine Chesy, die Enkelin,", "Die Göttinn"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("closes and reopens a speech that runs over several stanzas", () => {
    // The wolf's speech in Caput XII: each stanza opens with „ again, and a passage that ends inside it closes it.
    expect(passageWith("Mitwölfe! Ich bin glücklich heut")).toMatch(/„Mitwölfe! Ich bin glücklich heut\nIn Eurer Mitte zu weilen,\nWo so viel edle Gemüther mir\nMit Liebe entgegenheulen\.“$/);
    expect(passageWith("Ich bin ein Wolf und werde stets")).toMatch(/^„/);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060『』‹›]|^\s|\s$|  | \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends a passage on a sentence but in two places, with its quotation marks paired", async () => {
    const { CUT_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut).toEqual([expect.stringMatching(/der auf Erden im Menschen wohnt,$/), expect.stringMatching(/Zu den Hunden übergegangen,“$/)]);
    // A share of the passages as cut, as the corpus tests take it: the reviews' merges make the passages fewer.
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it("opens a passage in lower case only after the Vorwort's cut, within the work's limit", async () => {
    const { START_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const lower = texts.filter((text) => /^\p{Ll}/u.test(text));
    expect(lower).toEqual([expect.stringMatching(/^aus seiner Erniedrigung retten,/)]);
    expect(lower.length / AS_CUT).toBeLessThan(START_LIMIT);
  });

  it.skipIf(!existsSync(INDEX))("keeps every letter of the Vorwort and the poem, in order", async () => {
    const { expandWork } = await load<Dump>("../../../scripts/lib/sources/wsdump.mjs");
    const { REVISIONS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const preface = wikiLetters((await expandWork(REVISIONS.preface.title, { revid: REVISIONS.preface.revid })).wikitext);
    const poem = wikiLetters((await expandWork(REVISIONS.poem.title, { revid: REVISIONS.poem.revid })).wikitext);
    expect(preface.startsWith("Vorwort")).toBe(true);
    expect(poem.startsWith("DeutschlandEinWintermährchen")).toBe(true);
    const source = (preface.slice("Vorwort".length) + poem.slice("DeutschlandEinWintermährchen".length)).replace("Ergebnisdieser", "Ergebnißdieser");
    expect(letters(texts.join(""))).toBe(source);
  });
});
