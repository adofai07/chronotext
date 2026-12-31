// Der Geisterseher, Friedrich Schiller (scripts/works/de/der-geisterseher.mjs): checks the built book file directly
// (public/books/der-geisterseher.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=der-geisterseher --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "der-geisterseher";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Block = { text: string; verse: boolean };
type Section = { label: string; scenes: Block[][] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string, number?][];
  TEI_FIXES: [string, string, number?][];
  DTA_DIR: string;
  readNovel: (xml: string, options?: { errata?: [string, string, number?][] }) => Section[];
  fixTei: (xml: string, fixes: [string, string, number?][], what: string) => string;
  ckAtBreaks: (xml: string) => string;
};
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the coverage checks are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 993;
/** The passages as cut that end inside a sentence: one of the Prince's periods, cut at a comma. */
const CUT = 1;
const LETTERS = ["Erster", "Zweyter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebenter", "Achter", "Neunter"];
/** The sections: the two books, the Baron's nine letters, the Count's continuation and the sister's letter. */
const LABELS = [
  "Erstes Buch",
  "Zweytes Buch",
  ...LETTERS.map((n) => `Zweytes Buch, ${n} Brief`),
  "Zweytes Buch, Der Graf von O*** zur Fortsetzung",
  "Zweytes Buch, An den Prinzen von *** von seiner Schwester",
];
/** What the module leaves out of the TEI file's body besides headings and notes (see its header). */
const LEFT_OUT = ["Aus den Papieren des Grafen von O**.", "Ende des ersten Bandes."];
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
 * footnotes, running heads and catchwords, the DTA's correction taken where it marks one, the subtitle and the closing
 * line left out; long s and the small e over a vowel as the module writes them.
 */
function sourceLetters(xml: string) {
  const body = xml.slice(xml.indexOf("<body"), xml.indexOf("</body>"));
  const text = body
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
    .replace(/<choice><sic>[\s\S]*?<\/sic>(?:<corr>([\s\S]*?)<\/corr>|<corr\/>)<\/choice>/g, "$1")
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/ſ/g, "s")
    .replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"])
    .normalize("NFC");
  return LEFT_OUT.reduce((out, line) => out.replace(letters(line), ""), letters(text));
}

describe("Der Geisterseher (der-geisterseher)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Der Geisterseher"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Der Geisterseher",
      englishTitle: "The Ghost-Seer",
      language: "de",
      author: "Friedrich Schiller",
      category: "novels",
      yearLabel: "1789",
    });
    expect(work.description).toBe(
      "Vom Armenier, der dem Prinzen von ** auf dem Markusplatz in Venedig den Tod des Erbprinzen ankündigt, über die Geisterbeschwörung des Sicilianers bis zu den Briefen des Barons von F***, die vom Abstieg des Prinzen berichten, der Roman, den Schiller unvollendet ließ.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/schiller_geisterseher_1789" });
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Der Geisterseher"]);
  });

  it("has the two books, the Baron's letters and the closing letters, in order, as the print heads them", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the Count's first words and closes where the volume ends, without its title page or closing line", () => {
    expect(texts[0].startsWith("Ich erzähle eine Begebenheit, die vielen unglaublich scheinen wird, und von der ich großentheils selbst Augenzeuge war.")).toBe(true);
    expect(texts.at(-1)!.endsWith("Ich drängte mich nichts desto weniger zum Prinzen, ward aber abgewiesen. An dem Bette meines Freundes erfuhr ich endlich die unerhörte Geschichte.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Aus den Papieren", "Ende des ersten Bandes", "Anm. d. Herausg", "Anmerk. des Baron", "Anm. des Graf", "Und wahrscheinlich auch die wenigsten meiner Leser", "Ich habe mir Mühe gegeben, liebster O***"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the letters' dates and the sister's signature on lines of their own", () => {
    expect(passageWith("May 17**.")).toMatch(/^May 17\*\*\.\nDank Ihnen, sehr verehrter Freund/);
    expect(passageWith("Henriette***.")).toMatch(/keine Wohlthaten mehr für einen Unwürdigen!“\nHenriette\*\*\*\.$/);
    for (const date of ["18. May.", "4. Junius.", "12. Junius.", "1. Julius.", "20. Junius.", "September."]) expect(all, date).toContain(`${date}\n`);
  });

  it("puts right the keyers' slips and the print's faults, and keeps the print's spelling", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const flat = all.replace(/\s+/g, " ");
    for (const [wrong, right] of ERRATA) {
      const set = right.replace(/'/g, "’");
      expect(flat, right).toContain(set);
      if (!set.includes(wrong.replace(/'/g, "’"))) expect(flat, wrong).not.toContain(wrong.replace(/'/g, "’"));
    }
    expect(passageWith("Menschen, als er unter die Menschheit herabsinkt")).toContain("eines vortrefflichen Menschen, als er");
    for (const kept of ["Beyspiel", "nehmlichen", "seyn", "Gränze", "Zechinen", "Bucentauro", "Jahrfünftel", "Spargelde", "in der *** Kirche", "Prinzen von **"]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/[ſ\u0364¬'"″]/);
    // The transcription keys the I of Fraktur as I, not as J.
    expect(all).not.toMatch(/(?<![\p{L}])J[bcdfghjklmnpqrstvwxzß]/u);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_\u2060-\u2064\uE000-\uF8FF「」\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n |  /);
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
    // A quotation inside another closed and reopened inside the outer one's marks, and the lady's lines closed.
    expect(passageWith("„„Ich sollte mich erinnern")).toBe("„„Ich sollte mich erinnern, lispelte sie —““ „In der *** Kirche, sagte er —“");
    expect(passageWith("„„In der *** Kirche war es")).toMatch(/^„„In der \*\*\* Kirche war es, sagte sie —““ „Und konnte ich mir heute vermuthen/);
    expect(passageWith("Woher kömmst du?")).toContain("„Ja! Ich erkenne dich,“ rief er endlich voll Rührung aus, „du bist Lanoy");
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the novel, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { readNovel, fixTei, ckAtBreaks, TEI_FIXES, DTA_DIR } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const xml = await dtaTei("kernBelletristik", DTA_DIR);
    // The print breaks no "ck" at a line's end as "k-k" (ckAtBreaks), which the readers of the other DTA works spell as
    // the print does within a line.
    expect(ckAtBreaks(xml)).toBe(xml);
    // The module's reading, before its errata, has every word the TEI file has outside the headings and notes…
    expect(letters(readingText(readNovel(xml, { errata: [] })))).toBe(sourceLetters(fixTei(xml, TEI_FIXES, ID)));
    // …and the passages are its reading with the errata, whole and in order.
    expect(letters(all)).toBe(letters(readingText(readNovel(xml))));
  });

  it.skipIf(!existsSync(ZIP))("ends a passage at each printed rule inside a section, which no review's merge crosses", async () => {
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
    expect(breaks).toBe(2);
  });
});
