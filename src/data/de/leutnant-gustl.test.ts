// Leutnant Gustl, Arthur Schnitzler (scripts/works/de/leutnant-gustl.mjs): checks the built book file directly
// (public/books/leutnant-gustl.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=leutnant-gustl --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "leutnant-gustl";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string][];
  HEADINGS: string[];
  TEXTGRID: { uri: string; sha256: string };
};

/** The keyed text as the build caches it (the check against the source is skipped without it). */
const TEI = new URL("../../../.cache/textgrid/v3v2.0.xml", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 322;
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

/** The story's letters as the TEI has them, read without the module's reader: the body without its two headings. */
function keyedLetters(tei: string) {
  const body = tei.slice(tei.indexOf("<body"), tei.indexOf("</body>"));
  return letters(
    body
      .replace(/<head\b[\s\S]*?<\/head>/g, "")
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .normalize("NFC"),
  );
}

describe("Leutnant Gustl (leutnant-gustl)", () => {
  it("is one book, the story", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Leutnant Gustl"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Leutnant Gustl",
      englishTitle: "Lieutenant Gustl",
      language: "de",
      author: "Arthur Schnitzler",
      category: "novels",
      // The book of 1901; the story first appeared in the Neue Freie Presse of 25 December 1900.
      yearLabel: "1901",
      credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:v3v2.0" },
    });
    expect(work.description).toMatch(/^Ein Bäckermeister beleidigt den jungen Leutnant Gustl/);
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

  it("opens in the concert, closes in the café, without the headings", () => {
    expect(texts[0].startsWith("Wie lange wird denn das noch dauern? Ich muß auf die Uhr schauen … schickt sich")).toBe(true);
    expect(texts.at(-1)!.endsWith("Ich bin grad’ gut aufgelegt … Dich hau’ ich zu Krenfleisch!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(all).not.toContain("Arthur Schnitzler");
    // The 1922 print sets no dateline under the story.
    expect(all).not.toContain("Reichenau");
  });

  it("starts a passage where the print's one scene break falls, as Gustl wakes", () => {
    // The module marks the passage after the break (`breakBefore`), so that neither review joins it to the one before.
    const k = texts.findIndex((text) => text.startsWith("Was ist denn? — He, Johann, bringen S’ mir ein Glas frisches Wasser"));
    expect(k).toBeGreaterThan(0);
    expect(texts[k - 1].endsWith("Ah, die Luft! — Die wird mir abgeh’n …")).toBe(true);
  });

  it("sets the print's marks: „…“, the long dash, the ellipsis and the curved apostrophe", () => {
    expect(all).not.toMatch(/['"–»«›‹]|\.\.\.|(?<!\p{L})-|-(?=[.;:!?“])/u);
    expect(all).toContain("Damals beim „Grünen Tor“ …");
    expect(all).toContain("die Maretti neulich in der „Madame Sans-Gêne“ — siebenunddreißig Jahr");
    expect(all).toContain("um zwölf der Schlag getroffen.“");
    for (const kept of ["Kopetzky", "Habetswallner", "Krenfleisch", "nicht ganz vergessen“ … — Ah, ich schreib’ ihr lieber gar nicht!"]) expect(all, kept).toContain(kept);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]\uE000-\uF8FF\u0000-\u001F\u2060『』‹›‚‘]|^\s|\s$|  /);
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

  it("makes the errata, where the keyed text departs from the 1922 print", () => {
    for (const read of [
      "aber der frißt mich ja auf, wenn ich ihn",
      "Ja, richtig: Oratorium? Ich hab’ gemeint: Messe. Solche Sachen gehören doch nur in die Kirche. Die Kirche",
      "Bravo! bravo! …",
      "wenn sie meinen Brief bekommt!",
      "aber nervös bin ich gewesen",
      "gerade diese ungeschulten Fechter",
      "Haha! ein schöner Rausch! ein Mordsrausch! ein Selbstmordsrausch!",
      "„Mein liebes Kind, du hast wohl nicht gedacht“ … — Ah, was, Unsinn!",
      "ich habe euch alle immer sehr lieb gehabt, und ich hoffe, du wirst noch einmal glücklich werden",
      "Seine Hoheit in Przemysl gehabt",
      "es ist doch alles bezahlt",
      "Das darf ich mir nicht gefallen lassen!",
      "Wer ist denn heut auf der Wach’?",
      "in der Florianigasse treff’! — was die sagen wird?",
    ]) {
      expect(all, read).toContain(read);
    }
    expect(passageWith("ich an die nicht mehr gedacht")).toContain("ich an die nicht mehr gedacht … mein Lebtag");
    for (const keyed of ["wenig ich ihn", "meinnen", "umgeschulten", "Pzremysl", "G’schichten gemacht hat, wie’s aus war", "Contenance", "Tarock", "bisserl"]) {
      expect(all, keyed).not.toContain(keyed);
    }
  });

  it.skipIf(!existsSync(TEI))("keeps every letter of the story, in order, but where an erratum changes one", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    // The errata that change letters, each made once in the source's letters as the module makes it in the text.
    const source = ERRATA.reduce((out, [from, to]) => {
      const [a, b] = [letters(from), letters(to)];
      if (a === b) return out;
      expect(out.split(a).length - 1, from).toBe(1);
      return out.replace(a, b);
    }, keyedLetters(readFileSync(TEI, "utf8")));
    expect(letters(texts.join(""))).toBe(source);
  });
});
