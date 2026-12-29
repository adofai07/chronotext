// Maria Stuart, Friedrich Schiller (scripts/works/de/maria-stuart.mjs): checks the built book file directly
// (public/books/maria-stuart.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=maria-stuart --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/maria-stuart.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Part = { kind: "prose"; label: string; paragraphs: string[] } | { kind: "play"; label: string; speeches: { speaker: string; lines: string[] }[] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; ERRATA: [string, string, number?][]; OPTIONS: Record<string, unknown> };
type Reader = { readDtaPlay: (xml: string, options: Record<string, unknown>) => { parts: Part[] } };
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the coverage checks are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 720;
/** The speakers, in capitals, as the print heads them (Talbot also as SCHREWSBURY, Elisabeth once as KÖNIGIN). */
const SPEAKERS = [
  "KENNEDY", "PAULET", "MARIA", "MORTIMER", "BURLEIGH", "DAVISON", "KENT", "ELISABETH", "AUBESPINE", "BELLIEVRE", "TALBOT", "LEICESTER",
  "SCHREWSBURY", "OKELLY", "LEICESTER und KENT", "OFFIZIER", "PAGE", "KÖNIGIN", "OFFICIER", "MELVIL", "KURL", "BURGOYN", "ZWEITE KAMMERFRAU",
  "DIE KAMMERFRAUEN",
];
const ORDINALS = ["Erster", "Zweiter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebenter", "Achter", "Neunter", "Zehnter", "Eilfter", "Zwölfter", "Dreizehnter", "Vierzehnter"];
/** The scenes of each act; the print heads the fifth act's fifteenth "Letzter Auftritt". */
const SCENES = [
  ...ORDINALS.slice(0, 8).map((n) => `Erster Aufzug, ${n} Auftritt`),
  ...ORDINALS.slice(0, 9).map((n) => `Zweiter Aufzug, ${n} Auftritt`),
  ...ORDINALS.slice(0, 8).map((n) => `Dritter Aufzug, ${n} Auftritt`),
  ...ORDINALS.slice(0, 12).map((n) => `Vierter Aufzug, ${n} Auftritt`),
  ...ORDINALS.slice(0, 14).map((n) => `Fünfter Aufzug, ${n} Auftritt`),
  "Fünfter Aufzug, Letzter Auftritt",
];
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const SPEAKER_LABEL = new RegExp(`(^|\\n)(?:${SPEAKERS.map(escape).join("|")})\\. `, "g");
/** Letters and figures only: what "every word in order" compares. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/**
 * The words of the play as the TEI file has them, read without the module's reader: the body (the imprint is in the
 * back) without the list of characters (its division), the stage directions, speakers' headings, act and scene
 * headings (with the place an act's heading names) and running heads; the corrections the DTA marks taken; long s
 * and the small e over a vowel as the module writes them.
 */
