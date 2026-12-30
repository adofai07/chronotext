// Professor Unrat oder Das Ende eines Tyrannen, Heinrich Mann (1871–1950): the novel first published by Albert Langen,
// Munich, 1905, in the reprint of Kurt Wolff, Leipzig ("Fünftes bis siebentes Tausend", printed by E. Haberland,
// Leipzig; undated, about 1916–18).
//
// Source: Project Gutenberg #35264 (released 13 February 2011, updated 16 July 2026), prepared by Norbert H. Langkau,
// Jens Sadowski, Jana Srna and the Online Distributed Proofreading Team from the Kurt Wolff printing, read from the
// file the build's fetchText caches as .cache/gutenberg/35264.txt (from the mirror gutenberg.pglaf.org) and pinned by
// its SHA-256 (SHA256; gutenbergText in scripts/lib/sources/gutenberg.mjs). Edition: the only proofread transcription
// of the novel; the reprint's text is Langen's (a page of the 1906 Langen printing, read on archive.org's scan
// professorunrato00manngoog, has every word as the reprint has it; Langen quotes in „…“, the reprint in »…«). The
// transcribers mended the print's misprints and list each line they changed: their corrections are taken, as errata,
// but one that mends no misprint, "Hoffahrt", which they spell "Hoffart": the print's only spelling of the word, a
// form of its time (ERRATA). The others mend letters left out, doubled or turned ("lichlerloh", "weggsteigen",
// "zusammmen", "Stadheater"), quotation marks left out or set wrong, a full stop left out, and a spelling the print
// gives a word once and otherwise spells as now ("Frisirmantel", "Memoriren", "Korset", "kaput", "Hühnengrab" beside its
// "Frisiermantel", "memorieren", "Korsett", "kaputt", "Hünengrab").
//
// Cleaning: the marks the transcription sets around letter-spaced words (=…=) and Antiqua (_…_) go; its "--" is the
// dash the print sets (—), and its straight apostrophe the curved one (’), as the German works set them; the no-break
// spaces it keeps before a closing "..." or "--" are spaces. The print's spelling and punctuation stay ("vorausgesehn",
// "nich", "grade", the dialect of the Blauer Engel), and so do the Greek particles Unrat has Rosa read in his Homer
// ("μὲν ... δὲ νῦν").
//
// Left out: the transcribers' note at the head ("Anmerkungen zur Transkription") and their list of corrections at the
// end, the title page and the printer's line. The novel has no notes, preface or apparatus, and nothing of its text is
// left out.
//
// Sections: the seventeen chapters, which the print heads with a Roman numeral alone ("I" to "XVII"), labelled with
// their numbers in Arabic digits ("1" to "17"), as Der Untertan's are. The print parts the scenes inside a chapter with
// a row of asterisks (32 of them): each is a scene break, and the passage after it opens after a hard break
// (`breakBefore`), which no merge crosses. The songs, verses and the lines on the blackboard the print sets indented
// are verse, each line on a line of its own, and the prose after them starts a line again.
//
// Passages: each chapter grouped scene by scene with guillemetUnits (der-untertan.mjs: groupBlocks, which cuts a
// sentence longer than a card at its clauses, joins a fragment too short for a passage to a neighbour, closes and
// reopens a »…« quotation a passage cuts, a ›…‹ inside one too, and reads every passage back against the text, so that
// nothing is left out). A speech that runs on over several paragraphs, which the print leaves open at a paragraph's
// end and opens again with », is closed where a passage ends inside it.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { guillemetUnits, readTranscription } from "./der-untertan.mjs";

const ID = "professor-unrat";
const TITLE = "Professor Unrat";
export const GUTENBERG = 35264;
export const SHA256 = "18f106822717d21445699414c83981d18920aced0f5247c7ff682a64d6c5636c";

/** The chapters' headings as the transcription sets them, and their labels. */
const NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII"];
export const LABELS = NUMERALS.map((numeral, i) => String(i + 1));

/**
 * Errata, [as transcribed, as printed, how many times]: the one correction of the transcribers' that mends no misprint,
 * "Hoffahrt", the print's only spelling of the word, a form of its time (see the header).
 */
export const ERRATA = [["anfänglichen Hoffart", "anfänglichen Hoffahrt"]];

/** The novel as sections [{ label, scenes }] (readTranscription in der-untertan.mjs). */
export const readUnrat = (text) =>
  readTranscription(text, {
    what: ID,
    start: "I",
    end: "[ Im folgenden werden alle geänderten Textzeilen angeführt, wobei",
    headings: NUMERALS.map((numeral, i) => ({ lines: [numeral], label: LABELS[i] })),
    marks: "=_",
    errata: ERRATA,
  });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Professor Unrat (The Blue Angel)",
  language: "de",
  author: "Heinrich Mann",
  category: "novels",
  yearLabel: "1905",
  description:
    "Der Gymnasialprofessor Raat, den die ganze Stadt Unrat nennt, folgt seinen Schülern in den Blauen Engel, verfällt der Sängerin Rosa Fröhlich, heiratet sie, als er sein Amt verliert, und zieht die Bürger der Stadt in seinem Haus in Spiel und Ausschweifung, bis man ihn verhaftet.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = guillemetUnits(readUnrat(text), helpers, { what: ID });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
