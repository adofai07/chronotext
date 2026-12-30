import { describe, expect, it } from "vitest";
import { applyPlacements, placementContexts } from "./placement.mjs";
import { mergeRepeats } from "./repeats.mjs";
import { applyReviews, reviewKey } from "./review.mjs";
import { byScene, keepBreaks, textsOf } from "./scenes.mjs";

describe("byScene", () => {
  it("opens each scene after the first after a hard break, texts becoming units", () => {
    const units = byScene([["a", "b"], ["c"], ["d", "e"]], (scene) => scene.map((p) => p.toUpperCase()));
    expect(units).toEqual([{ text: "A" }, { text: "B" }, { text: "C", breakBefore: true }, { text: "D", breakBefore: true }, { text: "E" }]);
    expect(textsOf(units)).toEqual(["A", "B", "C", "D", "E"]);
  });

  it("keeps a unit's own fields and gives the group the scene's index", () => {
    const units = byScene([["a"], ["b"]], (scene, k) => [{ text: scene[0], joinBefore: "\n", k }]);
    expect(units).toEqual([
      { text: "a", joinBefore: "\n", k: 0 },
      { text: "b", joinBefore: "\n", k: 1, breakBefore: true },
    ]);
  });

  it("marks no break before the first unit, and still one after a scene that gives none", () => {
    const units = byScene([["dropped"], ["a"], ["gone"], ["b"]], (scene) => (scene[0] === "dropped" || scene[0] === "gone" ? [] : scene));
    expect(units).toEqual([{ text: "a" }, { text: "b", breakBefore: true }]);
  });
});

describe("keepBreaks", () => {
  it("gives the units made from the passages one for one their breaks", () => {
    const passages = [{ text: "a" }, { text: "b", breakBefore: true }];
    expect(keepBreaks(passages, [{ text: "A" }, { text: "B", joinBefore: "\n" }])).toEqual([{ text: "A" }, { text: "B", joinBefore: "\n", breakBefore: true }]);
    expect(() => keepBreaks(passages, [{ text: "AB" }], "work")).toThrow("work: 1 units for 2 passages");
  });
});

describe("hard breaks in the merges", () => {
  const units = byScene([["The end of a scene."], ["The next scene."]], (scene) => scene).map((unit) => ({ ...unit, bookIndex: 0, section: "1" }));

  it("are never crossed by the boundary review", () => {
    const reviews = new Map([[reviewKey("T", units[0].text, units[1].text), { decision: "merge" }]]);
    const { units: out, merged, missing } = applyReviews(units, "T", reviews);
    expect([out.length, merged, missing]).toEqual([2, 0, 0]);
  });

  it("end a neighbourhood for the placement review, as a section's end does", () => {
    expect(placementContexts(units).map(({ previous, next }) => [previous, next])).toEqual([
      ["", ""],
      ["", ""],
    ]);
    expect(applyPlacements(units, "T", new Map()).units).toHaveLength(2);
  });

  it("are never crossed by a verbatim repeat's merge", () => {
    const twice = (scenes) => byScene(scenes, (scene) => scene).map((unit) => ({ ...unit, bookIndex: 0, section: "1" }));
    // The two copies, each a scene of its own, stay as they are; in one scene they are joined.
    expect(mergeRepeats(twice([["Said twice."], ["Said twice."]]))).toMatchObject({ merged: 0, unresolved: ["Said twice."] });
    expect(mergeRepeats(twice([["Said twice.", "Said twice."]]))).toMatchObject({ merged: 1, unresolved: [] });
  });
});
