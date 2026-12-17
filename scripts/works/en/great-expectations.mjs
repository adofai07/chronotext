// Great Expectations, Charles Dickens (serialised 1860–1861; in three volumes 1861).
//
// Source: Project Gutenberg #1400, the text of the 1867 Charles Dickens Edition, with the revised ending
// ("I saw no shadow of another parting from her."). Scope: the 59 chapters; the contents list and the
// [Illustration] markers are left out. Grouped as the built-in "prose" kind groups, keeping short
// fragments (see _gutenberg-prose.mjs).
//
// Labels: "Chapter N". The chapters are numbered through the three stages of Pip's expectations; the two
// lines in capitals that close a stage ("THIS IS THE END OF THE FIRST STAGE OF PIP’S EXPECTATIONS.") are
// structure, not narrative, and are left out like a heading.
//
// Quotations: this edition sets a quotation inside a speech in double marks too (Joe's mother: “Joe,” she’d
// say, “now, please God, …”), and that is kept. One mark is a slip: in Wemmick's account of the trial of
// Mr. Jaggers's housekeeper (Chapter XLVIII), the speech he quotes from Mr. Jaggers closes at "invented
// them?”" and Wemmick's own goes on, "To sum up, sir,” said Wemmick", but the edition opens a third
// quotation there (“To sum up), which nothing closes. That mark is left out.
//
// Letters reopen “ on every paragraph, and so does the signature of Biddy's letter in Chapter XXVII, on a
// line of its own under "Your ever obliged, and affectionate servant," but with no blank line between:
// read as one paragraph, its “ would open a quotation inside the letter. The two lines become two
// paragraphs, as a letter's sign-off and signature are elsewhere ("“Yours ever,” “JOHN SEWARD.”" in
// Dracula).
//
// Joe's farewell letter (Chapter LVII) is signed "JO." on a line of its own, in capitals and without a
// quotation mark, under a last line that has no stop: "…and will do better without". The junk filter
// would take the signature for a title and drop it; it is kept (keepParagraph) and starts a line, as on
// the page, so the card reads both ways, as the letter does: "…will do better without / JO.". The letter's
// quotation closes before it, where it would close before a signature in quotation marks ("…from”
// “Your ever obliged,"), and the postscript stays with the letter: "without” / JO. “P.S. Ever the best of
// friends.”".
//
// The comic song Biddy bought for a half-penny (Chapter XV) keeps its six lines, and the paragraph after
// it ("—still, in my desire to be wiser") starts a line, as on the page (LINE in _gutenberg-prose.mjs).
import { romanToInt } from "../../lib/parsers.mjs";
import { applyErrata, gutenbergProse, LINE } from "./_gutenberg-prose.mjs";

const SONG = ["When I went to Lunnon town sirs,", "Too rul loo rul", "Too rul loo rul", "Wasn’t I done very brown sirs?", "Too rul loo rul", "Too rul loo rul"];

/** Joe's signature, on a line of its own. */
const JO = `${LINE}JO.`;

/** [the edition's text, the text used]: the stray mark, Biddy's and Joe's signatures and the song's lines. */
const CHANGES = [
  ["them?” “To sum up, sir,” said Wemmick", "them?” To sum up, sir,” said Wemmick"],
  ["affectionate servant,\n“BIDDY.”", "affectionate servant,\n\n“BIDDY.”"],
  ["will do better without\n\n\nJO.\n", `will do better without”\n\n\n${JO}\n`],
  [`lines,\n\n${SONG.map((line) => `     ${line}`).join("\n")}\n\n\n—still,`, `lines,\n\n${SONG.map((line) => `${LINE}${line}`).join("")}\n\n${LINE}—still,`],
];

export default {
  id: "great-expectations",
  title: "Great Expectations",
  language: "en",
  author: "Charles Dickens",
  category: "novels",
  yearLabel: "1861",
  description: "Pip's three stages, from the convict in the churchyard to the evening mists over the ruins of Satis House.",
  books: [
    gutenbergProse({
      id: "great-expectations",
      title: "Great Expectations",
      gutenberg: 1400,
      prose: {
        prepare: (text) => applyErrata("great-expectations", text, CHANGES),
        // Body headings are set flush left; the contents list is indented one space.
        headings: [{ re: /^Chapter ([IVXL]+)\.$/, label: (m) => `Chapter ${romanToInt(m[1])}` }],
        keepParagraph: { test: (text) => text === JO },
      },
    }),
  ],
};
