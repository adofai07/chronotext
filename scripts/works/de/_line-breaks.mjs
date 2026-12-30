// Words a Fraktur print breaks at a line's end that a plain joining of the two halves would set otherwise than the print
// sets them within a line. Both work on a TEI file before it is read (teiDocument), where the line break still stands:
// a <lb/>, and any page break, column break or running head (<fw>) the break falls across.
//
// The DTA reader applies both rules itself as it joins a line's end (_dta.mjs's teiDocument: `joinWords`, on unless a
// module turns it off, and `ck`), and the readers of DTA prose pass it `ck` rather than calling these. They are kept for
// the tests that compare a work's letters with its TEI file's (the XML with its "k-k" made "ck", as the text has it),
// and so that a reading of the XML can be checked against the joiner's: read either way, every DTA text the works take
// gives the same text but at one break only the joiner sees (Simplicissimus's "dan-" / "„noch"). So wordsAtBreaks
// called before a teiDocument that joins words changes nothing.
//
//   ckAtBreaks(xml)     → German hyphenation broke "ck" as "k-k" ("druk-" / "ken", "Nek-" / "kereien"); joined, the
//                         halves would spell "drukken", where the print spells the word "drucken" within a line. So the
//                         first k of such a break, the print's ¬ or a hyphen after it, is a c again; not one after a c
//                         ("zurück-" / "kehren" is two words' k). Only for a print that spells "ck" within its lines:
//                         Werther of 1774 spells "kk" (Augenblikke), and Bunte Steine breaks "Rük-" / "kunft".
//   wordsAtBreaks(xml)  → the hyphen _dta.mjs keeps, with its space, before "noch" or "wie" opening the next line, as in
//                         "weder Ost- noch West-Indien", also follows a word broken there that is one word: "den-" /
//                         "noch", "dan-" / "noch", "jeden-" / "noch", "gleich-" / "wie", "so-" / "wie". Each is read as
//                         one word ("dennoch", "gleichwie", "sowie"): the second half, with the marks after it, is moved
//                         before the break, so that the joiner reads a line ending on a whole word.

/**
 * A line's end, and what may stand between it and the next line's text: page and column breaks, running heads (an <fw>
 * read to its own end tag and no further, so that a break that is no word's leaves the search at once).
 */
const BREAKS = String.raw`(?:\s*<(?:lb|pb|cb)\b[^>]*\/>|\s*<fw\b[^>]*>[^<]*(?:<(?!\/fw>)[^<]*)*<\/fw>)+\s*`;

const CK = new RegExp(String.raw`(?<!c)k([¬⸗-])(${BREAKS})(?=k)`, "g");
export const ckAtBreaks = (xml) => xml.replace(CK, "c$1$2");

const WORDS = new RegExp(String.raw`(?<![\p{L}\p{M}ſ])((?:[Dd]an|[Dd]en|[Jj]eden|[Gg]leich|[Ssſ]o)[¬⸗-])(${BREAKS})(noch|wie)(?![\p{L}\p{M}ſ])([,.;:!?)]*)`, "gu");
export const wordsAtBreaks = (xml) => xml.replace(WORDS, (whole, first, breaks, second, marks) => `${first.slice(0, -1)}${second}${marks}${breaks}`);
