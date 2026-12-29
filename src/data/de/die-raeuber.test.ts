// Die Räuber, Friedrich Schiller (scripts/works/de/die-raeuber.mjs): checks the built book file directly
// (public/books/die-raeuber.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=die-raeuber --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section; the checks hold before and
// after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/die-raeuber.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Part = { kind: "prose"; label: string; paragraphs: string[] } | { kind: "play"; label: string; speeches: { speaker: string; lines: string[] }[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string, number?][];
  OPTIONS: Record<string, unknown>;
  CUT_LIMIT: number;
  readDtaPlay: (xml: string, options: Record<string, unknown>) => { parts: Part[] };
};
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the coverage checks are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 876;
/** The speakers, in capitals, as the print heads them, the shortened and misprinted headings written out. */
const SPEAKERS = [
  "FRANZ", "FRANZ VON MOOR", "DER ALTE MOOR", "DER ALTE", "MOOR", "RÄUBER MOOR", "AMALIA", "SPIEGELBERG", "SCHWEIZER", "SCHWEIZER, ROLLER",
  "GRIMM", "RAZMANN", "SCHUFTERLE", "ROLLER", "KOSINSKY", "SCHWARZ", "HERRMANN", "DANIEL", "MOSER", "PATER", "BEDIENTER", "ALLE", "VOLK",
  "RÄUBER", "DIE RÄUBER", "NEUE RÄUBER", "EIN RÄUBER", "EIN ALTER RÄUBER", "EIN DRITTER RÄUBER", "EINER VON DER BANDE", "EIN ZWEYTER",
  "EIN DRITTER", "BRUTUS", "CESAR", "EINE STIMME", "DIE STIMME", "STIMME",
];
const SCENES = [
  "Erster Akt, Erste Scene", "Erster Akt, Zweyte Scene", "Erster Akt, Dritte Scene",
  "Zweyter Akt, Erste Scene", "Zweyter Akt, Zweyte Scene", "Zweyter Akt, Dritte Scene",
  "Dritter Akt, Erste Scene", "Dritter Akt, Zweyte Scene",
  "Vierter Akt, Erste Scene", "Vierter Akt, Zweyte Scene", "Vierter Akt, Dritte Scene", "Vierter Akt, Vierte Scene", "Vierter Akt, Fünfte Scene",
  "Fünfter Akt, Erste Scene", "Fünfter Akt, Zweyte Scene",
];
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const SPEAKER_LABEL = new RegExp(`(^|\\n)(?:${SPEAKERS.map(escape).join("|")})\\. `, "g");
/** Fraktur's one capital for I and J, which the transcription keys as J and the module sets as I before a consonant. */
const frakturI = (text: string) => text.replace(/(?<![\p{L}\p{M}\p{N}])J(?=[bcdfghjklmnpqrstvwxzßBCDFGHJKLMNPQRSTVWXZ])/gu, "I");
/** Letters and figures only, I and J read as the module sets them: what "every word in order" compares. */
const letters = (text: string) => frakturI(text).replace(/[^\p{L}\p{N}]/gu, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/**
 * The words of the play as the TEI file has them, read without the module's reader: the body without the list of
 * characters (its division), the stage directions, speakers' headings, scene headings, running heads and the
 * footnote; the corrections the DTA marks taken; long s and the small e over a vowel as the module writes them.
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

describe("Die Räuber (die-raeuber)", () => {
  it("is one book, Die Räuber", () => {
    expect(book.id).toBe("die-raeuber");
    expect(book.books).toEqual(["Die Räuber"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>("../../../scripts/works/de/die-raeuber.mjs")).default;
    expect(work).toMatchObject({
      id: "die-raeuber",
      title: "Die Räuber",
      englishTitle: "The Robbers",
      language: "de",
      author: "Friedrich Schiller",
      category: "plays-epics",
      format: "play",
      yearLabel: "1781",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Von Franz’ falschem Brief an den alten Moor bis zu Karls Entschluss, sich selbst dem Gericht zu stellen, das Schauspiel in seinen fünf Akten, mit Schillers Vorrede.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/schiller_raeuber_1781" });
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Die Räuber"]);
  });

  it("has the Vorrede and the fifteen scenes in order, the misnumbered one labelled as it stands", () => {
    expect(book.sections).toEqual(["Vorrede", ...SCENES].map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(SCENES.length);
  });

  it("opens on the Vorrede and closes on Moor's resolve to give himself up", () => {
    expect(texts[0].startsWith("Man nehme dieses Schauspiel für nichts anders, als eine dramatische Geschichte,")).toBe(true);
    // The Vorrede ends on its dateline and its signature, as Schiller signed it.
    expect(passageWith("Der Herausgeber.")).toMatch(/Geschrieben in der Ostermesse\. 1781\. Der Herausgeber\.$/);
    expect(passageWith("FRANZ. Aber ist euch auch wohl, Vater?")).toMatch(/^FRANZ\. Aber ist euch auch wohl, Vater\? Ihr seht so blaß\.\nDER ALTE MOOR\. Ganz wol, mein Sohn —/);
    expect(texts.at(-1)!.endsWith("Man hat tausend Louisdore geboten, wer den grossen Räuber lebendig liefert — dem Mann kann geholfen werden.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker in capitals at the start of a line, the shortened headings written out", () => {
    book.passages.forEach(([section, , text]) => {
      if (section === 0) return;
      expect(text, text).toMatch(new RegExp(`^(?:${SPEAKERS.map(escape).join("|")})\\. `));
      for (const line of text.split("\n")) {
        const speaker = /^([\p{Lu}][\p{Lu} ,]*)\. /u.exec(line)?.[1];
        if (speaker && speaker.length > 1) expect(SPEAKERS, line).toContain(speaker);
      }
    });
    expect(all).not.toMatch(/D\. A\. MOOR|R\. MOOR|CRANZ|RÄNBER|\bHERMANN\b/);
    // Karl's first speech, which the print opens with no heading, and the pastor's speech it heads "Moor.".
    expect(passageWith("Mir ekelt vor diesem Tintenkleksenden Sekulum")).toMatch(/^MOOR\. Mir ekelt vor diesem Tintenkleksenden Sekulum/);
    expect(passageWith("Ich habe wol mehr solche Elende gesehn")).toMatch(/(^|\n)MOSER\. Ich habe wol mehr solche Elende gesehn/);
    expect(passageWith("Was sagt der Hauptmann?")).toMatch(/(^|\n)DIE RÄUBER\. Was sagt der Hauptmann\?/);
  });

  it("leaves out the stage directions, the cast list, the epigraph and the footnote, and keeps the dialogue's own aside", () => {
    for (const left of ["Saal im Moorischen Schloß", "Schenke an den Gränzen von Sachsen", "halb vor sich", "nimmt den Brief aus der Tasche", "Maximilian, regierender Graf", "Der Ort der Geschichte", "Quae medicamenta", "Hippocrates", "Eine Frau in Paris"]) {
      expect(all, left).not.toContain(left);
    }
    expect(passageWith("ich will zu gelegnerer Zeit zu euch reden,")).toContain("ich will zu gelegnerer Zeit zu euch reden, Diese Zeitung ist nicht für einen zerbrechlichen Körper.");
    // A direction that carries the full stop of the words before it leaves the stop with them.
    expect(passageWith("wozu mir die Liebenswürdigkeit gebricht")).toMatch(/wozu mir die Liebenswürdigkeit gebricht\.$/);
    expect(passageWith("(nur umgekehrt.)")).toContain("Ich möcht es machen wie der gescheide Arzt. (nur umgekehrt.) — Nicht der Natur");
    // The Vorrede's parenthesis is Schiller's ("(ein Ruhm, den wir ihm nicht beneiden)"); the scenes keep only Franz's.
    const scenes = book.passages.filter(([section]) => section > 0).map(([, , text]) => text).join("\n");
    expect(scenes.replace("(nur umgekehrt.)", "")).not.toMatch(/[()]/);
  });

  it("keeps the songs' lines and the letters' quotation marks", () => {
    expect(passageWith("Willst dich Hektor ewig mir entreissen")).toContain("Willst dich Hektor ewig mir entreissen,\nWo des Anaciden mordend Eisen\nDem Patroklus schröklich Opfer bringt?");
    expect(passageWith("Theures Weib, geh, hol die Todeslanze!")).toContain("Theures Weib, geh, hol die Todeslanze! —\nLaß — mich fort — zum wilden Kriegestanze —");
    expect(passageWith("„Unglücklicher Bruder!“")).toContain("„Unglücklicher Bruder!“ der Anfang klingt lustig. „Nur kürzlich mus ich dir melden,");
    expect(passageWith("„Da nahmen sie Josephs Rock,")).toContain("„Da nahmen sie Josephs Rock, und schlachteten einen Ziegenbock,");
  });

  it("fills the letters the DTA could not read, and puts right its misreadings and the print's slips", async () => {
    const { ERRATA } = await load<Module>("../../../scripts/works/de/die-raeuber.mjs");
    expect(ERRATA.length).toBe(199);
    for (const [wrong, right] of ERRATA) {
      // A mark added at the end ("versunken" → "versunken.") leaves the wrong reading inside the right one.
      if (!right.includes(wrong)) expect(all, wrong).not.toContain(wrong);
      expect(all, right).toContain(frakturI(right));
    }
    // Fraktur's one capital for I and J, keyed as J before a consonant, is set as I (frakturI).
    expect(all).not.toMatch(/(?<![\p{L}\p{M}\p{N}])J[bcdfghjklmnpqrstvwxzßBCDFGHJKLMNPQRSTVWXZ]/u);
    expect(all).toContain("Ich");
    for (const kept of ["izt", "Plaz", "weist", "seyn", "allzuenge Pallisaden", "um einem Bissen", "von den Gebet eines Sohns", "Berlappenmeel", "Schwerder"]) expect(all, kept).toContain(kept);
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

  it("ends its passages on a sentence, but for a few long periods, with their quotation marks paired", async () => {
    const { CUT_LIMIT } = await load<Module>("../../../scripts/works/de/die-raeuber.mjs");
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    // Seven sentences longer than a card, cut at a comma, and two speeches the print ends with no stop.
    expect(cut.length / AS_CUT, cut.map((t) => t.slice(-50)).join(" | ")).toBeLessThanOrEqual(CUT_LIMIT);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the Vorrede and the dialogue, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { readDtaPlay, OPTIONS } = await load<Module>("../../../scripts/works/de/die-raeuber.mjs");
    const xml = await dtaTei("kernBelletristik", "schiller_raeuber_1781");
    // The module's reading, before its errata, has every word the TEI file has outside the directions and headings…
    expect(letters(readingText(readDtaPlay(xml, { ...OPTIONS, errata: [] }).parts))).toBe(sourceLetters(xml));
    // …and the passages, their speakers' names aside, are its reading with the errata, whole and in order.
    expect(letters(all.replace(SPEAKER_LABEL, "$1"))).toBe(letters(readingText(readDtaPlay(xml, OPTIONS).parts)));
  });
});
