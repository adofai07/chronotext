// Lines the print sets apart, kept in the passages of the Japanese work modules (a helper, not a work: the name
// starts with "_").
//
// Japanese joins paragraphs with nothing, so a poem, a letter's date and signature, a song or a notice that the page
// sets on lines of its own would run into the prose around it once parseAozora has dropped the notes that set it
// apart. Three ways of keeping those lines, each shared by a group of works, and what else those works share:
//
// - markLines(text, options) → text, before parsing (with parseAozora's `raisedApart`), unindent(paragraph) after
//   it, and restoreLines(passage) → what a card shows: the lines of an indented block, or of a run of indented
//   lines, joined into one paragraph with LINE between them, and the text after them on a line of its own; for
//   源氏物語, 平家物語, 古事記物語, 三国志 and おくのほそ道 (LINE and restoreLines also for 遠野物語 and 竹取物語).
// - markRanges(text, options) → text, before parsing, and groupSections(sections, helpers, options) → units: each
//   line of an indented range, and each line outside one that ends no sentence, on a line of its own, with run-on
//   paragraphs joined before grouping, a cut inside a short range undone, a passage too short for a card joined to
//   a neighbour and a sentence longer than a card cut at its commas, outside its brackets where it can be; for
//   蟹工船, 高野聖, 破戒, ドグラ・マグラ, 福翁自伝 and 放浪記 (setLines, joinRunOns, keepRanges, joinShort,
//   cutSentence, cutLong, renderLines and groupSection are its steps, for a work that needs one of them on its own:
//   源氏物語 cuts its long sentences with cutLong).
// - markLayout(sections, options) → { sections, blocks, setOff }, after parseAozora with `layout` and `blankLines:
//   "keep"`: each line of an indented block and each set-off line on a line of its own, and the blank lines that
//   break a scene as BREAK; then layoutItems, itemParagraphs, hide, OPENS_QUOTATIVE, NL and LAYOUT_MARKS for the
//   work's own readying of them, and renderLayout once they are grouped; for 風立ちぬ, 斜陽 and 人間失格.
// - cut(text, pattern, what): the text without the one match of a pattern (a chart, a closing date), which must
//   occur exactly once.
// - cutBefore(paragraphs, openings, seen): paragraphs cut before the words that open the later pieces of a sentence
//   too long for a card, as a work lists them (人間失格, 斜陽, 春琴抄).
// - addedMarks(passages, paragraphs, id): the quotation marks groupProse added where it cut a speech, for the units'
//   `opens` and `closes` (斜陽 and 風立ちぬ).
// - keepAsides(paragraphs) → paragraphs, before grouping, showAsides(passage) after it, and closeAsides(units,
//   paragraphs, id) → units: the speech, thoughts and notes a print sets in （…） or 〔…〕 kept whole where the sentence
//   holding them fits on a card, and closed and reopened where a passage still cuts one, with the marks added there
//   and by groupProse recorded as the units' `opens` and `closes` (高野聖, 蟹工船 and ドグラ・マグラ, through
//   groupSection's `asides`, 銀河鉄道の夜, 三国志, 河童, 人間失格 and 春琴抄; and closeAsides alone for the 『』 that
//   源氏物語's speakers quote in).

import { JA_RUNS_ON, endsSentence, splitSentences } from "../../lib/chunker.mjs";
import { scaled } from "../../lib/languages.mjs";
import { byScene, keepBreaks, textsOf } from "../../lib/scenes.mjs";
import { BLANK, BREAK, INDENTED, SET_OFF, isBreak, raiseApart, splitScenes } from "./_aozora.mjs";

/**
 * `text` without the one match of `pattern` (or with `replacement` for it); throws unless there is exactly one,
 * so a changed source fails. `what` names it in the error, after the work's id.
 */
