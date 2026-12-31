// Bunte Steine, Adalbert Stifter (scripts/works/de/bunte-steine.mjs): checks the built book file directly
// (public/books/bunte-steine.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=bunte-steine --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a piece, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "bunte-steine";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
/** A book's passages. */
const bookTexts = (b: number) => book.passages.filter(([section]) => book.sections[section][0] === b).map(([, , text]) => text);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Volume = { dirName: string; errata: [string, string][] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  VOLUMES: Volume[];
  BOOKS: { title: string; volume: number }[];
  readVolume: (xml: string, volume: Volume) => Map<string, { text: string }[][]>;
};
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2274;
/** The books, one for each piece, in order. */
const TITLES = ["Vorrede", "Einleitung", "Granit", "Kalkstein", "Turmalin", "Bergkristall", "Kazensilber", "Bergmilch"];
/** The passages as cut that end inside a sentence: Stifter's longest periods, cut at a comma. */
const CUT = 10;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** A text with its blanks and line breaks as single spaces. */
const blanks = (text: string) => text.replace(/\s+/g, " ").trim();

/**
 * One volume's letters as its TEI file has them, read without the DTA helper: the body without the headings, the
 * running heads and signatures, the DTA's corrections taken, long s and the small e over a vowel as the module writes
 * them. The errata change no letter.
 */
function sourceLetters(xml: string) {
  const text = xml
    .slice(xml.indexOf("<body>"), xml.indexOf("</body>"))
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    .replace(/<choice><sic>[\s\S]*?<\/sic><corr>([\s\S]*?)<\/corr><\/choice>/g, "$1")
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/ſ/g, "s")
    .replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"])
    .normalize("NFC");
  return letters(text);
}

