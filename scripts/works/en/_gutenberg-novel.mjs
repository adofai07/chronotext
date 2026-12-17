// Helpers for the long translated novels (Don Quixote, Anna Karenina, The Brothers Karamazov), read from
// Project Gutenberg with the built-in "prose" kind's options.
//
// novelUnits groups a novel as the built-in "prose" kind does (parseProse, then groupProse section by
// section), but keeps every sentence. groupProse leaves out two things: a sentence longer than a card
// (hardMax, 650 characters), and a fragment under minKeep (40) that has no room in the passage before it,
// such as a chapter's short first sentence before a long one ("The next day was Sunday." in Anna Karenina).
//
// - A sentence longer than LONGEST is cut at its clauses (after ; : or a comma), into pieces that run on
//   as paragraphs of their own, as the classical Chinese works cut theirs (clausePieces in
//   scripts/works/lzh/_hdb-xml.mjs): groupProse ends a passage on a piece and goes on with the next. The
//   cuts aim at pieces of about PIECE characters and prefer ; and : to a comma, and a clause that opens
//   with a capital ("; I", ", “Señor") to one that opens in lower case.
// - A fragment groupProse would leave out is glued to the sentence before it (or, at the start of a
//   section or after a sentence too long to take it, the one after it): the space between them becomes
//   GLUE while grouping, so the splitter takes the two for one sentence, and a space again after.
// - Quotation marks at a passage's edges come from the source (withSourceQuotes): a passage that starts
//   inside a speech opens it again, and one that ends inside it closes it, nested quotations included
//   ("…invent three questions,’”" / "“‘such as would not only fit the occasion…"). groupProse closes and
//   reopens only the outermost “…”, and only where it cuts between sentences; inside a cut sentence it
//   would lose track of the speech and print the rest of it as narration.
//
// A cut leaves a passage that opens in lower case ("and so with prodigious satisfaction he rode up…"),
// one for each clause a long sentence is cut at, unless the clause opens with a capital.

/** An edition's errata, [from, to] pairs of literal text, each to occur exactly once (shared with _gutenberg-prose.mjs). */
export { applyErrata } from "./_gutenberg-prose.mjs";

/** groupProse's card cap (PROSE_DEFAULTS.hardMax). */
const HARD_MAX = 650;
/** The longest sentence left whole: with the quotation marks closed and reopened around it, it still fits. */
export const LONGEST = HARD_MAX - 10;
/** The length the pieces of a cut sentence aim at. */
const PIECE = 520;
/** U+2060 WORD JOINER, the space between a fragment and the sentence it is glued to while grouping. */
const GLUE = "\u2060";
/** groupProse's minKeep: a passage shorter than this joins its neighbour or is left out. */
const MIN_KEEP = 40;

/** The closing mark of each opening one. */
const CLOSES = { "“": "”", "‘": "’" };
const MARKS = /[“”‘’]/;
/** U+E000 (private use), in place of a ‘ the source never closes while the quotations are read (readQuotes). */
const STRAY = "\uE000";
const isLetter = (ch) => /\p{L}/u.test(ch);

/** ’ is also the apostrophe: it closes a ‘ only after punctuation or before a non-letter, as groupProse reads it ("Sancho’s" never does). */
function closesSingle(text, i) {
  const [prev, next] = [text[i - 1] ?? " ", text[i + 1] ?? " "];
  return !(isLetter(prev) && isLetter(next)) && (/[.,!?;:—…-]/.test(prev) || !isLetter(next));
}

/**
 * The quotations still open after `text`, by their opening marks, outermost first ("“‘"), from those
 * open before it (`open`), and how many ” it has that close nothing. A ” closes the last “ and any ‘
 * left open inside it.
 */
function scanQuotes(text, open = "") {
  const stack = [...open];
  let unmatched = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "“" || ch === "‘") stack.push(ch);
    else if (ch === "”") {
      if (!stack.includes("“")) unmatched++;
      stack.length = Math.max(0, stack.lastIndexOf("“"));
    } else if (ch === "’" && stack.at(-1) === "‘" && closesSingle(text, i)) stack.pop();
  }
  return { open: stack.join(""), unmatched };
}

