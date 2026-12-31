// Wallenstein, Friedrich Schiller (scripts/works/de/wallenstein.mjs): checks the built book file directly
// (public/books/wallenstein.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=wallenstein --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "wallenstein";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const bookOf = (section: number) => book.sections[section][0];
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: Record<string, [string, string][]>;
  DIRECTION_PARAGRAPHS: string[];
};

/** The TextGrid objects the module reads, as the build caches them (the check against them is skipped without them). */
const TEI = (id: string) => new URL(`../../../.cache/textgrid/${id}.xml`, import.meta.url);
const FILES = { prolog: "v0hv.0", lager: "txtj.0", piccolomini: "tz6r.0", tod: "v0nx.0" } as const;
/** Passages as cut, before any review. */
const AS_CUT = 1465;
const BOOKS = ["Wallensteins Lager", "Die Piccolomini", "Wallensteins Tod"];
const ORDINALS = ["Erster", "Zweiter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebenter", "Achter", "Neunter", "Zehnter", "Eilfter", "Zwölfter"];
const LATER = ["Dreizehnter", "Vierzehnter", "Funfzehnter", "Sechszehnter", "Siebenzehnter", "Achtzehnter", "Neunzehnter", "Zwanzigster", "Einundzwanzigster", "Zweiundzwanzigster", "Dreiundzwanzigster"];
const ACTS = ["Erster Aufzug", "Zweiter Aufzug", "Dritter Aufzug", "Vierter Aufzug", "Fünfter Aufzug"];
const scenes = (act: number, n: number) => [...ORDINALS, ...LATER].slice(0, n).map((scene) => `${ACTS[act]}, ${scene} Auftritt`);
/** Each book's sections, as the edition heads the scenes and the print the acts. */
const SECTIONS = [
  ["Prolog", ...ORDINALS.slice(0, 11).map((scene) => `${scene} Auftritt`)],
  [...scenes(0, 5), ...scenes(1, 7), ...scenes(2, 9), ...scenes(3, 7), ...scenes(4, 3)],
  [...scenes(0, 7), ...scenes(1, 7), ...scenes(2, 23), ...scenes(3, 14), ...scenes(4, 12)],
];
/** A speaker's name at a line's start, as the cards read it. */
const SPEAKER_LABEL = /(^|\n)\p{Lu}[\p{Lu}ß ]*(?: und \p{Lu}[\p{Lu}ß ]*)*\. /gu;
/** Letters and figures only: what "every word in order" compares. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/**
 * One keyed text's letters, read without the module's reader: the body without the list of characters, the stage
 * directions, speakers' names, headings and Directmedia's titles (and the Prolog's subtitle); then the errata and the
 * directions keyed as paragraphs, as letters.
 */
function sourceLetters(xml: string, errata: [string, string][], directions: string[]) {
  const body = xml.slice(xml.indexOf("<body"), xml.indexOf("</body>"));
  let text = letters(
    body
      .replace(/<castList\b[\s\S]*?<\/castList>/g, "")
      .replace(/<(stage|speaker|head|desc|note)\b[^>]*>[\s\S]*?<\/\1>/g, " ")
      .replace(/<p rend="zenoPC"[^>]*>[\s\S]*?<\/p>/g, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&amp;/g, "&")
      .normalize("NFC"),
  );
  for (const [from, to] of [...errata, ...directions.map((d): [string, string] => [d, ""])]) {
    expect(text.split(letters(from)).length - 1, from).toBe(1);
    text = text.replace(letters(from), letters(to));
  }
  return text;
}

