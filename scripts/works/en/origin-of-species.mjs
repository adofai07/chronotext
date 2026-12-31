// On the Origin of Species, Charles Darwin: the first edition (John Murray, London, 24 November 1859).
//
// Source: Project Gutenberg #1228, which is the 1859 text (Gutenberg keeps the 1860 second edition as
// #22764 and the 1872 sixth as #2009). Read with the prose parser of the built-in "prose" kind
// (parseProse), through this module's own `units`.
//
// Scope: the Introduction and all fourteen chapters, from "When on board H.M.S. ‘Beagle,’ as naturalist"
// to "endless forms most beautiful and most wonderful have been, and are being, evolved." Left out: the
// title page, the two epigraphs (Whewell, Bacon) and the dateline under them, both tables of contents,
// the Index, and the analytical summary that opens each chapter ("Causes of Variability. Effects of
// Habit. Correlation of Growth. …"), a list of the chapter's topics in the manner of a contents page.
//
// Cleaning: _italics_ go, keeping their words, so Darwin's run-in side heads read as he set them
// ("On the Breeds of the Domestic Pigeon.—Believing that…"). The letters that name the branches of
// his diagram carry superscript numbers in the book (a¹, m¹⁰, z¹⁴, F¹⁴), which Gutenberg types as "_a_1"
// and "F14"; they are set as superscripts again. The diagram itself is not in the text. The one table
// (Ramsay's thicknesses of the British strata, Chapter IX) is set as running text inside its sentence,
// its "Feet" column heading repeated after each figure: "…this is the result:— Palæozoic strata (not
// including igneous beds), 57,154 feet; Secondary strata, 13,190 feet; Tertiary strata, 2,240 feet;—
// making altogether 72,584 feet; …".
//
// Abbreviations: the sentence splitter would take "Is." (Isidore Geoffroy St. Hilaire), "Alph."
// (Alphonse De Candolle), "Aug." (Augustus A. Gould, Auguste St. Hilaire) and "lat." (latitude) for
// the end of a sentence, and end a card on "…as remarked by Is." with the next opening "Geoffroy St.
// Hilaire, …"; they are glued to the word after them (ABBREVIATION).
//
// Grouping: Darwin writes 35 sentences longer than a card (650 characters), most of them the long
// summings-up that close a chapter or an argument, which groupProse would leave out. They are grouped
// with _long-sentences.mjs instead, which keeps eighteen of them within the corpus's allowances for a
// work this size (six cards over 650 characters, twelve opening in lower case):
//   - one is cut where a clause opens on a capital (Chapter X: "…long before the first bed of the
//     Silurian system was deposited:" / "I can answer this latter question only hypothetically, …");
//   - six are kept whole on a longer card, among them the summaries of Chapters IV ("Summary of the
//     Chapter.—If during the long course of ages…") and XII ("Summary of last and present Chapters.—In
//     these chapters I have endeavoured to show…"), and the paradox of analogical and true affinities in
//     Chapter XIII, whose loss would join "So it is with fishes." to the sentence before it (LONG);
//   - eleven are cut at a clause end, a piece opening in lower case, among them the summaries of
//     Chapters X (cut twice: "…even during a single formation;" / "that, owing to subsidence being
//     necessary…", and before "that the duration of each formation…") and XIII ("…or, as in
//     rudimentary organs, of no importance;" / "the wide opposition in value…") (LONG).
// The other seventeen, about 1.4% of the book, are left out, as groupProse leaves them out of every
// prose work, and the text after each starts a new card. Cutting them too would take seventeen more
// cards opening in lower case, more than the corpus allows a work of this size.
//
// Labels: "Introduction", then "Chapter IV · Natural Selection" — the chapter's Roman numeral, as the
// book numbers them, and its title in title case ("Chapter XII · Geographical Distribution—continued").

import { keepMarks } from "../../lib/chunker.mjs";
import { titleCase } from "../../lib/parsers.mjs";
import { groupLong, listed } from "./_long-sentences.mjs";

/** The table in Chapter IX, as Gutenberg sets it (between "this is the result:—" and "—making altogether"). */
const STRATA_TABLE = /result:—\n\n +Feet\n +Palæozoic strata \(not including igneous beds\)\.+57,154\. Secondary\n +strata\.+13,190\. Tertiary\n +strata\.+2,240\.\n\n—making/;
const STRATA_TEXT =
  "result:— Palæozoic strata (not including igneous beds), 57,154 feet; Secondary strata, 13,190 feet; Tertiary strata, 2,240 feet;—making";

const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** The diagram's branches: "_a_10" (italic letter, then its number), and the genus "F14", typed plain. */
const BRANCH = /_([a-z])_(\d+)|\b(F)(14)\b/g;

/**
 * Puts each chapter's title on its heading line ("CHAPTER XIII.\nMUTUAL AFFINITIES …:\nRUDIMENTARY
 * ORGANS." → one line), so the heading can label the chapter and the summary is the first paragraph
 * after it; restores the diagram's superscripts and sets the strata table as text.
 */
function prepare(text) {
  if (!STRATA_TABLE.test(text)) throw new Error("origin-of-species: the strata table in Chapter IX has changed");
  if (text.match(/\bF14\b/g)?.length !== 4) throw new Error("origin-of-species: expected the genus F14 four times");
  return text
    .replace(/^(CHAPTER [IVXL]+\.)\n((?:[^\n]+\n)*?[^\n]+)\n\n/gm, (_, heading, title) => `${heading} ${title.replace(/\n/g, " ")}\n\n`)
    .replace(BRANCH, (_, small, smallDigits, capital, capitalDigits) => (small ?? capital) + [...(smallDigits ?? capitalDigits)].map((d) => SUPERSCRIPT[d]).join(""))
    .replace(STRATA_TABLE, STRATA_TEXT);
}

