// Iphigenie auf Tauris, Johann Wolfgang von Goethe (scripts/works/de/iphigenie-auf-tauris.mjs): checks the built book
// file directly (public/books/iphigenie-auf-tauris.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=iphigenie-auf-tauris --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/iphigenie-auf-tauris.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; mendedTei: (xml: string) => string };
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the coverage check is skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 325;
/** The speakers, as the print names them. */
const SPEAKERS = ["IPHIGENIE", "THOAS", "OREST", "PYLADES", "ARKAS"];
const ACTS: [string, number][] = [["Erster", 4], ["Zweyter", 2], ["Dritter", 3], ["Vierter", 5], ["Fünfter", 6]];
const ORDINALS = ["Erster", "Zweyter", "Dritter", "Vierter", "Fünfter", "Sechster"];
/** The text without whitespace and quotation marks (a cut may close and reopen a quotation). */
const bare = (text: string) => text.replace(/[\s„“”»«]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/**
 * The words of the play as the TEI file has them, read without the DTA helper: the body's text without the stage
 * directions, speakers' headings, scene headings, the list of characters, running heads and notes, the corrections the
 * DTA marks taken, long s and the small e over a vowel as the module writes them, and a word broken at a line's end
 * joined.
 */
function sourceWords(xml: string) {
  // From the first act: the title's subtitle, the list of characters and the setting stand before it.
  const body = xml.slice(xml.indexOf('<div n="2">'));
  const text = body
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
    .replace(/<choice><sic>[\s\S]*?<\/sic><corr>([\s\S]*?)<\/corr><\/choice>/g, "$1")
    .replace(/<(stage|speaker|head|castList)\b[^>]*>[\s\S]*?<\/\1>/g, " ")
    .replace(/<(lb|pb)\b[^>]*\/>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/ſ/g, "s")
    .replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"])
    .normalize("NFC")
    .replace(/[-¬]\s*\n\s*(?=\p{Ll})/gu, "");
  return bare(text);
}

describe("Iphigenie auf Tauris (iphigenie-auf-tauris)", () => {
  it("is one book, Iphigenie auf Tauris", () => {
    expect(book.id).toBe("iphigenie-auf-tauris");
    expect(book.books).toEqual(["Iphigenie auf Tauris"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>("../../../scripts/works/de/iphigenie-auf-tauris.mjs")).default;
    expect(work).toMatchObject({
      id: "iphigenie-auf-tauris",
      title: "Iphigenie auf Tauris",
      englishTitle: "Iphigenia in Tauris",
      language: "de",
      author: "Johann Wolfgang von Goethe",
      category: "plays-epics",
      format: "play",
      yearLabel: "1787",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Von Iphigenies Klage im Hain vor Dianas Tempel bis zu Thoas’ „Lebt wohl!“, das Schauspiel von der Priesterin, die ihren Bruder Orest mit der Wahrheit statt mit List rettet, in seinen fünf Aufzügen.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/goethe_iphigenie_1787" });
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Iphigenie auf Tauris"]);
  });

  it("has the five acts' 20 scenes in order, as the print heads them", () => {
    const labels = ACTS.flatMap(([act, scenes]) => ORDINALS.slice(0, scenes).map((scene) => `${act} Aufzug, ${scene} Auftritt`));
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens on Iphigenie in Diana's grove and closes on Thoas' farewell", () => {
    expect(texts[0].startsWith("IPHIGENIE. Heraus in eure Schatten, rege Wipfel\nDes alten, heil’gen, dichtbelaubten Haines,\n")).toBe(true);
    expect(texts.at(-1)!.endsWith("Zum Pfand der alten Freundschaft deine Rechte.\nTHOAS. Lebt wohl!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker in capitals at the start of a line, the misprinted heading too", () => {
    for (const text of texts) {
      expect(text, text).toMatch(new RegExp(`^(?:${SPEAKERS.join("|")})\\. `));
      for (const line of text.split("\n")) {
        const speaker = /^([A-ZÄÖÜ][A-ZÄÖÜ ]*)\. /.exec(line)?.[1];
        if (speaker) expect(SPEAKERS, line).toContain(speaker);
      }
    }
    expect(all).not.toMatch(/THOES/);
    // The misprinted heading ("Thoes.") is Thoas' answer in Act I, Scene III.
    expect(passageWith("Auf’s Ungehoffte war ich nicht bereitet;")).toMatch(/(^|\n)THOAS\. Auf’s Ungehoffte war ich nicht bereitet;/);
  });

  it("keeps each line of verse, a line the print wraps whole again", () => {
    // The verse is set a line to a line; a wrapped line's rest is joined, by its case or by the module's list.
    for (const line of all.split("\n")) expect(line, line).not.toMatch(/^\p{Ll}/u);
    expect(passageWith("Denn ach mich trennt das Meer")).toContain("\nDenn ach mich trennt das Meer von den Geliebten,\n");
    expect(passageWith("Laß mich, den Fremden für die Fremden, kämpfen.")).toBeTruthy();
    expect(passageWith("Der Ahnherrn, deren du dich rühmst, zu seyn.")).toBeTruthy();
    expect(passageWith("Das nennst du unnütz? wenn von deinem Wesen")).toBeTruthy();
    // A line shared by two speakers stays on each speaker's own line, and the Parzenlied keeps its short lines.
    expect(passageWith("O wär’ ich, seinen Saum ergreifend, ihm\nGefolgt.")).toContain("Gefolgt.\nPYLADES. So haben die, die dich erhielten,");
    expect(passageWith("Es fürchte die Götter")).toContain("Es fürchte die Götter\nDas Menschengeschlecht!\nSie halten die Herrschaft\nIn ewigen Händen,");
  });

  it("leaves out the stage directions, the list of characters and the setting", () => {
    for (const left of ["Hain vor Dianens Tempel", "Schauplatz", "König der Taurier", "Pylades ab", "Iphigenie. Arkas", "Ein Schauspiel"]) expect(all, left).not.toContain(left);
    expect(all).not.toMatch(/[()]/);
  });

  it("reads the three damaged characters and mends two misreadings and two misprints", () => {
    for (const mended of ["Such’ Ausflucht solcher Art nicht ängstlich auf.", "Gleich einem leichten bunten Schmetterling’", "Des Lebens erste, letzte Lust gegönnt.", "Ein fieberhafter Wahnsinn", "deine Herkunft", "nicht in unsrer Macht.", "Das heil’ge Bild der Göttinn mir zu rauben."]) {
      expect(all, mended).toContain(mended);
    }
    for (const wrong of ["sieberhafter", "Herkunst", "unsret", "Görtinn", "Heldensöhue"]) expect(all, wrong).not.toContain(wrong);
    // The DTA's correction of a misprint, and the print's spelling, stay.
    for (const kept of ["Heldenlöhne", "Göttinn", "seyn", "Nahmen", "Gebiethet", "Zevs"]) expect(all, kept).toContain(kept);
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

  it("ends every passage on a sentence but one, with its quotation marks paired", () => {
    // Orest's period in the last scene ("Gleich einem heil’gen Bilde, …") runs on past a card, and its first passage
    // ends on a comma.
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).map((text) => text.slice(-42))).toEqual(["Durch ein geheimes Götterwort gebannt ist,"]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the dialogue, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { mendedTei } = await load<Module>("../../../scripts/works/de/iphigenie-auf-tauris.mjs");
    const source = sourceWords(mendedTei(await dtaTei("kernBelletristik", "goethe_iphigenie_1787")));
    // Each passage names the speaker of each speech it holds, and of the speech it opens inside.
    const words = all.replace(new RegExp(`(^|\\n)(?:${SPEAKERS.join("|")})\\. `, "g"), "$1");
    expect(bare(words)).toBe(source);
  });
});
