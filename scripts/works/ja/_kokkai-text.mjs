// Grouping the text of the Diet's records into passages, for the Japanese work modules that read them through
// scripts/works/ja/_ndl.mjs (a helper, not a work: the name starts with "_"): shisei-hoshin-enzetsu, one prime
// minister's speech at a time, and anpo-1960, one committee sitting's turns at a time.
//
// - groupRecord(paragraphs, { groupProse, splitSentences }, { longest, id, marks, ...options }) → passages:
//   groupProse over a run of a record's paragraphs, with nothing left out (with `marks`, units with the 「」 added at
//   their edges)
// - cutLong(sentence, longest): a sentence too long for a card, cut after the comma nearest its middle
// - HARD_MAX: groupProse's longest passage in Japanese
//
// A spoken sentence may run far longer than a card, and a chair's short call to order may stand between two long
// turns: groupProse would leave out both, and a record must keep every word. So each sentence longer than `longest`
// is cut at a comma first, and what groupProse still leaves out is put back beside its neighbours; every character
// of the record is checked to arrive in the passages.

import { scaled } from "../../lib/languages.mjs";

/** Marks where a sentence too long for a card is cut: the splitter ends a sentence there, and it is removed after. */
const CUT = "\u0004。";

/** groupProse's longest passage in Japanese, and its shortest (scripts/lib/chunker.mjs's hardMax and minKeep, scaled). */
export const HARD_MAX = scaled(650, "ja");
const MIN_KEEP = scaled(40, "ja");

/** Closing marks for the opening ones a cut may fall inside. */
const BRACKETS = { "「": "」", "『": "』", "（": "）", "〔": "〕" };

/**
 * A sentence longer than `longest`, cut after the comma nearest its middle (outside brackets where there is
 * one, else after an ellipsis), again and again until every piece fits; each piece but the last ends with CUT.
 * A sentence with neither stays whole.
 */
export function cutLong(sentence, longest) {
  if (sentence.length <= longest) return sentence;
  const outside = [];
  const any = [];
  const stack = [];
  for (let i = 0; i < sentence.length; i++) {
    const ch = sentence[i];
    if (BRACKETS[ch]) stack.push(BRACKETS[ch]);
    else if (ch === stack.at(-1)) stack.pop();
    // After a comma or an ellipsis, with words before and after it.
    if ((ch === "、" || (ch === "…" && sentence[i + 1] !== "…")) && i > 10 && i < sentence.length - 10) {
      any.push(i + 1);
      if (!stack.length) outside.push(i + 1);
    }
  }
  const middle = sentence.length / 2;
  const nearest = (points) => points.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0];
  const at = nearest(outside) ?? nearest(any);
  if (at === undefined) return sentence;
  return `${cutLong(sentence.slice(0, at), longest)}${CUT}${cutLong(sentence.slice(at), longest)}`;
}

/**
 * The text without blanks, line marks (anpo-1960 starts each line of the record with U+0001) and the 「」 groupProse
 * may add where it closes and reopens a quotation.
 */
const squeeze = (text) => text.replace(/[\s「」\u0001]/g, "");

/**
 * Puts back what groupProse left out. A piece shorter than its minKeep that it could not join to the passage
 * before (a chair's 'これより会議を開きます。' before a long speech) goes at the start of the passage that
 * followed it in the text, or, where that would make the passage longer than `longest` or there is none, at the
 * end of the one before. A longer piece, a sentence longer than groupProse's card that `cutLong` left whole,
 * becomes a passage of its own. Where each one was is found by walking the text: every passage, and every piece
 * left out, is the next stretch of it. The passages are units { text, opens?, closes? } (groupProse's with `marks`):
 * a passage a piece goes before or after keeps only the marks still at its edges.
 */
function restoreDropped(passages, dropped, source, { longest, id }) {
  if (!dropped.length) return passages;
  const text = squeeze(source);
  const out = [];
  let at = 0;
  let next = 0;
  let lead = "";
  /** Short pieces waiting for the passage after them go on the end of the one before. */
  const settle = () => {
    const last = out.at(-1);
    if (lead && last) out[out.length - 1] = { text: last.text + lead, ...(last.opens ? { opens: last.opens } : {}) };
    else if (lead) out.push({ text: lead });
    lead = "";
  };
  const take = () => {
    const piece = dropped[next++];
    at += squeeze(piece).length;
    if (piece.length < MIN_KEEP) lead += piece;
    else {
      settle();
      out.push({ text: piece });
    }
  };
  for (const passage of passages) {
    const key = squeeze(passage.text);
    while (!text.startsWith(key, at) && next < dropped.length && text.startsWith(squeeze(dropped[next]), at)) take();
    if (!text.startsWith(key, at)) throw new Error(`${id}: a passage is out of place: ${passage.text.slice(0, 40)}`);
    at += key.length;
    if (lead && out.length && lead.length + passage.text.length > longest) settle();
    out.push(lead ? { text: lead + passage.text, ...(passage.closes ? { closes: passage.closes } : {}) } : passage);
    lead = "";
  }
  while (next < dropped.length && text.startsWith(squeeze(dropped[next]), at)) take();
  settle();
  if (next < dropped.length || at !== text.length) throw new Error(`${id}: could not put back ${dropped.length - next} piece(s) left out, e.g. ${dropped[next]?.slice(0, 40)}`);
  return out;
}

/**
 * Groups a run of a record's paragraphs (one speech's paragraphs, or a sitting's turns) into passages with
 * groupProse, keeping every character: a sentence longer than `longest` is cut at a comma first (cutLong), and
 * what groupProse leaves out is put back (restoreDropped): a short piece beside its neighbour, a sentence longer
 * than its card (one `longest` lets stay whole) as a passage of its own. Throws if a character goes missing,
 * naming the work `id`. Other `options` go to groupProse (its quotations are 「」). Returns the passages' texts, or
 * with `marks` units { text, opens?, closes? } with the 「」 groupProse added at their edges, for a later merge.
 */
export function groupRecord(paragraphs, { groupProse, splitSentences }, { longest = HARD_MAX - 10, id, marks = false, ...options } = {}) {
  const prepared = paragraphs.map((paragraph) => {
    if (paragraph.includes(CUT)) throw new Error(`${id}: the text holds the cut mark: ${paragraph.slice(0, 40)}`);
    // Split as groupProse will: a sentence too long for a card is cut inside its quotations first.
    return splitSentences(paragraph, { wholeQuoteMax: HARD_MAX - 2 })
      .map((sentence) => cutLong(sentence, longest))
      .join("");
  });
  const dropped = [];
  const passages = groupProse(prepared, { quoteStyle: "corner", ...options, onDrop: (text) => dropped.push(text), marks: true });
  const out = restoreDropped(passages, dropped, prepared.join(""), { longest: HARD_MAX, id }).map((unit) => ({ ...unit, text: unit.text.split(CUT).join("") }));
  if (squeeze(out.map((unit) => unit.text).join("")) !== squeeze(paragraphs.join(""))) throw new Error(`${id}: grouping lost text near "${paragraphs[0]?.slice(0, 40)}"`);
  return marks ? out : out.map((unit) => unit.text);
}
