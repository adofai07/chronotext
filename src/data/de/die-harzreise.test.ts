// Die Harzreise, Heinrich Heine (scripts/works/de/die-harzreise.mjs): checks the built book file directly
// (public/books/die-harzreise.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=die-harzreise --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "die-harzreise";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Scenes = { label: string; scenes: unknown[][] }[];
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string, number?][];
  CUT_LIMIT: number;
  START_LIMIT: number;
  readHarzreise: (text: string) => Scenes;
};

/** The Gutenberg file the module pins, as the build caches it (the checks against it are skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/24249.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 503;
/** The passages as cut that end inside a sentence: Heine's periods longer than a card, cut at a comma. */
const CUT = 7;
/** The passages as cut that open in lower case: the clauses of those periods, cut after a ; or : or a comma. */
const LOWER = 12;
/** The five stages of the journey, which the book does not part. */
const LABELS = ["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Die Harzreise (die-harzreise)", () => {
  it("is one book", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Die Harzreise"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Die Harzreise",
      englishTitle: "The Harz Journey",
      language: "de",
      author: "Heinrich Heine",
      category: "memoirs-letters",
      yearLabel: "1826",
    });
    expect(work.description).toMatch(/^Im Herbst 1824 wandert der Göttinger Student/);
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the five stages of the journey, in order, each a fifth of its passages as cut", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // Each stage is a fifth of the passages as cut, in order; the reviews join passages only within a stage, so after them
    // the stages hold unequal shares, every one of them some.
    for (let stage = 0; stage < 5; stage++) expect(order).toContain(stage);
  });

  it("opens on the poem of the black coats and closes on the first of May, without the book's matter", () => {
    expect(texts[0].startsWith("Schwarze Röcke, seidne Strümpfe,\nWeiße höfliche Manschetten,\nSanfte Reden, Embrassieren —\nAch, wenn sie nur Herzen hätten!\n\nHerzen in der Brust")).toBe(true);
    expect(texts.at(-1)!.endsWith("der lumpigste Ladenschwengel hat heute das Recht, sentimental zu werden, und dem Dichter wolltest du es verwehren?")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The title page and the "Ende." under the text.
    for (const left of ["Strodtmann", "Lachmann", "Reclam", "Handexemplar", "Produced by"]) expect(all, left).not.toContain(left);
    expect(all).not.toMatch(/Ende\.$/);
  });

  it("keeps the text clean, in the print's spelling and with its dashes and apostrophes: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_=|{}<>[\]'"–„“‚‘\u00A0\u2060『』「」\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| {2}| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
    // The only asterisks are the print's, for the name of the learned man it leaves out.
    expect(all.replace("der gelehrte ** lag", "")).not.toContain("*");
    for (const kept of ["Die Stadt Göttingen, berühmt durch ihre Würste und Universität", "einen Karcer", "Thüringer u. s. w., die", "in den legibus barbarorum eine Stelle", "la prudence, la timidité, la pitié &c.", "zwei Winkel von 22½ Grad", "ich hab’ mich nicht totgeschossen"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("sets the poems in their lines and stanzas, the parts of the miner's idyll numbered at their heads", () => {
    // The reviews join the poem's stanzas, a blank line between them, and the prose after it, on a line of its own.
    expect(passageWith("Lebet wohl, ihr glatten Säle!")).toContain("Und die stolzen Wolken jagen.\n\nLebet wohl, ihr glatten Säle!\nGlatte Herren! glatte Frauen!\nAuf die Berge will ich steigen,\nLachend auf euch niederschauen.\nDie Stadt Göttingen");
    expect(passageWith("Auf dem Berge steht die Hütte,")).toContain("erlebte folgendes schöne Gedicht:\nI.\nAuf dem Berge steht die Hütte,\nWo der alte Bergmann wohnt;");
    expect(passageWith("Tannenbaum mit grünen Fingern")).toMatch(/^II\.\nTannenbaum mit grünen Fingern\n/);
    expect(passageWith("Still versteckt der Mond sich draußen")).toMatch(/^III\.\nStill versteckt der Mond sich draußen\n/);
  });

  it("ends every passage on a sentence but Heine's longest periods, with its guillemets paired, the single ones too", async () => {
    const { CUT_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    for (const text of cut) expect(text, text).toMatch(/,«?$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(count(text, /›/g), text).toBe(count(text, /‹/g));
    }
    // The single guillemets of the quotation inside the quotation, which the plain text keys as > and <.
    expect(passageWith("Ich betaue dich")).toContain("und sprichst: ›Ich betaue dich mit Tropfen des Himmels.");
    expect(all).toContain("ringsum wird sein Auge im Felde mich suchen, und wird mich nicht finden.‹« — Aber alles übertobte");
  });

  it("opens a passage in lower case only on the clause of a period longer than a card", async () => {
    const { START_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const lower = texts.filter((text) => /^\p{Ll}/u.test(text));
    expect(lower.length).toBeLessThanOrEqual(LOWER);
    expect(lower.length / AS_CUT).toBeLessThan(START_LIMIT);
    expect(passageWith("über die Weenderstraße einherziehen")).toMatch(/^über die Weenderstraße einherziehen, auf den blutigen Wahlstätten der Rasenmühle/);
  });

  it.skipIf(!existsSync(FILE))("parts the closing pages from the journey at the print's row of asterisks", async () => {
    const { readHarzreise } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const [journey, ...rest] = readHarzreise(readFileSync(FILE, "utf8"));
    expect(rest).toEqual([]);
    expect(journey.scenes).toHaveLength(2);
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the book, in order, but where an erratum changes one", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const lines = readFileSync(FILE, "utf8").replace(/\r/g, "").split("\n");
    const from = lines.findIndex((line) => line.trim() === "Schwarze Röcke, seidne Strümpfe,");
    const to = lines.findIndex((line) => line.trim() === "Ende.");
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    const source = ERRATA.reduce((out, [was, read]) => {
      const [a, b] = [letters(was), letters(read)];
      if (a === b) return out;
      expect(out.split(a).length - 1, was).toBe(1);
      return out.replace(a, b);
    }, letters(lines.slice(from, to).join("\n")));
    expect(letters(texts.join(""))).toBe(source);
  });
});
