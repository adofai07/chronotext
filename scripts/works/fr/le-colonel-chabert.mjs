// Le Colonel Chabert, Honoré de Balzac (as "La Transaction", L'Artiste, February–March 1832; the Comédie humaine text
// of Furne, 1844).
//
// Source: Project Gutenberg #58244 (https://www.gutenberg.org/ebooks/58244, released 6 November 2018), "La Comédie
// humaine - Volume 10. Scènes de la vie parisienne - Tome 02", proofread by Claudine Corbasson, Hans Pieterse and
// Distributed Proofreaders from the Internet Archive's scan of the Canadian Libraries' copy, the file fetchText caches
// as .cache/gutenberg/58244.txt, pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). Its title
// page names the printing: Œuvres complètes de H. de Balzac, La Comédie humaine, Paris, Ve A. Houssiaux, Hébert et Cie
// successeurs, 1877. Edition: Houssiaux reprints Furne's Comédie humaine, Balzac's last text of the story (Furne volume
// 10, 1844), which drops the part titles of the earlier versions and is the text the story is read in today. The
// transcribers mended the printer's errors they list at the end of the file and kept the printing's spelling
// (complétement, long-temps).
//
// Left out: the volume's title pages, the plate before the story with its caption, and the story's title over the
// dedication. Kept, as Balzac's: the dedication to the comtesse Ida de Bocarmé, a line of its own that opens the first
// passage, and the date line that closes the story ("Paris, février--mars 1832.").
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—). French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), in place of the transcription's unspaced marks and
// of the dashes it runs together with the words on either side.
//
// Set apart, on lines of their own as on the page (the line before ends there, and the text after starts a new line):
// the dedication, Delbecq's note to Derville ("«Monsieur," over its paragraph, "»Agréez, etc." and "»DELBECQ.»"), and
// the date line. The note's paragraph opens again with « after the salutation ("«Monsieur," / "«Madame la comtesse
// Ferraud me charge…"): that mark carries the quotation on as the guillemet de suite, as French sets it now and as the
// corpus reads it.
//
// Sections: the story has no parts of its own in this text, so its passages are cited by the stage of the story they
// fall in, the passages divided into five equal runs: Début, Première partie, Milieu, Dernière partie, Fin
// (TALE_STAGES.fr in scripts/lib/corpus-rules.mjs). It is grouped at the usual size all the same, which comes to more
// than the 250 passages of a full text.
//
// Grouping: the Comédie humaine reader of la-peau-de-chagrin.mjs, over the whole story as one run: groupCut
// (scripts/lib/sources/long-sentences.mjs), which groups as groupProse does after cutting each sentence longer than a
// card at its clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a
// neighbour. Nothing of the story is left out: the module throws if anything would be. Each passage is read back
// against the text character by character, which proves that nothing is lost, repeated or changed, and gives it the
// text's own whitespace.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { blockParagraphs, byStage, checkQuotations, groupRun, quotationStats, workBlocks, workLines } from "./la-peau-de-chagrin.mjs";

const ID = "le-colonel-chabert";
export const GUTENBERG = 58244;
export const SHA256 = "8b05e3e8962a18c68ccd7a0ce350b15943372006126f508a2de432c7a6e22f34";
const TITLE = "Le Colonel Chabert";

/** The story's first line (the dedication's) and the heading of the next work of the volume, which it ends before. */
export const RANGE = { start: "A MADAME LA COMTESSE IDA DE BOCARMÉ, NÉE DU CHASTELER.", end: "FACINO CANE." };
/** The plates in the story. */
const MARKS = { plates: 0 };
/** How many paragraphs reopen a quotation with «, quotations are left open at a paragraph's end, and quotations inside another are too long to keep whole (carryQuotations). */
const QUOTATIONS = { reopened: 1, unclosed: 0, longNested: 0 };

/** The story as its paragraphs, in reading order. */
export const paragraphsOf = (body) => workBlocks(workLines(body, RANGE, ID), MARKS, ID).flatMap((block) => blockParagraphs(block));

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Colonel Chabert",
  language: "fr",
  author: "Honoré de Balzac",
  category: "novels",
  // The year first published: in L'Artiste of 20 and 27 February and 6 and 13 March 1832 ("La Transaction"), and in book
  // form the same year, in volume I of Le Salmigondis (Fournier jeune, 1832) as "Le Comte Chabert" (Spoelberch de
  // Lovenjoul, Histoire des œuvres de H. de Balzac, 1879, pp. 29–30), whatever printing the text is taken from.
  yearLabel: "1832",
  description: "Laissé pour mort à Eylau, le colonel Chabert revient dans le Paris de la Restauration réclamer à l'avoué Derville son nom, sa fortune et sa femme, devenue la comtesse Ferraud.",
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
