// Die Judenbuche, Annette von Droste-Hülshoff (scripts/works/de/die-judenbuche.mjs): checks the built book file
// directly (public/books/die-judenbuche.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=die-judenbuche --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them (or
// the line break a cut took out), never across a scene break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "die-judenbuche";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  readStory: (source: { text: string; html: string }) => { text: string }[][];
};
type Boilerplate = { stripGutenbergBoilerplate: (raw: string) => string };

/** The Gutenberg files the module pins, as the build caches them (the checks against the source are skipped without them). */
const TEXT = new URL("../../../.cache/gutenberg/45798.txt", import.meta.url);
const HTML = new URL("../../../.cache/web/de/gutenberg/pg45798-images.html", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 417;
/** The parts of the story after the first, each opened by a decorated initial after a wider space. */
const SCENE_BREAKS = 8;
const STAGES = ["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"];
/** The Hebrew inscription the Jews cut into the beech, as the print sets it. */
const INSCRIPTION = "אִם תַּעֲמוֹד בַּמָּקוֹם הַזֶּה יִפְגַּע בָּךְ כַּאֲשֶׁר אַתָּה עָשִׂיתָ לִי";
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
const count = (text: string, mark: string) => text.split(mark).length - 1;

describe("Die Judenbuche (die-judenbuche)", () => {
  it("is one book, the novella", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Die Judenbuche"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Die Judenbuche",
      englishTitle: "The Jew's Beech",
      language: "de",
      author: "Annette von Droste-Hülshoff",
      category: "novels",
      yearLabel: "1842",
    });
    expect(work.description).toBe(
      "Im westfälischen Dorf B. wächst Friedrich Mergel unter Holzfrevlern auf, gerät unter den Einfluss seines Onkels Simon und flieht, als der Jude Aaron erschlagen im Wald gefunden wird; achtundzwanzig Jahre später kehrt er unter falschem Namen zurück und hängt sich an der Buche auf, in die die Juden ihren Fluch geschnitten haben.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("is cited by the five stages of the story, each a fifth of its passages as cut", () => {
    expect(book.sections).toEqual(STAGES.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // Each stage is a fifth of the passages as cut, in order; the reviews join passages only within a stage, so after them
    // the stages hold unequal shares, every one of them some.
    for (let stage = 0; stage < 5; stage++) expect(order).toContain(stage);
  });

  it("opens on Droste's poem and closes on the inscription's German, without the book's matter", () => {
    expect(texts[0].startsWith("Wo ist die Hand so zart, daß ohne Irren\nSie sondern mag beschränkten Hirnes Wirren,\nSo fest, daß ohne Zittern sie den Stein\nMag schleudern auf ein arm verkümmert Sein?\nWer wagt es, eitlen Blutes Drang zu messen,\nZu wägen jedes Wort, das unvergessen\nIn junge Brust die zähen Wurzeln trieb,\nDes Vorurteils geheimen Seelendieb?")).toBe(true);
    // The reviews join the poem's two parts, each line on its own.
    expect(texts[0].endsWith("Des Vorurteils geheimen Seelendieb?\nDu Glücklicher, geboren und gehegt\nIm lichten Raum, von frommer Hand gepflegt,\nLeg hin die Wagschal, nimmer dir erlaubt!\nLaß ruhn den Stein — er trifft dein eignes Haupt!")).toBe(true);
    expect(texts[1].startsWith("Friedrich Mergel, geboren 1738, war der einzige Sohn")).toBe(true);
    expect(texts.at(-1)!.endsWith("Die hebräische Schrift an dem Baume heißt: »Wenn du dich diesem Orte nahest, so wird es dir ergehen, wie du mir getan hast.«")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Tausend", "Unold", "Zeichnungen", "Insel-Verlag", "Spamerschen", "Transkription", "Abbildung"]) expect(all, left).not.toContain(left);
  });

  it("keeps the Hebrew inscription as the print sets it, on a line of its own after the words that announce it", () => {
    const passage = passageWith(INSCRIPTION);
    expect(passage.endsWith(`Am nächsten Morgen stand an der Buche mit dem Beil eingehauen:\n${INSCRIPTION}`)).toBe(true);
    expect(INSCRIPTION.normalize("NFC")).toBe(INSCRIPTION);
  });

  it("sets the carol as verse, and quotes the president's letter and Johannes's account whole", () => {
    expect(passageWith("Ein Kindelein so löbelich")).toContain("über das ganze Dorf zog:\nEin Kindelein so löbelich\nIst uns geboren heute,");
    expect(passageWith("Le vrai n’est pas toujours vraisemblable")).toMatch(/›Le vrai n’est pas toujours vraisemblable; [^]*‹«$/);
    expect(passageWith("Leider ward das Verhör")).toMatch(/^»›Leider ward das Verhör durch die Mittagsstunde unterbrochen/);
    // Johannes's account whole, which the reviews join to the question it answers.
    expect(passageWith("auf dem rechten Wege nach P.«")).toMatch(/^— »Was hat denn Friedrich dir gesagt\?« — »Nichts, als daß wir laufen müßten,[^»]*nach P\.«$/);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=#<>"'ſ¬\uFFFC\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060„“『』「」‚‘]|--|^\s|\s$|  | \n|\n |–/u);
      expect(text, text).not.toMatch(/(?<![\p{L}\p{M}])J[^aeiouäöüy\P{L}]/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but the one that ends on the inscription, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([passageWith(INSCRIPTION)]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(count(text, "›"), text).toBe(count(text, "‹"));
    }
  });

  it.skipIf(!existsSync(TEXT) || !existsSync(HTML))("keeps every letter of the novella, in order, and no passage runs across a scene break", async () => {
    const { stripGutenbergBoilerplate } = await load<Boilerplate>("../../../scripts/lib/gutenberg.mjs");
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const text = stripGutenbergBoilerplate(readFileSync(TEXT, "utf8"));
    const html = readFileSync(HTML, "utf8");
    // The plain-text file itself: from the poem to the inscription's German, less the drawings' places.
    const plain = text.replace(/\r\n?/g, "\n");
    const start = plain.indexOf("Wo ist die Hand so zart");
    const end = plain.indexOf("getan hast.«", start) + "getan hast.«".length;
    expect(letters(all)).toBe(letters(plain.slice(start, end).replace(/\[Illustration\]/g, "")));
    // Each decorated initial opens a passage.
    const story = module.readStory({ text, html });
    expect(story).toHaveLength(SCENE_BREAKS + 1);
    const ends = new Set<number>();
    let at = 0;
    for (const passage of texts) ends.add((at += letters(passage).length));
    let offset = 0;
    for (const scene of story.slice(0, -1)) {
      offset += letters(scene.map((block) => block.text).join("")).length;
      expect(ends.has(offset), "a passage runs across a scene break").toBe(true);
    }
  });
});
