// Der zerbrochne Krug, Heinrich von Kleist (scripts/works/de/der-zerbrochne-krug.mjs): checks the built book file
// directly (public/books/der-zerbrochne-krug.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=der-zerbrochne-krug --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/der-zerbrochne-krug.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; ERRATA: [string, string, number][]; CAPITAL_TURNOVERS: [string, string][] };
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the coverage check is skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 429;
/** The speakers, as the print heads their speeches. */
const SPEAKERS = ["LICHT", "ADAM", "DER BEDIENTE", "ERSTE MAGD", "DIE ERSTE MAGD", "ZWEITE MAGD", "DIE ZWEITE MAGD", "DIE BEIDEN MÄGDE", "WALTER", "DER BÜTTEL", "FRAU MARTHE", "VEIT", "RUPRECHT", "EVE", "DIE MAGD", "FRAU BRIGITTE", "MEHRERE"];
const SCENES = ["Erster", "Zweiter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebenter", "Achter", "Neunter", "Zehnter", "Eilfter", "Zwölfter", "Letzter"].map((n) => `${n} Auftritt`);
/** The text with its whitespace gone. */
const bare = (text: string) => text.replace(/\s/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/**
 * The words of the play as the TEI file has them, read without the DTA helper: the body's text up to the Variant,
 * without the stage directions, speakers' headings, scene headings, running heads and notes, the corrections the DTA
 * marks taken, long s and the small e over a vowel as the module writes them, and a word broken at a line's end
 * joined.
 */
function sourceWords(xml: string) {
  const body = xml.slice(xml.indexOf("<body>"), xml.indexOf("Variant.</hi>"));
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

describe("Der zerbrochne Krug (der-zerbrochne-krug)", () => {
  it("is one book, Der zerbrochne Krug", () => {
    expect(book.id).toBe("der-zerbrochne-krug");
    expect(book.books).toEqual(["Der zerbrochne Krug"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>("../../../scripts/works/de/der-zerbrochne-krug.mjs")).default;
    expect(work).toMatchObject({
      id: "der-zerbrochne-krug",
      title: "Der zerbrochne Krug",
      englishTitle: "The Broken Jug",
      language: "de",
      author: "Heinrich von Kleist",
      category: "plays-epics",
      format: "play",
      yearLabel: "1811",
      joiner: "\n",
    });
    expect(work.description).toBe("Vom Dorfrichter Adam, der sich am Morgen die Wunden verbindet, über den Prozess um den Krug, den er selbst zerbrochen hat, bis zu Frau Marthes Entschluss, vor das Gericht in Utrecht zu gehen, das Lustspiel in seinen dreizehn Auftritten.");
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/kleist_krug_1811" });
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Der zerbrochne Krug"]);
  });

  it("has the thirteen scenes in order, as the print heads them", () => {
    expect(book.sections).toEqual(SCENES.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(SCENES.length - 1);
  });

  it("opens on Licht's greeting and closes on Frau Marthe's last words, the Variant left out", () => {
    expect(texts[0].startsWith("LICHT. Ei, was zum Henker, sagt, Gevatter Adam!\nWas ist mit euch geschehn? Wie seht ihr aus?\nADAM. Ja, seht. Zum Straucheln braucht’s doch nichts, als Füße.\n")).toBe(true);
    expect(texts.at(-1)!.endsWith("FRAU MARTHE. Gut! Auf die Woche stell’ ich dort mich ein.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The Variant's twelfth scene has Eve tell the whole story ("Nun schickt die Mutter gestern / Mich in gleichgültigem
    // Geschäft in’s Amt").
    expect(all).not.toContain("Mich in gleichgültigem Geschäft");
    expect(all).not.toMatch(/Variant|^Ende\.$/m);
  });

  it("keeps every line of verse on its own line, the verse ends the print turns over joined again", async () => {
    const { CAPITAL_TURNOVERS } = await load<Module>("../../../scripts/works/de/der-zerbrochne-krug.mjs");
    expect(passageWith("als Füße.")).toContain("\nADAM. Ja, seht. Zum Straucheln braucht’s doch nichts, als Füße.\nAuf diesem glatten Boden, ist ein Strauch hier?\n");
    expect(passageWith("Ich glaub’, ihr seit")).toContain("Zu Bett —? Ihr wollt —? Ich glaub’, ihr seit verrückt.");
    for (const [end, next] of CAPITAL_TURNOVERS) expect(all, next).toContain(`${end} ${next}`);
    // No line opens in lower case: each such line is the end of the verse before it.
    expect(all).not.toMatch(/\n\p{Ll}/u);
  });

  it("names every speaker in capitals at the start of a line", () => {
    for (const text of texts) {
      expect(text, text).toMatch(new RegExp(`^(?:${SPEAKERS.join("|")})\\. `));
      for (const line of text.split("\n")) {
        const speaker = /^([A-ZÄÖÜ][A-ZÄÖÜ ]*)\. /.exec(line)?.[1];
        if (speaker) expect(SPEAKERS, line).toContain(speaker);
      }
    }
    expect(all).not.toContain("BRIGITRE");
  });

  it("leaves out the stage directions, the front matter and the end mark", () => {
    for (const left of ["sitzt und verbindet sich ein Bein", "tritt auf", "Gerichtsstube", "Tümpel, ein Bauer", "Sie decken auf"]) expect(all, left).not.toContain(left);
  });

  it("puts right the keyers' misreadings and the print's slips, and keeps its spelling", async () => {
    const { ERRATA } = await load<Module>("../../../scripts/works/de/der-zerbrochne-krug.mjs");
    for (const [wrong, right] of ERRATA) {
      expect(all, wrong).not.toContain(wrong);
      expect(all, right).toContain(right);
    }
    for (const kept of ["Wachholder", "Margrethe! he!", "Meinthalben", "Vieleicht", "Hallunke", "meintwegen", "krumbeinig", "Richterstuhle", "renovire", "Gevatter", "Glock"]) expect(all, kept).toContain(kept);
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
    for (const text of texts) {
      expect(endsComplete(text.trim(), "de"), `…${text.slice(-40)}`).toBe(true);
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the play, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { ERRATA } = await load<Module>("../../../scripts/works/de/der-zerbrochne-krug.mjs");
    let source = sourceWords(await dtaTei("kernBelletristik", "kleist_krug_1811"));
    // The print's end mark, the last paragraph of Frau Marthe's speech.
    expect(source.endsWith("Ende.")).toBe(true);
    source = source.slice(0, -"Ende.".length);
    for (const [wrong, right] of ERRATA) source = source.split(bare(wrong)).join(bare(right));
    // Each passage names the speaker of each speech it holds, and of the speech it opens inside.
    const words = all.replace(new RegExp(`(^|\\n)(?:${SPEAKERS.join("|")})\\. `, "g"), "$1");
    expect(bare(words)).toBe(source);
  });
});
