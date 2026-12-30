// Die Harzreise, Heinrich Heine (1797–1856): the account of his walk through the Harz in the autumn of 1824, first
// printed in Der Gesellschafter in 1826 (cut by the censor) and then in the first volume of his Reisebilder (Hamburg:
// Hoffmann und Campe, 1826), in Reclam's edition, Leipzig: Philipp Reclam jun. (Universal-Bibliothek), "Nach Adolph
// Strodtmanns Handexemplar berichtigt und herausgegeben von Otto F. Lachmann": Strodtmann's text, which follows the
// last editions Heine revised himself, corrected from Strodtmann's own copy. The printing is undated; its spelling,
// that of the 1880s and 1890s ("Thal", "gethan" beside "Rat", "Teil", "tötet"), dates it. Lachmann adds the text only,
// with no introduction or notes.
//
// Source: Project Gutenberg #24249 (released 11 January 2008, updated 3 January 2021), prepared by Norbert H. Langkau,
// Jana Srna and the Online Distributed Proofreading Team from the Reclam printing, read from the file the build's
// fetchText caches as .cache/gutenberg/24249.txt (from the mirror gutenberg.pglaf.org) and pinned by its SHA-256
// (SHA256; gutenbergText in scripts/lib/sources/gutenberg.mjs). It is the only proofread transcription of a printing
// of Heine's final text (the DTA's is of the first edition of 1826).
//
// Cleaning: the underscores the transcription sets around Antiqua go; its "--" is the dash the print sets (—), and
// its straight apostrophe the curved one (’), as the German works set them. Its plain text is the HTML of the same
// release with a few characters reduced: the single guillemets of the quotation inside a quotation, which it keys as
// > and <, are ›…‹, and the fraction it writes "22 1/2" is "22½" (ERRATA), as the HTML sets them; the no-break spaces
// it keeps before a closing "--" and inside "u. s. w." are spaces. The print's spelling and punctuation stay ("Thal",
// "Karcer", "citronen", "personificieren", "&c."), and so do the asterisks it sets for a name it leaves out ("der
// gelehrte **").
//
// Left out: the title page and the "Ende." under the text. Nothing of Heine's text is left out: the poem it opens with,
// the poems and songs in it, and the closing pages after the row of asterisks, where Heine calls the Harzreise a
// fragment and writes to the beloved on the first of May.
//
// Sections: the book has no chapters or parts of its own, so its passages are cited by the stage of the journey they
// fall in, the passages divided into five equal runs: Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (TALE_STAGES.de
// in scripts/lib/corpus-rules.mjs), as Fräulein Else's are. The print parts the closing pages from the rest with a row
// of asterisks: a scene break, and the passage after it opens after a hard break (`breakBefore`), which no merge
// crosses. The poems are verse, each line on a line of its own, a blank line between two stanzas, and the prose after
// them starts a line again; the numbers over the three parts of the poem in the miner's hut ("I.", "II.", "III.") are
// lines of their own at the head of the stanza they open.
//
// Passages: grouped with guillemetUnits (der-untertan.mjs: groupBlocks, which cuts a sentence longer than a card at
// its clauses, joins a fragment too short for a passage to a neighbour, closes and reopens a »…« quotation a passage
// cuts, a ›…‹ inside one too, and reads every passage back against the text, so that nothing is left out). A speech in
// verse that runs on over several stanzas, which the print opens again with » at each, is closed at the end of a
// passage that ends inside it. Heine's periods run on clause after clause: those longer than a card are cut at their
// clauses, after a ; or :, or a comma where neither serves, so that 7 of the 503 passages end on a comma (CUT_LIMIT)
// and 12 open on a clause in lower case (START_LIMIT).

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { byStage, guillemetUnits, printedTypography, readTranscription } from "./der-untertan.mjs";

const ID = "die-harzreise";
const TITLE = "Die Harzreise";
export const GUTENBERG = 24249;
export const SHA256 = "90b530c1ac6e370cc0e3fcb6745a58cf89ae87763feb0d2294899287b312287d";

/**
 * Errata, [as transcribed, as printed, how many times], each as the HTML of the same release sets it: the fraction the
 * plain text writes out, with a no-break space after the whole number.
 */
export const ERRATA = [["22\u00A01/2 Grad", "22½ Grad"]];

/**
 * The share of passages that may end inside a sentence (the corpus tests' limit for this work, CUT_LIMITS_DE): Heine's
 * periods longer than a card with no ; or : in them, cut at a comma, 7 of 503 (1.39%; see the header).
 */
export const CUT_LIMIT = 0.014;
/**
 * The share of passages that may open in lower case (the corpus tests' limit for this work): the clauses Heine's
 * periods longer than a card are cut at, after a ; or :, or a comma where neither serves, 12 of 503 (2.39%).
 */
export const START_LIMIT = 0.025;

/** The print's single guillemets of a quotation inside another, which the plain text keys as > and <. */
const harzTypography = (text) => printedTypography(text.replace(/>/g, "›").replace(/</g, "‹"));

/** The book as one section's scenes (readTranscription in der-untertan.mjs). */
export const readHarzreise = (text) =>
  readTranscription(text, {
    what: ID,
    start: "Schwarze Röcke, seidne Strümpfe,",
    end: "Ende.",
    label: ID,
    marks: "_",
    errata: ERRATA,
    // The numbers over the three parts of the poem the narrator "erlebte" at the miner's house.
    kinds: new Map([
      ["I.", "head"],
      ["II.", "head"],
      ["III.", "head"],
    ]),
    typography: harzTypography,
  });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Harz Journey",
  language: "de",
  author: "Heinrich Heine",
  category: "memoirs-letters",
  yearLabel: "1826",
  description:
    "Im Herbst 1824 wandert der Göttinger Student aus der Stadt der Würste und der Universität über Osterode, Clausthal und Goslar auf den Brocken und hinab ins Ilsetal und spottet unterwegs in Prosa und Versen über Philister, Professoren und Studenten.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = byStage(guillemetUnits(readHarzreise(text), helpers, { what: ID }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
