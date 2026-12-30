// Hard breaks. Where a work ends a passage on purpose at a break in its text (a scene break: a row of asterisks, an
// ornament, the wider space a print leaves between two scenes or two days of a diary), its grouping never runs a
// passage across the break, and the unit after the break says so with `breakBefore: true`, so that no merge joins the
// two again: not the boundary review's or the placement review's, nor a verbatim repeat's (reviewable in
// scripts/lib/review.mjs, applyPlacements in scripts/lib/placement.mjs, mergeRepeats in scripts/lib/repeats.mjs).
// A section's end needs none: no merge crosses one.

/** A passage as a unit: a text becomes { text }, a unit stays as it is. */
const asUnit = (passage) => (typeof passage === "string" ? { text: passage } : passage);

/**
 * The units of a run of scenes, each scene grouped on its own: `group(scene, k)` gives the k-th scene's passages, as
 * texts or as units ({ text, … }), in order. A text becomes { text }, and the first unit of every scene after the
 * first that gave any opens after a hard break (`breakBefore: true`). A scene that gives none (every passage left out)
 * still parts the scenes around it.
 */
export function byScene(scenes, group) {
  const units = [];
  scenes.forEach((scene, k) => {
    const grouped = group(scene, k).map(asUnit);
    if (units.length > 0 && grouped.length > 0) grouped[0] = { ...grouped[0], breakBefore: true };
    units.push(...grouped);
  });
  return units;
}

/** The texts of units (byScene's), for a step that takes passages as texts, such as renderUnits. */
export const textsOf = (units) => units.map((unit) => unit.text);

/**
 * `units` made one for one from `passages` (byScene's units, or any with `breakBefore`), in order, such as renderUnits
 * makes from their texts, each with the hard break its passage opens after. Throws (naming `what`) unless there is one
 * unit for each passage.
 */
export function keepBreaks(passages, units, what = "keepBreaks") {
  if (units.length !== passages.length) throw new Error(`${what}: ${units.length} units for ${passages.length} passages`);
  return units.map((unit, i) => (passages[i].breakBefore ? { ...asUnit(unit), breakBefore: true } : unit));
}
