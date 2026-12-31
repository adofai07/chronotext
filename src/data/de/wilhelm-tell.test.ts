// Wilhelm Tell, Friedrich Schiller (scripts/works/de/wilhelm-tell.mjs): checks the built book file directly
// (public/books/wilhelm-tell.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=wilhelm-tell --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/wilhelm-tell.json", import.meta.url), "utf8")) as CompactWork;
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
const AS_CUT = 623;
/** The speakers, in capitals, as the print heads them. */
const SPEAKERS = [
  "FISCHERKNABE", "HIRTE", "ALPENJÄGER", "RUODI", "KUONI", "WERNI", "SEPPI", "BAUMGARTEN", "ALLE", "TELL", "HIRTEN und JÄGER", "ERSTER REITER",
  "ZWEITER", "KUONI und RUODI", "ERSTER", "PFEIFFER", "STAUFFACHER", "GERTRUD", "FROHNVOGT", "ERSTER GESELL", "ALTER MANN",
  "MEISTER STEINMETZ und GESELLEN", "ZWEITER GESELL", "GESELLEN", "MEISTER STEINMETZ", "STEINMETZ", "AUSRUFER", "BERTHA", "MEISTER", "MELCHTHAL",
  "WALTHER FÜRST", "WALTHER FÜRST und MELCHTHAL", "RUDENZ", "ATTINGHAUSEN", "WINKELRIED", "SEWA", "MEIER", "AM BÜHEL", "VON DER FLÜE",
  "KONRAD HUNN", "AUF DER MAUER", "RÖSSELMANN", "SIGRIST", "IM HOFE", "REDING", "JOST VON WEILER", "WALTHER", "HEDWIG", "WILHELM",
  "FRIESSHARDT", "LEUTHOLD", "MECHTHILD", "ELSBETH", "NOCH DREI LANDLEUTE", "WALTHER FÜRST und STAUFFACHER", "WEIBER",
  "RÖSSELMANN und MELCHTHAL", "RUDOLPH DER HARRAS", "GESSLER", "WALTHER TELL", "VIELE STIMMEN", "LANDLEUTE", "KUNZ", "FISCHER", "KNABE",
  "FISCHER und KNABE", "STÜSSI", "WANDERER", "ARMGART", "RUDOLPH", "VOLK", "BARMHERZIGE BRÜDER", "STIER VON URI", "KINDER", "MEHRERE STIMMEN",
  "WALTHER FÜRST und MEHRERE", "RÖSSELMANN und MEHRERE", "MÖNCH", "JOHANNES PARRICIDA", "PARRICIDA",
];
/** The scenes as the print heads them, in its spelling. */
const SCENES = [
  "Erster Aufzug, Erste Scene", "Erster Aufzug, Zweite Scene", "Erster Aufzug, Dritte Scene", "Erster Aufzug, Vierte Scene",
  "Zweiter Aufzug, Erste Scene", "Zweiter Aufzug, Zweyte Scene",
  "Dritter Aufzug, Erste Scene", "Dritter Aufzug, Zweite Scene", "Dritter Aufzug, Dritte Scene",
  "Vierter Aufzug, Erste Scene", "Vierter Aufzug, Zweyte Scene", "Vierter Aufzug, Dritte Scene",
  "Fünfter Aufzug, Erste Scene", "Fünfter Aufzug, Zweite Scene", "Fünfter Aufzug, Letzten Scene",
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
 * The words of the play as the TEI file has them, read without the module's reader: the body (the list of characters
 * is in the front, the publisher's advertisement in the back) without the stage directions, speakers' headings,
 * scene headings and running heads; long s and the small e over a vowel as the module writes them.
 */
function sourceLetters(xml: string) {
  const body = xml.slice(xml.indexOf("<body>"), xml.indexOf("</body>"));
  const text = body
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

describe("Wilhelm Tell (wilhelm-tell)", () => {
  it("is one book, Wilhelm Tell", () => {
    expect(book.id).toBe("wilhelm-tell");
    expect(book.books).toEqual(["Wilhelm Tell"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>("../../../scripts/works/de/wilhelm-tell.mjs")).default;
    expect(work).toMatchObject({
      id: "wilhelm-tell",
      title: "Wilhelm Tell",
      englishTitle: "William Tell",
      language: "de",
      author: "Friedrich Schiller",
      category: "plays-epics",
      format: "play",
      yearLabel: "1804",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Vom Lied des Fischerknaben am Vierwaldstättersee über den Rütlischwur und den Apfelschuss bis zu Rudenz’ Wort, das seine Knechte frei erklärt, das Schauspiel in seinen fünf Aufzügen.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/schiller_tell_1804" });
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Wilhelm Tell"]);
  });

  it("has the five acts' fifteen scenes in order, as the print heads them", () => {
    expect(book.sections).toEqual(SCENES.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(SCENES.length - 1);
  });

  it("opens on the Fischerknabe's song and closes on Rudenz freeing his serfs", () => {
    expect(texts[0].startsWith("FISCHERKNABE. Es lächelt der See, er ladet zum Bade,\nDer Knabe schlief ein am grünen Gestade,\nDa hört er ein Klingen,\nWie Flöten so süß,\nWie Stimmen der Engel\nIm Paradieß.")).toBe(true);
    expect(texts.at(-1)!.endsWith("BERTHA. Wohlan!\nSo reich ich diesem Jüngling meine Rechte,\nDie freie Schweizerin dem freien Mann!\nRUDENZ. Und frei erklär’ ich alle meine Knechte.")).toBe(true);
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
    expect(passageWith("Der nicht ein neues Unheil und Gewalt-")).toContain("Der nicht ein neues Unheil und Gewalt-\nBeginnen von den Vögten uns verkündet.");
    expect(passageWith("Durch diese hohle Gasse muß er kommen")).toMatch(/^TELL\. Durch diese hohle Gasse muß er kommen,\nEs führt kein andrer Weg nach Küßnacht/);
    // The prints' repeated opening marks go; each quotation is closed once.
    for (const text of texts) expect((text.match(/„/g) ?? []).length, text).toBe((text.match(/[“”]/g) ?? []).length);
  });

  it("leaves out the stage directions, the cast list and the advertisement", () => {
    for (const left of ["Hohes Felsenufer des Vierwaldstättensees", "singt im Kahn", "Melodie des Kuhreihens", "Herrmann Geßler, Reichsvogt", "Reichsvogt in Schwytz", "zeigt nach dem See", "athemlos hereinstürzend"]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).not.toMatch(/[()]/);
  });

  it("puts right the keyers' misreadings, and keeps the print's spelling", async () => {
    const { ERRATA } = await load<Module>("../../../scripts/works/de/wilhelm-tell.mjs");
    for (const [wrong, right] of ERRATA) {
      // A mark added at the end ("der Menschen" → "der Menschen.") leaves the wrong reading inside the right one.
      if (!right.includes(wrong)) expect(all, wrong).not.toContain(wrong);
      expect(all, right).toContain(right);
    }
    expect(all).not.toMatch(/\bArt\b(?! und Weise)/);
    for (const kept of ["Jezt", "Nahmen", "Hülfe", "Gieb", "Altdorf", "’s eine schöne Mondennacht", "Sie lieben ’s Land"]) expect(all, kept).toContain(kept);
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
    const { OPTIONS } = await load<Module>("../../../scripts/works/de/wilhelm-tell.mjs");
    const xml = await dtaTei("kernBelletristik", "schiller_tell_1804");
    // The module's reading, before its errata, has every word the TEI file has outside the directions and headings…
    expect(letters(readingText(readDtaPlay(xml, { ...OPTIONS, errata: [] }).parts))).toBe(sourceLetters(xml));
    // …and the passages, their speakers' names aside, are its reading with the errata, whole and in order.
    expect(letters(all.replace(SPEAKER_LABEL, "$1"))).toBe(letters(readingText(readDtaPlay(xml, OPTIONS).parts)));
  });
});
