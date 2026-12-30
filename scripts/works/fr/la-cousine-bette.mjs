// La Cousine Bette, Honoré de Balzac (Le Constitutionnel, 1846; in book form 1847; the Comédie humaine text of Furne,
// 1848), the first episode of Les Parents pauvres.
//
// Source: Project Gutenberg #74126 (https://www.gutenberg.org/ebooks/74126, released 25 July 2024), "La Comédie humaine
// - Volume 17. Études de mœurs", proofread by Distributed Proofreaders from the Internet Archive's scan of the Canadian
// Libraries' copy, the file fetchText caches as .cache/gutenberg/74126.txt, pinned by its SHA-256 (gutenbergText in
// scripts/lib/sources/gutenberg.mjs). The volume holds both episodes of Les Parents pauvres, so le-cousin-pons.mjs
// reads the same file. Its title page names the printing: Œuvres complètes de H. de Balzac, La Comédie humaine,
// dix-septième volume, Paris, Ve Alexandre Houssiaux, 1863 (printed by Pillet fils aîné), the novel on the volume's
// pages 2–379. Edition: Houssiaux reprints Furne's Comédie humaine, Balzac's last text of the novel (Furne volume 17,
// 1848), which drops the chapters of the first editions. The transcribers mended the printer's errors they list at the
// end of the file (condottierri → condottieri, Stidmaun → Stidmann …) and kept the printing's spelling (long-temps,
// Saint-Siége, complétement).
//
// Left out: the volume's title pages and every [Illustration: …] block with its caption (two plates in the novel); the
// headings over the novel, "LES PARENTS PAUVRES", "PREMIER ÉPISODE. LA COUSINE BETTE." and "PREMIÈRE PARTIE. LE PÈRE
// PRODIGUE.", the title and a part heading the print never follows with a second part (the novel runs on undivided to
// its end); the transcribers' note on Les Chouans with its call, which only points to the volume of the collection that
// holds that novel; and the seven rows of asterisks that part the newspaper items the novel quotes one after another.
// Kept, as Balzac's: the dedication of Les Parents pauvres to Don Michele Angelo Cajetani, prince de Teano, which the
// print sets before this first episode, with its signature and date line.
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—). French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), in place of the transcription's unspaced marks and
// of the dashes it runs together with the words on either side. The small capitals the transcription types as capitals
// stay capitals.
//
// Set apart, on lines of their own as on the page (the line before ends there, and the text after starts a new line):
// the dedication, its signature and date line; the letters, notes, the confidential letter from Algiers and the
// newspaper items, each paragraph on a line, their headings, salutations and signatures lines of their own (a signature
// stays with the paragraph it closes); the playbill's "RELACHE PAR INDISPOSITION.", the sign of the office in the
// passage du Soleil ("CABINET D'AFFAIRES." over its two lines), and the lines of verse the characters quote or declaim
// (Racine's "C'est Vénus tout entière à sa proie attachée.", the travestied line "Le fait-Paris n'est pas ce qu'un vain
// peuple pense.", the couplet ". . . . Cet esclave est venu, / Il a montré son ordre, et n'a rien obtenu."). Josépha's
// letter to the baronne ends on its formula set line by line ("…et se dit, comme toujours," / "»Madame la baronne," /
// "»Votre humble servante," / "»J. M.»"), kept so.
//
// Quotations: the print reports whole conversations inside one pair of « » in a paragraph of narration. It leaves two
// of them open at the end of their paragraph (Hortense's bargain with Bette over the proof of her lover, Josépha's
// interrupted "«Ma petite, veux-tu d'un monsieur de..."), as Wikisource's transcription of the 1874 printing does too:
// the passage that ends there closes it (a » recorded as its `closes`, or inside a passage that a fragment after it
// joined). The one place the print leaves out a closing mark inside a paragraph is mended (MARKS). Crevel's speech that
// Lisbeth reports in « » inside her own («Avec Valérie pour femme… Je suis un homme, moi!») is longer than a card, so
// where the passages it is cut into part, both quotations are closed and reopened ("» »", "« «").
//
// Sections: the novel has no parts of its own after the print's single heading, so its passages are cited by the stage
// of the story they fall in, the passages divided into five equal runs: Début, Première partie, Milieu, Dernière
// partie, Fin (TALE_STAGES.fr in scripts/lib/corpus-rules.mjs). The dedication opens the first.
//
// Grouping: the Comédie humaine reader of la-peau-de-chagrin.mjs, over the whole novel as one run: groupCut
// (scripts/lib/sources/long-sentences.mjs), which groups as groupProse does after cutting each sentence longer than a
// card at its clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a
// neighbour. Nothing of the novel is left out: the module throws if anything would be. Each passage is read back
// against the text character by character, which proves that nothing is lost, repeated or changed, and gives it the
// text's own whitespace.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { blockKey, blockParagraphs, byStage, checkQuotations, groupRun, quotationStats, workBlocks, workLines } from "./la-peau-de-chagrin.mjs";

