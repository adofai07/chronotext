// Winnie-the-Pooh (A. A. Milne, 1926) and The House at Pooh Corner (1928): the two books of Pooh
// stories, text only (E. H. Shepard's decorations are not in these files). Winnie-the-Pooh is read from
// Project Gutenberg #67098 (McClelland & Stewart, Toronto, fifth printing, 1931), The House at Pooh
// Corner from #73011 (E. P. Dutton, New York, a 1951 printing of the 1928 text). Both were published in
// the US before 1929 and are in the public domain there.
//
// Scope: each book from Milne's own opening (Winnie-the-Pooh's Introduction, The House at Pooh Corner's
// "Contradiction", both in the voice of the stories, Pooh and Piglet included) through its ten chapters.
// Left out: the publishers' pages, the dedications, the contents, the chapter titles ("IN WHICH POOH
// GOES VISITING…", which the cards cite by number), the "* * *" breaks, the list of Milne's books at the
// end of the second and the printer's line and transcriber's note at the end of the first.
//
// Verse keeps its lines (markVerse): Pooh's hums, songs and poems, and the notices and messages of the
// Forest ("PLES RING IF AN RNSER IS REQIRD.", "GON OUT / BACKSON / BISY / BACKSON."), all set in from the
// margin while the stories are set flush left. A block set in with lines too long for verse (the items of
// Rabbit's "PLAN TO CAPTURE BABY ROO") starts a line but reads as prose; an item's number and label stay
// with its first sentence ("1. General Remarks. Kanga runs faster than any of Us, even Me."), and a
// cross-reference with the sentence before it ("…even Me. (See 1.)"), so that no card ends on them or
// starts with it (GLUE after each). Piglet's thought in Kanga's
// pocket is printed bouncing over three lines ("If this is flying I shall never really take to it."); it
// is read in that order.
//
// Passages: wholeUnits (scripts/works/en/_whole-prose.mjs), which keeps the four sentences longer than
// a card that groupProse would drop (Rabbit's busy morning on a card of its own; Pooh under the larches,
// the Flood and the Party cut at their clauses) and the one-line paragraphs ("Pooh closed his eyes.").

import { romanToInt } from "../../lib/parsers.mjs";
import { GLUE, markVerse, VERSE, wholeUnits } from "./_whole-prose.mjs";

/** Centred headings and chapter titles, which markVerse leaves alone. */
const HEADING = /^\s+(?:CHAPTER [IVX]+|INTRODUCTION|_Contradiction_|IN WHICH\b.*)\s*$/;
/** Everything set in is verse, a notice or a list; a list item has lines as long as the prose's. */
const isVerse = (lines) => lines.every((line) => /^\s{2,}\S/.test(line)) && (lines.some((line) => line.trim().length > 64) ? "block" : true);
/**
 * Paragraphs the junk filter would take for headings: verse, Piglet falling flat on his face
 * ("BANG!!!???***!!!", whose asterisks the cleaning takes for a footnote mark) and the answers to Pooh's
 * umbrella ("?", "? ?", "!!!!!!").
 */
const KEEP = new RegExp(`${VERSE.source}|^BANG[!?]+$|^"[?! ]+"$`);

/**
 * One book's units. `opening` is its first heading, `contents` the heading of its contents, which are
 * cut with everything after them up to Chapter I, and `end` the first line after its last chapter, whose
 * last occurrence ends the text (Winnie-the-Pooh's title pages are "Printed in Canada" too), cut before
 * markVerse would take it for a notice.
 */
const pooh = ({ opening, contents, end }) => (raw, helpers) =>
  wholeUnits(
    helpers.parseProse(raw, {
      id: "winnie-the-pooh",
      prepare: (text) =>
        markVerse(
          text
            .slice(0, [...text.matchAll(new RegExp(end.source, "gm"))].at(-1).index)
            .replace(new RegExp(`^${contents.source}[\\s\\S]*?(?=^\\s+CHAPTER I\\s*$)`, "m"), "")
            .replace(/^ +this +take\n +"If +is +shall +really +to\n +flying I +never +it\."$/m, `    "If this is flying I shall never really take to it."`)
            .replace(/^( +\d+\.)(?: (_[^_\n]+\._))? (?=\S)/gm, (_, number, label) => `${number}${GLUE} ${label ? `${label}${GLUE} ` : ""}`)
            .replace(/\.\n( +\(_See_ \d+\.\))/g, `.${GLUE}\n$1`),
          isVerse,
          (line) => HEADING.test(line),
        ),
      startAt: opening,
      headings: [
        { re: /^\s+INTRODUCTION\s*$/, label: () => "Introduction" },
        { re: /^\s+_Contradiction_\s*$/, label: () => "Contradiction" },
        { re: /^\s+CHAPTER ([IVX]+)\s*$/, label: (m) => `Chapter ${romanToInt(m[1])}` },
      ],
      dropParagraph: /^IN WHICH\b/,
      keepParagraph: KEEP,
    }),
    helpers,
    { quoteStyle: "straight" },
  ).map((unit) => ({ ...unit, text: unit.text.replace(LINE_BY_LINE, "$1") }));

/**
 * The speech in the first verse of "Lines Written by a Bear of Very Little Brain" reopens its quotation
 * on each line, as speech running over paragraphs does ("Now is it true, or is it not, / "That what is
 * which and which is what?"); groupProse counts the quotation still open and closes it again at the end
 * of the card, which is put back as printed.
 */
const LINE_BY_LINE = /(which and which is what\?")"$/;

export default {
  id: "winnie-the-pooh",
  title: "Winnie-the-Pooh (Complete Duology)",
  language: "en",
  author: "A. A. Milne",
  category: "fairy-tales-kids",
  yearLabel: "1926 / 1928",
  description: "Winnie-the-Pooh and The House at Pooh Corner, complete — from Edward Bear bumping downstairs to the enchanted place at the top of the Forest.",
  books: [
    {
      title: "Winnie-the-Pooh",
      gutenberg: 67098,
      units: pooh({ opening: /^\s+INTRODUCTION\s*$/, contents: /\s+CONTENTS\s*$/, end: /^\s+Printed in Canada\s*$/m }),
    },
    {
      title: "The House at Pooh Corner",
      gutenberg: 73011,
      units: pooh({ opening: /^\s+_Contradiction_\s*$/, contents: /\s+_Contents_\s*$/, end: /^\s+BOOKS FOR BOYS AND GIRLS\s*$/m }),
    },
  ],
};
