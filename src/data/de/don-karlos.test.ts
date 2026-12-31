// Dom Karlos, Infant von Spanien, Friedrich Schiller (scripts/works/de/don-karlos.mjs): checks the built book file
// directly (public/books/don-karlos.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=don-karlos --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "don-karlos";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; DTA_DIR: string };
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the check against the source is skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1144;
const ORDINALS = ["Erster", "Zweiter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebenter", "Achter", "Neunter", "Zehnter", "Eilfter", "Zwölfter", "Dreizehnter", "Vierzehnter", "Funfzehnter", "Sechzehnter", "Siebzehnter", "Achtzehnter", "Neunzehnter", "Zwanzigster", "Ein und zwanzigster", "Zwei und zwanzigster", "Drei und zwanzigster", "Vier und zwanzigster", "Fünf und zwanzigster", "Sechs und zwanzigster", "Sieben und zwanzigster"];
const scenes = (act: string, n: number) => ORDINALS.slice(0, n).map((scene) => `${act} Akt, ${scene} Auftritt`);
/** The scenes as the print heads them. */
const SECTIONS = [...scenes("Erster", 9), ...scenes("Zweiter", 17), ...scenes("Dritter", 10), ...scenes("Vierter", 27), ...scenes("Fünfter", 10), "Fünfter Akt, Letzter Auftritt"];
/** A speaker's name at a line's start, as the cards read it. */
const SPEAKER_LABEL = /(^|\n)\p{Lu}[\p{Lu}ß ,]*(?: und \p{Lu}[\p{Lu}ß ,]*)*\. /gu;
/** Letters and figures only: what "every word in order" compares. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/**
 * The play's letters as the TEI file has them, read without the module's reader: the body without the list of
 * characters, the stage directions, speakers' names, headings, running heads and catchwords, the second part's title
 * page and the two lists of who is on stage keyed as text; the DTA's corrections taken, long s and the small e over a
 * vowel as the module writes them.
 */
function sourceLetters(xml: string) {
  const body = xml.slice(xml.indexOf("<body>"), xml.indexOf("</body>"));
  const text = body
    .replace(/<castList\b[\s\S]*?<\/castList>/g, "")
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    .replace(/<choice><sic>[\s\S]*?<\/sic><corr>([\s\S]*?)<\/corr><\/choice>/g, "$1")
    .replace(/<(stage|speaker|head|note)\b[^>]*>[\s\S]*?<\/\1>/g, " ")
    .replace(/<p>(?:(?!<\/p>)[\s\S])*Zweite Abtheilung[\s\S]*?<\/p>/, " ")
    .replace(/<p>\s*<hi rendition="#et"><hi rendition="#g">Karlos<\/hi> und Marquis von <hi rendition="#g">Poſa<\/hi>\.<\/hi><\/p>/, " ")
    .replace(/<p><hi rendition="#g">Königinn<\/hi>\. Prinzeſſinn von <hi rendition="#g">Eboli<\/hi>\.[\s\S]*?<\/p>/, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/ſ/g, "s")
    .replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"])
    .normalize("NFC");
  return letters(text);
}

describe("Dom Karlos (don-karlos)", () => {
  it("is one book, the play", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Dom Karlos, Infant von Spanien"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, labelled as the first edition, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Dom Karlos, Infant von Spanien",
      englishTitle: "Don Carlos",
      language: "de",
      author: "Friedrich Schiller",
      category: "plays-epics",
      format: "play",
      yearLabel: "1787",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Von den Tagen in Aranjuez über den Bund des Infanten mit dem Marquis von Posa und Posas Opfer bis zur Auslieferung des Prinzen an den Großinquisitor, das dramatische Gedicht in seiner ersten Ausgabe von 1787.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/schiller_domkarlos_1787" });
    expect(work.caution).toBeUndefined();
  });

  it("has the five acts' 74 scenes in order, as the print heads them", () => {
    expect(book.sections).toEqual(SECTIONS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(SECTIONS.length - 1);
  });

  it("opens on Domingo in Aranjuez and closes on the King's word to the Cardinal", () => {
    expect(texts[0].startsWith("DOMINGO. Die schönen Tage in Aranjuez\nsind nun zu Ende. Eure königliche Hoheit\nverlassen es nicht heiterer.")).toBe(true);
    expect(texts.at(-1)!.endsWith("KÖNIG. Kardinal! Ich habe\ndas Meinige gethan. Thun Sie das Ihre.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker in capitals at the start of a passage", () => {
    for (const text of texts) expect(text, text).toMatch(/^\p{Lu}[\p{Lu}ß ,]*(?: und \p{Lu}[\p{Lu}ß ,]*)*\. /u);
    expect(all).toContain("\nALBA, DOMINGO. ");
    expect(all).toContain("GROSSINQUISITOR. ");
  });

  it("joins the verse lines the print wraps, and keeps the half lines and the letter's signature apart", () => {
    expect(texts[0]).not.toContain("Wär’s\nmöglich?");
    expect(all).toContain("Der Arm der Könige reicht weit — Wär’s möglich?\n");
    expect(passageWith("Das Weib ist schön!")).toContain("(Beim wunderbaren Gott! — Das Weib ist schön!)");
    expect(all).toContain("verscharren muß — Dem großen Kaufmann gleich,\nder, ungerührt von des Rialto Gold");
    expect(all).toContain("Ja, Sire! Wir waren Brüder! Brüder durch\nein edler Band");
    expect(all).toContain("Von dem Infanten! Und das sagen\nSie mir?");
    expect(all).toMatch(/gestand: Ich bin gesättigt\.\n(?:DOMINGO\. )?Dieser stille\nund feierliche Kummer/);
    expect(all).toContain("und schöner Lohn auf den bescheidnen Dulder.“\nE.");
    // The hyphen the print sets at a verse's end for a dash is no word broken there: the two verses stay apart.
    expect(all).toContain("und meinen Undank — Ach! ich weiß es wohl —\nschwer hab’ ich Dich beleidigt Mädchen, habe");
    expect(all).not.toContain("wohlschwer");
    // The letter's repeated opening marks go; each quotation is closed once.
    expect(all).toContain("„Dieser Schlüssel öffnet\ndie hintern Zimmer im Pavillon");
    for (const text of texts) expect((text.match(/„/g) ?? []).length, text).toBe((text.match(/“/g) ?? []).length);
  });

  it("leaves out the stage directions and the cast, and keeps the asides in parentheses", () => {
    for (const left of ["Karlos sieht zur Erde und schweigt", "Personen", "Zweite Abtheilung", "Marquisinn von Mondekar und Marquis", "Die Prinzessinn allein", "Karlos und Marquis von Posa."]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).toContain("(Unglaublich! Wie? Ein solches Mädchen hatte\nMadrid,");
    expect(all).not.toMatch(/[ſ\u0364¬'\uE000-\uF8FF]/);
    for (const kept of ["Königinn", "dieß räthselhafte Schweigen", "nur", "Thräne"]) expect(all, kept).toContain(kept);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n |  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the dialogue, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { DTA_DIR } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(letters(all.replace(SPEAKER_LABEL, "$1"))).toBe(sourceLetters(await dtaTei("kernBelletristik", DTA_DIR)));
  });
});
