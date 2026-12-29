// Minna von Barnhelm, Gotthold Ephraim Lessing (scripts/works/de/minna-von-barnhelm.mjs): checks the built book file
// directly (public/books/minna-von-barnhelm.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=minna-von-barnhelm --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/minna-von-barnhelm.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Fix = [string, string, number];
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; ERRATA: Fix[]; QUOTES: Fix[]; fixStructure: (xml: string) => string };
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the coverage check is skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 668;
/** The speakers, as the print heads their speeches (Tellheim's shortened name written out). */
const SPEAKERS = ["JUST", "DER WIRTH", "VON TELLHEIM", "DIE DAME", "DER BEDIENTE", "WERNER", "DAS FRÄULEIN", "FRANCISKA", "RICCAUT", "DER FELDJÄGER", "DER EINE BEDIENTE", "DER ANDERE BEDIENTE", "DER GRAF"];
const ACTS: [string, string[]][] = [
  ["Erster", ["Erster", "Zweyter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebender", "Achter", "Neunter", "Zehnter", "Eilfter", "Zwölfter"]],
  ["Zweyter", ["Erster", "Zweyter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebender", "Achter", "Neunter"]],
  ["Dritter", ["Erster", "Zweyter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebender", "Achter", "Neunter", "Zehnter", "Eilfter", "Zwölfter"]],
  ["Vierter", ["Erster", "Zweyter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebender", "Achter"]],
  ["Fünfter", ["Erster", "Zweyter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebender", "Achter", "Neunter", "Zehnter", "Eilfter", "Zwölfter", "Dreyzehnter", "Vierzehnter", "Funfzehnter"]],
];
/** The text with its whitespace and quotation marks gone (QUOTES sets the print's marks as German sets them now). */
/** Fraktur's one capital for I and J, which the transcription keys as J and the module sets as I before a consonant. */
const frakturI = (text: string) => text.replace(/(?<![\p{L}\p{M}\p{N}])J(?=[bcdfghjklmnpqrstvwxzßBCDFGHJKLMNPQRSTVWXZ])/gu, "I");
const bare = (text: string) => frakturI(text).replace(/[\s„“”‟]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/**
 * The words of the play as the TEI file has them, read without the DTA helper: the body's text without the stage
 * directions, speakers' headings, scene headings, running heads and notes, the corrections the DTA marks taken, long s
 * and the small e over a vowel as the module writes them, and a word broken at a line's end joined.
 */
function sourceWords(xml: string) {
  const body = xml.slice(xml.indexOf("<body>"));
  const text = body
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
    .replace(/<choice><sic>[\s\S]*?<\/sic><corr>([\s\S]*?)<\/corr><\/choice>/g, "$1")
    .replace(/<(stage|speaker|head)\b[^>]*>[\s\S]*?<\/\1>/g, " ")
    .replace(/<(lb|pb)\b[^>]*\/>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/ſ/g, "s")
    .replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"])
    .normalize("NFC")
    .replace(/[„“”‟]/g, "")
    .replace(/[-¬]\s*\n\s*(?=\p{Ll})/gu, "");
  return bare(text);
}

describe("Minna von Barnhelm (minna-von-barnhelm)", () => {
  it("is one book, Minna von Barnhelm", () => {
    expect(book.id).toBe("minna-von-barnhelm");
    expect(book.books).toEqual(["Minna von Barnhelm"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>("../../../scripts/works/de/minna-von-barnhelm.mjs")).default;
    expect(work).toMatchObject({
      id: "minna-von-barnhelm",
      title: "Minna von Barnhelm",
      englishTitle: "Minna von Barnhelm",
      language: "de",
      author: "Gotthold Ephraim Lessing",
      category: "plays-epics",
      format: "play",
      yearLabel: "1767",
      joiner: "\n",
    });
    expect(work.description).toBe("Von Justs Traum vom Wirt, der seinen Herrn aus dem Zimmer gesetzt hat, bis zu Werners Verlobung mit Franciska, das Lustspiel vom Soldatenglück in seinen fünf Aufzügen.");
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/lessing_minna_1767" });
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Minna von Barnhelm"]);
  });

  it("has the five acts' 56 scenes in order, as the print heads them", () => {
    const labels = ACTS.flatMap(([act, scenes]) => scenes.map((scene) => `${act} Aufzug, ${scene} Auftritt`));
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens on Just's dream and closes on Werner's offer to Franciska", () => {
    expect(texts[0].startsWith("JUST. Schurcke von einem Wirthe! Du, uns? — Frisch, Bruder! — Schlag zu, Bruder! —\nHe da! schon wieder?")).toBe(true);
    expect(texts.at(-1)!.endsWith("WERNER. Topp! — Ueber zehn Jahr ist Sie Frau Generalinn, oder Wittwe!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker in capitals at the start of a line, Tellheim's shortened name written out", () => {
    for (const text of texts) {
      expect(text, text).toMatch(new RegExp(`^(?:${SPEAKERS.join("|")})\\. `));
      for (const line of text.split("\n")) {
        const speaker = /^([A-ZÄÖÜ][A-ZÄÖÜ ]*)\. /.exec(line)?.[1];
        if (speaker) expect(SPEAKERS, line).toContain(speaker);
      }
    }
    expect(all).not.toMatch(/^V\.? TELLHEIM|^RICCANT|^WIRTH\. Der Tropfen/m);
    // Just's "Herr Wirth." runs over a line's end, which the transcription keys as the Wirth's heading.
    expect(passageWith("Mache Er Sich keine Mühe")).toContain("JUST. Mache Er Sich keine Mühe, Herr Wirth. Der Tropfen soll zu Gift werden");
    // The monologues the print gives no heading, their speaker named by the direction above them.
    expect(passageWith("Das ist kein unebenes Frauenzimmerchen!")).toMatch(/^WERNER\. /);
    expect(passageWith("Meine ganze Seele hat neue Triebfedern bekommen.")).toMatch(/^VON TELLHEIM\. /);
  });

  it("leaves out the stage directions, the front matter and the end mark", () => {
    for (const left of ["hohlt aus", "Ende der Minna", "Die Scene ist abwechselnd", "Bedienter des Majors", "nimmt es"]) expect(all, left).not.toContain(left);
    expect(all).not.toMatch(/[()]/);
  });

  it("sets the print's quotation marks as German sets them now, each quotation closed", async () => {
    const { QUOTES } = await load<Module>("../../../scripts/works/de/minna-von-barnhelm.mjs");
    for (const [, set] of QUOTES) expect(all, set).toContain(set.replace(/^„/, ""));
    expect(all).not.toMatch(/[”‟]|\p{L}„|[.!?]„/u);
    expect(passageWith("„Was der Herr Major mir schuldig:")).toContain("„Was der Herr Major mir schuldig: Drey und einen halben Monat Lohn, den Monat 6 Thaler, macht 21 Thaler.");
    expect(passageWith("„Mein lieber Major von Tellheim!“")).toContain("„Ich thue Euch zu wissen,");
    // Fraktur's one capital for I and J, keyed as J before a consonant, is set as I (frakturI).
    expect(all).not.toMatch(/(?<![\p{L}\p{M}\p{N}])J[bcdfghjklmnpqrstvwxzßBCDFGHJKLMNPQRSTVWXZ]/u);
    expect(passageWith("wohlaffektionirter König ꝛc.“")).toMatch(/^DAS FRÄULEIN\. „/);
  });

  it("puts right the keyers' misreadings and the print's own slips, and keeps its spelling and the Chevalier's French", async () => {
    const { ERRATA } = await load<Module>("../../../scripts/works/de/minna-von-barnhelm.mjs");
    for (const [wrong, right] of ERRATA) {
      if (!right.includes(wrong)) expect(all, wrong).not.toContain(wrong);
      expect(all, right).toContain(right);
    }
    for (const kept of ["Schurcke", "Budel", "Kriepel", "unversört", "Thellheim", "Vous me connoissés", "& il n’y a point", "Prensd’or", "ma bel enfant"]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/[ſ\u0364¬]/);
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

  it("ends every passage on a sentence but where a speech breaks off unpunctuated, with its quotation marks paired", () => {
    // The Chevalier takes the Fräulein's money in IV, 2 with "donnés (nimmt es)", the print setting no mark.
    const open = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(open).toHaveLength(1);
    expect(open[0].endsWith("\nRICCAUT. Donnés toujours, Mademoiselle, donnés")).toBe(true);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the dialogue, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { ERRATA, fixStructure } = await load<Module>("../../../scripts/works/de/minna-von-barnhelm.mjs");
    let source = sourceWords(fixStructure(await dtaTei("kernBelletristik", "lessing_minna_1767")));
    // The print's end mark, a paragraph of its own after the last speech.
    expect(source.endsWith(bare("Ende der Minna von Barnhelm, oder des Soldatenglücks."))).toBe(true);
    source = source.slice(0, -bare("Ende der Minna von Barnhelm, oder des Soldatenglücks.").length);
    for (const [wrong, right] of ERRATA) source = source.split(bare(wrong)).join(bare(right));
    // Each passage names the speaker of each speech it holds, and of the speech it opens inside.
    const words = all.replace(new RegExp(`(^|\\n)(?:${SPEAKERS.join("|")})\\. `, "g"), "$1");
    expect(bare(words)).toBe(source);
  });
});