/** The quotations open after `text`, from those open before it: "“‘" inside a speech that quotes another. */
const openAfter = (text, open = "") => scanQuotes(text, open).open;
/** The marks that close `open`, innermost first: "“‘" → "’”". */
const closing = (open) => [...open].reverse().map((mark) => CLOSES[mark]).join("");

/**
 * How the quotations run through a section's paragraphs: `opened`, those open where each paragraph
 * starts, and `scanned`, the paragraphs to read them in, where each ‘ the source never closes is STRAY.
 *
 * A paragraph that opens with “ starts afresh, as a speech's next paragraph reopens it. Any other goes on
 * inside what the paragraph before it left open: a verse, letter or signature quoted in a speech, and the
 * speech going on after it without a fresh mark ("…which says thus:" / "The anguish and the shame…" /
 * "Thus by keeping it secret…"); or, when nothing is open, inside a speech whose ” it has without the “.
 * A ‘ counts only where the source closes it, with ’ or by reopening it with the speech's next paragraph
 * ("“‘"): Ormsby's text often ends a quotation inside a speech with the speech's ” alone ("…calling her
 * ‘my lady.”"), and a few never end ("‘I am surprised, señora…"), so where one of those is cut, it is
 * not known to be open.
 */
function readQuotes(paragraphs) {
  const closed = new Set();
  let stack = [];
  paragraphs.forEach((paragraph, k) => {
    if (paragraph.startsWith("“")) {
      const reopened = /^“(‘*)/.exec(paragraph)[1].length;
      for (const { key } of stack.filter((e) => e.mark === "‘").slice(0, reopened)) closed.add(key);
      stack = [];
    }
    if (!stack.length && scanQuotes(paragraph).unmatched > 0) stack.push({ mark: "“" });
    for (let i = 0; i < paragraph.length; i++) {
      const ch = paragraph[i];
      if (ch === "“" || ch === "‘") stack.push({ mark: ch, key: `${k}:${i}` });
      else if (ch === "”") stack.length = Math.max(0, stack.findLastIndex((e) => e.mark === "“"));
      else if (ch === "’" && stack.at(-1)?.mark === "‘" && closesSingle(paragraph, i)) closed.add(stack.pop().key);
    }
  });
  const scanned = paragraphs.map((paragraph, k) => paragraph.replace(/‘/g, (mark, i) => (closed.has(`${k}:${i}`) ? mark : STRAY)));
  let open = "";
  const opened = scanned.map((paragraph) => {
    const carried = paragraph.startsWith("“") ? "" : open;
    const start = carried || (scanQuotes(paragraph).unmatched > 0 ? "“" : "");
    open = openAfter(paragraph, start);
    return start;
  });
  return { scanned, opened };
}

