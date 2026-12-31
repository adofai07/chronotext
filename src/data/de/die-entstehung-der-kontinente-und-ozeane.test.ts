// Die Entstehung der Kontinente und Ozeane, Alfred Wegener (scripts/works/de/die-entstehung-der-kontinente-und-ozeane.mjs):
// checks the built book file directly (public/books/die-entstehung-der-kontinente-und-ozeane.json), so it runs before
// the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=die-entstehung-der-kontinente-und-ozeane --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out), never across a break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "die-entstehung-der-kontinente-und-ozeane";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  MATH: [string, string][];
  TABLES: { dropped: string[]; figures: string[]; kept: [string, string[] | null][] };
  ERRATA: [string, string][];
  pagesWikitext: () => Promise<string>;
};
type Wsdump = { cleanDeWikitext: (text: string, opts?: Record<string, unknown>) => string };

/** The dump's index the source is read through, as the build caches it (the check against the source is skipped without it). */
const INDEX = new URL("../../../.cache/wsdump/dewikisource-20261201-pages-articles-multistream-index.txt.bz2", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1657;
const LABELS = [
  "Vorwort",
  "Erstes Kapitel, Geschichtliche Vorbemerkungen",
  "Zweites Kapitel, Das Wesen der Verschiebungstheorie und ihr Verhältnis zu den bisher herrschenden Vorstellungen über die Änderungen der Erdoberfläche in geologischen Zeiten",
  "Drittes Kapitel, Geodätische Argumente",
  "Viertes Kapitel, Geophysikalische Argumente",
  "Fünftes Kapitel, Geologische Argumente",
  "Sechstes Kapitel, Paläontologische und biologische Argumente",
  "Siebentes Kapitel, Paläoklimatische Argumente",
  "Achtes Kapitel, Grundsätzliches über Kontinentverschiebungen und Polwanderungen",
  "Neuntes Kapitel, Die verschiebenden Kräfte",
  "Zehntes Kapitel, Ergänzende Bemerkungen über die Sialsphäre",
  "Elftes Kapitel, Ergänzende Bemerkungen über die Tiefseeböden",
  "Anhang",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** The typography the book sets as printed, written out as the wiki writes it: fractions and superscripts. */
const PLAIN: Record<string, string> = { "½": "12", "⅓": "13", "¼": "14", "¾": "34", "⅛": "18", "⅒": "110", ʰ: "h", ᵐ: "m", ˢ: "s", "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "", "−": "" };
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[½⅓¼¾⅛⅒ʰᵐˢ⁰¹²³⁴⁵⁶⁷⁸⁹⁻−]/g, (ch) => PLAIN[ch]).replace(/[^\p{L}\p{N}]/gu, "");

describe("Die Entstehung der Kontinente und Ozeane (die-entstehung-der-kontinente-und-ozeane)", () => {
  it("is one book, the fourth edition of 1929", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Die Entstehung der Kontinente und Ozeane"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Die Entstehung der Kontinente und Ozeane",
      englishTitle: "The Origin of Continents and Oceans",
      language: "de",
      author: "Alfred Wegener",
      category: "history-documents",
      yearLabel: "1915",
    });
    expect(work.description).toBe(
      "Wegener begründet aus Geodäsie, Geophysik, Geologie, Paläontologie und Paläoklima, dass die Kontinente als leichtere Schollen im schwereren Sima schwimmen und sich seit dem Zerfall einer einstigen Landmasse verschoben haben, und fragt nach den verschiebenden Kräften.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the preface, the eleven chapters and the appendix in order, labelled as the print heads them", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(new Set(order).size).toBe(LABELS.length);
  });

  it("opens on the preface and closes on the appendix's confirmation, signed and dated where the print signs the preface", () => {
    expect(texts[0]).toBe(
      "Die Erkenntnis, daß zur Entschleierung der früheren Zustände unserer Erde alle Geo-Wissenschaften Indizien beizusteuern haben, und daß die Wahrheit nur durch Zusammenfassung aller dieser Anzeichen ermittelt werden kann, scheint noch immer nicht in dem wünschenswerten Grade Allgemeingut der Forscher geworden zu sein.",
    );
    expect(texts.at(-1)!.endsWith("Sinn wie Betrag dieser Änderung stehen in bester Übereinstimmung mit den im 3. Kapitel erläuterten Folgerungen aus der Verschiebungstheorie.")).toBe(true);
    expect(passageWith("Graz, im November 1928.")).toMatch(/auf die der Leser hingewiesen sei\.\nGraz, im November 1928\.\nAlfred Wegener\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the figures, the tables of data, the footnotes and the citations of the Literatur list", () => {
    for (const left of ["Abb. 1.", "Wanderung des Südpols seit der Kreide", "Kaliforn. Beben", "Sabineinsel—Bäreninsel", "Reptilien %", "[78]", "[201]", "[12, Bd. 1, S. 778]", "[in 228]", "Allerdings gibt es heute auch noch einige Gegner der Landbrücken", "World Longitude Operation", "Wissenschaft. Band 66"]) {
      expect(all, left).not.toContain(left);
    }
    // The two citations the wiki keys as brackets round a link go with the space before them, and so does the space
    // the wiki keys before a footnote's call; the print's own brackets stay ("[200 km; Dichtedifferenz …]").
    expect(all).toContain("„Der Zusammenbruch des Erdballs ist es, dem wir beiwohnen“. ");
    expect(all).toContain("Wenn beispielsweise Molengraaff hervorhebt,");
    expect(all).toContain("erscheint mir aber doch wenig wahrscheinlich. Dazu");
    expect(all).not.toMatch(/ [.,;:!?)]/);
    expect(all.match(/\[/g)).toHaveLength(2);
    // A table of data leaves its introducing sentence at the end of a passage, before a break.
    expect(texts.some((text) => text.endsWith("Wir dürfen daher etwa die folgenden Zahlen zugrunde legen:"))).toBe(true);
    expect(texts.some((text) => text.endsWith("Er fand für die Länge von Kornok im Jahre 1922 den Wert:"))).toBe(true);
  });

  it("sets the formulas, the kept tables and the print's typography as printed, on their lines", () => {
    expect(passageWith("Kᵩ = − 3/2")).toContain("den Ausdruck\nKᵩ = − 3/2 m d ω² sin 2φ,\nwo m die Masse der Kontinentalscholle");
    expect(passageWith("ϱ = 2,9")).toContain(
      "Indem er nun von folgenden Zahlenwerten ausgeht:\nϱ = 2,9\ns = 50 km\nd = 2,5 km\nM = 1600 km\nω = 2π/86164\nv = 33 m pro Jahr,\nfindet er den Zähigkeitskoeffizienten des Simas zu\nμ = 2,9 × 10¹⁶ g cm⁻¹ sec⁻¹,\nalso dreimal so groß wie den von Stahl bei Zimmertemperatur. Nimmt man,",
    );
    expect(passageWith("Koch — Sabine")).toMatch(/Vergleiche vor:\nKoch — Börgen und Copeland,\nKoch — Sabine,\nJensen — Falbe und Bluhme,\nJensen — Ryder,\nwelche sämtlich im Sinne der Verschiebungstheorie ausfielen\.$/);
    expect(passageWith("ergab sich 1927 zu")).toContain("ergab sich 1927 zu\n5ʰ 17ᵐ 36,665ˢ ± 0,0019ˢ,\ndagegen 1913/14\n5ʰ 17ᵐ 36,653ˢ ± 0,0031ˢ,\n5ʰ 17ᵐ 36,651ˢ ± 0,003ˢ.");
    for (const kept of ["fast 2½ km", "von 5¾ km pro Sekunde", "etwa 18½° Süd", "Verkürzung auf ¼ bis ⅛", "Bei Paris in 28 Jahren um 1,3″", "auf 80° 10′, in Grönland auf 81° 30′ liegt", "bis A′ reicht", "so wird μ 33mal so groß", "etwa gleich 10¹⁸"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("applies the readings of the scans, and sets the print's dashes and single quotation marks", () => {
    for (const read of ["„Horizontalverschiebungen der Kontinente“ in", "Beispiele unserer Abb. 1 betreffen", "der berechnete Wert von 1 m pro Jahr", "Äquator in Zone 1 (Amerika)", "den 1913/14 erhaltenen Messungen verglichen.", "einen großen ‚Urkontinent‘ gab", "die ‚Antarktanden‘.“", "vorsichtig mit ‚Tilliten‘ sein", "von ‚glazialem‘ Charakter"]) {
      expect(all, read).toContain(read);
    }
    expect(all).not.toMatch(/Abb\. l\b| l m |Zone l\b|"/);
    // A quotation inside another opens with ‚ and closes with ‘, never with a comma or an apostrophe.
    expect(all).not.toMatch(/(?<=[\s„(]),(?=\p{L})|‚[^‘’]*’/u);
    // The print's long dash, which the wiki keys as a hyphen after a blank twelve times.
    expect(all).not.toMatch(/–|(?<=\s)-(?=[\s,.;:])/);
    expect(passageWith("seien sie trocken")).toContain("Kontinentalblöcke — seien sie trocken oder seien sie überflutet — ihre relative Lage");
    expect(passageWith("sind ja unbekannt")).toContain("verhält — die Erscheinungen bei so hohen Drucken sind ja unbekannt —, so neigen");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*'"ſ\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u00A0\u2060『』‹›{}<>|\\]|^\s|\s$|  | \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(all).not.toMatch(/\[\[|\]\]|\{\{|\}\}|<math|\\frac|\\varphi/);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends nearly every passage on a sentence, with its quotation marks paired", () => {
    // Two sentences longer than a card, cut at a comma and a semicolon.
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).length).toBeLessThanOrEqual(3);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(INDEX))("keeps every word of the book, in order", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { cleanDeWikitext } = await load<Wsdump>("../../../scripts/lib/sources/wsdump.mjs");
    // The pages read without the module's reader: footnotes, figures (by their template's braces), the citations and
    // the tables of data out; the kept tables and the formulas as the module's tables give them; the rest rendered by
    // the dump helper's cleaner.
    let text = (await module.pagesWikitext()).replace(/<ref\b[^>]*>[\s\S]*?<\/ref\s*>/g, "");
    text = text.replace(/\{\|[\s\S]*?\n\|\}/g, (table) => {
      const kept = module.TABLES.kept.find(([words]) => table.includes(words));
      if (!kept) return "\n\n";
      return `\n\n${(kept[1] ?? [/<math>([\s\S]*?)<\/math>/.exec(table)![0]]).join("\n\n")}\n\n`;
    });
    for (let at = text.indexOf("{{BRU|"); at >= 0; at = text.indexOf("{{BRU|", at)) {
      let depth = 0;
      let end = at;
      for (; end < text.length; end++) {
        if (text.startsWith("{{", end)) (depth++, end++);
        else if (text.startsWith("}}", end) && (depth--, end++, depth === 0)) break;
      }
      text = text.slice(0, at) + text.slice(end + 1);
    }
    text = text
      .replace(/\{\{Center\|(<math>[\s\S]*?<\/math>)\}\}/g, "\n\n$1\n\n")
      .replace(/<math>([\s\S]*?)<\/math>/g, (_, tex: string) => module.MATH.find(([from]) => from === tex)![1].replace(/<br \/>/g, "\n\n"))
      .replace(/\{\{WegenerLit\|[^{}]*\}\}/g, "")
      .replace(/&#x005B;(?:in )?\[\[Die Entstehung der Kontinente und Ozeane\/Literatur#Lit\d+\|\d+\]\][^&[\]]*&#x005D;/g, "")
      .replace(/\{\{Bruch\|(\d+)\|(\d+)\}\}/g, "$1$2")
      .replace(/\{\{PRZU\}\}/g, "\n\n");
    let expected = letters(cleanDeWikitext(text).replace(/\u001E\w*\u001E/g, ""));
    // The headings, which are the labels, each after the one before it.
    let at = 0;
    for (const heading of ["Vorwort", ...LABELS.slice(1, -1).flatMap((label) => label.split(", ")), "Anhang"]) {
      at = expected.indexOf(letters(heading), at);
      expect(at, heading).toBeGreaterThanOrEqual(0);
      expected = expected.slice(0, at) + expected.slice(at + letters(heading).length);
    }
    for (const [from, to] of module.ERRATA) {
      if (letters(from) === letters(to)) continue;
      expect(expected.split(letters(from)).length - 1, from).toBe(1);
      expected = expected.replace(letters(from), letters(to));
    }
    expect(letters(all)).toBe(expected);
  });
});
