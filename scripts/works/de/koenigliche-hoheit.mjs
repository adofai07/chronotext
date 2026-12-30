// Königliche Hoheit, Thomas Mann (1875–1955): the novel in the text S. Fischer first published in 1909 ("Copyright 1909
// by S. Fischer Verlag, Berlin"), in a printing of the Deutsche Buch-Gemeinschaft, Berlin, "Mit Genehmigung von S.
// Fischer Verlag" (Wien, Berlin SW 68, New York; printed by A. Seydel & Cie., Berlin). The novel came out in the Neue
// Rundschau and as a book in 1909.
//
// Source: Project Gutenberg #35328 (released 2011, produced by Jana Srna, Juliet Sutherland, Norbert H. Langkau and the
// Online Distributed Proofreading Team from the page images of that printing), the file the build fetches from
// Gutenberg's mirror (cache/epub/35328/pg35328.txt) and caches as .cache/gutenberg/35328.txt, pinned by its SHA-256
// (gutenbergText in scripts/lib/sources/gutenberg.mjs); the printing itself is on archive.org
// (kniglichehoheit00elstgoog, University of Michigan, with Elster's foreword), whose pages were read where the file is
// in doubt. Edition: the only proofread transcription of an old printing of the novel, Mann's text whole. The printing
// opens with a foreword by Hanns Martin Elster (who died in 1983), which the transcribers left out of the ebook;
// nothing of it is read. They kept the print's spelling and punctuation and mended its obvious misprints, which they
// list at the end (each line as printed and as mended). Mann died in 1955: the novel is public domain in Germany from
// 2026, and in the US, published in 1909. Its text is not quite the first edition's (S. Fischer 1909, archive.org
// kniglichehoheitr01mann and r02mann, collated word by word): beside the spelling of its day ("Efeu", "plazieren",
// "Doktor" for "Dr."), it reads "einen neuen Hut" for "einen hohen Hut", "Hauptmannsfrau" for "Hauptmannswitwe",
// "verschlissener" for "zerschlissener" and so on; seven such places read on the printing's own pages are as the
// transcription has them.
//
// Cleaning, typography only (`printed` in buddenbrooks.mjs, the reader shared with Mann's other works): the
// transcribers' marks for the print's letter-spaced words (=…=) and its words in Antiqua (_…_, the English and French)
// go; their "--" is the print's dash (—), their straight apostrophe the curved one (’), and the no-break space they set
// before "..." and "--" a space. The print quotes in „…“, and in ‚…‘ inside them (pp. 49, 113, 124 of the scan), which
// the transcription keys as »…« and ›…‹: so they are set back (MARKS).
//
// Left out: the transcribers' notes, the title pages, the publisher's page and the printer's line after the novel, and
// the list of the transcribers' corrections.
//
// Sections: the ten chapters, as the print heads them ("Vorspiel", "Die Hemmung", "Das Land", "Der Schuster
// Hinnerke", "Doktor Überbein", "Albrecht II.", "Der hohe Beruf", "Imma", "Die Erfüllung", "Der Rosenstock"). The
// print sets no scene break inside a chapter.
//
// Passages: each chapter grouped with mannUnits (buddenbrooks.mjs: groupBlocks, which cuts a sentence longer than a
// card at its clauses, after a comma where no ; or : will do, joins a fragment too short for a passage to a neighbour,
// closes and reopens a quotation a passage cuts, and reads every passage back against the text, so that nothing is
// left out). Mann's longest periods, with no ; or : outside an aside, are cut at a comma (CUT_LIMIT).

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { mannUnits, readGutenberg } from "./buddenbrooks.mjs";

const ID = "koenigliche-hoheit";
export const GUTENBERG = 35328;
export const SHA256 = "d4bfd1dca48e51545cda37a6b6d293eebc8ed38c4025a48dbd4dbf11c6aa85d3";

/** The chapters, as the print heads them. */
export const LABELS = ["Vorspiel", "Die Hemmung", "Das Land", "Der Schuster Hinnerke", "Doktor Überbein", "Albrecht II.", "Der hohe Beruf", "Imma", "Die Erfüllung", "Der Rosenstock"];

/**
 * The share of the passages as cut that may end inside a sentence (the corpus tests' limit for this work): Mann's
 * periods longer than a card with no ; or : outside an aside are cut at a comma, 15 of the 2,645 passages (0.57%).
 */
export const CUT_LIMIT = 0.006;
/**
 * The share of the passages as cut that may open in lower case: the clause after such a cut, or after the semicolon or
 * colon a longer period is cut at, goes on in lower case, 20 of the 2,645 (0.76%).
 */
export const START_LIMIT = 0.008;

/** The print's quotation marks, which the transcription keys as guillemets (see the header). */
export const MARKS = { "»": "„", "«": "“", "›": "‚", "‹": "‘" };

/** The novel as sections [{ label, book, scenes }] (readGutenberg), from the Gutenberg file's text. */
export const readNovel = (text) =>
  readGutenberg(text, {
    what: ID,
    headings: LABELS.map((label) => ({ lines: [label], label })),
    end: "Dieses Werk ist eine Veröffentlichung der",
    typography: { marks: MARKS },
  });

export default {
  id: ID,
  title: "Königliche Hoheit",
  englishTitle: "Royal Highness",
  language: "de",
  author: "Thomas Mann",
  category: "novels",
  yearLabel: "1909",
  description:
    "Prinz Klaus Heinrich, mit einer verkümmerten linken Hand geboren, führt in einem verschuldeten kleinen Großherzogtum ein Leben bloßer Repräsentation und findet in der Liebe zu Imma Spoelmann, der Tochter eines amerikanischen Milliardärs, zu einem strengen Glück, das auch sein Land vor dem Bankrott rettet.",
  books: [
    {
      title: "Königliche Hoheit",
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = mannUnits(readNovel(text), helpers, { what: ID, style: "low" });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
