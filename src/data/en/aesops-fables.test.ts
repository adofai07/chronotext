// Aesop's Fables (Townsend, 1867): checks the built book file directly (public/books/aesops-fables.json),
// so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=aesops-fables --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a section
// (a fable) with a space, up to 650 characters (MERGED_MAX).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/aesops-fables.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const labels = book.sections.map(([, label]) => label);
const all = texts.join("\n");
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

/** The five titles that head two fables each; the second fable of each is labelled "(II)". */
const TWICE = ["The Two Frogs", "The Kid and the Wolf", "The Fox and the Monkey", "The Fox and the Lion", "The Wolf and the Lion"];

describe("Aesop's Fables (aesops-fables)", () => {
  it("is one book of 313 fables, about 750 passages before the review", () => {
    expect(book.id).toBe("aesops-fables");
    expect(book.books).toEqual(["Aesop's Fables"]);
    expect(labels).toHaveLength(313);
    // 753 from groupProse; merging every boundary the review may merge would leave 416.
    expect(texts.length).toBeGreaterThanOrEqual(416);
    expect(texts.length).toBeLessThan(780);
  });

  it("has its catalog metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/aesops-fables.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("Aesop's Fables");
    expect(field("author")).toBe("Aesop · tr. George Fyler Townsend");
    expect(field("language")).toBe("en");
    expect(field("category")).toBe("fairy-tales-kids");
    expect(field("yearLabel")).toBe("c. 6th c. BC / 1867");
    expect(field("description")).toMatch(/^All 313 fables of Townsend's .+\.$/);
    expect(meta).toContain("fetchText(21)");
  });

  it("gives every fable a section of its own, labelled with its title in Title Case", () => {
    expect(labels[0]).toBe("The Lion and the Mouse");
    expect(labels[1]).toBe("The Wolf and the Lamb");
    expect(labels.at(-1)).toBe("The Brazier and His Dog");
    expect(labels).toContain("The Town Mouse and the Country Mouse");
    expect(labels).toContain("The Frogs’ Complaint Against the Sun");
    expect(labels).toContain("The Bull, the Lioness, and the Wild-Boar Hunter");
    expect(labels).toContain("The Æthiop");
    // Small words stay lower case inside a title, as the book's index sets them.
    for (const label of labels) expect(label, label).not.toMatch(/ (?:And|The|Of|In|A|To|For) /);
    // Each section is one fable: unique labels, in order, every passage in its fable or the next.
    expect(new Set(labels).size).toBe(labels.length);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("tells apart the five titles that head two fables", () => {
    expect(labels.filter((label) => label.endsWith(" (II)"))).toEqual(TWICE.map((title) => `${title} (II)`).sort((a, b) => labels.indexOf(a) - labels.indexOf(b)));
    for (const title of TWICE) expect(labels.indexOf(title), title).toBeLessThan(labels.indexOf(`${title} (II)`));
    expect(labelOf("TWO FROGS dwelt in the same pool.")).toBe("The Two Frogs");
    expect(labelOf("TWO FROGS were neighbors.")).toBe("The Two Frogs (II)");
  });

  it("runs from The Lion and the Mouse to The Brazier and His Dog, without the Preface, the Life or the index", () => {
    expect(`${texts[0]} `.startsWith("A LION was awakened from sleep by a Mouse running over his face. ")).toBe(true);
    expect(texts.at(-1)).toMatch(/Do you not know that labor is the source of every blessing, and that none but those who work are entitled to eat\?”$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of [
      "The Tale, the Parable, and the Fable are all common and popular modes", // the Preface
      "GEORGE FYLER TOWNSEND",
      "The Life and History of Æsop is involved, like that of Homer", // the Life of Aesop
      "(return)", // the footnotes
      "LITERALLY TRANSLATED FROM THE GREEK",
    ]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps every moral, with the fable it closes", () => {
    // Morals set as paragraphs of their own join the passage before them; none is dropped.
    expect(passageWith("Look before you leap.")).toMatch(/you had no means of escape\.” Look before you leap\.$/);
    expect(labelOf("Look before you leap.")).toBe("The Fox and the Goat");
    expect(passageWith("The memory of a good deed lives.")).toMatch(/so sweet a perfume!” The memory of a good deed lives\.$/);
    expect(passageWith("Fair weather friends are not worth much.")).toMatch(/mine protect me against the winter\.” Fair weather friends are not worth much\.$/);
    expect(labelOf("In serving the wicked, expect no reward")).toBe("The Wolf and the Crane");
    expect(labelOf("The tyrant will always find a pretext for his tyranny.")).toBe("The Wolf and the Lamb");
  });

  it("fixes the two slips of the transcription and keeps the small capitals", () => {
    // The Wolf and the Lamb lost its article; The Kites and the Swans opened "TEE KITES".
    expect(texts[2]).toMatch(/^A WOLF, meeting with a Lamb astray from the fold, resolved not to lay violent hands on him/);
    expect(labelOf("THE KITES of olden times")).toBe("The Kites and the Swans");
    expect(all).not.toMatch(/\bTEE\b|^WOLF, meeting/m);
    passageWith("A COUNTRY MOUSE invited a Town Mouse");
    passageWith("THE NORTH WIND and the Sun disputed");
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(text, text).toMatch(/[.!?;:—][’”]*$/);
      expect(text, text).toMatch(/^[“‘]?[A-Z]/);
      expect(text, text).not.toMatch(/<[a-z/]|&[a-z#0-9]+;|_|\[|\]|\{|\}|--|\n|\s{2}/);
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(650);
    }
    expect(new Set(texts).size).toBe(texts.length);
    // Every word of the 313 fables is in the book once: about 34,000 words.
    const words = texts.join(" ").split(/\s+/).length;
    expect(words).toBeGreaterThan(34000);
    expect(words).toBeLessThan(34200);
  });
});
