// Siebenkäs, Jean Paul (scripts/works/de/siebenkaes.mjs): checks the built book file directly
// (public/books/siebenkaes.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=siebenkaes --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "siebenkaes";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string, number?][];
  STARS: number;
  BOOKS: { title: string; sections: string[] }[];
  ABBREVIATIONS: Set<string>;
  CUT_LIMIT: number;
  LETTER: string;
};

/** The keyed text as the build caches it (the check against the source is skipped without it). */
const TEI = new URL("../../../.cache/textgrid/qmrw.0.xml", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 3739;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * The novel's letters as the TEI has them, read without the module's reader: the body without the headings (but the
 * salutation of Natalie's letter, which the passages keep), the footnotes and their anchors, and the half-title's line.
 */
function keyedLetters(tei: string, letter: string) {
  const body = tei.slice(tei.indexOf("<body"), tei.indexOf("</body>"));
  return letters(
    body
      .replace(/<desc>[\s\S]*?<\/desc>/g, "")
      .replace(/<ref type="noteAnchor"[\s\S]*?<\/ref>/g, "")
      .replace(/<div type="footnotes"[\s\S]*$/, "")
      .replace(/<note\b[\s\S]*?<\/note>/g, "")
      .replace(/<head\b[^>]*>([\s\S]*?)<\/head>/g, (_, head: string) => (head.replace(/<[^>]+>/g, "").trim() === letter ? letter : ""))
      .replace(/<p\b[^>]*>Ein treues Dornenstück<\/p>/, "")
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .normalize("NFC"),
  );
}

describe("Siebenkäs (siebenkaes)", () => {
  it("is four books, the Bändchen of 1818", async () => {
    const { BOOKS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Erstes Bändchen", "Zweites Bändchen", "Drittes Bändchen", "Viertes Bändchen"]);
    expect(BOOKS.map((b) => b.title)).toEqual(book.books);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Siebenkäs",
      englishTitle: "Siebenkäs (Flower, Fruit and Thorn Pieces)",
      language: "de",
      author: "Jean Paul",
      category: "novels",
      // The first edition, Berlin 1796–1797; the text is the second edition's of 1818.
      yearLabel: "1796–1797",
      credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:qmrw.0" },
    });
    expect(work.description).toMatch(/^Der Armenadvokat Firmian Stanislaus Siebenkäs/);
    expect(work.caution).toBeUndefined();
  });

  it("has the prefaces, the 25 chapters and the pieces between them, in order, in their Bändchen", async () => {
    const { BOOKS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(book.sections).toEqual(BOOKS.flatMap((b, i) => b.sections.map((label) => [i, label])));
    expect(book.sections.filter(([, label]) => / Kapitel$/.test(label))).toHaveLength(25);
    for (const label of ["Vorrede zur zweiten Auflage", "Ende der Vorrede und des ersten Bändchens", "Vorrede vom Verfasser des Hesperus", "Erstes Blumenstück", "Zweites Blumenstück", "Erstes Fruchtstück", "Intelligenzblatt der Blumenstücke", "Funfzehntes Kapitel", "Fünfundzwanzigstes und letztes Kapitel"]) {
      expect(book.sections.map(([, l]) => l), label).toContain(label);
    }
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(new Set(order).size).toBe(book.sections.length);
  });

  it("opens with the preface of 1817 and closes on Natalie's last word, without the title or the half-title", () => {
    expect(texts[0].startsWith("Was hilft es mir, daß ich diese neue Auflage des Siebenkäs mit den größten Vergrößerungen")).toBe(true);
    expect(texts.at(-1)!.endsWith("»Ewig, Firmian!« sagte leiser Natalie; und die Leiden unsers Freundes waren vorüber.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Ein treues Dornenstück", "Blumen-, Frucht- und Dornenstücke", "Erstdruck", "Fußnoten"]) expect(all, left).not.toContain(left);
  });

  it("sets the summaries, titles, signatures, lists and the prescription on lines of their own", async () => {
    const { LETTER } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(passageWith("Hochzeittag nach dem Respittage").startsWith("Hochzeittag nach dem Respittage — die beiden Ebenbilder — Schüsseln-Quintette in zwei Gängen — Tischreden — sechs Arme und Hände\nDer Armenadvokat Siebenkäs")).toBe(true);
    expect(passageWith("Rede des toten Christus").startsWith("Rede des toten Christus vom Weltgebäude herab,\ndaß kein Gott sei\nVorbericht\n")).toBe(true);
    expect(passageWith(`${LETTER}\n`).startsWith(`${LETTER}\nLänger kann ich nicht über mein Herz gebieten`)).toBe(true);
    expect(passageWith("Ich bleibe\nIhre\nFreundin\nNatalie A.")).toBeTruthy();
    expect(passageWith("schrieb er laut:\n»R. Conch. citratae Sirup. I.\nNitri crystallisati gr. X.\nD. S. Temperierpulver.")).toBeTruthy();
    expect(passageWith("Hof, den 7. Nov. 1795\nJean Paul Friedr. Richter.")).toBeTruthy();
    expect(passageWith("\nEnde des Abendblattes")).toBeTruthy();
    expect(passageWith("I. Pars\nAndächtige Zuhörerin!")).toBeTruthy();
    // The heading the edition sets inside a sentence of the sermon is read inline, so that the sentence stays one.
    expect(passageWith("andächtigste Zuhörerin, zur II. Pars zu schreiten")).toBeTruthy();
    for (const item of ["\n1. ins Zentrum den Suppen-Zuber", "Eß-Kunstwerks —\n3. in die zweite ein Eingeschneizel", "\n3. daß die Alliierten besagtes Maststück"]) expect(passageWith(item), item).toBeTruthy();
  });

  it("sets the curved apostrophe and the long dash, keeps the edition's guillemets, and leaves no anchor's trace", () => {
    expect(all).not.toMatch(/['"–„“”]/);
    expect(all).not.toMatch(/ [,;:](?=\s)|\p{L}—(?= )/u);
    expect(all).toContain("Fremde ist — ja er legte über sein Ich");
    for (const kept of ["Dinte", "Lebenflüßchen", "funfzehn", "Lese- und ins Kunst-Publikum", "Senf- und Zuckerdosen", "Schützen-Landesvätern und -müttern", "Kontrabaßtaste oder -stufe", "in der Fassung von Särgen liegenden Edelsteine"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_=|{}<>[\]\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2015\u2042\u2060\u2063『』]|^\s|\s$|  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends its passages on a sentence but for Jean Paul's long periods, with the quotation marks paired", async () => {
    const { CUT_LIMIT, ABBREVIATIONS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    // A share of the passages as cut, as the corpus tests take it: the reviews' merges make the passages fewer.
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect((text.match(/›/g) ?? []).length, text).toBe((text.match(/‹/g) ?? []).length);
      // No passage ends on one of the abbreviations the text uses.
      const last = /(?:^|[\s(»›])(\p{L}+)\.[«‹)]*$/u.exec(text)?.[1];
      if (last) expect(ABBREVIATIONS.has(last.toLowerCase()) || ["hr", "hrn", "dr", "st", "v", "z", "b"].includes(last.toLowerCase()), text).toBe(false);
    }
  });

  it("makes the errata, where the keyed text has slips", () => {
    for (const read of ["vor einem unangebotenen Kusse", "abfoderte?", "auf eine wahrscheinlich von Schloßen", "für ein ganzes Land", "ihre Blumen-Sämerei", "Seelen-Unsterblichkeit verleiht", "von freudigen oder von trüben."]) {
      expect(all, read).toContain(read);
    }
    for (const keyed of ["unangebotene Kusse", "abfoder te", "wahr scheinlich", "eingan zes", "Sä merei", "Unsterblich keit"]) expect(all, keyed).not.toContain(keyed);
    // The dash keyed as a hyphen run into the word before it, and a space after a compound's hyphen.
    for (const read of ["mäßigen Kopf — schlug die Werke", "Barbierbecken bestehen? — Die Menschen", "Höfer — Dubliner — Kuhschnappler", "ein anscheinender Ernst", "an ein Licht-Schneuzen", "unaussprechlich-süße Tränen"]) expect(all, read).toContain(read);
    // A hyphen and a space are left only before the second half of a word ("Lehn- als Edelleute", "ab- noch aufwärts").
    expect(all).not.toMatch(/\p{L}[?!]?- (?!(?:und|oder|bis|sowohl|wie|als|noch|d\.h\.) |—)/u);
  });

  it("sets no asterisk of the edition's as text: each between two paragraphs is a scene break", async () => {
    const { STARS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(STARS).toBe(7);
    expect(all).not.toMatch(/(?:^|\s)\*(?:\s|$)/);
    expect(passageWith("Alle schwören darauf, daß der Kuhschnappler von Stande").startsWith("Alle schwören darauf")).toBe(true);
    expect(passageWith("Soweit geht die Vorrede meines Freundes").startsWith("Soweit geht die Vorrede meines Freundes")).toBe(true);
  });

  it.skipIf(!existsSync(TEI))("keeps every letter of the novel, in order, but where an erratum changes one", async () => {
    const { ERRATA, LETTER } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const source = ERRATA.reduce((out, [from, to]) => {
      const [a, b] = [letters(from), letters(to)];
      if (a === b) return out;
      expect(out.split(a).length - 1, from).toBe(1);
      return out.replace(a, b);
    }, keyedLetters(readFileSync(TEI, "utf8"), LETTER));
    expect(letters(texts.join(""))).toBe(source);
  });
});
