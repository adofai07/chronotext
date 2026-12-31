// Wanderungen durch die Mark Brandenburg, Theodor Fontane (scripts/works/de/wanderungen-durch-die-mark-brandenburg.mjs):
// checks the built book file directly (public/books/wanderungen-durch-die-mark-brandenburg.json), so it runs before the
// work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=wanderungen-durch-die-mark-brandenburg --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out), never across a break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "wanderungen-durch-die-mark-brandenburg";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const labels = book.sections.map(([, label]) => label);
const labelsOf = (b: number) => book.sections.filter(([bookIndex]) => bookIndex === b).map(([, label]) => label);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Volume = { title: string; dirName: string; fixes: [string, string, number?][]; errata: [string, string, number?][]; left: string[] };
type Module = { default: Record<string, unknown>; VOLUMES: Volume[]; ABBREVIATIONS: Set<string> };

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 10732;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** Fraktur's one capital for I and J read as German writes it before a consonant ("Jcilius" → "Icilius"), as the module does. */
const frakturI = (text: string) => text.replace(/(?<![\p{L}\p{M}\p{N}])J(?=[bcdfghjklmnpqrstvwxzßBCDFGHJKLMNPQRSTVWXZ])/gu, "I");

describe("Wanderungen durch die Mark Brandenburg (wanderungen-durch-die-mark-brandenburg)", () => {
  it("is four books, the first editions of the four volumes, with their chapters in order", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual([
      "Die Grafschaft Ruppin. Der Barnim. Der Teltow",
      "Das Oderland. Barnim. Lebus",
      "Ost-Havelland. Die Landschaft um Spandau, Potsdam, Brandenburg",
      "Spreeland. Beeskow-Storkow und Barnim-Teltow",
    ]);
    expect(labels).toHaveLength(230);
    expect(labelsOf(0).slice(0, 6)).toEqual(["Vorwort", "Wustrau", "Carwe", "Neu-Ruppin, 1. Ein Gang durch die Stadt. Die Klosterkirche", "Neu-Ruppin, 2. Die Grafen von Ruppin", "Neu-Ruppin, 3. Kronprinz Friedrich in Ruppin"]);
    expect(labelsOf(0)).toContain("Neu-Ruppin, 6.");
    expect(labelsOf(0)).toContain("Zwischen Boberow-Wald und Huvenow-See oder Der Rheinsberger Hof von 1786 — 1802");
    expect(labelsOf(0).slice(-6)).toEqual(["Tegel", "Schloß Oranienburg", "Prenden. (Ein Capitel vom alten Sparr.)", "Gusow", "Küstrin", "Das Schildhorn bei Spandau"]);
    expect(labelsOf(1)[0]).toBe("Von Frankfurt bis Schwedt");
    expect(labelsOf(1)).toContain("Quilitz oder Neu-Hardenberg, Quilitz von 1763 — 1814");
    expect(labelsOf(1).at(-1)).toBe("Das Pfulen-Land, 6. Jahnsfelde");
    expect(labelsOf(2).slice(0, 3)).toEqual(["Havelland", "St. Nicolai zu Spandau", "Die Wenden in der Mark, 1. Geographisch-Historisches"]);
    expect(labelsOf(2)).toEqual(expect.arrayContaining(["Die Wenden in der Mark, 4 Rhetra. Arkona. „Was ward aus den Wenden?“", "Die Lehninsche Weissagung", "Das Belvedère im Schloßgarten zu Charlottenburg", "Caput, Kurfürstin Dorothea von 1671 bis 1689"]));
    expect(labelsOf(2).at(-1)).toBe("Gütergotz, 3.");
    expect(labelsOf(3).slice(0, 3)).toEqual(["Vorwort", "In den Spreewald", "In den Spreewald, 1. Lübbenau"]);
    expect(labelsOf(3).at(-1)).toBe("Schlußwort");
    // The chapters the fourth volume prints again, revised, are read there and nowhere else.
    for (const [b, left] of [[0, "Schloß Coepenick"], [0, "Buch"], [0, "Saalow. (Ein Capitel vom alten Schadow.)"], [1, "Königs-Wusterhausen"], [1, "Kienbaum"], [2, "Trebbin"], [2, "Friedrichsfelde, 1."]] as const) {
      expect(labelsOf(b), left).not.toContain(left);
    }
    for (const later of ["Schloß Cöpenick", "Buch", "Saalow. Ein Kapitel vom alten Schadow", "Eine Pfingstfahrt in den Teltow, 1. Königs-Wusterhausen", "Kienbaum", "Trebbin", "Friedrichsfelde, 1."]) expect(labelsOf(3), later).toContain(later);
    for (const label of labels) expect(label, label).not.toMatch(/^\s|\s$|  |[[\]]|Anmerkungen|(?<!\d|\b[IVX]|[“)])\.$/);
    expect(book.sections.map(([b]) => b)).toEqual([...Array(25).fill(0), ...Array(46).fill(1), ...Array(66).fill(2), ...Array(93).fill(3)]);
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
      title: "Wanderungen durch die Mark Brandenburg",
      englishTitle: "Walks through the March of Brandenburg",
      language: "de",
      author: "Theodor Fontane",
      category: "memoirs-letters",
      yearLabel: "1862–1882",
    });
    expect(work.description).toBe(
      "Fontane wandert, fährt und rudert durch die Grafschaft Ruppin, das Oderland, das Havelland und das Spreeland und erzählt bei Schlössern, Dorfkirchen, Gutshäusern und Seen von den Geschlechtern, Soldaten, Pfarrern und Sonderlingen, die in der Mark gelebt haben.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/fontane_brandenburg01_1862" });
    expect(work.caution).toBeUndefined();
  });

  it("opens on the preface's motto and closes on the Schlußwort's dateline and initials, without the volumes' matter", () => {
    expect(texts[0]).toBe(
      "„Erst die Fremde lehrt uns, was wir an der Heimath besitzen.“ Das hab’ ich an mir selber erfahren und die ersten Anregungen zu diesen „Wanderungen durch die Mark“ sind mir auf Streifereien in der Fremde gekommen. Die Anregungen wurden Wunsch, der Wunsch wurde Entschluß.",
    );
    expect(texts.at(-1)).toMatch(/den mir das Einsammeln seiner Zeit gewährte“\.\nBerlin, 14\. November 1881\.\nTh\. F\.$/);
    expect(passageWith("Berlin, 15. November 1881.")).toMatch(/zuwenden zu wollen\.\nBerlin, 15\. November 1881\.\nTh\. F\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // Title pages, imprints, tables of contents, the notes at the volumes' ends and the footnotes are left out.
    // (Fontane's text points to the notes, "siehe die Anmerkungen", and keeps saying so.)
    for (const left of ["Verlag von Wilhelm Hertz", "Kisling’sche Buchdruckerei", "Buchdruckerei des Waisenhauses", "Eupel in Sondershausen", "Benutzt: Lebensbeschreibung Hans Joachims", "Der alte Hans von Zieten, der Husaren-General, war zweimal verheirathet", "Dieser Pastor Lindenberg starb 1774", "Lindenberg,*)", "Lindow ist nicht das Städtchen gleiches Namens"]) {
      expect(all, left).not.toContain(left);
    }
    // So are the earlier versions of the chapters the fourth volume prints again.
    for (const left of ["die ihre Existenz immer neu beweisen müssen, gehört auch Schloß Coepenick", "Gleich der Eintritt in’s Dorf ist malerisch und anziehend", "Leute im Dorfe haben mir den Baum beschrieben", "trotz 14 Züge die kommen und 14 Züge die gehen"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets its mottoes on their lines, each author's name under the last, and joins the lines the print sets over two", () => {
    expect(passageWith("Das war ein rasches Reiten")).toMatch(/^Das war ein rasches Reiten vom Rhein bis an den Rhin,\nDas war ein heißes Streiten am Tag von Fehrbellin\.\nJulius Minding\.\nSchon im Havelland/);
    expect(passageWith("Noch ragt der Bau")).toBe("Noch ragt der Bau, doch auf den breiten Treppen\nKein Leben mehr, kein Rauschen seidner Schleppen,\nDie alten Mauern stehen öd und leer,\n’s sind noch die alten und — sie sind’s nicht mehr.");
    expect(passageWith("Mein Herr ist König im Land")).toMatch(/Mein Herr ist König im Land,\nIch herrsch’ im Garten der Rosen\.\nUhland\./);
    // An inscription keeps the print's lines; the verse letter's lines set over two in the narrow columns are one.
    expect(passageWith("Jetté par sa naissance")).toMatch(/\nJetté par sa naissance dans ce tourbillon de vaine fumée\nque le vulgaire appelle\ngloire et grandeur,\nmais dont le sage connoit le néant etc\.\nDen weiteren Wortlaut/);
    expect(passageWith("Vainement l’envieux")).toContain("Sous les yeux d’Émilie, élève de Newton\nVous effacez de Thou, vous surpassez Maron.");
    expect(passageWith("Unter den Augen Emiliens")).toContain("Unter den Augen Emiliens, der Schülerin Newtons,\nUebertriffst Du de Thou, übertriffst Du Maron.");
    expect(passageWith("Kuno v. Thümens ehlich Gemahl")).toContain("Die tugendsame Frau Anna gut\nv. Schlabrendorff das edle Blut,");
    expect(passageWith("Vom Felde treibt der Kuhhirt")).toContain("Vom Felde treibt der Kuhhirt durch die Gassen, –\nDu schönster Ort im ganzen Havelland,");
    // A letter's close stays with the signature under it; the datelines the print sets apart are lines of their own.
    expect(passageWith("Seid gegrüßt von Eurem Sohn")).toMatch(/^„Seid gegrüßt von Eurem Sohn\nAlexander Anderssen\.“\n/);
    expect(passageWith("Cölln a. d. Spree, den 17. Juni 1690.")).toMatch(/finden zu lassen\.“\nCölln a\. d\. Spree, den 17\. Juni 1690\.$/);
  });

  it("sets the print's quotation marks as German sets them, its roman guillemets kept, every passage's paired", () => {
    expect(passageWith("Pardonnez, mon cher Katte")).toContain("„Pardonnez, mon cher Katte! Wollte Gott, ich könnte an Ihrer Stelle sein!“");
    expect(passageWith("Sie hätten Alle verdient")).toMatch(/^„Im Auftrage des Königs mußte er sagen: ‚Sie hätten Alle verdient, .* den Bruder nicht vergesse\.‘“ „Der König stand/);
    expect(passageWith("Mecklenburg-Schwerin (Friedrich Wilhelm).“")).toMatch(/\(Friedrich Wilhelm\)\.“$/);
    expect(passageWith("und darunter: „August Gullielm")).toBeTruthy();
    expect(passageWith("1796; „Gedichte,“ erster Band")).toContain("1797; „Gedichte,“ zweiter Band");
    expect(passageWith("gest. den 26. April 1838.“")).toMatch(/„F\. W\. A\. Schmidt, .* gest\. den 26\. April 1838\.“ Rückseite:/);
    expect(passageWith("Rückseite: „Ich will euch wiedersehen")).toMatch(/ Rückseite: „Ich will euch wiedersehen .* von euch nehmen\.“/);
    expect(passageWith("Condé aux lignes de Fribourg;")).toContain("»Condé aux lignes de Fribourg;« das andere: »Henri à la bataille de Prague.«");
    expect(all).not.toMatch(/[”‟‛]|“\p{L}|,\p{L}/u);
    for (const text of texts) {
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect(quotesUnpaired(text, "de"), text).toBe(false);
    }
  });

  it("makes the errata and the fixes read on the page images, and keeps the print's spelling", () => {
    for (const read of [
      "nur 300 Thlr.; was",
      "auf 195 Thlr. 22 gr 8 ₰ zu zahlende",
      "mit 195 Thlr. war hier nicht",
      "lautete: 6000 Thlr. Als bei Hofe",
      "eines griechischen Ω. Auf der geschlungenen",
      "aber die Kreuze ragten hell darüber hinaus",
      "und überall da, wo ein Vorgarten war",
      "diesen ärmlichen Bau für ein Gotteshaus zu halten",
      "einer neuen Nische",
      "der Kirchengüter drohte",
      "gegen dieselbe. Dieser Park",
      "Groeben, trotzdem es nur ein kleines Dorf ist",
      "das das Schildhorn vor ihm entrollte",
      "die Mühen und Sorgen des Amtes",
      "in den beiden Schlußbänden",
      "mein alter Reisegefährte und ich",
      "Alt-Buckow hatte schwerlich Glocken",
      "wenn auch diabolische Prophezeihung",
      "den Abhang, den wir hinauf mußten",
      // An erratum is a whole word: the print's "hinanführen" is not the slip "hinanf".
      "Treppenstiegen hinanführen",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const left of [" zn ", " nenen ", "halteu", "zngleich", "Muhen", "Schlußbäuden", "totzdem", "entrellte", "Reisegefährter", "Kirche ngüter", "dieel be", "Gocken", "Meissagung", "Beloedère", "Kurfürst in Dorothea", "diabo lische", " ‒", "üball", "Kreuze agte"]) {
      expect(all, left).not.toContain(left);
    }
    // The print's own forms stay.
    for (const kept of ["Heimath", "charakterischen als poëtischen", "geradlienig", "sympatisch", "J’ai vu parâitre", "ritterlich ubwunden", "Schloß Cöpenick", "See’s"]) expect(all, kept).toContain(kept);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      // The print's rows of dots for the words a quotation leaves out (". . . . . .") aside.
      expect(text.replace(/(?:\. ){2,}\./g, "…"), text).not.toMatch(/[_'ſ\u0364¬\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060『』‒]|^\s|\s$| \n|\n |  | [,;:!?]| \.(?!\.)/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends no passage on an abbreviation that ends no sentence, and reads them inside", async () => {
    const { ABBREVIATIONS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const ending = (text: string) => /(?<!\p{L})(\p{L}+)\.$/u.exec(text)?.[1]?.toLowerCase() ?? "";
    // "Th. F.", the initials under the prefaces, ends a section.
    expect(texts.filter((text) => ABBREVIATIONS.has(ending(text)) && !/\nTh\. F\.$/.test(text))).toEqual([]);
    expect(texts.filter((text) => /\b(?:geb|gest|Geh|Königl|resp|vergl|Dr|St|Sr)\.$/.test(text))).toEqual([]);
    for (const read of ["dem Geh. Kriegsrath Scheffner", "Th. Storm.", "Ao. Dni. 1565 Die 26 Julii", "A Ludovica princip. Auriac. matre"]) expect(all, read).toContain(read);
  });

  it("ends every passage on a sentence, but the eight cut at a comma inside a period", () => {
    const open = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(open).toHaveLength(8);
    for (const text of open) expect(text, text).toMatch(/,“?$/);
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the four volumes, in order, but the chapters left out", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { dtaTei } = await load<{ dtaTei: (key: string, dirName: string) => Promise<string> }>("../../../scripts/works/de/_dta.mjs");
    /** The element `name` whose start tag is at `from`, whole, with any of the same name inside it. */
    const elementAt = (xml: string, from: number, name: string) => {
      const tags = new RegExp(`<${name}\\b[^>]*?(/?)>|</${name}>`, "g");
      tags.lastIndex = from;
      let depth = 0;
      for (let m = tags.exec(xml); m; m = tags.exec(xml)) {
        if (m[0].startsWith("</")) depth--;
        else if (!m[1]) depth++;
        if (depth === 0) return xml.slice(from, m.index + m[0].length);
      }
      throw new Error(`no end to <${name}> at ${from}`);
    };
    const headingOf = (div: string) =>
      (/<head\b[^>]*>([\s\S]*?)<\/head>/.exec(div)?.[1] ?? "").replace(/<[^>]+>/g, "").replace(/ſ/g, "s").replace(/\s+/g, " ").trim().replace(/\.$/, "");
    // The TEI files read without the DTA helper: the prefaces, the poem the third volume opens with and the bodies,
    // without the running heads, the notes (a note may hold another), the volumes' notes at their ends, the chapters
    // left out, the misreadings the DTA corrects and the headings (the labels), with the module's fixes, ſ and the
    // small e over a vowel as the module writes them.
    let expected = "";
    for (const volume of module.VOLUMES) {
      let xml = await dtaTei("kernBelletristik", volume.dirName);
      for (const [from, to] of volume.fixes) xml = xml.replaceAll(from, to);
      for (let before = ""; before !== xml; ) {
        before = xml;
        xml = xml.replace(/<note\b[^>]*>(?:(?!<\/?note\b)[\s\S])*<\/note>/g, "");
      }
      let body = xml.slice(xml.indexOf("<body>"), xml.indexOf("</body>"));
      const notes = body.search(/<div\b[^>]*>\s*<head>\s*<hi rendition="#b">Anmerkungen\.<\/hi>\s*<\/head>/);
      if (notes > 0) body = body.slice(0, notes);
      for (const chapter of volume.left) {
        const at = [...body.matchAll(/<div\b[^>]*>/g)].find((m) => headingOf(body.slice(m.index, m.index + 400)) === chapter.replace(/\.$/, ""));
        expect(at, chapter).toBeDefined();
        body = body.replace(elementAt(body, at!.index, "div"), "");
      }
      const front = xml
        .slice(xml.indexOf("<front>"), xml.indexOf("</front>"))
        .replace(/<titlePage\b[\s\S]*?<\/titlePage>/g, "")
        .replace(/<div type="(?:contents|imprint)">[\s\S]*?<\/div>/g, "");
      let plain = [front, body]
        .join(" ")
        .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
        .replace(/<choice><sic>[\s\S]*?<\/sic>(?:<corr>([\s\S]*?)<\/corr>|<corr\/>)<\/choice>/g, (_, corr = "") => corr)
        .replace(/<head\b[^>]*>[\s\S]*?<\/head>/g, "")
        .replace(/<lb\/>|<\/?(?:p|div|l|lg|item|list|quote|bibl|cit|closer|opener|trailer)\b[^>]*>/g, " ")
        .replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&");
      // A word broken at a line's end joined, the blanks collapsed, so that the errata are found as they are read.
      plain = plain
        .replace(/ſ/g, "s")
        .replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"])
        .normalize("NFC")
        .replace(/(\p{L})[¬-]\s+(?=\p{Ll})/gu, "$1")
        .replace(/(\p{L})-\s+(?=\p{Lu})/gu, "$1-")
        .replace(/\s+/g, " ");
      for (const [from, to, times = 1] of volume.errata) {
        expect(plain.split(from).length - 1, from).toBe(times);
        plain = plain.replaceAll(from, to);
      }
      expected += wordsOf(frakturI(plain));
    }
    expect(wordsOf(all)).toBe(expected);
  });
});
