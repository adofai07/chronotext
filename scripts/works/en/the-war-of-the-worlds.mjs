// The War of the Worlds, H. G. Wells (Heinemann, 1898).
//
// Source: Project Gutenberg #36. Scope: Book One, The Coming of the Martians (17 chapters), and Book Two,
// The Earth under the Martians (10 chapters, the last of them "The Epilogue"); the Kepler epigraph and the
// contents list before Book One are left out. Grouped as the built-in "prose" kind groups, keeping short
// fragments (see _gutenberg-prose.mjs).
//
// Labels: "Book One · Chapter I", the chapter's numeral as the source prints it. Each heading is a line of
// its own ("BOOK ONE", "I.") over a title in capitals ("THE EVE OF THE WAR."), which is left out like
// the other novels' chapter titles.
//
// Ellipses: the edition spaces its points (". . . ."), which the cards set close ("...."). Before a closing
// mark the last point would stay apart ("... .”"), as in the artilleryman's speech (Book Two, Chapter VII:
// "treading on each other. ." / ". .”"); those four points are set close in the text.
import { titleCase } from "../../lib/parsers.mjs";
import { applyErrata, gutenbergProse } from "./_gutenberg-prose.mjs";

export default {
  id: "the-war-of-the-worlds",
  title: "The War of the Worlds",
  language: "en",
  author: "H. G. Wells",
  category: "novels",
  yearLabel: "1898",
  description: "From the falling star on Horsell Common to the silenced Martians on Primrose Hill, in two books.",
  books: [
    gutenbergProse({
      id: "the-war-of-the-worlds",
      title: "The War of the Worlds",
      gutenberg: 36,
      prose: {
        prepare: (text) => applyErrata("the-war-of-the-worlds", text, [["treading on each other. .\n. .”", "treading on each other....”"]]),
        startAt: /^BOOK ONE$/,
        headings: [
          { re: /^BOOK (ONE|TWO)$/, label: (m, s) => ((s.book = titleCase(m[1])), null) },
          { re: /^([IVX]+)\.$/, label: (m, s) => `Book ${s.book} · Chapter ${m[1]}` },
        ],
      },
    }),
  ],
};
