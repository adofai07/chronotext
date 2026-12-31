// Kabale und Liebe, Friedrich Schiller (scripts/works/de/kabale-und-liebe.mjs): checks the built book file directly
// (public/books/kabale-und-liebe.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=kabale-und-liebe --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/kabale-und-liebe.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Part = { kind: "prose"; label: string; paragraphs: string[] } | { kind: "play"; label: string; speeches: { speaker: string; lines: string[] }[] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; ERRATA: [string, string, number?][]; OPTIONS: Record<string, unknown>; CUT_LIMIT: number };
type Reader = { readDtaPlay: (xml: string, options: Record<string, unknown>) => { parts: Part[] } };
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the coverage checks are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 694;
/** The speakers, in capitals, as the print heads them (Miller's wife FRAU, once MILLERIN). */
const SPEAKERS = ["MILLER", "FRAU", "MILLERIN", "WURM", "LOUISE", "FERDINAND", "PRÄSIDENT", "HOFMARSCHALL", "SOPHIE", "LADY", "KAMMERDIENER", "EIN KAMMERDIENER", "KAMMERDIENER und SOPHIE", "BEDIENTER", "ALLE BEDIENTE"];
const ORDINALS = ["Erste", "Zweite", "Dritte", "Vierte", "Fünfte", "Sechste", "Siebente", "Achte", "Neunte"];
/** The scenes of each act as the print heads them; the last is "Lezte Szene". */
const SCENES = [
  ...ORDINALS.slice(0, 7).map((n) => `Erster Akt, ${n} Szene`),
  ...ORDINALS.slice(0, 7).map((n) => `Zweiter Akt, ${n} Szene`),
  ...ORDINALS.slice(0, 6).map((n) => `Dritter Akt, ${n} Szene`),
  ...ORDINALS.slice(0, 9).map((n) => `Vierter Akt, ${n} Szene`),
  ...ORDINALS.slice(0, 7).map((n) => `Fünfter Akt, ${n} Szene`),
  "Fünfter Akt, Lezte Szene",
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
 * is in the front) without the stage directions, speakers' headings, act and scene headings and running heads; the
 * correction the DTA marks taken; long s and the small e over a vowel as the module writes them.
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

