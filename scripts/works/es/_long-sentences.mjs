// Sentences longer than a card, for the Spanish work modules that cut them at their clauses instead of leaving
// them out (a helper, not a work: the name starts with "_"). The cutter lives in scripts/lib/sources/long-sentences.mjs,
// which cuts in each language by its own marks (CLAUSE_RULES there); this binds it to Spanish and keeps the Spanish
// modules' imports.
//
// groupProse (scripts/lib/chunker.mjs) leaves out a sentence longer than a card: its hardMax, 650 characters
// scaled for Spanish (715), with the quotation marks it may add. Golden Age and nineteenth-century prose runs
// many such periods, clause after clause, with only ; and : inside (Gutenberg's Quijote has 138, Bernal Díaz's
// Historia verdadera over a thousand). `groupCut(paragraphs, helpers, options)` groups a section's paragraphs as
// groupProse does, after cutting each sentence longer than CARD at its clause ends (cutSentence):
//   - after ; or : and any closing marks, and with `commas` after a comma too (a passage that ends on one counts
//     as cut mid-sentence in the corpus checks), but never inside a parenthesis or a dialogue incise (—dijo
//     Sancho—), which would open on one card and close on the next;
//   - into pieces of at most LONGEST characters, aiming at pieces of about 572, and preferring a clause that
//     opens with a capital, a figure or a mark that opens a sentence (¿ ¡ «) to one that opens in lower case.
// Each piece after the first opens a paragraph of its own, so groupProse ends a passage on a piece and goes on
// with the next; the first may share its passage with the sentences before it, and the last with those after it.
// A sentence with no clause end to cut at is left to groupProse, which leaves it out and tells `onDrop`. Where a
// sentence is cut inside a «» quotation, the next piece reopens it, so that groupProse closes it at the end of one
// passage and opens it again at the start of the next.
//
// An incise is read as the Spanish rules read one: it opens with a dash before a lower-case word (with or without a
// space between them) and closes at the next dash, or runs to the end of the sentence. The dash that opens the
// sentence opens none, nor does a dash before anything else, which opens a speech set after other marks (a tale
// carried on, »—Paréceme…; a speaker's name, BERGANZA.—«Digo…; a colon, allí mismo:—¡Calle usted…) or parts the
// items of a run (El conde Lucanor's proverbs, "…la vida—Errar para perdonar…").

import { clausePoints as clausePointsIn, cutLimits, cutSentence as cutSentenceIn, groupCut as groupCutIn } from "../../lib/sources/long-sentences.mjs";

const LIMITS = cutLimits("es");
/** The longest sentence groupProse surely keeps in Spanish (its hardMax less the two quotation marks a cut may add). */
export const CARD = LIMITS.card;
/** The longest piece of a cut Spanish sentence, which still fits on a card with the marks a cut adds. */
export const LONGEST = LIMITS.longest;

/** Where a Spanish sentence may be cut (clausePoints in scripts/lib/sources/long-sentences.mjs, in Spanish). */
export const clausePoints = (sentence, { commas = false } = {}) => clausePointsIn(sentence, { commas, lang: "es" });

/** A Spanish sentence cut at its clause ends (cutSentence in scripts/lib/sources/long-sentences.mjs, in Spanish). */
export const cutSentence = (sentence, { commas = false } = {}) => cutSentenceIn(sentence, { commas, lang: "es" });

/**
 * Groups one section's Spanish paragraphs as groupCut in scripts/lib/sources/long-sentences.mjs does. The helpers are
 * a Spanish work module's (`groupProse`, `splitSentences` and `detectQuoteStyle`, bound to Spanish), and any others
 * throw, since a Spanish module's sentences must be cut by the Spanish marks.
 */
export function groupCut(paragraphs, helpers, options) {
  if (helpers.lang !== "es") throw new Error(`groupCut: the helpers are bound to "${helpers.lang}", not Spanish`);
  return groupCutIn(paragraphs, helpers, options);
}
