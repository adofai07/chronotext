// The Secret Garden (Frances Hodgson Burnett, 1911), from Project Gutenberg #113.
//
// Scope: all twenty-seven chapters, from Mary Lennox in India to the Master of Misselthwaite walking
// home across the lawn with Colin. Left out: the title page and the contents. Each heading is followed
// by the chapter's title ("THERE IS NO ONE LEFT", "“I AM COLIN”"), which stays off the cards, as does
// "THE END".
//
// Verse keeps its lines (markVerse): "Mistress Mary, quite contrary", the doxology Dickon sings and the
// sign-offs of the two letters ("“Your loving sister, / “Martha Phœbe Sowerby.”"), set as short lines
// with some set in.
//
// Passages: wholeUnits (scripts/works/en/_whole-prose.mjs), which keeps the chapter's last line "And
// Colin was asleep." that groupProse would drop. Susan Sowerby's letter opens its quotation at "“Dear
// Sir:" and closes it after her name, though its next paragraph does not reopen it; the card that starts
// at her sign-off reopens it in front of the name ("“Susan Sowerby.”"). SOWERBY sets that card as the
// chunker sets any quotation it cuts: the mark in front of the card, none in front of the name.

import { romanToInt } from "../../lib/parsers.mjs";
import { markVerse, VERSE, wholeUnits } from "./_whole-prose.mjs";

/** A block of verse: short lines, at least one set in (so a single line too, when it is set in). */
const isVerse = (lines) => lines.every((line) => line.trim().length <= 72) && lines.some((line) => /^\s{2,}\S/.test(line));
// Chapter V's heading has no full stop.
const HEADING = /^CHAPTER ([IVXL]+)\.?$/;
const SOWERBY = { from: "Your obedient servant,\n\n“Susan Sowerby.”", to: "“Your obedient servant,\n\nSusan Sowerby.”" };

export default {
  id: "the-secret-garden",
  title: "The Secret Garden",
  language: "en",
  author: "Frances Hodgson Burnett",
  category: "fairy-tales-kids",
  yearLabel: "1911",
  description: "Mary Lennox, the locked garden at Misselthwaite Manor, Dickon and his creatures, and Colin on his feet.",
  books: [
    {
      title: "The Secret Garden",
      gutenberg: 113,
      units: (raw, helpers) => {
        const units = wholeUnits(
          helpers.parseProse(raw, {
            id: "the-secret-garden",
            prepare: (text) => markVerse(text, isVerse, (line) => HEADING.test(line)),
            headings: [{ re: HEADING, label: (m) => `Chapter ${romanToInt(m[1])}` }],
            // A chapter's title follows its heading; some are quoted ("“I AM COLIN”"), which the junk filter keeps.
            subtitles: true,
            endAt: /^THE END\s*$/,
            keepParagraph: VERSE,
          }),
          helpers,
          { quoteStyle: "curly" },
        );
        const at = units.findIndex((unit) => unit.text.startsWith(SOWERBY.from));
        if (at < 0) throw new Error("the-secret-garden: Susan Sowerby's sign-off is not where it was");
        units[at].text = `${SOWERBY.to}${units[at].text.slice(SOWERBY.from.length)}`;
        return units;
      },
    },
  ],
};
