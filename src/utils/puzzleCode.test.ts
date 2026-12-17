import { describe, expect, it } from "vitest";
import type { Passage, WorkMeta } from "../data/types";
import { decodePuzzle, encodePuzzle, PuzzleCodeError } from "./puzzleCode";
import { createRound, createRoundFromCode } from "./round";

const passages: Passage[] = Array.from({ length: 1500 }, (_, i) => ({
  id: `w-${i}`,
  orderIndex: i,
  bookTitle: "Work",
  chapterOrSection: `Chapter ${Math.floor(i / 50) + 1}`,
  locationPercent: Math.round((i / 1499) * 1000) / 10,
  text: `Passage ${i}`,
}));

const work: WorkMeta = {
  id: "demo-work",
  title: "Demo",
  language: "en",
  author: "Anon",
  category: "novels",
  isSeries: false,
  format: "prose",
  yearLabel: "1900",
  description: "",
  passageCount: passages.length,
  unitCount: passages.length,
  bookCount: 1,
  books: ["Demo"],
  file: "books/demo-work.json",
  bytes: 0,
};

const spec = { workId: "war-and-peace", passageCount: 13896, dealt: [1201, 7, 13895, 300] };

describe("puzzle codes", () => {
  it("round-trips work, passage count and dealt order", () => {
    const code = encodePuzzle(spec);
    expect(code).toMatch(/^CT2\.war-and-peace\.[0-9A-HJKMNP-TV-Z]{1,4}(-[0-9A-HJKMNP-TV-Z]{1,4})+$/);
    expect(decodePuzzle(code)).toEqual(spec);
    // Forgiving input: whitespace, lower case, and Crockford look-alikes (O→0, I/L→1).
    expect(decodePuzzle(`  ${code.toLowerCase()}\n`)).toEqual(spec);
  });

  it("does not spoil the order: no passage numbers appear, and each copy looks different", () => {
    const body = encodePuzzle(spec, () => 0.37).split(".")[2].toLowerCase();
    for (const n of spec.dealt.filter((i) => i >= 100)) {
      expect(body).not.toContain(String(n));
      expect(body).not.toContain(n.toString(36));
    }
    const copies = new Set(Array.from({ length: 50 }, () => encodePuzzle(spec)));
    expect(copies.size).toBeGreaterThan(45); // fresh salt per copy
    for (const copy of copies) expect(decodePuzzle(copy)).toEqual(spec);
  });

  it("the same passages in a different order give unrelated-looking codes", () => {
    const fixedSalt = () => 0.5;
    const a = encodePuzzle({ ...spec, dealt: [7, 300, 1201, 13895] }, fixedSalt).split(".")[2];
    const b = encodePuzzle({ ...spec, dealt: [13895, 1201, 300, 7] }, fixedSalt).split(".")[2];
    expect(a).not.toBe(b);
    // A sorted deal and its reverse must not be distinguishable by simple inspection (e.g. reversed text).
    expect(a.split("").reverse().join("")).not.toBe(b);
  });

  it("detects typos and rejects malformed codes", () => {
    const code = encodePuzzle(spec);
    const body = code.split(".")[2];
    const flipped = body[5] === "7" ? "8" : "7";
    const typo = `CT2.war-and-peace.${body.slice(0, 5)}${flipped}${body.slice(6)}`;
    expect(() => decodePuzzle(typo)).toThrow(PuzzleCodeError);
    expect(() => decodePuzzle(code.replace("war-and-peace", "hamlet"))).toThrow(PuzzleCodeError); // checksum covers the work
    for (const bad of ["", "hello", "CT1.x.10.1-2", "CT2.x", "CT2.X!.ABCD", "CT2.x.AB", "CT2.x.ABCD-EFGH-UUUU"]) {
      expect(() => decodePuzzle(bad), bad).toThrow(PuzzleCodeError);
    }
  });

  it("every dealt round carries a code that recreates it exactly", () => {
    for (let i = 0; i < 50; i++) {
      const { round } = createRound(work, passages, 2 + (i % 5), new Set());
      const replay = createRoundFromCode(work, passages, decodePuzzle(round.code));
      expect(replay.order).toEqual(round.order);
      expect(replay.solution).toEqual(round.solution);
      expect(replay.colorOf).toEqual(round.colorOf);
    }
  });

  it("refuses codes from another build of the data", () => {
    const code = encodePuzzle({ workId: "demo-work", passageCount: 999, dealt: [1, 2] });
    expect(() => createRoundFromCode(work, passages, decodePuzzle(code))).toThrow(/different version/);
  });
});
