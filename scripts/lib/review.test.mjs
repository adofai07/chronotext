import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { applyPlacements, loadPlacements, placementContexts, placementKey } from "./placement.mjs";
import { applyReviews, loadReviews, reviewKey, reviewable } from "./review.mjs";

const dir = mkdtempSync(join(tmpdir(), "review-answers-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("reading the review answers while a review appends to them", () => {
  it("takes every finished line and leaves a line still being written", () => {
    const file = join(dir, "boundaries.jsonl");
    writeFileSync(file, `${JSON.stringify({ key: "a", decision: "merge", reason: "x" })}\n${JSON.stringify({ key: "b", decision: "keep", reason: "y" })}\n{"key":"c","deci`);
    const reviews = loadReviews(file);
    expect([...reviews.keys()]).toEqual(["a", "b"]);
    expect(reviews.get("a")).toEqual({ decision: "merge", reason: "x" });
  });

  it("reads a finished file whole, and a missing one as empty", () => {
    const file = join(dir, "placements.jsonl");
    writeFileSync(file, `${JSON.stringify({ key: "p", placeable: false, join: "next", reason: "z" })}\n`);
    expect(loadPlacements(file).get("p")).toEqual({ placeable: false, join: "next", reason: "z" });
    expect(loadReviews(join(dir, "none.jsonl")).size).toBe(0);
  });
});

describe("a hard break, which no review's merge crosses", () => {
  const unit = (text, extra = {}) => ({ bookIndex: 0, section: "1. Los ladrones", text, ...extra });
  // The last words of a scene and the first of the next, after the print's ornament.
  const scene = [unit("Me dormí."), unit("A la mañana siguiente salimos.", { breakBefore: true }), unit("Hacía frío.")];

  it("is not a boundary the review is asked about, and its answers are not applied", () => {
    expect(reviewable(scene[0], scene[1])).toBe(false);
    expect(reviewable(scene[1], scene[2])).toBe(true);
    const reviews = new Map(scene.slice(1).map((b, i) => [reviewKey("T", scene[i].text, b.text), { decision: "merge", reason: "" }]));
    const { units, merged, missing } = applyReviews(scene, "T", reviews);
    expect(units.map((u) => u.text)).toEqual(["Me dormí.", "A la mañana siguiente salimos. Hacía frío."]);
    // The block keeps the mark of the break it opens after.
    expect(units[1].breakBefore).toBe(true);
    expect([merged, missing]).toEqual([1, 0]);
  });

  it("ends a passage's neighbourhood for the placement review, as a section's end does", () => {
    expect(placementContexts(scene).map(({ previous, next }) => [previous, next])).toEqual([
      ["", ""],
      ["", "Hacía frío."],
      ["A la mañana siguiente salimos.", ""],
    ]);
    const say = (join) => ({ placeable: false, join, reason: "" });
    const contexts = placementContexts(scene);
    const answers = (joins) => new Map(contexts.map(({ unit: u, previous, next }, i) => [placementKey("T", previous, u.text, next), say(joins[i])]));
    // An answer naming the neighbour across the break is not applied.
    expect(applyPlacements(scene, "T", answers(["next", "previous", "none"])).units.map((u) => u.text)).toEqual(scene.map((u) => u.text));
    expect(applyPlacements(scene, "T", answers(["none", "next", "none"])).units.map((u) => u.text)).toEqual(["Me dormí.", "A la mañana siguiente salimos. Hacía frío."]);
  });
});

describe("marks a cut added, which no merge leaves inside a block", () => {
  const unit = (text, extra = {}) => ({ bookIndex: 0, section: "二十二", text, ...extra });
  // The dharani ends no sentence and closes nothing; the passage after it reopens the monk's tale with a 「 of its own.
  const dharani = unit("私は陀羅尼を呪した。\n若有女人", { opens: "「" });
  const after = unit("「と一心不乱、さっと木の葉を捲いて。」", { opens: "「" });
  // A speech cut inside its quotation, closed and reopened: those marks mirror each other, and go in the join.
  const cut = [unit("「行こう。", { closes: "」" }), unit("「早く。」", { opens: "「" })].map((u, i) => (i ? u : { ...u, text: "「行こう。」" }));

  it("is not a boundary the review is asked about, and the placement review does not join it", () => {
    expect(reviewable(dharani, after)).toBe(false);
    expect(reviewable(cut[0], cut[1])).toBe(true);
    const reviews = new Map([[reviewKey("T", dharani.text, after.text), { decision: "merge", reason: "" }]]);
    expect(applyReviews([dharani, after], "T", reviews).units.map((u) => u.text)).toEqual([dharani.text, after.text]);
    const contexts = placementContexts([dharani, after]);
    const joins = ["next", "previous"];
    const answers = new Map(contexts.map(({ unit: u, previous, next }, i) => [placementKey("T", previous, u.text, next), { placeable: false, join: joins[i], reason: "" }]));
    expect(applyPlacements([dharani, after], "T", answers).units.map((u) => u.text)).toEqual([dharani.text, after.text]);
    const mirrored = new Map([[reviewKey("T", cut[0].text, cut[1].text), { decision: "merge", reason: "" }]]);
    expect(applyReviews(cut, "T", mirrored).units.map((u) => u.text)).toEqual(["「行こう。 早く。」"]);
  });
});

describe("a verbatim repeat, which no review's merge makes", () => {
  const unit = (text) => ({ bookIndex: 0, section: "Vierter Unterabschnitt", text });
  // A statute repeats two paragraphs in two of its sections; the verbatim repeats' merge joined them in the second.
  const units = [
    unit("§ 342d Pflichten."),
    unit("(4) Die Pflichten erlöschen."),
    unit("(5) Umsatzerlöse sind der Betrag."),
    unit("§ 342e Zweigniederlassungen."),
    unit("(4) Die Pflichten erlöschen. (5) Umsatzerlöse sind der Betrag."),
  ];

  it("is not made by the boundary review's", () => {
    const merge = (...pairs) => new Map(pairs.map((i) => [reviewKey("HGB", units[i].text, units[i + 1].text), { decision: "merge", reason: "" }]));
    const { units: out, merged } = applyReviews(units, "HGB", merge(1));
    expect(out.map((u) => u.text)).toEqual(units.map((u) => u.text));
    expect(merged).toBe(0);
    // The same join, in a block that repeats nothing, is made.
    expect(applyReviews(units, "HGB", merge(0, 1)).units.map((u) => u.text)).toEqual([
      "§ 342d Pflichten. (4) Die Pflichten erlöschen. (5) Umsatzerlöse sind der Betrag.",
      ...units.slice(3).map((u) => u.text),
    ]);
  });

  it("is not made by the placement review's", () => {
    const contexts = placementContexts(units);
    const joins = ["none", "next", "none", "none", "none"];
    const answers = new Map(contexts.map(({ unit: u, previous, next }, i) => [placementKey("HGB", previous, u.text, next), { placeable: joins[i] === "none", join: joins[i], reason: "" }]));
    expect(applyPlacements(units, "HGB", answers).units.map((u) => u.text)).toEqual(units.map((u) => u.text));
  });
});
