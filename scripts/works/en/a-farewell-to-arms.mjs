// A Farewell to Arms, Ernest Hemingway (Charles Scribner's Sons, 1929); public domain in the US since 2025.
//
// Source: Project Gutenberg #75201, transcribed by Distributed Proofreaders Canada from the 1929 Scribner
// first edition, and nothing later: the words that edition left blank stay blank ("They’ll shell the ——
// out of us."), as printed. Scope: the five books, from the house in the village that looked across the
// river to the walk back to the hotel in the rain; the title pages, the dedication, "THE END" and the
// transcriber's notes are left out. Grouped as the built-in "prose" kind groups, keeping short fragments
// (see _gutenberg-prose.mjs).
//
// Labels: "Book I · Chapter I", the chapter's numeral as the source prints it. Chapters are numbered
// through the five books, as in The Sun Also Rises. The transcription heads the first book "BOOK 1" and
// the others "BOOK II" to "BOOK V"; all five are cited in Roman numerals.
//
// The two lines of Marvell that Frederic quotes in Chapter XXIII keep their line break, and "I said."
// after them starts a line, as on the page (LINE in _gutenberg-prose.mjs).
import { applyErrata, gutenbergProse, LINE } from "./_gutenberg-prose.mjs";

/** [the edition's text, the text used]. */
const MARVELL = [
  "               “‘But at my back I always hear\n               Time’s wingèd chariot hurrying near,’”\n\nI said.",
  `${LINE}“‘But at my back I always hear${LINE}Time’s wingèd chariot hurrying near,’”\n\n${LINE}I said.`,
];

export default {
  id: "a-farewell-to-arms",
  title: "A Farewell to Arms",
  language: "en",
  author: "Ernest Hemingway",
  category: "novels",
  yearLabel: "1929",
  description: "The Italian front, the retreat from Caporetto and the escape to Switzerland, in five books.",
  books: [
    gutenbergProse({
      id: "a-farewell-to-arms",
      title: "A Farewell to Arms",
      gutenberg: 75201,
      prose: {
        prepare: (text) => applyErrata("a-farewell-to-arms", text, [MARVELL]),
        startAt: /^\s*BOOK 1\s*$/,
        endAt: /^\s*THE END\s*$/,
        headings: [
          { re: /^\s*BOOK (1|I{2,3}|IV|V)\s*$/, label: (m, s) => ((s.book = m[1] === "1" ? "I" : m[1]), null) },
          { re: /^\s*CHAPTER ([IVXL]+)\s*$/, label: (m, s) => `Book ${s.book} · Chapter ${m[1]}` },
        ],
      },
    }),
  ],
};
