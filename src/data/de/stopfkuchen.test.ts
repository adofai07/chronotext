// Stopfkuchen, Wilhelm Raabe (scripts/works/de/stopfkuchen.mjs): checks the built book file directly
// (public/books/stopfkuchen.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=stopfkuchen --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them (or
// the line break a cut took out), never across a scene break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "stopfkuchen";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  DTA_DIR: string;
  MOTTO: string;
  TEI_FIXES: [string, string][];
  ERRATA: [string, string, number?][];
  readStory: (xml: string) => { text: string }[][];
};
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1261;
/** The asterisms that part Eduard's sittings. */
const SCENE_BREAKS = 31;
const STAGES = ["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Stopfkuchen (stopfkuchen)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Stopfkuchen"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Stopfkuchen",
      englishTitle: "Tubby Schaumann",
      language: "de",
      author: "Wilhelm Raabe",
      category: "novels",
      yearLabel: "1891",
    });
    expect(work.description).toBe(
      "Auf der Rückfahrt nach Südafrika schreibt Eduard auf, wie er in der Heimat seinen dicken Schulfreund Heinrich Schaumann, genannt Stopfkuchen, auf der verrufenen Roten Schanze besuchte und von ihm erfuhr, dass nicht der verfemte Bauer Quakatz den Viehhändler Kienbaum erschlagen hatte, sondern der Landbriefträger Störzer.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/raabe_stopfkuchen_1891" });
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

  it("opens on the line over the first page and closes on the children's question, without the book's matter", () => {
    expect(texts[0].startsWith("Wieder an Bord! —\nEs liegt mir daran, gleich in den ersten Zeilen dieser Niederschrift zu beweisen oder darzuthun, daß ich noch zu den Gebildeten mich zählen darf.")).toBe(true);
    expect(texts.at(-1)!.endsWith("Dir an den Rockschößen: „Vader, wat hebt gij uns mitgebracht uit het Vaderland, aus dem Deutschland?“")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Ende.", "Setzerinnen", "Buchdruckerei", "Uebersetzung ist vorbehalten", "Otto Janke"]) expect(all, left).not.toContain(left);
  });

  it("fills the torn foot of p. 283 from the second copy, and makes the errata", () => {
    expect(passageWith("auch auf Deck stieg")).toContain(
      "Als ich dann auch auf Deck stieg, um mit den Anderen den Tafelberg aus dem Meer aufsteigen zu sehen, und als wirklich ein blaues Wölkchen am Horizont vom Schiffsvolk für den berühmten Berg erklärt wurde, mußte ich mich doch an die Stirn greifen und fragen: „Eduard, wie ist denn das? Du bist wieder hier?“ — — — —",
    );
    for (const read of [
      "auf die Lateinschule?‘ — ‚J, j, j, ja, Herr Quakatz.‘",
      "Finsterniß stellen: „Wer hatte eigentlich das Recht",
      "„Komm, Eduard,“ sagt Störzer, „wir wollen",
      "auf meinem —‘“",
      "und Alles diesem Zweck erspart. Wie kam er drauf?",
      "dieser erhabene Siebenjährige-Kriegs-Heros",
      "Stopf — bester Freund",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const kept of ["Thür", "todt", "Brod", "blos", "Vervehmung", "Isotheren! Isothermen!", "seinem bestem Jugendfreund", "Letzeren", "J, j, j, ja"]) expect(all, kept).toContain(kept);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*"'ſ¬\u0364\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060『』「」»«‛]|^\s|\s$|  | \n|\n | [;:!?]|–/u);
      expect(text, text).not.toMatch(/(?<![\p{L}\p{M}])J[^aeiouäöüy\P{L}]/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its quotation marks paired, and its single marks but where Kienbaum's greeting is cut", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
    const unpaired = texts.filter((text) => (text.match(/‚/g) ?? []).length !== (text.match(/‘/g) ?? []).length);
    expect(unpaired).toHaveLength(2);
    expect(unpaired[0].startsWith("„‚Ihr Herr Schwiegervater und er haben sich nicht mehr im Papenbusch getroffen")).toBe(true);
    expect(unpaired[1].startsWith("„‚Na, sitzt er wieder und brütet Anderen die Eier aus?")).toBe(true);
  });

  it.skipIf(!existsSync(ZIP))("keeps every letter of the novel, in order, and no passage runs across a scene break", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const xml = await dtaTei("kernBelletristik", module.DTA_DIR);
    let fixed = xml;
    for (const [from, to] of module.TEI_FIXES) fixed = fixed.replace(from, to);
    // The TEI read without the DTA helper: the body (its heading, the line over the first page, among it), without the
    // running heads, signatures and the line "Ende.", the DTA's corrections taken, ſ as the module writes it.
    let expected = letters(
      fixed
        .slice(fixed.indexOf("<body>"), fixed.indexOf("</body>"))
        .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
        .replace(/<p><hi rendition="#g">Ende<\/hi>\.<\/p>/, "")
        .replace(/<choice><sic>[\s\S]*?<\/sic>(?:<corr>([\s\S]*?)<\/corr>|<corr\/>)<\/choice>/g, (_, corr = "") => corr)
        .replace(/<[^>]+>/g, "")
        .replace(/ſ/g, "s")
        .normalize("NFC"),
    );
    for (const [from, to, times = 1] of module.ERRATA) {
      if (letters(from) === letters(to)) continue;
      expect(expected.split(letters(from)).length - 1, from).toBe(times);
      expected = expected.replaceAll(letters(from), letters(to));
    }
    expect(letters(texts.join(""))).toBe(expected);
    // Each asterism falls between two passages.
    const story = module.readStory(xml);
    expect(story).toHaveLength(SCENE_BREAKS + 1);
    const ends = new Set<number>();
    let at = 0;
    for (const text of texts) ends.add((at += letters(text).length));
    let offset = 0;
    for (const scene of story.slice(0, -1)) {
      offset += letters(scene.map(({ text }) => text).join("")).length;
      expect(ends.has(offset), "a passage runs across a scene break").toBe(true);
    }
  });
});
