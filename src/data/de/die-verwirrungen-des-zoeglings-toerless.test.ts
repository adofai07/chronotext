// Die Verwirrungen des Zöglings Törleß, Robert Musil (scripts/works/de/die-verwirrungen-des-zoeglings-toerless.mjs):
// checks the built book file directly (public/books/die-verwirrungen-des-zoeglings-toerless.json), so it runs before the
// work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=die-verwirrungen-des-zoeglings-toerless --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "die-verwirrungen-des-zoeglings-toerless";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Scenes = { label: string; scenes: unknown[][] }[];
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string, number?][];
  readToerless: (text: string) => Scenes;
};

/** The Gutenberg file the module pins, as the build caches it (the checks against it are skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/34717.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1368;
/** The five stages of the novel, which has no parts of its own. */
const LABELS = ["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Die Verwirrungen des Zöglings Törleß (die-verwirrungen-des-zoeglings-toerless)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Die Verwirrungen des Zöglings Törleß"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Die Verwirrungen des Zöglings Törleß",
      englishTitle: "The Confusions of Young Törless",
      language: "de",
      author: "Robert Musil",
      category: "novels",
      yearLabel: "1906",
    });
    expect(work.description).toMatch(/^Im Konvikt einer kleinen Stadt im Osten der Monarchie sieht der junge Törleß zu/);
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the five stages of the story, in order, each a fifth of its passages as cut", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // Each stage is a fifth of the passages as cut, in order; the reviews join passages only within a stage, so after them
    // the stages hold unequal shares, every one of them some.
    for (let stage = 0; stage < 5; stage++) expect(order).toContain(stage);
  });

  it("opens at the little station and closes on the scent of his mother's waist, without the book's matter", () => {
    expect(texts[0].startsWith("Eine kleine Station an der Strecke, welche nach Rußland führt. Endlos gerade liefen vier parallele Eisenstränge")).toBe(true);
    expect(texts.at(-1)!.endsWith("Und er prüfte den leise parfümierten Geruch, der aus der Taille seiner Mutter aufstieg.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The transcribers' notes and the title page.
    for (const left of ["Anmerkungen zur Transkription", "Im folgenden werden", "Druckfehler", "ROBERT MUSIL", "Wiener Verlag", "Wien und Leipzig", "Produced by"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the text clean, with the print's dashes, apostrophes and Božena's háček: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]'"–„“‚‘\u00A0\u2060『』「」\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| {2}| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
    expect(count(all, /Božena/g)).toBe(36);
    expect(all).not.toContain("Bozena");
    for (const kept of ["Törleß’ Schweigsamkeit", "»Aber halt’s ...«", "Mutter?..", "»Wonach?!!......", "Beineberg", "Reiting", "Basini", "die Quadratwurzel aus negativ Eins"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("sets the single quotation marks as the print's ›…‹ and closes and reopens them where a passage cuts one", () => {
    expect(passageWith("›Mutter?.. Mutter?‹ sagte er drauf")).toContain("›Mutter?.. Mutter?‹ sagte er drauf, ›was ist das? Das existiert jetzt nicht. Das habe ich zu Hause gelassen, bevor ich zu dir ging‹ ...");
    expect(passageWith("›Ich bin ein Tier")).toContain("›Ich bin ein Tier ein diebisches Tier, euer diebisches, schweinisches Tier!‹«");
    expect(all).toContain("sondern sie ›fallen uns ein‹, fallen in uns hinein wie Steine.");
    // Törleß's note to Basini, cut into three passages, which the reviews join again: the marks the cuts added go.
    expect(passageWith("Sie werden dich morgen")).toMatch(
      /darauf: ›Sie werden dich morgen der Klasse ausliefern, und es steht dir Fürchterliches bevor\. Der einzige Ausweg [^‹›]* Schiebe alles auf R\. und B\. und schweige von mir\. Du siehst, daß ich dich retten will\.‹ Diesen Zettel/,
    );
  });

  it("ends every passage on a sentence, with its guillemets paired, the single ones too", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(count(text, /›/g), text).toBe(count(text, /‹/g));
    }
  });

  it("takes the transcribers' corrections of the print's misprints", () => {
    for (const read of ["einen besonderen Vorzug des Prinzen", "die Hacken zusammen", "das Zuzweiensein", "fürs Leben angehörten", "ohne Ende und Übersicht", "»Übrigens interessiert", "Er fühlte selbst, daß er schlecht"]) {
      expect(all, read).toContain(read);
    }
  });

  it.skipIf(!existsSync(FILE))("parts the novel into its scenes at the print's rows of dashes and wider spaces", async () => {
    const { readToerless } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const [novel, ...rest] = readToerless(readFileSync(FILE, "utf8"));
    expect(rest).toEqual([]);
    expect(novel.scenes).toHaveLength(63);
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novel, in order, but where an erratum changes one", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const lines = readFileSync(FILE, "utf8").replace(/\r/g, "").split("\n");
    const from = lines.findIndex((line) => line.trim() === "Eine kleine Station an der Strecke, welche nach Rußland führt.");
    const to = lines.findIndex((line) => line.startsWith("  [ Im folgenden werden alle geänderten Textzeilen"));
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    const source = ERRATA.reduce((out, [was, read, times = 1]) => {
      const [a, b] = [letters(was), letters(read)];
      if (a === b) return out;
      expect(out.split(a).length - 1, was).toBe(times);
      return out.replaceAll(a, b);
    }, letters(lines.slice(from, to).join("\n")));
    expect(letters(texts.join(""))).toBe(source);
  });
});
