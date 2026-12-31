// Heinrich von Ofterdingen, Novalis (scripts/works/de/heinrich-von-ofterdingen.mjs): checks the built book file
// directly (public/books/heinrich-von-ofterdingen.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=heinrich-von-ofterdingen --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "heinrich-von-ofterdingen";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Block = { text: string; verse: boolean };
type Section = { label: string; scenes: Block[][] };
type Fix = [string, string, number?];
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: Fix[];
  TEI_FIXES: Fix[];
  DTA_DIR: string;
  readNovel: (xml: string, options?: { errata?: Fix[] }) => Section[];
};
type Shared = { fixTei: (xml: string, fixes: Fix[], what: string) => string; ckAtBreaks: (xml: string) => string };
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the coverage checks are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1182;
/** The passages as cut that end inside a sentence: one period of the first part, cut at a comma. */
const CUT = 1;
const CHAPTERS = ["Erstes", "Zweytes", "Drittes", "Viertes", "Fünftes", "Sechstes", "Siebentes", "Achtes", "Neuntes"];
/** The sections: the Zueignung, the first part's nine chapters, and what Novalis wrote of the second. */
const LABELS = ["Zueignung", ...CHAPTERS.map((n) => `Erster Theil, ${n} Kapitel`), "Zweiter Theil, Astralis", "Zweiter Theil, Das Kloster, oder der Vorhof"];
/** Letters and figures only: what "every word in order" compares. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** The text of a section's scenes as one string, scene after scene. */
const readingText = (sections: Section[]) => sections.flatMap(({ scenes }) => scenes.flat().map(({ text }) => text)).join(" ");

/**
 * The words of the novel as the TEI file has them, read without the module's reader: the body without its headings,
 * running heads and signatures, the DTA's correction taken where it marks one, up to Tieck's report; long s and the
 * small e over a vowel as the module writes them.
 */
function sourceLetters(xml: string) {
  const body = xml.slice(xml.indexOf("<body"), xml.indexOf("<p>Weiter iſt der Verfaſſer nicht"));
  const text = body
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    .replace(/<choice><sic>[\s\S]*?<\/sic>(?:<corr>([\s\S]*?)<\/corr>|<corr\/>)<\/choice>/g, "$1")
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/ſ/g, "s")
    .replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"])
    .normalize("NFC");
  return letters(text);
}

