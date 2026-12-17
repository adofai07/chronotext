// The Time Machine: An Invention, H. G. Wells (Heinemann, 1895).
//
// Source: Project Gutenberg #35, the sixteen chapters and the Epilogue of the 1895 text. Scope: from the
// Time Traveller expounding a recondite matter to the two strange white flowers; the contents list is
// skipped. Grouped as the built-in "prose" kind groups, keeping short fragments (see _gutenberg-prose.mjs).
//
// Labels: "Chapter N" and "Epilogue". Each heading is a numeral on a line of its own ("I.") over the
// chapter's title ("Introduction"), which is left out like the other novels' chapter titles.
//
// Grouping: Chapters IV to XV are the Time Traveller's story, given as one speech: every paragraph opens
// with “ and the speech never closes before Chapter XVI. groupProse stretches a passage up to 480
// characters (quoteMax) to reach a closing mark, which inside a twelve-chapter speech never comes, so
// most of those passages would run long (a median of 320 characters for the book, against about 220 in
// the other novels). In the story a passage stretches no further than one outside a quotation (max, 320)
// and, where it is cut inside a paragraph, is closed and reopened with quotation marks, as any speech
// too long for a card is; the book's median is then about 250. The dialogue of the frame keeps the usual
// stretch.
//
// Left out: the narrator's one footnote, in Chapter XI ("[Footnote: It may be, of course, that the floor
// did not slope …—ED.]"), as footnotes are. Corrected: "the ‘area‘ of a London house", whose closing mark
// is set as an opening one.
import { romanToInt } from "../../lib/parsers.mjs";
import { applyErrata, gutenbergProse } from "./_gutenberg-prose.mjs";

/** The Time Traveller's story, Chapters IV ("Time Travelling") to XV ("The Time Traveller's Return"). */
export const STORY = /^Chapter (?:[4-9]|1[0-5])$/;
/** How far a passage of the story may stretch to reach a closing mark: groupProse's `max`. */
const STORY_QUOTE_MAX = 320;

export default {
  id: "the-time-machine",
  title: "The Time Machine",
  language: "en",
  author: "H. G. Wells",
  category: "novels",
  yearLabel: "1895",
  description: "The Time Traveller's own account of the Eloi, the Morlocks and the dying sun, told after dinner in Richmond.",
  books: [
    gutenbergProse({
      id: "the-time-machine",
      title: "The Time Machine",
      gutenberg: 35,
      prose: {
        prepare: (text) => applyErrata("the-time-machine", text, [["the ‘area‘ of", "the ‘area’ of"]]),
        // The contents list names the chapters without the numeral's full stop, and the Epilogue too.
        startAt: /^ I\.$/,
        headings: [
          { re: /^ ([IVX]+)\.$/, label: (m) => `Chapter ${romanToInt(m[1])}` },
          { re: /^ Epilogue$/, label: () => "Epilogue" },
        ],
      },
      group: (label) => (STORY.test(label) ? { quoteMax: STORY_QUOTE_MAX } : {}),
    }),
  ],
};
