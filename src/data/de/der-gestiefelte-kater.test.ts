// Der gestiefelte Kater, Ludwig Tieck (scripts/works/de/der-gestiefelte-kater.mjs): checks the built book file directly
// (public/books/der-gestiefelte-kater.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=der-gestiefelte-kater --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/der-gestiefelte-kater.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; ERRATA: [string, string, number][]; SECTIONS: string[] };
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the coverage check is skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 442;
/** The speakers, as the print heads their speeches, and the voices behind the curtain the epilogue heads so. */
const SPEAKERS = [
  "FISCHER", "MÜLLER", "SCHLOSSER", "LEUTNER", "VIELE STIMMEN", "BÖTTICHER", "WIESENER", "STIMMEN", "ALLE IM PARTERR", "ALLE",
  "EIN LAMPENPUTZER", "LAMPENPUTZER", "DER DICHTER", "DICHTER", "NACHBAR", "STIMME VON DER GALLERIE", "LORENZ", "BARTHEL",
  "GOTTLIEB", "HINZE DER KATER", "DIE KUNSTRICHTER", "HINZE", "SCHUHMACHER", "KÖNIG", "DIE PRINZESSIN", "PRINZESSIN",
  "LEANDER", "KAMMERDIENER", "NATHANAEL", "WIRTH", "KUNZ", "MICHEL", "SOLDAT", "ERSTER HUSAR", "ZWEITER HUSAR", "ER", "SIE",
  "KOCH", "HISTORIOGRAPH", "EIN BEDIENTER", "HANSWURST", "EIN HOFMANN", "IM PARTERR", "DIE VIERFÜSSIGEN", "DIE VÖGEL",
  "VEREINIGTES CHOR", "DER BESÄNFTIGER", "BESÄNFTIGER", "MASCHINIST", "DAS PARTERR", "BEIDE", "BAUER", "POPANZ", "AMTMANN",
  "MAN SCHREIT", "HINTER DEM VORHANGE", "SOUFLEUR",
];
/** The text with its whitespace gone, and the apostrophe the module sets as ’. */
const bare = (text: string) => text.replace(/\s/g, "").replace(/'/g, "’");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/**
 * The words of the play as the TEI file has them, read without the DTA helper: the text from the prologue's heading
 * to the "Völliger Schluß" after the epilogue, without the stage directions, speakers' headings, scene headings,
 * running heads and notes, the corrections the DTA marks taken, long s and the small e over a vowel as the module
 * writes them, and a word broken at a line's end joined.
 */
function sourceWords(xml: string) {
  const start = xml.lastIndexOf("<div", xml.indexOf("Prolog</hi>"));
  const play = xml.slice(start, xml.indexOf("Vo\u0364lliger Schluß"));
  const text = play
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

describe("Der gestiefelte Kater (der-gestiefelte-kater)", () => {
  it("is one book, Der gestiefelte Kater", () => {
    expect(book.id).toBe("der-gestiefelte-kater");
    expect(book.books).toEqual(["Der gestiefelte Kater"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>("../../../scripts/works/de/der-gestiefelte-kater.mjs")).default;
    expect(work).toMatchObject({
      id: "der-gestiefelte-kater",
      title: "Der gestiefelte Kater",
      englishTitle: "Puss in Boots",
      language: "de",
      author: "Ludwig Tieck",
      category: "plays-epics",
      format: "play",
      yearLabel: "1812",
      joiner: "\n",
    });
    expect(work.description).toBe("Vom Parterre, das ein Kindermärchen auf seinem Theater nicht dulden will, bis zum Dichter, der dem undankbaren Jahrhundert die Bühne überlässt, das Märchenspiel mit Prolog, Zwischenakten und Epilog.");
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/tieck_phantasus02_1812" });
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Der gestiefelte Kater"]);
  });

  it("has the prologue, the acts' scenes, the two entr'actes and the epilogue in order, each label once", async () => {
    const { SECTIONS } = await load<Module>("../../../scripts/works/de/der-gestiefelte-kater.mjs");
    expect(SECTIONS).toHaveLength(19);
    expect(new Set(SECTIONS).size).toBe(SECTIONS.length);
    expect(book.sections).toEqual(SECTIONS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(SECTIONS.length - 1);
    // The third act opens with the poet and the stage machinist, before its first scene.
    const label = (needle: string) => book.sections[book.passages.find(([, , text]) => text.includes(needle))![0]][1];
    expect(label("Meinen Sie denn wirklich, daß das etwas helfen wird?")).toBe("Dritter Akt");
    expect(label("Das klinget so herrlich")).toBe("Zweiter Akt, Vierte Scene");
  });

  it("opens in the pit and closes on the poet's last words, the Phantasus talk left out", () => {
    expect(texts[0].startsWith("FISCHER. Aber ich bin doch in der That neugierig. — Lieber Herr Müller, was sagen Sie zu dem heutigen Stücke?")).toBe(true);
    expect(texts.at(-1)!.endsWith("DICHTER. O du undankbares Jahrhundert!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Er nahm sein Manuskript", "Clara und Auguste", "Gherardis", "Völliger Schluß", "Kindermährchen in drei Akten", "Ballet und Gesang"]) expect(all, left).not.toContain(left);
  });

  it("keeps the lines of the songs on their own lines", () => {
    expect(passageWith("Solche Klöckchen finden")).toContain("DER BESÄNFTIGER. Könnte jeder brave Mann\nSolche Klöckchen finden,\nSeine Feinde würden dann\nOhne Mühe schwinden,\nUnd er lebte ohne sie\nIn der schönsten Harmonie.");
  });

  it("names every speaker in capitals at the start of a line", () => {
    for (const text of texts) {
      expect(text, text).toMatch(new RegExp(`^(?:${SPEAKERS.join("|")})\\. `));
      for (const line of text.split("\n")) {
        const speaker = /^([A-ZÄÖÜ][A-ZÄÖÜ ]*)\. /.exec(line)?.[1];
        if (speaker) expect(SPEAKERS, line).toContain(speaker);
      }
    }
    expect(all).not.toMatch(/^(?:HINZ|LEUTUER|BÖTTCHER)\. /m);
    expect(passageWith("Die letzte Dekoration!")).toContain("MAN SCHREIT. Die letzte Dekoration! Die letzte Dekoration!\nHINTER DEM VORHANGE. Wahrhaftig! Da wird die Dekoration hervor gerufen!");
    expect(passageWith("Das ist eine schwere Arbeit!")).toMatch(/^WIRTH\. Das ist eine schwere Arbeit!/);
    expect(passageWith("die heutige Vorstellung zu wiederholen")).toMatch(/^KÖNIG\. Morgen werden wir die Ehre haben/);
  });

  it("leaves out the stage directions", () => {
    for (const left of ["Die Scene ist im Parterr", "Die Musiker stimmen", "tritt auf", "(geht ab", "Bauernstube", "Beide sitzen an einem kleinen Tisch", "Der Vorhang fällt"]) expect(all, left).not.toContain(left);
  });

  it("puts right the keyers' misreadings and the print's slip, keeps its spelling, and sets its apostrophes curved", async () => {
    const { ERRATA } = await load<Module>("../../../scripts/works/de/der-gestiefelte-kater.mjs");
    for (const [wrong, right] of ERRATA) {
      expect(all, wrong).not.toContain(wrong);
      expect(all, right).toContain(right);
    }
    for (const kept of ["seyn", "Klöckchen", "Hofnung", "melankolisch"]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/[ſ\u0364¬']/);
    expect(all).toContain("werd’ ich");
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
    const { ERRATA } = await load<Module>("../../../scripts/works/de/der-gestiefelte-kater.mjs");
    let source = sourceWords(await dtaTei("kernBelletristik", "tieck_phantasus02_1812"));
    for (const [wrong, right] of ERRATA) source = source.split(bare(wrong)).join(bare(right));
    // Each passage names the speaker of each speech it holds, and of the speech it opens inside.
    const words = all.replace(new RegExp(`(^|\\n)(?:${SPEAKERS.join("|")})\\. `, "g"), "$1");
    expect(bare(words)).toBe(source);
  });
});
