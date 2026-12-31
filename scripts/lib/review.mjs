// The boundary review: for each boundary between two neighbouring passages it decides "merge" or
// "keep", never editing the text. Its answers are cached in .cache/review/boundaries.jsonl, and the
// book build applies them.

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { scaled } from "./languages.mjs";
import { joinUnits, joinable, keepsUnique, repeatCounts } from "./repeats.mjs";

/** Bump when the review question changes, so cached answers to the old question are not reused. */
export const REVIEW_VERSION = 2;
/** A merge must still fit on a card (in English; other languages scale it, see LANGUAGE_SCALE). */
export const MERGED_MAX = 650;

export const reviewKey = (title, a, b) => createHash("sha1").update(`${REVIEW_VERSION}\n${title}\n${a}\n${b}`).digest("hex");

/**
 * Reads the review cache (JSON lines of { key, decision, reason, … }) into a Map by key. Answers are appended
 * while a review runs, so the text after the last newline may be a line still being written: it is left for
 * the next read.
 */
export function loadReviews(file) {
  const reviews = new Map();
  if (!existsSync(file)) return reviews;
  for (const line of readFileSync(file, "utf8").split("\n").slice(0, -1)) {
    if (!line) continue;
    const { key, decision, reason } = JSON.parse(line);
    reviews.set(key, { decision, reason });
  }
  return reviews;
}

/**
 * The longest block a unit may be merged into: the work's `maxMerged`, or, for a unit of a book in another
 * language than its work's (its `lang`, see withLanguage in scripts/lib/languages.mjs), MERGED_MAX scaled for that
 * language.
 */
export const mergedMax = (unit, maxMerged = MERGED_MAX) => (unit.lang ? scaled(MERGED_MAX, unit.lang) : maxMerged);

/**
 * Two consecutive units the review looks at: same book and section, not parted by a hard break, and short enough to
 * join with what separated them (`b.joinBefore`, else the work's joiner; see joinUnits). A module marks a hard break
 * with `breakBefore: true` on the unit after it, where it ends a passage on purpose and no merge may undo that: a
 * scene break, which its passages never cross. No merge crosses one: not the review's (applyReviews), the placement
 * review's (applyPlacements in scripts/lib/placement.mjs) or a verbatim repeat's (mergeRepeats in
 * scripts/lib/repeats.mjs). Nor does any merge join two units where the marks a cut added would stay inside the block
 * (joinable in scripts/lib/repeats.mjs).
 */
export const reviewable = (a, b, joiner = " ", maxMerged = MERGED_MAX) =>
  a.bookIndex === b.bookIndex &&
  a.section === b.section &&
  !b.breakBefore &&
  joinable(a, b) &&
  a.text.length + (b.joinBefore ?? joiner).length + b.text.length <= mergedMax(a, maxMerged);

/**
 * Joins consecutive units wherever the cached review says "merge", as long as the growing block
 * still fits within MERGED_MAX (for its language: mergedMax), each with the separator its cut took
 * out (joinUnits), and does not repeat another passage of the work word for word (keepsUnique in
 * scripts/lib/repeats.mjs). Keys use the
 * original neighbouring texts, so the result does not depend on the order merges are applied.
 * Returns { units, merged, missing } — `missing` counts reviewable boundaries with no cached answer
 * (left unmerged).
 */
export function applyReviews(units, title, reviews, { joiner = " ", maxMerged = MERGED_MAX } = {}) {
  const out = [];
  let merged = 0;
  let missing = 0;
  const counts = repeatCounts(units);
  units.forEach((unit, i) => {
    const previous = units[i - 1];
    const block = out.at(-1);
    if (previous && reviewable(previous, unit, joiner, maxMerged)) {
      const answer = reviews.get(reviewKey(title, previous.text, unit.text));
      if (!answer) missing++;
      else if (answer.decision === "merge") {
        // Marks a work added where it cut a quotation or note go again (joinUnits).
        const joined = joinUnits(block, unit, joiner);
        if (joined.text.length <= mergedMax(block, maxMerged) && keepsUnique(counts, block, unit, joined)) {
          out[out.length - 1] = joined;
          merged++;
          return;
        }
      }
    }
    out.push({ ...unit });
  });
  return { units: out, merged, missing };
}