describe("Wallenstein (wallenstein)", () => {
  it("is three books, the trilogy's parts", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(BOOKS);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Wallenstein",
      englishTitle: "Wallenstein",
      language: "de",
      author: "Friedrich Schiller",
      category: "plays-epics",
      format: "play",
      yearLabel: "1800",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Vom Lager vor Pilsen über die Tafel der Generale und den Pakt mit den Schweden bis zum Mord in Eger, Schillers dramatisches Gedicht vom Friedländer in seinen drei Teilen, mit dem Prolog.",
    );
    expect(work.credit).toEqual({ text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:twxm.0" });
    expect(work.caution).toBeUndefined();
  });

  it("has the Prolog and the scenes in order, by act and scene", () => {
    expect(book.sections).toEqual(SECTIONS.flatMap((labels, b) => labels.map((label) => [b, label])));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(book.sections.length - 1);
  });

  it("opens on the Prolog and closes on the letter to Octavio, Prince Piccolomini", () => {
    expect(texts[0].startsWith("Der scherzenden, der ernsten Maske Spiel,\nDem ihr so oft ein willig Ohr und Auge\nGeliehn, die weiche Seele hingegeben,")).toBe(true);
    // Gordon's last speech, which the reviews join where it was cut: the join drops the name the cut repeated.
    expect(texts.at(-1)!.endsWith("GORDON. Was gibts? Das ist das kaiserliche Siegel.\nDem Fürsten Piccolomini.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    const firstOf = (b: number) => texts[book.passages.findIndex(([section]) => bookOf(section) === b)];
    expect(firstOf(1).startsWith("ILLO. Spät kommt Ihr — Doch Ihr kommt! Der weite Weg,\nGraf Isolan, entschuldigt Euer Säumen.")).toBe(true);
    expect(firstOf(2).startsWith("WALLENSTEIN. Laß es jetzt gut sein, Seni. Komm herab.\nDer Tag bricht an, und Mars regiert die Stunde.")).toBe(true);
  });

  it("names every speaker in capitals, at the start of a line", () => {
    for (const [section, , text] of book.passages) {
      if (book.sections[section][1] === "Prolog") {
        expect(text, text).not.toMatch(SPEAKER_LABEL);
        continue;
      }
      expect(text, text).toMatch(/^\p{Lu}[\p{Lu}ß ]*(?: und \p{Lu}[\p{Lu}ß ]*)*\. /u);
    }
    expect(all).toContain("TROMPETER und WACHTMEISTER. Und der Friedländer soll sie regieren.");
    expect(all).not.toMatch(/ UND /);
  });

  it("makes the errata, each read on the print of 1800, in the edition's spelling", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const marks = (text: string) => text.replace(/»/g, "„").replace(/«/g, "“").replace(/–/g, "—").replace(/'/g, "’");
    for (const [wrong, right] of Object.values(ERRATA).flat()) {
      if (!letters(right).includes(letters(wrong))) expect(all, wrong).not.toContain(marks(wrong));
      if (right.includes("Wie wir")) continue; // The oath's, cut over two passages.
      expect(all, right).toContain(marks(right));
    }
    expect(all).toContain("so weit nämlich unser dem Kaiser geleisteter Eid es erlauben wird.");
    expect(all).not.toContain("nachgesprochen");
    for (const kept of ["Das ruhig, mächtig Daurende erzeugen.", "Den Tod nach Kriegesrecht!", "Pasteien", "Querfeldein", "Sie bekam Euch übel, die Lektion.", "Der führt ’s Kommando nicht"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("sets the edition's marks as the print's, and closes and reopens the oath in each of its passages", () => {
    expect(all).not.toMatch(/[»«–'‹›]/);
    expect(all).toContain("Ich stand dabei. „Das Wort ist frei,");
    const oath = texts.filter((text) => text.startsWith("MAX. „") && /Verbündnis|verpflichten|Genehmhalten|Unterschrift unsers/.test(text));
    expect(oath).toHaveLength(4);
    for (const text of oath) expect(text, text).toMatch(/^MAX\. „[^„“]+“/);
  });

  it("leaves out the stage directions, the lists of characters and the settings", () => {
    for (const left of ["Marketenderzelte, davor", "Personen", "Herzog zu Friedland, kaiserlicher Generalissimus", "Gesprochen bei Wiedereröffnung", "Sein Gemüt arbeitet heftig", "Der Vorhang fällt"]) {
      expect(all, left).not.toContain(left);
    }
    // Max's words set in parentheses are his own ("Du aber könntest / (Du hasts getan) den frömmsten auch mißdeuten").
    expect(all.replace("\n(Du hasts getan) den frömmsten", "\nden frömmsten")).not.toMatch(/[()]/);
    expect(passageWith("(Du hasts getan)")).toContain("Du aber könntest\n(Du hasts getan) den frömmsten auch mißdeuten.");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n |  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends its passages on a sentence, but for the 0.5% the corpus allows, with their quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length / AS_CUT, cut.map((t) => t.slice(-50)).join(" | ")).toBeLessThanOrEqual(0.005);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(Object.values(FILES).some((id) => !existsSync(TEI(id))))("keeps every word of each part, in order", async () => {
    const { ERRATA, DIRECTION_PARAGRAPHS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const read = (key: keyof typeof FILES) => sourceLetters(readFileSync(TEI(FILES[key]), "utf8"), ERRATA[key], key === "tod" ? DIRECTION_PARAGRAPHS : []);
    const bookLetters = (b: number) => letters(book.passages.filter(([section]) => bookOf(section) === b).map(([, , text]) => text.replace(SPEAKER_LABEL, "$1")).join("\n"));
    expect(bookLetters(0)).toBe(read("prolog") + read("lager"));
    expect(bookLetters(1)).toBe(read("piccolomini"));
    expect(bookLetters(2)).toBe(read("tod"));
  });
});
