// Gespräche mit Goethe, Johann Peter Eckermann (scripts/works/de/gespraeche-mit-goethe.mjs): checks the built book
// file directly (public/books/gespraeche-mit-goethe.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=gespraeche-mit-goethe --no-catalog
// The boundary and placement reviews may later join neighbouring passages of an entry, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "gespraeche-mit-goethe";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Block = { text: string; verse: boolean };
type Section = { label: string; scenes: Block[][] };
type Fix = [string, string, number, number];
type Part = { title: string; dirName: string; sha256: string; entries: number };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: Fix[];
  TEI_FIXES: Fix[];
  PARTS: Part[];
  readPart: (xml: string, part: Part, p: number, options?: { errata?: Fix[] }) => Section[];
};
type Shared = { fixTei: (xml: string, fixes: Fix[], what: string) => string; ckAtBreaks: (xml: string) => string };
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the coverage checks are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 4919;
/** The passages as cut that end inside a sentence: two of Goethe's periods, cut at a comma. */
const CUT = 2;
const BOOKS = ["Erster Theil", "Zweyter Theil", "Dritter Theil"];
/** How many sections each part has: its dedication, Vorrede and Einleitung where it has them, and its dated entries. */
const SECTIONS = [90, 119, 121];
/** Letters and figures only: what "every word in order" compares. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** The sections' labels of part `p`, in order. */
const labelsOf = (p: number) => book.sections.filter(([b]) => b === p).map(([, label]) => label);
/** The passages of part `p`, in order. */
const passagesOf = (p: number) => book.passages.filter(([section]) => book.sections[section][0] === p).map(([, , text]) => text);
/** The text of a part's sections as one string, scene after scene. */
const readingText = (sections: Section[]) => sections.flatMap(({ scenes }) => scenes.flat().map(({ text }) => text)).join(" ");

/**
 * The words of one part as its TEI file has them, read without the module's reader: the front and the body without
 * the title pages, the headings of the parts, years, Vorrede and Einleitung (a heading inside an entry is part of its
 * text), the date lines, running heads and signatures, the DTA's correction taken where it marks one; long s and the
 * small e over a vowel as the module writes them.
 */
function sourceLetters(xml: string) {
  const text = xml
    .slice(xml.indexOf("<front"), xml.indexOf("</body>"))
    .replace(/<titlePage\b[^>]*>[\s\S]*?<\/titlePage>/g, "")
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    .replace(/<dateline\b[^>]*>[\s\S]*?<\/dateline>/g, " ")
    .replace(/<choice><sic>[\s\S]*?<\/sic>(?:<corr>([\s\S]*?)<\/corr>|<corr\/>)<\/choice>/g, "$1")
    .replace(/<head\b[^>]*>([\s\S]*?)<\/head>/g, (head, inner: string) =>
      /^(?:\d{4}(?:–\d{4})?|Vorrede|Einleitung)\.$/.test(inner.replace(/<[^>]+>/g, "").replace(/\s+/g, "")) ? " " : head,
    )
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/ſ/g, "s")
    .replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"])
    .normalize("NFC");
  return letters(text);
}

