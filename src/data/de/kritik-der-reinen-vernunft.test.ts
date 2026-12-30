// Kritik der reinen Vernunft, Immanuel Kant (scripts/works/de/kritik-der-reinen-vernunft.mjs): checks the built book file
// directly (public/books/kritik-der-reinen-vernunft.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=kritik-der-reinen-vernunft --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a division, with a space between them (or
// the line break a cut took out), never across a break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "kritik-der-reinen-vernunft";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const labels = book.sections.map(([, label]) => label);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; DTA_DIR: string; TEI_FIXES: [string, string][]; CUT_LIMIT: number };

/** The DTA's ZIP the module reads, as the build caches it (the check against the source is skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_wissenschaft_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 3851;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
const FIRST = "Die Antinomie der reinen Vernunft. Erster Widerstreit der transscendentalen Ideen";

describe("Kritik der reinen Vernunft (kritik-der-reinen-vernunft)", () => {
  it("is one book, the first edition of 1781", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Critik der reinen Vernunft"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Kritik der reinen Vernunft",
      englishTitle: "Critique of Pure Reason",
      language: "de",
      author: "Immanuel Kant",
      category: "history-documents",
      yearLabel: "1781",
    });
    expect(work.description).toBe(
      "Kant fragt, wie synthetische Urteile a priori möglich sind, findet in Raum und Zeit die Formen der Anschauung und in den Kategorien die des Verstandes, und zeigt, wie sich die Vernunft in Paralogismen, Antinomien und Gottesbeweisen verstrickt, wo sie die Grenzen möglicher Erfahrung überschreitet.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/kant_rvernunft_1781" });
    expect(work.caution).toBeUndefined();
  });

  it("labels every division by its heading, in the print's order", () => {
    expect(labels.slice(0, 5)).toEqual(["Zueignung", "Vorrede", "Einleitung, I. Idee der Transscendental-Philosophie", "Von dem Unterschiede analytischer und synthetischer Urtheile", "Einleitung, II. Eintheilung der Transscendental-Philosophie"]);
    for (const label of [
      "Der Transscendentalen Aesthetik Erster Abschnitt. Von dem Raume",
      "Der Transscendentalen Aesthetik Zweiter Abschnitt. Von der Zeit, I",
      "B. Zweyte Analogie. Grundsatz der Erzeugung, Beweis",
      "II. Transscendentale Methodenlehre",
      `${FIRST}, Thesis`,
      `${FIRST}, Thesis, Beweis`,
      "Anmerkung zur ersten Antinomie. I. zur Thesis",
      `${FIRST}, Antithesis`,
      `${FIRST}, Antithesis, Beweis`,
      `${FIRST}, II. Anmerkung zur Antithesis`,
      "Der Antinomie der reinen Vernunft vierter Widerstreit der transscendentalen Ideen, Thesis",
    ]) {
      expect(labels, label).toContain(label);
    }
    expect(labels.at(-1)).toBe("Der Transscendentalen Methodenlehre Viertes Hauptstück. Die Geschichte der reinen Vernunft");
    expect(new Set(labels).size).toBe(labels.length);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(new Set(order).size).toBe(labels.length);
  });

  it("opens on the dedication and closes on the history of pure reason, without the title page and contents", () => {
    expect(texts[0]).toMatch(/^Sr\. Excellenz, dem Königl\. Staatsminister Freiherrn von Zedlitz\.\nGnädiger Herr\.\nDen Wachsthum der Wissenschaften/);
    expect(passageWith("unterthäniggehorsamster")).toMatch(/mit der tiefsten Verehrung\nEw\. Excellenz\nKönigsberg den 29sten Merz 1781\.\nunterthäniggehorsamster Diener Immanuel Kant\.$/);
    expect(texts.at(-1)).toMatch(/^Wenn der Leser diesen in meiner Gesellschaft durchzuwandern Gefälligkeit und Gedult gehabt hat.*zur völligen Befriedigung zu bringen\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Hartknoch", "Einleitung. Seite 1", "Elementarl. II. Th."]) expect(all, left).not.toContain(left);
  });

  it("reads each antinomy's thesis, then its antithesis, its paragraphs carried over the pages joined again", () => {
    const thesis = texts.indexOf("Die Welt hat einen Anfang in der Zeit und ist dem Raum nach auch in Gränzen eingeschlossen.");
    const antithesis = texts.indexOf("Die Welt hat keinen Anfang und keine Gränzen im Raume, sondern ist, sowol in Ansehung der Zeit als des Raums, unendlich.");
    expect(thesis).toBeGreaterThan(0);
    expect(antithesis).toBeGreaterThan(thesis);
    // The thesis's proof and remark run on over the left pages, before the antithesis.
    expect(texts.findIndex((text) => text.includes("Demnach kan ein unendliches Aggregat wirklicher Dinge"))).toBeLessThan(antithesis);
    expect(texts.findIndex((text) => text.includes("Denn der Begriff der Totalität selbst ist in diesem Falle"))).toBeLessThan(antithesis);
    expect(passageWith("nur sein Verhältniß zu einer beliebig anzunehmenden Einheit")).toContain("es wird dadurch nur sein Verhältniß");
  });

  it("sets the tables line by line, and fills the word the copy has lost", () => {
    expect(passageWith("1. Quantität der Urtheile")).toMatch(/Tafel vorgestellt werden\.\n1\. Quantität der Urtheile\nAllgemeine\nBesondere\nEinzelne\n2\. Qualität\n/);
    expect(passageWith("Tafel der Categorien.")).toMatch(/^Tafel der Categorien\.\n1\. Der Quantität\nEinheit\nVielheit\nAllheit\n/);
    expect(passageWith("1. Was kan ich wissen?")).toContain("in folgenden drey Fragen:\n1. Was kan ich wissen?\n2. Was soll ich thun?\n3. Was darf ich hoffen?");
    expect(all).toContain("vorhergeht, so läßt sich verstehen, wie die Form aller Erscheinungen vor allen wirklichen Wahrnehmungen");
  });

  it("keeps the print's spelling, with no blank before a stop where a footnote's call stood", () => {
    for (const kept of ["Erkentniß", "iederzeit", "Transscendental", "seyn", "Princip", "a priori", "Dialectik", "ꝛc."]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/ſ|\u0364|¬/);
    for (const read of ["ein gewisses Geheimniß verborgen, dessen Aufschluß", "zu möglichen Gegenständen im Raume.", "vor dem Regressus liegen: so geht dieser"]) expect(all, read).toContain(read);
    // The print's spaced dots for the number five stay (". . . . .").
    expect(all.replace(/(?: \.){5}/g, "")).not.toMatch(/ [.,;:!?)]/);
  });

  it("ends no passage on an abbreviation that ends no sentence", () => {
    expect(texts.filter((text) => /\b(?:transsc|no)\.$|das zehnte ꝛc\.$/.test(text))).toEqual([]);
    for (const read of ["(im transsc. Verstande) an", "eines Gedanken überhaupt (no. 1) gar nicht obiectiv", "die transsc. Deduction derselben", "Gehöret das fünfte, das zehnte ꝛc. Jahrhundert auch zu den ersten?"]) expect(all, read).toContain(read);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*'"\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u00A0\u2060『』‹›]|^\s|\s$|  | \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends nearly every passage on a sentence, within the module's limit, with its quotation marks paired", async () => {
    const { CUT_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the book: in order outside the antinomies, and every one of theirs", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { dtaTei } = await load<{ dtaTei: (key: string, dirName: string) => Promise<string> }>("../../../scripts/works/de/_dta.mjs");
    let xml = await dtaTei("kernWissenschaft", module.DTA_DIR);
    for (const [from, to] of module.TEI_FIXES) xml = xml.replace(from, to);
    // The TEI file read without the DTA helper: front and body, without the title page, the contents, the running heads,
    // signatures and catchwords, the notes and the headings (the labels); the DTA's corrections taken, the entity of "&",
    // long s and the small e over a vowel as the module writes them.
    const text = (part: string) =>
      part
        .replace(/<titlePage\b[\s\S]*?<\/titlePage>/g, "")
        .replace(/<div type="contents">[\s\S]*?<\/div>/g, "")
        .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
        .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
        .replace(/<head\b[^>]*>[\s\S]*?<\/head>/g, "")
        .replace(/<choice><sic>[\s\S]*?<\/sic><corr>([\s\S]*?)<\/corr><\/choice>/g, "$1")
        .replace(/<[^>]+>/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/ſ/g, "s")
        .replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"])
        .normalize("NFC");
    const front = xml.slice(xml.indexOf("<front>"), xml.indexOf("</front>"));
    const body = xml.slice(xml.indexOf("<body>"), xml.indexOf("</body>"));
    const start = body.indexOf('<div n="8" xml:id="f0456"');
    const end = body.indexOf("<div n=\"8\">", body.indexOf('xml:id="f0491"'));
    const [before, region, after] = [letters(text(front) + text(body.slice(0, start))), letters(text(body.slice(start, end))), letters(text(body.slice(end)))];
    const book = letters(all);
    expect(book.startsWith(before)).toBe(true);
    expect(book.endsWith(after)).toBe(true);
    // The antinomies, read in the module's order (left columns, then right ones): every letter, none twice.
    const histogram = (t: string) => [...t].sort().join("");
    const inBook = letters(all.slice(all.indexOf("Die Welt hat einen Anfang in der Zeit"), all.indexOf("Da haben wir nun das ganze dialectische Spiel")));
    expect(before.length + inBook.length + after.length).toBe(book.length);
    expect(histogram(inBook)).toBe(histogram(region));
  });
});