export function cut(text, pattern, what, replacement = "") {
  const found = text.match(new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`))?.length ?? 0;
  if (found !== 1) throw new Error(`${what} found ${found} time(s), expected 1`);
  return text.replace(pattern, replacement);
}

// ── Blocks and runs of lines ─────────────────────────────────────────────────
// The classics' prints indent their poems, letters, songs, proclamations and verses (［＃ここから２字下げ］ …
// ［＃ここで字下げ終わり］, or ［＃２字下げ］ on a line), and set a signature flush to the foot (［＃地から１字上げ］).
// markLines marks them in the raw text: the lines of such a block, or of a run of such lines, become one paragraph
// that starts with LINE and has LINE between its lines, so that a poem or a letter's date and sender stay together as
// the page has them, and the first line of text after them starts with LINE too. A sender raised to the foot of its
// date's line is kept apart by a full-width space, which parseAozora puts there when it is given `raisedApart`.

/**
 * Stands for a line break where the print sets a line of its own, until the passages are grouped: groupProse joins
 * paragraphs with nothing, and its sentence splitting would take a real line break for the space after a sentence.
 * U+001F is no whitespace, so it stays where it is put.
 */
export const LINE = "\u001F";

/** The opening and closing lines of an indented block, in the wordings the volunteers use. */
export const BLOCK_OPEN = /^［＃ここ(?:から|より)[０-９]+字下げ(?:、[^］]*)?］$/;
export const BLOCK_CLOSE = /^［＃ここで(?:[０-９]+)?字下げ(?:終わり|おわり)］$/;
/** A single line indented, or set flush with the foot (a tanka, a date, a signature), which is not a heading. */
export const ONE_LINE = /^［＃(?:[０-９]+字下げ|地から[０-９]+字上げ)］(?!.*見出し)/;
/** A line that is only notes, or blank. */
const noText = (line) => line.replace(/［＃[^［］]*］/g, "").trim() === "";
/**
 * A quotative that carries on a line of speech (「…」と言った), as groupProse reads one (JA_RUNS_ON), after the
 * line's indentation.
 */
const QUOTATIVE = new RegExp(`^\\u3000*${JA_RUNS_ON.source.slice(1)}`);
/**
 * How long the lines joined into one paragraph may run, as they read (without ruby and notes, with the space that
 * keeps a raised sender apart): a longer block (the roster of the army in 三国志's 出師の表, thirty lines of ranks
 * and names) goes on in a new paragraph, which runs on from it, so that no paragraph is one sentence longer than a
 * card, which groupProse would leave out.
 */
const JOIN_MAX = 160;
const readLength = (line) => raiseApart(line, "\u3000").replace(/《[^《》]*》|［＃[^［］]*］|｜/g, "").length;

/**
 * Marks the lines that the print sets apart in a raw 青空文庫 text (see above), for parseAozora with `raisedApart`.
 * The first line of text after a block or run starts with LINE, unless it is a quotative that carries on a closing
 * quotation (「…」 then と言った), which runs on as in any line of speech. Options, for a print that sets its lines
 * apart otherwise: `oneLine`, what sets a single line apart (ONE_LINE); `quotatives: false`, to start a new line
 * after a block whatever follows it; `opens`, the mark the paragraph of a block or run starts with instead of LINE
 * (おくのほそ道 tells its verses from the prose after them so), which the work turns back into LINE once parsed.
 */
export function markLines(text, { oneLine = ONE_LINE, quotatives = true, opens = LINE } = {}) {
  const lines = text.split("\n");
  let inBlock = false;
  let run = -1; // the line that the lines of the current block or run are joined to
  let after = false;
  let last = "";
  for (let i = 0; i < lines.length; i++) {
    if (/^底本：/.test(lines[i])) break;
    const line = lines[i];
    if (BLOCK_OPEN.test(line)) inBlock = true;
    else if (BLOCK_CLOSE.test(line)) {
      inBlock = false;
      run = -1;
    } else if (/見出し/.test(line)) {
      run = -1;
      after = false;
    } else if (noText(line)) continue;
    else if (inBlock || oneLine.test(line)) {
      if (run >= 0 && readLength(lines[run]) + readLength(line) <= JOIN_MAX) {
        lines[run] += LINE + line;
        lines[i] = "";
      } else {
        lines[i] = opens + line;
        run = i;
      }
      last = line;
      after = true;
    } else {
      if (after && !(quotatives && /[」』！？]$/.test(last) && QUOTATIVE.test(line))) lines[i] = LINE + line;
      run = -1;
      after = false;
    }
  }
  return lines.join("\n");
}

/**
 * A parsed paragraph without the indentation after each of its line marks (LINE, or a module's own control
 * character): parseAozora drops only the indentation that opens a paragraph.
 */
export const unindent = (paragraph) => paragraph.replace(/(?<=[\u0000-\u001F])[\u3000 ]+/g, "");

/**
 * A grouped passage as a card shows it: LINE becomes a line break, but not at either end. groupProse may open a
 * quotation again just before a marked line (where a passage starts inside one); the break goes before the mark.
 */
export const restoreLines = (text) =>
  text
    .replace(/([「『]+)\u001F+/g, "\u001F$1")
    .replace(/^\u001F+|\u001F+$/g, "")
    .replace(/\u001F+/g, "\n");

// ── Ranges, run-ons and grouping ─────────────────────────────────────────────
// The 青空文庫 texts of 蟹工船, 高野聖, 破戒, ドグラ・マグラ, 福翁自伝 and 放浪記 set songs, poems, notices, letters
// and lists in indented ranges, and their paragraphs run together as Japanese joins them. groupSection groups a
// section's paragraphs with groupProse, and around it:
// - the lines of an indented range, and a line outside one that closes no sentence (a date, a heading inside a
//   document), each open a line of their own in a passage (markRanges, setLines, renderLines), with each
//   passage's joinBefore taken from them (renderUnits);
// - a paragraph that ends on a comma joins the next one before grouping (joinRunOns);
// - a cut inside a short range is undone (keepRanges), and a passage too short for a card of its own joins a
//   neighbour rather than being left out (joinShort);
// - for 福翁自伝 and ドグラ・マグラ, a sentence longer than a card is cut at its commas rather than left out, at
//   commas outside any 『』, （） or 〔〕 in it where those let the pieces fit (cutLong).
//
// Placeholders, as paragraphs of their own (parseAozora keeps any text that is not its notation): where an
// indented range opens and closes, and a blank line inside one. Private-use code points, never in a source.
const OPEN = "\uE000";
const CLOSE = "\uE001";
const GAP = "\uE002";
// Where a paragraph opens a line of its own: IN before each line of a range but its first (twice after a
// blank line), EDGE before a range's first line and before the paragraph after the range. Both are format
// characters (U+2063, U+2064), not whitespace, so the sentence splitter and the grouper never trim or split
// at them; renderLines turns them into line breaks, or drops them at a passage's start.
const IN = "\u2063";
const EDGE = "\u2064";
/** Where an indented range opens and closes: ここから…字下げ (or 改行天付き), up to its ここで字下げ終わり. */
export const RANGE_OPEN = /^［＃ここから(?:[０-９0-9]+字下げ|改行天付き)[^］]*］$/;
export const RANGE_CLOSE = /^［＃ここで字下げ終わり］$/;
/** A paragraph that ends on a comma, inside any closing marks: its sentence goes on in the next ((…頂きましょう、） / と婦人は…). */
const LEAD_IN = /、[）」』]*$/;
/** The longest passage keepRanges makes: groupProse's own cap for joining a short fragment to the passage before (0.5 × (320 + 80)). */
const MERGE_MAX = scaled(320 + 80, "ja");

/**
 * Marks each indented range of the raw text (its outermost `open` note and the `close` note that closes it)
 * with OPEN and CLOSE lines, and each blank line inside it with GAP, for parseAozora to keep. A work whose
 * print sets other runs of lines apart passes its own `open` and `close`.
 */
export function markRanges(text, { open = RANGE_OPEN, close = RANGE_CLOSE } = {}) {
  let depth = 0;
  const marked = text.split("\n").flatMap((line) => {
    if (open.test(line)) return depth++ === 0 ? [OPEN, line] : [line];
    if (close.test(line)) {
      if (depth === 0) throw new Error(`markRanges: ${line} closes no range`);
      return --depth === 0 ? [line, CLOSE] : [line];
    }
    return depth > 0 && line.trim() === "" ? [GAP] : [line];
  });
  if (depth !== 0) throw new Error("markRanges: a range is never closed");
  return marked.join("\n");
}

/**
 * A paragraph set as a line of its own, outside any range: one that ends neither a sentence nor a clause, on
 * no hiragana (where a sentence would go on into the next paragraph: '…振返つて' / 『他事ぢやねえが…』), such
 * as a dateline (（十二月×日）), a heading inside a document (◆第一参考　呉一郎の談話), a list item or a stage
 * direction (【暗転】). Japanese runs paragraphs together, which would glue it to the text around it.
 */
const isLine = (paragraph) => !endsSentence(paragraph, "ja") && !LEAD_IN.test(paragraph) && !/\p{Script=Hiragana}$/u.test(paragraph);

/**
 * A section's paragraphs with the range marks turned into IN and EDGE marks (see above), and an EDGE mark before
 * each line of its own outside the ranges (isLine) and before the paragraph after it. Paragraphs already
 * marked pass through, so it may run twice.
 */
export function setLines(paragraphs) {
  const out = [];
  let inRange = false;
  let before = "";
  for (const p of paragraphs) {
    if (p === OPEN || p === CLOSE) {
      inRange = p === OPEN;
      before = EDGE;
    } else if (p === GAP) {
      if (before === IN) before = IN + IN;
    } else if (p === BREAK) {
      out.push(p);
      before = "";
    } else {
      const previous = out.at(-1);
      const line = !inRange && !/^[\u2063\u2064]/.test(p) && (isLine(p) || (previous !== undefined && previous !== BREAK && isLine(previous)));
      out.push((before || (line ? EDGE : "")) + p);
      before = inRange ? IN : "";
    }
  }
  return out;
}

const count = (text, mark) => text.split(mark).length - 1;
/** Whether a passage's 「」 and 『』 pair up (none cut across it). */
const isBalanced = (text) => count(text, "「") === count(text, "」") && count(text, "『") === count(text, "』");
/** A passage's length as a card shows it (its line marks become line breaks, or nothing at its start). */
const shown = (text) => text.replace(/[\u2063\u2064]/g, "").length;
/** The paragraph after a range, opening on the quotative that finishes the sentence the range is part of. */
const RANGE_QUOTATIVE = new RegExp(`^${EDGE}(?:と|って)`);

/**
 * One scene's grouped passages, with no cut inside a range or before the quotative that finishes the
 * sentence a range is part of (…誤字沢山で、［the notice］と、書いた紙が…), where the two passages together are
 * no longer than MERGE_MAX and neither has a quotation cut across it.
 */
export function keepRanges(passages, balanced = isBalanced) {
  const out = [];
  for (const passage of passages) {
    const previous = out.at(-1);
    const inside = passage.startsWith(IN) || RANGE_QUOTATIVE.test(passage);
    const fits = previous !== undefined && shown(previous) + shown(passage) <= MERGE_MAX && balanced(previous) && balanced(passage);
    if (inside && fits) out[out.length - 1] = previous + passage;
    else out.push(passage);
  }
  return out;
}

/**
 * A grouped passage as the card shows it: a line break for each mark, none at its start. An opening mark that
 * groupProse put before a passage's first paragraph, to reopen a quotation the passage starts inside, goes
 * after the paragraph's marks, so the passage reads the same alone and joined to the one before (seamBetween).
 */
export const renderLines = (text) =>
  text
    .replace(/([「『]+)([\u2063\u2064]+)/g, "$2$1")
    .replace(/^[\u2063\u2064]+/, "")
    .replace(/\s*([\u2063\u2064]+)/g, (_, marks) => "\n".repeat(marks.length));

/** groupProse's minKeep for Japanese: a passage shorter than this joins the one before, or is left out. */
const MIN_KEEP = scaled(40, "ja");
/** A quotation the paragraph opens and does not close. */
const opensQuote = (text) => count(text, "「") > count(text, "」") || count(text, "『") > count(text, "』");
/** A speech, a bracketed speech or a sound that the next paragraph's quotative goes on from: it ends on a closing mark, ！, ？ or …. */
const SPOKEN_END = /[」』）！？‼⁇⁈⁉…]$/;

/**
 * Prose paragraphs joined where groupProse would cut a sentence or leave text out: a paragraph that ends on a
 * comma joins the next, whose quotative or verb finishes its sentence; a speech, a bracketed speech or a sound
 * joins the next paragraph when that opens on the quotative that says it (JA_RUNS_ON, as groupProse reads one:
 * 高野聖's （ご馳走は人参と干瓢ばかりじゃ。） / とからからと笑った, ドグラ・マグラ's ……ブ…………ンンンンン…… /
 * という時計の音が), which groupProse runs on only after 」, 』, ！ and ？; and a paragraph shorter than a passage
 * may be that opens a quotation the next goes on with joins it too (高野聖's 「しばらくしょんぼりしていたっけ。).
 * Left apart, groupProse cuts after the first wherever the next paragraph closes a quotation it did not open (the
 * monk's tale in 高野聖 opens each chapter with 「 and closes it chapters later). Paragraphs in a range (with line
 * marks) and scene breaks are never joined. Japanese joins paragraphs with nothing, so the text is the same.
 */
export function joinRunOns(paragraphs) {
  const out = [];
  const prose = (p) => p !== undefined && p !== BREAK && !/^[\u2063\u2064]/.test(p);
  for (const p of paragraphs) {
    const previous = out.at(-1);
    const runsOn = () => LEAD_IN.test(previous) || (SPOKEN_END.test(previous) && JA_RUNS_ON.test(p)) || (previous.length < MIN_KEEP && opensQuote(previous));
    if (prose(previous) && prose(p) && runsOn()) out[out.length - 1] = previous + p;
    else out.push(p);
  }
  return out;
}

/** groupProse's card for Japanese, less the two quotation marks it may add (scripts/lib/languages.mjs: 0.5 × 650). */
const CARD = scaled(650, "ja") - 2;

/**
 * One scene's grouped passages with no passage shorter than MIN_KEEP where a neighbour can take it: it joins
 * the passage after it, else the one before, within MERGE_MAX characters, else within a card. groupProse is
 * run with no minKeep of its own, since it would leave out a short sentence it could not add to the passage
 * before (破戒's 銀之助は事情を知らないのである。, followed by a sentence too long to join it); here it may join
 * the next one instead. Passages with unbalanced quotation marks (a speech cut across passages) are never joined.
 */
export function joinShort(passages, balanced = isBalanced) {
  const out = [...passages];
  const fits = (a, b, cap) => shown(a) + shown(b) <= cap && balanced(a) && balanced(b);
  for (let i = 0; i < out.length; ) {
    if (shown(out[i]) >= MIN_KEEP || out.length === 1) {
      i++;
      continue;
    }
    const [before, after] = [out[i - 1], out[i + 1]];
    const into = [MERGE_MAX, CARD].map((cap) => (after !== undefined && fits(out[i], after, cap) ? "after" : before !== undefined && fits(before, out[i], cap) ? "before" : null)).find(Boolean);
    if (into === "after") out.splice(i, 2, out[i] + after);
    else if (into === "before") out.splice(i - 1, 2, before + out[i]);
    else i++;
  }
  return out;
}

/** Where a sentence longer than a card may be cut: after a comma, and any closing marks after it. */
const CLAUSE_END = /、[」』）〕]*/g;
/**
 * The marks a cut had best not fall inside, by opening mark: groupProse closes and reopens only the work's quotation
 * marks (「」), so a 『』, （） or 〔〕 cut there is left open at the end of one passage and closed at the start of the
 * next (源氏物語's 総角, where a gentlewoman quotes in 『』 what the others urged on the princesses).
 */
const NESTED = { "『": "』", "（": "）", "〔": "〕" };

/**
 * A test of whether a mark of `pairs` (by opening mark: NESTED unless given) is open at an offset of `sentence`. A
 * sentence that the splitter took out of a quotation longer than a card may close a mark opened in a sentence before
 * it: it is taken to open inside as many of each kind as it closes before opening one.
 */
function nestedOpen(sentence, pairs = NESTED) {
  const kinds = Object.entries(pairs).map(([open, close]) => {
    let [depth, lowest] = [0, 0];
    for (const mark of sentence) {
      if (mark === open) depth++;
      else if (mark === close) lowest = Math.min(lowest, --depth);
    }
    return { open, close, before: -lowest };
  });
  return (at) => {
    const head = sentence.slice(0, at);
    return kinds.some(({ open, close, before }) => before + count(head, open) - count(head, close) > 0);
  };
}

/**
 * A sentence longer than a card cut into as few pieces as fit on one (each at most CARD characters), at the
 * clause ends (CLAUSE_END) nearest to even shares of it. Each cut is at a clause end outside every 『』, （） and 〔〕
 * (nestedOpen) where one lets the pieces fit, and at any clause end only where none does; if keeping to them
 * leaves no clause end for a later cut, the sentence is cut at any clause ends instead. Throws when no clause end
 * makes the pieces fit.
 */
export function cutSentence(sentence) {
  const pieces = Math.ceil(sentence.length / CARD);
  const ends = [...sentence.matchAll(CLAUSE_END)].map((m) => m.index + m[0].length).filter((at) => at < sentence.length);
  const isOpen = nestedOpen(sentence);
  const outside = new Set(ends.filter((at) => !isOpen(at)));
  /** The cuts, keeping to the clause ends outside the marks where one fits when `prefer` is set; null when none fits. */
  const cutAt = (prefer) => {
    const cuts = [0];
    for (let j = 1; j < pieces; j++) {
      const from = cuts.at(-1);
      // Each piece fits on a card, and so does what is left for the pieces after it.
      const fitting = ends.filter((at) => at > from && at - from <= CARD && sentence.length - at <= (pieces - j) * CARD);
      if (!fitting.length) return null;
      const kept = prefer ? fitting.filter((at) => outside.has(at)) : [];
      const target = (sentence.length * j) / pieces;
      cuts.push((kept.length ? kept : fitting).reduce((best, at) => (Math.abs(at - target) < Math.abs(best - target) ? at : best)));
    }
    return [...cuts, sentence.length];
  };
  const cuts = cutAt(true) ?? cutAt(false);
  if (!cuts) throw new Error(`cutSentence: no clause end to cut at in "${sentence.slice(0, 40)}…"`);
  return cuts.slice(1).map((end, j) => sentence.slice(cuts[j], end));
}

/** A sentence that ends on a sentence mark, with any closing marks after it, and not on a closing mark alone. */
const MARKED_END = /[。！？‼⁇⁈⁉!?…‥][」』）〕】〉》”’]*\s*$/;

/**
 * The sentences groupProse sees in a paragraph: its splitter's, which cuts a quotation too long for a card inside it
 * (its wholeQuoteMax), and a sentence too long for one where a quotation set in it closes. Where that closing falls
 * inside an aside in （…） or 〔…〕 (ドグラ・マグラ's sentence of 365 characters, cut after …――拙著『精神病理学』 inside the
 * aside that goes on 参照）五官と…), the two sentences are joined again, so that the sentence is cut outside the aside
 * if it can be (cutSentence); `joined` holds the indices of those joined. A cut at a sentence mark inside an aside
 * stays: keepAsides keeps the aside whole where it fits on a card, and closeAsides closes and reopens it where not.
 */
function groupSentences(paragraph, splitSentences) {
  const isOpen = nestedOpen(paragraph.trim(), ASIDES);
  const sentences = [];
  const joined = new Set();
  let at = 0;
  for (const sentence of splitSentences(paragraph, { wholeQuoteMax: CARD })) {
    if (sentences.length && isOpen(at) && !MARKED_END.test(sentences.at(-1))) {
      sentences[sentences.length - 1] += sentence;
      joined.add(sentences.length - 1);
    } else sentences.push(sentence);
    at += sentence.length;
  }
  return { sentences, joined };
}

/**
 * Prose paragraphs with each sentence longer than a card (which groupProse would leave out) cut at its clause
 * ends (cutSentence), each piece after the first opening a paragraph of its own, so groupProse ends a passage
 * at the cut, and each sentence groupSentences joined again across an aside that fits on a card set in a paragraph
 * of its own, so that the splitter, which cut it only as part of a longer sentence, leaves it whole. Japanese joins
 * paragraphs with nothing, so the text is the same. `report.sentences` and `report.cuts` count the sentences cut and
 * the cuts.
 */
export function cutLong(paragraphs, splitSentences, report = {}) {
  return paragraphs.flatMap((p) => {
    if (p === BREAK || p.length <= CARD) return [p];
    const { sentences, joined } = groupSentences(p, splitSentences);
    if (sentences.every((s, k) => s.length <= CARD && !joined.has(k))) return [p];
    const out = [""];
    sentences.forEach((sentence, k) => {
      if (sentence.length <= CARD && joined.has(k)) out.push(sentence, "");
      else if (sentence.length <= CARD) out[out.length - 1] += sentence;
      else {
        const pieces = cutSentence(sentence);
        report.sentences = (report.sentences ?? 0) + 1;
        report.cuts = (report.cuts ?? 0) + pieces.length - 1;
        out[out.length - 1] += pieces[0];
        out.push(...pieces.slice(1));
      }
    });
    if (out.join("") !== p.trim()) throw new Error(`cutLong: the pieces of "${p.slice(0, 40)}…" do not make the paragraph`);
    return out.filter((piece) => piece !== "");
  });
}

/**
 * One section's passages, [{ text, joinBefore?, breakBefore?, opens?, closes? }]: its paragraphs (with markRanges'
 * marks and BREAKs) grouped scene by scene with the work's groupProse, run-on paragraphs joined first (joinRunOns),
 * the ranges kept on their lines (keepRanges) and short passages joined to a neighbour (joinShort), then the line
 * breaks put in, each passage's joinBefore taken from them (renderUnits); the first passage of each scene after the
 * first opens after a hard break (`breakBefore`, byScene in scripts/lib/scenes.mjs). A sentence longer than a card is
 * cut at its clause ends rather than left out (cutLong), and counted in `cutLong` (a report object) when one is given.
 * With `unclosedQuotes`, the text opens speech with 「 and never closes it (福翁自伝, as the 1899 book prints it):
 * groupProse is then given a quotation style the text never uses (“ ”), so it neither closes nor reopens a 「
 * across passages, and passages are joined whatever their marks. With `asides` (ASIDES, or the brackets it names),
 * an aside in brackets is kept whole where the sentence holding it fits on a card (keepAsides, after the run-ons are
 * joined), and closed and reopened where a passage still cuts it, the marks added recorded as the units' `opens` and
 * `closes` with those groupProse added (closeAsides; 高野聖); without, the units record groupProse's alone. Other
 * `options` go to groupProse.
 */
export function groupSection(paragraphs, { groupProse, renderUnits, detectQuoteStyle, splitSentences }, { cutLong: report, unclosedQuotes = false, asides, ...options } = {}) {
  const joined = asides ? keepAsides(joinRunOns(setLines(paragraphs)), asides) : joinRunOns(setLines(paragraphs));
  const scenes = splitScenes(cutLong(joined, splitSentences, report));
  const quoteStyle = unclosedQuotes ? "curly" : (options.quoteStyle ?? detectQuoteStyle(scenes.flat().join("")));
  const balanced = unclosedQuotes ? () => true : undefined;
  const passages = byScene(scenes, (scene) => joinShort(keepRanges(groupProse(scene, { ...options, quoteStyle, minKeep: 1 }), balanced), balanced));
  if (!asides) {
    const units = keepBreaks(passages, renderUnits(textsOf(passages), renderLines), "groupSection");
    // The quotation marks groupProse added where a passage cuts a quotation, recorded as the units' `opens` and
    // `closes` (closeAsides, with no asides); a text that never closes its 「 has none.
    return unclosedQuotes ? units : closeAsides(units, joined, "groupSection", { pairs: {}, render: renderLines });
  }
  const render = (text) => showAsides(renderLines(text));
  return closeAsides(keepBreaks(passages, renderUnits(textsOf(passages), render), "groupSection"), joined, "groupSection", { pairs: asides, render });
}

/**
 * A work's passages, [{ book?, section, text, joinBefore? }]: each of its sections ({ book?, label, paragraphs })
 * grouped by groupSection, with the quotation style the whole work uses (破戒 quotes speech in 『』, but some of
 * its parts quote more in 「」, and a style taken part by part would leave their 『』 cut and unpaired).
 */
export function groupSections(sections, helpers, options = {}) {
  const quoteStyle = helpers.detectQuoteStyle(sections.flatMap((section) => section.paragraphs).join(""));
  return sections.flatMap(({ book, label, paragraphs }) =>
    groupSection(paragraphs, helpers, { quoteStyle, ...options }).map((unit) => ({ ...(book === undefined ? {} : { book }), section: label, ...unit })),
  );
}

// ── Blocks, set-off lines and blank lines ────────────────────────────────────
// 風立ちぬ, 斜陽 and 人間失格 set poems and a letter's postscript in indented blocks; dates, titles, addresses and
// sign-offs on lines of their own; and part their scenes, their letters and their diaries' entries with blank lines.
// parseAozora keeps all three when it is given `layout` and `blankLines: "keep"`, and markLayout reads them as these
// works group them. Each work then readies its paragraphs for groupProse (a block short enough for a card kept whole,
// a set-off line kept with the sentence it completes, their sentence marks hidden from the splitter: hide), and
// renderLayout turns the marks back once the passages are cut.

/** A line break the print sets (a private-use character, which no text holds). */
export const NL = "\uE010";
/** Stand-ins for the sentence marks hidden from the splitter while the passages are grouped. */
export const HIDDEN = { "。": "\uE014", "！": "\uE015", "？": "\uE016" };
/** Every mark of the layout, to measure a text as it reads. */
export const LAYOUT_MARKS = new RegExp(`[${NL}${INDENTED}${SET_OFF}${Object.values(HIDDEN).join("")}]`, "g");

/**
 * A paragraph that opens on a quotative (と, って, など, なんて; not ところが, とにかく …) after any line breaks: it
 * finishes the sentence of the line before it, as groupProse reads one (JA_RUNS_ON).
 */
export const OPENS_QUOTATIVE = new RegExp(`^${NL}*${JA_RUNS_ON.source.slice(1)}`);

/**
 * Hides a text's sentence marks from the splitter: all of them, those inside it (not the ones that end it), or those
 * that end it.
 */
export const hide = (text, which = "all") => {
  const marks = { all: /[。！？]/g, inside: /[。！？](?![。！？」』）]*$)/g, last: /[。！？]+(?=[」』）]*$)/ }[which];
  return text.replace(marks, (found) => [...found].map((mark) => HIDDEN[mark]).join(""));
};

/** A grouped passage as the card shows it: its line breaks (none at either end), and its hidden marks back. */
export const renderLayout = (passage) =>
  passage
    .replace(new RegExp(`^${NL}+|${NL}+$`, "g"), "")
    .replaceAll(NL, "\n")
    .replace(/[\uE014-\uE016]/g, (stand) => Object.keys(HIDDEN).find((mark) => HIDDEN[mark] === stand));

/**
 * The sections parseAozora gives with `layout` and `blankLines: "keep"`, marked for grouping:
 * - each line of an indented block opens with INDENTED, and with NL after it when blank lines part it from the line
 *   of the block before (a stanza); each set-off line opens with SET_OFF, as do the lines `setOff(paragraph)` names
 *   (a label the print sets apart without a note: 風立ちぬ's 夜);
 * - the first line of prose after a block or a set-off line opens with NL;
 * - the blank lines that break a scene are a BREAK: two or more anywhere, or one between two paragraphs of prose
 *   (one beside a heading, a page break, a block or a set-off line is the print's spacing), none inside a block;
 *   the others go;
 * - with `parted(last)`, called in reading order for every line with the line before it (as it reads, or a
 *   heading), the blank lines after a line it accepts part the next line from it instead, as an empty line inside a
 *   passage (NL twice; 斜陽's notebook, whose jottings are a line or two each).
 * Returns { sections, blocks, setOff }: the sections with their paragraphs marked, and how many blocks and set-off
 * lines there are, for the work to check against its print.
 */
export function markLayout(sections, { setOff = () => false, parted = () => false } = {}) {
  let blocks = 0;
  let setOffLines = 0;
  let previous = null; // the kind of the last line before: heading, notes (a page break), verse, setOff or prose
  let last = ""; // that line, as it reads
  let blanks = 0; // the blank lines since then
  let before = null; // the paragraphs the blank lines are at the end of, while they run on to a heading
  /**
   * Reads the next line, of `kind`, as `text` reads: whether the blank lines before it break the scene, part it from
   * the line before or make it a new stanza, and whether it is the first line after a block or a set-off line.
   */
  const read = (kind, text) => {
    const isParted = parted(last) && blanks > 0;
    const gap = !isParted && kind !== "verse" && previous !== null && (blanks >= 2 || (blanks === 1 && previous === "prose" && kind === "prose"));
    const stanza = isParted || (previous === "verse" && blanks > 0);
    const after = isParted || previous === "verse" || previous === "setOff";
    if (kind === "verse" && previous !== "verse") blocks++;
    [previous, last, blanks] = [kind, text, 0];
    return { gap, stanza, parted: isParted, after };
  };
  const out = sections.map((section) => {
    // A heading ends the blank lines before it, which break the scene only when there are two (at the end of the
    // section before, where they end nothing). The text before the first heading has none.
    if (section.level > 0 && read("heading", section.heading).gap) before?.push(BREAK);
    const paragraphs = [];
    for (const p of section.paragraphs) {
      if (p === BLANK) {
        blanks++;
        continue;
      }
      const kind = isBreak(p) ? "notes" : p.startsWith(INDENTED) ? "verse" : p.startsWith(SET_OFF) || setOff(p) ? "setOff" : "prose";
      const text = kind === "verse" || p.startsWith(SET_OFF) ? p.slice(1) : p;
      const { gap, stanza, parted: isParted, after } = read(kind, text);
      if (gap) paragraphs.push(BREAK);
      if (kind === "verse") paragraphs.push(INDENTED + (stanza ? NL : "") + text);
      else if (kind === "setOff") {
        setOffLines++;
        paragraphs.push(SET_OFF + text);
      } else if (kind === "prose" && after) paragraphs.push((isParted ? NL + NL : NL) + text);
      else paragraphs.push(p);
    }
    before = paragraphs;
    return { ...section, paragraphs };
  });
  return { sections: out, blocks, setOff: setOffLines };
}

/**
 * A section's paragraphs as markLayout marks them, as the items a work readies for grouping: a scene break (or a
 * paragraph `isGap` names, such as 風立ちぬ's ⁂) is { kind: "gap" }; the lines of an indented block are one
 * { kind: "block", text }, each line after NL, with the sentence marks inside it hidden when the block is no longer
 * than `whole` (groupProse's longest passage, for Japanese), so that it is never cut; a set-off line is
 * { kind: "setOff", text } after NL, its marks hidden, so that it never ends a passage on its own; the rest is
 * { kind: "prose", text }.
 */
export function layoutItems(paragraphs, { whole = scaled(320, "ja"), isGap = () => false } = {}) {
  const items = [];
  for (const p of paragraphs) {
    if (isBreak(p) || isGap(p)) items.push({ kind: "gap" });
    else if (p.startsWith(INDENTED)) {
      if (items.at(-1)?.kind === "block") items.at(-1).text += NL + p.slice(1);
      else items.push({ kind: "block", text: NL + p.slice(1) });
    } else if (p.startsWith(SET_OFF)) items.push({ kind: "setOff", text: NL + hide(p.slice(1)) });
    else items.push({ kind: "prose", text: p });
  }
  for (const item of items) if (item.kind === "block" && item.text.replace(LAYOUT_MARKS, "").length <= whole) item.text = hide(item.text, "inside");
  return items;
}

/**
 * The items (layoutItems) as paragraphs for groupProse: a gap is a BREAK, and an item that `join[i]` says joins the
 * paragraph before it runs on into that one, but never across a break.
 */
export function itemParagraphs(items, join) {
  const out = [];
  items.forEach((item, i) => {
    if (item.kind === "gap") out.push(BREAK);
    else if (join[i] && out.length > 0 && out.at(-1) !== BREAK) out[out.length - 1] += item.text;
    else out.push(item.text);
  });
  return out;
}

// ── Long sentences and added quotation marks ─────────────────────────────────

/**
 * Paragraphs with each cut before every one of `openings` in them (the words a later piece of a sentence too long for
 * a card opens with, which a work lists where one of its clauses ends), the pieces in order. `seen` counts how often
 * each opening is found, for the work to check that each is found once.
 */
export function cutBefore(paragraphs, openings, seen) {
  return paragraphs.flatMap((paragraph) => {
    const cuts = openings.filter((opening) => paragraph.includes(opening)).map((opening) => {
      seen.set(opening, (seen.get(opening) ?? 0) + paragraph.split(opening).length - 1);
      return paragraph.indexOf(opening);
    });
    const starts = [0, ...cuts.sort((a, b) => a - b)];
    return starts.map((start, i) => paragraph.slice(start, starts[i + 1])).filter((piece) => piece !== "");
  });
}

/**
 * groupProse closes a quotation where a passage ends inside it, and reopens it at the start of the next. The marks it
 * added, found by reading each passage against the paragraphs it was grouped from (`paragraphs`, whitespace aside),
 * are recorded as the units' `closes` and `opens`, so that a later merge of the two drops them again (joinUnits in
 * scripts/lib/repeats.mjs). Returns { opens, closes } for each passage, empty where nothing was added; throws, naming
 * the work `id`, where a passage does not follow the text.
 */
export function addedMarks(passages, paragraphs, id) {
  const plain = (text) => text.replace(/\s/g, "");
  const source = plain(paragraphs.join(""));
  let at = 0;
  return passages.map((passage) => {
    let body = plain(passage);
    let [opens, closes] = ["", ""];
    if (!source.startsWith(body, at) && /^[「『]/.test(body) && source[at] !== body[0]) [opens, body] = [body[0], body.slice(1)];
    if (!source.startsWith(body, at) && /[」』]$/.test(body)) [closes, body] = [body.at(-1), body.slice(0, -1)];
    if (!source.startsWith(body, at)) throw new Error(`${id}: a passage does not follow the text at "${source.slice(at, at + 30)}"`);
    at += body.length;
    return { ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
  });
}

// ── Asides in brackets ───────────────────────────────────────────────────────
// groupProse keeps a quotation in the work's own marks (「」) whole while the sentence holding it fits on a card, and
// closes and reopens one a passage still cuts. Some prints also set speech, thought or a note in brackets, which it
// reads as plain text and cuts like any other: the speech 高野聖's monk reports in （…）, Giovanni's thoughts in 銀河鉄道の夜,
// the thoughts, letters and chants 吉川 sets in （…） in 三国志, the narrator's notes in 河童, 蟹工船 and ドグラ・マグラ,
// Dazai's asides in 人間失格, Tanizaki's notes in 〔…〕 in 春琴抄. keepAsides and closeAsides treat them as groupProse
// treats a quotation.

/** The brackets that set an aside apart, by opening mark. */
export const ASIDES = { "（": "）", "〔": "〕" };
/** The marks the splitter may end a sentence on, which keepAsides hides inside an aside it keeps whole. */
const ASIDE_MARKS = "。！？‼⁇⁈⁉!?…‥";
const ASIDE_MARK = new RegExp(`[${ASIDE_MARKS}]`, "g");
/** Each mark's stand-in while the passages are grouped: a private-use character, which no text holds. */
const asideStand = (mark) => String.fromCharCode(0xe020 + ASIDE_MARKS.indexOf(mark));
/** The marks that end an aside, which stay: the aside then ends a sentence as the print has it (…恐入りますな。）). */
const ASIDE_TAIL = /[。！？‼⁇⁈⁉!?…‥」』）〕】〉》”’]*$/;
/** A scene break, or a paragraph set on a line of its own (a line mark first), which an aside is never joined across. */
const APART = /^[\u0000-\u001F\u2063\u2064\uE000-\uF8FF]/;

/** A passage with the sentence marks keepAsides hid put back. */
export const showAsides = (text) => text.replace(/[\uE020-\uE02A]/g, (stand) => ASIDE_MARKS[stand.charCodeAt(0) - 0xe020]);

/** Where the bracket that opens at `start` closes, counting the brackets of its kind inside it, or -1. */
function closeOf(text, start, pairs) {
  const [open, close] = [text[start], pairs[text[start]]];
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    if (text[i] === open) depth++;
    else if (text[i] === close && --depth === 0) return i;
  }
  return -1;
}

/**
 * Whether the sentence holding the aside from `start` to `end` of a paragraph, as groupProse splits it (a quotation
 * kept whole up to a card, less the two marks a cut may add), ends after the aside and fits on a card.
 */
function fitsWhole(paragraph, start, end) {
  let at = 0;
  for (const sentence of splitSentences(paragraph, { lang: "ja", wholeQuoteMax: CARD })) {
    at = paragraph.indexOf(sentence, at) + sentence.length;
    if (start < at) return end < at && sentence.trimEnd().length <= CARD;
  }
  return false;
}

/**
 * Paragraphs (with BREAKs) readied for groupProse with each aside (`pairs`: ASIDES) kept whole where the sentence
 * holding it fits on a card, as groupProse keeps a quotation (its wholeQuoteMax): the sentence marks inside it, but
 * those that end it, are hidden from the splitter until showAsides puts them back, and the paragraphs it runs over
 * are joined, as Japanese joins them with nothing (高野聖's monk reports a speech over two lines of the print:
 * （…通行いたしまする。 / ご覧の通り杖も棄てました。）と…), with the next one when it opens on the quotative that says
 * the aside (銀河鉄道の夜's （…前の方へ来た。） / とジョバンニが思いながら, which groupProse runs on only after 」, 』, ！
 * and ？). Never across a scene break or into a line set apart. A longer aside is left as it is: groupProse cuts it,
 * and closeAsides closes and reopens it there.
 */
export function keepAsides(paragraphs, pairs = ASIDES) {
  const out = [...paragraphs];
  for (let i = 0; i < out.length; i++) {
    if (isBreak(out[i])) continue;
    for (let start = 0; start < out[i].length; start++) {
      if (!(out[i][start] in pairs)) continue;
      // The aside, with the paragraphs after it while it runs on and could still fit on a card.
      let [text, last, end] = [out[i], i, closeOf(out[i], start, pairs)];
      while (end < 0 && text.length - start <= CARD && last + 1 < out.length && !APART.test(out[last + 1])) {
        text += out[++last];
        end = closeOf(text, start, pairs);
      }
      // One that runs on past a card or a break holds the rest of the paragraph.
      if (end < 0) break;
      if (!text.slice(end + 1).trim() && last + 1 < out.length && !APART.test(out[last + 1]) && JA_RUNS_ON.test(out[last + 1])) text += out[++last];
      const inner = text.slice(start + 1, end);
      const kept = inner.length - ASIDE_TAIL.exec(inner)[0].length;
      const hidden = `${text.slice(0, start + 1)}${inner.slice(0, kept).replace(ASIDE_MARK, asideStand)}${inner.slice(kept)}${text.slice(end)}`;
      if (fitsWhole(hidden, start, end)) out.splice(i, last - i + 1, hidden);
      else if (last > i) break;
      start = end;
    }
  }
  return out;
}

/**
 * The units of one run of text (a scene, a section), grouped from `paragraphs` (BREAKs aside), with an aside (`pairs`:
 * ASIDES) that a unit ends inside closed at its end and reopened at the start of the next, as groupProse closes and
 * reopens a quotation. The marks nest as the text nests them, with any quotation groupProse closed or reopened
 * there (高野聖's monk reports a speech inside his tale: …）」 | 「（…), and all of them, groupProse's and these, are
 * recorded as the units' `opens` and `closes`, as addedMarks records groupProse's, so that a later merge drops them
 * (joinUnits in scripts/lib/repeats.mjs). `render` makes a paragraph read as the units do (showAsides, after the work's
 * own rendering). A work may also give as `pairs` the quotation marks a speech in its own marks quotes in, which
 * groupProse does not close and reopen (源氏物語's 『』, inside a speech in 「」). Throws, naming the work `id`, where a
 * unit does not follow the text or an aside never closes.
 */
export function closeAsides(units, paragraphs, id, { pairs = ASIDES, render = showAsides } = {}) {
  const plain = (text) => text.replace(/\s/g, "");
  const source = plain(paragraphs.filter((p) => !isBreak(p)).map(render).join(""));
  // Each unit read against the text, mark by mark: where it starts and ends, and the quotation marks groupProse added
  // that are not the text's. It adds one where it reopens a quotation and one where it closes one, and both where it
  // joins a passage to a fragment, as joinShort and keepRanges do too (…遁出した。「いや、…), which stay as they are.
  let at = 0;
  const spans = units.map(({ text }) => {
    const body = plain(text);
    const from = at;
    let [first, last] = [-1, -1]; // the first and last of the unit's marks that are the text's
    for (let i = 0; i < body.length; i++) {
      if (body[i] === source[at]) [at, first, last] = [at + 1, first < 0 ? i : first, i];
      else if (!/[「」『』]/.test(body[i])) throw new Error(`${id}: a passage does not follow the text at "${source.slice(at, at + 30)}"`);
    }
    if (first < 0) throw new Error(`${id}: a passage holds none of the text at "${source.slice(at, at + 30)}"`);
    const [reopened, closed] = [body.slice(0, first), body.slice(last + 1)];
    if (reopened.length > 1 || closed.length > 1) throw new Error(`${id}: more than one mark added at an end of "${text.slice(0, 30)}…"`);
    return { reopened, closed, from, to: at };
  });
  // What is open where a unit starts or ends: [mark, where it opens], the outermost first. A closing mark closes the
  // innermost open bracket of its kind; a quotation left open (one a paragraph goes on with) stays open.
  const closers = { "「": "」", "『": "』", ...pairs };
  const openers = Object.fromEntries(Object.entries(closers).map(([open, close]) => [close, open]));
  const cuts = new Set(spans.flatMap(({ from, to }) => [from, to]));
  const openAt = new Map();
  const open = [];
  for (let i = 0; i <= source.length; i++) {
    if (cuts.has(i)) openAt.set(i, [...open]);
    if (source[i] in closers) open.push([source[i], i]);
    else if (source[i] in openers) {
      const k = open.findLastIndex(([mark]) => mark === openers[source[i]]);
      if (k >= 0) open.splice(k, 1);
    }
  }
  const unclosed = open.find(([mark]) => mark in pairs);
  if (unclosed) throw new Error(`${id}: an aside never closes, at "${source.slice(unclosed[1], unclosed[1] + 30)}"`);
  /**
   * The opening marks to put back where a unit starts or ends: the asides open there and the quotation `quote` that
   * groupProse reopened or closed there (the innermost of its kind; one the text never opens, outside them all), in
   * the order they nest.
   */
  const nested = (where, quote) => {
    const marks = openAt.get(where).filter(([mark]) => mark in pairs);
    if (quote) marks.push(openAt.get(where).findLast(([mark]) => mark === quote) ?? [quote, -1]);
    return marks.sort((a, b) => a[1] - b[1]).map(([mark]) => mark);
  };
  return units.map((unit, k) => {
    const { reopened, closed, from, to } = spans[k];
    if (!unit.text.startsWith(reopened) || !unit.text.endsWith(closed)) throw new Error(`${id}: the marks groupProse added are not at the ends of "${unit.text.slice(0, 30)}…"`);
    const opens = nested(from, reopened).join("");
    const closes = nested(to, openers[closed])
      .reverse()
      .map((mark) => closers[mark])
      .join("");
    const text = `${opens}${unit.text.slice(reopened.length, unit.text.length - closed.length)}${closes}`;
    return { ...unit, text, ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
  });
}
