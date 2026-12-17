// On the Origin of Species (Charles Darwin, first edition, 1859): checks the built book file directly
// (public/books/origin-of-species.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=origin-of-species --no-catalog
// The boundary review may merge neighbouring passages of a chapter, joining them with a space, up to
// 650 characters; the checks hold before and after it (checked against a simulated merge of every
// boundary it may merge).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/origin-of-species.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/en/origin-of-species.mjs", import.meta.url), "utf8");
const meta = (key: string) => source.match(new RegExp(`^  ${key}: "([^"]*)",$`, "m"))?.[1];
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
/** The first passage of a section, which the review can only lengthen at its end. */
const firstOf = (label: string) => book.passages.find(([section]) => labels[section] === label)![2];

/** The Introduction and the fourteen chapters, as the book titles them. */
const LABELS = [
  "Introduction",
  "Chapter I · Variation Under Domestication",
  "Chapter II · Variation Under Nature",
  "Chapter III · Struggle for Existence",
  "Chapter IV · Natural Selection",
  "Chapter V · Laws of Variation",
  "Chapter VI · Difficulties on Theory",
  "Chapter VII · Instinct",
  "Chapter VIII · Hybridism",
  "Chapter IX · On the Imperfection of the Geological Record",
  "Chapter X · On the Geological Succession of Organic Beings",
  "Chapter XI · Geographical Distribution",
  "Chapter XII · Geographical Distribution—continued",
  "Chapter XIII · Mutual Affinities of Organic Beings: Morphology: Embryology: Rudimentary Organs",
  "Chapter XIV · Recapitulation and Conclusion",
];

