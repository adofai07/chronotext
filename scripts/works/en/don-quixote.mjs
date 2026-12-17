// Don Quixote, Miguel de Cervantes (Part I 1605, Part II 1615), in John Ormsby's translation (1885):
// Project Gutenberg #996, both parts in one file.
//
// Edition: #996 rather than #5921 (Part I) and #5946 (Part II), the same Ormsby text in two volumes. A
// word-by-word comparison of the two finds about 540 differences, nearly all of them slips of #5921/#5946
// that #996 has corrected: words dropped ("seemed to be a Moor he her down from" for "…a Moor, he took her
// down from the…"), doubled ("revive revive"), misread ("be" for "he", "Bit" for "But", "Mambrine’s") and
// the accents of Ormsby's Spanish names stripped ("Dona", "Alvaro", "bano"). #996 has a handful of slips of
// its own, fixed below from #5921/#5946 (ERRATA), and its editor respelled a few words the modern way
// ("someone", "notebook", "Cid Hamete" in Part I, three of Ormsby's "any one"), which go back to Ormsby's
// spelling (RESPELLED). Both editions drop the opening mark of a speech in a few places, where it goes on
// after "said the curate,"; ERRATA restores those too, since the rest of the speech would read as
// narration. Its Doré engravings appear in the text as file names ("p007.jpg (150K)", "Full Size"),
// which are removed.
//
// Scope: Part I, Chapter I to Part II, Chapter LXXIV. Like the catalog's other novels, the book opens on
// the narrative: the editor's note, Ormsby's introduction, the two prefaces, the commendatory verses and
// the two dedications (in a later, unattributed translation) are left out. Part I keeps its closing
// verses of the Academicians of Argamasilla, without their headings ("EPITAPH", "SONNET"), and its last
// line, "Forse altro cantera con miglior plettro."
// Labels: "Part I · Chapter I" to "Part II · Chapter LXXIV". The two parts are one book of the catalog,
// as Crime and Punishment's six parts are; chapter titles stay out of the citation.
// Grouping keeps every sentence (_gutenberg-novel.mjs). Ormsby follows Cervantes's long periods: 354
// sentences are longer than a card (14% of the text) and are cut at their clauses, mostly at a semicolon,
// so about as many passages open in lower case ("and so with prodigious satisfaction…"), two in three of
// them behind the quotation marks that reopen a speech ("“so it is not right to tempt God…"); and seven
// short ones ("“Look here, Sancho,” said Don Quixote.") join the sentence beside them.

import { applyErrata, novelUnits } from "./_gutenberg-novel.mjs";

/** Slips of #996, with the reading of #5921/#5946. */
const ERRATA = [
  // The speech goes on after "said Don Quixote;" without its opening mark.
  ["said Don Quixote; and do thou lead on", "said Don Quixote; “and do thou lead on"],
  ["five hundred sueldos mulet;", "five hundred sueldos mulct;"],
  ["At the same time be observed", "At the same time he observed"],
  ["suffer and he silent", "suffer and be silent"],
  ["In line, all the duennas", "In fine, all the duennas"],
  ["Because maybe when they came", "Because may be when they came"],
  ["but if so, maybe there", "but if so, may be there"],
  // The letter to Dulcinea: its two closing lines are paragraphs of their own, each reopening the quotation.
  ["my desire.\n    “Thine till death,\n    “The Knight of the Rueful Countenance.”", "my desire.\n\n“Thine till death,\n\n“The Knight of the Rueful Countenance.”"],
  // A slip of both editions: Sancho's second example of what the historians write opens with “ and closes
  // with ’, as his first one ("‘Such and such a knight…;’") does.
  ["curtly, “Don Paralipomenon", "curtly, ‘Don Paralipomenon"],
  // Slips of both editions: a speech goes on after the words that introduce it without its opening mark,
  // and the paragraph's last ” closes a quotation it never opened.
  ["answered Don Quixote; and so I", "answered Don Quixote; “and so I"],
  ["continued Sancho, as I have said, this", "continued Sancho, “as I have said, this"],
  ["said the curate, some simple benefice", "said the curate, “some simple benefice"],
  ["said the duchess, it is nearly", "said the duchess, “it is nearly"],
  // Sancho's proverb is closed with ” as if it ended his reply, which goes on ("it would be a nice
  // thing…”"); he quotes his proverbs in single marks, as in his next reply ("‘pledges don’t distress a
  // good payer,’ and ‘he whom God helps…’").
  ["“the good governor should have a broken leg and\nkeep at home;” it would", "“‘the good governor should have a broken leg and\nkeep at home;’ it would"],
];

/** The modern spellings of #996, with how often each occurs, and Ormsby's (as #5921/#5946 have them). */
const RESPELLED = [
  [/\bsomeone\b/g, "some one", 48],
  [/\bnotebook\b/g, "note-book", 6],
  [/\bmountainside\b/g, "mountain side", 3],
  [/\billfavoured\b/g, "ill-favoured", 1],
  // Five in the text and two in Ormsby's introduction; Part II has "Cide Hamete" throughout.
  [/\bCid(\s+)Hamete\b/g, "Cide$1Hamete", 7],
  // Ormsby's "any one" in these three places; everywhere else both editions have "anyone".
  [/\banyone(?= of the innumerable| of my family|, or to\s)/g, "any one", 3],
];

/** A hyphen ending a line, where #5921/#5946 have the dash that introduces a song ("says, that—"). */
const LINE_END_HYPHEN = /(?<=[a-z,])-$/gm;

function prepare(text) {
  for (const [re, to, count] of [...RESPELLED, [LINE_END_HYPHEN, "—", 6]]) {
    if ((text.match(re) ?? []).length !== count) throw new Error(`don-quixote: expected ${count} of ${re}`);
    text = text.replace(re, to);
  }
  return (
    applyErrata("don-quixote", text, ERRATA)
      // The engravings: "p007.jpg (150K)" and its "Full Size" link, each on a line of its own.
      .replace(/^[\w-]+\.jpg(?: \(\d+K\))?[ \t]*\n/gm, "")
      .replace(/^Full Size[ \t]*\n/gm, "")
  );
}

/**
 * Two letters' signatures, which have no full stop: the parser would take them for headings, and grouping
 * would run them on into the narrative after the letter.
 */
const SIGNATURES = /^(?:Thy husband, the governor, SANCHO PANZA|Your friend, THE DUKE)$/;

/** One part: Part I runs from the first "CHAPTER I." to "Volume II", Part II from the second to the end. */
const part = (numeral, occurrence) => ({
  title: "Don Quixote",
  gutenberg: 996,
  units: (raw, helpers) =>
    novelUnits(raw, helpers, {
      id: "don-quixote",
      prepare,
      // The contents lists the chapters as "CHAPTER I OF THE INTERVIEW…", without the full stop.
      startAt: /^CHAPTER I\.$/,
      startOccurrence: occurrence,
      endAt: /^Volume II$/,
      keepParagraph: SIGNATURES,
      breakAfter: SIGNATURES,
      headings: [{ re: /^CHAPTER ([IVXL]+)\.$/, label: (m) => `Part ${numeral} · Chapter ${m[1]}` }],
    }),
});

export default {
  id: "don-quixote",
  title: "Don Quixote",
  author: "Miguel de Cervantes · tr. John Ormsby",
  language: "en",
  category: "novels",
  yearLabel: "1605 / 1615",
  description: "Both parts, from the gentleman of La Mancha who lost his wits over books of chivalry to his deathbed.",
  books: [part("I", 0), part("II", 1)],
};
