// Götz von Berlichingen mit der eisernen Hand, Johann Wolfgang von Goethe
// (scripts/works/de/goetz-von-berlichingen.mjs): checks the built book file directly
// (public/books/goetz-von-berlichingen.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=goetz-von-berlichingen --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/goetz-von-berlichingen.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; ERRATA: [string, string][] };
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the coverage check is skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 743;
/** The speakers, as the print heads their speeches (two shortened headings written out, three misspelt ones mended). */
const SPEAKERS = [
  "SIEVERS", "WIRTH", "METZLER", "ERSTER REUTER", "ZWEYTER REUTER", "GÖTZ", "GEORG", "MARTIN", "CARL", "MARIA", "MARIE", "ELISABETH", "REUTER",
  "WEISLINGEN", "BISCHOFF", "OLEARIUS", "ABT", "LIEBETRAUT", "EIN BEDIENTER", "FRANZ", "ADELHEID", "SELBITZ", "FRÄULEIN", "BRAUT VATER", "BRÄUTIGAM",
  "BAUER", "ERSTER KAUFMANN", "ZWEYTER KAUFMANN", "KAUFMANN", "KAUFLEUTE", "KAYSER", "SICKINGEN", "HAUPTMANN", "ERSTER OFFIZIER", "ZWEYTER OFFIZIER",
  "LERSE", "ERSTER KNECHT", "ZWEYTER KNECHT", "KNECHT", "ERSTER RITTER", "RITTER", "ALLE", "GERICHTSDIENER", "RATHSHERR", "ERSTER RATH", "RATH",
  "SCHREIBER", "WACHE", "ALTER", "WEIB", "MUTTER", "LINK", "MAX STUMPF", "STUMPF", "KOHL", "WILD", "BOTE", "UNBEKANNTER", "ERSTER BAUER",
  "ZWEYTER BAUER", "KNAB", "ZIGEUNERINN", "ERSTE ZIGEUNERINN", "ZWEYTE ZIGEUNERINN", "ZWEYTER ZIGEUNER", "DRITTER ZIGEUNER", "WOLF", "STICKS",
  "SCHRICKS", "AELTESTER", "RUFER", "KLÄGER",
];
/** Each act's scenes: the places the print sets over them, a place set over several scenes of an act numbered. */
const SCENES = [
  "Erster Act, Schwarzenberg in Franken. Herberge", "Erster Act, Herberge im Wald", "Erster Act, Jaxthaussen. Götzens Burg",
  "Erster Act, Im Bischöflichen Pallast zu Bamberg. Der Speißesaal", "Erster Act, Jaxthausen",
  "Zweyter Act, Bamberg. Ein Saal", "Zweyter Act, Jaxthausen", "Zweyter Act, Bamberg. Zimmer der Adelheid", "Zweyter Act, Im Spessart I", "Zweyter Act, Bamberg I",
  "Zweyter Act, Adelheidens Zimmer", "Zweyter Act, Vorzimmer", "Zweyter Act, Im Spessart II", "Zweyter Act, Bamberg II",
  "Zweyter Act, Herberge. Bauern Hochzeit. Musik und Tanz draussen",
  "Dritter Act, Augsburg. Ein Garten", "Dritter Act, Jaxthaussen I", "Dritter Act, Lager der Reichsexekution", "Dritter Act, Jaxthaussen II",
  "Dritter Act, Bamberg. Adelheidens Zimmer", "Dritter Act, Jaxthaussen III", "Dritter Act, Wald an einem Morast", "Dritter Act, Lager I",
  "Dritter Act, Jaxthaussen IV", "Dritter Act, Lager II", "Dritter Act, Gebürg und Wald", "Dritter Act, Haide auf der einen Seite eine Höhe, auf der andern Wald",
  "Dritter Act, Eine Höhe mit einem Wartthurn", "Dritter Act, Lager III", "Dritter Act, Jaxthaussen V", "Dritter Act, Lager IV", "Dritter Act, Jaxthaussen VI",
  "Dritter Act, Küche", "Dritter Act, Saal I", "Dritter Act, Saal II", "Dritter Act, Schloßhof", "Dritter Act, Saal III",
  "Vierter Act, Wirthshaus zu Heilbronn", "Vierter Act, Rathhaus", "Vierter Act, Ein groser Saal auf dem Rathhaus", "Vierter Act, Adelheidens Schloß",
  "Vierter Act, Jaxthaussen",
  "Fünfter Act, Bauernkrieg. Tumult in einem Dorf und Plünderung", "Fünfter Act, Feld, man sieht in der Ferne zwey Dörfer brennen und ein Kloster",
  "Fünfter Act, Berg und Thal. Eine Mühle in der Tiefe", "Fünfter Act, Jaxthaussen", "Fünfter Act, Bey einem Dorf", "Fünfter Act, Nacht, im wilden Wald. Zigeunerlager",
  "Fünfter Act, Hauptmanns Zelt", "Fünfter Act, Adelheidens Schlafzimmer", "Fünfter Act, Heilbronn vorm Thurn", "Fünfter Act, Weislingens Schloß",
  "Fünfter Act, In einem finstern engen Gewölb", "Fünfter Act, Hof einer Herberge", "Fünfter Act, Heilbronn im Thurn", "Fünfter Act, Gärtgen am Thurn",
];
/** The text without whitespace and quotation marks (a cut may close and reopen a quotation). */
/** Fraktur's one capital for I and J, which the transcription keys as J and the module sets as I before a consonant. */
const frakturI = (text: string) => text.replace(/(?<![\p{L}\p{M}\p{N}])J(?=[bcdfghjklmnpqrstvwxzßBCDFGHJKLMNPQRSTVWXZ])/gu, "I");
const bare = (text: string) => frakturI(text).replace(/[\s„“”»«]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/**
 * The words of the play as the TEI file has them, read without the DTA helper: the body's text without the stage
 * directions (the places over the scenes among them), speakers' headings, act headings, running heads and notes, long s
 * and the small e over a vowel as the module writes them, and a word broken at a line's end joined.
 */
function sourceWords(xml: string) {
  const body = xml.slice(xml.indexOf("<body>"));
  const text = body
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
    .replace(/<(stage|speaker|head)\b[^>]*>[\s\S]*?<\/\1>/g, " ")
    .replace(/<(lb|pb)\b[^>]*\/>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/ſ/g, "s")
    .replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"])
    .normalize("NFC")
    .replace(/[-¬]\s*\n\s*(?=\p{Ll})/gu, "");
  return bare(text);
}

describe("Götz von Berlichingen (goetz-von-berlichingen)", () => {
  it("is one book, Götz von Berlichingen mit der eisernen Hand", () => {
    expect(book.id).toBe("goetz-von-berlichingen");
    expect(book.books).toEqual(["Götz von Berlichingen mit der eisernen Hand"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>("../../../scripts/works/de/goetz-von-berlichingen.mjs")).default;
    expect(work).toMatchObject({
      id: "goetz-von-berlichingen",
      title: "Götz von Berlichingen mit der eisernen Hand",
      englishTitle: "Götz von Berlichingen with the Iron Hand",
      language: "de",
      author: "Johann Wolfgang von Goethe",
      category: "plays-epics",
      format: "play",
      yearLabel: "1773",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Von den Bauern in der Herberge zu Schwarzenberg bis zum Tod des Ritters im Gärtchen am Turm, das Schauspiel in seiner ersten, ungemilderten Fassung und seinen fünf Akten.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/goethe_goetz_1773" });
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Götz von Berlichingen mit der eisernen Hand"]);
  });

  it("has the five acts' 56 scenes in order, labelled with the places the print sets over them", () => {
    expect(book.sections).toEqual(SCENES.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(SCENES.length - 1);
  });

  it("opens on the peasants at the inn and closes on Lerse's lament for Götz", () => {
    expect(texts[0].startsWith("SIEVERS. Hänsel, noch ein Glas Brandtewein, und meß christlich.\nWIRTH. Du bist der Nimmersatt.")).toBe(true);
    expect(texts.at(-1)!.endsWith("LERSE. Wehe der Nachkommenschaft die dich verkennt.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker in capitals at the start of a line, the shortened and misspelt headings mended", () => {
    for (const text of texts) {
      expect(text, text).toMatch(new RegExp(`^(?:${SPEAKERS.join("|")})\\. `));
      for (const line of text.split("\n")) {
        const speaker = /^([A-ZÄÖÜ][A-ZÄÖÜ ]*)\. /.exec(line)?.[1];
        if (speaker) expect(SPEAKERS, line).toContain(speaker);
      }
    }
    expect(all).not.toMatch(/WEISLING\.|OLEAR\.|ADELHEIT|ZIEGEUNERIN/);
    // A heading the print shortens ("Weisling.").
    expect(passageWith("Der Bischoff von Würzburg hatte es aufgebracht.")).toMatch(/(^|\n)WEISLINGEN\. Der Bischoff von Würzburg/);
    // The "Götz." the DTA keys as a heading, the end of Götz's sentence.
    expect(passageWith("wieder einmal beym Götz.")).toContain("Denkt, ihr seyd wieder einmal beym Götz. Haben doch lange nicht beysammen gesessen,");
  });

  it("keeps Götz's answer to the captain uncut and the songs in their lines", () => {
    expect(passageWith("Arsch lecken")).toContain("Er aber, sags ihm, er kann mich im Arsch lecken.");
    expect(passageWith("Mit Pfeilen und Bogen")).toContain("Mit Pfeilen und Bogen\nCupido geflogen\nMit Fackel im Brand,");
    expect(passageWith("Es fing ein Knab ein Vögelein.")).toContain("Es fing ein Knab ein Vögelein.\nHḿ! Hḿ!\nDa lacht er in den Käfig ’nein");
  });

  it("leaves out the stage directions and the places over the scenes", () => {
    for (const left of ["Bauern am Tische", "Zwey Berlichingische Reuter", "schmeist das Fenster zu", "Belagerung", "Vierter Act", "Zigeunerlager"]) expect(all, left).not.toContain(left);
    expect(all).not.toMatch(/[()]/);
  });

  it("mends the keying slips and the turned letter, and keeps the print's spelling", async () => {
    for (const mended of ["mir Unwürdigen", "wenns ja geschah,", "leise weg, und legt", "biß mir unser Herr Gott", "ihn zu tragen.", "auf die Wiese und zogs", "Essen und trinken", "freuet’ uns auch", "länger halten lassen", "den andern, und beym"]) {
      expect(all, mended).toContain(mended);
    }
    for (const wrong of ["Unwurdigen", "geschab", "weg-", "unfer", "trageu", "uud", "uus", "halteu", "nnd"]) expect(all, wrong).not.toMatch(new RegExp(`(^|[^\\p{L}])${wrong}`, "u"));
    // Fraktur's one capital for I and J, keyed as J before a consonant, is set as I (frakturI).
    expect(all).not.toMatch(/(?<![\p{L}\p{M}\p{N}])J[bcdfghjklmnpqrstvwxzßBCDFGHJKLMNPQRSTVWXZ]/u);
    for (const kept of ["Jaxthaussen", "Ich", "Kayser", "bedent", "Häufgen", "lausen"]) expect(all, kept).toContain(kept);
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

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).map((text) => text.slice(-40))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the dialogue, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { ERRATA } = await load<Module>("../../../scripts/works/de/goetz-von-berlichingen.mjs");
    let xml = await dtaTei("kernBelletristik", "goethe_goetz_1773");
    for (const [wrong, right] of ERRATA) xml = xml.split(wrong).join(right);
    // Each passage names the speaker of each speech it holds, and of the speech it opens inside.
    const words = all.replace(new RegExp(`(^|\\n)(?:${SPEAKERS.join("|")})\\. `, "g"), "$1");
    expect(bare(words)).toBe(sourceWords(xml));
  });
});
