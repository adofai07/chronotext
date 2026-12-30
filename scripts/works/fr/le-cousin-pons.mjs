// Le Cousin Pons, Honoré de Balzac (Le Constitutionnel, 1847; the Comédie humaine text of Furne, 1848), the second
// episode of Les Parents pauvres.
//
// Source: Project Gutenberg #74126 (https://www.gutenberg.org/ebooks/74126, released 25 July 2024), "La Comédie humaine
// - Volume 17. Études de mœurs", proofread by Distributed Proofreaders from the Internet Archive's scan of the Canadian
// Libraries' copy, the file fetchText caches as .cache/gutenberg/74126.txt, pinned by its SHA-256 (gutenbergText in
// scripts/lib/sources/gutenberg.mjs); la-cousine-bette.mjs reads the same file, which holds both episodes. Its title
// page names the printing: Œuvres complètes de H. de Balzac, La Comédie humaine, dix-septième volume, Paris, Ve
// Alexandre Houssiaux, 1863 (printed by Pillet fils aîné), the novel from the volume's page 380. Edition: Houssiaux
// reprints Furne's Comédie humaine, Balzac's last text of the novel (Furne volume 17, 1848), which drops the chapters
// of the first editions. The transcribers mended the printer's errors they list at the end of the file and kept the
// printing's spelling (long-temps, privilége, remercîment); the one hyphen the transcription lost is put back (see
// MARKS). The novel's dedication is the one of Les Parents pauvres, which the print sets before the first episode, so
// it goes with La Cousine Bette.
//
// Left out: the heading "DEUXIÈME ÉPISODE. LE COUSIN PONS.", the closing "FIN." and the table and corrections list
// after it; every [Illustration: …] block with its caption (two plates in the novel); and the two transcribers' notes
// with their calls, which only point to the volumes of the collection that hold the novels Balzac names (Illusions
// perdues, L'Illustre Gaudissard). Kept, as Balzac's: the novel's last line ("Excusez les fautes du copiste!") and the
// date line under it.
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—). French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), in place of the transcription's unspaced marks and
// of the dashes it runs together with the words on either side. The small capitals the transcription types as capitals
// stay capitals.
//
// Set apart, on lines of their own as on the page (the line before ends there, and the text after starts a new line):
// Pons's will, under its heading "CECI EST MON TESTAMENT.", and the summons Fraisier reads to Schmucke, each paragraph
// on a line; the line of Corneille's Cinna quoted ("Soyons amis, Cinna!..."), Béranger's line "Pauvres moutons,
// toujours on vous tondra.", and the closing date line. The summons opens again with « after Fraisier's aside ("«A la
// requête de, etc....., je passe le verbiage." / "«Attendu qu'il a été déposé…"): that mark carries the quotation on as
// the guillemet de suite, as French sets it now and as the corpus reads it.
//
// Quotations: the Cibot's speech to Pons that imagines what people would tell her («Mais, mame Cibot, ne vous
// tourmentez donc pas comme ça…) is never closed by the print, and runs to the end of its paragraph: the passage that
// ends there closes it (a » recorded as its `closes`).
//
// Sections: the novel has no parts of its own, so its passages are cited by the stage of the story they fall in, the
// passages divided into five equal runs: Début, Première partie, Milieu, Dernière partie, Fin (TALE_STAGES.fr in
// scripts/lib/corpus-rules.mjs).
//
// Grouping: the Comédie humaine reader of la-peau-de-chagrin.mjs, over the whole novel as one run: groupCut
// (scripts/lib/sources/long-sentences.mjs), which groups as groupProse does after cutting each sentence longer than a
// card at its clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a
// neighbour. Nothing of the novel is left out: the module throws if anything would be. Each passage is read back
// against the text character by character, which proves that nothing is lost, repeated or changed, and gives it the
// text's own whitespace.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { GUTENBERG, SHA256 } from "./la-cousine-bette.mjs";
import { blockKey, blockParagraphs, byStage, checkQuotations, groupRun, quotationStats, workBlocks, workLines } from "./la-peau-de-chagrin.mjs";

export { GUTENBERG, SHA256 };

const ID = "le-cousin-pons";
const TITLE = "Le Cousin Pons";

/** The novel's heading and the line that closes it, which it ends before. */
export const RANGE = { start: "DEUXIÈME ÉPISODE.", end: "FIN." };
/**
 * The plates and the transcribers' notes in the novel, and the one place the transcription is mended: the hyphen it
 * loses in "tête-à-tête" ("en tête-àtête avec son Werther"), where the print breaks the word across two pages, as
 * Wikisource's validated transcription of the Houssiaux printing of 1874 shows ("-tête avec son Werther" opening its
 * page 469).
 */
const MARKS = { plates: 2, notes: 2, replacements: [["tête-àtête", "tête-à-tête", 1]] };
/** The heading over the novel, which goes. */
export const HEADINGS = ["DEUXIÈME ÉPISODE.\nLE COUSIN PONS."];
/** How many paragraphs reopen a quotation with «, quotations are left open at a paragraph's end, and quotations inside another are too long to keep whole (carryQuotations). */
const QUOTATIONS = { reopened: 1, unclosed: 1, longNested: 0 };

/** The novel as its paragraphs, in reading order, the heading gone. */
export function paragraphsOf(body) {
  const blocks = workBlocks(workLines(body, RANGE, ID), MARKS, ID);
  const seen = new Set();
  const paragraphs = blocks.flatMap((block) => {
    const key = blockKey(block);
    if (!HEADINGS.includes(key)) return blockParagraphs(block);
    seen.add(key);
    return [];
  });
  for (const key of HEADINGS) if (!seen.has(key)) throw new Error(`${ID}: the block "${key.slice(0, 40)}" is not found`);
  return paragraphs;
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Cousin Pons",
  language: "fr",
  author: "Honoré de Balzac",
  category: "novels",
  yearLabel: "1847",
  description: "Vieux musicien gourmand et collectionneur, le bonhomme Pons, que ses riches cousins chassent de leur table, meurt dépouillé de ses trésors par la portière Cibot et les gens d'affaires, sous les yeux de son ami Schmucke.",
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
