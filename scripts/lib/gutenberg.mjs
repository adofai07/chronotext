// Project Gutenberg plain-text helpers: boilerplate stripping and inline cleanup.

const START_RE = /^\*{3}\s*START OF (?:THE|THIS) PROJECT GUTENBERG E(?:BOOK|TEXT)[^\n]*\*{3}\s*$/im;
const END_RE = /^\*{3}\s*END OF (?:THE|THIS) PROJECT GUTENBERG E(?:BOOK|TEXT)[^\n]*\*{3}\s*$/im;

/**
 * A transcriber's credit ("Produced by …", up to the next blank line), where Gutenberg puts it: first
 * thing after the START marker. Case-sensitive, so a line of the story that starts "produced by the
 * trumpets…" (Monte Cristo) or "produced by touching the tongue…" (Tom Sawyer) is never taken for one.
 */
const CREDIT_RE = /^\s*(?:Produced by|E-text prepared by|Transcribed from)[^\n]*(?:\n[^\n]+)*\n/;

/**
 * Returns only the work itself: text between the Gutenberg START/END markers, with line endings
 * normalised, a leading BOM removed, and the "Produced by …" credit block dropped.
 */
export function stripGutenbergBoilerplate(raw) {
  let text = raw.replace(/^﻿/, "").replace(/\r\n?/g, "\n");
  const start = START_RE.exec(text);
  if (start) text = text.slice(start.index + start[0].length);
  const end = END_RE.exec(text);
  if (end) text = text.slice(0, end.index);
  // Older files: license text following "End of the Project Gutenberg EBook of …".
  const legacyEnd = /^\s*End of (?:the )?Project Gutenberg/im.exec(text);
  if (legacyEnd) text = text.slice(0, legacyEnd.index);
  return text.replace(CREDIT_RE, "").trim();
}

/** Removes bracketed blocks starting with `[Illustration`, `[Transcriber` etc., honouring nesting. */
export function stripBracketBlocks(text, prefixes = ["Illustration", "Transcriber", "Editor's Note", "Footnote"]) {
  const opener = new RegExp(`\\[(?:${prefixes.map((p) => p.replace(/[.*+?^${}()|[\]\\']/g, "\\$&")).join("|")})`, "gi");
  let out = "";
  let cursor = 0;
  let match;
  while ((match = opener.exec(text))) {
    if (match.index < cursor) continue;
    let depth = 0;
    let i = match.index;
    const limit = Math.min(text.length, match.index + 1500);
    for (; i < limit; i++) {
      if (text[i] === "[") depth++;
      else if (text[i] === "]" && --depth === 0) break;
    }
    if (i >= limit) {
      // Unclosed bracket (a typo in the source): cut only the caption — up to the first paragraph
      // set flush left — rather than swallowing the rest of the book.
      const next = /\n[ \t]*\n(?=\S)/g;
      next.lastIndex = match.index;
      const end = next.exec(text);
      i = end ? end.index : limit;
    }
    out += text.slice(cursor, match.index);
    cursor = i + 1;
    opener.lastIndex = cursor;
  }
  return out + text.slice(cursor);
}

/** Inline cleanup for a single paragraph of running text. */
export function cleanInline(text, { footnoteNumbers = false, stripBrackets = false, dropBracketed = false } = {}) {
  // Editors' bracketed asides ("[My father’s recollections … —F.D.]") removed with their contents.
  if (dropBracketed) text = text.replace(/\s*\[[^\]]*\]/g, "");
  let t = text
    .replace(/\[_[^\]]*_\]/g, " ") // [_stage directions_] / [_Copyright …_]
    .replace(/--/g, "—") // typewriter dashes
    .replace(/_([^_]+)_/g, "$1") // _italics_
    .replace(/_/g, "")
    .replace(/\[\d+[a-z]?\]/g, "") // [12] / [454a] footnote anchors
    .replace(/\[\*\]/g, "") // [*] footnote anchors
    .replace(/(^|\s)\*+(?=\s|$)/g, "$1") // free-standing * markers and dividers
    .replace(/(?<=[^\s*])\*+(?=[\s,.;:!?”’)]|$)/g, "") // markers glued to a word ("bear.”*")
    .replace(/\{[^}]*\}/g, "") // {page markers}
    .replace(/\^\{?([^}\s]+)\}?/g, "$1"); // M^{r.} superscripts
  if (footnoteNumbers) {
    // Butler's Odyssey glues footnote numbers to words ("lotus77", "tower13").
    // Punctuation after a digit is part of a number ("9:03", "13.5", "1,200"), not a footnote.
    t = t.replace(/(?<=[A-Za-z’'”—]|(?<!\d)[.,;:!?])\d{1,3}(?=[\s,.;:!?’”—)]|$)/g, "");
  }
  if (stripBrackets) t = t.replace(/[[\]]/g, ""); // translator's [interpolation] marks
  t = t.replace(/\s+([,.;:!?])(?=\s|$)/g, "$1"); // space left before punctuation by removals
  return t.replace(/\s+/g, " ").trim();
}

/** Splits text into paragraphs (blank-line separated), joining hard-wrapped lines. */
export function toParagraphs(text) {
  return text
    .split(/\n\s*\n/)
    .map((block) => block.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);
}

const BOILERPLATE_RE = /project gutenberg|gutenberg\.org|\bebook\b|\*\*\* ?(start|end) of|start of (the|this) project|end of (the|this) project/i;

/** True when a passage still contains licence/header text that must never reach players. */
export function containsBoilerplate(text) {
  return BOILERPLATE_RE.test(text);
}

/**
 * Cuts one tale out of an anthology: from the line matching `startPattern` up to (not including)
 * the line matching `endPattern`. Both patterns are matched against whole lines, so indented
 * table-of-contents entries are ignored. The result keeps the START/END markers so it can be fed
 * to the normal prose parser.
 */
export function extractSubStory(rawText, startPattern, endPattern) {
  const lines = rawText.replace(/\r\n?/g, "\n").split("\n");
  const start = lines.findIndex((line) => startPattern.test(line));
  if (start < 0) throw new Error(`extractSubStory: start ${startPattern} not found`);
  const length = lines.slice(start + 1).findIndex((line) => endPattern.test(line));
  if (length < 0) throw new Error(`extractSubStory: end ${endPattern} not found`);
  const story = lines.slice(start, start + 1 + length).join("\n");
  return `*** START OF THE PROJECT GUTENBERG EBOOK TALE ***\n${story}\n*** END OF THE PROJECT GUTENBERG EBOOK TALE ***`;
}
