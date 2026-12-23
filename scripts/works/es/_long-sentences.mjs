// Sentences longer than a card, for the Spanish work modules that cut them at their clauses instead of leaving
// them out (a helper, not a work: the name starts with "_"). The English modules have their own
// (en/_long-sentences.mjs, en/_gutenberg-novel.mjs), which read only “” and cut at English clause marks.
//
// groupProse (scripts/lib/chunker.mjs) leaves out a sentence longer than a card: its hardMax, 650 characters
// scaled for Spanish (715), with the quotation marks it may add. Golden Age and nineteenth-century prose runs
// many such periods, clause after clause, with only ; and : inside (Gutenberg's Quijote has 138, Bernal Díaz's
// Historia verdadera over a thousand). `groupCut(paragraphs, helpers, options)` groups a section's paragraphs as
// groupProse does, after cutting each sentence longer than CARD at its clause ends (cutSentence):
//   - after ; or : and any closing marks, and with `commas` after a comma too (a passage that ends on one counts
//     as cut mid-sentence in the corpus checks), but never inside a parenthesis or a dialogue incise (—dijo
//     Sancho—), which would open on one card and close on the next;
//   - into pieces of at most LONGEST characters, aiming at pieces of about PIECE, and preferring a clause that
//     opens with a capital, a figure or a mark that opens a sentence (¿ ¡ «) to one that opens in lower case.
// Each piece after the first opens a paragraph of its own, so groupProse ends a passage on a piece and goes on
// with the next; the first may share its passage with the sentences before it, and the last with those after it.
// A sentence with no clause end to cut at is left to groupProse, which leaves it out and tells `onDrop`.
//
// Quotations: where a sentence is cut inside a quotation («», or the work's own quotation style), the next piece
// reopens it, as a paragraph does that carries a quotation on, so that groupProse closes it at the end of the
// passage before (») and opens it again at the start of the next («). Two pieces of a sentence are too long to
// share a passage, but should groupProse put a reopening piece after the text before it all the same, the marks
// come out again there, and the passage reads as the source does.

import { QUOTE_MARKS, continuesQuotation, quoteDepthAfter } from "../../lib/chunker.mjs";
import { scaled } from "../../lib/languages.mjs";

/** groupProse's hardMax in Spanish: the longest passage it keeps, with the quotation marks it adds. */
const HARD_MAX = scaled(650, "es");
/** The longest sentence groupProse surely keeps (its hardMax less the two quotation marks a cut may add). */
export const CARD = HARD_MAX - 2;
/**
 * The longest piece of a cut sentence: with the mark that reopens a quotation and REOPENED before it, and the mark
 * that closes it after, it still fits on a card.
 */
export const LONGEST = HARD_MAX - 3;
/** The length the pieces of a cut sentence aim at. */
const PIECE = scaled(520, "es");
/** The shortest a piece before the last may be, and the shortest the last may be, so that none is left out as a fragment. */
const FIRST_MIN = scaled(100, "es");
const LAST_MIN = scaled(60, "es");
/** What a clause that opens a piece the cut prefers opens with: a capital or a figure, behind any mark that opens a sentence. */
const OPENS = /^[¿¡«“"‘(—–]*[\p{Lu}\p{N}]/u;
/**
 * U+E001 (private use), set after the mark a piece reopens a quotation with while it is grouped, so that the mark
 * is told from the source's own marks and taken out again (see groupCut).
 */
const REOPENED = "\uE001";

/**
 * Which characters of a Spanish sentence are inside a dialogue incise: inside[i] for the character at i. An incise
 * opens with a dash before a lower-case word, as the Spanish rules read one (inciseDepths in scripts/lib/chunker.mjs:
 * —dijo Sancho—, —que así se llamaba—), with or without a space between them, and closes at the next dash, or runs
 * to the end of the sentence. The dash that opens the sentence, a line of dialogue, opens none; nor does a dash before
 * anything else: it opens a speech set after other marks (a tale carried on, "»—Paréceme, ¡oh Anselmo!…"; a speaker's
 * name, "BERGANZA.—«Digo, pues…"; a colon, "allí mismo:—¡Calle usted…"), or parts the items of a run (El conde
 * Lucanor's proverbs, "…la vida—Errar para perdonar…"), and sets no incise apart.
 */
function insideIncise(sentence) {
  const inside = new Array(sentence.length).fill(false);
  let open = false;
  for (let i = 0; i < sentence.length; i++) {
    if (/[—–]/.test(sentence[i])) {
      if (open) open = false;
      else if (i > 0 && /^\s?\p{Ll}/u.test(sentence.slice(i + 1, i + 3))) open = true;
    }
    inside[i] = open;
  }
  return inside;
}

/**
 * Where a Spanish sentence may be cut: after ; or : (and with `commas`, after a comma) and any closing marks,
 * before the space. Not inside a parenthesis, nor inside a dialogue incise (insideIncise: —Señor —dijo Sancho—; …
 * may be cut after the incise, not inside it). `opens`: the clause after the point opens with a capital, a figure or
 * a mark that opens a sentence.
 */
export function clausePoints(sentence, { commas = false } = {}) {
  const points = [];
  const incise = insideIncise(sentence);
  for (const m of sentence.matchAll(/([;:,])([»”’)\]]*)(\s+)/g)) {
    if (m[1] === "," && !commas) continue;
    const end = m.index + m[1].length + m[2].length;
    const before = sentence.slice(0, end);
    const count = (re) => (before.match(re) ?? []).length;
    if (count(/\(/g) > count(/\)/g) || incise[m.index]) continue;
    const next = end + m[3].length;
    points.push({ end, next, weak: m[1] === ",", opens: OPENS.test(sentence.slice(next)) });
  }
  return points;
}