export const PROSE = {
  prepare,
  startAt: /^When on board H\.M\.S\. ‘Beagle,’ as naturalist/,
  initialLabel: "Introduction",
  endAt: /^INDEX\.$/,
  // Each chapter opens with a one-paragraph summary of its topics.
  subtitles: "always",
  headings: [
    {
      re: /^CHAPTER ([IVXL]+)\. (.+?)\.?$/,
      label: (m) => `Chapter ${m[1]} · ${titleCase(m[2].replace(/_/g, ""))}`,
    },
  ],
};

/**
 * Glues an abbreviation to the word after it, so the sentence splitter keeps them together: a word
 * joiner between its full stop and the space after it, which the splitter does not take for the end of
 * a sentence ("Is. Geoffroy St. Hilaire", "Alph. De Candolle", "Dr. Aug. A. Gould", "lat. 46 deg").
 */
const GLUE = "\u2060";
const ABBREVIATION = /\b(Is|Alph|Aug|lat)\. (?=[A-Z\d])/g;

/**
 * The sentences longer than a card that are kept, besides the one cut before a capital: [first words,
 * "whole" or the words each later piece opens with] (see the header).
 */
const LONG = [
  // Chapter I: the conclusion that all domestic pigeons descend from the rock-pigeon ("In favour of this view…").
  ["From these several reasons, namely, the improbability of man having formerly got", "whole"],
  // Chapter I: "…we must, I think, look further than to mere variability."
  ["But when we compare the dray-horse and race-horse", "whole"],
  // Chapter IV: crossing ("On the belief that this is a law of nature…").
  ["In the first place, I have collected so large a body of facts", ["that these facts alone incline me"]],
  // Chapter IV: the summary.
  ["Summary of the Chapter.—If during the long course of ages", "whole"],
  // Chapter V: the conclusion on the laws of variation, in two sentences.
  ["Finally, then, I conclude that the greater variability of specific characters", ["that the great variability of secondary sexual characters"]],
  ["All being mainly due to the species of the same group having descended", ["to natural selection having more or less completely"]],
  // Chapter VII: the hive-bee's cells ("Hence we may safely conclude…").
  ["If a number of equal spheres be described with their centres placed", ["then, if planes of intersection"]],
  // Chapter VII: the castes of sterile ants ("Thus, as I believe, the wonderful fact…").
  ["With these facts before me, I believe that natural selection, by acting on the fertile parents", "whole"],
  // Chapter X: the summary of Chapters IX and X.
  ["Summary of the preceding and present Chapters.—I have attempted to show", ["that, owing to subsidence being necessary", "that the duration of each formation"]],
  // Chapter XII: the oceanic islands, and the relations just discussed.
  ["All the foregoing remarks on the inhabitants of oceanic islands", ["seem to me to accord better"]],
  ["The relations just discussed,—namely, low and slowly-changing organisms", ["the very close relation of the distinct species"]],
  // Chapter XII: the summary of Chapters XI and XII.
  ["Summary of last and present Chapters.—In these chapters I have endeavoured to show", "whole"],
  // Chapter XII: why like conditions hold different forms of life.
  ["Bearing in mind that the mutual relations of organism to organism are of the highest importance", ["and according as the immigrants were capable"]],
  // Chapter XIII: classification by descent ("But I must explain my meaning more fully.").
  ["All the foregoing rules and aids and difficulties in classification are explained", ["that community of descent is the hidden bond"]],
  // Chapter XIII: the paradox of analogical and true affinities ("So it is with fishes.").
  ["We can also understand the apparent paradox", "whole"],
  // Chapter XIII: the facts of embryology ("I believe that all these facts can be explained…").
  ["How, then, can we explain these several facts in embryology", ["of the structure of the embryo not being closely related"]],
  // Chapter XIII: the summary.
  ["Summary.—In this chapter I have attempted to show", ["the wide opposition in value"]],
];

export default {
  id: "origin-of-species",
  title: "On the Origin of Species",
  language: "en",
  author: "Charles Darwin",
  category: "history-documents",
  yearLabel: "1859",
  description: "The 1859 first edition, all fourteen chapters — from pigeon fanciers and the struggle for existence to the entangled bank.",
  books: [
    {
      title: "On the Origin of Species",
      gutenberg: 1228,
      units: (raw, helpers) => {
        const sections = helpers.parseProse(raw, { id: "origin-of-species", ...PROSE });
        // One quotation style for the whole book, as the built-in kinds detect it.
        const quoteStyle = helpers.detectQuoteStyle(sections.flatMap((section) => section.paragraphs).join(" "));
        const treat = listed(LONG);
        const units = sections.flatMap((section) =>
          groupLong(
            section.paragraphs.map((paragraph) => paragraph.replace(ABBREVIATION, `$1.${GLUE} `)),
            helpers,
            {
              quoteStyle,
              treat,
              onDrop: (text) => console.warn(`origin-of-species: ${section.label}: left out a sentence of ${text.length} characters: "${text.slice(0, 60)}…"`),
              marks: true,
            },
          ).map((passage) => {
            const text = passage.text.replaceAll(GLUE, "");
            return { section: section.label, text, ...keepMarks(passage, text) };
          }),
        );
        if (treat.unused().length) throw new Error(`origin-of-species: no such long sentence: ${treat.unused().join(" / ")}`);
        return units;
      },
    },
  ],
};