const ID = "la-cousine-bette";
export const GUTENBERG = 74126;
export const SHA256 = "4577fdf72d767a6670452d789f9688db1af25b126fb197c6c69fa6dada61cefe";
const TITLE = "La Cousine Bette";

/** The novel's first line (the dedication's) and the heading of the second episode, which it ends before. */
export const RANGE = { start: "A DON MICHELE ANGELO CAJETANI, PRINCE DE TÉANO.", end: "DEUXIÈME ÉPISODE." };
/**
 * The plates, the transcribers' notes and the rows of asterisks in the novel, and the one erratum: the closing mark the
 * print leaves out after the conversation Hortense, her mother and Bette had about Bette's lover ("«Comment va ton
 * amoureux?… il est temps de prendre un bâton de vieillesse."), which Wikisource's validated transcription of the
 * Houssiaux printing of 1874 puts back in the same place (Page:Balzac - Œuvres complètes, éd. Houssiaux, 1874, tome
 * 17.djvu/45): without it, every conversation Bette reports after it in that paragraph would read as quoted inside it.
 */
const MARKS = { plates: 2, notes: 1, rows: 7, replacements: [["bâton de vieillesse. La cousine Bette", "bâton de vieillesse.» La cousine Bette", 1]] };
/** The headings over the novel, which go. */
export const HEADINGS = ["PREMIER ÉPISODE.\nLA COUSINE BETTE.", "PREMIÈRE PARTIE.\nLE PÈRE PRODIGUE."];
/**
 * The blocks read as lines of their own throughout: the close of Josépha's letter to the baronne, its last sentence
 * running into the formula on lines of their own ("…et se dit, comme toujours," / "»Madame la baronne," / "»Votre
 * humble servante," / "»J. M.»").
 */
const AS_LINES = new Set(["»La comédienne a tenu sa parole, et se dit, comme toujours,\n»Madame la baronne,", "»Votre humble servante,\n»J. M.»"]);
/** How many paragraphs reopen a quotation with «, and quotations inside another are too long to keep whole (carryQuotations). */
const QUOTATIONS = { reopened: 0, unclosed: 2, longNested: 1 };

/** The novel as its paragraphs, in reading order, the headings gone. */
export function paragraphsOf(body) {
  const blocks = workBlocks(workLines(body, RANGE, ID), MARKS, ID);
  const seen = new Set();
  const paragraphs = blocks.flatMap((block) => {
    const key = blockKey(block);
    if (HEADINGS.includes(key) || AS_LINES.has(key)) seen.add(key);
    return HEADINGS.includes(key) ? [] : blockParagraphs(block, { asLines: AS_LINES.has(key) });
  });
  for (const key of [...HEADINGS, ...AS_LINES]) if (!seen.has(key)) throw new Error(`${ID}: the block "${key.slice(0, 40)}" is not found`);
  return paragraphs;
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Cousin Bette",
  language: "fr",
  author: "Honoré de Balzac",
  category: "novels",
  // The book's year: a novel printed in a periodical before its book is dated by the book (Le Constitutionnel, 8 October
  // to 3 December 1846; in book form in 1847, the first volumes of Les Parens pauvres, Chlendowski and Pétion, 1847–1848:
  // Spoelberch de Lovenjoul, Histoire des œuvres de H. de Balzac, 1879, pp. 120–121).
  yearLabel: "1847",
  description: "Dans le Paris de la monarchie de Juillet, Lisbeth Fischer, la parente pauvre des Hulot, se venge de sa famille en livrant le baron, libertin sans frein, à la rapace Valérie Marneffe.",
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
