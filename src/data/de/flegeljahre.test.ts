// Flegeljahre, Jean Paul (scripts/works/de/flegeljahre.mjs): checks the built book file directly
// (public/books/flegeljahre.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=flegeljahre --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out), never across a break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "flegeljahre";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { kind: string; text: string } | symbol;
type Part = { title: string; dirName: string; sha256: string; fixes: [string, string, number?][] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PARTS: Part[];
  ERRATA: [string, string, number?][];
  CUT_LIMIT: number;
  flegeljahre: (xmls: string[]) => { label: string; paragraphs: Paragraph[] }[];
};

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 3502;
/** The passages as cut that end inside a sentence: Jean Paul's longest periods, cut at a comma (CUT_LIMIT). */
const CUT = 31;
/**
 * The passages whose quotation marks the corpus rules read as unpaired: where the print closes a speech it never
 * reopens, or opens one inside another and closes both with one mark.
 */
const UNPAIRED = 10;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Flegeljahre (flegeljahre)", () => {
  it("is one book, the four volumes", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Flegeljahre"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Flegeljahre",
      englishTitle: "The Awkward Age",
      language: "de",
      author: "Jean Paul",
      category: "novels",
      yearLabel: "1804–1805",
    });
    expect(work.description).toBe(
      "Walt Harnisch, ein Notar mit Dichterseele, soll das Vermögen des reichen Van der Kabel erben, wenn er neun Lebensrollen durchläuft, während sein Zwillingsbruder Vult, der Flötenspieler, heimkehrt, mit ihm einen Doppelroman schreibt und davonzieht, als beide dieselbe Wina lieben.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/paul_flegeljahre01_1804" });
    expect(work.caution).toBeUndefined();
  });

  it("has the 64 chapters and the Nachtrag, in order, labelled as the print heads them", () => {
    const labels = book.sections.map(([, label]) => label);
    expect(labels).toHaveLength(65);
    expect(book.sections.every(([b]) => b === 0)).toBe(true);
    expect(labels[0]).toBe("Nro. 1. Bleiglanz");
    expect(labels[10]).toBe("Nro. 11. Fisetholz");
    expect(labels[15]).toBe("Nro. 16. Bergguhr");
    expect(labels.slice(55, 60)).toEqual(["Nro. 56. Fliegender Heering", "Nachtrag zu N. 56. der fliegende Heering", "Nro. 57. Regenpfeifer", "No. 58. Giftkuttel", "N. 59. Notenschnecke"]);
    expect(labels.at(-1)).toBe("Nro. 64. Mondmilch vom Pilatusberg");
    // Numbered 1 to 64 in order, the Nachtrag after the 56th.
    const numbers = labels.filter((label) => !label.startsWith("Nachtrag")).map((label) => Number(/^(?:Nro|No|N)\. (\d+)\. \S/.exec(label)?.[1]));
    expect(numbers).toEqual(Array.from({ length: 64 }, (_, i) => i + 1));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens on the testament and closes on Vult's flute", () => {
    expect(texts[0].startsWith("Testament — das Weinhaus.\nSo lange Haslau eine Residenz ist, wußte man sich nicht zu erinnern, daß man darin auf etwas mit solcher Neugier gewartet hätte — die Geburt des Erbprinzen ausgenommen — als auf die Eröfnung des Van der Kabelschen Testaments.")).toBe(true);
    expect(texts.at(-1)!.endsWith("Noch aus der Gasse herauf hörte Walt entzückt die entfliehenden Töne reden, denn er merkte nicht, daß mit ihnen sein Bruder entfliehe.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("sets apart the print's arguments, headings, titles, salutations, signatures and list items", () => {
    expect(passageWith("2te Klausel.\nAllgemein")).toMatch(/^2te Klausel\.\nAllgemein wird Erbsazung/);
    expect(passageWith("weiter nichts thun als:")).toContain("weiter nichts thun als:\na) Einen Tag lang Klavierstimmer seyn — ferner\nb) Einen Monat lang");
    // The text after a letter's signature starts a line again, where a merge joins it to the letter too.
    expect(passageWith("Koburg den 6. Juny")).toMatch(/Ew\. Wohlgeb\.\nKoburg den 6\. Juny\n1803\.\nꝛc\. ꝛc\. ꝛc\.\nJ\. P\. F\. Richter\nLegaz\.(?:$|\nDie im Briefe an die Exekutoren)/);
    expect(all).not.toMatch(/\nG\. Vult versetzte/);
    expect(passageWith("v. D. H.")).toMatch(/Adio!\nv\. D\. H\.“$/);
    expect(passageWith("Die Liebe als Sphinx.")).toMatch(/^Die Liebe als Sphinx\.\nFreundlich blickt/);
    expect(passageWith("Jezt:\nWalt!\nIch habe nämlich")).toBeTruthy();
    expect(passageWith("überschrieben\nder Fremde.\nGemein und dunkel")).toBeTruthy();
    expect(passageWith("z. B.\nIhr\ntestirter")).toMatch(/z\. B\.\nIhr\ntestirter\nBayreuth, d\. 13\. August 1804\. Biograph,\nJ\. P\. F\. Richter\?$/);
    expect(passageWith("Wann, o Schicksal")).toMatch(/Die Verse heissen:\nWann, o Schicksal, wann wird endlich\nMir mein lezter Wunsch gewährt:/);
  });

  it("applies the book's errata, the readings of the scans and the gaps the print's type left", () => {
    for (const read of [
      "der Hoffiskal Knol, der selber gefragt",
      "über dasselbe hinaus brannten",
      "seine NotarienHändel seyn",
      "Und sez’ ich nicht in jede Bücherlotterie und erstehe",
      "wo Kränze um Brunnen zu machen",
      "Wenn sich freilich jezt die Bestie",
      "Da kam der Wirth und der Besen",
      "„Herr Graf, (sagte",
      "die Gy-Touwen",
      "die Mitternachts-Röthe",
      "eine schöne dissertatiuncula pro loco",
      "Ein Associé von Neupeter",
      "„Was, Monsieur?",
      "mit beständiger Hinsicht",
      "als Maus oder Maulwurf",
      "tanzt, als der Bär.",
      "Welch’ eine hohe Stellung",
      "getrieben hatte. Walt stand",
      "Und zwar beides",
      "eine arme Schöne machen",
      "was er den Strekvers nennt",
      "in ein ¼, ⅛, 1/64 Theil",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const left of ["Grai", "Clysien", "Affocié", "Monfieur", "Hinficht", "Bratschift", "differtatiuncula", "Spiners", "Wiederkunst", "\\frac", "Ende des zweiten", "Ende des dritten", "Ende des vierten", "Druckfehler des", "Das FreudenThal in Walhalla"]) {
      expect(all, left).not.toContain(left);
    }
    // The print's own slips stay.
    for (const kept of ["Hurham", "Schonaker", "Flantotraversisten", "im Ranschen", "179*"]) expect(all, kept).toContain(kept);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_'"ſ\u0364¬\u2015\u2063\u300C\u300D\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060{}\\]|^\s|\s$| \n|\n |  | [:;!?]/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
    // Fraktur's one capital for I and J is an I before a consonant, however the transcription keys it ("Izt", "Ixions").
    expect(all).not.toMatch(/(?<![\p{L}\p{M}\p{N}])J(?=[bcdfghjklmnpqrstvwxzß])/u);
    for (const kept of ["Izt verschlingt", "Ixions Rad"]) expect(all, kept).toContain(kept);
  });

  it("ends every passage on a sentence but Jean Paul's longest periods, its quotation marks paired but the print's few", async () => {
    const { CUT_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    for (const text of cut) expect(text, text).toMatch(/,[“]*$|aus ihrer$/);
    const unpaired = texts.filter((text) => quotesUnpaired(text, "de") || curlyUnpaired(text, "de"));
    expect(unpaired.length).toBeLessThanOrEqual(UNPAIRED);
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the four volumes, in order, and no passage runs across a break", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { dtaTei } = await load<{ dtaTei: (key: string, dirName: string) => Promise<string> }>("../../../scripts/works/de/_dta.mjs");
    const { frakturI } = await load<{ frakturI: (text: string) => string }>("../../../scripts/works/de/_fraktur-i.mjs");
    const { ckAtBreaks } = await load<{ ckAtBreaks: (xml: string) => string }>("../../../scripts/works/de/_line-breaks.mjs");
    const xmls = await Promise.all(module.PARTS.map((part) => dtaTei("kernBelletristik", part.dirName)));
    // The TEI files read without the DTA helper: each body, with the module's fixes to the file, without the running
    // heads, signatures and catchwords, the footnotes, the chapters' headings (labels), the volumes' end marks and the
    // misreadings the DTA corrects; fractions as the module writes them, ſ and the small e over a vowel too, and
    // Fraktur's capital I keyed as J an I before a consonant.
    let source = "";
    for (const [p, part] of module.PARTS.entries()) {
      let xml = xmls[p];
      for (const [from, to] of part.fixes) xml = xml.replaceAll(from, to);
      // A "ck" the print breaks at a line's end as "k-k" is spelt as within a line, as the module reads it.
      xml = ckAtBreaks(xml);
      source += xml
        .slice(xml.indexOf("<body>"), xml.lastIndexOf("</body>"))
        .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
        .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
        .replace(/<div n="1">\s*<head>[\s\S]*?<\/head>/g, "")
        .replace(/<p rendition="#c">(?:<hi rendition="#g">)?Ende des \S+ Ba\u0364nd(?:gens|chens)(?:<\/hi>)?\.<\/p>/g, "")
        .replace(/<choice><sic>[\s\S]*?<\/sic>(?:<corr>([\s\S]*?)<\/corr>|<corr\/>)<\/choice>/g, (_, corr = "") => corr)
        .replace(/<formula notation="TeX">\\frac\{(\d+)\}\{(\d+)\}<\/formula>/g, "$1/$2")
        // A line's end or a block's edge parts words; any other tag sits inside a word or between its marks.
        .replace(/[¬-]<lb\/>\s*/g, "")
        .replace(/<lb\/>|<\/?(?:p|div|head|l|lg|item|list|argument)\b[^>]*>/g, " ")
        .replace(/<[^>]+>/g, "");
    }
    source = frakturI(source.replace(/ſ/g, "s").replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"]).normalize("NFC"));
    let expected = wordsOf(source);
    for (const [from, to, times = 1] of module.ERRATA) {
      expect(expected.split(wordsOf(from)).length - 1, from).toBe(times);
      expected = expected.replaceAll(wordsOf(from), wordsOf(to));
    }
    expect(wordsOf(all)).toBe(expected);
    // Each break of a chapter (a printed rule, a heading inside it) falls between two passages.
    const sections = module.flegeljahre(xmls);
    expect(sections.map(({ label }) => label)).toEqual(book.sections.map(([, label]) => label));
    let breaks = 0;
    for (const [s, { paragraphs }] of sections.entries()) {
      const starts = new Set<number>();
      let at = 0;
      for (const [section, , text] of book.passages) {
        if (section !== s) continue;
        starts.add(at);
        at += wordsOf(text).length;
      }
      let offset = 0;
      for (const paragraph of paragraphs) {
        if (typeof paragraph === "symbol") {
          breaks++;
          expect(starts.has(offset), `${sections[s].label} at ${offset}`).toBe(true);
        } else offset += wordsOf(paragraph.text).length;
      }
      expect(offset).toBe(at);
    }
    expect(breaks).toBeGreaterThan(30);
  });
});
