// Grouping for English novels read from Project Gutenberg plain text, for the English work modules (a
// helper, not a work: the name starts with "_").
//
// groupProse skips a sentence longer than a card and drops a fragment under 40 characters that cannot
// join the passage before it: a chapter's one-line ending ("And Colin was asleep."), an opening of short
// exclamations ("“Tom!” No answer. “TOM!” No answer."), a letter's dateline. Children's novels have both,
// and Anne of Green Gables opens on an 831-character sentence. Here nothing of the text is left out:
//
// - wholeUnits(sections, helpers, options): a work's units ({ section, text, joinBefore?, opens?, closes? }) from
//   parseProse's sections, grouped as groupProse groups them, except that
//   - a sentence longer than LONG keeps a card of its own, whole, while the corpus tests' share of cards
//     over 650 characters allows (0.2%, the shortest such sentences first, none over MAX), and is cut at
//     its clauses otherwise (cutClauses): a passage may then end on a clause, and the next one starts in
//     lower case, as the corpus tests allow for a few sentences longer than a card;
//   - a passage shorter than SHORT joins a neighbour (joinShort).
// - cutClauses(sentence): cut after a semicolon or colon, else a comma (each followed by a space, so a cut
//   never moves a word), as near the middle as can be, until every piece is at most LONG.
// - joinShort(passages): a passage under SHORT characters joins the next one when it leads into it (it
//   ends on , ; : or a dash: "“DEAR GIRLS,—"), else the one before, as long as both fit on a card; one
//   that leads in joins the next while it is under LEAD_IN (a letter's dateline and greeting).
//
// Verse keeps its lines: a module marks them with LINE in its `prepare` (markVerse), and restoreLines
// turns the marks into line breaks once the passages are made. The mark sits at the end of each line but
// the last, and at the start of the stanza and of the paragraph after it, so both start a line on the
// card (a stanza that follows another, after a blank line). A stanza stays whole, as one sentence: no
// sentence ends at a line's end (the mark comes between the stop and the space), nor inside a line
// ("Alabama, goodbye! I love thee well!"), where GLUE comes between the stop and the space. A stanza
// longer than a card is cut at the end of a line. A passage cut where a line starts keeps the line break
// (or the blank line before a stanza) as its joinBefore, so a later merge starts the line again.

import { quoteDepthAfter, QUOTE_MARKS } from "../../lib/chunker.mjs";

/** A sentence longer than this is too long for groupProse (650 with room for added quotation marks). */
export const LONG = 600;
/** The longest sentence that may keep a card of its own (the corpus tests' longest passage). */
export const MAX = 900;
/** A passage shorter than this joins a neighbour (groupProse's own `minKeep`). */
export const SHORT = 40;
/** A passage shorter than this that leads into the next one ("“NEW YORK, November.” / “DEAR MARMEE AND BETH,—”") joins it. */
export const LEAD_IN = 60;
/** What two joined passages may not exceed: a card (MERGED_MAX in scripts/lib/review.mjs). */
const CARD = 650;
/** Marks a line break in verse until the passages are made (U+2063 INVISIBLE SEPARATOR: not whitespace). */
export const LINE = "\u2063";
/**
 * Keeps the sentences of a line of verse together (U+2060 WORD JOINER between the stop and the space: no
 * sentence ends there, and the cleaning keeps the space). restoreLines takes it out again.
 */
export const GLUE = "\u2060";

/**
 * A work's (or one book's) units from its sections ([{ label, paragraphs }], as parseProse returns
 * them), their verse marks turned into line breaks (restoreLines). `helpers` are the chunking helpers a
 * work module's `units` gets ({ groupProse, splitSentences, renderUnits }); `options` go to groupProse
 * and must name the `quoteStyle` of the whole text. A unit cut where a line of verse or the paragraph
 * after it starts keeps the line break (or the blank line before a stanza) as its `joinBefore`, so a
 * later merge sets the verse off again.
 */
