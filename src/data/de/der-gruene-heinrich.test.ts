// Der grüne Heinrich, Gottfried Keller (scripts/works/de/der-gruene-heinrich.mjs): checks the built book file directly
// (public/books/der-gruene-heinrich.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=der-gruene-heinrich --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "der-gruene-heinrich";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string][];
  LINE_HEADS: string[];
  START_LIMIT: number;
  TEXTGRID: { uri: string; sha256: string };
};

/** The keyed text as the build caches it (the check against the source is skipped without it). */
const TEI = new URL("../../../.cache/textgrid/qt4g.0.xml", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 5909;
/** The four volumes, and how many chapters each has. */
const VOLUMES = ["Erster Band", "Zweiter Band", "Dritter Band", "Vierter Band"];
const CHAPTERS = [21, 18, 15, 16];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * The novel's letters as the TEI has them, read without the module's reader: its front and body without Directmedia's
 * <desc> blocks and without the headings, but for those the module reads as lines of the text (`kept`).
 */
function keyedLetters(tei: string, kept: string[]) {
  const text = tei.slice(tei.indexOf("<text>"), tei.indexOf("</text>"));
  return letters(
    text
      .replace(/<desc>[\s\S]*?<\/desc>/g, "")
      .replace(/<head\b[^>]*>([\s\S]*?)<\/head>/g, (_, inner: string) => (kept.includes(inner.replace(/<[^>]+>/g, "").trim()) ? inner : ""))
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .normalize("NFC"),
  );
}

describe("Der grüne Heinrich (der-gruene-heinrich)", () => {
  it("is four books, the novel's volumes", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(VOLUMES);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Der grüne Heinrich",
      englishTitle: "Green Henry",
      language: "de",
      author: "Gottfried Keller",
      category: "novels",
      // The novel's first publication (Vieweg, 1854–1855); the text is its second version (Göschen, 1879–1880).
      yearLabel: "1854–1855",
      credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:qt4g.0" },
    });
    expect(work.description).toMatch(/^Heinrich Lee, Sohn einer früh verwitweten Mutter in Zürich/);
    expect(work.caution).toBeUndefined();
  });

  it("has every chapter of each volume, in order, labelled with its number and title", () => {
    expect(book.sections.map(([b]) => b)).toEqual(CHAPTERS.flatMap((n, b) => Array(n).fill(b)));
    const labels = book.sections.map(([, label]) => label);
    expect(labels[0]).toBe("Erstes Kapitel, Lob des Herkommens");
    expect(labels.at(-1)).toBe("Sechzehntes Kapitel, Der Tisch Gottes");
    for (const label of ["Neuntes Kapitel, Das Pergamentlein", "Zwölftes Kapitel, Fremde Liebeshändel", "Dreizehntes Kapitel, Wiederum Fastnacht", "Vierzehntes Kapitel, Die Rückkehr und ein Ave Cäsar"]) {
      expect(labels, label).toContain(label);
    }
    expect(labels.join(" ")).not.toMatch(/Daß Pergamentlein|Liebeshandel|Faßtnacht/);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(new Set(order).size).toBe(book.sections.length);
  });

  it("opens on the village of Heinrich's father and closes on the green paths of memory, without the title", () => {
    expect(texts[0].startsWith("Mein Vater war ein Bauernsohn aus einem uralten Dorfe")).toBe(true);
    expect(texts.at(-1)!.endsWith("um noch einmal die alten grünen Pfade der Erinnerung zu wandeln.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Zweite Fassung", "Erstdruck", "Entstanden 1878"]) expect(all, left).not.toContain(left);
  });

  it("keeps the text clean, with the edition's guillemets and the long dash: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]'"–„“”\u00A0\u2060『』「」\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|\.\.\.|^\s|\s$| {2}| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(684);
    }
    expect(texts.filter((text) => text.length > 683).length).toBeLessThanOrEqual(1);
    expect(new Set(texts).size).toBe(texts.length);
    for (const kept of ["hievon", "darnach", "sechszehn", "»Haha, da kommt unser Neveu!", "Meretlein", "Dortchen Schönfund", "Ein’ goldnen Pfeil"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("sets Römer's letter, the couplets of Angelus Silesius and the poem's title on lines of their own", () => {
    expect(passageWith("Mein werter junger Freund!")).toMatch(/Brief aus Paris:\n»Mein werter junger Freund!/);
    expect(passageWith("Ihr wohlgewogener Freund.")).toMatch(/treulichst empfehle!\nIhr wohlgewogener Freund\.$/);
    expect(passageWith("Man muß sich überschwenken")).toContain("Sinngedichtchen:\n›Man muß sich überschwenken\nMensch! wo du deinen Geist schwingst über Ort und Zeit,\nSo kannst du jeden Blick sein in der Ewigkeit.‹\n\nDann:\n›Der Mensch ist Ewigkeit\n");
    expect(passageWith("Verlornes Recht, verlornes Glück")).toContain("zu lesen war:\nVerlornes Recht, verlornes Glück\nRecht im Glücke, goldnes Los,");
  });

  it("ends its passages on a sentence but for a few long periods cut at a comma, with the quotation marks paired", async () => {
    const { START_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).length / AS_CUT).toBeLessThanOrEqual(0.005);
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).length / AS_CUT).toBeLessThan(START_LIMIT);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect(count(text, /›/g), text).toBe(count(text, /‹/g));
    }
  });

  it("makes the errata, where the keyed text departs from the print it was keyed from", () => {
    for (const read of [
      "doch die Mediationsverfassung einen gelinden Nachsommer",
      "den Stoff zu großen träumerischen Geweben",
      "und blies als Zeus gewaltige, ununterbrochene Blitze",
      "als Gretchens Schicksal",
      "der letzte Ritter, Kaiser Maximilian I., in ihm Festtage feierte",
      "ging Maximilian I. heroisch daher",
      "noch verschlimmert sein mochte, zu lesen war:",
      "fuhr dann aber fort:",
      "Dies ist es auch, was diese Zeiten",
      "da das Scheiden nun doch vor der Türe stand",
      "Kleider mit drei- bis vierfach umgewundenen",
      "Spiel- und Lustleben",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const keyed of ["grollen ", "lugend", " Zens ", "Lichtung, als", "Mediationsverfassumg", " :", "Kaiser Maximilian, in", "Doch, löste", "der. Türe"]) {
      expect(all, keyed).not.toContain(keyed);
    }
  });

  it.skipIf(!existsSync(TEI))("keeps every letter of the novel, in order, but where an erratum changes one", async () => {
    const { ERRATA, LINE_HEADS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    // The errata that change letters, each made once in the source's letters as the module makes it in the text.
    const source = ERRATA.reduce((out, [from, to]) => {
      const [a, b] = [letters(from), letters(to)];
      if (a === b) return out;
      expect(out.split(a).length - 1, from).toBe(1);
      return out.replace(a, b);
    }, keyedLetters(readFileSync(TEI, "utf8"), LINE_HEADS));
    expect(letters(texts.join(""))).toBe(source);
  });
});