describe("Kabale und Liebe (kabale-und-liebe)", () => {
  it("is one book, Kabale und Liebe", () => {
    expect(book.id).toBe("kabale-und-liebe");
    expect(book.books).toEqual(["Kabale und Liebe"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>("../../../scripts/works/de/kabale-und-liebe.mjs")).default;
    expect(work).toMatchObject({
      id: "kabale-und-liebe",
      title: "Kabale und Liebe",
      englishTitle: "Intrigue and Love",
      language: "de",
      author: "Friedrich Schiller",
      category: "plays-epics",
      format: "play",
      yearLabel: "1784",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Von Millers Entschluss, dem Major sein Haus zu verbieten, über Wurms erzwungenen Brief bis zu Ferdinands und Louises Tod, das bürgerliche Trauerspiel in seinen fünf Akten.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/schiller_kabale_1784" });
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Kabale und Liebe"]);
  });

  it("has the five acts' 37 scenes in order, as the print heads them", () => {
    expect(book.sections).toEqual(SCENES.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(SCENES.length - 1);
  });

  it("opens on Miller's resolve and closes on the Präsident giving himself up", () => {
    expect(texts[0].startsWith("MILLER. Einmal für allemal. Der Handel wird ernsthaft. Meine Tochter kommt mit dem Baron ins Geschrei. Mein Haus wird verrufen. Der Präsident bekommt Wind, und — kurz und gut, ich biete dem Junker aus.")).toBe(true);
    expect(texts.at(-1)!.endsWith("PRÄSIDENT. Er vergab mir! Jezt euer Gefangener!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker in capitals at the start of a line, the monologues' speakers too", () => {
    for (const text of texts) {
      expect(text, text).toMatch(new RegExp(`^(?:${SPEAKERS.map(escape).join("|")})\\. `));
      for (const line of text.split("\n")) {
        const speaker = /^(\p{Lu}[\p{Lu} ]*(?: und \p{Lu}[\p{Lu} ]*)*)\. /u.exec(line)?.[1];
        if (speaker && speaker.length > 1) expect(SPEAKERS, line).toContain(speaker);
      }
    }
    expect(passageWith("Wo meine Eltern bleiben?")).toMatch(/^LOUISE\. Wo meine Eltern bleiben\?/);
    expect(passageWith("Es ist nicht möglich. Nicht möglich.")).toMatch(/^FERDINAND\. Es ist nicht möglich\./);
    expect(passageWith("Verloren! Ja Unglükseelige!")).toMatch(/^FERDINAND\. Verloren!/);
    expect(passageWith("Wie war das? Wie geschah mir?")).toMatch(/^LADY\. Wie war das\?/);
    expect(passageWith("Das einzige Kind! — Fühlst du das, Mörder?")).toMatch(/^FERDINAND\. Das einzige Kind!/);
  });

  it("closes the quotations the print sets with „ at both ends, and the two it leaves open", () => {
    expect(passageWith("WURM. „Gnädiger Herr“ —")).toContain("WURM. „Gnädiger Herr“ —");
    expect(passageWith("„Gnädigster Herr, Ein Vertrag")).toContain("„Gnädigster Herr, Ein Vertrag, den Sie so leichtsinnig brachen, kann Mich nicht mehr binden.");
    expect(passageWith("Johanna Norfolk.")).toContain("In einer Stunde bin ich über der Gränze.“\nJohanna Norfolk.");
    for (const text of texts) expect((text.match(/„/g) ?? []).length, text).toBe((text.match(/[“”]/g) ?? []).length);
  });

  it("leaves out the stage directions, the scene lines and the cast list, and lets a direction's place end a speech", () => {
    for (const left of ["Zimmer beim Musikus", "steht eben vom Sessel auf", "schlürft eine Tasse aus", "Louise allein", "Präsident von Walter, am Hof", "Verschiedene Nebenpersonen", "die Augen groß in einen Winkel geworfen", "Ferdinand gibt ihr keine Antwort"]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).not.toMatch(/[()]/);
    // "…ich muß für ihr Leben bürgen (im Begriff, ihr zu folgen)": a full stop ends the speech, the direction out.
    expect(passageWith("ich muß für ihr Leben bürgen")).toMatch(/ich muß für ihr Leben bürgen\.(\n|$)/);
    expect(passageWith("Er soll mir angenehm seyn")).toContain("Kommt, wie gerufen. — Er soll mir angenehm seyn.");
  });

  it("puts right the keyers' misreadings, and keeps the print's spelling", async () => {
    const { ERRATA } = await load<Module>("../../../scripts/works/de/kabale-und-liebe.mjs");
    for (const [wrong, right] of ERRATA) {
      // A word added ("du fürchten" → "du zu fürchten") leaves the wrong reading inside the right one, or nearly.
      if (!letters(right).includes(letters(wrong))) expect(all, wrong).not.toContain(wrong);
      expect(all, right).toContain(right);
    }
    // Miller's dialect and French, and the print's spelling.
    for (const kept of ["disguschthüren", "Bläsier", "barrdu", "Sekertare", "zurük", "unterhölt", "Wistand", "Tarandeln", "worinn sich die Hoheit"]) expect(all, kept).toContain(kept);
    expect(all).not.toContain("‘");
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

  it("ends its passages on a sentence, but for a few letters read out and long periods, with their quotation marks paired", async () => {
    const { CUT_LIMIT } = await load<Module>("../../../scripts/works/de/kabale-und-liebe.mjs");
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    // Five lines of the letters Wurm dictates and Miller reads out, two sentences longer than a card, and one
    // speech the print ends on a comma.
    expect(cut.length / AS_CUT, cut.map((t) => t.slice(-50)).join(" | ")).toBeLessThanOrEqual(CUT_LIMIT);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the dialogue and the monologues, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { readDtaPlay } = await load<Reader>("../../../scripts/works/de/die-raeuber.mjs");
    const { OPTIONS } = await load<Module>("../../../scripts/works/de/kabale-und-liebe.mjs");
    const xml = await dtaTei("kernBelletristik", "schiller_kabale_1784");
    // The module's reading, before its errata, has every word the TEI file has outside the directions and headings…
    expect(letters(readingText(readDtaPlay(xml, { ...OPTIONS, errata: [] }).parts))).toBe(sourceLetters(xml));
    // …and the passages, their speakers' names aside, are its reading with the errata, whole and in order.
    expect(letters(all.replace(SPEAKER_LABEL, "$1"))).toBe(letters(readingText(readDtaPlay(xml, OPTIONS).parts)));
  });
});
