// Karl May, Durch Wüste und Harem and Durchs wilde Kurdistan (scripts/works/de/orientzyklus.mjs): checks the built book
// file directly (public/books/orientzyklus.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=orientzyklus --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "orientzyklus";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Volume = { title: string; gutenberg: number; titles: string[]; spec: { start: string; end: string } };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  VOLUMES: Volume[];
  NORMALIZED: [string, string][];
  KURDISTAN_ERRATA: [string, string, number?][];
  labelsOf: (volume: Volume) => string[];
};

/** Passages as cut, before any review: Band I's, then Band II's. */
const AS_CUT = [4241, 4428];
/** The passages whose quotation marks stay unpaired, as printed: a song inside a speech, the end of the Kurd's tale. */
const UNPAIRED = ["„Ich glaub’, es ist — — —“", "so lange die Erde steht.““"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The passages of book `b`. */
const ofBook = (b: number) => book.passages.filter(([section]) => book.sections[section][0] === b).map(([, , text]) => text);

describe("Durch die Wüste und Durchs wilde Kurdistan (orientzyklus)", () => {
  it("is two books, the two volumes", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Durch Wüste und Harem", "Durchs wilde Kurdistan"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    const total = AS_CUT[0] + AS_CUT[1];
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(total * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(total);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Durch die Wüste und Durchs wilde Kurdistan",
      englishTitle: "In the Desert and Through Wild Kurdistan (The Orient Cycle, I–II)",
      language: "de",
      author: "Karl May",
      category: "novels",
      yearLabel: "1892",
    });
    expect(work.description).toMatch(/^Die ersten zwei Bände von Karl Mays Orientzyklus, „Durch Wüste und Harem“ und „Durchs wilde Kurdistan“/);
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has each volume's chapters, in order", async () => {
    const { VOLUMES, labelsOf } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(VOLUMES.map((volume) => volume.titles.length)).toEqual([12, 7]);
    expect(book.sections).toEqual(VOLUMES.flatMap((volume, b) => labelsOf(volume).map((label) => [b, label])));
    expect(book.sections[0][1]).toBe("Erstes Kapitel, Ein Todesritt");
    expect(book.sections[11][1]).toBe("Zwölftes Kapitel, Das große Fest");
    expect(book.sections.at(-1)![1]).toBe("Siebentes Kapitel, Der Geist der Höhle");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens each volume where its journey goes on and ends each as printed, without the books' matter", () => {
    const [first, second] = [ofBook(0), ofBook(1)];
    expect(first[0].startsWith("„Und ist es wirklich wahr, Sihdi, daß du ein Giaur bleiben willst, ein Ungläubiger, welcher verächtlicher ist als ein Hund, widerlicher als eine Ratte, die nur Verfaultes frißt?“")).toBe(true);
    expect(first.at(-1)!.endsWith("Dann ritten wir denselben Weg zurück, den wir gekommen waren.")).toBe(true);
    expect(second[0].startsWith("Wir kehrten von dem Besuche des Häuptlings der Badinankurden zurück.")).toBe(true);
    expect(second.at(-1)!.endsWith("freilich konnte ich nicht erwarten, daß der Inhalt ein so überraschender sei. —")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The title pages, the publisher's preface, the printer's line, May's footnotes and the transcriptions' notes.
    for (const left of ["Reiseromane", "Fehsenfeld", "Vorwort", "Herausgeber und Verleger", "Hoffmann", "Fußnoten", "Footnote", "Anmerkungen zur", "Transcriber", "normalized", "Lichtauslöscher", "Mekkapilger"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the print's quotation marks „…“ and ‚…‘ and its capitals Ae, Oe, Ue back, and keeps the text clean", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      // The print's equals sign stays ("sol — sagha = links — rechts").
      expect(text, text).not.toMatch(/[_#+~*|{}<>[\]'"–»«›‹ÄÖÜ\u00A0\u2060『』「」\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| {2}| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
    expect(passageWith("den Löwen, den ‚Herdenwürgenden‘")).toContain("meine Kugel hat den Löwen, den ‚Herdenwürgenden‘ getroffen.");
    expect(passageWith("Des Weibes Stimme")).toContain("„Weil der Prophet sagt: „„Des Weibes Stimme ist wie der Gesang des Bülbül, aber ihre Zunge ist voll Gift wie die Zunge der Natter.““ Hast du das noch nicht gelesen?“");
    expect(passageWith("Ja abana ’Iledsi")).toContain("Ja abana ’Iledsi, fi ’s — semavati, jata — haddeso ’smoka?“");
    for (const kept of ["Aegyptens", "Ueberall", "Thal", "giebt", "Sihdi", "’n Ofen", "’ne Senitscha", "D’rum laß dir ’mal sag’n"]) expect(all, kept).toContain(kept);
  });

  it("restores the print's spelling where the first transcription made it consistent", async () => {
    const { NORMALIZED } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(NORMALIZED).toHaveLength(43);
    for (const read of ["nach dem Dra el Hauna heruntergestiegen", "Zwei Pferde und ein Djemmel!", "„Hamdullillah, Preis sei Gott, Effendi!", "Das ist ja der Scheitan", "er gehört Muhammed Emin", "Kalaat el Dschebber", "Ihr wollt zu Amad al Ghandur", "vierten Infanterie-Regimente", "Bis Dscherajah stehen Posten"]) {
      expect(all, read).toContain(read);
    }
    // Elsewhere the print has the transcription's spellings.
    expect(count(all, /Mohammed Emin/g)).toBeGreaterThan(50);
    expect(count(all, /Scheïtan/g)).toBeGreaterThan(count(all, /Scheitan/g));
  });

  it("mends the second transcription's slips, read on the scan, and takes the corrections the transcriptions list", () => {
    for (const read of [
      "gegen die Vorführung dieses Vogels",
      "Sie meinen, daß sein Kopf",
      "„Mein Diener hat euch eingelassen.",
      "und der Mutesselim mußte dich ihm beschreiben. „Er ist’s!“ rief er dann",
      "„Vom Anatoli Kasi Askeri?“",
      "Und die, die ist nicht gut!",
      "Als augenblickliche Bestätigung",
      "Ich bin ein Türke, kein Kurde",
      "„Ja, ich weiß es, und ich will es euch sagen: Alle sind gefangen von den Haddedihn, und nicht ein einziger ist entkommen.“",
      "Weil ich bei dir haussuchen muß.",
      "und seine Lippen blau vor Wut",
    ]) {
      expect(all, read).toContain(read);
    }
    expect(all).not.toMatch(/Verführung dieses|Betätigung meiner|\buud\b|\bnnd\b|entkommen\.„/);
  });

  it("ends every passage on a sentence, and pairs its quotation marks, but where the print leaves them unpaired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    const unpaired = texts.filter((text) => curlyUnpaired(text, "de") || quotesUnpaired(text, "de") || count(text, /‚/g) !== count(text, /‘/g));
    expect(unpaired.map((text) => UNPAIRED.find((snippet) => text.includes(snippet)))).toEqual(UNPAIRED);
  });

  it("keeps every letter of both volumes, in order, but the footnotes and where an erratum changes one", async () => {
    const { VOLUMES, NORMALIZED, KURDISTAN_ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    for (const [b, volume] of VOLUMES.entries()) {
      const file = new URL(`../../../.cache/gutenberg/${volume.gutenberg}.txt`, import.meta.url);
      if (!existsSync(file)) continue;
      const lines = readFileSync(file, "utf8").replace(/\r/g, "").split("\n");
      const from = lines.findIndex((line) => line.trim() === volume.spec.start);
      const to = lines.findIndex((line) => line.trim() === volume.spec.end);
      expect(from).toBeGreaterThan(0);
      expect(to).toBeGreaterThan(from);
      const ordinals = ["Erstes", "Zweites", "Drittes", "Viertes", "Fünftes", "Sechstes", "Siebentes", "Achtes", "Neuntes", "Zehntes", "Elftes", "Zwölftes"];
      const headings = new Set([...ordinals.map((ordinal) => `${ordinal} Kapitel.`), ...volume.titles.map((title) => `${title}.`)]);
      // The errata, made in the transcription as it wraps its lines (a space in one matches any whitespace).
      let text = lines.slice(from, to).join("\n");
      for (const [was, read, times = 1] of b === 0 ? NORMALIZED : KURDISTAN_ERRATA) {
        const pattern = new RegExp(was.split(/ +/).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+"), "g");
        expect(text.match(pattern)?.length, was).toBe(times);
        text = text.replace(pattern, () => read);
      }
      // Band I's footnotes are indented blocks under their paragraphs, opening with their number in brackets.
      const kept = text.split(/\n\s*\n/).filter((block) => !/^\s+\[\d+\] /.test(block.replace(/^\n+/, "")) && !headings.has(block.trim()));
      let source = letters(kept.join("\n").replace(/\[\d+\]/g, ""));
      if (b === 0) source = source.replace(/[ÄÖÜ]/g, (capital) => ({ Ä: "Ae", Ö: "Oe", Ü: "Ue" })[capital]!);
      expect(letters(ofBook(b).join("")), volume.title).toBe(source);
    }
  });
});
