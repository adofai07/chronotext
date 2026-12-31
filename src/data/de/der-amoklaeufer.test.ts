// Der Amokläufer, Stefan Zweig (scripts/works/de/der-amoklaeufer.mjs): checks the built book file directly
// (public/books/der-amoklaeufer.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=der-amoklaeufer --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "der-amoklaeufer";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Gutenberg = { stripGutenbergBoilerplate: (raw: string) => string };
/** A Gutenberg file without Gutenberg's header and licence, as the build reads it. */
const stripped = async (file: URL) => (await load<Gutenberg>("../../../scripts/lib/gutenberg.mjs")).stripGutenbergBoilerplate(readFileSync(file, "utf8"));
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; STAGES: string[]; NOVELLEN: string[]; INNER: [string, string][] };

/** The ebook's plain text as the build caches it (the check against it is skipped without it). */
const TEXT = new URL("../../../.cache/gutenberg/57850.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 420;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Der Amokläufer (der-amoklaeufer)", () => {
  it("is one book, the story", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Der Amokläufer"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Der Amokläufer",
      englishTitle: "Amok",
      language: "de",
      author: "Stefan Zweig",
      category: "novels",
      yearLabel: "1922",
    });
    expect(work.description).toMatch(/^Auf der Überfahrt von Kalkutta nach Europa erzählt ein Arzt/);
    expect(work.caution).toBeUndefined();
    expect(work.credit).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the five stages of the story, in order, each a fifth of its passages as cut", async () => {
    const { STAGES } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(STAGES).toEqual(["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"]);
    expect(book.sections).toEqual(STAGES.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // Each stage is a fifth of the passages as cut, in order; the reviews join passages only within a stage, so after them
    // the stages hold unequal shares, every one of them some.
    for (let stage = 0; stage < 5; stage++) expect(order).toContain(stage);
  });

  it("opens on the accident at Naples and closes on the drowned man's face, without the book's frame", () => {
    expect(texts[0].startsWith("Im März des Jahres 1912 ereignete sich im Hafen von Neapel")).toBe(true);
    expect(texts.at(-1)!.endsWith("als starre plötzlich hinter dem papierenen Blatt das mondweiße Antlitz mit den glitzernden Brillengläsern mir noch einmal gespenstisch entgegen.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Frans Masereel", "Unterwelt der Leidenschaften", "Der Amokläufer", "Insel-Verlag", "Tausend", "Die Frau und die Landschaft", "Inhalt", "Transkription", "Bibliographischen"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("starts a passage after each of the print's asterisks", () => {
    // The module marks the passage after a break (`breakBefore`), so that neither review joins it to the one before.
    const k = texts.findIndex((text) => text.startsWith("Als ich in der Schiffsagentur von Kalkutta einen Platz"));
    expect(k).toBeGreaterThan(0);
    expect(texts[k - 1].endsWith("das jener seltsamen Episode unmittelbar vorausging.")).toBe(true);
    const d = texts.findIndex((text) => text.startsWith("Die Stimme zögert einen Augenblick."));
    expect(d).toBeGreaterThan(0);
    expect(texts[d - 1]).toBe("„„Nein ... das ist nicht nötig ... ich habe volle Gewißheit über meinen Zustand.““");
    expect(all).not.toMatch(/(^|\s)\*(\s|$)/);
  });

  it("closes and reopens the doctor's tale where a passage cuts it, and keeps the lady's words inside it", () => {
    // The tale opens with „ at a paragraph's start and closes with “ paragraphs later; a passage that holds its close
    // reopens it, one that holds its open closes it.
    expect(passageWith("Gewißheit über meinen Zustand")).toMatch(/^„„Nein/);
    expect(passageWith("Ach, Sie protestieren")).toMatch(/^Ich mußte irgendeine Bewegung gemacht haben, denn er unterbrach sich\. „Ach, Sie protestieren .*vor sieben Jahren\.“$/s);
    expect(passageWith("Was träumte ich da nicht alles")).toMatch(/^„Was träumte ich da nicht alles/);
    expect(passageWith("Education sentimentale")).toContain("die ‚Education sentimentale‘ ...");
    expect(all).toContain("„Oceania“");
  });

  it("keeps the print's marks and the transcribers' one correction in the story", () => {
    expect(all).not.toMatch(/['"–»«›‹]|--/);
    expect(all).toContain("den Sarg mit den Trägern und dem Gatten, die ihn gemeinsam niederhißten");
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
      expect(text, text).not.toMatch(/[_=*|{}<>[\]\uE000-\uF8FF\u0000-\u001F\u2060『』]|^\s|\s$| {2}/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends its passages on a sentence but for two periods cut at a comma, with their quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(0.005);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(TEXT))("keeps every word of the story, in order, as the ebook's plain text has it", async () => {
    const { NOVELLEN } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const plain = await stripped(TEXT);
    // The story: from under its heading to the next Novelle's.
    const from = plain.indexOf(`${NOVELLEN[0]}\n`);
    const to = plain.indexOf(`${NOVELLEN[1]}\n`, from);
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    expect(letters(texts.join(""))).toBe(letters(plain.slice(from + NOVELLEN[0].length, to).replace(/_/g, "")));
  });
});