describe("On the Origin of Species (origin-of-species)", () => {
  it("is one book, the 1859 text", () => {
    expect(book.id).toBe("origin-of-species");
    expect(book.books).toEqual(["On the Origin of Species"]);
    // 3,230 before the review; merging every boundary it may merge would leave about 1,730.
    expect(texts.length).toBeGreaterThan(1650);
    expect(texts.length).toBeLessThan(3300);
  });

  it("has the catalog metadata the English interface shows", () => {
    expect(meta("title")).toBe("On the Origin of Species");
    expect(meta("language")).toBe("en");
    expect(meta("author")).toBe("Charles Darwin");
    expect(meta("category")).toBe("history-documents");
    expect(meta("yearLabel")).toBe("1859");
    expect(meta("description")).toMatch(/^The 1859 first edition, all fourteen chapters/);
    // The first edition, not the second (#22764) or the sixth (#2009).
    expect(source).toContain("gutenberg: 1228,");
  });

  it("cites the Introduction and each chapter by its number and title, in order", () => {
    expect(labels).toEqual(LABELS);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on the Beagle and closes on the entangled bank's last words", () => {
    expect(texts[0].startsWith("When on board H.M.S. ‘Beagle,’ as naturalist, I was much struck with certain facts")).toBe(true);
    expect(
      ` ${texts.at(-1)}`.endsWith(
        " There is grandeur in this view of life, with its several powers, having been originally breathed into a few forms or into one; and that, " +
          "whilst this planet has gone cycling on according to the fixed law of gravity, from so simple a beginning endless forms most beautiful and most wonderful have been, and are being, evolved.",
      ),
    ).toBe(true);
    passageWith("It is interesting to contemplate an entangled bank, clothed with many plants of many kinds");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the front matter, the contents, each chapter's summary of topics and the index", () => {
    // Title page, the Whewell and Bacon epigraphs, the dateline, both tables of contents.
    for (const front of ["By Charles Darwin, M.A.", "JOHN MURRAY", "Bridgewater Treatise", "WHEWELL", "Advancement of Learning", "Down, Bromley", "DETEAILED CONTENTS"]) {
      expect(all, front).not.toContain(front);
    }
    // Each chapter opens on its text, not on the list of topics printed under its title.
    expect(all).not.toContain("Causes of Variability. Effects of Habit. Correlation of Growth.");
    expect(all).not.toContain("Recapitulation of the difficulties on the theory of Natural Selection.");
    expect(firstOf("Chapter I · Variation Under Domestication")).toMatch(/^When we look to the individuals of the same variety or sub-variety/);
    expect(firstOf("Chapter VII · Instinct")).toMatch(/^The subject of instinct might have been worked into the previous chapters/);
    expect(firstOf("Chapter XIV · Recapitulation and Conclusion")).toMatch(/^As this whole volume is one long argument/);
    // The index, after the last chapter.
    expect(all).not.toMatch(/Aberrant groups|Acclimatisation, \d+/);
  });

  it("keeps Darwin's own words, with his side heads, and drops only the markup", () => {
    passageWith("These facts seemed to me to throw some light on the origin of species—that mystery of mysteries");
    passageWith("Furthermore, I am convinced that Natural Selection has been the main but not exclusive means of modification.");
    // Run-in side heads, set in italics, read as he wrote them.
    passageWith("On the Breeds of the Domestic Pigeon.—Believing that it is always best to study some special group");
    for (const text of texts) expect(text, text.slice(0, 60)).not.toMatch(/_|\[|\]|\{|\}/);
    // A wrapped line starting "produced by" is not taken for the producers' credit (stripGutenbergBoilerplate).
    passageWith("accidental variations of instincts;—that is of variations produced by the same unknown causes which produce slight deviations of bodily structure.");
  });

  it("names the diagram's branches with superscripts, and sets the strata table as text", () => {
    passageWith("species (A) is supposed to have produced three forms, a¹⁰, f¹⁰, and m¹⁰, which, from having diverged in character");
    passageWith("we get eight species, marked by the letters between a¹⁴ and m¹⁴, all descended from (A).");
    // The genus F¹⁴, which Gutenberg types without italics ("F14").
    passageWith("It is worth while to reflect for a moment on the character of the new species F¹⁴, which is supposed not to have diverged much");
    passageWith("This is represented in the diagram by the letter F¹⁴.");
    expect(count(all, /F¹⁴/g)).toBe(4);
    expect(all).not.toMatch(/\b[A-Za-z]\d{1,2}\b/);
    passageWith(
      "and this is the result:— Palæozoic strata (not including igneous beds), 57,154 feet; Secondary strata, 13,190 feet; Tertiary strata, 2,240 feet;—making altogether 72,584 feet; that is, very nearly thirteen and three-quarters British miles.",
    );
    expect(all).not.toMatch(/\.{4}|\bFeet\b/);
  });

  it("does not end a sentence at an abbreviated name", () => {
    passageWith("It seems to be a rule, as remarked by Is. Geoffroy St. Hilaire, both in varieties and in species,");
    passageWith("Something of the same kind applies to monstrosities: at least Is. Geoffroy St. Hilaire seems to entertain no doubt");
    passageWith("But the case is very different; and Alph. De Candolle has well remarked in his great and admirable work");
    passageWith("as far south as lat. 46 deg; erratic boulders have, also, been noticed");
    for (const text of texts) expect(text, text.slice(-60)).not.toMatch(/\b(?:Is|Alph|Aug|lat)\.$/);
    for (const text of texts) expect(text).not.toContain("\u2060");
  });

  it("keeps eighteen of the 35 sentences longer than a card: cut at a clause end, or whole", () => {
    // Cut before a capital, at no cost.
    expect(passageWith("which must have existed long before the first bed of the Silurian system was deposited:")).toMatch(/deposited:$/);
    expect(passageWith("I can answer this latter question only hypothetically")).toMatch(/^I can answer/);
    // Kept whole, each on a card of its own; a short sentence after one joins it, not the card before.
    passageWith("Summary of the Chapter.—If during the long course of ages and under varying conditions of life");
    passageWith("Summary of last and present Chapters.—In these chapters I have endeavoured to show");
    passageWith("we must, I think, look further than to mere variability.");
    expect(passageWith("We can also understand the apparent paradox")).toMatch(/from a common ancestor\. So it is with fishes\.$/);
    expect(all).not.toContain("their proper lines of descent. So it is with fishes.");
    // Cut at a clause end before a small letter: the summaries of Chapters X and XIII among them.
    expect(passageWith("Summary of the preceding and present Chapters.—I have attempted to show")).toMatch(/even during a single formation;$/);
    expect(passageWith("that, owing to subsidence being necessary for the accumulation of fossiliferous deposits")).toMatch(/^that, owing/);
    passageWith("that the duration of each formation is, perhaps, short compared with the average duration of specific forms;");
    expect(passageWith("Summary.—In this chapter I have attempted to show")).toMatch(/of no importance;$/);
    expect(passageWith("the wide opposition in value between analogical or adaptive characters")).toMatch(/^the wide opposition/);
    passageWith("which are considered by naturalists as allied, together with their modification through natural selection");
  });

  it("keeps every passage whole: balanced quotation marks, complete sentences, no repeats", () => {
    for (const text of texts) {
      expect(count(text, /“/g), text.slice(0, 60)).toBe(count(text, /”/g));
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(900);
      expect(text, text.slice(0, 60)).toMatch(/(?:[.!?…—;:])['"’”)]*$/);
    }
    // The cards longer than a card are the sentences kept whole (the review never joins a card that
    // long); a card opens on a small letter only where a sentence is cut before one.
    expect(texts.filter((text) => text.length > 650).map((text) => text.slice(0, 30))).toEqual([
      "From these several reasons, na",
      "But when we compare the dray-h",
      "Summary of the Chapter.—If dur",
      "With these facts before me, I ",
      "Summary of last and present Ch",
      "We can also understand the app",
    ]);
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).map((text) => text.slice(0, 30))).toEqual([
      "that these facts alone incline",
      "that the great variability of ",
      "to natural selection having mo",
      "then, if planes of intersectio",
      "that, owing to subsidence bein",
      "that the duration of each form",
      "seem to me to accord better wi",
      "the very close relation of the",
      "and according as the immigrant",
      "that community of descent is t",
      "of the structure of the embryo",
      "the wide opposition in value b",
    ]);
    expect(new Set(texts).size).toBe(texts.length);
  });
});
