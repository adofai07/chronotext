// Jedermann, Hugo von Hofmannsthal (scripts/works/de/jedermann.mjs): checks the built book file directly
// (public/books/jedermann.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=jedermann --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "jedermann";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const lines = all.split("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Gutenberg = { stripGutenbergBoilerplate: (raw: string) => string };
/** A Gutenberg file without Gutenberg's header and licence, as the build reads it. */
const stripped = async (file: URL) => (await load<Gutenberg>("../../../scripts/lib/gutenberg.mjs")).stripGutenbergBoilerplate(readFileSync(file, "utf8"));
type Speech = { speaker: string; lines: string[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  STAGES: string[];
  SUNG: string;
  CUT: number;
  CORRECTIONS: number;
  readPlay: (ebook: { text: string; html: string }) => { parts: Speech[][]; note: string[] };
};
type Shared = { DIRECTION: string };

/** The ebook as the build caches it (the checks against it are skipped without it). */
const TEXT = new URL("../../../.cache/gutenberg/28949.txt", import.meta.url);
const HTML = new URL("../../../.cache/web/de/gutenberg/pg28949-images.html", import.meta.url);
const cached = existsSync(TEXT) && existsSync(HTML);
const ebook = async () => ({ text: await stripped(TEXT), html: readFileSync(HTML, "utf8") });
/** Passages as cut, before any review. */
const AS_CUT = 335;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The speakers' names the module gives, read from the play as it parses it. */
async function speakers() {
  const mod = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
  const { DIRECTION } = await load<Shared>("../../../scripts/works/de/reigen.mjs");
  return new Set(mod.readPlay(await ebook()).parts.flat().map((s) => s.speaker).filter((s) => s !== DIRECTION));
}
const alternatives = (names: Set<string>) => [...names].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
/** A line's speaker's heading and what sets it apart: "NAME. ", or "NAME " before a direction. */
const headingOf = (names: Set<string>) => new RegExp(`^(${alternatives(names)})(?:\\. | (?=[(\\p{Ll}]))`, "u");

describe("Jedermann (jedermann)", () => {
  it("is one book, Jedermann", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Jedermann"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Jedermann",
      englishTitle: "Everyman",
      language: "de",
      author: "Hugo von Hofmannsthal",
      category: "plays-epics",
      format: "play",
      yearLabel: "1911",
      joiner: "\n",
    });
    expect(work.description).toMatch(/^Vom Spielansager und Gottes Auftrag an den Tod bis zu Jedermanns Gang ins Grab/);
    expect(work.caution).toBeUndefined();
    expect(work.credit).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Jedermann"]);
  });

  it("has the five stages of the play, each a fifth of its passages as cut, then Hofmannsthal's note", async () => {
    const { STAGES } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(STAGES).toEqual(["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"]);
    expect(book.sections).toEqual([...STAGES, "Nachwort"].map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // Each stage is a fifth of the play's passages as cut, in order; the reviews join passages only within a stage, so
    // after them the stages hold unequal shares, every one of them some.
    for (let stage = 0; stage < 5; stage++) expect(order).toContain(stage);
    // The note and the dates of its writing under it, which the reviews join.
    expect(order.filter((s) => s === 5)).toHaveLength(1);
  });

  it("opens on the Spielansager and closes on the angels' song and the note", () => {
    expect(texts[0]).toMatch(/^SPIELANSAGER tritt vor und sagt das Spiel an\.\nJetzt habet allsamt Achtung Leut\nUnd hört was wir vorstellen heut!\n/);
    expect(texts[1]).toMatch(/^GOTT DER HERR \(wird sichtbar auf seinem Thron und spricht\): Fürwahr mag länger das nit ertragen,\nDaß alle Kreatur gegen mich\n/);
    const play = book.passages.filter(([section]) => section <= 4).length - 1;
    expect(texts[play].endsWith("Die arme Seele lassen ein.\nENGEL (singen.)")).toBe(true);
    expect(texts.at(-1)!).toMatch(/^Dieser Erneuerung des alten Spieles liegt für den Aufbau vornehmlich der anonyme englische Text des fünfzehnten Jahrhunderts zugrunde\. \(Everyman, a morality play, gedruckt zu London um 1490\.\)/);
    expect(texts.at(-1)!.endsWith("entnommen.\nBegonnen April 1903 — beendet September 1911.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps the stage directions: between speeches, under a name, and inside a speech", async () => {
    const { SUNG } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(passageWith("tritt aus seinem Haus hervor")).toMatch(
      /\nJEDERMANN \(tritt aus seinem Haus hervor, ein Knecht hinter ihm\.\)\nJEDERMANN\. Spring du um meinen Hausvogt schnell,\nMuß ihm aufgeben einen Befehl\.\n\(Der Knecht geht hinein\.\)\nMein Haus hat ein gut Ansehn, das ist wahr,/,
    );
    expect(passageWith("Dafür stehst du")).toContain("JEDERMANN (zum Hausvogt): Dafür stehst du an der obersten Stell,\nDaß du auf sie — da kommt mein Gesell.");
    expect(lines).toContain("JEDERMANN (sieht hin.)");
    expect(lines).toContain("(Er sinkt.)");
    // The guests' song after the direction that names them, under no speaker's name.
    expect(lines).toContain(SUNG);
    expect(lines).toContain("„Floret silva undique“");
    expect(lines[lines.indexOf("„Floret silva undique“") - 1] === SUNG || texts.some((text) => text.startsWith("„Floret silva undique“"))).toBe(true);
  });

  it.skipIf(!cached)("names the speakers in capitals, as the print names them", async () => {
    const names = await speakers();
    for (const name of ["SPIELANSAGER", "GOTT DER HERR", "GOTT", "TOD", "DER TOD", "JEDERMANN", "JEDERMANNS MUTTER", "BUHLSCHAFT", "DICKER VETTER", "DER DICKE VETTER", "MAMMON", "WERKE", "GLAUBE", "WERKE und GLAUBE", "GLAUBE und WERKE", "TEUFEL", "ENGEL"]) {
      expect(names, name).toContain(name);
    }
    for (const name of names) expect(name, name).toMatch(/^\p{Lu}[\p{Lu}ß’ ]*(?: und \p{Lu}[\p{Lu}ß’ ]*)*$/u);
    const heading = headingOf(names);
    for (const line of lines) if (/^\p{Lu}{2,}[\p{Lu} ]*[.(]/u.test(line)) expect(line, line).toMatch(heading);
    // No passage opens inside a direction under a speaker's name.
    for (const text of texts) {
      const first = text.split("\n")[0];
      if (heading.test(first)) expect(first.replace(heading, ""), first).not.toMatch(/^[^(]*\)/);
    }
  });

  it("leaves out the front and back matter, the list of characters and the print's end", () => {
    for (const left of ["DRAMATIS PERSONAE", "ERNEUERT VON", "Alle Rechte vorbehalten", "Copyright", "Ende.", "WERKE von HUGO", "Drugulin", "Anmerkungen", "Änderungen"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the print's dash and quotation marks, and keeps the transcribers' corrections", () => {
    expect(all).not.toMatch(/['–»«]|--/);
    for (const kept of ["Macht euch nit unnütze Beschwerden,", "Weiß nit was ihm mag sein beschehen!", "Daß dir der Wein das Hirn aufdunst.", "Mein guter Gesell, du weißts —", "Und kommt in einem weißen Hemd"]) {
      expect(all, kept).toContain(kept);
    }
    expect(all).toContain("Aus des Hans Sachs „Comedi vom sterbend reichen Menschen“ wurde manches einzelne herübergenommen");
  });

  it("ends no passage on an abbreviation, an initial or an ordinal", () => {
    // "z. B.", "Dr.", a single letter, an ordinal ("am 5."), which end no sentence: a passage that ended on one would
    // leave the sentence to the next.
    const abbreviated = /(?:^|[\s(„»])(?:\p{L}|Dr|Hr|Hrn|Fr|Frl|St|Sr|Se|Nr|Bd|Prof|ca|vgl|bzw|geb|heil|\d{1,3}|[IVXLC]+)\.$/u;
    expect(texts.filter((text) => abbreviated.test(text))).toEqual([]);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_=*|{}<>[\]\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n | {2}/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends its passages on a sentence but one long period cut at a comma, with their quotation marks paired", async () => {
    const { CUT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    // One of Jedermann's periods, too long for a card, cut at a comma: under the corpus's 0.5%.
    expect(cut.length).toBeLessThanOrEqual(CUT);
    for (const text of cut) expect(text, text).toMatch(/,$/);
    expect(CUT / AS_CUT).toBeLessThanOrEqual(0.005);
    for (const text of texts) {
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect(quotesUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!cached)("keeps every word of the play and the note, in order, as the ebook's plain text has it", async () => {
    const mod = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const plain = (await ebook()).text;
    const from = plain.indexOf("\nSPIELANSAGER\n");
    const to = plain.indexOf("WERKE von HUGO VON HOFMANNSTHAL:");
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    const names = await speakers();
    // The plain text without its speakers' headings (a line of its own, "TOD:", "JEDERMANN", "ENGEL (_singen._)") and
    // the print's "Ende."; the passages without theirs, which a passage that carries on a speech repeats.
    const source = plain
      .slice(from, to)
      .replace(new RegExp(`^(?:${alternatives(names)})(?=:?$| \\()`, "gmu"), "")
      .replace(/^ +Ende\.$/m, "");
    const heading = headingOf(names);
    expect(letters(lines.map((line) => line.replace(heading, "")).join("\n"))).toBe(letters(source));
    expect(mod.CORRECTIONS).toBe(13);
  });
});
