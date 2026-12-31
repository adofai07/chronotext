// Prinz Friedrich von Homburg, Heinrich von Kleist (scripts/works/de/prinz-friedrich-von-homburg.mjs): checks the built book file directly
// (public/books/prinz-friedrich-von-homburg.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=prinz-friedrich-von-homburg --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "prinz-friedrich-von-homburg";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Errata = [string, string, { speaker?: string; whole?: boolean }?][];
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: Errata;
  DROPPED: string[];
  SPLITS: Record<string, string>;
  SCENES: string[];
};

/** The keyed text as the build caches it (the check against the source is skipped without it). */
const TEI = new URL("../../../.cache/textgrid/r10b.0.xml", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 385;
const ORDINALS = ["Erster", "Zweiter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebenter", "Achter", "Neunter", "Zehnter", "Eilfter"];
const SCENES = [6, 10, 5, 4, 11].flatMap((n, act) => ORDINALS.slice(0, n).map((scene) => `${ORDINALS[act]} Akt, ${scene} Auftritt`));
/** The dedication, on its lines: the address and the poem. */
const ADDRESS = "Ihrer Königlichen Hoheit\nder Prinzessin\nAmalie Marie Anne\nGemahlin des Prinzen Wilhelm von Preußen\nBruders Sr. Majestät des Königs\ngeborne Prinzessin von Hessen-Homburg.";
const POEM = "Gen Himmel schauend greift, im Volksgedränge,\nDer Barde fromm in seine Saiten ein.\nJetzt trösten, jetzt verletzen seine Klänge,\nUnd solcher Antwort kann er sich nicht freun.\nDoch eine denkt er in dem Kreis der Menge,\nDer die Gefühle seiner Brust sich weihn:\nSie hält den Preis in Händen, der ihm falle,\nUnd krönt ihn die, so krönen sie ihn alle.";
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
  // The dedication and the list of characters come before the first scene.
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

describe("Prinz Friedrich von Homburg (prinz-friedrich-von-homburg)", () => {
  it("is one book, the play", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Prinz Friedrich von Homburg"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Prinz Friedrich von Homburg",
      englishTitle: "The Prince of Homburg",
      language: "de",
      author: "Heinrich von Kleist",
      category: "plays-epics",
      format: "play",
      // Tieck's first edition of 1821, and the 1978 edition of the manuscript's text the work is read from.
      yearLabel: "1821 / 1978",
      joiner: "\n",
      credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:r10b.0" },
    });
    expect(work.description).toMatch(/^Der Prinz von Homburg, der vor der Schlacht bei Fehrbellin/);
    expect(work.caution).toBeUndefined();
  });

  it("has the dedication, then the scenes in order, as the manuscript heads them", () => {
    // The second scene of the first act is the prince alone, without a word: it has no passage.
    expect(book.sections).toEqual(["Widmung", ...SCENES.filter((label) => label !== "Erster Akt, Zweiter Auftritt")].map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens with the dedication, the play with Hohenzollern's report, and closes on the call to battle", () => {
    expect(texts[0]).toBe(ADDRESS);
    expect(texts[1]).toBe(POEM);
    expect(texts[2].startsWith("DER GRAF VON HOHENZOLLERN. Der Prinz von Homburg, unser tapfrer Vetter,\nDer an der Reuter Spitze, seit drei Tagen")).toBe(true);
    expect(texts.at(-1)!.endsWith("ALLE. In Staub mit allen Feinden Brandenburgs!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("opens every passage of the play with a speaker's name in capitals, and keeps each line of verse on its own line", async () => {
    const { SPLITS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    for (const text of texts.slice(2)) {
      expect(text, text).toMatch(HEADING);
      for (const line of text.split("\n")) expect(line.trim(), text).toBe(line);
    }
    // The prince's speech the keyed text runs on in the Kurfürstin's has its heading.
    expect(passageWith("Ich habe so\nDir einen Wunsch")).toContain("KURFÜRSTIN. Von ganzem Herzen gern!\nDER PRINZ VON HOMBURG. Ich habe so\nDir einen Wunsch noch schüchtern zu vertraun,");
    for (const line of Object.keys(SPLITS)) expect(all).not.toContain(line);
  });

  it("leaves out the stage directions, the cast list and the settings", async () => {
    const { DROPPED } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    for (const left of ["Szene", "Ein Garten im altfranzösischen Stil", "treten auf", "Pause", "Ein Schauspiel", "General der Reuterei", ...DROPPED]) expect(all, left).not.toContain(left);
  });

  it("sets the prints' marks: „…“, the long dash and the curved apostrophe", () => {
    expect(all).not.toMatch(/['"–»«›‹]|(?<!\p{L})-|-(?=[.;:!?“])/u);
    expect(all).toContain("„Homburg; gegeben, Fehrbellin, am zwölften —“;");
    expect(all).toContain("DER KURFÜRST. So hört ich! — Nun?");
  });

  it("makes the errata, where the keyed text departs from Tieck's and Schmidt's prints", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    for (const [, right] of ERRATA) expect(all, right).toContain(right);
    for (const keyed of ["Schwadroner", "Rechfertigst", "Gustav Karl Hand", "Gesetzt verfiel", "Den Prinz von Homburg", "drückt ihn", "jugendlich durchbrechen", "rechte Seit", "Stellt, auf"]) {
      expect(all, keyed).not.toContain(keyed);
    }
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
    const { ERRATA, DROPPED, SPLITS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    let source = sourceText(readFileSync(TEI, "utf8"));
    // The heading and direction the keyed text runs on in a speech: a heading again in the play, the direction gone.
    for (const line of [...DROPPED, ...Object.keys(SPLITS)]) {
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
