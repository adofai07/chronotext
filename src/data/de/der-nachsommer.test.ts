// Der Nachsommer, Adalbert Stifter (scripts/works/de/der-nachsommer.mjs): checks the built book file directly
// (public/books/der-nachsommer.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=der-nachsommer --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "der-nachsommer";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
/** Each volume's passages, by the book of their section. */
const volumeTexts = (volume: number) => book.passages.filter(([section]) => book.sections[section][0] === volume).map(([, , text]) => text);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Volume = { title: string; dirName: string; fixes: [string, string][]; end: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  VOLUMES: Volume[];
  readVolume: (xml: string, volume: Volume) => { label: string; scenes: { text: string }[][] }[];
};
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 5562;
/** The chapters of the three volumes, each numbered from 1, as the print heads them. */
const CHAPTERS = [
  ["1. Die Häuslichkeit", "2. Der Wanderer", "3. Die Einkehr", "4. Die Beherbergung", "5. Der Abschied", "6. Der Besuch", "7. Die Begegnung"],
  ["1. Die Erweiterung", "2. Die Annäherung", "3. Der Einblick", "4. Das Fest", "5. Der Bund"],
  ["1. Die Entfaltung", "2. Das Vertrauen", "3. Die Mittheilung", "4. Der Rückblick", "5. Der Abschluß"],
];
/** The passages as cut that end inside a sentence: Stifter's longest periods, cut at a comma. */
const CUT = 17;
/**
 * The passages in which two paragraphs of Risach's story meet where the print leaves the narration's mark out beside a
 * doubled one, and grouping sets it between them (see the module's header).
 */
const MARKS_INSIDE = 10;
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
 * running heads and signatures and the line that ends the volume, the DTA's corrections taken, long s and the small e
 * over a vowel as the module writes them. The module's fixes and errata change no letter.
 */
function sourceLetters(xml: string, volume: Volume) {
  const body = xml.slice(xml.indexOf("<body>"), xml.indexOf("</body>"));
  const text = body
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    .replace(/<choice><sic>[\s\S]*?<\/sic><corr>([\s\S]*?)<\/corr><\/choice>/g, "$1")
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/ſ/g, "s")
    .replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"])
    .normalize("NFC");
  const out = letters(text);
  const end = letters(volume.end);
  expect(out.endsWith(end), volume.dirName).toBe(true);
  return out.slice(0, -end.length);
}