export function wholeUnits(sections, { groupProse, splitSentences, renderUnits }, options) {
  const sentencesOf = new Map(sections.flatMap((s) => s.paragraphs).map((p) => [p, splitSentences(p)]));
  const chars = sections.reduce((sum, s) => sum + s.paragraphs.reduce((n, p) => n + p.length + 1, 0), 0);
  // The corpus tests allow 0.2% of a work's cards over 650 characters, counting at least one card per 200 characters.
  const room = Math.floor((chars / 200) * 0.002);
  const long = [...sentencesOf.values()].flat().filter((s) => s.length > LONG);
  const whole = new Set(long.filter((s) => s.length <= MAX).sort((a, b) => a.length - b.length).slice(0, room));
  const [open, close] = QUOTE_MARKS[options.quoteStyle];

  return sections.flatMap((section) => {
    // Runs of paragraphs for groupProse, and the sentences kept whole between them.
    const runs = [[]];
    for (const paragraph of section.paragraphs) {
      const sentences = sentencesOf.get(paragraph);
      if (!sentences.some((s) => s.length > LONG)) {
        runs.at(-1).push(paragraph);
        continue;
      }
      let pending = [];
      let depth = 0;
      const flushPending = () => {
        if (pending.length) runs.at(-1).push(pending.join(" "));
        pending = [];
      };
      for (const sentence of sentences) {
        const before = depth;
        depth = quoteDepthAfter(sentence, options.quoteStyle, depth);
        if (sentence.length <= LONG) pending.push(sentence);
        else if (whole.has(sentence)) {
          flushPending();
          // Inside a quotation, the card closes and reopens it, as groupProse does where it cuts one.
          const [opens, closes] = [before > 0 ? open : "", depth > 0 ? close : ""];
          runs.push({ whole: { text: `${opens}${sentence}${closes}`, ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) } }, []);
        } else {
          // Each piece but the last ends mid-sentence, so groupProse carries it on into the next while both fit.
          flushPending();
          runs.at(-1).push(...cutClauses(sentence));
        }
      }
      flushPending();
    }
    // Each passage a unit with the quotation marks added at its edges (groupProse's `marks`), which its card keeps
    // for a later merge (renderUnits).
    const passages = runs.flatMap((run) => (run.whole ? [run.whole] : run.length ? groupProse(run, { ...options, minKeep: 1, marks: true }) : []));
    return renderUnits(joinShort(passages), restoreLines).map((unit) => ({ section: section.label, ...unit }));
  });
}

/** Cuts a sentence longer than LONG after a semicolon or colon, else a comma, until every piece fits. */
export function cutClauses(sentence) {
  if (sentence.length <= LONG) return [sentence];
  const middle = sentence.length / 2;
  // The end of a line of verse (a stop, LINE and a space) is the best place of all; then ; and :, then a comma.
  for (const mark of [new RegExp(`[.!?;:,]["”’]?${LINE} `, "g"), /[;:]["”’]? /g, /,["”’]? /g]) {
    let best = -1;
    for (const m of sentence.matchAll(mark)) {
      const at = m.index + m[0].length - 1; // the space after the mark
      if (at < 60 || sentence.length - at < 60) continue;
      if (best < 0 || Math.abs(at - middle) < Math.abs(best - middle)) best = at;
    }
    // A cut that leaves a piece of over three quarters of the sentence does not help much; try the next mark.
    if (best > 0 && Math.max(best, sentence.length - best) <= Math.max(LONG, sentence.length * 0.75)) {
      return [...cutClauses(sentence.slice(0, best)), ...cutClauses(sentence.slice(best + 1))];
    }
  }
  throw new Error(`cutClauses: no clause to cut at in "${sentence.slice(0, 80)}…"`);
}

/** A passage as it shows, without the verse marks. */
const shown = (text) => text.replace(/[\u2060\u2063]/g, "");

/**
 * Joins each passage under SHORT characters to the next one when it leads into it, else to the one before;
 * and a passage under LEAD_IN that leads into the next one to that one. The passages are units { text, opens?,
 * closes? }; two joined keep the first one's `opens` and the second one's `closes`.
 */
