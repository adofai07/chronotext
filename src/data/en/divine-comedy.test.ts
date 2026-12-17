// The Divine Comedy in Longfellow's verse (scripts/works/en/divine-comedy.mjs): checks the built book
// file directly (public/books/divine-comedy.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=divine-comedy --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a canto
// with the work's joiner, a stanza break ("\n\n"), up to 650 characters (MERGED_MAX), dropping the
// quotation marks a cut added and joining the line ranges.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const work = JSON.parse(readFileSync(new URL("../../../public/books/divine-comedy.json", import.meta.url), "utf8")) as CompactWork;
const texts = work.passages.map(([, , text]) => text);
const all = texts.join("\n\n");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

type Meta = {
  id: string;
  title: string;
  author: string;
  language: string;
  category: string;
  yearLabel: string;
  description: string;
  format: string;
  joiner: string;
  books: Array<{ title: string; gutenberg: number }>;
};
const loadModule = async () => ((await import(/* @vite-ignore */ new URL("../../../scripts/works/en/divine-comedy.mjs", import.meta.url).href)) as { default: Meta }).default;

const CANTICLES = ["Inferno", "Purgatorio", "Paradiso"];
/** Lines in each canto, as in Dante (Longfellow translated line for line). */
const CANTO_LINES = [
  [136, 142, 136, 151, 142, 115, 130, 130, 133, 136, 115, 139, 151, 142, 124, 136, 136, 136, 133, 130, 139, 151, 148, 151, 151, 142, 136, 142, 139, 148, 145, 139, 157, 139],
  [136, 133, 145, 139, 136, 151, 136, 139, 145, 139, 142, 136, 154, 151, 145, 145, 139, 145, 145, 151, 136, 154, 133, 154, 139, 148, 142, 148, 154, 145, 145, 160, 145],
  [142, 148, 130, 142, 139, 142, 148, 148, 142, 148, 139, 145, 142, 139, 148, 154, 142, 136, 148, 148, 142, 154, 139, 154, 139, 142, 148, 139, 145, 148, 142, 151, 145],
];
const roman = (n: number) =>
  [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].reduce((out, [value, numeral]) => {
    for (; n >= (value as number); n -= value as number) out += numeral;
    return out;
  }, "");

/** Each passage with its canticle, canto label and line range. */
const passages = work.passages.map(([section, , text, suffix]) => {
  const [from, to = from] = (suffix ?? "").split("–").map(Number);
  return { book: work.sections[section][0], canto: work.sections[section][1], from, to, text };
});

