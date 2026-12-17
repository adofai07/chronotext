// Anne of Green Gables (L. M. Montgomery, 1908), from Project Gutenberg #45.
//
// Scope: all thirty-eight chapters, from Mrs. Rachel Lynde's window to "God's in his heaven". Left out:
// the title and the contents. Chapter titles ("Mrs. Rachel Lynde Is Surprised") share the heading line
// and stay off the cards, which cite the chapter by number.
//
// Verse keeps its lines (markVerse): a block of short lines, at least one of them set in, as the book
// sets its quoted verse, Julia Bell's "effusion" ("“TO ANNE") and the sign-offs of the girls' notes
// ("Your true friend, / Diana Barry."). The notes themselves are set in too, but with full lines, and
// read as prose.
//
// Fixed: the closing mark the transcription lost in Diana's note ("“Dear Anne,” ran the former, “Mother
// says…", as the first edition prints it).
//
// Passages: wholeUnits (scripts/works/en/_whole-prose.mjs). The book opens on an 831-character
// sentence, and two more (the porch-wall gossip, the Debating Club's concert) are longer than a card;
// groupProse would leave all three out. The first two keep cards of their own; the concert, at 923
// characters, is cut at its clauses.

import { romanToInt } from "../../lib/parsers.mjs";
import { markVerse, VERSE, wholeUnits } from "./_whole-prose.mjs";

/** A block of verse: short lines, at least one set in (so a single line too, when it is set in). */
const isVerse = (lines) => lines.every((line) => line.trim().length <= 60) && lines.some((line) => /^\s{2,}\S/.test(line));
// The contents set "CHAPTER I" in from the margin; the body's headings start the line.
const HEADING = /^CHAPTER ([IVXL]+)\. /;

export default {
  id: "anne-of-green-gables",
  title: "Anne of Green Gables",
  language: "en",
  author: "L. M. Montgomery",
  category: "novels",
  yearLabel: "1908",
  description: "The orphan sent to Green Gables by mistake, from the White Way of Delight to the bend in the road.",
  books: [
    {
      title: "Anne of Green Gables",
      gutenberg: 45,
      units: (raw, helpers) =>
        wholeUnits(
          helpers.parseProse(raw, {
            id: "anne-of-green-gables",
            prepare: (text) => markVerse(text.replace("“Dear Anne, ran the former,", "“Dear Anne,” ran the former,"), isVerse, (line) => HEADING.test(line)),
            headings: [{ re: HEADING, label: (m) => `Chapter ${romanToInt(m[1])}` }],
            keepParagraph: VERSE,
          }),
          helpers,
          { quoteStyle: "curly" },
        ),
    },
  ],
};
