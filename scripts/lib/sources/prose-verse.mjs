// Prose with verse and lines set in it, for the work modules of the languages that cut long sentences at their
// clauses (CLAUSE_RULES in long-sentences.mjs). Written for the Spanish Golden Age prose (don-quijote,
// lazarillo-de-tormes, el-buscon, rinconete-y-cortadillo, el-coloquio-de-los-perros, el-conde-lucanor, and
// la-celestina's prose and verse outside its speeches), which sets verse into its narrative: the poems the Quijote's
// characters sing or read, the jácaras of the Buscón, the seguidillas sung at Monipodio's, the couplets that close
// each of Patronio's exemplos; and lines the print sets apart: a letter's heading, a poem's title, the heading of a
// list. The language is the one the module's helpers are bound to (`helpers.lang`).
//
//   groupBlocks(blocks, helpers, options) → units [{ text, joinBefore?, opens?, closes? }]
//   verseBlock(lines, before), proseBlock(text, before) → a block
//
// A module describes a section as blocks, { text, verse, before }: running prose, or verse with its lines joined by
// "\n", and what separates the block from the one before it, " " (the next paragraph of running text), "\n" (a line
// of its own) or "\n\n" (a stanza after another). groupBlocks groups the blocks with groupCut (long-sentences.mjs),
// which groups as groupProse does after cutting each sentence longer than a card at its clauses, and then gives each
// passage back the line breaks grouping took out: groupProse trims every sentence and joins sentences and paragraphs
// with a space, so a "\n" at the end of a line of verse that ends a sentence would be lost, and so would the break
// before a block set on a line of its own. Rather than marking them in the text, which would hide from the language's
// rules a » that carries a quotation on or the dash that opens a line of dialogue, groupBlocks finds each passage in
// the text it was grouped from, character by character (whitespace aside, and the quotation marks grouping adds where
// it cuts inside a quotation), and puts back the whitespace the text has there: the source's own inside a block, a
// block's `before` where two blocks meet. That reading also proves that nothing is left out, repeated or changed:
// every character of every block must arrive, in order, or it throws.
//
// Verse, before grouping:
//   - no sentence ends inside a line: U+2060 WORD JOINER goes between a stop and the space after it within a line
//     ("¿Es necedad amar? R. No es gran prudencia."), so the sentence rules see no sentence end there, and a passage
//     ends only where a line does; it is taken out again before the passages are read back;
//   - a sentence longer than a card (`card` of cutLimits in long-sentences.mjs) is cut at the end of a line, after a ;
//     or : where one will do, else after a comma, else after any line, near the middle, into blocks of their own
//     (`before` "\n"), since groupCut would cut it at a ; or a comma inside a line.
// The `units` carry `joinBefore` where a passage starts a line ("\n", "\n\n"), so that a later merge (a verbatim
// repeat, the boundary or placement review) sets the verse off again.
//
// Quotations: groupProse closes and reopens a quotation of the work's own style (`quoteStyle`) where a passage cuts
// it. A text may quote inside it in another style too, which groupProse does not follow: the speeches of the poet and
// the actor that Berganza reports in straight marks inside his «» tale, or the speeches the Quijote's narrators quote
// in ''. With `inner` (styles of QUOTE_MARKS, such as ["straight"]), a passage that starts inside such a quotation in
// the text (read over the whole section, since one may run on over several paragraphs) opens it, and one that ends
// inside it closes it, inside the marks groupProse added («"…"»), where the section closes every quotation of the
// style it opens; in a section that does not, only a passage that leaves the style's marks unpaired. Every mark
// added at a passage's start or end is listed as its `opens` or `closes` (see joinUnits in scripts/lib/repeats.mjs).
//
// The marks the reading back takes as grouping's (ADDED_MARKS), those that may close a stop inside a line
// (STOP_CLOSERS) and the no-break spaces it keeps as the source sets them (KEPT_SPACE: French sets one before ; : ! ?)
// are the language's. A mark grouping adds with a space inside it (French « », should groupProse set the space with
// the mark) would still come back with the source's whitespace in its place, so French verse needs that settled with
// the French quotation style before it is grouped here.

