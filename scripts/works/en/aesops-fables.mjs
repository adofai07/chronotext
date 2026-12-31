// Aesop's Fables in George Fyler Townsend's translation, "Three Hundred Æsop's Fables, Literally
// Translated from the Greek" (Routledge, 1867): Project Gutenberg #21.
//
// Scope: the 313 fables, from The Lion and the Mouse to The Brazier and His Dog. Left out: Townsend's
// Preface and his Life of Aesop, the footnotes to them, and the alphabetical index after the fables.
//
// Each fable is a section of its own, labelled with its title, and passages never run from one fable
// into the next. The headings are set in Title Case here ("The Lion And The Mouse" → "The Lion and
// the Mouse"), as the book's index sets them. Five titles head two different fables each (The Two Frogs,
// The Kid and the Wolf, The Fox and the Monkey, The Fox and the Lion, The Wolf and the Lion); the
// second of each pair is labelled "(II)", so no two fables share a section. A moral that closes a
// fable as a short paragraph of its own joins the passage before it (see groupFable).
//
// The fables are checked against the contents list at the front of the book, which names them in the
// same order: a heading the parser misses, or a paragraph it takes for a heading, fails the build.
//
// Two slips of the transcription are fixed. The Wolf and the Lamb lost the article of its opening
// small capitals ("WOLF, meeting with a Lamb" for "A WOLF, …"; the enlarged edition of the translation,
// Three Hundred and Fifty Æsop's Fables (1885), reads "A Wolf meeting with a Lamb"), and The Kites and
// the Swans opens "TEE KITES" for "THE KITES". The small capitals that open every fable ("A LION was
// awakened…") are kept, as in A Christmas Carol.

import { cleanInline, stripGutenbergBoilerplate } from "../../lib/gutenberg.mjs";
import { titleCase } from "../../lib/parsers.mjs";

/** Where the fables start and end: the "AESOP’S FABLES" heading after the Life, and the footnotes. */
const FABLES_START = /^AESOP’S FABLES$/m;
const FABLES_END = /^FOOTNOTES$/m;
/** The contents list: one indented title per line, from the first fable to the Preface's footnotes. */
const CONTENTS = /^ AESOP’S FABLES\n([\s\S]*?)\n FOOTNOTES$/m;

/** [wrong, right] in the fables' text (see the header). */
const ERRATA = [
  ["WOLF, meeting with a Lamb astray from the fold", "A WOLF, meeting with a Lamb astray from the fold"],
  ["TEE KITES of olden times", "THE KITES of olden times"],
];

/** "(II)" for the second fable of a title (see the header). */
const SECOND = " (II)";

/**
 * The fables in order: [{ title, paragraphs }]. In the transcription a fable's title follows three or
 * more blank lines and its paragraphs one, so the text between the start and the footnotes splits on
 * the wider gaps.
 */
export function parseFables(raw) {
  const text = stripGutenbergBoilerplate(raw);
  const contents = CONTENTS.exec(text)?.[1].split("\n").map((line) => line.trim()).filter(Boolean);
  const start = text.search(FABLES_START);
  const end = text.search(FABLES_END);
  if (!contents || start < 0 || end < start) throw new Error("aesops-fables: the contents, the fables or the footnotes were not found");
  let body = text.slice(start, end).replace(FABLES_START, "");
  for (const [wrong, right] of ERRATA) {
    if (body.split(wrong).length !== 2) throw new Error(`aesops-fables: erratum "${wrong}" not found once`);
    body = body.replace(wrong, right);
  }
  const fables = body
    .split(/\n[ \t]*\n(?:[ \t]*\n){2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const [heading, ...paragraphs] = block.split(/\n[ \t]*\n/);
      if (heading.includes("\n")) throw new Error(`aesops-fables: a heading runs over two lines: "${heading}"`);
      return { heading, paragraphs: paragraphs.map((paragraph) => cleanInline(paragraph)).filter(Boolean) };
    });
  // The contents list names every fable, in order, as its heading does.
  const headings = fables.map((fable) => fable.heading);
  if (headings.length !== contents.length || headings.some((heading, i) => heading !== contents[i])) {
    const i = headings.findIndex((heading, k) => heading !== contents[k]);
    throw new Error(`aesops-fables: fable ${i + 1} is "${headings[i]}", but the contents list "${contents[i]}"`);
  }
  const seen = new Set();
  return fables.map(({ heading, paragraphs }) => {
    if (!paragraphs.length) throw new Error(`aesops-fables: "${heading}" has no text`);
    const title = titleCase(heading);
    const label = seen.has(title) ? `${title}${SECOND}` : title;
    if (seen.has(label)) throw new Error(`aesops-fables: a third fable is titled "${title}"`);
    seen.add(label);
    return { title: label, paragraphs };
  });
}

/** A moral shorter than this stands alone only when the passage before it has no room (groupProse's `min`). */
const SHORT_MORAL = 120;
/** How long a passage may grow when a short moral joins it: groupProse's `max` plus its 80 for fragments. */
const WITH_MORAL = 400;
/** The longest a passage may grow when a moral joins it (the corpus's hard maximum). */
const HARD_MAX = 650;

/**
 * A fable's passages. Many fables close on a one-line moral set as a paragraph of its own ("Fair
 * weather friends are not worth much."), which groupProse would deal as a card by itself: a moral
 * shorter than a card's minimum joins the passage before it while that stays within WITH_MORAL. One
 * too short for a card of its own ("Look before you leap.") that groupProse leaves out after a long
 * closing speech joins that passage up to HARD_MAX.
 */
function groupFable(fable, groupProse) {
  const dropped = [];
  // Units with the quotation marks groupProse added at their edges (`marks`); two joined keep the first one's
  // opening marks and the second one's closing marks.
  const passages = groupProse(fable.paragraphs, { onDrop: (text) => dropped.push(text), marks: true });
  const join = (a, b) => ({ text: `${a.text} ${b.text}`, ...(a.opens ? { opens: a.opens } : {}), ...(b.closes ? { closes: b.closes } : {}) });
  for (const text of dropped) {
    const joined = join(passages.at(-1), { text });
    if (text !== fable.paragraphs.at(-1) || joined.text.length > HARD_MAX) throw new Error(`aesops-fables: "${text}" left out of ${fable.title}`);
    passages[passages.length - 1] = joined;
  }
  const moral = passages.at(-1);
  if (passages.length > 1 && moral.text === fable.paragraphs.at(-1) && moral.text.length < SHORT_MORAL && passages.at(-2).text.length + 1 + moral.text.length <= WITH_MORAL) {
    passages.splice(-2, 2, join(passages.at(-2), moral));
  }
  return passages;
}

export default {
  id: "aesops-fables",
  title: "Aesop's Fables",
  language: "en",
  author: "Aesop · tr. George Fyler Townsend",
  category: "fairy-tales-kids",
  yearLabel: "c. 6th c. BC / 1867",
  description: "All 313 fables of Townsend's translation, from The Lion and the Mouse to The Brazier and His Dog, morals and all.",
  books: [
    {
      title: "Aesop's Fables",
      load: ({ fetchText }) => fetchText(21),
      // A fable's passages stay within the fable.
      units: (raw, { groupProse }) => parseFables(raw).flatMap((fable) => groupFable(fable, groupProse).map((unit) => ({ section: fable.title, ...unit }))),
    },
  ],
};
