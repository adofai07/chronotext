// Penthesilea, Heinrich von Kleist (scripts/works/de/penthesilea.mjs): checks the built book file directly
// (public/books/penthesilea.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=penthesilea --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "penthesilea";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Errata = [string, string, { speaker?: string; whole?: boolean }?][];
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: Errata;
  DROPPED: string[];
  SPEAKERS: [string, string, string][];
};

/** The keyed text as the build caches it (the check against the source is skipped without it). */
const TEI = new URL("../../../.cache/textgrid/r0n2.0.xml", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 560;
const SCENES = [
  "Erster", "Zweiter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebenter", "Achter", "Neunter", "Zehenter", "Eilfter",
  "Zwölfter", "Dreizehnter", "Vierzehnter", "Fünfzehnter", "Sechzehnter", "Siebenzehnter", "Achtzehnter", "Neunzehnter",
  "Zwanzigster", "Einundzwanzigster", "Zweiundzwanzigster", "Dreiundzwanzigster", "Vierundzwanzigster",
].map((n) => `${n} Auftritt`);
/** A speaker's heading at the start of a line, as the cards read it. */
const HEADING = /^([A-ZÄÖÜ][A-ZÄÖÜß ]*)\. /;
/** The text with its whitespace gone, and its quotation marks, which grouping adds where a passage cuts a quotation. */
const bare = (text: string) => text.replace(/[\s„“‚‘"]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/**
 * The speeches of the play as the TEI has them, read without the module's reader: the body without the stage
 * directions, the speakers' headings, the scene headings, Directmedia's descriptions and the cast list, its marks set
 * as the module sets them, whitespace gone.
 */
function sourceText(tei: string) {
  const body = tei.slice(tei.indexOf("<body"), tei.indexOf("</body>"));
  const text = body
    .replace(/<(desc|castList|stage|speaker|head)\b[^>]*>[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .normalize("NFC")
    .replace(/»/g, "„")
    .replace(/«/g, "“")
    .replace(/–/g, "—")
    .replace(/'/g, "’");
  return bare(text);
}

describe("Penthesilea (penthesilea)", () => {
  it("is one book, the play", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Penthesilea"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Penthesilea",
      englishTitle: "Penthesilea",
      language: "de",
      author: "Heinrich von Kleist",
      category: "plays-epics",
      format: "play",
      // Cotta's edition of 1808; the Phöbus printed a fragment earlier that year.
      yearLabel: "1808",
      joiner: "\n",
      credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:r0n2.0" },
    });
    expect(work.description).toMatch(/^Die Amazonenkönigin Penthesilea/);
    expect(work.caution).toBeUndefined();
  });

  it("has the 24 scenes in order, as the print heads them", () => {
    expect(book.sections).toEqual(SCENES.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(SCENES.length - 1);
  });

  it("opens on Antilochus's greeting and closes on the oak in the storm", () => {
    expect(texts[0].startsWith("ANTILOCHUS. Seid mir gegrüßt, ihr Könige! Wie geht’s,\nSeit wir zuletzt bei Troja uns gesehn?\nODYSSEUS. Schlecht, Antiloch.")).toBe(true);
    expect(texts.at(-1)!.endsWith("PROTHOE. Sie sank, weil sie zu stolz und kräftig blühte!\nDie abgestorbne Eiche steht im Sturm,\nDoch die gesunde stürzt er schmetternd nieder,\nWeil er in ihre Krone greifen kann.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("opens every passage with a speaker's name in capitals, and keeps each line of verse on its own line", () => {
    for (const text of texts) {
      expect(text, text).toMatch(HEADING);
      for (const line of text.split("\n")) expect(line.trim(), text).toBe(line);
    }
    // The aside the print sets in parentheses inside a speech is spoken, and stays.
    expect(passageWith("(Weil ich mit Eisen ihn umarmen muß!)")).toContain("Soll mit der sanftesten Umarmung ihn\n(Weil ich mit Eisen ihn umarmen muß!)\nAn meinen Busen schmerzlos niederziehn.");
  });

  it("leaves out the stage directions, the cast list and the scene's setting", async () => {
    const { DROPPED } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    for (const left of ["Szene", "Schlachtfeld bei Troja", "treten auf", "Sie fällt und stirbt", "Lustspiel", "Fürstinnen der Amazonen", ...DROPPED]) expect(all, left).not.toContain(left);
  });

  it("sets the print's marks: „…“, the long dash and the curved apostrophe", () => {
    expect(all).not.toMatch(/['"–»«›‹]|(?<!\p{L})-|-(?=[.;:!?“])/u);
    expect(all).toContain("„Laß mich dir bleiben“, rief ich, „meine Mutter,");
    expect(all).toContain("Des einen Zahn im Schlund des anderen. —\nSchafft einen Helm mit Wasser!");
  });

  it("makes the errata and the headings, where the keyed text departs from the 1808 print", async () => {
    const { ERRATA, SPEAKERS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    for (const [, right] of ERRATA) expect(all, right).toContain(right.replace(/\n/g, "\n"));
    for (const keyed of ["Sicht sie", "Vergehens", "baut er", "Hetzen", "unsrigem", "klafternhoben", "im Stumm", "zurücke spiegelt", "für der ew’ge", "Leäne!.", "Denn die!"]) {
      expect(all, keyed).not.toContain(keyed);
    }
    for (const sieh of ["Sieh, bei den Göttern des Olymps", "Sieh, dieser Arm, er schwingt", "— Sieh diese Jungfraun"]) expect(all, sieh).toContain(sieh);
    for (const [, opening, printed] of SPEAKERS) expect(all, printed).toContain(`${printed}. ${opening}`);
    expect(all).not.toContain("DIE ERSTE PRIESTERIN UND AMAZONEN");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060]|^\s|\s$| \n|\n |  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "de"), `…${text.slice(-40)}`).toBe(true);
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(TEI))("keeps every word and mark of the speeches, in order, but where an erratum changes one", async () => {
    const { ERRATA, DROPPED } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    let source = sourceText(readFileSync(TEI, "utf8"));
    for (const line of DROPPED) {
      expect(source.split(bare(line)).length - 1, line).toBe(1);
      source = source.replace(bare(line), "");
    }
    let built = all;
    for (const [from, to, only] of ERRATA) {
      // An erratum made only where it is a speech's whole text is undone in the built text, at its speech.
      if (only?.whole) {
        const made = `${only.speaker}. ${to}\n`;
        expect(built.split(made).length - 1, made).toBe(1);
        built = built.replace(made, `${only.speaker}. ${from}\n`);
        continue;
      }
      const [a, b] = [bare(from), bare(to)];
      if (a === b) continue;
      expect(source.includes(a), from).toBe(true);
      source = source.replace(a, b);
    }
    // Each passage names the speaker of each speech it holds, and of the speech it opens inside.
    const words = built
      .split("\n")
      .map((line) => line.replace(HEADING, ""))
      .join("\n");
    expect(bare(words)).toBe(source);
  });
});
