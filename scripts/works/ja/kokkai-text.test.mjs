// Tests for grouping the Diet's records, scripts/works/ja/_kokkai-text.mjs. The records are built here, and nothing
// is read from the cache or the network.

import { describe, expect, it } from "vitest";
import { groupProse, splitSentences } from "../../lib/chunker.mjs";
import { HARD_MAX, cutLong, groupRecord } from "./_kokkai-text.mjs";

/** Where cutLong cuts a sentence (a mark it ends each piece but the last with). */
const CUT = String.fromCharCode(4) + "。";
/** The helpers a Japanese work's units get from the build, bound to its language. */
const helpers = {
  groupProse: (paragraphs, options = {}) => groupProse(paragraphs, { lang: "ja", ...options }),
  splitSentences: (text, options = {}) => splitSentences(text, { lang: "ja", ...options }),
};
/** A clause of `length` characters ending on a comma. */
const clause = (length) => `${"あ".repeat(length - 1)}、`;

describe("cutLong", () => {
  it("leaves a sentence that fits alone, and cuts a longer one at the comma nearest its middle", () => {
    expect(cutLong("短い文です。", 100)).toBe("短い文です。");
    const sentence = `${clause(20)}${clause(30)}${clause(20)}終わる。`;
    expect(cutLong(sentence, 60).split(CUT)).toEqual([`${clause(20)}${clause(30)}`, `${clause(20)}終わる。`]);
  });
  it("cuts outside brackets where it can, and again until every piece fits", () => {
    const sentence = `${clause(30)}「${clause(12)}${clause(12)}」${clause(30)}終わる。`;
    expect(cutLong(sentence, 70).split(CUT)[0]).toBe(clause(30));
    const long = `${clause(40)}`.repeat(10) + "終わる。";
    const pieces = cutLong(long, 100).split(CUT);
    expect(pieces.join("")).toBe(long);
    for (const piece of pieces) expect(piece.length).toBeLessThanOrEqual(100);
  });
});

describe("groupRecord", () => {
  it("puts back a chair's short line that groupProse could not join, at the start of the passage after it", () => {
    const opening = "○委員長\u3000これより会議を開きます。";
    const turn = `○岸国務大臣\u3000${"あ".repeat(290)}。`;
    expect(groupRecord([opening, turn], helpers, { id: "test" })).toEqual([opening + turn]);
  });
  it("cuts a sentence longer than a card at its commas, and loses no character", () => {
    const turn = `${clause(100)}${clause(100)}${clause(100)}${clause(100)}終わる。`;
    const passages = groupRecord([turn], helpers, { id: "test" });
    expect(passages.join("")).toBe(turn);
    for (const passage of passages) expect(passage.length).toBeLessThanOrEqual(HARD_MAX);
  });
});
