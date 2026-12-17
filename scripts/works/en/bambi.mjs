// Bambi: A Life in the Woods (Felix Salten, 1923), in Whittaker Chambers's translation (Simon and
// Schuster, 1928), from Project Gutenberg #72577. Published in the US in 1928, the translation has been
// in the public domain there since 2024.
//
// Scope: all twenty-five chapters, from the thicket where Bambi is born to the old stag's last walk and
// Bambi vanishing into the forest. Left out: the title page, John Galsworthy's foreword, the list of
// illustrations and the captions set through the text, "THE END" and the publisher's note that follows.
// The book numbers its first chapter "1" and the rest in Roman numerals; the cards cite them all as
// "Chapter 1" to "Chapter 25".
//
// Passages: wholeUnits (scripts/works/en/_whole-prose.mjs), as for the other English novels; this text
// has no sentence longer than a card.

import { romanToInt } from "../../lib/parsers.mjs";
import { wholeUnits } from "./_whole-prose.mjs";

export default {
  id: "bambi",
  title: "Bambi",
  language: "en",
  author: "Felix Salten · tr. Whittaker Chambers",
  category: "fairy-tales-kids",
  yearLabel: "1923",
  description: "A roe deer's life in the forest, from the thicket where he is born to the old stag's last lesson.",
  books: [
    {
      title: "Bambi",
      gutenberg: 72577,
      units: (raw, helpers) =>
        wholeUnits(
          helpers.parseProse(raw, {
            id: "bambi",
            headings: [{ re: /^\s+CHAPTER (\d+|[IVXL]+)\s*$/, label: (m) => `Chapter ${/^\d+$/.test(m[1]) ? Number(m[1]) : romanToInt(m[1])}` }],
            endAt: /^\s+THE END\s*$/,
          }),
          helpers,
          { quoteStyle: "curly" },
        ),
    },
  ],
};