describe("Gespräche mit Goethe (gespraeche-mit-goethe)", () => {
  it("is three books, the three parts", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(BOOKS);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Gespräche mit Goethe in den letzten Jahren seines Lebens",
      englishTitle: "Conversations with Goethe in the Last Years of His Life",
      language: "de",
      author: "Johann Peter Eckermann",
      category: "memoirs-letters",
      yearLabel: "1836–1848",
    });
    expect(work.description).toBe(
      "Von Eckermanns Herkunft und seinem ersten Besuch bei Goethe im Juni 1823 bis zum Morgen nach Goethes Tod im März 1832, die Gespräche über Dichtung, Kunst, Natur und die Zeitgenossen in ihren drei Teilen, der dritte aus Eckermanns und Sorets Aufzeichnungen.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/eckermann_goethe01_1836" });
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(BOOKS);
  });

  it("cites each entry by its date line, after the dedications, Vorreden and the Einleitung, in order", () => {
    expect(SECTIONS.map((_, p) => labelsOf(p).length)).toEqual(SECTIONS);
    expect(labelsOf(0).slice(0, 5)).toEqual(["Zueignung", "Vorrede", "Einleitung", "Weimar, Dienstag den 10. Juny 1823", "Mittwoch, den 11. Juny 1823"]);
    expect(labelsOf(0).at(-1)).toBe("Montag den 24. September 1827");
    expect(labelsOf(1)[0]).toBe("Sonntag, den 15. Juny 1828");
    expect(labelsOf(1).at(-1)).toBe("Einige Tage später");
    // The third part marks with an asterisk the entries drawn from Soret's notes, as its Vorrede says.
    expect(labelsOf(2).slice(0, 3)).toEqual(["Zueignung", "Vorrede", "Sonnabend, den 21. September 1822*"]);
    expect(labelsOf(2).at(-1)).toBe("Sonntag, den 11. März 1832");
    for (const p of [0, 1, 2]) expect(new Set(labelsOf(p)).size, BOOKS[p]).toBe(labelsOf(p).length);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(book.sections.length - 1);
  });

  it("opens each part on its own first words and the second on Goethe's death, without title pages or the printer's line", () => {
    expect(texts[0]).toBe("Ihro Kaiserlichen Hoheit der regierenden Frau Großherzogin zu Sachsen-Weimar und Eisenach, Maria Paulowna, Großfürstin von Rußland, dankbar unterthänigst zugeeignet.");
    expect(passagesOf(1)[0]).toMatch(/^Wir hatten nicht lange am Tisch gesessen, als Herr Seidel mit den Tyrolern sich melden ließ\./);
    expect(passagesOf(1).at(-1)).toBe("Ich legte meine Hand auf sein Herz, — es war überall eine tiefe Stille, — und ich wendete mich abwärts, um meinen verhaltenen Thränen freyen Lauf zu lassen.");
    expect(passagesOf(2)[0]).toBe("Ihro Kaiserlichen Hoheit der regierenden Frau Großherzogin zu Sachsen-Weimar und Eisenach, Maria Paulowna, Großfürstin von Rußland, in erneuter Dankbarkeit unterthänigst zugeeignet.");
    // The reviews join Goethe's last speech where a cut closed and reopened it: the marks the cut added go.
    expect(texts.at(-1)!.endsWith("eine Pflanzschule für eine Welt von Geistern zu gründen. So ist er nun fortwährend in höheren Naturen wirksam, um die geringeren heranzuziehen.“ Goethe schwieg. Ich aber bewahrte seine großen und guten Worte in meinem Herzen.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Druck: ", "Buchdruckerei", "Gespräche mit Goethe in den letzten Jahren", "Brockhaus", "Heinrichshofen"]) expect(all, left).not.toContain(left);
  });

  it("keeps the closing lines of the letters and Vorreden, the verse and the headings inside an entry on lines of their own", () => {
    expect(passageWith("Weimar, den 31. October 1835.")).toMatch(/und zu verbreiten\.\nWeimar, den 31\. October 1835\.$/);
    expect(passageWith("Edinburg, den 9. Juli 1827.")).toMatch(/\nEdinburg, den 9\. Juli 1827\.\nWalter Scott\.$/);
    expect(passageWith("Den Reisenden")).toMatch(/(?:^|\n)Hiob\.\nDen Reisenden\nWeimar den 21\. April 1830\.\nGoethe\.$/);
    expect(passageWith("The Devil speaks truth")).toContain("diese Stelle:\nThe Devil speaks truth much oftener than he’s deemed,\nHe hath an ignorant audience.");
    expect(passageWith("Gebier mir keine Töchter")).toContain("aus den Worten des Macbeth:\nGebier mir keine Töchter ꝛc.\nden Schluß ziehen wollte");
    expect(passageWith("Der Autor giebt Nachricht")).toBe("Der Autor giebt Nachricht über seine Person und Herkunft und die Entstehung seines Verhältnisses zu Goethe.");
    expect(passageWith("Dieses Buch, welches der anfänglichen Absicht")).toMatch(/^Erstes Buch\.\nDieses Buch, welches/);
    expect(passageWith("Sittsamkeit eines serbischen")).toMatch(/^1\. Sittsamkeit eines serbischen Mädchens/);
    expect(passageWith("Zunächst ist die Frage entstanden")).toMatch(/^§\. 1\. Zunächst ist die Frage entstanden/);
    // The marks of length and shortness over the line Goethe scans, as the DTA keys them.
    expect(passageWith("Goethe nahm eine Bleyfeder")).toContain("Vo\u035Dn | m\u035Eeine\u035Dm | br\u035Eeite\u035Dn | L\u035Eage\u035Dr | b\u035Ein ic\u035Dh ve\u035Dr | t\u035Eriebe\u035Dn.");
  });

  it("puts right the letter the DTA's copy has lost, the slips and the print's misprints and missing marks", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const flat = all.replace(/\s+/g, " ");
    for (const [wrong, right] of ERRATA) {
      expect(flat, right).toContain(right);
      if (!right.includes(wrong)) expect(flat, wrong).not.toContain(wrong);
    }
    expect(flat).toContain("Da wir jedoch in so einem Verhältniß mit einander lebten");
    for (const kept of ["seyn", "bey", "Juny", "Aperçü", "Fürst ***", "Proutfut", "dawäre", "Gohre", "hinaufgangen", "Archidiaconus Koethe"]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/[ſ¬'"″]/);
    expect(all).not.toMatch(/(?<![\p{L}])J[bcdfghjklmnpqrstvwxzß]/u);
    // A "ck" the print breaks at a line's end as "k-k" is spelt as within a line ("Becken", "drucken"), never "kk".
    expect(all).not.toMatch(/(?<!c)kk/);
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

  it("ends every passage on a sentence but two long periods, with its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length, cut.map((t) => t.slice(-50)).join(" | ")).toBeLessThanOrEqual(CUT);
    for (const text of cut) expect(text, text).toMatch(/,“?$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
    // Words Goethe quotes inside his own, in the print's doubled marks, closed and reopened inside his.
    expect(passageWith("Laß das Zeug drucken!")).toContain("erwiederte Goethe. „„Laß das Zeug drucken! sagte er; es taugt zwar nichts, aber laß es nur drucken!““ Er war nicht");
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the three parts, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { fixTei, ckAtBreaks } = await load<Shared>("../../../scripts/works/de/der-geisterseher.mjs");
    const { readPart, PARTS, TEI_FIXES } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    for (const [p, part] of PARTS.entries()) {
      const xml = await dtaTei("kernBelletristik", part.dirName);
      const fixes = TEI_FIXES.filter(([, , , at]) => at === p);
      // The module's reading, before its errata, has every word the TEI file has outside the headings above the
      // entries and their date lines, a "ck" the print breaks as "k-k" spelt as within a line ("druk-" / "ken")…
      expect(letters(readingText(readPart(xml, part, p, { errata: [] }))), part.title).toBe(sourceLetters(ckAtBreaks(fixTei(xml, fixes, ID))));
      // …and the part's passages are its reading with the errata, whole and in order.
      expect(letters(passagesOf(p).join(" ")), part.title).toBe(letters(readingText(readPart(xml, part, p))));
    }
  });

  it.skipIf(!existsSync(ZIP))("ends a passage at each printed rule inside an entry, which no review's merge crosses", async () => {
    // The module marks the passage after a rule (`breakBefore`), so that neither review joins it to the one before.
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { readPart, PARTS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    let breaks = 0;
    for (const [p, part] of PARTS.entries()) {
      const sections = readPart(await dtaTei("kernBelletristik", part.dirName), part, p);
      for (const { label, scenes } of sections) {
        const s = book.sections.findIndex(([b, l]) => b === p && l === label);
        const ends = new Set<number>();
        let at = 0;
        for (const [section, , text] of book.passages) if (section === s) ends.add((at += letters(text).length));
        let scene = 0;
        for (const blocks of scenes.slice(0, -1)) {
          scene += letters(blocks.map(({ text }) => text).join("")).length;
          expect(ends.has(scene), `${part.title}, ${label}: a passage runs across a printed rule`).toBe(true);
          breaks++;
        }
      }
    }
    expect(breaks).toBe(66);
  });
});
