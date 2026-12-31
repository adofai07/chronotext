// Sentences longer than a card, for the English work modules that keep them instead of leaving them
// out (a helper, not a work: the name starts with "_").
//
// groupProse (scripts/lib/chunker.mjs) leaves out a sentence longer than a card (650 characters, with
// any quotation marks it adds). `groupLong` groups a section's paragraphs as groupProse does, and gives
// each sentence over 648 characters (CARD) one of these treatments, in this order:
//   - what the work's `treat(sentence)` says, if anything: "whole", kept on a card of its own (at most
//     900 characters; the corpus allows 0.2% of cards over 650), or the pieces to cut it into;
//     `listed` makes a `treat` from a list of first words, each with "whole" or the words each later
//     piece opens with ("which work I have not embellished"), which may be in lower case (the corpus
//     allows under 0.3% of cards to open on a small letter);
//   - cut at its clause ends, if every piece after the first opens on a capital or a figure ("…by the
//     Congress; Provided that no Amendment…", "…; 4th, to all those which involve…"), so that no card
//     opens on a small letter;
//   - else, at 649 or 650 characters, left to groupProse, which keeps it unless it must add a
//     quotation mark;
//   - else left out, as groupProse would leave it, and `onDrop` is told. The text after it starts a
//     new card: groupProse would add a short sentence after the gap to the card before it, a splice
//     the author never wrote ("…their proper lines of descent. So it is with fishes.").
// groupProse puts the pieces of a cut sentence back together wherever they fit on a card. A short
// sentence right after one kept whole joins its card (see `items`).