describe("Der Nachsommer (der-nachsommer)", () => {
  it("is three books, the volumes", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Erster Band", "Zweiter Band", "Dritter Band"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Der Nachsommer",
      englishTitle: "Indian Summer",
      language: "de",
      author: "Adalbert Stifter",
      category: "novels",
      yearLabel: "1857",
    });
    expect(work.description).toBe(
      "Der junge Wiener Kaufmannssohn Heinrich Drendorf sucht vor einem Gewitter Zuflucht im Rosenhaus des Freiherrn von Risach, bildet sich dort Sommer um Sommer an Natur und Kunst, verlobt sich mit Natalie und erfährt Risachs Geschichte seiner Jugendliebe zu ihrer Mutter Mathilde, deren Nachsommer die beiden nun leben.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/stifter_nachsommer01_1857" });
    expect(work.caution).toBeUndefined();
  });

  it("has the chapters of the three volumes, in order", () => {
    expect(book.sections).toEqual(CHAPTERS.flatMap((chapters, volume) => chapters.map((label) => [volume, label])));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(book.sections.length - 1);
  });

  it("opens on Heinrich's father and closes on the family life Risach asks for, without the volumes' matter", () => {
    expect(texts[0].startsWith("Mein Vater war ein Kaufmann. Er bewohnte einen Theil des ersten Stockwerkes")).toBe(true);
    expect(texts.at(-1)!.endsWith("und jedes selbst das wissenschaftliche Bestreben hat nun Einfachheit Halt und Bedeutung.")).toBe(true);
    expect(volumeTexts(1)[0].startsWith("Ich ging an den Ort, wo ich meine Arbeiten abgebrochen hatte.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Ende des ersten Bandes", "Ende des zweiten Bandes", "Heckenast", "Breitkopf", "Nachsommer. I"]) expect(all, left).not.toContain(left);
    expect(texts).not.toContain("Ende.");
  });

  it("keeps the print's spelling, and sets right the transcription's slips and the quotation marks the print leaves out or misplaces", () => {
    for (const kept of ["Siz", "jezt", "Mittheilung", "Sie both mir auch", "Mein Vater meine Mutter meine Schwester sind gestorben"]) expect(all, kept).toContain(kept);
    for (const corrected of ["und dieser hatte nichts dawider", "zwei mit der meinigen ganz gleiche", "obwohl ihre", "die Glieder bewegten sich"]) {
      expect(all, corrected).toContain(corrected);
    }
    expect(all).toContain("gewöhnte sich an meine Abwesenheiten, da ich stets gereifter");
    expect(all).toContain("daß es kommt,“ entgegnete ich, „ich bin");
    expect(all).toContain("antwortete der Mann, „und ich muß auf beide etwas entgegnen");
    expect(all).toContain("ruhen wollt,“ sagte der Mann, „ich werde gehen");
    expect(all).toContain("antwortete ich. „Ich habe die Ebene");
    expect(all).toContain("das ganze Land ist reizend,“ erwiederte er, „und");
    expect(all).toContain("entgegnete ich, „die Fenster meiner Wohnung");
    expect(passageWith("Hast du noch andere Kinder")).toContain("und fragte: „„Hast du noch andere Kinder?““");
    // Two paragraphs the transcription ends where the print goes on.
    expect(passageWith("so wäre es nicht zu verwerfen")).toContain("als mein Nebenbuhler aufgetreten ist, so wäre es nicht zu verwerfen — — Natta");
    expect(passageWith("Auch liegt dieser Gegenstand")).toContain("zu geben im Stande wäre. Auch liegt dieser Gegenstand");
    // Typography: the print's space before a mark, and the commas, closing marks and dash the transcription keys otherwise.
    expect(all).toContain("Warum hast du denn nie ein Bild von ihr gemalt?“");
    expect(all).toContain("alles aus den Alizgründen — dann die Birke");
    expect(all).not.toMatch(/[ſ\u0364¬'"–]|‚\s|\p{L}—|—\p{L}|(?<=\p{L}) [;:!?]/u);
    // The print's own single marks, for a saying quoted inside a speech.
    expect(all).toContain("er sagt immer: ‚Das ist das Lezte, was ich baue;‘");
  });

  it("reopens and closes Risach's narration where a passage starts or ends inside it, beside the doubled marks of the speeches in it", () => {
    // The reviews join the paragraphs before it, each reopened and closed as the passages set Risach's paragraphs.
    expect(
      passageWith("Mein theurer, theurer Gustav").endsWith(
        "Ich fühlte mich beklommen.“ „Nach einer Weile sagte ich: „„Theure, theure Mathilde.““ „„Mein theurer, theurer Gustav,““ antwortete sie.“ „Ich reichte ihr die Hand, und sagte: „„Auf immer Mathilde.““ „„Auf ewig,““ antwortete sie, indem sie meine Hand faßte.“",
      ),
    ).toBe(true);
    expect(passageWith("Wenn es aber doch nicht geschähe?")).toBe("„„„Wenn es aber doch nicht geschähe?““ fragte ich.“");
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
    for (const text of cut) expect(text, text).toMatch(/,“*$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(ZIP))(
    "keeps every letter of the three volumes, in order",
    async () => {
      const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
      const { VOLUMES } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
      for (const [v, volume] of VOLUMES.entries()) {
        expect(letters(volumeTexts(v).join("")), volume.dirName).toBe(sourceLetters(await dtaTei("kernBelletristik", volume.dirName), volume));
      }
    },
    120_000,
  );

  it.skipIf(!existsSync(ZIP))(
    "holds each chapter's text as read, a scene of its own, with marks added inside a passage only where Risach's paragraphs meet",
    async () => {
      const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
      const { VOLUMES, readVolume } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
      let source = "";
      for (const volume of VOLUMES) {
        const chapters = readVolume(await dtaTei("kernBelletristik", volume.dirName), volume);
        // The print sets a rule after each chapter and none inside one.
        expect(chapters.every(({ scenes }) => scenes.length === 1)).toBe(true);
        source += ` ${chapters.flatMap(({ scenes }) => scenes.flat().map(({ text }) => text)).join(" ")}`;
      }
      source = blanks(source);
      // A passage is the text as read, but for the quotation marks grouping sets at its ends where it cuts one, and in
      // the passages where two of Risach's paragraphs meet, the one mark it sets between them.
      const inside = [];
      for (const text of texts) {
        const body = blanks(text.replace(/^„+/, "").replace(/“+$/, ""));
        if (source.includes(body)) continue;
        const marks = [...body.matchAll(/[„“]/g)].map(({ index }) => body.slice(0, index) + body.slice(index + 1));
        expect(marks.some((one) => source.includes(one)), text).toBe(true);
        expect(text, text).toMatch(/“ „|“ „„„/);
        inside.push(text);
      }
      expect(inside).toHaveLength(MARKS_INSIDE);
    },
    120_000,
  );
});