describe("The Divine Comedy (divine-comedy)", () => {
  it("has the three canticles as books and their hundred cantos as sections, in order", () => {
    expect(work.id).toBe("divine-comedy");
    expect(work.books).toEqual(CANTICLES);
    expect(work.sections).toEqual(CANTO_LINES.flatMap((cantos, book) => cantos.map((_, c) => [book, `Canto ${roman(c + 1)} · `])));
    expect(work.passages.every(([section], i) => i === 0 || section === work.passages[i - 1][0] || section === work.passages[i - 1][0] + 1)).toBe(true);
    // 2,186 from the build; merging every boundary the review may merge would leave 1,212.
    expect(texts.length).toBeGreaterThanOrEqual(1212);
    expect(texts.length).toBeLessThan(2300);
  });

  it("has its catalog metadata: verse, cited by line, joined by stanzas", async () => {
    const meta = await loadModule();
    expect(meta.id).toBe("divine-comedy");
    expect(meta.title).toBe("The Divine Comedy");
    expect(meta.author).toBe("Dante Alighieri · tr. Henry Wadsworth Longfellow");
    expect(meta.language).toBe("en");
    expect(meta.category).toBe("plays-epics");
    expect(meta.yearLabel).toBe("c. 1308–1321 / 1867");
    expect(meta.description).toMatch(/^[A-Z][^.]+\.'?$/);
    expect(meta.format).toBe("verse");
    expect(meta.joiner).toBe("\n\n");
    expect(meta.books.map((book) => [book.title, book.gutenberg])).toEqual(CANTICLES.map((title) => [title, 1004]));
  });

  it("cites every line once, in order, and each passage holds the lines it cites", () => {
    let previous: (typeof passages)[number] | undefined;
    for (const p of passages) {
      const expected = previous && previous.book === p.book && previous.canto === p.canto ? previous.to + 1 : 1;
      expect(`${CANTICLES[p.book]} ${p.canto}${p.from}`).toBe(`${CANTICLES[p.book]} ${p.canto}${expected}`);
      expect(p.text.split("\n").filter(Boolean), `${p.canto}${p.from}`).toHaveLength(p.to - p.from + 1);
      previous = p;
    }
    // Each canto ends on its last line; 4,720 + 4,755 + 4,758 = 14,233 lines.
    const last = new Map(passages.map((p) => [`${p.book}|${p.canto}`, p.to]));
    expect([...last.values()]).toEqual(CANTO_LINES.flat());
    expect(CANTO_LINES.map((cantos) => cantos.reduce((sum, n) => sum + n, 0))).toEqual([4720, 4755, 4758]);
  });

  it("sets the tercets apart and keeps each canto's closing line with the tercet before it", () => {
    const lastLines = new Set(CANTO_LINES.flatMap((cantos, book) => cantos.map((n, c) => `${book}|Canto ${roman(c + 1)} · |${n}`)));
    for (const p of passages) {
      const stanzas = p.text.split("\n\n").map((stanza) => stanza.split("\n").length);
      const closing = lastLines.has(`${p.book}|${p.canto}|${p.to}`);
      expect(stanzas, `${p.canto}${p.from}`).toEqual(closing ? [...stanzas.slice(0, -1).map(() => 3), 1] : stanzas.map(() => 3));
      if (closing) expect(stanzas.length).toBeGreaterThan(1);
    }
  });

  it("runs from the dark forest to the Love which moves the sun, each canticle ending on the stars", () => {
    expect(texts[0]).toMatch(/^Midway upon the journey of our life\nI found myself within a forest dark,\nFor the straightforward pathway had been lost\.\n\nAh me!/);
    expect(texts.at(-1)).toMatch(/\n\nThe Love which moves the sun and the other stars\.$/);
    const lastOf = (book: number) => passages.filter((p) => p.book === book).at(-1)!.text;
    expect(lastOf(0)).toMatch(/\n\nThence we came forth to rebehold the stars\.$/);
    expect(lastOf(1)).toMatch(/\n\nPure and disposed to mount unto the stars\.$/);
    expect(work.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(work.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the contents, the appendix and the footnote, and keeps Arnaut Daniel's Provençal", () => {
    for (const left of [
      "The Dark Forest. The Hill of Difficulty", // the contents
      "SIX SONNETS", // the appendix
      "Oft have I seen at some cathedral door",
      "So pleases me your courteous demand", // the footnote translating Purgatorio XXVI 140–147
      "*",
      "INFERNO",
      "Inferno:",
    ]) {
      expect(all, left).not.toContain(left);
    }
    const arnaut = passages.filter((p) => p.book === 1 && p.canto === "Canto XXVI · " && p.to >= 140).map((p) => p.text).join("\n\n");
    expect(arnaut).toContain("He of his own free will began to say:\n‘Tan m’ abellis vostre cortes deman,\nQue jeu nom’ puesc ni vueill a vos cobrire;");
    expect(arnaut).toMatch(/Sovenga vus a temprar ma dolor\.’\n\nThen hid him in the fire that purifies them\.$/);
  });

  it("reads as the 1867 print where the transcription slips", () => {
    for (const line of [
      "Her eyes were shining brighter than the Star;",
      "That tremulous made the everlasting air.",
      "Therefore he moved, and cried: “Thou art o’ertaken.”",
      "Of Montaperti, why dost thou molest me?”",
      "Gualandi with Sismondi and Lanfranchi",
      "There where all five of us already sat.",
      "But on this side and that the high rock grazes.",
      "Was by Demophoon, nor yet Alcides,",
      "To have thine eyes unclouded and acute;",
    ]) {
      expect(all, line).toContain(line);
    }
    for (const slip of ["where shining", "o’ertakern", "Lanfianchi", "high rock graze.", "thine eves", "most enrapture\n"]) expect(all, slip).not.toContain(slip);
    // Every line opens with a capital (or the quotation mark, apostrophe or bracket before one).
    expect(all.split("\n").filter((line) => line && !/^[“‘’(]*\p{Lu}/u.test(line))).toEqual([]);
  });

  it("closes and reopens a speech at a passage boundary", () => {
    for (const text of texts) expect(count(text, /“/g), text.slice(0, 60)).toBe(count(text, /”/g));
    // Virgil's first speech runs over nine tercets (Inferno I 79–102).
    expect(all).toMatch(/With her at my departure I will leave thee;(?:”\n\n“|\n\n)Because that Emperor, who reigns above,/);
    // Inferno II: Virgil tells Beatrice's words, and hers tell Lucia's, each speech in its own marks.
    const lucia = passageWith("Lucia, foe of all that cruel is,");
    expect(lucia).toMatch(/^“/);
    expect(lucia).toContain("“Beatrice” said she, “the true praise of God,");
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      // A sentence or a clause ends each passage; a comma only where a sentence is longer than a card.
      expect(text, text.slice(-60)).toMatch(/[.!?;:—,][’”)]*$/);
      expect(text, text.slice(0, 60)).not.toMatch(/<[a-z/]|&[a-z#0-9]+;|[_*[\]{}]|\n\n\n|^\s|\s$| \n|\n | {2}/);
      expect(text.length).toBeGreaterThanOrEqual(100);
      expect(text.length).toBeLessThanOrEqual(650);
    }
    expect(texts.filter((text) => /,[’”)]*$/.test(text)).length).toBeLessThanOrEqual(3);
    expect(new Set(texts).size).toBe(texts.length);
    // Every word of the hundred cantos: about 111,000.
    const words = all.split(/\s+/).length;
    expect(words).toBeGreaterThan(110500);
    expect(words).toBeLessThan(111500);
  });
});
