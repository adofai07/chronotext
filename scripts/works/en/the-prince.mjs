// The Prince, Niccolò Machiavelli (written 1513, published 1532), in W. K. Marriott's translation
// (Everyman's Library, 1908).
//
// Source: Project Gutenberg #1232, the Marriott translation. Read with the prose parser of the
// built-in "prose" kind (parseProse), through this module's own `units`, so the closing verse keeps
// its lines.
//
// Scope: Machiavelli's dedication to Lorenzo de' Medici and the twenty-six chapters, from "Those who
// strive to obtain the good graces of a prince" to the lines of Petrarch that close the exhortation to
// liberate Italy. Left out: Marriott's introduction (a life of Machiavelli and a bibliography), the
// contents, his footnotes and their [1] anchors (with the lines that close two of them: "Christopher
// Pitt.", under his English of Virgil; "Alexander never did what he said, / Cesare never said what he
// did. / Italian Proverb."), and the two other works the edition prints after The
// Prince (the Description of the methods adopted by the Duke Valentino and the Life of Castruccio
// Castracani). The dedication's address line ("To the Magnificent Lorenzo Di Piero De’ Medici") is set
// as its heading in this edition and goes with it. After Petrarch's Italian, the edition gives Edward
// Dacre's English rendering of 1640 with his name, a gloss of the editor's, which goes too.
//
// Petrarch's four lines (Italian, without accents as in the source: "Virtu contro al Furore…") stay
// on lines of their own, after the sentence that introduces them ("…verified that saying of
// Petrarch:"), and so do the two of Virgil in Chapter XVII ("“Res dura, et regni novitas me talia
// cogunt / Moliri, et late fines custode tueri.”"). A passage cut where such a line starts keeps the
// line break as its joinBefore, so a later merge sets the verse off again. Chapter XX numbers its six
// paragraphs ("1. Some princes, so as to hold securely the state, …"); the numbers go, since on a card
// they would give the order away.
//
// Grouping: Marriott has ten sentences longer than a card (650 characters), which groupProse would
// leave out. They are grouped with _long-sentences.mjs instead, which keeps four of them within the
// corpus's allowances for a work this size (one card over 650 characters, two opening in lower case):
//   - Chapter III's "Therefore, the Romans, foreseeing troubles, …" is cut where it quotes the wise
//     ones of Machiavelli's time ("…of our time:—" / "Let us enjoy the benefits of the time—but rather…");
//   - Chapter XV's list of the qualities for which princes are praised or blamed ("…one is reputed
//     liberal, another miserly, …; one religious, another unbelieving, and the like.", 890 characters)
//     is kept whole on a longer card: the chapter goes on to speak of "all the above qualities";
//   - one of the dedication's five sentences ("And although I may consider this work unworthy of your
//     countenance, …", 729) and the conclusion of Chapter XIX's account of the Roman emperors ("I do
//     not wish to discuss Heliogabalus, Macrinus, or Julian, …", 777), which the next paragraph takes
//     up ("From the above I have excepted the Turk…"), are cut at a clause end, the second piece
//     opening in lower case ("which work I have not embellished…"; "none of these princes have
//     armies…") (LONG).
// The other six (Chapter III, 704 characters; XII, 659; XIX, 856, 724 and 701; XXVI, 707), about 2.6%
// of the text, are left out, as groupProse leaves them out of every prose work, and the text after each
// starts a new card. Cutting them too would take six more cards opening in lower case, more than the
// corpus allows a work of this size. "Which knowledge is useful in two ways." (Chapter XIV), which leads
// into a sentence too long to share a card with, keeps a card of its own (`minKeep`) rather than being
// left out.
//
// Labels: "Dedication", then "Chapter XVII · Concerning Cruelty and Clemency, and Whether It Is Better
// to Be Loved Than Feared": the chapter's Roman numeral and its title in title case.

import { titleCase } from "../../lib/parsers.mjs";
import { groupLong, listed } from "./_long-sentences.mjs";

/** A line break inside a passage: private-use, so the chunker never splits or trims on it. */
const NL = "\uE000";

/** Petrarch's lines as Gutenberg sets them (the even lines indented). */
const PETRARCH = /^Virtu contro al Furore\n +(Prendera l’arme, e fia il combatter corto:)\n(Che l’antico valore)\n +(Negli italici cuor non e ancor morto\.)\n/m;

/** Virgil's two lines in Chapter XVII, as Gutenberg sets them (the anchor of a note with Pitt's English after them). */
const VIRGIL = /^(“Res dura, et regni novitas me talia cogunt)\n(Moliri, et late fines custode tueri\.”)/m;

/** Chapter XX numbers its six paragraphs ("1. Some princes, so as to hold securely the state, …"). */
const NUMBERED = /^[1-6]\. (?=[A-Z])/gm;

