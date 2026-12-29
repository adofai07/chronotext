// Nathan der Weise, Gotthold Ephraim Lessing (scripts/works/de/nathan-der-weise.mjs): checks the built book file
// directly (public/books/nathan-der-weise.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=nathan-der-weise --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/nathan-der-weise.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Fix = [string, string, number];
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; ERRATA: Fix[]; QUOTES: Fix[]; fixStructure: (xml: string) => string };
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the coverage check is skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 731;
/** The speakers, as the print heads their speeches, and JEMAND for the one speech it heads with none. */
const SPEAKERS = ["SALADIN und SITTAH", "DAJA", "NATHAN", "RECHA", "DERWISCH", "AL-HAFI", "TEMPELHERR", "DER TEMPELHERR", "KLOSTERBRUDER", "SITTAH", "SALADIN", "PATRIARCH", "JEMAND", "EIN SKLAVE", "EIN MAMELUK", "DER MAMELUK", "EIN ZWEYTER MAMELUK", "ZWEYTER MAMELUK", "EIN DRITTER MAMELUK", "DRITTER MAMELUK", "MANSOR"];
const ORDINALS = ["Erster", "Zweyter", "Dritter", "Vierter", "Fünfter", "Sechster"];
const ACTS: [string, string[]][] = [
  ["Erster", ORDINALS],
  ["Zweyter", [...ORDINALS, "Siebender", "Achter", "Neunter"]],
  ["Dritter", [...ORDINALS, "Siebender", "Achter", "Neunter", "Zehnter"]],
  ["Vierter", [...ORDINALS, "Siebenter", "Achter"]],
  ["Fünfter", [...ORDINALS, "Siebender", "Letzter"]],
];
/** The text with its whitespace and quotation marks gone (QUOTES sets two closing marks as German sets them now). */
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
 * directions, speakers' headings, scene headings, running heads, notes and the cast list, the corrections the DTA marks
 * taken, long s and the small e over a vowel as the module writes them, and a word broken at a line's end joined.
 */
