// Gedanken und Erinnerungen, Otto von Bismarck (scripts/works/de/gedanken-und-erinnerungen.mjs): checks the built book
// file directly (public/books/gedanken-und-erinnerungen.json), so it runs before the work is in the catalog. Rebuild
// with
//   node scripts/build-books.mjs --only=gedanken-und-erinnerungen --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "gedanken-und-erinnerungen";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const labels = book.sections.map(([, label]) => label);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Volume = { title: string; dirName: string; fixes: [string, string, number?][]; errata: [string, string, number?][] };
type Module = { default: Record<string, unknown>; VOLUMES: Volume[]; CUT_LIMIT: number };

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 4443;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Gedanken und Erinnerungen (gedanken-und-erinnerungen)", () => {
  it("is two books, the two volumes of 1898, each chapter or part of one a section, in order", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Erster Band", "Zweiter Band"]);
    expect(book.sections).toHaveLength(109);
    expect(book.sections.filter(([b]) => b === 0)).toHaveLength(47);
    expect(labels[0]).toBe("Erstes Kapitel, Bis zum Ersten Vereinigten Landtage, I.");
    expect(labels).toContain("Viertes Kapitel, Diplomat");
    expect(labels).toContain("Zwölftes Kapitel, Rückblick auf die preußische Politik");
    expect(labels).toContain("Achtzehntes Kapitel, König Ludwig II. von Baiern");
    expect(labels).toContain("Zweiunddreißigstes Kapitel, Kaiser Wilhelm I., VII.");
    expect(labels.at(-1)).toBe("Dreiunddreißigstes Kapitel, Kaiser Friedrich III.");
    for (const label of labels) expect(label).toMatch(/^\S+ Kapitel(?:, [^,]+(?:, [^,]+)*)?$/);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Gedanken und Erinnerungen",
      englishTitle: "Thoughts and Reminiscences",
      language: "de",
      author: "Otto von Bismarck",
      category: "memoirs-letters",
      yearLabel: "1898",
    });
    expect(work.description).toBe(
      "Bismarck blickt vom jungen Landjunker über die Revolution von 1848, die Gesandtenjahre in Frankfurt, Petersburg und Paris und die Kriege von 1864 bis 1871 auf seine Politik bis zum Tod Kaiser Friedrichs III. zurück, in den zwei Bänden, die nach seinem Tod 1898 erschienen.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/bismarck_erinnerungen01_1898" });
    expect(work.caution).toBeUndefined();
  });

  it("opens on the schoolboy of 1832 and closes on Kaiser Friedrich's letter, without the editor's matter", () => {
    expect(texts[0]).toBe(
      "Als normales Product unsres staatlichen Unterrichts verließ ich Ostern 1832 die Schule als Pantheist, und wenn nicht als Republikaner, doch mit der Ueberzeugung, daß die Republik die vernünftigste Staatsform sei, und mit Nachdenken über die Ursachen, welche Millionen von Menschen bestimmen könnten, Einem dauernd zu gehorchen, während ich von Erwachsenen manche bittre oder geringschätzige Kritik über die Herrscher hören konnte.",
    );
    expect(texts.at(-1)).toMatch(/Heimgang dessen einzunehmen, der unausgesetzt das Wohl der Armee auf dem Herzen trug\.\n„Ihr wohlgeneigter Friedrich\.“$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // Kohl's preface and the tables of contents are left out, and so are the notes (Kohl's "Chemnitz, 21. Oktober 1898").
    for (const left of ["Pflicht des Herausgebers", "Horst Kohl", "Inhaltsverzeichniß", "Copyright", "Bismarckbriefe (7. Aufl.)", "Vgl. Briefwechsel"]) expect(all, left).not.toContain(left);
  });

  it("sets the datelines, salutations and signatures of the letters it quotes on lines of their own", () => {
    // The dateline opens Gerlach's letter; a passage that ends after it closes the quotation the letters run on in.
    expect(passageWith("„Berlin, den 24. April 1854.")).toMatch(/aus Shakespeare bezeichnet waren\.\n„Berlin, den 24\. April 1854\.“$/);
    // The dateline the transcription runs into the paragraph (p. 34), and the signature under it.
    expect(passageWith("Schönhausen bei Jerichow")).toContain("mit der ich bin\nSchönhausen bei Jerichow, 30. März 1848\nEurer Wohlgeboren ergebenster Bismarck.“");
    // A closing formula stays with the signature the print sets under it.
    expect(passageWith("Ihrigen bin ich in alter Treue")).toContain("Mit herzlichen Empfehlungen an die Ihrigen bin ich in alter Treue\nIhr v. B.“");
    expect(passageWith("verharre ich in tiefster Ehrfurcht")).toMatch(/verharre ich in tiefster Ehrfurcht\nEurer Majestät unterthänigster Diener v\. Bismarck\.“/);
    expect(passageWith("Erkräftigung die Versicherung")).toMatch(/mit welcher ich bin\nElmau, den 27\. Sept\. 1883\.\nIhr aufrichtiger Freund Ludwig\.$/);
    expect(passageWith("Versailles, 24. December 1870.")).toMatch(/^Versailles, 24\. December 1870\.\nAllerdurchlauchtigster König, Allergnädigster Herr,\n/);
    // The list the print numbers in the letter of 7 August 1879 (p. 371), without the transcription's dots.
    expect(passageWith("1) des Schreibens des Papstes")).toMatch(/Abschriften:\n1\) des Schreibens des Papstes an Se\. Majestät den Kaiser vom 30\. Mai,\n2\) der darauf ergangnen Antwort vom 21\. Juni,\n3\) des bisher/);
    expect(all).not.toContain("∙");
    // A signature, a letter's close and a postscript's heading stay with the letter or the part they belong to.
    expect(passageWith("P. M. Obolenski.")).toMatch(/L’intéressaient tant au Kremlin\. Agréez p\. p\.\nP\. M\. Obolenski\.$/);
    expect(passageWith("Gotha, den 11. Dec. 63.")).toMatch(/mir keine Versprechungen zu machen vermöchten\.\nMit ꝛc\. ꝛc\.\nGotha, den 11\. Dec\. 63\. Friedrich\.“$/);
    expect(passageWith("N. Sch.")).toMatch(/^„N\. Sch\.\nZur Erinnerung an die abgelaufenen 25 Jahre/);
  });

  it("ends no passage on an abbreviation or an ordinal that ends no sentence", () => {
    expect(texts.filter((text) => /(?:\b(?:Kgl|sog|No)|\bdem XIV)\.$/.test(text))).toEqual([]);
    for (const read of ["Am 4. Juni richtete Se. Kgl. Hoheit an den König", "nicht der Kgl. Preußischen sondern", "die in dem sog. Ministerium Gladstone", "was seit dem XIV. Jahrhundert lüstern nach Italien sieht"]) {
      expect(all, read).toContain(read);
    }
  });

  it("applies the fixes and the readings of the scans, and keeps the print's spelling", () => {
    for (const read of ["Artikel der ‚Zeit‘", "später Niebuhr, der Cabinetsrath", "Ich stellte ihm vor", "welschen Beistand", "Krieg von einem", "Rechte der Souveränetät", "in keinem Berliner Kreise", "„jeder Zoll ein König“", "vom Standpunkte des ‚Prinzips‘ einen", "‚die Sünde wider den heiligen Geist‘, und", "ich verlange nur 1/100 der Rücksicht", "in unsrer ‚auswärtigen‘ Haltung", "das πρῶτον ψεῦδος, die Gabelung"]) {
      expect(all, read).toContain(read);
    }
    for (const left of ["Artitel", "Riebuhr", "stellle", "welfchen", "Sonveränetät", "Verliner", "Konig“", "\\frac", "plus . Vous", "énormément ."]) expect(all, left).not.toContain(left);
    for (const kept of ["Regirung", "Oestreich", "Theil", "Baiern", "‚Viel oder Wenig‘"]) expect(all, kept).toContain(kept);
    // A note's call left between a word and its stop leaves no space before the stop, and no stop doubled.
    expect(all).toContain("Velleitäten von Manteuffel jun.\n19. Mai 1852.");
    expect(all).toContain("die in F. a./M. Die Usedomiana");
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_'ſ\u0364¬‛\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060『』]|^\s|\s$| \n|\n |  | [,;:!?]|\p{L} - \p{L}/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends its passages on a sentence but for the periods cut at a comma, with the quotation marks paired", async () => {
    const { CUT_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    for (const text of cut) expect(text, text).toMatch(/,[“‘]?$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect((text.match(/‚/g) ?? []).length, text).toBe((text.match(/‘/g) ?? []).length);
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the two volumes, in order", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { dtaTei } = await load<{ dtaTei: (key: string, dirName: string) => Promise<string> }>("../../../scripts/works/de/_dta.mjs");
    // The TEI files read without the DTA helper: the chapters (from the first chapter's division), without the
    // running heads, signatures and catchwords, the notes, the misreadings the DTA corrects and the headings (the
    // labels), with the module's fixes, ſ and the small e over a vowel as the module writes them.
    let source = "";
    for (const volume of module.VOLUMES) {
      let xml = await dtaTei("kernBelletristik", volume.dirName);
      for (const [from, to] of volume.fixes) xml = xml.replaceAll(from, to);
      const start = xml.search(/<div n="1"> <head>(?:Erſtes|Neunzehntes) Kapitel\./);
      source += xml
        .slice(start, xml.lastIndexOf("</body>"))
        .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
        .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
        .replace(/<choice><sic>[\s\S]*?<\/sic>(?:<corr>([\s\S]*?)<\/corr>|<corr\/>)<\/choice>/g, (_, corr = "") => corr)
        .replace(/<head\b[^>]*>[\s\S]*?<\/head>/g, "")
        .replace(/<lb\/>|<\/?(?:p|div|l|lg|item|list)\b[^>]*>/g, " ")
        .replace(/<[^>]+>/g, "");
    }
    source = source.replace(/ſ/g, "s").replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"]).normalize("NFC");
    let expected = wordsOf(source);
    for (const [from, to, times = 1] of module.VOLUMES.flatMap((volume) => volume.errata)) {
      if (wordsOf(from) === wordsOf(to)) continue;
      expect(expected.split(wordsOf(from)).length - 1, from).toBe(times);
      expected = expected.replaceAll(wordsOf(from), wordsOf(to));
    }
    expect(wordsOf(all)).toBe(expected);
  });
});