/**
 * Where a sentence longer than CARD is cut ([{ end, next }]: a piece ends at `end` and the next starts at `next`),
 * into pieces of at most LONGEST characters, at clausePoints; none for a shorter sentence, or for one with no
 * clause end to cut it at.
 */
function cutPoints(sentence, options) {
  if (sentence.length <= CARD) return [];
  const points = clausePoints(sentence, options);
  const cuts = [];
  let start = 0;
  while (sentence.length - start > LONGEST) {
    const rest = sentence.length - start;
    const ideal = start + rest / Math.ceil(rest / PIECE);
    const fitting = points.filter((p) => p.end - start >= FIRST_MIN && p.end - start <= LONGEST && sentence.length - p.next >= LAST_MIN);
    if (!fitting.length) return [];
    // A comma only where no ; or : will do; among the rest, the one nearest the ideal length, a clause that opens a
    // sentence counting as nearer.
    const cost = (p) => Math.abs(p.end - ideal) + (p.weak ? 1000 : 0) - (p.opens ? 60 : 0);
    const best = fitting.reduce((a, b) => (cost(b) < cost(a) ? b : a));
    cuts.push(best);
    start = best.next;
  }
  return cuts;
}

/**
 * A sentence cut at its clause ends into pieces of at most LONGEST characters, or the sentence alone where it fits
 * on a card or has no clause end to cut it at. Joined with spaces, the pieces are the sentence again. `commas`: cut
 * after a comma where no ; or : will do.
 */
export function cutSentence(sentence, { commas = false } = {}) {
  const cuts = cutPoints(sentence, { commas });
  return [0, ...cuts.map((p) => p.next)].map((from, i) => sentence.slice(from, cuts[i]?.end ?? sentence.length));
}

/**
 * A paragraph as one or more paragraphs, broken where a sentence longer than CARD is cut. A piece that starts
 * inside a quotation groupProse would not know is open there opens with the mark that opens one and REOPENED: a
 * piece after a cut inside one, and the first piece where the paragraph carries on a quotation (it closes one it
 * never opens, as groupProse reads a paragraph) and the piece does not close it itself. The quotation is read as
 * groupProse reads it (continuesQuotation, quoteDepthAfter).
 */
function cutParagraph(paragraph, sentences, quoteStyle, options) {
  const out = [];
  let from = 0;
  let at = 0;
  for (const sentence of sentences) {
    at = paragraph.indexOf(sentence, at);
    if (at < 0) throw new Error(`groupCut: the sentences do not rebuild "${paragraph.slice(0, 60)}…"`);
    for (const { end, next } of cutPoints(sentence, options)) {
      out.push({ from, to: at + end });
      from = at + next;
    }
    at += sentence.length;
  }
  if (out.length === 0) return [paragraph];
  out.push({ from, to: paragraph.length });
  const [open] = QUOTE_MARKS[quoteStyle];
  const start = continuesQuotation(paragraph, quoteStyle) ? 1 : 0;
  return out.map(({ from, to }) => {
    const piece = paragraph.slice(from, to);
    const inside = from === 0 ? start > 0 && !continuesQuotation(piece, quoteStyle) : quoteDepthAfter(paragraph.slice(0, from), quoteStyle, start) > 0;
    return inside ? `${open}${REOPENED}${piece}` : piece;
  });
}

/**
 * Groups one section's Spanish paragraphs into passages as groupProse(paragraphs, options) does, after cutting each
 * sentence longer than CARD at its clause ends, as the header says. The helpers are a Spanish work module's
 * (`groupProse`, `splitSentences` and `detectQuoteStyle`, bound to Spanish), so that sentences are split here as
 * groupProse splits them. `options` are groupProse's, with its own card (hardMax), and `quoteStyle` detected from
 * the paragraphs where it is not given; `commas` cuts after a comma where no ; or : will do.
 */
export function groupCut(paragraphs, { lang, groupProse, splitSentences, detectQuoteStyle }, { commas = false, ...options } = {}) {
  if (lang !== "es") throw new Error(`groupCut: the helpers are bound to "${lang}", not Spanish`);
  if (options.hardMax !== undefined) throw new Error("groupCut: cuts for groupProse's own hardMax, which options may not change");
  // From the source's marks, before any piece reopens a quotation.
  const quoteStyle = options.quoteStyle ?? detectQuoteStyle(paragraphs.join(" "));
  const [open, close] = QUOTE_MARKS[quoteStyle];
  const split = (text) => splitSentences(text, { wholeQuoteMax: CARD, ...options.sentences });
  const cut = paragraphs.flatMap((paragraph) => cutParagraph(paragraph, split(paragraph), quoteStyle, { commas }));
  const reopened = `${open}${REOPENED}`;
  return groupProse(cut, { ...options, quoteStyle }).map((passage) => {
    // A passage that opens with a reopening piece opens the quotation with its mark; inside a passage, the mark goes,
    // and so does the one groupProse closed the quotation with before it.
    let text = passage.replaceAll(`${close} ${reopened}`, " ");
    if (text.startsWith(reopened)) text = `${open}${text.slice(reopened.length)}`;
    text = text.replaceAll(reopened, "");
    if (text.includes(REOPENED)) throw new Error(`groupCut: a reopening mark is left in "${text.slice(0, 60)}…"`);
    return text;
  });
}
