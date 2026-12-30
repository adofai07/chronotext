// Der Prozess, Franz Kafka (scripts/works/de/der-prozess.mjs): checks the built book file directly
// (public/books/der-prozess.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=der-prozess --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them, never
// across the chapter's scene break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "der-prozess";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  GUTENBERG: number;
  CHAPTERS: { heading: string[]; label: string }[];
  ERRATA: [string, string, number?][];
};
type Gutenberg = { stripGutenbergBoilerplate: (raw: string) => string };

/** The Gutenberg file as the build caches it (the check against the source is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/69327.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1558;
/** The chapters, cited by the print's two-line headings. */
const LABELS = [
  "Erstes Kapitel, Verhaftung · Gespräch mit Frau Grubach · Dann Fräulein Bürstner",
  "Zweites Kapitel, Erste Untersuchung",
  "Drittes Kapitel, Im leeren Sitzungssaal · Der Student · Die Kanzleien",
  "Viertes Kapitel, Die Freundin des Fräulein Bürstner",
  "Fünftes Kapitel, Der Prügler",
  "Sechstes Kapitel, Der Onkel · Leni",
  "Siebentes Kapitel, Advokat · Fabrikant · Maler",
  "Achtes Kapitel, Kaufmann Block · Kündigung des Advokaten",
  "Neuntes Kapitel, Im Dom",
  "Zehntes Kapitel, Ende",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Der Prozess (der-prozess)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Der Prozess"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Der Prozess",
      englishTitle: "The Trial",
      language: "de",
      author: "Franz Kafka",
      category: "novels",
      yearLabel: "1925",
    });
    expect(work.description).toMatch(/^Der Bankprokurist Josef K\. wird am Morgen seines dreißigsten Geburtstags verhaftet/);
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the ten chapters in order, cited by their headings", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(new Set(order).size).toBe(LABELS.length);
    // Each chapter opens where the print opens it.
    const firsts = LABELS.map((_, k) => texts[book.passages.findIndex(([section]) => section === k)]);
    expect(firsts[1].startsWith("K. war telephonisch verständigt worden, daß am nächsten Sonntag")).toBe(true);
    expect(firsts[8].startsWith("K. bekam den Auftrag, einem italienischen Geschäftsfreund der Bank")).toBe(true);
    expect(firsts[9].startsWith("Am Vorabend seines 31. Geburtstages – es war gegen 9 Uhr abends")).toBe(true);
  });

  it("opens on the arrest and closes on K.'s death, without the title page, the headings or Brod's afterword", () => {
    expect(texts[0].startsWith("Jemand mußte Josef K. verleumdet haben, denn ohne daß er etwas Böses getan hätte, wurde er eines Morgens verhaftet.")).toBe(true);
    expect(texts.at(-1)!.endsWith("„Wie ein Hund!“ sagte er, es war, als sollte die Scham ihn überleben.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The scene the print parts from the arrest with an asterisk opens a passage.
    expect(texts.some((text) => text.startsWith("In diesem Frühjahr pflegte K. die Abende in der Weise zu verbringen"))).toBe(true);
    for (const left of ["NACHWORT", "Nachwort", "Max Brod", "Liebster Max", "VERLAG DIE SCHMIEDE", "ERSTES KAPITEL", "VERHAFTUNG", "Kapitel"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the print's dash, restores the print where the transcription departs from it, and keeps its spelling and slips", () => {
    // The print's en dash, which the transcription keys as an em dash or a hyphen between spaces.
    expect(all).toContain("An einem Wintervormittag – draußen fiel Schnee im trüben Licht – saß K.");
    expect(all).not.toMatch(/—|(?<=\s)-(?=\s)/);
    // The errata, each read on the scan.
    for (const read of [
      "Die meisten waren schwarz angezogen, in alten lange",
      "in ihre Bärte, keiner kehrte sich",
      "Was dieser hier z. B.“ – er zeigte auf Willem – „über seine",
      "wozu ihm K. einlud, hatte er keine Zeit",
      "war offenbar nur zu dem Zweck erfunden",
      "trotzdem ihm die eilige und dringliche Art",
      "ein bitterer anfeurender Geruch",
      "Du hast wahrscheinlich zu seinem vollständigen Zusammenbrechen",
      "über das Verhör auszuforschen",
      "Rückzug offen gelassen. K. blickte er",
      "fragte K., „Er hat sie nicht erfüllt.",
      "bewirkten Lächeln. „Guten Morgen!“",
      "an K.’s Ohr, „seit gestern",
      "quer über K.’s Weg, Kaminer",
      "daß es nur K. sein konnte, der so leise klopfte",
      "die Tür auf. „Steigen Sie ohne Scheu",
      "setzen. K. jagte ihn aber herunter.",
      "mit mir gesprochen hat. Man kann noch die Stunden",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const transcribed of ["angezogenen,", "ihre Barte", "wozu ihn K.", "anfeuernder", "im seinem", "Verhör ausforschen", "offengelassen", "Lächeln, „Guten", "nur K,", "auf, „Steigen", "setzen, K."]) {
      expect(all, transcribed).not.toContain(transcribed);
    }
    // The transcription's mending of the printer's slips, kept; the print's own slips and spelling, kept.
    for (const kept of ["dem telephonischen Gespräch zu, das gerade hergestellt worden war", "Auch erschütterst du das Vertrauen, das er in mich setzt", "„O bitte gewiß,“ sagte der Mann, und trat ein wenig zur Seite", "‚Das ist also alles,‘ dachte K., ‚sie bietet sich mir an", "„Wieder nur Untersuchungsricher,“", "telephonieren", "Bureau", "½10 Uhr", "etwa 40 jähriger Mann"]) {
      expect(all, kept).toContain(kept);
    }
    expect(passageWith("„Sie wollten mir auch ein Geheimnis sagen.")).toContain("„Sie wollten mir auch ein Geheimnis sagen.“ „Wahrhaftig,“ sagte K.");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]"'»«\uE000-\uF8FF\u0000-\u001F\u2060『』‹›]|^\s|\s$|  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends a passage on a sentence but where a period longer than a card is cut at a comma, with its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.every((text) => text.endsWith(",")), cut.join("\n")).toBe(true);
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(0.005);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect((text.match(/‚/g) ?? []).length, text).toBe((text.match(/‘/g) ?? []).length);
      // No passage ends on an abbreviation the sentence rules know ("z. B.").
      expect(text, text).not.toMatch(/z\. B\.[“‘]?$/);
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the ten chapters, in order, but where an erratum changes one", async () => {
    const { stripGutenbergBoilerplate } = await load<Gutenberg>("../../../scripts/lib/gutenberg.mjs");
    const { CHAPTERS, ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const text = stripGutenbergBoilerplate(readFileSync(FILE, "utf8"));
    const headings = new Set(CHAPTERS.flatMap((chapter) => chapter.heading));
    const novel = text.slice(text.indexOf("ERSTES KAPITEL"), text.indexOf("\nNACHWORT\n"));
    const source = letters(
      novel
        .split("\n")
        .filter((line) => !headings.has(line.trim()))
        .join("\n"),
    );
    expect(source.startsWith("JemandmußteJosefKverleumdethaben")).toBe(true);
    // The errata that change letters, each made once in the source's letters as the module makes it in the text.
    const read = ERRATA.reduce((out, [from, to]) => {
      const [a, b] = [letters(from), letters(to)];
      if (a === b) return out;
      expect(out.split(a).length - 1, from).toBe(1);
      return out.replace(a, b);
    }, source);
    expect(letters(texts.join(""))).toBe(read);
  });
});
