// Reigen, Arthur Schnitzler (scripts/works/de/reigen.mjs): checks the built book file directly (public/books/reigen.json),
// so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=reigen --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a dialogue, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "reigen";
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
  DIALOGUES: string[];
  ERRATA: [string, string][];
  DIRECTION: string;
  readReigen: (ebook: { text: string; html: string }) => { label: string; parts: Speech[][] }[];
};

/** The ebook as the build caches it (the checks against it are skipped without it). */
const TEXT = new URL("../../../.cache/gutenberg/37266.txt", import.meta.url);
const HTML = new URL("../../../.cache/web/de/gutenberg/pg37266-images.html", import.meta.url);
const cached = existsSync(TEXT) && existsSync(HTML);
const ebook = async () => ({ text: await stripped(TEXT), html: readFileSync(HTML, "utf8") });
/** Passages as cut, before any review. */
const AS_CUT = 559;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone, in capitals (ß as SS, as the speakers' names are set). */
const letters = (text: string) => text.toUpperCase().replace(/[^\p{L}\p{N}]/gu, "");
/** The speakers' names the module gives, read from the play as it parses it. */
const speakersOf = (dialogues: { parts: Speech[][] }[], direction: string) =>
  new Set(dialogues.flatMap((d) => d.parts.flat().map((s) => s.speaker)).filter((s) => s !== direction));
/** A line's speaker's heading and what sets it apart: "NAME. " or "NAME " before a direction. */
const headingOf = (names: Set<string>) =>
  new RegExp(`^(${[...names].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?:\\. | (?=\\())`);

describe("Reigen (reigen)", () => {
  it("is one book, Reigen", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Reigen"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Reigen",
      englishTitle: "La Ronde",
      language: "de",
      author: "Arthur Schnitzler",
      category: "plays-epics",
      format: "play",
      // The first public edition; the private printing of 1900 was not for sale.
      yearLabel: "1903",
      joiner: "\n",
    });
    expect(work.description).toMatch(/^Von der Dirne und dem Soldaten an der Augartenbrücke bis zum Grafen/);
    expect(work.caution).toBeUndefined();
    expect(work.credit).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Reigen"]);
  });

  it("has the ten dialogues in order, labelled as the print heads them", async () => {
    const { DIALOGUES } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(DIALOGUES).toHaveLength(10);
    expect(DIALOGUES[0]).toBe("Die Dirne und der Soldat");
    expect(DIALOGUES.at(-1)).toBe("Der Graf und die Dirne");
    expect(book.sections).toEqual(DIALOGUES.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens at the Augartenbrücke and closes on the Graf's last words", () => {
    expect(texts[0]).toMatch(/^Spät Abends\. An der Augartenbrücke\.\nSOLDAT \(kommt pfeifend, will nach Hause\)\.\nDIRNE\. Komm, mein schöner Engel\./);
    expect(texts.at(-1)!.endsWith("GRAF. Ja freilich ... guten Morgen ... guten Morgen.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("starts a passage after each row of dashes the print sets where the couple's encounter falls", () => {
    // The module marks the passage after the break (`breakBefore`), so that neither review joins it to the one before.
    const k = texts.findIndex((text) => text.startsWith("DIRNE. Auf der Bank wär’s schon besser gewesen."));
    expect(k).toBeGreaterThan(0);
    expect(texts[k - 1].endsWith("SOLDAT. Hab kein’ Angst ....")).toBe(true);
    const g = texts.findIndex((text) => text.startsWith("DIE JUNGE FRAU. Weißt du, woran ich heute denken muß?"));
    expect(g).toBeGreaterThan(0);
    expect(texts[g - 1].endsWith("DER GATTE. Und schön bist du!.... schön!.... Oh komm’ .... (Er löscht das Licht aus).")).toBe(true);
    // The tenth dialogue has none: the Graf wakes in the morning.
    const last = book.passages.findIndex(([section]) => section === 9);
    expect(texts[last]).toMatch(/^Morgen, gegen sechs Uhr\.\nEin ärmliches Zimmer; einfenstrig,/);
    // The row itself is no part of a passage.
    expect(all).not.toMatch(/— — —|\* \*/);
  });

  it("keeps the stage directions: the setting, between speeches, after a name, and whole inside a speech", () => {
    // A dialogue's setting, on lines of its own, whole.
    expect(passageWith("Ein Weg, der vom Wurstelprater")).toContain(
      "Prater. Sonntag Abend.\nEin Weg, der vom Wurstelprater aus in die dunkeln Alleen führt. Hier hört man noch die wirre Musik aus dem Wurstelprater; auch die Klänge vom Fünfkreuzertanz, eine ordinäre Polka, von Bläsern gespielt. Der Soldat. Das Stubenmädchen.",
    );
    expect(lines).toContain("(Er ist verschwunden.)");
    expect(passageWith("Das ist schon möglich.")).toContain("SOLDAT (ihr nahe). Das ist schon möglich.");
    // A speech that is a direction alone.
    expect(lines).toContain("SOLDAT (lacht verlegen, dumm).");
    expect(passageWith("weist auf die Donau")).toContain("da ... da ... (weist auf die Donau).");
  });

  it("opens no passage inside a direction under a speaker's name", async () => {
    if (!cached) return;
    const mod = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const heading = headingOf(speakersOf(mod.readReigen(await ebook()), mod.DIRECTION));
    for (const text of texts) {
      const first = text.split("\n")[0];
      if (heading.test(first)) expect(first.replace(heading, ""), first).not.toMatch(/^[^(]*\)/);
    }
  });

  it("names the speakers in capitals, as the print names them", async () => {
    if (!cached) return;
    const mod = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const names = speakersOf(mod.readReigen(await ebook()), mod.DIRECTION);
    expect([...names].sort()).toEqual(
      ["DAS STUBENMÄDCHEN", "DAS SÜSSE MÄDEL", "DER DICHTER", "DER GATTE", "DER JUNGE HERR", "DICHTER", "DIE JUNGE FRAU", "DIRNE", "GRAF", "SCHAUSPIELERIN", "SOLDAT", "STUBENMÄDCHEN"].sort(),
    );
    // Every line that opens with a name in capitals opens with one of the play's speakers.
    const heading = headingOf(names);
    for (const line of lines) if (/^\p{Lu}{2,}[\p{Lu} ]*[.(]/u.test(line)) expect(line, line).toMatch(heading);
  });

  it("leaves out the front and back matter, the list of characters and the print's end", () => {
    for (const left of ["DRITTE AUFLAGE", "NUMERIERTE EXEMPLARE", "WIENER VERLAG", "BUCHSCHMUCK", "PERSONEN", "ENDE", "Anmerkungen", "Transkription", "geänderten Textzeilen"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the print's apostrophe and dash, keeps its spelling and the transcribers' corrections", () => {
    expect(all).not.toMatch(/['–]|--/);
    expect(all).toContain("Geh’, komm’ zu mir. Ich wohn’ gleich in der Näh’.");
    expect(all).toContain("Ha! — So an’ Namen hab’ ich auch noch nie gehört.");
    for (const kept of ["Thür", "Eßbestecke", "DIE JUNGE FRAU.", "Friseur.", "Fräulein, schauen S’"]) expect(all, kept).toContain(kept);
    for (const mended of ["Eßbesteke", "JNNGE", "Fräulen", "Geh,,"]) expect(all, mended).not.toContain(mended);
  });

  it("makes the errata, where the ebook departs from the print", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    for (const [wrong, right] of ERRATA) {
      expect(all, right).toContain(right);
      expect(all, wrong).not.toContain(wrong);
    }
    expect(all).toContain("Portière zurück");
    expect(all).toContain("so gleichgiltig es eigentlich ist");
    // The print quotes „…“ there, and »…« once elsewhere.
    expect(all).toContain("Sag’ doch nicht »Frauen«. Frau bist du.");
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

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect(quotesUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!cached)("keeps every word of the ten dialogues, in order, as the ebook's plain text has it", async () => {
    const mod = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const plain = (await ebook()).text;
    // The dialogues, from the first heading to the print's "ENDE", without the headings.
    const from = plain.indexOf(`\n${mod.DIALOGUES[0].toUpperCase()}\n`);
    const to = plain.indexOf("\nENDE\n");
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    const headings = new Set(mod.DIALOGUES.map((label) => label.toUpperCase()));
    // The plain text names each speaker on a paragraph of its own ("Dirne.", "Soldat (ihr nahe).", "Die junge Frau
    // ......"); the passages name a speaker again where a passage carries on a speech: both without their speakers' names.
    const names = speakersOf(mod.readReigen(await ebook()), mod.DIRECTION);
    const named = new RegExp(`^(?:${[...names].map((n) => n.replace(/SS/g, "(?:SS|ß)")).join("|")})(?=\\.?$|\\.?\\s\\(|\\s\\.+$)`, "iu");
    const source = plain
      .slice(from, to)
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter((p) => !headings.has(p.replace(/\s+/g, " ")))
      .map((p) => p.replace(named, ""))
      .join("\n");
    const amended = mod.ERRATA.reduce((out, [wrong, right]) => {
      const [a, b] = [letters(wrong), letters(right)];
      return a === b ? out : out.replace(a, b);
    }, letters(source));
    const heading = headingOf(names);
    expect(letters(lines.map((line) => line.replace(heading, "")).join("\n"))).toBe(amended);
  });
});