function sourceWords(xml: string) {
  const body = xml.slice(xml.indexOf("<body>"));
  const text = body
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
    .replace(/<castList\b[^>]*>[\s\S]*?<\/castList>/g, "")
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

describe("Nathan der Weise (nathan-der-weise)", () => {
  it("is one book, Nathan der Weise", () => {
    expect(book.id).toBe("nathan-der-weise");
    expect(book.books).toEqual(["Nathan der Weise"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>("../../../scripts/works/de/nathan-der-weise.mjs")).default;
    expect(work).toMatchObject({
      id: "nathan-der-weise",
      title: "Nathan der Weise",
      englishTitle: "Nathan the Wise",
      language: "de",
      author: "Gotthold Ephraim Lessing",
      category: "plays-epics",
      format: "play",
      yearLabel: "1779",
      joiner: "\n",
    });
    expect(work.description).toBe("Von Nathans Heimkehr nach dem Brand seines Hauses über die Ringparabel bis zur Umarmung der wiedergefundenen Geschwister, das dramatische Gedicht in seinen fünf Aufzügen.");
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/lessing_nathan_1779" });
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Nathan der Weise"]);
  });

  it("has the five acts' 41 scenes in order, the third act's misnumbered scenes counted on", () => {
    const labels = ACTS.flatMap(([act, scenes]) => scenes.map((scene) => `${act} Aufzug, ${scene} Auftritt`));
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
    // The parable is the third act's seventh scene, the Templar's monologue after it the eighth.
    const label = (needle: string) => book.sections[book.passages.find(([, , text]) => text.includes(needle))![0]][1];
    expect(label("Vor grauen Jahren lebt’ ein Mann in Osten")).toBe("Dritter Aufzug, Siebender Auftritt");
    expect(label("Hier hält das Opferthier ermüdet still")).toBe("Dritter Aufzug, Achter Auftritt");
  });

  it("opens on Nathan's return and closes on Saladin's last words", () => {
    expect(texts[0].startsWith("DAJA. Er ist es! Nathan! — Gott sey ewig Dank,\nDaß Ihr doch endlich einmahl wiederkommt.\nNATHAN. Ja, Daja; Gott sey Dank! Doch warum endlich?")).toBe(true);
    expect(texts.at(-1)!.endsWith("SALADIN. Seht den Bösewicht!\nEr wußte was davon, und konnte mich\nZu seinem Mörder machen wollen! Wart!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps every line of verse on its own line, the half lines of a shared verse too", () => {
    expect(passageWith("Vor grauen Jahren")).toContain("NATHAN. Vor grauen Jahren lebt’ ein Mann in Osten,\nDer einen Ring von unschätzbarem Werth’\nAus lieber Hand besaß.");
    expect(passageWith("Was sind wir Menschen!")).toContain("NATHAN. Armes Kind!\nWas sind wir Menschen!\nDAJA. Diesen Morgen lag\n");
    // The one verse line the print breaks for want of room, joined again.
    expect(passageWith("Sich untern Palmen")).toContain("Verschwand? — Wie denn verschwand? — Sich untern Palmen\n");
  });

  it("names every speaker in capitals at the start of a line", () => {
    for (const text of texts) {
      expect(text, text).toMatch(new RegExp(`^(?:${SPEAKERS.join("|")})\\. `));
      for (const line of text.split("\n")) {
        const speaker = /^([A-ZÄÖÜ][A-ZÄÖÜ -]*(?: und [A-ZÄÖÜ]+)?)\. /.exec(line)?.[1];
        if (speaker) expect(SPEAKERS, line).toContain(speaker);
      }
    }
    expect(all).not.toMatch(/^(?:ATL-HAFI|PATRIATCH)\. |^[A-Z ]+ und und /m);
    expect(passageWith("Nur hier herein!")).toMatch(/^JEMAND\. Nur hier herein!\nRECHA\. Er ists!/);
    expect(passageWith("Hm! hm! — wunderlich!")).toMatch(/^NATHAN\. Hm! hm! — wunderlich!/);
    expect(passageWith("Ins Haus nun will ich einmal nicht.")).toMatch(/^TEMPELHERR\. /);
  });

  it("gives back to the speeches the two lines the transcription keys as stage directions", () => {
    expect(passageWith("Fast so unerweislich, als")).toContain("NATHAN. Fast so unerweislich, als\nUns itzt — der rechte Glaube.");
    expect(passageWith("Sie sind doch etwa nicht schon da?")).toContain("SALADIN. Kleine Heuchlerinn!\nNun so erblasse lieber! — Wie du willst\nUnd kannst! —\nSie sind doch etwa nicht schon da?");
  });

  it("leaves out the stage directions, the scene lines and the front matter", () => {
    for (const left of ["Introite", "Gellium", "Personen", "Die Scene ist in Jerusalem", "von der Reise kommend", "Flur in Nathans Hause", "nach einer Pause", "eine Sklavinn tritt herein", "dem Jemand von aussen"]) expect(all, left).not.toContain(left);
  });

  it("puts right the keyers' misreadings and the print's slips, keeps its spelling, and sets its quotation marks as German does", async () => {
    const { ERRATA, QUOTES } = await load<Module>("../../../scripts/works/de/nathan-der-weise.mjs");
    for (const [wrong, right] of [...ERRATA, ...QUOTES]) {
      expect(all, wrong).not.toContain(wrong);
      expect(all, right).toContain(frakturI(right));
    }
    for (const kept of ["einmahl", "Mährchen", "Seit ab bald rechts", "zwey hundert Meilen", "Küssen", "Hiernieden"]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/[ſ\u0364\u0303¬ù]|Al - Hafi|\p{L}„|[.!?]„/u);
    // Fraktur's one capital for I and J, keyed as J before a consonant, is set as I (frakturI).
    expect(all).not.toMatch(/(?<![\p{L}\p{M}\p{N}])J[bcdfghjklmnpqrstvwxzßBCDFGHJKLMNPQRSTVWXZ]/u);
    expect(passageWith("„Horch! horch!")).toContain("„Horch! horch!\nDa kommen die Kameele meines Vaters!");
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

  it("ends every passage on a sentence but where a speech breaks off, with its quotation marks paired", () => {
    // Daja breaks off on a comma when Nathan cuts her short (II, 8), the Templar on "der Schreck" (III, 2), as printed.
    const open = texts.filter((text) => !endsComplete(text.trim(), "de")).map((text) => text.slice(text.lastIndexOf("\n") + 1));
    expect(open).toEqual(["Uns von dem Fenster scheuchte,", "Auf mich gewartet? — Zwar — verstellt — der Schreck"]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the dialogue, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { ERRATA, fixStructure } = await load<Module>("../../../scripts/works/de/nathan-der-weise.mjs");
    let source = sourceWords(fixStructure(await dtaTei("kernBelletristik", "lessing_nathan_1779")));
    for (const [wrong, right] of ERRATA) source = source.split(bare(wrong)).join(bare(right));
    // Each passage names the speaker of each speech it holds, and of the speech it opens inside.
    const words = all.replace(new RegExp(`(^|\\n)(?:${SPEAKERS.join("|")})\\. `, "g"), "$1");
    expect(bare(words)).toBe(source);
  });
});
