// The placement review: for each passage it decides whether a reader who knows the work could tell
// roughly where it comes from by its own text, and if not, which neighbour of its section (the passage
// before or after it) supplies what is missing. It never edits the text and never takes a passage out of
// play: an unplaceable passage is only ever joined to that neighbour. Its answers are cached in
// .cache/review/placements.jsonl, and the book build applies them after the boundary review's merges.

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { MERGED_MAX, mergedMax } from "./review.mjs";
import { joinUnits, joinable, keepsUnique, repeatCounts } from "./repeats.mjs";

/** Bump when the placement question changes, so cached answers to the old question are not reused. */
export const PLACEMENT_VERSION = 1;
/**
 * How many times the answers are looked up again on the merged passages: a merge gives its block and the
 * blocks beside it new neighbourhoods, which need answers of their own (see applyPlacements).
 */
export const PLACEMENT_ROUNDS = 8;

/**
 * An answer holds only in the context it was given: the work, the passage, and the passages just before
 * and after it in its section ("" where the section ends there).
 */
export const placementKey = (title, previous, text, next) =>
  createHash("sha1").update(JSON.stringify([PLACEMENT_VERSION, title, previous, text, next])).digest("hex");

/**
 * Reads the placement cache (JSON lines of { key, placeable, join, reason, … }) into a Map by key. As for
 * loadReviews, the text after the last newline may be a line still being written, and is left for the next read.
 */
export function loadPlacements(file) {
  const placements = new Map();
  if (!existsSync(file)) return placements;
  for (const line of readFileSync(file, "utf8").split("\n").slice(0, -1)) {
    if (!line) continue;
    const { key, placeable, join, reason } = JSON.parse(line);
    placements.set(key, { placeable, join, reason });
  }
  return placements;
}

/**
 * Whether `b`, the unit after `a`, is its neighbour: in the same book and section, and not after a hard break (`b`'s
 * `breakBefore`, see reviewable in scripts/lib/review.mjs), which ends a neighbourhood as a section's end does.
 */
const sameSection = (a, b) => a !== undefined && b !== undefined && a.bookIndex === b.bookIndex && a.section === b.section && !b.breakBefore;

/**
 * Each unit with the texts of its neighbours in the same book and section, on its side of any hard break ("" where
 * there is none), as the placement review is shown them: [{ unit, previous, next }].
 */
export const placementContexts = (units) =>
  units.map((unit, i) => ({
    unit,
    previous: sameSection(units[i - 1], unit) ? units[i - 1].text : "",
    next: sameSection(unit, units[i + 1]) ? units[i + 1].text : "",
  }));

/**
 * Joins each passage the cached answers call unplaceable to the neighbour they name ("previous" or "next"),
 * when that neighbour is in the same book and section, on the same side of any hard break (placementContexts), and
 * the joined block still fits on a card (MERGED_MAX
 * for the work, `maxMerged`; for a book in another language, its own: mergedMax) and repeats no other passage of the
 * work word for word (keepsUnique in scripts/lib/repeats.mjs). Merges put back the seam
 * the cut took out and drop the marks added at a cut quotation (joinUnits), and none is made where marks a cut added
 * would stay inside the block (joinable in scripts/lib/repeats.mjs). An answer of "none", or one that cannot be
 * applied, leaves the passage as it is, still in play.
 *
 * The answers are read left to right for the passages as they stand, and a passage takes part in at most
 * one merge a round: one that asks to join a block already merged this round waits. A merge changes what
 * its block and the blocks beside it are shown with, so the next round looks their answers up afresh (an
 * answer is only ever applied in the context it was given); rounds go on until one merges nothing, at most
 * PLACEMENT_ROUNDS. Returns { units, merged, missing } — `missing` counts the passages left whose context
 * has no cached answer yet.
 */
export function applyPlacements(units, title, placements, { joiner = " ", maxMerged = MERGED_MAX, rounds = PLACEMENT_ROUNDS } = {}) {
  let list = units.map((unit) => ({ ...unit }));
  let merged = 0;
  const answerFor = ({ unit, previous, next }) => placements.get(placementKey(title, previous, unit.text, next));
  for (let round = 0; round < rounds; round++) {
    const contexts = placementContexts(list);
    const counts = repeatCounts(list);
    const out = [];
    // Whether the last block in `out` is already a merge of this round.
    let lastMerged = false;
    let changed = false;
    for (let i = 0; i < list.length; i++) {
      const unit = list[i];
      const answer = answerFor(contexts[i]);
      const join = answer?.placeable === false ? answer.join : undefined;
      const block = out.at(-1);
      if (join === "previous" && sameSection(list[i - 1], unit) && joinable(block, unit) && !lastMerged) {
        const joined = joinUnits(block, unit, joiner);
        if (joined.text.length <= mergedMax(block, maxMerged) && keepsUnique(counts, block, unit, joined)) {
          out[out.length - 1] = joined;
          lastMerged = true;
          merged++;
          changed = true;
          continue;
        }
      }
      if (join === "next" && sameSection(unit, list[i + 1]) && joinable(unit, list[i + 1])) {
        const joined = joinUnits(unit, list[i + 1], joiner);
        if (joined.text.length <= mergedMax(unit, maxMerged) && keepsUnique(counts, unit, list[i + 1], joined)) {
          out.push(joined);
          lastMerged = true;
          merged++;
          changed = true;
          i++;
          continue;
        }
      }
      out.push(unit);
      lastMerged = false;
    }
    list = out;
    if (!changed) break;
  }
  const missing = placementContexts(list).filter((context) => !answerFor(context)).length;
  return { units: list, merged, missing };
}
