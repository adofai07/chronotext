import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { loadPlacements } from "./placement.mjs";
import { loadReviews } from "./review.mjs";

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