/** Where a sentence may be cut: after ; : or a comma (and any closing marks), before the space. */
export function clausePoints(sentence) {
  const points = [];
  for (const m of sentence.matchAll(/([;:,])([”’)\]]*)( +)/g)) {
    const end = m.index + m[1].length + m[2].length;
    const next = end + m[3].length;
    points.push({ end, next, weak: m[1] === ",", capital: /^[“‘"(]*\p{Lu}/u.test(sentence.slice(next)) });
  }
  return points;
}

/** A sentence in pieces of at most LONGEST characters, cut at clauses; joined with spaces, they are the sentence again. */
export function cutSentence(sentence) {
  if (sentence.length <= LONGEST) return [sentence];
  const points = clausePoints(sentence);
  const pieces = [];
  let start = 0;
  while (sentence.length - start > LONGEST) {
    const rest = sentence.length - start;
    const ideal = start + rest / Math.ceil(rest / PIECE);
    const options = points.filter((p) => p.end - start >= 100 && p.end - start <= LONGEST && sentence.length - p.next >= 60);
    if (!options.length) throw new Error(`no clause to cut at in "${sentence.slice(start, start + 80)}…"`);
    const cost = (p) => Math.abs(p.end - ideal) + (p.weak ? 120 : 0) - (p.capital ? 60 : 0);
    const best = options.reduce((a, b) => (cost(b) < cost(a) ? b : a));
    pieces.push(sentence.slice(start, best.end));
    start = best.next;
  }
  pieces.push(sentence.slice(start));
  return pieces;
}

/**
 * A paragraph as one or more paragraphs, broken where a sentence longer than LONGEST is cut. A piece cut
 * inside a quotation opens with its marks ("“so it is not right to tempt God…"), as a speech's next
 * paragraph does, so groupProse knows it is inside one; withSourceQuotes drops them again where the
 * piece shares a passage with the clause before it. `scanned` and `open`: the paragraph as readQuotes
 * reads it, and the quotations open where it starts.
 */
function cutParagraph(paragraph, splitSentences, scanned, open) {
  const sentences = splitSentences(paragraph);
  if (sentences.every((s) => s.length <= LONGEST)) return [paragraph];
  if (sentences.join(" ") !== paragraph) throw new Error(`sentences do not rebuild "${paragraph.slice(0, 60)}…"`);
  const pieces = [];
  let current = [];
  for (const sentence of sentences) {
    const [first, ...rest] = cutSentence(sentence);
    current.push(first);
    for (const piece of rest) {
      pieces.push(current.join(" "));
      current = [piece];
    }
  }
  pieces.push(current.join(" "));
  let at = 0;
  return pieces.map((piece, i) => {
    const text = i === 0 ? piece : `${open}${piece}`;
    open = openAfter(scanned.slice(at, at + piece.length), open);
    at += piece.length + 1;
    return text;
  });
}

/** Glues `fragment` to the sentence before it, or else after it, if the two stay within LONGEST. */
function glue(paragraphs, fragment, splitSentences) {
  const i = paragraphs.findIndex((p) => p.includes(fragment));
  if (i < 0) throw new Error(`cannot find the fragment "${fragment}"`);
  const p = paragraphs[i];
  const at = p.indexOf(fragment);
  const end = at + fragment.length;
  const fits = (sentence) => sentence !== undefined && sentence.length + 1 + fragment.length <= LONGEST;
  // The fragment is whole sentences: a space (or an earlier glue) on either side, or a paragraph's edge.
  const spaced = (ch) => ch === " " || ch === GLUE;
  const out = [...paragraphs];
  if (at > 0 && spaced(p[at - 1]) && fits(splitSentences(p.slice(0, at - 1)).at(-1))) out[i] = `${p.slice(0, at - 1)}${GLUE}${p.slice(at)}`;
  else if (at === 0 && i > 0 && fits(splitSentences(paragraphs[i - 1]).at(-1))) out.splice(i - 1, 2, `${paragraphs[i - 1]}${GLUE}${p}`);
  else if (end < p.length && spaced(p[end]) && fits(splitSentences(p.slice(end + 1))[0])) out[i] = `${p.slice(0, end)}${GLUE}${p.slice(end + 1)}`;
  else if (end === p.length && i + 1 < paragraphs.length && fits(splitSentences(paragraphs[i + 1])[0])) out.splice(i, 2, `${p}${GLUE}${paragraphs[i + 1]}`);
  else throw new Error(`no room to keep the fragment "${fragment}"`);
  return out;
}

/**
 * groupProse's passages with the quotation marks at their edges read from the source (`paragraphs`, and
 * `quotes`, how readQuotes reads them): a passage opens with the marks of every quotation open where it
 * starts, and closes, innermost first, every one open where it ends. Inside a passage, the marks
 * groupProse and cutParagraph added go again ("…perishes in it;” “so it is not right…" is the source's
 * "…perishes in it; so it is not right…"), except that a paragraph ending inside a speech closes it when
 * the next one reopens it ("…In haste” “Yours ever,"). Every other character must be the source's, in
 * order, or the build fails. Returns [{ text, opens, closes }]: the marks added at the start and end,
 * which the boundary review drops again when it joins two passages (joinUnits in scripts/lib/repeats.mjs).
 */
function withSourceQuotes(paragraphs, { scanned, opened }, passages) {
  const source = paragraphs.join(" ");
  /** The paragraph starting at each position of the source. */
  const startOf = new Map();
  for (let at = 0, i = 0; i < paragraphs.length; at += paragraphs[i++].length + 1) startOf.set(at, i);
  const starts = [...startOf.keys()];
  /** The quotations open just before position `at`, inside a paragraph or at its end. */
  const openAt = (at) => {
    let i = starts.length - 1;
    while (starts[i] > at) i--;
    return openAfter(scanned[i].slice(0, at - starts[i]), opened[i]);
  };
  const fail = (text, why) => new Error(`${why}: "${text.slice(0, 60)}…"`);
  const out = [];
  let at = 0;
  for (const passage of passages) {
    if (at > 0 && source[at++] !== " ") throw fail(passage, "a passage does not follow the one before it");
    const start = at;
    let text = "";
    for (let i = 0; i < passage.length; ) {
      // At a paragraph's start, marks added before the source's own come first ("““The Ingratitude Revenged”").
      if (startOf.has(at) && (i === 0 || passage[i - 1] === " ")) {
        const [ours, own] = [/^[“”‘’]*/.exec(passage.slice(i))[0], /^[“”‘’]*/.exec(source.slice(at, at + 8))[0]];
        if (ours.length > own.length && ours.endsWith(own)) i += ours.length - own.length;
      }
      if (passage[i] === source[at]) {
        const next = startOf.get(at + 1);
        if (source[at] === " " && next !== undefined && paragraphs[next].startsWith("“")) text += closing(openAt(at));
        text += passage[i++];
        at++;
      } else if (MARKS.test(passage[i])) i++;
      else throw fail(passage.slice(i), "a passage does not follow the source");
    }
    const opens = openAt(start);
    const closes = closing(openAt(at));
    text = `${opens}${text}${closes}`;
    if (text.length > HARD_MAX) throw fail(text, `a passage of ${text.length} characters`);
    out.push({ text, opens, closes });
  }
  if (at !== source.length) throw fail(source.slice(at), "the passages stop short of the source");
  return out;
}

/** groupProse over one section's paragraphs, leaving nothing out: [{ text, opens, closes }] (withSourceQuotes). */
export function groupWhole(paragraphs, { groupProse, splitSentences }, options = {}) {
  const quotes = readQuotes(paragraphs);
  let current = paragraphs.flatMap((p, i) => cutParagraph(p, splitSentences, quotes.scanned[i], quotes.opened[i]));
  for (let round = 0; round < 5; round++) {
    const dropped = [];
    const passages = groupProse(current, { ...options, onDrop: (text) => dropped.push(text) });
    if (!dropped.length) return withSourceQuotes(paragraphs, quotes, passages.map((text) => text.replaceAll(GLUE, " ")));
    const long = dropped.find((text) => text.length >= MIN_KEEP);
    if (long) throw new Error(`a passage was left out: "${long.slice(0, 80)}…"`);
    for (const fragment of dropped) current = glue(current, fragment, splitSentences);
  }
  throw new Error(`fragments still left out in "${paragraphs[0].slice(0, 60)}…"`);
}

/** A section's paragraphs in runs, each ending after a paragraph that matches `breakAfter`. */
function runs(paragraphs, breakAfter) {
  const out = [[]];
  for (const paragraph of paragraphs) {
    out.at(-1).push(paragraph);
    if (breakAfter?.test(paragraph)) out.push([]);
  }
  return out.filter((run) => run.length);
}

/**
 * Units for a book read with the built-in "prose" kind's `prose` options (headings, startAt, …): its
 * sections, each grouped with groupWhole. `prose.breakAfter` matches paragraphs that end a passage, such
 * as a letter's signature without a full stop, which groupProse would otherwise run on into the narrative
 * after it: the paragraphs up to it are grouped on their own (groupProse has no other way to end a
 * passage). A unit carries the quotation marks added at its edges as `opens` and `closes`.
 */
export function novelUnits(raw, helpers, prose) {
  // withSourceQuotes reads curly quotation marks only, as all three translations have them.
  const quoteStyle = helpers.detectQuoteStyle(raw);
  if (quoteStyle !== "curly") throw new Error(`${prose.id}: quotation marks "${quoteStyle}" (only curly ones are read)`);
  return helpers.parseProse(raw, prose).flatMap((section) =>
    runs(section.paragraphs, prose.breakAfter)
      .flatMap((run) => groupWhole(run, helpers, { quoteStyle }))
      .map(({ text, opens, closes }) => ({ section: section.label, text, ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) })),
  );
}
