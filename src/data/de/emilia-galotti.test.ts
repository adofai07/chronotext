// Emilia Galotti, Gotthold Ephraim Lessing (scripts/works/de/emilia-galotti.mjs): checks the built book file directly
// (public/books/emilia-galotti.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=emilia-galotti --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/emilia-galotti.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; ERRATA: [string, string, number][] };
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the coverage check is skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 552;
/** The speakers, as the print heads their speeches (two shortened headings written out). */
const SPEAKERS = ["DER PRINZ", "DER KAMMERDIENER", "CONTI", "MARINELLI", "CAMILLO ROTA", "CLAUDIA", "CLAUDIA GALOTTI", "PIRRO", "ODOARDO", "ODOARDO GALOTTI", "ANGELO", "EMILIA", "APPIANI", "BATTISTA", "ORSINA"];
const ACTS: [string, number][] = [["Erster", 8], ["Zweyter", 11], ["Dritter", 8], ["Vierter", 8], ["Fünfter", 8]];
const ORDINALS = ["Erster", "Zweyter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebenter", "Achter", "Neunter", "Zehnter", "Eilfter"];
/** The text with its whitespace gone. */
/** Fraktur's one capital for I and J, which the transcription keys as J and the module sets as I before a consonant. */
const frakturI = (text: string) => text.replace(/(?<![\p{L}\p{M}\p{N}])J(?=[bcdfghjklmnpqrstvwxzßBCDFGHJKLMNPQRSTVWXZ])/gu, "I");
const bare = (text: string) => frakturI(text).replace(/\s/g, "");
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
    .replace(/[-¬]\s*\n\s*(?=\p{Ll})/gu, "");
  return bare(text);
}

describe("Emilia Galotti (emilia-galotti)", () => {
  it("is one book, Emilia Galotti", () => {
    expect(book.id).toBe("emilia-galotti");
    expect(book.books).toEqual(["Emilia Galotti"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>("../../../scripts/works/de/emilia-galotti.mjs")).default;
    expect(work).toMatchObject({
      id: "emilia-galotti",
      title: "Emilia Galotti",
      englishTitle: "Emilia Galotti",
      language: "de",
      author: "Gotthold Ephraim Lessing",
      category: "plays-epics",
      format: "play",
      yearLabel: "1772",
      joiner: "\n",
    });
    expect(work.description).toBe("Von den Bittschriften auf dem Arbeitstisch des Prinzen bis zu Emilias Tod von der Hand ihres Vaters, das Trauerspiel in seinen fünf Aufzügen.");
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/lessing_emilia_1772" });
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Emilia Galotti"]);
  });

  it("has the five acts' 43 scenes in order, as the print heads them", () => {
    const labels = ACTS.flatMap(([act, scenes]) => ORDINALS.slice(0, scenes).map((scene) => `${act} Aufzug, ${scene} Auftritt`));
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens on the Prince's petitions and closes on his last words to Marinelli", () => {
    expect(texts[0].startsWith("DER PRINZ. Klagen, nichts als Klagen! Bittschriften, nichts als Bittschriften! — Die traurigen Geschäfte;")).toBe(true);
    expect(texts.at(-1)!.endsWith("Ist es, zum Unglücke so mancher, nicht genug, daß Fürsten Menschen sind: müssen sich auch noch Teufel in ihren Freund verstellen?")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker in capitals at the start of a line, the shortened headings written out", () => {
    for (const text of texts) {
      expect(text, text).toMatch(new RegExp(`^(?:${SPEAKERS.join("|")})\\. `));
      for (const line of text.split("\n")) {
        const speaker = /^([A-ZÄÖÜ][A-ZÄÖÜ ]*)\. /.exec(line)?.[1];
        if (speaker) expect(SPEAKERS, line).toContain(speaker);
      }
    }
    expect(all).not.toMatch(/KAMMERD\.|ODOARDO\. GAL|MARINILLI|AMILIA/);
    // The monologues the print gives no heading, their speaker named by the direction above them.
    expect(passageWith("Ihr Bild! — mag! — Ihr Bild, ist sie doch nicht selber.")).toMatch(/^DER PRINZ\. /);
    expect(passageWith("O, der rauhen Tugend!")).toMatch(/^CLAUDIA\. Welch ein Mann!/);
    expect(passageWith("Noch niemand hier? — Gut; ich soll noch kälter werden.")).toMatch(/^ODOARDO\. /);
  });

  it("leaves out the stage directions, the scene lines, the front matter and the end mark", () => {
    for (const left of ["indem er noch eine von den Bittschriften", "der Kammerdiener geht ab", "Die Scene, ein Kabinett", "Hettore Gonzaga", "Ende des Trauerspiels", "steht auf", "Marinelli geht ab"]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).not.toMatch(/[()]/);
    expect(passageWith("diese Emilia Bruneschi?")).toContain("Was will sie, diese Emilia Bruneschi? Viel gefodert; sehr viel.");
    expect(passageWith("Laßt ihn rufen")).toContain("Laßt ihn rufen — Ich kann doch nicht mehr arbeiten.");
  });

  it("puts right the keyers' misreadings and the print's own slips", async () => {
    const { ERRATA } = await load<Module>("../../../scripts/works/de/emilia-galotti.mjs");
    for (const [wrong, right] of ERRATA) {
      // A mark added at the end ("und ich gehe" → "und ich gehe.") leaves the wrong reading inside the right one.
      if (!right.includes(wrong)) expect(all, wrong).not.toContain(wrong);
      expect(all, right).toContain(frakturI(right));
    }
    for (const kept of ["Glückseeligkeiten", "Geschäfte", "Gemalinn", "Politik", "melancholischten", "Triumpfe", "Häußer", "GOtt", "konnt’ich"]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/[ſ\u0364¬|‒]/);
    // Fraktur's one capital for I and J, keyed as J before a consonant, is set as I (frakturI).
    expect(all).not.toMatch(/(?<![\p{L}\p{M}\p{N}])J[bcdfghjklmnpqrstvwxzßBCDFGHJKLMNPQRSTVWXZ]/u);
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

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "de"), `…${text.slice(-40)}`).toBe(true);
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the dialogue, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { ERRATA } = await load<Module>("../../../scripts/works/de/emilia-galotti.mjs");
    let source = sourceWords(await dtaTei("kernBelletristik", "lessing_emilia_1772"));
    for (const [wrong, right] of ERRATA) source = source.split(bare(wrong)).join(bare(right));
    // Each passage names the speaker of each speech it holds, and of the speech it opens inside.
    const words = all.replace(new RegExp(`(^|\\n)(?:${SPEAKERS.join("|")})\\. `, "g"), "$1");
    expect(bare(words)).toBe(source);
  });
});