function sourceLetters(xml: string) {
  const body = xml.slice(xml.indexOf("<body>"), xml.indexOf("</body>"));
  const text = body
    .replace(/<div n="1"><head>(?:(?!<\/head>)[\s\S])*Perſonen[\s\S]*?<\/div>/, "")
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
    .replace(/<choice><sic>[\s\S]*?<\/sic><corr>([\s\S]*?)<\/corr><\/choice>/g, "$1")
    .replace(/<(stage|speaker|head)\b[^>]*>[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/ſ/g, "s")
    .replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"])
    .normalize("NFC");
  return letters(text);
}
/** The module's reading as one string, speech after speech. */
const readingText = (parts: Part[]) => parts.map((part) => (part.kind === "prose" ? part.paragraphs.join(" ") : part.speeches.map((s) => s.lines.join(" ")).join(" "))).join(" ");

describe("Maria Stuart (maria-stuart)", () => {
  it("is one book, Maria Stuart", () => {
    expect(book.id).toBe("maria-stuart");
    expect(book.books).toEqual(["Maria Stuart"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>("../../../scripts/works/de/maria-stuart.mjs")).default;
    expect(work).toMatchObject({
      id: "maria-stuart",
      title: "Maria Stuart",
      englishTitle: "Mary Stuart",
      language: "de",
      author: "Friedrich Schiller",
      category: "plays-epics",
      format: "play",
      yearLabel: "1801",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Vom Streit um Marias Schmuck im Schloss zu Fotheringhay über die Begegnung der beiden Königinnen bis zu Elisabeth, die nach der Hinrichtung allein zurückbleibt, das Trauerspiel in seinen fünf Aufzügen.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/schiller_stuart_1801" });
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Maria Stuart"]);
  });

  it("has the five acts' 52 scenes in order, as the print heads them, without the places the acts name", () => {
    expect(book.sections).toEqual(SCENES.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(SCENES.length - 1);
  });

  it("opens on the quarrel over Maria's jewels and closes on Kent's news of Leicester", () => {
    expect(texts[0]).toBe("KENNEDY. Was macht ihr, Sir? Welch neue Dreistigkeit!\nZurück von diesem Schrank!\nPAULET. Wo kam der Schmuck her?\nVom obern Stock ward er herabgeworfen,\nDer Gärtner hat bestochen werden sollen\nMit diesem Schmuck — Fluch über Weiberlist!");
    expect(texts.at(-1)!.endsWith("ELISABETH. Graf Lester komme her!\nKENT. Der Lord läßt sich\nEntschuldigen, er ist zu Schiff nach Frankreich.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker in capitals at the start of a line", () => {
    for (const text of texts) {
      expect(text, text).toMatch(new RegExp(`^(?:${SPEAKERS.map(escape).join("|")})\\. `));
      for (const line of text.split("\n")) {
        const speaker = /^(\p{Lu}[\p{Lu} ]*(?: und \p{Lu}[\p{Lu} ]*)*)\. /u.exec(line)?.[1];
        if (speaker && speaker.length > 1) expect(SPEAKERS, line).toContain(speaker);
      }
    }
  });

  it("keeps every line of verse on a line of its own, the word the print breaks at a line's end too", () => {
    expect(passageWith("Wenn es die Unglückselige, die Glaubens-")).toContain("Wenn es die Unglückselige, die Glaubens-\nVerwandte, und die Wittwe seines Königs");
    // The print's repeated opening marks go; each quotation is closed once.
    for (const text of texts) expect((text.match(/„/g) ?? []).length, text).toBe((text.match(/[“”]/g) ?? []).length);
  });

  it("leaves out the stage directions, the cast list and the places the acts' headings name", () => {
    for (const left of ["Im Schloß zu Fotheringhay", "Ein Zimmer", "Der Pallast zu Westminster", "Sich über den Schrank machend", "Amme der Königin von Schottland", "Gefangne in England", "Ritter, Hüter der Maria", "Baron von Burleigh"]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).not.toMatch(/[()]/);
  });

  it("puts right the keyers' misreadings, and keeps the print's spelling", async () => {
    const { ERRATA } = await load<Module>("../../../scripts/works/de/maria-stuart.mjs");
    for (const [wrong, right] of ERRATA) {
      // A word added ("du fürchten" → "du zu fürchten") leaves the wrong reading inside the right one, or nearly.
      if (!letters(right).includes(letters(wrong))) expect(all, wrong).not.toContain(wrong);
      expect(all, right).toContain(right);
    }
    // The DTA's own corrections of two misprints are taken, and the letters it supplies where the copy lost them.
    for (const kept of ["der segenvollen Tage", "Doch dieser Wahnsinn selbst", "Unbedeutende", "Uibungen", "Oehm", "Lang lebe meine königliche Frau", "Wohl ist es keiner"]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/[ſ\u0364¬#″']/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n |  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
  });

  it("ends its passages on a sentence, but for the 0.5% the corpus allows, with their quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length / AS_CUT, cut.map((t) => t.slice(-50)).join(" | ")).toBeLessThanOrEqual(0.005);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the dialogue, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { readDtaPlay } = await load<Reader>("../../../scripts/works/de/die-raeuber.mjs");
    const { OPTIONS } = await load<Module>("../../../scripts/works/de/maria-stuart.mjs");
    const xml = await dtaTei("kernBelletristik", "schiller_stuart_1801");
    // The module's reading, before its errata, has every word the TEI file has outside the directions and headings…
    expect(letters(readingText(readDtaPlay(xml, { ...OPTIONS, errata: [] }).parts))).toBe(sourceLetters(xml));
    // …and the passages, their speakers' names aside, are its reading with the errata, whole and in order.
    expect(letters(all.replace(SPEAKER_LABEL, "$1"))).toBe(letters(readingText(readDtaPlay(xml, OPTIONS).parts)));
  });
});
