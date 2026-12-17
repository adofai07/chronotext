// The Adventures of Tom Sawyer (Mark Twain, 1876), from Project Gutenberg #74, the complete text.
//
// Scope: Chapters I–XXXV and the Conclusion. Left out: the contents, the list of illustrations, the
// Preface ("Most of the adventures recorded in this book really occurred…") and Twain's three
// footnotes ("[*] Southwestern for “afternoon”", Bull Harbison's name, the note on the borrowed
// compositions), whose markers go with them. His bracketed asides inside the narrative ("[Groan.]",
// "[Applausive titter.]") are his text and stay, and so does the one that stands alone between two
// lines of the boys' quarrel ("[Both brothers were imaginary.]"), which the junk filter would drop, as
// it would the title of the "Missouri Maiden's" poem.
//
// Verse keeps its lines (markVerse): a block of short lines, at least one of them set in, as the
// minister's hymn, the warts charm, the boys' oath, the schoolgirls' poems and the title "A VISION" are
// set. The hymn prints the end of each line a step lower ("flow’ry beds / of ease", "blood / -y seas");
// those ends are joined back to their lines.
//
// Passages: wholeUnits (scripts/works/en/_whole-prose.mjs), so the opening ("“Tom!” No answer. “TOM!”
// No answer.") and the seven sentences longer than a card (the superintendent, the church crowd, the
// prayer…) are kept: two on cards of their own, five cut at their clauses.

import { romanToInt } from "../../lib/parsers.mjs";
import { markVerse, VERSE, wholeUnits } from "./_whole-prose.mjs";

/** A block of verse: short lines, at least one set in (so a single line too, when it is set in). */
const isVerse = (lines) => lines.every((line) => line.trim().length <= 72) && lines.some((line) => /^\s{2,}\S/.test(line));
const HEADING = /^(?:CHAPTER ([IVXL]+)|CONCLUSION)$/;

export default {
  id: "tom-sawyer",
  title: "The Adventures of Tom Sawyer",
  language: "en",
  author: "Mark Twain",
  category: "novels",
  yearLabel: "1876",
  description: "Whitewashing the fence, the murder in the graveyard, Jackson's Island and the treasure in McDougal's cave.",
  books: [
    {
      title: "The Adventures of Tom Sawyer",
      gutenberg: 74,
      units: (raw, helpers) =>
        wholeUnits(
          helpers.parseProse(raw, {
            id: "tom-sawyer",
            prepare: (text) =>
              markVerse(text.replace(/_beds_\n\s+of ease,/, "_beds_ of ease,").replace(/_blood_\n\s+-y seas\?/, "_blood_-y seas?"), isVerse, (line) => HEADING.test(line)),
            // Chapter I opens on short lines ("“Tom!”" / "No answer."), which the contents check would skip.
            startAt: /^CHAPTER I$/,
            // The contents list every chapter with its summary on the same line; the body's headings stand alone.
            headings: [{ re: HEADING, label: (m) => (m[1] ? `Chapter ${romanToInt(m[1])}` : "Conclusion") }],
            dropParagraph: /^\[\*/,
            keepParagraph: new RegExp(`${VERSE.source}|^(?:\\[Both brothers were imaginary\\.\\]|“A MISSOURI MAIDEN’S FAREWELL TO ALABAMA)$`),
          }),
          helpers,
          { quoteStyle: "curly" },
        ),
    },
  ],
};