/**
 * Puts each chapter's title on its heading line ("CHAPTER IV.\nWHY THE KINGDOM OF DARIUS, … REBEL\n
 * AGAINST … DEATH" → one line, without the footnote anchor of Chapter XVIII), takes the numbers off
 * Chapter XX's paragraphs (on a card they would give the order away) and marks the line breaks of the
 * verse Machiavelli quotes, Virgil's and Petrarch's.
 */
function prepare(text) {
  if (!PETRARCH.test(text)) throw new Error("the-prince: Petrarch's lines at the end of Chapter XXVI have changed");
  if (!VIRGIL.test(text)) throw new Error("the-prince: Virgil's lines in Chapter XVII have changed");
  if (text.match(NUMBERED)?.length !== 6) throw new Error("the-prince: expected the six numbered paragraphs of Chapter XX");
  return text
    .replace(/^(CHAPTER [IVX]+\.)(?:\[\d+\])?\n((?:[^\n]+\n)*?[^\n]+)\n\n/gm, (_, heading, title) => `${heading} ${title.replace(/\n/g, " ")}\n\n`)
    .replace(NUMBERED, "")
    .replace(VIRGIL, `${NL}$1\n${NL}$2`)
    .replace(PETRARCH, `${NL}Virtu contro al Furore\n${NL}$1\n${NL}$2\n${NL}$3\n`);
}

export const PROSE = {
  prepare,
  startAt: /^DEDICATION$/,
  // Dacre's English rendering of Petrarch, and the Duke Valentino and Castruccio after it.
  endAt: /^Virtue against fury shall advance the fight,$/,
  // Marriott's footnotes, with the lines that end two of them (Christopher Pitt's name under his
  // English of the Virgil Machiavelli quotes in Chapter XVII; the Italian proverb under a note to
  // Chapter XVIII); the dedication's address, set as its heading.
  dropParagraph:
    /^(?:\[\d+\]|Christopher Pitt\.$|Alexander never did what he said, Cesare never said what he did\.$|Italian Proverb\.$|To the Magnificent Lorenzo Di Piero De’ Medici$)/,
  headings: [
    { re: /^DEDICATION$/, label: () => "Dedication" },
    { re: /^THE PRINCE$/, label: () => null },
    // titleCase leaves "as" capitalised ("Conduct Himself So As to Gain Renown").
    { re: /^CHAPTER ([IVX]+)\. (.+)$/, label: (m) => `Chapter ${m[1]} · ${titleCase(m[2]).replace(/ As /g, " as ")}` },
  ],
};

/**
 * The sentences longer than a card that are kept, besides the one cut before a capital: [first words,
 * "whole" or the words each later piece opens with] (see the header).
 */
const LONG = [
  // The dedication.
  ["And although I may consider this work unworthy of your countenance", ["which work I have not embellished"]],
  // Chapter XV: the qualities "the above" refers to.
  ["Therefore, putting on one side imaginary things concerning a prince", "whole"],
  // Chapter XIX: the conclusion the next paragraph takes up ("From the above I have excepted the Turk…").
  ["I do not wish to discuss Heliogabalus, Macrinus, or Julian", ["none of these princes have armies"]],
];

export default {
  id: "the-prince",
  title: "The Prince",
  language: "en",
  author: "Niccolò Machiavelli · tr. W. K. Marriott",
  category: "history-documents",
  yearLabel: "1532",
  description: "The dedication to Lorenzo de' Medici and all twenty-six chapters, from hereditary principalities to the exhortation to free Italy.",
  books: [
    {
      title: "The Prince",
      gutenberg: 1232,
      load: ({ fetchText }) => fetchText(1232),
      units: (raw, helpers) => {
        const sections = helpers.parseProse(raw, { id: "the-prince", ...PROSE });
        // One quotation style for the whole book, as the built-in kinds detect it.
        const quoteStyle = helpers.detectQuoteStyle(sections.flatMap((section) => section.paragraphs).join(" "));
        const treat = listed(LONG);
        const units = sections.flatMap((section) =>
          helpers.renderUnits(
            groupLong(section.paragraphs, helpers, {
              quoteStyle,
              treat,
              // "Which knowledge is useful in two ways." (38 characters) leads into a sentence too long to
              // share a card with; it stands alone rather than being left out.
              minKeep: 30,
              onDrop: (text) => console.warn(`the-prince: ${section.label}: left out a sentence of ${text.length} characters: "${text.slice(0, 60)}…"`),
              marks: true,
            }),
            (text) => text.replace(/ ?\uE000/g, "\n").replace(/^\n/, ""),
          ).map((unit) => ({ section: section.label, ...unit })),
        );
        if (treat.unused().length) throw new Error(`the-prince: no such long sentence: ${treat.unused().join(" / ")}`);
        return units;
      },
    },
  ],
};
