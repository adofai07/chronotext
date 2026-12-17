// Oliver Twist; or, The Parish Boy's Progress, Charles Dickens (serialised 1837–1839; in three volumes 1838).
//
// Source: Project Gutenberg #46675, David Widger's 2014 edition of the Cruikshank-illustrated text. It keeps
// the spelling and pointing of the Victorian editions ("to-morrow", "church-wardens") and sets the dialogue
// in single quotation marks, where the older #730 modernises both. Scope: the 53 chapters, from the
// workhouse to Agnes's tablet in the village church; the contents list before Chapter I is skipped. Grouped
// as the built-in "prose" kind groups, keeping short fragments (see _gutenberg-prose.mjs).
//
// Labels: "Chapter N". Each heading runs on over one to three lines of capitals ("CHAPTER I -- TREATS OF
// THE PLACE WHERE OLIVER TWIST WAS BORN AND OF" / "THE CIRCUMSTANCES ATTENDING HIS BIRTH"); the first line
// is the heading and the rest, a paragraph without a lower-case letter, is left out like any title. The
// heading of the advertisement Mr. Bumble reads in Chapter XVII ("‘FIVE GUINEAS REWARD") is the novel's
// text and stays. Dickens's one footnote, in Chapter XI ("Or were virtually, then."), is left out, as
// footnotes are.
//
// Apostrophes: where the dialect drops a word's first letters ("the whopping of ’em", "that ’ere boy",
// "a young ’un"), the edition often sets the apostrophe as an opening quotation mark (‘em). In text quoted
// in single marks that opens a quotation that never closes, so passages would be closed and reopened in
// the wrong places. The marks before the clipped words in CLIPPED are apostrophes, as in #730; ‘Cause, at
// the start of a speech, has lost its apostrophe to the quotation mark and stays.
//
// Errata: a word-by-word comparison with #730 finds about fifty slips of this transcription that #730 does
// not have: quotation marks left out or doubled, and misread words ("gentlman", "expecially", "Mr. Stout"
// for Mr. Slout, "at was Pentonville" for "or was enticed … at Pentonville"). They are corrected to #730's
// reading (ERRATA). Where the two differ in spelling or pointing only, or in a dialect form ("genelman",
// "draggin him along", "drama"), this edition is kept.
import { romanToInt } from "../../lib/parsers.mjs";
import { applyErrata, gutenbergProse } from "./_gutenberg-prose.mjs";

/** Words the dialect clips at the front: ’em, ’un, ’ere, ’prentice, ’spectable, ’ticed (enticed) … */
export const CLIPPED = /‘(?=(?:em|un|ere|prentice|prentis|spectable|ud|cause|ee|us|ouse|ooman|dentify|dictment|ticed|mediately)\b)/g;

/** [this edition's text, as #730 reads it], in the order of the novel. */
const ERRATA = [
  ["or account of their", "on account of their"],
  ["butter, less he\nshould", "butter, lest he\nshould"],
  ["needn’t haven taken", "needn’t have taken"],
  // Chapter VIII: a stray opening mark inside the Dodger's speech ("Morrice!": be off).
  ["Now then! ‘Morrice!’", "Now then! Morrice!’"],
  ["young gentlman turned", "young gentleman turned"],
  ["Dawkin’s appearance", "Dawkins’s appearance"],
  ["replied that young gentlman.", "replied that young gentleman."],
  ["merry old gentlman and", "merry old gentleman and"],
  ["the old gentlman felt", "the old gentleman felt"],
  ["‘Here his is,", "‘Here he is,"],
  ["he had saw him", "he had seen him"],
  ["subjects, expecially", "subjects, especially"],
  ["‘Good by,’", "‘Good boy,’"],
  ["broth will\ncompounded", "broth well\ncompounded"],
  ["him as we walked up", "him as he walked up"],
  ["shops could scarecely", "shops could scarcely"],
  ["and could scarecely", "and could scarcely"],
  // Chapter XVII: the advertisement for Oliver.
  ["absconded, or\n     enticed, on Thursday evening last, from his home, at was\n     Pentonville;", "absconded, or was\n     enticed, on Thursday evening last, from his home, at\n     Pentonville;"],
  ["Having heard this, the worthy", "Having said this, the worthy"],
  ["my advise in", "my advice in"],
  ["a gentle sign,", "a gentle sigh,"],
  ["hasn’t go anything", "hasn’t got anything"],
  ["said Charly.", "said Charley."],
  ["now that that\nSikes", "now that\nSikes"],
  ["and the all appearance,", "and, to all appearance,"],
  ["head upon his hands,\nscarecely", "head upon his hands,\nscarcely"],
  // Chapter XXIV: a stray opening mark inside the old women's speech at the pauper's funeral.
  ["‘she had a merry heart.\n‘A many, many,", "‘she had a merry heart.\nA many, many,"],
  ["‘She charge me", "‘She charged me"],
  ["Either the master or the manner", "Either the matter or the manner"],
  ["the Artfull and dumb", "the Artful and dumb"],
  // Chapter XXVI: a closing mark left out after a speech.
  ["‘Yonder! replied the man", "‘Yonder!’ replied the man"],
  ["‘Your must say", "‘You must say"],
  ["Mr. Stout is worse", "Mr. Slout is worse"],
  ["The air become more", "The air became more"],
  ["which his bearers", "which his hearers"],
  ["seemed expecially troubled", "seemed especially troubled"],
  // Chapter XXIX: a closing mark left out after a speech.
  ["‘I beg your pardon, ma’am, interposed Mr. Giles;", "‘I beg your pardon, ma’am,’ interposed Mr. Giles;"],
  ["outside shell not", "outside shall not"],
  ["‘Is is a bargain?’", "‘Is it a bargain?’"],
  ["Mrs. Maylies;", "Mrs. Maylie;"],
  ["‘Is is you, Giles?’", "‘Is it you, Giles?’"],
  ["seed, as I may say; bu he", "seed, as I may say; but he"],
  ["holding up is hands", "holding up his hands"],
  ["awaiting her\nreturned,", "awaiting her\nreturn,"],
  ["and party by such", "and partly by such"],
  // Chapter XLII: Noah's oath, clipped like ’em, in the middle of his speech.
  ["eyes on. ‘Cod, yer may thanks", "eyes on. ’Cod, yer may thanks"],
  ["Noah had bourne them", "Noah had borne them"],
  ["he hit his long", "he bit his long"],
  ["for ought he knew", "for aught he knew"],
  ["dreadful occurrences that so", "dreadful occurrences that had so"],
  ["will\nby draggin it", "will\nby dragging it"],
  ["returned the old gentlman,", "returned the old gentleman,"],
  ["the juryman had turned", "the jurymen had turned"],
  ["There were\nputting up", "They were\nputting up"],
];

export default {
  id: "oliver-twist",
  title: "Oliver Twist",
  language: "en",
  author: "Charles Dickens",
  category: "novels",
  yearLabel: "1838",
  description: "From the workhouse and 'Please, sir, I want some more' to Fagin's last night alive.",
  books: [
    gutenbergProse({
      id: "oliver-twist",
      title: "Oliver Twist",
      gutenberg: 46675,
      prose: {
        prepare: (text) => applyErrata("oliver-twist", text.replace(CLIPPED, "’"), ERRATA),
        headings: [{ re: /^CHAPTER ([IVXL]+) -- /, label: (m) => `Chapter ${romanToInt(m[1])}` }],
        keepParagraph: /^‘FIVE GUINEAS REWARD$/,
      },
    }),
  ],
};