describe("Heinrich von Ofterdingen (heinrich-von-ofterdingen)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Heinrich von Ofterdingen"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Heinrich von Ofterdingen",
      englishTitle: "Henry von Ofterdingen",
      language: "de",
      author: "Novalis",
      category: "novels",
      yearLabel: "1802",
    });
    expect(work.description).toBe(
      "Von Heinrichs Traum von der blauen Blume über die Reise mit der Mutter nach Augsburg, die Lieder des Bergmanns und Klingsohrs Märchen bis zum Pilger Heinrich beim Arzt Sylvester, wo der zweite Teil abbricht, der Roman ohne Tiecks Bericht über das Fehlende.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/novalis_ofterdingen_1802" });
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Heinrich von Ofterdingen"]);
  });

  it("has the Zueignung, the first part's nine chapters and the second part's beginning, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the Zueignung and closes on the last words Novalis wrote, without Tieck's report", () => {
    expect(texts[0]).toBe("Du hast in mir den edeln Trieb erregt\nTief ins Gemüth der weiten Welt zu schauen;\nMit deiner Hand ergriff mich ein Vertrauen,\nDas sicher mich durch alle Stürme trägt.");
    expect(texts.at(-1)!.endsWith("die Kosten seiner bequemen und genußreichen Lebensart hinreichend bestreiten zu können.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Weiter ist der Verfasser", "L. T.", "Wenn nicht mehr Zahlen und Figuren", "Lobt doch unsre stillen Feste", "Die Vermählung der Jahreszeiten", "Tief in Gedanken stand der neue Monarch", "Gedanken stand"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the lines of the songs and poems, and the dialogue as the print sets it", () => {
    // The reviews join the song's stanzas, a blank line between them.
    expect(passageWith("Liebeszähren, Liebesflammen,").startsWith(
      "Der Pilger ergriff seine Laute und sang:\nLiebeszähren, Liebesflammen,\nFließt zusammen;\nHeiligt diese Wunderstäten,\nWo der Himmel mir erschienen;\nSchwärmt um diesen Baum wie Bienen,\nIn unzähligen Gebeten.\n\nEr hat froh sie aufgenommen,\n",
    )).toBe(true);
    expect(passageWith("In ewigen Verwandlungen begrüßt")).toMatch(/^In ewigen Verwandlungen begrüßt\nUns des Gesangs geheime Macht hienieden,\n/);
    expect(passageWith("Gegründet ist das Reich der Ewigkeit")).toContain("Vorüber ging der lange Traum der Schmerzen,\nSophie ist ewig Priesterin der Herzen.");
    expect(passageWith("Wer hat mir von dir gesagt?")).toContain("Wer hat mir von dir gesagt? frug der Pilgrim.");
  });

  it("puts right the letters the DTA's copy has lost and the print's misprints, and keeps the print's spelling", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const flat = all.replace(/\s+/g, " ");
    for (const [wrong, right] of ERRATA) {
      expect(flat, right).toContain(right);
      if (!right.includes(wrong)) expect(flat, wrong).not.toContain(wrong);
    }
    for (const restored of ["eine unnennbare Ängstlichkeit", "Ruhebedürftigen, wie Kolonien", "sie schien ihm etwas sagen zu wollen"]) expect(all.replace(/\s+/g, " "), restored).toContain(restored);
    for (const kept of ["seyn", "Kayser", "Mährchen", "verlohren", "Öefnung", "verdünkt", "urmächtgen", "Postument", "glicht ihr"]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/[ſ\u0364¬'"″]/);
    expect(all).not.toMatch(/(?<![\p{L}])J[bcdfghjklmnpqrstvwxzß]/u);
    // A "ck" the print breaks at a line's end as "k-k" is spelt as within a line ("Becken", "drucken"), never "kk".
    expect(all).not.toMatch(/(?<!c)kk/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*\u2060-\u2064\uE000-\uF8FF「」\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n |  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but one long period, with its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length, cut.map((t) => t.slice(-50)).join(" | ")).toBeLessThanOrEqual(CUT);
    for (const text of cut) expect(text, text).toMatch(/,$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every word Novalis wrote, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { fixTei, ckAtBreaks } = await load<Shared>("../../../scripts/works/de/der-geisterseher.mjs");
    const { readNovel, TEI_FIXES, DTA_DIR } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const xml = await dtaTei("kernBelletristik", DTA_DIR);
    // The module's reading, before its errata, has every word the TEI file has outside the headings, up to Tieck's
    // report, a "ck" the print breaks as "k-k" spelt as within a line ("Bek-" / "ken": "Becken")…
    expect(letters(readingText(readNovel(xml, { errata: [] })))).toBe(sourceLetters(ckAtBreaks(fixTei(xml, TEI_FIXES, ID))));
    // …and the passages are its reading with the errata, whole and in order.
    expect(letters(all)).toBe(letters(readingText(readNovel(xml))));
  });

  it.skipIf(!existsSync(ZIP))("ends a passage at the printed rule inside the Zueignung, which no review's merge crosses", async () => {
    // The module marks the passage after a rule (`breakBefore`), so that neither review joins it to the one before.
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { readNovel, DTA_DIR } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const sections = readNovel(await dtaTei("kernBelletristik", DTA_DIR));
    let breaks = 0;
    for (const [s, { label, scenes }] of sections.entries()) {
      const ends = new Set<number>();
      let at = 0;
      for (const [section, , text] of book.passages) if (section === s) ends.add((at += letters(text).length));
      let scene = 0;
      for (const blocks of scenes.slice(0, -1)) {
        scene += letters(blocks.map(({ text }) => text).join("")).length;
        expect(ends.has(scene), `${label}: a passage runs across a printed rule`).toBe(true);
        breaks++;
      }
    }
    expect(breaks).toBe(1);
  });
});
