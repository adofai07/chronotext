// Hyperion oder der Eremit in Griechenland, Friedrich Hölderlin (scripts/works/de/hyperion.mjs): checks the built book
// file directly (public/books/hyperion.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=hyperion --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a letter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "hyperion";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: { title: string; revid: number }[];
  VOLUMES: { title: string; first: number; errata: [string, string, number?][] }[];
  CUT_LIMIT: number;
};
type Dump = { wsPage: (title: string, options: { revid: number }) => Promise<{ text: string }> };

/** The dump's index as the build caches it (the check against the source is skipped without it). */
const INDEX = new URL("../../../.cache/wsdump/dewikisource-20261201-pages-articles-multistream-index.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1192;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * A page's letters as de.wikisource has them, read without the module's reader: its text without the header box, the
 * notes and the "Anmerkungen" section, the templates' names and the headings (the books', the letters', the Vorrede's
 * and the "Fortsezung."), with the print's spelling of the long s and of the capitals that open a word.
 */
function pageLetters(wikitext: string) {
  return letters(
    printed(wikitext)
      .replace(/\{\{Textdaten[\s\S]*?\n\|?\}\}/, "")
      .replace(/<ref>[\s\S]*?<\/ref>/g, "")
      .replace(/==\s*Anmerkungen \(Wikisource\)\s*==[\s\S]*$/, "")
      .replace(/\{\{[Rr]eferences[^}]*\}\}/g, "")
      .replace(/\{\{SperrSchrift\|Fortsezung\}\}/g, "")
      .replace(/\{\{Seite\|[^}]*\}\}/g, "")
      .replace(/'''(?:Erstes Buch|Zweites Buch|Vorrede|Fortsezung|HYPERION AN BELLARMIN|HYPERION AN DIOTIMA|DIOTIMA AN HYPERION)\.?'''/g, "")
      .replace(/<[^>]+>|\{\{(?:idt|Idt|SperrSchrift|Polytonisch|center|Center)\|?/g, "")
      .replace(/\[\[Kategorie:[^\]]*\]\]|\{\{SORTIERUNG:[^}]*\}\}/g, "")
      .replace(/width="100%" valign="top" style="[^"]*"/g, "")
      .normalize("NFC"),
  );
}

/** The print's spelling of the long s and of the capitals that open a word, as the module sets them. */
const printed = (text: string) => text.replace(/ß/g, "ss").replace(/(?<!\p{L})([ÄÖÜ])(?=\p{Ll})/gu, (_, capital: string) => ({ Ä: "Ae", Ö: "Oe", Ü: "Ue" })[capital] ?? capital);

