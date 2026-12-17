// Anna Karenina (Tolstoy, tr. Constance Garnett; Project Gutenberg #1399): checks the built book file
// directly (public/books/anna-karenina.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=anna-karenina --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a section
// with a space, up to 650 characters (MERGED_MAX), dropping the quotation marks a cut between them added.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/anna-karenina.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const labels = book.sections.map(([, label]) => label);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
const labelOf = (needle: string) => {
  passageWith(needle);
  return labels[book.passages.find(([, , text]) => text.includes(needle))![0]];
};

/** The eight parts and how many chapters each has. */
const PARTS: Array<[string, number]> = [["One", 34], ["Two", 35], ["Three", 32], ["Four", 23], ["Five", 33], ["Six", 32], ["Seven", 31], ["Eight", 19]];

describe("Anna Karenina (anna-karenina)", () => {
  it("is one book of about 8,570 passages before the review", () => {
    expect(book.id).toBe("anna-karenina");
    expect(book.books).toEqual(["Anna Karenina"]);
    // 8,571 from grouping; merging every boundary the review may merge would leave 3,801.
    expect(texts.length).toBeGreaterThanOrEqual(3801);
    expect(texts.length).toBeLessThan(8700);
  });

  it("has its catalog metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/anna-karenina.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("Anna Karenina");
    expect(field("author")).toBe("Leo Tolstoy · tr. Constance Garnett");
    expect(field("language")).toBe("en");
    expect(field("category")).toBe("novels");
    expect(field("yearLabel")).toBe("1878");
    expect(field("description")).toMatch(/^[A-Z].+\.$/);
    expect(meta).not.toMatch(/englishTitle|credit|format/);
  });

  it("cites every chapter of the eight parts, in order", () => {
    expect(labels).toEqual(PARTS.flatMap(([part, chapters]) => Array.from({ length: chapters }, (_, i) => `Part ${part} · Chapter ${i + 1}`)));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
    expect(labelOf("She tried to fling herself below the wheels of the first carriage as it reached her")).toBe("Part Seven · Chapter 31");
    expect(labelOf("Levin put on his big boots, and, for the first time, a cloth jacket")).toBe("Part Two · Chapter 13");
  });

  it("runs from the happy families to Levin's faith, without the edition's front matter", () => {
    expect(texts[0]).toMatch(/^Happy families are all alike; every unhappy family is unhappy in its own way\./);
    expect(texts.at(-1)).toMatch(/but it has the positive meaning of goodness, which I have the power to put into it\.”$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(all).not.toMatch(/Illustration|Contents|Translated by|\bPART\b|\bChapter \d/);
  });

  it("fixes the edition's slips", () => {
    // A closing mark the edition leaves out, which kept Anna's drive to Dolly's inside one quotation.
    passageWith("Why is it they’re always painting and building? Modes et robes,” she read.");
    expect(passageWith("A man bowed to her. It was Annushka’s husband.")).not.toMatch(/^“It was Annushka’s husband/);
    // A full stop the edition leaves out, without which the line was taken for a heading.
    passageWith("“Anything, only not divorce!” answered Darya Alexandrovna.");
    // Goethe's four lines, set as four paragraphs, are one quotation.
    passageWith("“Himmlisch ist’s, wenn ich bezwungen Meine irdische Begier; Aber doch wenn’s nich gelungen Hatt’ ich auch recht hübsch Plaisir!”");
    // Karenin's signature closes his letter.
    passageWith("I beg you to note that I attach particular significance to compliance with this request. A. Karenin”");
  });

  it("keeps every sentence, cutting the ones longer than a card at their clauses", () => {
    // A chapter's short first sentence stays with the long one after it.
    passageWith("The next day was Sunday. Stepan Arkadyevitch went to the Grand Theater to a rehearsal of the ballet");
    // Twelve sentences are longer than a card: the turning-point of summer is cut at its semicolons.
    expect(passageWith("It was that time of the year, the turning-point of summer")).toMatch(/droop irregularly over the late-sown fields;(?: when the early buckwheat.*)?$/);
    passageWith("when the early buckwheat is already out and hiding the ground;");
    passageWith("the head unhurt dropping back with its weight of hair, and the curling tresses about the temples");
    // A cut leaves a passage opening in lower case only after one ending on a clause.
    const lower = texts.map((text, i) => [text, texts[i - 1]] as const).filter(([text]) => /^[“‘]*\p{Ll}/u.test(text));
    for (const [text, before] of lower) expect(before, text.slice(0, 60)).toMatch(/[;:,—][”’]*$/);
    expect(lower.length).toBeLessThanOrEqual(12);
    expect(count(all, /\u2060/g)).toBe(0); // the cutter's stand-in for a space
    // Every word of the eight parts: about 349,000.
    const words = all.split(/\s+/).length;
    expect(words).toBeGreaterThan(348000);
    expect(words).toBeLessThan(350000);
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      // Karenin's letter ends on his signature.
      expect(text, text).toMatch(/(?:[.!?…—;:,]|A\. Karenin)[’”)]*$/);
      expect(text, text).not.toMatch(/<[a-z/]|&[a-z#0-9]+;|_|\*|\[|\]|\{|\}|--|\s{2}|^\s|\s$/);
      expect(text.length).toBeGreaterThanOrEqual(30);
      expect(text.length).toBeLessThanOrEqual(650);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });
});
