// Manifest der Kommunistischen Partei, Karl Marx and Friedrich Engels (scripts/works/de/manifest-der-kommunistischen-partei.mjs):
// checks the built book file directly (public/books/manifest-der-kommunistischen-partei.json), so it runs before the
// work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=manifest-der-kommunistischen-partei --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "manifest-der-kommunistischen-partei";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Page = { page: string; revid: number; revisions: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGE: Page;
  ERRATA: [string, string][];
};
type Reader = { wsWikitext: (title: string, page: Page) => Promise<string> };
type Wsdump = { cleanDeWikitext: (text: string, opts?: Record<string, unknown>) => string };

/** The dump's index the source is read through, as the build caches it (the check against the source is skipped without it). */
const INDEX = new URL("../../../.cache/wsdump/dewikisource-20261201-pages-articles-multistream-index.txt.bz2", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 305;
const III = "III. Socialistische und kommunistische Literatur";
const LABELS = [
  "Manifest der Kommunistischen Partei",
  "I. Bourgeois und Proletarier",
  "II. Proletarier und Kommunisten",
  `${III}, 1) Der reaktionaire Socialismus, a) Der feudale Socialismus`,
  `${III}, 1) Der reaktionaire Socialismus, b) Kleinbürgerlicher Socialismus`,
  `${III}, 1) Der reaktionaire Socialismus, c) Der deutsche oder der wahre Socialismus`,
  `${III}, 2) Der konservative oder Bourgeois-Socialismus`,
  `${III}, 3) Der kritisch-utopistische Socialismus und Kommunismus`,
  "IV. Stellung der Kommunisten zu den verschiedenen oppositionellen Parteien",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Manifest der Kommunistischen Partei (manifest-der-kommunistischen-partei)", () => {
  it("is one book, the Manifest of 1848", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Manifest der Kommunistischen Partei"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Manifest der Kommunistischen Partei",
      englishTitle: "The Communist Manifesto",
      language: "de",
      author: "Karl Marx und Friedrich Engels",
      category: "history-documents",
      yearLabel: "1848",
    });
    expect(work.description).toBe(
      "Vom Gespenst des Kommunismus, das in Europa umgeht, über die Geschichte als Geschichte von Klassenkämpfen und die Abrechnung mit dem reaktionären, dem Bourgeois- und dem utopistischen Sozialismus bis zum Ruf „Proletarier aller Länder vereinigt Euch!“",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the opening, the four chapters and the third's parts in order, labelled as the print heads them", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(new Set(order).size).toBe(LABELS.length);
  });

  it("opens on the spectre and closes on the call to the proletarians of all countries, without the title page", () => {
    expect(texts[0]).toBe(
      "Ein Gespenst geht um in Europa — das Gespenst des Kommunismus. Alle Mächte des alten Europa haben sich zu einer heiligen Hetzjagd gegen dies Gespenst verbündet, der Papst und der Czar, Metternich und Guizot, französische Radikale und deutsche Polizisten.",
    );
    expect(texts.at(-1)).toBe(
      "Mögen die herrschenden Klassen vor einer Kommunistischen Revolution zittern. Die Proletarier haben nichts in ihr zu verlieren als ihre Ketten. Sie haben eine Welt zu gewinnen.\nProletarier aller Länder vereinigt Euch!",
    );
    expect(passageWith("Die Geschichte aller bisherigen Gesellschaft")).toBe("Die Geschichte aller bisherigen Gesellschaft ist die Geschichte von Klassenkämpfen.");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Veröffentlicht im Februar 1848", "LIVERPOOL", "Burghard", "Bildungs-Gesellschaft", "Erste Ausgabe", "Informationen", "Bourgeois und Proletarier."]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the print's spelling, its dashes and its measures in order", () => {
    for (const kept of ["Thatsache", "Mährchen", "Socialismus", "Leibeigner", "Kolonisirung", "Maaßregeln", "flämmischer", "unentgeldliche", "Fourriers", "allmählig vor sich"]) expect(all, kept).toContain(kept);
    // The print's long dash, which the transcription keys as an en dash or a spaced hyphen (p. 21).
    expect(all).not.toMatch(/–| - /);
    expect(passageWith("daß die Bourgeois Bourgeois sind")).toContain("Bourgeois sind — im Interesse");
    // Where the transcription reads otherwise than the print, set as printed (ERRATA; every page collated with the scan).
    expect(passageWith("reden hier nicht von der Literatur")).toBe(
      "Wir reden hier nicht von der Literatur, die in allen großen modernen Revolutionen die Forderungen des Proletariats aussprach (Schriften Babeufs u. s. w.).",
    );
    for (const printed of [
      "Wir sehen also wie die moderne",
      "wenn sie nicht zu Grunde gehen wollen",
      "Wir haben aber gesehen:",
      "Massenhafteres Zusammenhalten der Arbeiter",
      "in Widerspruch gerathen",
      "Es verliert seinen Klassen-Charakter.",
      "Ihr werft uns mit Einem Wort vor",
      "im Innern der Nationen fällt",
      "die Politik, das Recht, erhielten sich",
      "„Philosophie der That,“ „wahrer Socialismus,“ „Deutsche Wissenschaft des Socialismus,“ „Philosophische Begründung des Socialismus“ u. s. w.",
      "den feindlichen Gegensatz von Bourgeoisie und Proletariat",
    ]) {
      expect(all, printed).toContain(printed);
    }
    for (const transcribed of ["Wiederspruch", "wiederstandslos", "Orginal", "gesehn", "zugrunde", "zugunsten", "zustande", "nichtofficielle", "Fourieristen"]) {
      expect(all, transcribed).not.toContain(transcribed);
    }
    // A slip of the print the transcription keeps stays as printed.
    expect(all).toContain("Der heitige Socialismus");
    const measures = all.indexOf("1) Expropriation des Grundeigenthums");
    expect(measures).toBeGreaterThan(0);
    for (let n = 2; n <= 10; n++) expect(all.indexOf(`${n}) `, measures), String(n)).toBeGreaterThan(all.indexOf(`${n - 1}) `, measures));
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*'ſ\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u00A0\u2060『』‹›{}<>|=]|^\s|\s$|  | \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    // The only line break is the closing call's.
    expect(texts.filter((text) => text.includes("\n"))).toEqual([texts.at(-1)]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    // The reference that closes its paragraph stays with the sentence it refers from.
    expect(passageWith("(S. Bourgeoisie und Proletariat.)")).toMatch(/die wir oben dargestellt haben\. \(S\. Bourgeoisie und Proletariat\.\) Die Erfinder dieser Systeme/);
    for (const text of texts) {
      expect(endsComplete(text.trim(), "de"), text).toBe(true);
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(INDEX))("keeps every word of the Manifest, in order", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { wsWikitext } = await load<Reader>("../../../scripts/works/de/die-waffen-nieder.mjs");
    const { cleanDeWikitext } = await load<Wsdump>("../../../scripts/lib/sources/wsdump.mjs");
    const wikitext = await wsWikitext(module.PAGE.page, module.PAGE);
    // The page read without the module's reader: the text after "== Text ==", rendered by the dump helper's cleaner,
    // without the title page, the headings and the cleaner's scene-break marks.
    const body = wikitext.slice(wikitext.indexOf("== Text =="), wikitext.indexOf("{{BlockSatzEnd}}"));
    // The module's errata, each read on the scan, made in the page's text.
    const clean = module.ERRATA.reduce((text, [from, to]) => text.replace(from, to), cleanDeWikitext(body).replace(/\u001E\w*\u001E/g, ""));
    let expected = letters(clean);
    const dropped = [
      "Text",
      "ManifestderKommunistischenParteiVeröffentlichtimFebruar1848LondonGedrucktinderOfficederBildungsGesellschaftfürArbeitervonIEBurghard46LIVERPOOLSTREETBISHOPSGATE",
      "ManifestderKommunistischenPartei",
      ...LABELS.slice(1).flatMap((label) => label.split(", ")).filter((heading, i, list) => list.indexOf(heading) === i).map(letters),
    ];
    for (const heading of dropped) {
      expect(expected.includes(heading), heading).toBe(true);
      expected = expected.replace(heading, "");
    }
    expect(letters(all)).toBe(expected);
  });
});