describe("Hyperion (hyperion)", () => {
  it("is two books, the volumes of 1797 and 1799", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Erster Band", "Zweiter Band"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Hyperion oder der Eremit in Griechenland",
      englishTitle: "Hyperion, or the Hermit in Greece",
      language: "de",
      author: "Friedrich Hölderlin",
      category: "novels",
      yearLabel: "1797–1799",
    });
    expect(work.description).toMatch(/^Der junge Grieche Hyperion erzählt seinem Freund Bellarmin in Briefen/);
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the Vorrede and the sixty letters, each labelled with its book, its place and its heading", () => {
    expect(book.sections).toHaveLength(61);
    expect(book.sections[0]).toEqual([0, "Vorrede"]);
    const labels = book.sections.slice(1).map(([, label]) => label);
    for (const label of labels) expect(label).toMatch(/^(Erstes|Zweites) Buch, \d+\. Brief, (Hyperion an Bellarmin|Hyperion an Diotima|Diotima an Hyperion)$/);
    expect(book.sections.filter(([b]) => b === 0)).toHaveLength(31);
    expect(book.sections[1]).toEqual([0, "Erstes Buch, 1. Brief, Hyperion an Bellarmin"]);
    expect(book.sections[12]).toEqual([0, "Zweites Buch, 1. Brief, Hyperion an Bellarmin"]);
    expect(book.sections[31]).toEqual([1, "Erstes Buch, 1. Brief, Hyperion an Bellarmin"]);
    expect(book.sections).toContainEqual([1, "Erstes Buch, 13. Brief, Diotima an Hyperion"]);
    expect(book.sections.at(-1)).toEqual([1, "Zweites Buch, 8. Brief, Hyperion an Bellarmin"]);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens with the Vorrede and closes on the soliloquy's end, without the title pages, the mottoes or the notes", () => {
    expect(texts[0].startsWith("Ich verspräche gerne diesem Buche die Liebe der Deutschen.")).toBe(true);
    expect(texts.at(-1)).toBe("„Es scheiden und kehren im Herzen die Adern und einiges, ewiges, glühendes Leben ist Alles.“ So dacht’ ich. Nächstens mehr.");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Non coerceri", "Sophokles", "Cotta", "scandalisiren", "Im Jahr 1770", "zu korrigieren", "Anmerkungen", "Fortsezung", "HYPERION"]) expect(all, left).not.toContain(left);
  });

  it("sets the print's typography: ss for the long s, Ae for Ä, the long dash, the curved apostrophe, „…“", () => {
    expect(all).not.toMatch(/[ß´'»«–]|(?<!\p{L})[ÄÖÜ]\p{Ll}|(?<=\s)-(?=\s)/u);
    for (const kept of ["Wildniss", "Aether", "Ueberfluss", "Aeusserste", "wär’ ich ein Jahrtausend früher", "jezt", "seyn", "giebt", "Schiksaal", "Rükkehr"]) expect(all, kept).toContain(kept);
    expect(passageWith("O hätt’ ich doch nie gehandelt!")).toContain("wär’ ich reicher! —");
    expect(passageWith("Man hörte selten ein „wie schön!“ aus ihrem Munde")).toBeTruthy();
  });

  it("opens each paragraph of the last letter's soliloquy with „, as the print does", () => {
    for (const opening of ["„O du, so dacht’ ich, mit deinen Göttern, Natur!", "„Wie lang ists, dass sie dich entbehren?", "„Es fallen die Menschen, wie faule Früchte", "„Ihr Quellen der Erd’!", "„Auch wir, auch wir sind nicht geschieden", "„O Seele! Seele! Schönheit der Welt!", "„Wie der Zwist der Liebenden"]) {
      expect(passageWith(opening).startsWith(opening), opening).toBe(true);
    }
  });

  it("sets Hyperion's song as verse, each line a line and the stanzas apart, and nothing else so", () => {
    const stanzas = [
      "Ihr wandelt droben im Licht\nAuf weichem Boden, seelige Genien!\nGlänzende Götterlüfte\nRühren euch leicht,\nWie die Finger der Künstlerin\nHeilige Saiten.",
      "Schiksaallos, wie der schlafende\nSäugling, athmen die Himmlischen;\nKeusch bewahrt\nIn bescheidener Knospe,\nBlühet ewig\nIhnen der Geist,\nUnd die seeligen Augen\nBliken in stiller\nEwiger Klarheit.",
      "Doch uns ist gegeben,\nAuf keiner Stätte zu ruhn,\nEs schwinden, es fallen\nDie leidenden Menschen\nBlindlings von einer\nStunde zur andern,\nWie Wasser von Klippe\nZu Klippe geworfen,\nJahr lang ins Ungewisse hinab.",
    ];
    // The reviews join the first two stanzas, a blank line between them, to the sentence that introduces the song.
    const intro = "Ich wollte mich stärken, ich nahm mein längstvergessenes Lautenspiel hervor, um mir ein Schiksaalslied zu singen, das ich einst in glüklicher unverständiger Jugend meinem Adamas nachgesprochen.";
    expect(texts.filter((text) => text.includes("\n"))).toEqual([`${intro}\n${stanzas[0]}\n\n${stanzas[1]}`, stanzas[2]]);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2015『』]|^\s|\s$|  | \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends its passages on a sentence but for a few long periods, with the quotation marks paired", async () => {
    const { CUT_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    // A share of the passages as cut, as the corpus tests take it: the reviews' merges make the passages fewer.
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it("makes the errata, where de.wikisource departs from the print", () => {
    for (const read of [
      "den erbeuteten Reichthum aller Zonen",
      "unter den Steinhaufen des Alterthums",
      "gieb mir einen Segen, mein Vater!",
      "aus der inneren rauhen Hülse",
      "dass Du der Schuldigere",
      "Wie bist Du denn so wortarm geworden?",
      "das sind nur Sterne",
      "O ewiges Irrsal!",
      "das geistige Wehen",
      "Wie die Woge des Oceans",
      "das Göttliche ἑν διαφερον ἑαυτω",
      "der Wehmuth stiller Thau",
      "Jezt kam ein Bote",
      "was ist die Trennung?",
      "Er dämmerte mir wunderbar",
      "dumpf und harmonienlos",
      "die Kinder trift die Nemesis nicht",
      "und er sah wehmüthig mich an",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const keyed of ["Reichtum aller", "Seegen, mein Vater", "Wooge des Oceans", "Irrsaal!", "Wehmut ", "Jetzt kam", "ist denn Trennung", "harmonielos"]) expect(all, keyed).not.toContain(keyed);
  });

  it.skipIf(!existsSync(INDEX))("keeps every letter of the work, in order, but where an erratum changes one", async () => {
    const { wsPage } = await load<Dump>("../../../scripts/lib/sources/wsdump.mjs");
    const { PAGES, VOLUMES } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const source: string[] = [];
    for (const page of PAGES) source.push(pageLetters((await wsPage(page.title, { revid: page.revid })).text));
    const read = VOLUMES.flatMap((volume) => volume.errata).reduce((out, [from, to]) => {
      const [a, b] = [letters(printed(from)), letters(printed(to))];
      if (a === b) return out;
      expect(out.split(a).length - 1, from).toBe(1);
      return out.replace(a, b);
    }, source.join(""));
    expect(letters(texts.join(""))).toBe(read);
  });
});
