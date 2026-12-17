// Little Women (Louisa May Alcott, 1868–1869), both parts, from Project Gutenberg #37106: the Little,
// Brown and Company edition (1896 plates) with Frank T. Merrill's illustrations, whose captions are left
// out with the pictures. Its text is the revised one of 1880 ("Copyright, 1880, BY LOUISA M. ALCOTT.
// Copyright, 1896, BY JOHN S. P. ALCOTT."), not the first printings of 1868 and 1869.
//
// Scope: Part First (Chapters I–XXIII, 1868) and Part Second (Chapters XXIV–XLVII, 1869), from "Christmas
// won't be Christmas without any presents" to Marmee's "O, my girls". Left out: the title pages, the
// Preface (Bunyan's "Go then, my little Book", adapted), the contents, the list of illustrations, the
// chapter titles ("PLAYING PILGRIMS.", which the cards cite by number), the "* * *" breaks and the
// publisher's lists of Alcott's books at the end. The chapters are numbered through both parts, and the
// cards cite them under the part they belong to: "Part First · Chapter I" … "Part Second · Chapter XLVII".
//
// Verse keeps its lines (markVerse): a block of lines set in, none longer than SHORT_LINE, as the book
// sets its songs, poems and epitaphs, the Pickwick Portfolio's headings and Weekly Report, and the
// greetings and signatures of the letters ("“MY DEAR:", "“In a tearing hurry, / Yours ever, LAURIE.”"),
// a signature set far to the right being a line of its own even where no blank line parts it from the
// letter. A block whose next line goes on in lower case is a sentence wrapped short and reads as prose
// ("Bon voyage, / mademoiselle." in Jo's letter, the opening of Amy's will).
// The letters' paragraphs are set in too but with full lines, and read as prose; so does the boxed
// notice of Snowball Pat Paw's disappearance, whose frame of asterisks goes. The witnesses to Amy's will
// are bracketed together ("{ESTELLE VALNOR, / "Witnesses: { / {THEODORE LAURENCE."), which is read as
// "Witnesses: ESTELLE VALNOR, / THEODORE LAURENCE."; and Laurie's line that runs on into a quotation from
// Tennyson ("…rather a short Pole to support") stays, though it ends without a stop.
//
// Passages: wholeUnits (scripts/works/en/_whole-prose.mjs), which keeps the four sentences longer than a
// card (Jo's first story in print, Amy's calls, the Tudors, Beth's last weeks) and the short ones that
// groupProse would drop, among them the datelines of Amy's and Jo's letters ("“LONDON.", "“NEW YORK,
// November."), the dateline and greeting joining the letter they lead into.

import { markVerse, VERSE, wholeUnits } from "./_whole-prose.mjs";

/** The longest line of verse, its spaces closed up (a letter's lines run to 66). */
const SHORT_LINE = 56;
const isVerse = (lines) =>
  // The notice framed in asterisks starts a line, under the signature before it ("ED.").
  /^\s*\*{20,}\s*$/.test(lines[0])
    ? "block"
    : lines.every((line) => /^\s{2,}\S/.test(line) && line.trim().replace(/\s+/g, " ").length <= SHORT_LINE) &&
      !lines.slice(1).some((line) => /^\s*["'_]*\p{Ll}/u.test(line));
const HEADING = /^\s+(?:[IVXL]+\.|The Second Part)\s*$/;
const WITNESSES = /^ +\{ESTELLE VALNOR,\n +"_Witnesses_: \{\n +\{THEODORE LAURENCE\."$/m;
const KEEP = new RegExp(`${VERSE.source}|^"Nice little boy, but rather a short Pole to support$`);

export default {
  id: "little-women",
  title: "Little Women",
  language: "en",
  author: "Louisa May Alcott",
  category: "novels",
  yearLabel: "1868 / 1869",
  description: "Meg, Jo, Beth and Amy March, both parts — from the Christmas without presents to the harvest at Plumfield.",
  books: [
    {
      title: "Little Women",
      gutenberg: 37106,
      units: (raw, helpers) =>
        wholeUnits(
          helpers.parseProse(raw, {
            id: "little-women",
            // The publisher's lists follow the last chapter; markVerse would take their heading for verse.
            prepare: (text) =>
              markVerse(
                text
                  .slice(0, text.search(/^\s+Louisa M\. Alcott's Writings\s*$/m))
                  .replace(WITNESSES, `    "_Witnesses_: ESTELLE VALNOR,\n                  THEODORE LAURENCE."`)
                  // A signature set far to the right under a letter's last line is a paragraph of its own.
                  .replace(/^( {0,19}\S.*)\n( {20,}\S)/gm, "$1\n\n$2"),
                isVerse,
                (line) => HEADING.test(line),
              ),
            // The contents give each chapter's number and title on one line; the body sets the number alone.
            startAt: /^\s+I\.\s*$/,
            initialState: { part: "Part First" },
            headings: [
              { re: /^\s+The Second Part\s*$/, label: (m, s) => ((s.part = "Part Second"), null) },
              { re: /^\s+([IVXL]+)\.\s*$/, label: (m, s) => `${s.part} · Chapter ${m[1]}` },
            ],
            // Each number is followed by the chapter's title.
            subtitles: true,
            keepParagraph: KEEP,
          }),
          helpers,
          { quoteStyle: "straight" },
        ),
    },
  ],
};
