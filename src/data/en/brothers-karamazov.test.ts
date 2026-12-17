// The Brothers Karamazov (Dostoyevsky, tr. Constance Garnett; Project Gutenberg #28054): checks the built
// book file directly (public/books/brothers-karamazov.json), so it runs before the work is in the catalog.
// Rebuild with
//   node scripts/build-books.mjs --only=brothers-karamazov --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a section
// with a space, up to 650 characters (MERGED_MAX), dropping the quotation marks a cut between them added.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/brothers-karamazov.json", import.meta.url), "utf8")) as CompactWork;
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

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV"];
/** The four parts, their books (numbered through the parts) and how many chapters each book has. */
const BOOKS: Array<[string, string, number]> = [
  ["I", "I", 5], ["I", "II", 8], ["I", "III", 11],
  ["II", "IV", 7], ["II", "V", 7], ["II", "VI", 3],
  ["III", "VII", 4], ["III", "VIII", 8], ["III", "IX", 9],
  ["IV", "X", 7], ["IV", "XI", 10], ["IV", "XII", 14],
];
const LABELS = [
  ...BOOKS.flatMap(([part, numeral, chapters]) => ROMAN.slice(0, chapters).map((chapter) => `Part ${part} · Book ${numeral} · Chapter ${chapter}`)),
  ...ROMAN.slice(0, 3).map((chapter) => `Epilogue · Chapter ${chapter}`),
];