describe("Bunte Steine (bunte-steine)", () => {
  it("is a book for each piece: the preface, the introduction and the six stories, each one section", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(TITLES);
    expect(book.sections).toEqual(TITLES.map((title, b) => [b, title]));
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
      title: "Bunte Steine",
      englishTitle: "Motley Stones",
      language: "de",
      author: "Adalbert Stifter",
      category: "series-canons",
      yearLabel: "1853",
    });
    expect(work.description).toBe(
      "Von Stifters Vorrede über das sanfte Gesetz bis zum weißen Mantel im Wasserschloss von Bergmilch, die sechs nach Steinen benannten Erzählungen, mit Bergkristall, in der sich zwei Kinder am Heiligen Abend auf dem Gletscher verirren.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/stifter_steine01_1853" });
    expect(work.caution).toBeUndefined();
  });

  it("opens each piece where the print does, and closes on the white cloaks, without the volumes' matter", () => {
    const opening = [
      "Es ist einmal gegen mich bemerkt worden, daß ich nur das Kleine bilde,",
      "Als Knabe trug ich außer Ruthen Gesträuchen und Blüthen, die mich ergözten,",
      "Vor meinem väterlichen Geburtshause dicht neben der Eingangsthür in dasselbe liegt ein großer achtekiger Stein",
      "Ich erzähle hier eine Geschichte, die uns einmal ein Freund erzählt hat,",
      "Der Turmalin ist dunkel, und was da erzählt wird, ist sehr dunkel.",
      "Unsere Kirche feiert verschiedene Feste, welche zum Herzen dringen.",
      "In einem abgelegenen aber sehr schönen Theile unsers Vaterlandes steht ein stattlicher Hof.",
      "In unserem Vaterlande steht ein Schloß, wie man in manchen Gegenden sehr viele findet,",
    ];
    opening.forEach((start, b) => expect(bookTexts(b)[0].startsWith(start), TITLES[b]).toBe(true));
    expect(texts.at(-1)!.endsWith("Der Vater hatte mit den Waffen die weißen Mäntel abgelegt, und trug jezt im Winter dunkle und ausgezeichnete Pelze.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Inhalt des ersten Bandes", "Inhalt des zweiten Bandes", "Festgeschenk", "Heckenast", "Wigand", "Breitkopf", "Jugendschriften"]) expect(all, left).not.toContain(left);
  });

  it("sets the date and signature of the preface and the introduction on lines of their own", () => {
    expect(passageWith("Adalbert Stifter.")).toMatch(/mit mir zu den harmlosen folgenden Dingen übergehen\.\nIm Herbste 1852\.\nAdalbert Stifter\.$/);
    expect(passageWith("Der Verfasser.")).toMatch(/wie groß diese Sammlung werden wird\.\nIm Herbste 1852\.\nDer Verfasser\.$/);
  });

  it("sets the bird's song in Granit as verse inside the grandfather's tale, which runs on over many paragraphs", () => {
    // The tale's quotation, left open where a passage ends inside it, is closed with the song's own mark.
    expect(passageWith("Pimpinell")).toMatch(/Vöglein und sang:\n„Eßt Enzian und Pimpinell,\nSteht auf, sterbt nicht so schnell\.\nEßt Enzian und Pimpinell\nSteht auf, sterbt nicht so schnell\.““$/);
    // The passage that closes it reopens it.
    expect(passageWith("zu den heiligen Festen der Kirche")).toMatch(/^„Die Menschen getrauten sich wieder hervor,.*Festen der Kirche\.“$/);
  });

  it("keeps the print's spelling and quotation marks, and sets the transcription's slips right", () => {
    for (const kept of ["Blike", "sezen", "Stük", "Jezt", "nehmlich", "an zu bieten", "Gerechtigkeit Einfachheit Bezwingung seiner selbst", "Kazensilber"]) {
      expect(all, kept).toContain(kept);
    }
    // A speech inside a speech, in guillemets the other way round and in doubled marks.
    expect(all).toContain("erwiederte sie: »Die Wäsche gehört einer alten Gräfin,");
    expect(all).toContain("„„Vater, wenn ich nur noch einmal das Oberplaner Glöklein hören könnte!““");
    // The DTA's corrections; the transcription's full stop for a comma; the closing mark the print leaves out.
    for (const corrected of ["Aufruhr", "bedeutend schön", "Sohlen", "braunen Zöpfchen", "zufällig mit andern"]) expect(all, corrected).toContain(corrected);
    expect(all).toContain("in Grau, Gelblich, Röthlich, Rosenfarbig, und dazwischen");
    expect(passageWith("sagte der Schloßherr, „als ein Deutscher")).toContain("tausendmal schlechter ist er,“ sagte der Schloßherr, „als ein Deutscher");
    // Typography: the hyphens and commas the transcription keys otherwise, a dash given its space.
    for (const set of ["Vorder- und Hinterstift", "Röthel- oder Bleifederzeichen", "dauernde Sommer — und wenn", "sehen könne — und endlich"]) expect(all, set).toContain(set);
    expect(all).not.toMatch(/[ſ\u0364¬'"–‚]|\p{L}—|—\p{L}/u);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060『』‹›「」]|^\s|\s$|  | \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but Stifter's longest periods, cut at a comma, with its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    for (const text of cut) expect(text, text).toMatch(/,“?$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every letter of both volumes, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { VOLUMES, BOOKS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    for (const [v, volume] of VOLUMES.entries()) {
      const volumeTexts = BOOKS.flatMap((b, i) => (b.volume === v ? bookTexts(i) : []));
      expect(letters(volumeTexts.join("")), volume.dirName).toBe(sourceLetters(await dtaTei("kernBelletristik", volume.dirName)));
    }
  });

  it.skipIf(!existsSync(ZIP))("ends a passage at the rule inside Turmalin, which no review's merge crosses, and adds no mark inside a passage", async () => {
    // The module marks the passage after a rule (`breakBefore`), so that neither review joins it to the one before.
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { VOLUMES, BOOKS, readVolume } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    let breaks = 0;
    let source = "";
    for (const [v, volume] of VOLUMES.entries()) {
      for (const [title, scenes] of readVolume(await dtaTei("kernBelletristik", volume.dirName), volume)) {
        source += ` ${scenes.flat().map(({ text }) => text).join(" ")}`;
        const ends = new Set<number>();
        let at = 0;
        for (const text of bookTexts(BOOKS.findIndex((b) => b.title === title && b.volume === v))) ends.add((at += letters(text).length));
        let scene = 0;
        for (const blocks of scenes.slice(0, -1)) {
          scene += letters(blocks.map(({ text }) => text).join("")).length;
          expect(ends.has(scene), `${title}: a passage runs across a printed rule`).toBe(true);
          breaks++;
        }
      }
    }
    expect(breaks).toBe(1);
    // A passage is the text as read, but for the quotation marks grouping sets at its ends where it cuts one.
    source = blanks(source);
    for (const text of texts) expect(source.includes(blanks(text.replace(/^[„»«]+/, "").replace(/[“»«]+$/, ""))), text).toBe(true);
  });
});
