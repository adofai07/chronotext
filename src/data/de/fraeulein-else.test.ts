// Fräulein Else, Arthur Schnitzler (scripts/works/de/fraeulein-else.mjs): checks the built book file directly
// (public/books/fraeulein-else.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=fraeulein-else --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "fraeulein-else";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Page = { title: string; revid: number };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; PAGE: Page; ERRATA: [string, string][] };
type Dump = { expandWork: (title: string, options: { revid: number }) => Promise<{ wikitext: string }> };

/** The dump's index as the build caches it (the check against the source is skipped without it). */
const INDEX = new URL("../../../.cache/wsdump/dewikisource-20261201-pages-articles-multistream-index.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 846;
/** The five stages of the story. */
const LABELS = ["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * The story's letters as the page's wikitext has them, read without the module's cleaning: the text between
 * {{BlockSatzStart}} and {{BlockSatzEnd}} without the centred and sized lines (the title pages, the "Ende"), from the
 * story's first words on.
 */
function storyLetters(wikitext: string) {
  const text = letters(
    wikitext
      .slice(wikitext.indexOf("{{BlockSatzStart}}"), wikitext.indexOf("{{BlockSatzEnd}}"))
      .replace(/\{\{(?:LineCenterSize|Center)\|[^{}]*\}\}/g, "")
      .replace(/\{\{[^{}]*\}\}/g, "")
      .replace(/<[^>]+>/g, "")
      .normalize("NFC"),
  );
  return text.slice(text.indexOf("DuwillstwirklichnichtmehrweiterspielenElse"));
}

describe("Fräulein Else (fraeulein-else)", () => {
  it("is one book, the story", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Fräulein Else"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Fräulein Else",
      englishTitle: "Fräulein Else",
      language: "de",
      author: "Arthur Schnitzler",
      category: "novels",
      yearLabel: "1924",
    });
    expect(work.description).toMatch(/^Die neunzehnjährige Else soll in einem Hotel in San Martino/);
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

  it("opens on the tennis court, closes as Else falls asleep, without the book's matter", () => {
    expect(texts[0].startsWith("„Du willst wirklich nicht mehr weiterspielen, Else?“ – „Nein, Paul, ich kann nicht mehr.")).toBe(true);
    expect(texts.at(-1)!.endsWith("Ich fliege ... ich träume ... ich schlafe ... ich träu ... träu – ich flie ......")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The title page and its back; the "Ende" under the story.
    for (const left of ["ZSOLNAY", "NOVELLE", "elftes Tausend", "Alle Rechte", "Copyright", "Einbandentwurf"]) expect(all, left).not.toContain(left);
    expect(all).not.toMatch(/Ende$/);
  });

  it("reads the paragraph the bars of Schumann's Carnaval part as one, and sets the print's dashes", () => {
    expect(passageWith("Sie hat es gut. Alle Menschen")).toContain("Sie hat es gut. Alle Menschen haben es gut ... nur ich bin verdammt ...");
    expect(all).toContain("Paul hat mir gesagt – – Ja, wie schaust du denn aus?");
    expect(all).toContain("„Ich bitte Sie, Herr Portier –“");
    expect(all).toContain("Was will er? Was will er –? –");
    expect(all).not.toMatch(/['"—]|(?<!\p{L})-|-(?=[.;:!?“])/u);
    for (const kept of ["Adresse bleibt Fiala", "Veronal", "Dorsday", "Ich hab’ nur so furchtbare Kopfschmerzen gehabt"]) expect(all, kept).toContain(kept);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]\uE000-\uF8FF\u0000-\u001F\u2060『』‹›]|^\s|\s$|  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its quotation marks paired, the single ones too", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      // The letter, the telegrams and the speeches Else remembers, quoted in ‚…‘, are closed and reopened where a
      // passage cuts them, as „…“ are.
      expect((text.match(/‚/g) ?? []).length, text).toBe((text.match(/‘/g) ?? []).length);
    }
    // A cut the reviews join again: the marks it added go, and the letter reads on.
    expect(passageWith("Ich weiß mir nicht zu raten, noch zu helfen.")).toMatch(/^‚Also, kurz und gut, die Sache mit Papa ist akut geworden\. Ich weiß mir nicht zu raten/);
  });

  it("makes the errata, where the transcription departs from the print", () => {
    for (const read of ["Florentinerinnen haben sich so malen lassen.", "Wenn es mich gar gar zu sehr grausen sollte.", "Da säh ich aus wie eine Verrückte.", "Guten Morgen, meine Herren. Öffnen Sie das Tor, Herr Matador."]) {
      expect(all, read).toContain(read);
    }
  });

  it.skipIf(!existsSync(INDEX))("keeps every letter of the story, in order, but where an erratum changes one", async () => {
    const { expandWork } = await load<Dump>("../../../scripts/lib/sources/wsdump.mjs");
    const { PAGE, ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    // The errata that change letters, each made once in the source's letters as the module makes it in the text.
    const source = ERRATA.reduce((out, [from, to]) => {
      const [a, b] = [letters(from), letters(to)];
      if (a === b) return out;
      expect(out.split(a).length - 1, from).toBe(1);
      return out.replace(a, b);
    }, storyLetters((await expandWork(PAGE.title, { revid: PAGE.revid })).wikitext));
    expect(letters(texts.join(""))).toBe(source);
  });
});
