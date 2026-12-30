// Gobseck, Honoré de Balzac (as "Les Dangers de l'inconduite", Scènes de la vie privée, Paris, Mame et Delaunay-Vallée,
// 1830; the Comédie humaine text of Furne, 1842).
//
// Source: Project Gutenberg #43851 (https://www.gutenberg.org/ebooks/43851, released 30 September 2013), "La Comédie
// humaine - Volume 02", produced by Claudine Corbasson, Hans Pieterse and Distributed Proofreaders from the Internet
// Archive's scan of the Canadian Libraries' copy, the file fetchText caches as .cache/gutenberg/43851.txt, pinned by
// its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). Its title page names the printing: Œuvres complètes
// de H. de Balzac, La Comédie humaine, deuxième volume, Paris, Ve Alexandre Houssiaux, 1869 (printed by Pillet fils
// aîné). Edition: Houssiaux reprints Furne's Comédie humaine, Balzac's last text of the story (Furne volume 2, 1842),
// the one read today. The transcribers mended the few printer's errors they list at the end of the file and kept the
// printing's spelling (collége, très-espiègle); this transcription types the dash as — and the apostrophe as ', as kept
// here.
//
// Left out: the volume's title pages, the plate before the story with its caption, and the story's title over the
// dedication. Kept, as Balzac's: the dedication to the baron Barchou de Penhoën, its heading in the capitals the print
// sets it in ("A MONSIEUR LE BARON BARCHOU DE PENHOEN."), with its signature and date, and the date line that closes
// the story ("Paris, janvier 1830.").
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go. French spacing is set on every paragraph
// and line as it is read (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0
// before :, and a space on each side of a dash, U+00A0 after one that opens a line or follows punctuation), in place of
// the transcription's unspaced marks and of the dashes it runs together with the words on either side. The capitals the
// print sets the dedication's heading and signature in stay capitals.
//
// Set apart, on lines of their own as on the page (the line before ends there, and the text after starts a new line):
// the dedication's heading, its paragraph, the lines that close it ("Ton vieux camarade de collége,", "DE BALZAC.",
// "1840."), and the closing date line.
//
// Sections: the story has no parts of its own, so its passages are cited by the stage of the story they fall in, the
// passages divided into five equal runs: Début, Première partie, Milieu, Dernière partie, Fin (TALE_STAGES.fr in
// scripts/lib/corpus-rules.mjs). The dedication opens the first. It is grouped at the usual size all the same, which
// comes to more than the 250 passages of a full text.
//
// Grouping: the Comédie humaine reader of la-peau-de-chagrin.mjs, over the whole story as one run: groupCut
// (scripts/lib/sources/long-sentences.mjs), which groups as groupProse does after cutting each sentence longer than a
// card at its clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a
// neighbour. Derville tells most of the story's conversations as runs of lines of dialogue inside one paragraph, each
// dash set right after the sentence before ("…la mort vous pressera.—Possible.—Sans les dissipateurs…"): the reader
// takes each such sentence's end as one, where a passage may end. Nothing of the story is left out: the module throws
// if anything would be. Each passage is read back against the text character by character, which proves that nothing
// is lost, repeated or changed, and gives it the text's own whitespace.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { blockKey, blockParagraphs, byStage, checkQuotations, groupRun, quotationStats, workBlocks, workLines } from "./la-peau-de-chagrin.mjs";

const ID = "gobseck";
export const GUTENBERG = 43851;
export const SHA256 = "ccc8d29216020e65af1719b695b861ba4f22d028c5f8467d38005863459dca34";
const TITLE = "Gobseck";

/** The story's first line (the dedication's) and the heading of the next work of the volume, which it ends before. */
export const RANGE = { start: "A MONSIEUR LE BARON BARCHOU DE PENHOEN.", end: "AUTRE ÉTUDE DE FEMME." };
/** The plates in the story. */
const MARKS = { plates: 0 };
/** The date line that closes the story, set flush left by the transcription: a line of its own. */
const DATE_LINE = "Paris, janvier 1830.";
/** How many paragraphs reopen a quotation with «, quotations are left open at a paragraph's end, and quotations inside another are too long to keep whole (carryQuotations). */
const QUOTATIONS = { reopened: 0, unclosed: 0, longNested: 0 };

/** The story as its paragraphs, in reading order. */
export function paragraphsOf(body) {
  const blocks = workBlocks(workLines(body, RANGE, ID), MARKS, ID);
  if (blockKey(blocks.at(-1)) !== DATE_LINE) throw new Error(`${ID}: the story does not close on its date line`);
  return blocks.flatMap((block, i) => blockParagraphs(block, { asLines: i === blocks.length - 1 }));
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Gobseck",
  language: "fr",
  author: "Honoré de Balzac",
  category: "novels",
  yearLabel: "1830",
  description: "Un soir chez la vicomtesse de Grandlieu, l'avoué Derville raconte la vie de l'usurier Gobseck et la ruine de la comtesse de Restaud, pour plaider la cause du jeune Ernest qu'aime Camille.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (body, helpers) => {
        const stats = quotationStats();
        const units = byStage(groupRun(paragraphsOf(body), helpers, ID, stats));
        checkQuotations(stats, QUOTATIONS, ID);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