import { QUOTE_MARKS, quoteDepthAfter } from "../chunker.mjs";
import { CLAUSE_RULES, cutLimits, groupCut } from "./long-sentences.mjs";

/** U+2060 WORD JOINER, between a stop and the space inside a line of verse while it is grouped (see the header). */
const GLUE = "\u2060";
/**
 * The marks that may close a stop inside a line of verse before the space after it, by language (one mark, as a
 * RegExp source, repeated): French may set a no-break space before its », and German closes with “ ‘ « ‹ as well.
 */
const STOP_CLOSERS = { es: "[\"'”’»)\\]]", fr: "[\\u00A0\\u202F]?[\"'”’»)\\]]", de: "[\"'”’»)\\]“‘«‹›]" };
/** A stop inside a line of verse in `lang`, with any closing marks, before a space and more of the line. */
const stopInLine = (lang) => new RegExp(`([.!?…]+(?:${STOP_CLOSERS[lang]})*) (?=[^\\n])`, "g");
/**
 * Quotation marks grouping may add where it closes or reopens a quotation at a cut, by language: German opens „…“, ‚…‘
 * and »…«, and French may use ‹ › inside « ».
 */
const ADDED_MARKS = { es: /["“”«»‘’']/, fr: /["“”«»‘’'‹›]/, de: /["“”«»‘’'„‚‹›]/ };
/**
 * The whitespace inside a block that the reading back keeps as the source has it, by language, rather than as a
 * space: French sets a no-break space before ; : ! ? and inside « », and a German print may set one in "z. B.". The
 * Spanish texts are read back with a space there, as they always have been.
 */
const KEPT_SPACE = { es: null, fr: /^[\u00A0\u202F]$/, de: /^[\u00A0\u202F]$/ };
/** What separates two blocks. */
const BEFORE = new Set([" ", "\n", "\n\n"]);
/** U+001F UNIT SEPARATOR, where two blocks meet in the text the passages are read back against. */
const SEAM = "\u001F";

/** A block of verse: `lines` joined by "\n", set apart from the text before it by `before`. */
export const verseBlock = (lines, before = "\n") => ({ text: lines.join("\n"), verse: true, before });
/** A block of running prose, a paragraph of the text, set apart from the text before it by `before`. */
export const proseBlock = (text, before = " ") => ({ text, verse: false, before });

/**
 * A verse block as one or more blocks, each sentence of it no longer than a card: a longer one is cut after a line,
 * after a ; or : where one will do, else after a comma, else after any line, at the line end nearest the middle of
 * the pieces it must be cut into (each at most longest characters). The pieces after the first start a line.
 */