describe("The Brothers Karamazov (brothers-karamazov)", () => {
  it("is one book of about 7,650 passages before the review", () => {
    expect(book.id).toBe("brothers-karamazov");
    expect(book.books).toEqual(["The Brothers Karamazov"]);
    // 7,645 from grouping; merging every boundary the review may merge would leave 3,871.
    expect(texts.length).toBeGreaterThanOrEqual(3871);
    expect(texts.length).toBeLessThan(7800);
  });

  it("has its catalog metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/brothers-karamazov.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("The Brothers Karamazov");
    expect(field("author")).toBe("Fyodor Dostoyevsky · tr. Constance Garnett");
    expect(field("language")).toBe("en");
    expect(field("category")).toBe("novels");
    expect(field("yearLabel")).toBe("1880");
    expect(field("description")).toMatch(/^[A-Z].+\.$/);
    expect(meta).not.toMatch(/englishTitle|credit|format/);
  });

  it("cites every chapter by part, book and chapter, and the Epilogue's by chapter, in order", () => {
    expect(labels).toEqual(LABELS);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
    expect(labelOf("“Even this must have a preface—that is, a literary preface,” laughed Ivan")).toBe("Part II · Book V · Chapter V");
    expect(labelOf("Very early, at nine o’clock in the morning, five days after the trial")).toBe("Epilogue · Chapter I");
  });

  it("runs from Fyodor Pavlovitch's family history to the speech at the stone", () => {
    expect(texts[0]).toMatch(/^Alexey Fyodorovitch Karamazov was the third son of Fyodor Pavlovitch Karamazov, a land owner well known/);
    expect(texts.at(-1)).toMatch(/Kolya cried once more rapturously, and once more the boys took up his exclamation: “Hurrah for Karamazov!”$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the contents, the headings, the footnotes and THE END", () => {
    for (const left of [
      "The Lowell Press",
      "History Of A Family", // a book's title
      "He Gets Rid Of His Eldest Son", // a chapter's title
      "Plans For Mitya’s Escape",
      "BIOGRAPHICAL NOTES",
      "Father Zossima’s Brother", // the lettered headings of Zossima's notes
      "Of Masters and Servants",
      "In Russian, “silen.”", // the footnotes
      "TRANSLATOR’S NOTE",
      "Gogol is meant",
      "THE END",
    ]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).not.toMatch(/\[\d+\]|\bPART\b|\bEPILOGUE\b|\bChapter [IVX]+\.|\bBook [IVX]+\. |\(_?[a-i]_?\)/);
    // The footnote anchors go with the notes; Dostoyevsky's own bracket in the prosecutor's speech stays.
    passageWith("I’m not Silenus, though I am strong, for I’ve made a decision once for all.");
    passageWith("smashes up everything in the tavern. [Then followed the anecdote about Captain Snegiryov.] Those who heard");
    // The title Alyosha gives his notes is his text, not a heading.
    passageWith("Notes of the Life of the deceased Priest and Monk, the Elder Zossima, taken from his own words by Alexey Fyodorovitch Karamazov.");
  });

  it("keeps the signatures of the notes in capitals, and joins the word hyphenated at a line's end", () => {
    passageWith("That I swear by all that’s holy! K. HOHLAKOV.");
    passageWith("Your slave and enemy, D. KARAMAZOV.");
    passageWith("the spirit of self-destruction and non-existence,’ the old man goes on");
    expect(all).not.toMatch(/\w- \w/);
  });

  it("keeps every sentence, cutting the ones longer than a card at their clauses", () => {
    // Ivan's "I believe like a child…" and the Grand Inquisitor's three questions are longer than a card. Each
    // piece of a speech is closed and reopened (joined again by the review without the marks the cut added).
    expect(passageWith("I believe like a child that suffering will be healed and made up for")).toMatch(/at the moment of eternal harmony,(?:”$| something so precious)/);
    expect(passageWith("something so precious will come to pass that it will suffice for all hearts")).toMatch(/(?:^“|eternal harmony, )something so precious/);
    // The Inquisitor speaks in Ivan's speech, so his words are closed and reopened inside it ("’”" / "“‘").
    expect(passageWith("If it were possible to imagine simply for the sake of argument that those three questions of the dread spirit")).toMatch(
      /(?:^“‘|was itself the miracle\. )If it were possible.*to invent three questions,(?:’”$| such as would)/,
    );
    expect(passageWith("such as would not only fit the occasion, but express in three words, three human phrases")).toMatch(/(?:^“‘|three questions, )such as would/);
    expect(passageWith("At the time it could not be so clear, since the future was unknown")).toMatch(/(?:^“‘|of human nature\. )At the time/);
    // A short sentence of Lise's letter stays with the sentence before it.
    passageWith("By that time I shall certainly be quite strong, I shall be walking and dancing. There can be no doubt of that.");
    // A cut leaves a passage opening in lower case only after one ending on a clause or a verse's dash.
    const lower = texts.map((text, i) => [text, texts[i - 1]] as const).filter(([text]) => /^[“‘]*\p{Ll}/u.test(text));
    for (const [text, before] of lower) expect(before, text.slice(0, 60)).toMatch(/[;:,—][”’]*$/);
    expect(lower.length).toBeLessThanOrEqual(5);
    expect(count(all, /\u2060/g)).toBe(0); // the cutter's stand-in for a space
    // Every word of the four parts and the Epilogue: about 349,000.
    const words = all.split(/\s+/).length;
    expect(words).toBeGreaterThan(348000);
    expect(words).toBeLessThan(350000);
  });

  it("keeps every passage whole and playable", () => {
    // A passage cut inside nested quotations closes and reopens every level, down to the words of the spirit
    // that the Inquisitor quotes in Ivan's speech, three deep ("…than freedom.”’”" / "“‘“But seest Thou…").
    expect(passageWith("Judge Thyself who was right")).toMatch(/than freedom\.(?:”’”$| But seest Thou)/);
    expect(passageWith("But seest Thou these stones")).toMatch(/(?:^“‘“|than freedom\. )But seest Thou these stones/);
    for (const text of texts) {
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(text, text).toMatch(/[.!?…—;:,][’”)]*$/);
      expect(text, text).not.toMatch(/<[a-z/]|&[a-z#0-9]+;|_|\*|\{|\}|--|\s{2}|^\s|\s$/);
      expect(text.length).toBeGreaterThanOrEqual(30);
      expect(text.length).toBeLessThanOrEqual(650);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });
});
