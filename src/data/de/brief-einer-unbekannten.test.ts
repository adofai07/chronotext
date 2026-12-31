// Brief einer Unbekannten, Stefan Zweig (scripts/works/de/brief-einer-unbekannten.mjs): checks the built book file
// directly (public/books/brief-einer-unbekannten.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=brief-einer-unbekannten --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "brief-einer-unbekannten";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Gutenberg = { stripGutenbergBoilerplate: (raw: string) => string };
/** A Gutenberg file without Gutenberg's header and licence, as the build reads it. */
const stripped = async (file: URL) => (await load<Gutenberg>("../../../scripts/lib/gutenberg.mjs")).stripGutenbergBoilerplate(readFileSync(file, "utf8"));
type Module = { default: Record<string, unknown> & { books: { title: string }[] } };
type Amok = { STAGES: string[]; NOVELLEN: string[] };

/** The ebook's plain text as the build caches it (the check against it is skipped without it). */
const TEXT = new URL("../../../.cache/gutenberg/57850.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 337;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Brief einer Unbekannten (brief-einer-unbekannten)", () => {
  it("is one book, the story", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Brief einer Unbekannten"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Brief einer Unbekannten",
      englishTitle: "Letter from an Unknown Woman",
      language: "de",
      author: "Stefan Zweig",
      category: "novels",
      yearLabel: "1922",
    });
    expect(work.description).toMatch(/^An seinem einundvierzigsten Geburtstag liest der Wiener Romanschriftsteller R\. den Brief einer Frau/);
    expect(work.caution).toBeUndefined();
    expect(work.credit).toBeUndefined();
  });

  it("has the five stages of the story, in order, each a fifth of its passages as cut", async () => {
    const { STAGES } = await load<Amok>("../../../scripts/works/de/der-amoklaeufer.mjs");
    expect(book.sections).toEqual(STAGES.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // Each stage is a fifth of the passages as cut, in order; the reviews join passages only within a stage, so after them
    // the stages hold unequal shares, every one of them some.
    for (let stage = 0; stage < 5; stage++) expect(order).toContain(stage);
  });

  it("opens on R.'s return to Vienna and closes on the empty vase, without the book's frame", () => {
    expect(texts[0].startsWith("Als der bekannte Romanschriftsteller R. frühmorgens von dreitägigem erfrischendem Ausflug ins Gebirge")).toBe(true);
    expect(texts.at(-1)!.endsWith("und er dachte an die Unsichtbare körperlos und leidenschaftlich wie an eine ferne Musik.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Frans Masereel", "Unterwelt der Leidenschaften", "Brief einer Unbekannten", "Die Mondscheingasse", "Phantastische Nacht", "Insel-Verlag", "Transkription"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("starts a passage after each of the print's asterisks: before the letter, inside it, and after it", () => {
    // The module marks the passage after a break (`breakBefore`), so that neither review joins it to the one before.
    const letter = texts.findIndex((text) => text.startsWith("„Mein Kind ist gestern gestorben — drei Tage und drei Nächte"));
    expect(letter).toBeGreaterThan(0);
    expect(texts[letter - 1].endsWith("Seine Neugier war plötzlich wach. Und er begann zu lesen:")).toBe(true);
    const again = texts.findIndex((text) => text.startsWith("Mein Kind ist gestern nacht gestorben"));
    expect(again).toBeGreaterThan(letter);
    const after = texts.findIndex((text) => text.startsWith("Er legte den Brief aus den zitternden Händen."));
    expect(texts[after - 1].endsWith("ich liebe Dich, ich liebe Dich ... lebe wohl ...")).toBe(true);
    expect(all).not.toMatch(/(^|\s)\*(\s|$)/);
  });

  it("closes and reopens the letter's quotation where a passage cuts its first paragraph", () => {
    expect(texts.find((text) => text.startsWith("„Mein Kind ist gestern gestorben"))!.endsWith("“")).toBe(true);
    expect(passageWith("den ich immer geliebt.")).toMatch(/^„.*den ich immer geliebt\.“$/s);
    // The paragraphs after it open outside any quotation, as the print sets them.
    expect(passageWith("Ich habe die fünfte Kerze genommen")).toMatch(/^Ich habe die fünfte Kerze genommen/);
    expect(all).toContain("„Danke vielmals, Fräulein.“");
  });

  it("keeps the print's marks and the transcribers' one correction in the story", () => {
    expect(all).not.toMatch(/['"–»«›‹]|--/);
    expect(all).toContain("ah, sie wissen es nicht, die Frauen, die ihrem Mann, dem zärtlich wartenden, in seinem Hause Kinder schenken");
    expect(all).toContain("„Dir, der Du mich nie gekannt“, stand oben als Anruf, als Überschrift.");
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

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(TEXT))("keeps every word of the story, in order, as the ebook's plain text has it", async () => {
    const { NOVELLEN } = await load<Amok>("../../../scripts/works/de/der-amoklaeufer.mjs");
    const plain = await stripped(TEXT);
    // The story: from under its heading to the next Novelle's.
    const from = plain.indexOf(`${NOVELLEN[3]}\n`);
    const to = plain.indexOf(`${NOVELLEN[4]}\n`, from);
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    expect(letters(texts.join(""))).toBe(letters(plain.slice(from + NOVELLEN[3].length, to)));
  });
});