function fitVerse(block, splitSentences, lang) {
  const { text } = block;
  const { card, longest } = cutLimits(lang);
  const sentences = splitSentences(text.replace(stopInLine(lang), `$1${GLUE} `), { wholeQuoteMax: card }).map((s) => s.replaceAll(GLUE, ""));
  const cuts = [];
  let at = 0;
  for (const sentence of sentences) {
    at = text.indexOf(sentence, at);
    if (at < 0) throw new Error(`fitVerse: the sentences do not rebuild "${text.slice(0, 60)}…"`);
    let start = at;
    const end = at + sentence.length;
    while (end - start > longest) {
      const ends = [...text.slice(start, end).matchAll(/\n/g)].map((m) => start + m.index).filter((i) => i - start <= longest && end - i - 1 >= 60 && i - start >= 60);
      if (!ends.length) throw new Error(`fitVerse: no line end to cut "${sentence.slice(0, 60)}…" at`);
      const ideal = start + (end - start) / Math.ceil((end - start) / (longest - 100));
      const rank = (i) => (/[;:]["'”’»)\]]*$/.test(text.slice(start, i)) ? 0 : /,["'”’»)\]]*$/.test(text.slice(start, i)) ? 1 : 2);
      const best = ends.reduce((a, b) => (rank(b) < rank(a) || (rank(b) === rank(a) && Math.abs(b - ideal) < Math.abs(a - ideal)) ? b : a));
      cuts.push(best);
      start = best + 1;
    }
    at = end;
  }
  return [0, ...cuts.map((i) => i + 1)].map((from, k) => ({
    text: text.slice(from, cuts[k] ?? text.length),
    verse: true,
    before: k === 0 ? block.before : "\n",
  }));
}

/**
 * Groups a section's blocks ({ text, verse, before }, see the header) into units { text, joinBefore? }: with groupCut
 * (helpers are a Spanish work module's: groupProse, splitSentences, detectQuoteStyle, bound to Spanish), its options
 * `options` (groupProse's, `commas` and `quoteStyle`), each passage given back its line breaks. `what` names the
 * section in errors. Throws if grouping leaves anything out (groupProse's onDrop), or if a passage's text is not the
 * blocks' text in order.
 */
export function groupBlocks(blocks, helpers, { what = "groupBlocks", inner = [], ...options } = {}) {
  const { lang } = helpers;
  if (!CLAUSE_RULES[lang] || !STOP_CLOSERS[lang] || !ADDED_MARKS[lang]) throw new Error(`${what}: no rules for "${lang}" (CLAUSE_RULES, STOP_CLOSERS, ADDED_MARKS)`);
  for (const block of blocks) {
    if (typeof block.text !== "string" || !block.text.trim()) throw new Error(`${what}: an empty block`);
    if (!BEFORE.has(block.before)) throw new Error(`${what}: a block's "before" is ${JSON.stringify(block.before)}`);
    if (block.text !== block.text.trim() || /\n\s*\n/.test(block.text) || (!block.verse && /\n/.test(block.text))) {
      throw new Error(`${what}: a block must be trimmed, prose on one line and verse without blank lines: "${block.text.slice(0, 60)}…"`);
    }
  }
  const fitted = blocks.flatMap((block) => (block.verse ? fitVerse(block, helpers.splitSentences, lang) : [block]));
  // What groupCut reads: verse with no sentence end inside a line.
  const paragraphs = fitted.map((block) => (block.verse ? block.text.replace(stopInLine(lang), `$1${GLUE} `) : block.text));
  const dropped = [];
  const passages = groupCut(paragraphs, helpers, { ...options, onDrop: (text) => dropped.push(text) }).map((passage) => passage.replaceAll(GLUE, ""));
  if (dropped.length) throw new Error(`${what}: ${dropped.length} passage(s) left out, e.g. "${dropped[0].slice(0, 80)}…"`);
  // The text read back, the blocks joined by a space (SEAM's place), for the inner quotations: one may run on over
  // several paragraphs, as the Quijote's do, without a mark to reopen it.
  const joined = fitted.map((block) => block.text).join(" ");
  /** How many quotations of `style` are open before `index` of that text (a section opens outside any). */
  const depthAt = (index, style) => quoteDepthAfter(joined.slice(0, index), style);
  /** True when `text` leaves a quotation of `style` unpaired. */
  const unpaired = (text, [open, close]) => (open === close ? text.split(open).length % 2 === 0 : text.split(open).length !== text.split(close).length);
  /** The styles whose quotations all close by the end of the section, so that the depth read before a passage holds. */
  const settled = new Set(inner.filter((style) => depthAt(joined.length, style) === 0));
  return readBack(passages, fitted, what, ADDED_MARKS[lang], KEPT_SPACE[lang]).map(({ text, first, last, lead, tail, ...unit }) => {
    let [opener, closer] = ["", ""];
    for (const style of inner) {
      const [open, close] = QUOTE_MARKS[style];
      // Where the section closes every quotation of the style it opens, the depth read before a passage holds, and a
      // passage that starts or ends inside one takes the mark it lacks there (one that starts and ends inside it has
      // its marks paired, or none). Elsewhere only a passage that leaves the marks unpaired does, so that a mark the
      // text sets in its own way (a straight mark after ¿, '¿"Miente", delante de mí…?') is never taken for one left open.
      if (!settled.has(style) && !unpaired(text, QUOTE_MARKS[style])) continue;
      if (depthAt(first, style) > 0) opener += open;
      if (depthAt(last + 1, style) > 0) closer = close + closer;
    }
    const [head, body, end] = [text.slice(0, lead), text.slice(lead, text.length - tail), text.slice(text.length - tail)];
    const [opens, closes] = [head + opener, closer + end];
    return { ...unit, text: opens + body + closes, ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
  });
}

/**
 * The passages as units, read back against the blocks they were grouped from: each passage's text with the blocks'
 * own whitespace (a block's `before` where two meet, and inside a block a line end, or the no-break space `kept`
 * keeps), and the whitespace before it as `joinBefore` (left out where it is a space). Throws unless the passages hold every character of the blocks, in order, each once; quotation marks
 * a passage has that the blocks do not (grouping's, at a cut) stay where grouping put them.
 */
function readBack(passages, blocks, what, added, kept) {
  // The blocks as one text, with SEAM where two meet; `breaks[k]` is what goes at the k-th meeting.
  const source = blocks.map((block) => block.text).join(SEAM);
  const breaks = blocks.slice(1).map((block) => block.before);
  let s = 0; // where the rest of the text starts in `source`
  let seams = 0; // meetings passed so far
  /**
   * The whitespace in `source` from `s` to its next character (a block's `before` where two meet, else "\n" for a
   * line end inside verse, else the source's own where `kept` keeps it, else a space; "" for none), and where that
   * character is. Taken by `skip`.
   */
  const gap = () => {
    let i = s;
    let met = 0;
    let newline = false;
    while (i < source.length && (source[i] === SEAM || /\s/.test(source[i]))) {
      if (source[i] === SEAM) met++;
      else if (source[i] === "\n") newline = true;
      i++;
    }
    const own = source.slice(s, i);
    const space = met ? breaks[seams + met - 1] : i > s ? (newline ? "\n" : kept?.test(own) ? own : " ") : "";
    return { space, next: i, met };
  };
  const skip = ({ next, met }) => {
    s = next;
    seams += met;
  };
  const units = passages.map((passage, p) => {
    let text = "";
    let joinBefore;
    let started = false;
    let spaced = false; // the passage has whitespace before its next character
    let first = -1; // where its first and last characters of the text are, in `source`
    let last = -1;
    let lead = 0; // how many characters of `text` come before its first character of the text
    let end = 0; // and the length of `text` up to its last
    for (const [at, ch] of [...passage].entries()) {
      if (/\s/.test(ch)) {
        spaced = true;
        continue;
      }
      const found = gap();
      // A mark set against the text before it in the passage, where the text has a space or a meeting of blocks before
      // its next character, is one grouping added (the » that closes a quotation, before the » that carries it on
      // into the next paragraph), not that character.
      if (source[found.next] === ch && (!started || spaced || found.next === s || !added.test(ch))) {
        if (started) text += found.space;
        else if (p > 0) joinBefore = found.space || " ";
        skip(found);
        if (!started) [first, lead] = [s, text.length];
        text += ch;
        [last, end] = [s, text.length];
        s += 1;
        started = true;
      } else if (added.test(ch)) {
        // A mark grouping put in: the text's own whitespace before it, where the passage has some there.
        if (started && spaced) {
          text += found.space || " ";
          skip(found);
        }
        text += ch;
      } else {
        throw new Error(`${what}: passage ${p + 1} does not follow the text at "${passage.slice(Math.max(0, at - 30), at + 30)}" (the text goes on "${source.slice(found.next, found.next + 30)}")`);
      }
      spaced = false;
    }
    if (!started) throw new Error(`${what}: passage ${p + 1} holds none of the text: "${passage}"`);
    return { text, first, last, lead, tail: text.length - end, ...(joinBefore && joinBefore !== " " ? { joinBefore } : {}) };
  });
  const rest = source.slice(s).replace(/[\s\u001F]/g, "");
  if (rest) throw new Error(`${what}: the passages leave out "${rest.slice(0, 80)}…"`);
  return units;
}
