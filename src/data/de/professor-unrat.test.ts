// Professor Unrat, Heinrich Mann (scripts/works/de/professor-unrat.mjs): checks the built book file directly
// (public/books/professor-unrat.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=professor-unrat --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "professor-unrat";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Scenes = { label: string; scenes: unknown[][] }[];
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string, number?][];
  readUnrat: (text: string) => Scenes;
};

/** The Gutenberg file the module pins, as the build caches it (the checks against it are skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/35264.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1643;
/** The seventeen chapters, which the print heads "I" to "XVII". */
const NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII"];
const LABELS = NUMERALS.map((_, i) => String(i + 1));
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Professor Unrat (professor-unrat)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Professor Unrat"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Professor Unrat",
      englishTitle: "Professor Unrat (The Blue Angel)",
      language: "de",
      author: "Heinrich Mann",
      category: "novels",
      yearLabel: "1905",
    });
    expect(work.description).toMatch(/^Der Gymnasialprofessor Raat, den die ganze Stadt Unrat nennt/);
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the seventeen chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(new Set(order).size).toBe(LABELS.length);
  });

  it("opens on the name the school gives Raat and closes as he is driven off into the dark, without the book's matter", () => {
    expect(texts[0].startsWith("Da er Raat hieß, nannte die ganze Schule ihn Unrat. Nichts konnte einfacher und natürlicher sein.")).toBe(true);
    expect(texts.at(-1)!.endsWith("gelangte kopfüber auf das Polster neben der Künstlerin Fröhlich und in Dunkel.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The transcribers' notes, the title page and the printer's line.
    for (const left of ["Anmerkungen zur Transkription", "Im folgenden werden", "Druckfehler", "Das Ende eines Tyrannen", "Kurt Wolff", "Haberland", "siebentes Tausend"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the text clean, with the print's dashes and apostrophes: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]'"–„“‚‘\u00A0\u2060『』「」\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| {2}| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
    expect(passageWith("nachfliegendes Stück Schmutz")).toContain("ein ihm nachfliegendes Stück Schmutz — und erkannte Kieselack.");
    for (const kept of ["»O Gott, ich fall’ rein.«", "ein μὲν ... δὲ νῦν herauslesen ließ", "es war ein Neger!", "Blauen Engel", "»nichts beweisen«"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("sets the verse the print indents on lines of their own", () => {
    expect(passageWith("Es waren drei Gebete")).toContain("Schließlich stand dort oben zu lesen:\n»Johanna: Es waren drei Gebete, die du tatst;\nGib wohl acht, Dauphin, ob ich sie dir nenne!«");
    expect(passageWith("Stolz weht die Flagge")).toContain("»Stolz weht die Flagge schwarz weiß rot\nVon unsres Schiffes Mast,\nDem Feinde Weh, der sie bedroht,\nDer diese Farben haßt!«\nDie Künstlerin Fröhlich sagte:");
  });

  it("ends every passage on a sentence, with its guillemets paired, the single ones too", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(count(text, /›/g), text).toBe(count(text, /‹/g));
    }
  });

  it("takes the transcribers' corrections of the print's misprints, but keeps its own spelling of Hoffahrt", () => {
    expect(all).toContain("Und statt seiner anfänglichen Hoffahrt");
    for (const read of ["lichterloh auf", "Frisiermantel und klopfte", "Das Korsett war in Ordnung", "wegsteigen", "grünseidenen", "zusammen zu wohnen pflegst", "Hünengrab; eher", "Stadttheater, und Unrat"]) {
      expect(all, read).toContain(read);
    }
  });

  it.skipIf(!existsSync(FILE))("parts each chapter into its scenes at the print's rows of asterisks", async () => {
    const { readUnrat } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const chapters = readUnrat(readFileSync(FILE, "utf8"));
    expect(chapters.map((chapter) => chapter.label)).toEqual(LABELS);
    expect(chapters.map((chapter) => chapter.scenes.length)).toEqual([3, 2, 2, 3, 3, 3, 2, 2, 2, 3, 4, 5, 4, 3, 2, 3, 3]);
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novel, in order, but where an erratum changes one", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const lines = readFileSync(FILE, "utf8").replace(/\r/g, "").split("\n");
    const from = lines.findIndex((line) => line.trim() === "I");
    const to = lines.findIndex((line) => line.startsWith("  [ Im folgenden werden alle geänderten Textzeilen"));
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    const body = lines.slice(from, to).filter((line) => !NUMERALS.includes(line.trim()));
    const source = ERRATA.reduce((out, [was, read]) => {
      const [a, b] = [letters(was), letters(read)];
      if (a === b) return out;
      expect(out.split(a).length - 1, was).toBe(1);
      return out.replace(a, b);
    }, letters(body.join("\n")));
    expect(letters(texts.join(""))).toBe(source);
  });
});
