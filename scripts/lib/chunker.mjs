// Sentence splitting and passage grouping for prose, verses and dramatic verse.

import { joinerFor, scaleFor } from "./languages.mjs";

const ABBREVIATIONS = new Set([
  "mr", "mrs", "ms", "messrs", "mme", "mlle", "dr", "st", "jr", "sr", "capt", "col", "gen", "lt", "lieut",
  "sgt", "maj", "rev", "prof", "hon", "esq", "gov", "no", "vs", "etc", "viz", "mt", "ft", "sq", "co", "ltd",
  "bros", "inc", "vol", "ch", "bk", "cf", "fig", "pp", "p", "ibid", "op", "i.e", "e.g", "a.m", "p.m",
]);

// Terminal punctuation, optional closing quotes/brackets, whitespace, then something that starts a
// new sentence (optional opening quote/bracket and an upper-case letter or digit).
const BOUNDARY = /([.!?]+|…|\.{3})(["'”’)\]]*)(\s+)(?=["'“‘(\[]*[A-Z0-9])/g;
// The same, where a sentence may also open with a `code span`.
const CODE_BOUNDARY = /([.!?]+|…|\.{3})(["'”’)\]`]*)(\s+)(?=["'“‘(\[`]*[A-Z0-9])/g;

// Korean has no capital letters to mark a new sentence, so terminal punctuation and a space are the
// evidence. An ellipsis is a pause unless a quotation closes after it ("…”"), and a quotation
// followed by a quotative verb ("“가자.” 하고 말했다") is still the same sentence.
const KO_BOUNDARY = /([.!?]+|…+|\.{3})(["'”’」』〉》)\]]*)(\s+)(?=\S)/g;
// Any form of 하다 (하고, 하면서도, 했다, 할, 합니다, 허드니 …) or of the quotative 라 (라고, 이라고, 란) that
// follows a quotation carries the sentence on; a new sentence rarely opens with one.
const KO_RUNS_ON = /^(?:하|허|해|했|한|할|함|합|하였|하셨|하시|라|이라|란)[가-힣]{0,6}(?=[\s,.!?…'"”’」』〉》)]|$)/;
// Classical Chinese (lzh) ends a sentence with 。！？ (. ! ? in editions punctuated with Latin marks, as in
// 한국사데이터베이스) and any closing quotation marks; no space follows.
const LZH_BOUNDARY = /([。！？]+|[.!?]+)([」』”’]*)(\s*)/g;

/** Where a paragraph's code blocks start (each "\n```\n…\n```"); they always end it. */
export const CODE_FENCE = "\n```\n";
/** Text without its code blocks and `code spans`, for tracking quotation marks. */
export const proseOnly = (text) => text.replace(/\n```\n[\s\S]*?\n```/g, " ").replace(/`[^`\n]*`/g, "");

/**
 * Splits running text into sentences, keeping abbreviations, initials and quoted dialogue intact.
 * `abbreviations` adds words that never end a sentence; `digitStarts: false` never starts one with
 * a digit (legal citations: "Ga. 1871", "Stat. 23"). With `codeSpans`, a sentence may open with a
 * `code span`, and code blocks stay whole at the end of the last sentence. `lang` is the text's
 * language ("ko" uses Korean rules, "lzh" classical Chinese ones; anything else, English).
 */
export function splitSentences(text, { abbreviations, digitStarts = true, codeSpans = false, lang = "en" } = {}) {
  const fence = codeSpans ? text.indexOf(CODE_FENCE) : -1;
  if (fence >= 0) {
    const sentences = splitSentences(text.slice(0, fence), { abbreviations, digitStarts, codeSpans, lang });
    const code = text.slice(fence);
    if (sentences.length) sentences[sentences.length - 1] += code;
    else sentences.push(code);
    return sentences;
  }
  const korean = lang === "ko";
  const boundary = lang === "lzh" ? LZH_BOUNDARY : korean ? KO_BOUNDARY : codeSpans ? CODE_BOUNDARY : BOUNDARY;
  const sentences = [];
  let start = 0;
  boundary.lastIndex = 0;
  let match;
  while ((match = boundary.exec(text))) {
    const punct = match[1];
    if (korean) {
      const closed = /["'”’」』〉》]/.test(match[2]);
      if (/^(…+|\.{3})$/.test(punct) && !closed) continue;
      if (closed && KO_RUNS_ON.test(text.slice(match.index + match[0].length))) continue;
    }
    // Never inside a `code span` (an odd number of backticks before the boundary).
    if (codeSpans && (text.slice(0, match.index + punct.length + match[2].length).match(/`/g) ?? []).length % 2 === 1) continue;
    if (punct === "." && match[2] === "") {
      if (!digitStarts && /\d/.test(text[match.index + match[0].length])) continue;
      const word = /([A-Za-z][A-Za-z.]*)$/.exec(text.slice(start, match.index))?.[1] ?? "";
      if (ABBREVIATIONS.has(word.toLowerCase()) || abbreviations?.has(word.toLowerCase()) || /^[A-Z]$/.test(word) || /^(?:[A-Za-z]\.)+[A-Za-z]$/.test(word)) {
        continue; // "Mr. Holmes", "J. H. Watson", "i.e. this"
      }
    }
    const end = match.index + punct.length + match[2].length;
    const sentence = text.slice(start, end).trim();
    if (sentence) sentences.push(sentence);
    start = end + match[3].length;
  }
  const rest = text.slice(start).trim();
  if (rest) sentences.push(rest);
  return sentences;
}

// ── Quotation tracking ────────────────────────────────────────────────────────

export const QUOTE_MARKS = { curly: ["“", "”"], straight: ['"', '"'], single: ["‘", "’"], corner: ["「", "」"], whiteCorner: ["『", "』"] };

/** Picks a text's primary quotation style from whichever opening mark it uses most. */
export function detectQuoteStyle(text) {
  const count = (re) => (text.match(re) ?? []).length;
  const counts = { curly: count(/“/g), straight: count(/"/g), single: count(/‘/g), corner: count(/「/g), whiteCorner: count(/『/g) };
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

/**
 * Returns how many quotations are still open after `text`, starting from `depth`. Straight quotes
 * open after a space, bracket or dash and close otherwise; a single-style ’ only closes when it is
 * not an apostrophe inside or at the end of a word ("Hansel’s", "dwarfs’ house").
 */
export function quoteDepthAfter(text, style, depth = 0) {
  return scanQuotes(text, style, depth).depth;
}

/**
 * True when `text` closes a quotation it never opened — e.g. a later stanza of a recited poem,
 * which by convention continues the speech without a fresh opening mark.
 */
export function continuesQuotation(text, style) {
  return scanQuotes(text, style, 0).unmatched > 0;
}

function scanQuotes(text, style, depth) {
  let unmatched = 0;
  const closeOne = () => {
    if (depth > 0) depth--;
    else unmatched++;
  };
  const [open, close] = QUOTE_MARKS[style];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const prev = text[i - 1] ?? " ";
    const next = text[i + 1] ?? " ";
    if (style === "curly" || style === "corner" || style === "whiteCorner") {
      if (ch === open) depth++;
      else if (ch === close) closeOne();
    } else if (style === "straight") {
      if (ch !== '"') continue;
      // Opens after a space or bracket; after a dash only when a word follows ("said—"Yes"),
      // since a broken-off speech also ends with a dash ("If there is anything I can do—").
      const opens = i === 0 || /[\s(\[]/.test(prev) || (/[—-]/.test(prev) && /[\p{L}\p{N}]/u.test(next));
      if (opens) depth++;
      else closeOne();
    } else {
      // ’ doubles as the apostrophe, so it only ever closes a quotation that is open.
      if (ch === "‘") depth++;
      else if (ch === "’" && depth > 0 && !(/\p{L}/u.test(prev) && /\p{L}/u.test(next)) && (/[.,!?;:—…-]/.test(prev) || !/\p{L}/u.test(next))) {
        depth--;
      }
    }
  }
  return { depth, unmatched };
}

const ENDS = /(?:[.!?…]|[—―])[\s'"’”」』〉》)\]*_]*$/;
const LZH_ENDS = /(?:[.!?…。！？]|[—―])[\s'"’”」』〉》)\]*_]*$/;

/**
 * True when text ends a sentence: terminal punctuation or a broken-off dash, optionally inside
 * closing quotes/brackets. A trailing colon, semicolon or comma means the sentence runs on.
 * Classical Chinese (`lang` "lzh") also ends one with the full-width 。！？.
 */
export const endsSentence = (text, lang = "en") => (lang === "lzh" ? LZH_ENDS : ENDS).test(text.trim());

export const PROSE_DEFAULTS = {
  min: 120,
  target: 220,
  max: 320,
  maxSentences: 4,
  minKeep: 40,
  hardMax: 650,
  quoteStyle: "curly",
  /** How far a passage may stretch to reach the end of an open quotation. */
  quoteMax: 480,
};

/**
 * Groups 1–4 consecutive sentences into passages of roughly 120–320 characters. Sentences are never
 * cut. A paragraph boundary closes the passage once it has reached `min`; shorter runs (e.g. quick
 * dialogue) continue into the next paragraph of the same section. Fragments under `minKeep` merge
 * into the previous passage when they fit, otherwise they are dropped; single sentences longer than
 * `hardMax` are skipped as unplayable.
 *
 * Quotations: passages prefer to break where no quotation is open, stretching up to `quoteMax`
 * characters (and two extra sentences) to reach the closing mark, and never merge across a
 * paragraph that ends inside a multi-paragraph speech. When a speech is longer than that, the
 * passage is closed with the closing mark and the next one reopens it, so every passage has
 * balanced quotation marks.
 *
 * Run-on paragraphs: a paragraph that ends mid-sentence ("…and said:" before a quoted speech, or a
 * sentence wrapped across paragraphs) never closes a passage; it carries into the next paragraph
 * for as long as the passage stays within `hardMax`.
 *
 * `lang` scales every character budget (see LANGUAGE_SCALE) and sets what joins sentences (a space,
 * or nothing in classical Chinese: see SENTENCE_JOINER); `onDrop(text)` is told about each passage
 * left out for being longer than `hardMax`.
 */
export function groupProse(paragraphs, options = {}) {
  const { lang = "en", ...rest } = options;
  const settings = { ...PROSE_DEFAULTS, ...rest };
  // Character budgets are for English; other languages scale them (see LANGUAGE_SCALE).
  for (const key of ["min", "target", "max", "minKeep", "hardMax", "quoteMax"]) settings[key] = Math.round(settings[key] * scaleFor(lang));
  const { min, target, max, maxSentences, minKeep, hardMax, quoteStyle, quoteMax, sentences, code = false, onDrop } = settings;
  // With `code`, sentences may carry code (see splitSentences), which ends a sentence and holds no quotations.
  const sentenceOptions = { ...sentences, lang, ...(code ? { codeSpans: true } : {}) };
  const ends = code ? (text) => /\n```$/.test(text) || endsSentence(text, lang) : (text) => endsSentence(text, lang);
  const space = joinerFor(lang);
  const prose = code ? proseOnly : (text) => text;
  const [open, close] = QUOTE_MARKS[quoteStyle];
  /** @type {Array<{ text: string, startsOpen: boolean, endsOpen: boolean }>} */
  const passages = [];
  let buffer = [];
  let length = 0;
  let depth = 0;
  /** Quote depth before the buffer's last sentence. */
  let depthBeforeLast = 0;
  let startsOpen = false;

  const flush = (final = false) => {
    if (buffer.length === 0) return;
    const passage = { text: buffer.join(space), startsOpen, endsOpen: depth > 0 };
    buffer = [];
    length = 0;
    startsOpen = depth > 0;
    // The cap includes any quotation marks added when the passage is rendered.
    if (passage.text.length + Number(passage.startsOpen) + Number(passage.endsOpen) > hardMax) return void onDrop?.(passage.text);
    if (passage.text.length < minKeep) {
      // A section made of one tiny sentence (e.g. a one-line chapter) is still kept.
      if (final && passages.length === 0 && passage.text.length >= 10) return void passages.push(passage);
      const previous = passages.at(-1);
      if (previous !== undefined && previous.text.length + space.length + passage.text.length <= max + Math.round(80 * scaleFor(lang))) {
        // Keep both halves balanced: close the previous quotation and reopen it if it continues.
        previous.text = `${previous.text}${previous.endsOpen ? close : ""}${space}${passage.startsOpen ? open : ""}${passage.text}`;
        previous.endsOpen = passage.endsOpen;
      } else onDrop?.(passage.text);
      return;
    }
    passages.push(passage);
  };

  for (const paragraph of paragraphs) {
    // Each paragraph reopens any quotation it continues, so quote state restarts here.
    // A paragraph opening in lower case also continues the sentence (e.g. after a quoted verse).
    const continuesSentence = /^\p{Ll}/u.test(paragraph);
    const runsOn = buffer.length > 0 && (!ends(buffer.at(-1)) || continuesSentence);
    // A sentence wrapped across paragraphs inside a quotation (a letter, a long speech) carries on
    // without a fresh opening mark: keep the passage and its quote state.
    const carriesQuote = runsOn && depth > 0 && !paragraph.trimStart().startsWith(open) && length + space.length + paragraph.length + 2 <= hardMax;
    // A run-on that reopens the quotation (letters reopen “ on every paragraph: "…In haste" /
    // "“Yours ever," / "“JOHN SEWARD.”") closes it here and stays in the same passage.
    const reopens = runsOn && depth > 0 && paragraph.trimStart().startsWith(open) && length + 1 + space.length + paragraph.length + 2 <= hardMax;
    if (reopens) {
      buffer[buffer.length - 1] += close;
      depth = 0;
    }
    if (!carriesQuote && !reopens && (depth > 0 || (length >= min && !runsOn))) flush();
    // A paragraph normally starts outside any quotation; a poem stanza may continue one.
    const continues = !carriesQuote && continuesQuotation(prose(paragraph), quoteStyle);
    if (continues && buffer.length > 0) flush();
    if (!carriesQuote) depth = continues ? 1 : 0;
    // A passage that begins here takes the paragraph's state; one carried over keeps its own.
    if (buffer.length === 0) startsOpen = continues;
    const sentences = splitSentences(paragraph, sentenceOptions);
    for (const [i, sentence] of sentences.entries()) {
      const next = length === 0 ? sentence.length : length + space.length + sentence.length;
      const full = buffer.length >= maxSentences || next > max;
      const canStretch = depth > 0 && next <= quoteMax && buffer.length < maxSentences + 2;
      const runOn = !ends(buffer.at(-1) ?? ".") || (i === 0 && continuesSentence);
      const canFinish = buffer.length > 0 && runOn && next + 2 <= hardMax;
      if (buffer.length > 0 && full && !canStretch && !canFinish) {
        // A lead-in that cannot reach its continuation ("…did the following acts:") opens the next
        // passage instead of dangling at the end of this one.
        const leadIn = buffer.at(-1);
        // Not when the lead-in closes a quotation opened earlier: the passage left behind would end inside it.
        const carry = depth === 0 && depthBeforeLast === 0 && buffer.length > 1 && !ends(leadIn) && leadIn.length + space.length + sentence.length + 2 <= hardMax;
        if (carry) {
          buffer.pop();
          length -= leadIn.length + space.length;
        }
        flush();
        if (carry) {
          buffer.push(leadIn);
          length = leadIn.length;
        }
      }
      buffer.push(sentence);
      length = length === 0 ? sentence.length : length + space.length + sentence.length;
      depthBeforeLast = depth;
      depth = quoteDepthAfter(prose(sentence), quoteStyle, depth);
      // The paragraph's last sentence waits for the boundary, where a run-on next paragraph can join.
      if (length >= target && depth === 0 && ends(sentence) && i < sentences.length - 1) flush();
    }
  }
  flush(true);
  return passages.map((p) => `${p.startsOpen ? open : ""}${p.text}${p.endsOpen ? close : ""}`);
}

// ── Seams ─────────────────────────────────────────────────────────────────────
// Where a grouper cuts, the text loses what separated the two pieces: the string it would have put
// between them in one passage (" " between sentences, "\n" before a line or block of its own, "\n\n"
// before a stanza). A unit records it as `joinBefore` where it differs from the work's joiner, so a
// later merge of the two (joinUnits in scripts/lib/repeats.mjs) puts it back. groupProse joins every
// sentence with the language's joiner and groupVerses every verse with its `joiner`, and a play passage
// always opens a line with its speaker's name, so their passages need none; a module that renders
// grouped text (marks turned into line breaks …) takes it from seamBetween.

/**
 * What separates two consecutive grouped passages `a` and `b` of one run of text once `render` has
 * turned each into the text a card shows: what render puts between them when they are one passage,
 * joined by `space` as the grouper joins sentences. Throws when render changes more than whitespace
 * where they meet.
 */
export function seamBetween(a, b, render = (text) => text, space = " ") {
  const [first, second, both] = [render(a), render(b), render(`${a}${space}${b}`)];
  const seam = both.slice(first.length, both.length - second.length);
  if (!both.startsWith(first) || !both.endsWith(second) || both.length < first.length + second.length || /\S/.test(seam)) {
    throw new Error(`seamBetween: "…${a.slice(-30)}" and "${b.slice(0, 30)}…" do not render the same as one passage`);
  }
  return seam;
}

/** Grouped passages of one run of text → rendered units { text, joinBefore } (the first has no joinBefore; see seamBetween). */
export const renderUnits = (passages, render = (text) => text, space = " ") =>
  passages.map((passage, i) => ({ text: render(passage), ...(i > 0 ? { joinBefore: seamBetween(passages[i - 1], passage, render, space) } : {}) }));

export const VERSE_DEFAULTS = { min: 100, max: 280, maxVerses: 3, sentenceMax: 650, sentenceMaxVerses: 8 };

/**
 * Groups consecutive verses of one chapter: substantial verses stand alone, short ones are joined
 * (2–3 verses) until the passage reaches ~100 characters without exceeding ~280. A passage never
 * stops mid-sentence while it can still reach the sentence's end within `sentenceMax` characters
 * and `sentenceMaxVerses` verses (KJV sentences often run across several verses). `lang` scales the
 * character budgets; `joiner` goes between verses (a newline keeps a poem's lines; the default is the
 * language's sentence joiner). `endsSentence(text)` replaces the punctuation rule for where a verse
 * ends a sentence, for a text that rarely punctuates (a Korean Bible ends verses with 니라, 하라, 도다 …).
 * Input: [{ verse: number, text }]. Output: [{ from, to, text }].
 */
export function groupVerses(verses, options = {}) {
  const { lang = "en", joiner = joinerFor(lang), endsSentence: ends = (text) => endsSentence(text, lang), ...rest } = options;
  const settings = { ...VERSE_DEFAULTS, ...rest };
  // Character budgets are for English; other languages scale them (see LANGUAGE_SCALE).
  for (const key of ["min", "max", "sentenceMax"]) settings[key] = Math.round(settings[key] * scaleFor(lang));
  const { min, max, maxVerses, sentenceMax, sentenceMaxVerses } = settings;
  const groups = [];
  let buffer = [];
  let length = 0;
  const flush = () => {
    if (buffer.length === 0) return;
    // A verse may carry several numbers ("5, 6."): `lastVerse` closes the range.
    const last = buffer.at(-1);
    groups.push({ from: buffer[0].verse, to: last.lastVerse ?? last.verse, text: buffer.map((v) => v.text).join(joiner) });
    buffer = [];
    length = 0;
  };
  for (const verse of verses) {
    const next = length === 0 ? verse.text.length : length + joiner.length + verse.text.length;
    const full = buffer.length >= maxVerses || length >= min || next > max;
    // Many verses end mid-sentence ("…and for days, and years:"); keep going to the sentence's end.
    // A verse opening in lower case ("they and every kind…") continues the sentence, even after a dash.
    const midSentence = buffer.length > 0 && (!ends(buffer.at(-1).text) || /^["“‘(]*\p{Ll}/u.test(verse.text));
    const canExtend = midSentence && next <= sentenceMax && buffer.length < sentenceMaxVerses;
    if (buffer.length > 0 && full && !canExtend) flush();
    buffer.push(verse);
    length = length === 0 ? verse.text.length : length + joiner.length + verse.text.length;
  }
  flush();
  return groups;
}

/**
 * Play passages are cut by line count, so a quoted speech-within-a-speech can be split; close or
 * reopen the curly quotation marks so each passage stays balanced.
 */
export function balanceQuotes(text) {
  const opens = (text.match(/“/g) ?? []).length;
  const closes = (text.match(/”/g) ?? []).length;
  if (opens > closes) return text + "”".repeat(opens - closes);
  if (closes > opens) return "“".repeat(closes - opens) + text;
  return text;
}

export const PLAY_DEFAULTS = { min: 120, max: 280, maxLines: 6, minKeep: 30, sentenceMax: 520, sentenceMaxLines: 12, proseWidth: Infinity };

/**
 * A paragraph of prose as pieces of about `width` characters (a line of the source) that end at a
 * sentence, else at a comma, colon or semicolon.
 */
function prosePieces(paragraph, width) {
  if (paragraph.length <= width) return [paragraph];
  return splitSentences(paragraph).flatMap((sentence) =>
    sentence.split(/(?<=[,;:])\s+/).reduce((pieces, part) => {
      if (pieces.length && pieces.at(-1).length + 1 + part.length <= width) pieces[pieces.length - 1] += ` ${part}`;
      else pieces.push(part);
      return pieces;
    }, []),
  );
}

/**
 * Groups dramatic lines: 2–6 consecutive lines of a speech, or a short exchange of several
 * speeches, targeting ~120–280 characters. Input: [{ speaker, lines: string[] }] for one scene.
 * Output text uses "\n" between verse lines and "SPEAKER. " at the start of each speech segment;
 * prose lines (starting lower-case) are joined to the previous line with a space. A line longer than
 * `proseWidth` is a paragraph of prose (parsePlay joins a play's wrapped prose into one line): it is
 * cut into pieces about that long at its sentences and clauses (prosePieces), grouped as lines are and
 * joined with a space on the card, so a passage of prose ends where a sentence does. Like verses, a
 * passage keeps going to the end of the speaker's sentence, within `sentenceMax` characters and
 * `sentenceMaxLines` lines. A passage shorter than `minKeep` (a scene's last words, a short speech
 * before one too long to share its card) joins the one before it, or the one after it when it comes
 * first. When a passage carries on a quotation, the mark that balances it goes after the speaker's name.
 */
export function groupPlayLines(speeches, options = {}) {
  const { min, max, maxLines, minKeep, sentenceMax, sentenceMaxLines, proseWidth } = { ...PLAY_DEFAULTS, ...options };
  const groups = [];
  let items = [];
  let length = 0;

  const render = (lines) => {
    let text = "";
    let lastSpeech = -1;
    for (const item of lines) {
      if (item.speech !== lastSpeech) {
        text += `${text ? "\n" : ""}${item.speaker}. ${item.line}`;
        lastSpeech = item.speech;
      } else {
        text += item.runsOn || /^[a-z]/.test(item.line) ? ` ${item.line}` : `\n${item.line}`;
      }
    }
    return text;
  };
  /** A group of lines as its passage: rendered, with its quotation marks balanced after the first speaker's name. */
  const shown = (lines) => {
    const text = render(lines);
    const balanced = balanceQuotes(text);
    if (!balanced.startsWith("“") || text.startsWith("“")) return balanced;
    const label = `${lines[0].speaker}. `;
    return `${label}${balanced.slice(0, balanced.length - text.length)}${text.slice(label.length)}`;
  };
  const flush = (count = items.length) => {
    if (items.length === 0) return;
    groups.push(items.slice(0, count));
    items = items.slice(count);
    length = items.reduce((sum, item) => sum + item.line.length + 1, 0);
  };
  /** When a sentence outruns the caps, break after the last line ending a sentence, else a clause, else a phrase. */
  const lastPause = () => {
    for (const ends of [endsSentence, (line) => /[;:]['"’”)\]]*$/.test(line.trim()), (line) => /,['"’”)\]]*$/.test(line.trim())]) {
      // Only where the passage before the break is still a playable size.
      for (let k = items.length - 2; k >= 0; k--) if (ends(items[k].line) && render(items.slice(0, k + 1)).length >= min / 2) return k + 1;
    }
    return items.length;
  };

  speeches.forEach((speech, s) => {
    if (length >= min) flush();
    const lines = speech.lines.flatMap((paragraph) => prosePieces(paragraph, proseWidth).map((line, i) => ({ line, runsOn: i > 0 })));
    for (const { line, runsOn } of lines) {
      const next = length + line.length + 1;
      const last = items.at(-1);
      const canFinish = last?.speech === s && !endsSentence(last.line) && next <= sentenceMax && items.length < sentenceMaxLines;
      if (items.length > 0 && (items.length >= maxLines || next > max) && !canFinish) {
        flush(last.speech === s && !endsSentence(last.line) ? lastPause() : items.length);
      }
      items.push({ speaker: speech.speaker, line, speech: s, runsOn });
      length += line.length + 1;
    }
  });
  flush();
  const kept = [];
  for (const group of groups) {
    const last = kept.at(-1);
    if (last && (shown(group).length < minKeep || shown(last).length < minKeep)) last.push(...group);
    else kept.push(group);
  }
  return kept.map(shown);
}

/**
 * Modern Bibles run speeches across verses with straight double quotes (never nested; inner
 * quotes are single). Walking one chapter, each " alternately opens and closes a quotation — so a
 * stray space before a closing mark does not matter — except that a verse opening with " while a
 * speech is open starts a new paragraph of it, which by convention reopens without closing: the
 * previous verse gets the ” it implies. Marks become curly, and each verse records whether a
 * quotation is open before and after it, so passages cut from them can be balanced with
 * `quoteVersePassage`. Returns new verse objects.
 */
export function markVerseQuotes(verses) {
  const marked = verses.map((v) => ({ ...v }));
  let open = false;
  marked.forEach((verse, i) => {
    let text = verse.text;
    const reopens = open && text.startsWith('"');
    if (reopens) {
      marked[i - 1].text += "”";
      marked[i - 1].openAfter = false;
      open = false;
    }
    verse.openBefore = open;
    text = text.replace(/"/g, () => ((open = !open) ? "“" : "”"));
    verse.text = text.replace(/([.!?,;:—…’])\s+”/g, "$1”");
    verse.openAfter = open;
  });
  return marked;
}

/** Adds the opening/closing marks a passage of marked verses needs to stand on its own. */
export const quoteVersePassage = (text, first, last) => `${first.openBefore ? "“" : ""}${text}${last.openAfter ? "”" : ""}`;
