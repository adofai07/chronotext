// The Iliad in Butler's prose (scripts/works/en/iliad.mjs): checks the built book file directly
// (public/books/iliad.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=iliad --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a book
// with a space, up to 650 characters (MERGED_MAX), dropping the quotation marks a cut added.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const work = JSON.parse(readFileSync(new URL("../../../public/books/iliad.json", import.meta.url), "utf8")) as CompactWork;
const texts = work.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

type Meta = { id: string; title: string; author: string; language: string; category: string; yearLabel: string; description: string; books: Array<{ title: string; gutenberg: number }> };
const loadModule = async () => ((await import(/* @vite-ignore */ new URL("../../../scripts/works/en/iliad.mjs", import.meta.url).href)) as { default: Meta }).default;

const BOOKS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV"];

describe("The Iliad (iliad)", () => {
  it("is one book of twenty-four books, about 2,900 passages before the review", () => {
    expect(work.id).toBe("iliad");
    expect(work.books).toEqual(["The Iliad"]);
    expect(work.sections).toEqual(BOOKS.map((n) => [0, `Book ${n}`]));
    // The books follow one another, each in one run of passages.
    expect(work.passages.every(([section], i) => i === 0 || section === work.passages[i - 1][0] || section === work.passages[i - 1][0] + 1)).toBe(true);
    // 2,882 from the build; merging every boundary the review may merge would leave 1,667.
    expect(texts.length).toBeGreaterThanOrEqual(1667);
    expect(texts.length).toBeLessThan(3000);
  });

  it("has its catalog metadata, beside Butler's Odyssey", async () => {
    const meta = await loadModule();
    expect(meta.id).toBe("iliad");
    expect(meta.title).toBe("The Iliad");
    expect(meta.author).toBe("Homer · tr. Samuel Butler");
    expect(meta.language).toBe("en");
    expect(meta.category).toBe("plays-epics");
    expect(meta.yearLabel).toBe("c. 8th c. BC / 1898");
    expect(meta.description).toMatch(/^All twenty-four books in Butler's prose, [^.]+\.$/);
    expect(meta.books.map((book) => [book.title, book.gutenberg])).toEqual([["The Iliad", 2199]]);
  });

  it("runs from the anger of Achilles to the funeral of Hector, without Butler's summaries", () => {
    expect(texts[0]).toMatch(/^Sing, O goddess, the anger of Achilles son of Peleus, that brought countless ills upon the Achaeans\./);
    expect(texts.at(-1)).toMatch(/Thus, then, did they celebrate the funeral of Hector tamer of horses\.$/);
    expect(work.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(work.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // Each book opens on its first sentence, not on Butler's summary of it.
    const firsts = BOOKS.map((_, b) => texts[work.passages.findIndex(([section]) => section === b)]);
    expect(firsts[1]).toMatch(/^Now the other gods and the armed warriors on the plain slept soundly/);
    expect(firsts[8]).toMatch(/^Thus did the Trojans watch\. But Panic, comrade of blood-stained Rout/);
    expect(firsts[21]).toMatch(/^Thus the Trojans in the city, scared like fawns/);
    expect(firsts[23]).toMatch(/^The assembly now broke up/);
    for (const left of [
      "The quarrel between Agamemnon and Achilles",
      "Jove sends a lying dream to Agamemnon",
      "The Embassy to Achilles",
      "The fight around the body of Patroclus",
      "The funeral of Patroclus, and the funeral games",
      "AEneas",
      "Fandarus",
      "Rendered into English Prose",
      "Contents",
      "BOOK",
    ]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps every sentence, cutting the nine too long for a card at their clauses", () => {
    // Pandarus' chariots (Book V): cut after a semicolon, the speech closed and reopened at the cut.
    expect(all).toMatch(/but I would not listen to him;(?:” “| )it would have been much better if I had done so/);
    expect(passageWith("In my father’s stables there are eleven excellent chariots")).toMatch(/^“In my father’s stables/);
    // The wall washed away and the snow simile (Book XII), Hector as a rolling rock (Book XIII), Priam's plea (Book XXII).
    expect(all).toMatch(/to their own country— then Neptune and Apollo took counsel to destroy the wall/);
    passageWith("As the flakes that fall thick upon a winter’s day");
    passageWith("and the whole wall was in an uproar.");
    passageWith("it swerves neither to right nor left till it reaches level ground");
    expect(all).toMatch(/dragged away by the cruel hands of the Achaeans;(?:” “| )in the end fierce hounds will tear me in pieces/);
    // A fragment before a sentence too long to share its passage opens the next one (Book XVI).
    expect(passageWith("and came down from the heights of Ida into the thick of the fight")).toMatch(/^Thus he spoke\. Apollo obeyed his father’s saying/);
    // Only the cuts open a passage in lower case.
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).length).toBeLessThanOrEqual(7);
    // Every word of the twenty-four books: about 152,000.
    const words = all.split(/\s+/).length;
    expect(words).toBeGreaterThan(151500);
    expect(words).toBeLessThan(152500);
  });

  it("reads as the 1898 print where the transcription slips", () => {
    for (const reading of [
      "fat of their flesh as they lie dead by the ships of the Achaeans",
      "the forest buds forth with fresh ones. Even so is it with the generations of mankind",
      "and a man may buy both tripods and horses",
      "set their hounds on to a horned stag",
      "murderous Hector rings in my ears",
      "the mighty eddying river whom men call Scamander",
      "at the hands of Hector, for he was far the better man",
      "with sword or spear—hounds that I myself reared",
      "I tell you therefore—and it would have surely been—I",
    ]) {
      expect(all, reading).toContain(reading);
    }
    for (const slip of ["as they be dead", "with fresh vines", "a man buy", "a homed stag", "rings in my cars", "whom men can Scamander", "hands of hands of", "spear-hounds", "therefore-and"]) {
      expect(all, slip).not.toContain(slip);
    }
    // Readings that differ from the print but read as English stay as the transcription has them.
    passageWith("This is the most solemn promise that I can give to any god.");
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      // A sentence's end, or the clause or dash where a sentence too long for a card was cut.
      expect(text, text).toMatch(/[.!?;:—][’”]*$/);
      expect(text, text).not.toMatch(/<[a-z/]|&[a-z#0-9]+;|[_*[\]{}]|\n|\s{2}|^\s|\s$/);
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(650);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });
});
