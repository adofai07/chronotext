// Prose with verse and lines set in it, for the Spanish work modules (a helper, not a work: the name starts with
// "_"). The grouper lives in scripts/lib/sources/prose-verse.mjs, which groups in each language its helpers are bound
// to; this keeps it to Spanish and keeps the Spanish modules' imports. Written for the Golden Age prose (don-quijote,
// lazarillo-de-tormes, el-buscon, rinconete-y-cortadillo, el-coloquio-de-los-perros, el-conde-lucanor, and
// la-celestina's prose and verse outside its speeches), which sets verse into its narrative: the poems the Quijote's
// characters sing or read, the jácaras of the Buscón, the seguidillas sung at Monipodio's, the couplets that close
// each of Patronio's exemplos; and lines the print sets apart: a letter's heading, a poem's title, the heading of a
// list.
//
//   groupBlocks(blocks, helpers, options) → units [{ text, joinBefore?, opens?, closes? }]
//   verseBlock(lines, before), proseBlock(text, before) → a block

import { groupBlocks as groupBlocksIn } from "../../lib/sources/prose-verse.mjs";

export { proseBlock, verseBlock } from "../../lib/sources/prose-verse.mjs";

/**
 * Groups a section's blocks as groupBlocks in scripts/lib/sources/prose-verse.mjs does. The helpers are a Spanish work
 * module's (groupProse, splitSentences, detectQuoteStyle, bound to Spanish), and any others throw, as groupCut's do.
 */
export function groupBlocks(blocks, helpers, options) {
  if (helpers.lang !== "es") throw new Error(`groupCut: the helpers are bound to "${helpers.lang}", not Spanish`);
  return groupBlocksIn(blocks, helpers, options);
}