/** groupProse's hardMax: the longest passage it keeps, with any quotation marks it adds. */
const HARD_MAX = 650;
/** The longest sentence groupProse surely keeps (its hardMax less two quotation marks it may add). */
export const CARD = 648;
/** The longest a piece of a sentence cut at its clause ends may be. */
export const LONGEST = 600;
/** The longest a sentence kept whole on one card may be (the corpus allows a few cards up to 900). */
export const WHOLE = 900;
/** Where a clause ends inside a sentence: after ";" or ":" (with any dash after it), or after a dash. */
const CLAUSE = /(?:[;:]—?|—)\s*(?=\S)/g;
export const opensOnCapital = (text) => /^["“‘(]*\p{Lu}/u.test(text);
/** A piece that opens on a capital or a figure ("4th, to all those…") does not open mid-sentence in lower case. */
const opensFree = (text) => /^["“‘(]*[\p{Lu}\p{N}]/u.test(text);

/**
 * A sentence cut at clause ends into pieces of at most LONGEST characters (each but the last at least
 * 150), cutting before a capital where it can (`opens`).
 */
export function cutAtClauses(sentence, opens = opensOnCapital) {
  const pieces = [];
  let rest = sentence;
  while (rest.length > LONGEST) {
    const ends = [...rest.matchAll(CLAUSE)].map((m) => m.index + m[0].length).filter((at) => at >= 150 && at <= LONGEST);
    if (!ends.length) break;
    const capital = ends.filter((at) => opens(rest.slice(at)));
    const at = (capital.length ? capital : ends).at(-1);
    pieces.push(rest.slice(0, at).trim());
    rest = rest.slice(at).trim();
  }
  return [...pieces, rest];
}

/**
 * A sentence cut before each of `openings`, the words a piece opens with; each must follow a clause
 * end, once, and each piece must fit on a card.
 */
export function cutBefore(sentence, openings) {
  const pieces = [];
  let rest = sentence;
  for (const opening of openings) {
    const at = rest.indexOf(opening);
    if (at < 0 || rest.indexOf(opening, at + 1) >= 0 || !/(?:[;:]—?|—)\s*$/.test(rest.slice(0, at))) {
      throw new Error(`no single clause end before "${opening}" in "${sentence.slice(0, 60)}…"`);
    }
    pieces.push(rest.slice(0, at).trim());
    rest = rest.slice(at);
  }
  pieces.push(rest);
  const long = pieces.find((piece) => piece.length > CARD);
  if (long) throw new Error(`a piece of ${long.length} characters is longer than a card: "${long.slice(0, 60)}…"`);
  return pieces;
}

/**
 * A `treat` from a list of [the first words of a sentence longer than a card, "whole" or the words each
 * later piece opens with]. `treat.unused()` lists the entries no sentence matched, so that a changed
 * source fails loudly.
 */
export function listed(entries) {
  const used = new Set();
  const treat = (sentence) => {
    const entry = entries.find(([start]) => sentence.startsWith(start));
    if (!entry) return undefined;
    used.add(entry[0]);
    if (entry[1] !== "whole") return cutBefore(sentence, entry[1]);
    if (sentence.length > WHOLE) throw new Error(`a sentence of ${sentence.length} characters is too long to keep whole: "${entry[0]}…"`);
    return "whole";
  };
  treat.unused = () => entries.filter(([start]) => !used.has(start)).map(([start]) => start);
  return treat;
}

/**
 * A paragraph as the items to group ([{ text } | { whole } | { drop }]): its sentences, with each one
 * longer than a card treated as the header says. The first piece of a cut sentence ends an item with
 * the sentences before it; the next item opens with the next piece. A sentence too short for a card of
 * its own (under `minKeep` characters) right after one kept whole joins it ("…from a common ancestor.
 * So it is with fishes."), where groupProse, which joins a short passage only to the one before it,
 * would leave it out.
 */
function items(paragraph, split, treat, minKeep) {
  const out = [];
  let chunk = "";
  const add = (text) => (chunk = `${chunk}${chunk ? " " : ""}${text}`);
  const close = () => {
    if (chunk) out.push({ text: chunk });
    chunk = "";
  };
  for (const sentence of split(paragraph)) {
    const last = out.at(-1);
    if (!chunk && last?.whole && sentence.length < minKeep && last.whole.length + 1 + sentence.length <= WHOLE) {
      last.whole += ` ${sentence}`;
      continue;
    }
    if (sentence.length <= CARD) {
      add(sentence);
      continue;
    }
    let plan = treat(sentence);
    if (plan === undefined) {
      const pieces = cutAtClauses(sentence, opensFree);
      if (pieces.length > 1 && pieces.slice(1).every(opensFree) && pieces.every((piece) => piece.length <= CARD)) plan = pieces;
    }
    if (plan === undefined && sentence.length <= HARD_MAX) {
      // One or two characters over CARD: groupProse keeps it unless it must add a quotation mark.
      add(sentence);
      continue;
    }
    if (plan === "whole" || plan === undefined) {
      close();
      out.push(plan === "whole" ? { whole: sentence } : { drop: sentence });
      continue;
    }
    for (const piece of plan.slice(0, -1)) {
      add(piece);
      close();
    }
    add(plan.at(-1));
  }
  close();
  return out;
}

/** A sentence kept whole, with any quotation it opens and does not close closed at its end, as groupProse closes one a passage boundary cuts. */
function closeQuotes(text, quoteStyle) {
  if (quoteStyle === "straight") return (text.match(/"/g) ?? []).length % 2 ? `${text}"` : text;
  const opened = (text.match(/“/g) ?? []).length - (text.match(/”/g) ?? []).length;
  return `${text}${"”".repeat(Math.max(0, opened))}`;
}

/**
 * Groups one section's paragraphs into passages, as groupProse(paragraphs, options) does, keeping its
 * sentences longer than a card as the header says. The helpers are a work module's (`groupProse` and
 * `splitSentences`, bound to the language, so that sentences are split here as groupProse splits them).
 * `options` are groupProse's (`onDrop` is told of each sentence left out), plus `treat(sentence)`. Returns the
 * passages' texts, or with `marks` units { text, opens?, closes? } with the quotation marks added at their edges,
 * as groupProse gives them (a sentence kept whole, the marks closeQuotes adds), for a later merge.
 */
export function groupLong(paragraphs, { groupProse, splitSentences }, { treat = () => undefined, marks = false, ...options } = {}) {
  const split = (text) => splitSentences(text, options.sentences);
  const passages = [];
  let run = [];
  const group = () => {
    if (run.length) passages.push(...groupProse(run, { ...options, marks: true }));
    run = [];
  };
  // groupProse's own default (PROSE_DEFAULTS in scripts/lib/chunker.mjs).
  const minKeep = options.minKeep ?? 40;
  for (const item of paragraphs.flatMap((paragraph) => items(paragraph, split, treat, minKeep))) {
    if (item.text) {
      run.push(item.text);
      continue;
    }
    group();
    if (item.whole) {
      const text = closeQuotes(item.whole, options.quoteStyle);
      const closes = text.slice(item.whole.length);
      passages.push({ text, ...(closes ? { closes } : {}) });
    } else options.onDrop?.(item.drop);
  }
  group();
  return marks ? passages : passages.map((passage) => passage.text);
}