export function joinShort(passages) {
  const out = [...passages];
  const join = (a, b) => ({ text: `${a.text} ${b.text}`, ...(a.opens ? { opens: a.opens } : {}), ...(b.closes ? { closes: b.closes } : {}) });
  for (let i = 0; i < out.length; i++) {
    const leadsIn = /[,;:—-]["”’]?$/.test(out[i].text);
    const length = shown(out[i].text).length;
    if (length >= (leadsIn ? LEAD_IN : SHORT) || out.length === 1) continue;
    const toPrevious = length < SHORT && i > 0 && out[i - 1].text.length + 1 + out[i].text.length <= CARD;
    const toNext = i < out.length - 1 && out[i].text.length + 1 + out[i + 1].text.length <= CARD;
    if (toNext && (leadsIn || !toPrevious)) out.splice(i, 2, join(out[i], out[i + 1]));
    else if (toPrevious) out.splice(i - 1, 2, join(out[i - 1], out[i]));
    else continue;
    i = Math.max(-1, i - 2);
  }
  return out;
}

/**
 * Marks the verse in a Gutenberg body (blank-line separated blocks of hard-wrapped lines). For a block
 * with letters, not a heading (`isHeading(firstLine)`):
 * - `isVerse(lines)` true: it keeps its lines (LINE at the end of each line but the last) and starts a
 *   line (LINE and GLUE in front), after a blank line when the block before it was verse too (LINE twice:
 *   the next stanza);
 * - `isVerse(lines)` "block": it starts a line (LINE in front) but reads as prose, its lines joined (an
 *   item of a list set in);
 * - otherwise, when it follows one of those and is running text set flush left, it starts a line (LINE).
 * The marks in front go after any opening quotation mark, so that groupProse still sees the paragraph
 * reopen a quotation. Give the junk filter `keepParagraph: VERSE` so a short, unpunctuated stanza or a
 * verse's title ("“TO ANNE") stays.
 */
export function markVerse(body, isVerse, isHeading = () => false) {
  /** What the block before was: "verse", "block" or null (prose). */
  let previous = null;
  return body
    .split(/(\n[ \t]*\n)/)
    .map((block, i) => {
      if (i % 2 === 1 || !block.trim()) return block;
      const [, lead, text] = /^(\n*)([\s\S]*)$/.exec(block);
      const lines = text.split("\n");
      const heading = isHeading(lines[0]);
      const verse = !heading && /\p{L}/u.test(text) && isVerse(lines.filter((line) => line.trim()));
      if (verse === "block") {
        previous = "block";
        return `${lead}${text.replace(OPENING, `$1${LINE}`)}`;
      }
      if (verse) {
        const start = `$1${previous === "verse" ? LINE : ""}${LINE}${GLUE}`;
        previous = "verse";
        const glued = (line) => line.replace(/([.!?…]["'”’)\]]*) +(?=\S)/g, `$1${GLUE} `);
        const filled = lines.filter((line) => line.trim());
        // Lines that each reopen a quotation (a letter's sign-off: "Yours Respectful, / "HANNAH MULLET.")
        // are paragraphs of their own, as groupProse expects a reopened quotation to be.
        if (filled.length > 1 && filled.every((line) => /^\s*["“]/.test(line))) {
          return lead + filled.map((line, j) => glued(line).replace(OPENING, j === 0 ? start : `$1${LINE}${GLUE}`)).join("\n\n");
        }
        return lead + lines.map((line, j) => `${j === 0 ? glued(line).replace(OPENING, start) : glued(line)}${j < lines.length - 1 && line.trim() ? LINE : ""}`).join("\n");
      }
      const marked = previous && /^\S/.test(text) && !heading ? `${lead}${text.replace(OPENING, `$1${LINE}`)}` : block;
      previous = null;
      return marked;
    })
    .join("");
}

/** Where the marks in front of a paragraph go: after its indent, any opening quotation marks and italics (_). */
const OPENING = /^(\s*[_"“‘']*)/;

/** A paragraph of verse, by its marks (for `keepParagraph`). */
export const VERSE = new RegExp(`^["“‘']*${LINE}{1,2}${GLUE}|${LINE} `);

/**
 * A passage's verse marks as line breaks, a blank line between stanzas (an opening quotation mark
 * groupProse put before the marks stays in front; a space the cleaning left after them goes).
 */
export const restoreLines = (text) =>
  text
    .replace(new RegExp(` (["“‘']*)${LINE}${LINE} *`, "g"), "\n\n$1")
    .replace(new RegExp(` (["“‘']*)${LINE} *`, "g"), "\n$1")
    .replaceAll(`${LINE} `, "\n")
    .replaceAll(LINE, "")
    .replaceAll(GLUE, "")
    .trim();
