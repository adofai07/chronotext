// Nana, Émile Zola (Le Voltaire, 1879–1880; G. Charpentier, 1880).
//
// Source: French Wikisource, "Nana" (ROOT, pinned at revision 13945778), whose table lists the fourteen chapter pages
// (PAGES), each pinned to its revision and read as MediaWiki renders it (wsRenderedPages in
// scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module checks that the table
// lists those pages, in that order. The pages transclude the scan "Zola - Nana.djvu" (BnF ark bpt6k80468b), whose 524
// pages are all validated, proofread twice (checkQuality throws for any page below proofread); the headings and
// paragraphs taken are pinned by their digest (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page
// fails loudly.
//
// Edition: G. Charpentier, Paris, 1881, a printing of the first edition in book form (1880), after the serial in Le
// Voltaire. The validated transcription is chosen over Project Gutenberg #5250, which one volunteer made from OCR
// without a second reading.
//
// What is taken: the fourteen chapters, from "À neuf heures, la salle du théâtre des Variétés" to "À Berlin ! à
// Berlin ! à Berlin !". The novel has no preface. Left out: the table of contents (not part of the original work, as
// the page says) and Wikisource's header.
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), since the rendering gives its no-break spaces as
// spaces. Italics go (the titles of the plays, "la Blonde Vénus", "la Petite Duchesse"), raised letters read inline
// ("Napoléon Ier"), and the transcription's accents on capitals stay ("À" where the print sets "A", as French
// typography sets them now). The transcription marks the print's misprints it corrects ({{corr}}): a corrected
// misprint is taken (MISPRINTS: "slale", "bon mal mal an", "prit" for the subjunctive "prît"); a correction that
// changes a spelling the print's day used is not, and the print's reading stays (PRINTED: "gigotter", as the
// dictionaries of its day spell it). The module throws on a correction it has not decided.
//
// Lines set apart: the two lines of Nana's song in the Blonde Vénus that the print centres ("Lorsque Vénus rôde le
// soir…", "À minuit, c’est Vénus qui passe…"), each on a line of its own, the prose after it starting a line again.
//
// Sections: "Chapitre I" to "Chapitre XIV".
//
// Grouping: groupSection from madame-bovary.mjs, chapter by chapter (no chapter has a scene break), as in germinal.mjs,
// whose reader of these transcriptions (renderedPages, zolaSections, zolaUnits) this module uses: each sentence longer
// than a card cut at its clauses, a fragment too short for a passage of its own joined to a neighbour, nothing left
// out, and every passage read back against the text, character by character. The only characters a passage may add
// are the guillemets grouping sets where it cuts a quotation, with their narrow no-break space (`opens`, `closes`).

import { renderedPages, zolaSections, zolaUnits } from "./germinal.mjs";

const ID = "nana";
const TITLE = "Nana";

/** The root page, whose table lists the chapter pages: [title, pinned revid]. */
const ROOT = ["Nana", 13945778];
/** The chapter pages, in order: [subpage, pinned revid]. */
export const PAGES = [
  ["Chapitre 1", 12307490],
  ["Chapitre 2", 12307491],
  ["Chapitre 3", 12307492],
  ["Chapitre 4", 12307493],
  ["Chapitre 5", 12307494],
  ["Chapitre 6", 12307496],
  ["Chapitre 7", 12307497],
  ["Chapitre 8", 12307498],
  ["Chapitre 9", 12307499],
  ["Chapitre 10", 12307501],
  ["Chapitre 11", 12307502],
  ["Chapitre 12", 12307503],
  ["Chapitre 13", 12307504],
  ["Chapitre 14", 12307505],
];
/** The SHA-256 of the pages' headings and paragraphs as read (see zolaSections in germinal.mjs). */
const PARAGRAPHS_SHA256 = "4b3f59222f54ddbf033fd749afbfffde47c13bc27ac9c51c3bfce7e3c5432de6";

/** The print's misprints the transcription corrects, each [print, correction, times], with the scan pages. */
export const MISPRINTS = [
  ["bon mal", "bon an", 1], // page 70: "bon mal mal an"
  ["prit", "prît", 1], // page 74: "sans que Fauchery prît la peine"
  ["slale", "salle", 1], // page 150
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [
  ["gigotter", "gigoter", 1], // page 203: the spelling of the print's day (Soulice, Petit dictionnaire de la langue française, 1860)
];
/** The lines of Nana's song the print centres, in chapter I. */
export const CENTRED = ["Lorsque Vénus rôde le soir…", "À minuit, c’est Vénus qui passe…"];

/** The chapters as sections (see zolaSections). */
export const sectionsOf = (pages) =>
  zolaSections(pages, {
    id: ID,
    pages: PAGES,
    parts: [{ heading: null, label: null, chapters: PAGES.length }],
    misprints: MISPRINTS,
    printed: PRINTED,
    centred: CENTRED,
    sha256: PARAGRAPHS_SHA256,
  });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Nana",
  language: "fr",
  author: "Émile Zola",
  category: "novels",
  yearLabel: "1880",
  description: "Révélée dans la Blonde Vénus au théâtre des Variétés, Nana, la fille de Gervaise, devient la courtisane qui ruine le comte Muffat et ses amants, avant de mourir de la petite vérole à la veille de la guerre de 1870.",
  books: [
    {
      title: TITLE,
      load: (helpers) => renderedPages(helpers, { id: ID, root: ROOT, pages: PAGES }),
      units: (pages, helpers) => {
        const units = zolaUnits(sectionsOf(pages), helpers, { id: ID });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
