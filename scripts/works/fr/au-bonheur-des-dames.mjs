// Au Bonheur des Dames, Émile Zola (Gil Blas, 1882–1883; G. Charpentier, 1883).
//
// Source: French Wikisource, "Au bonheur des dames" (ROOT, pinned at revision 14112776), whose table lists the
// fourteen chapter pages (PAGES), each pinned to its revision and read as MediaWiki renders it (wsRenderedPages in
// scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module checks that the table
// lists those pages, in that order. The pages transclude the scan "Emile Zola - Au bonheur des dames.djvu" (BnF ark
// bpt6k2028627), whose 521 pages are all validated, proofread twice (checkQuality throws for any page below
// proofread); the headings and paragraphs taken are pinned by their digest (PARAGRAPHS_SHA256), so that a
// proofreader's later change to a scan page fails loudly.
//
// Edition: the Charpentier text, in a later printing of the first edition in book form (1883, after the serial in Gil
// Blas): the scan has no title page, and the index names the imprint "G. Charpentier et E. Fasquelle", which the firm's
// title pages carry from about 1890. The validated transcription is chosen over Project Gutenberg #16852, which names
// no edition.
//
// What is taken: the fourteen chapters, from "Denise était venue à pied de la gare Saint-Lazare" to "pour l’en
// ramener à son bras, toute-puissante.". The novel has no preface. Left out: the table of contents (not part of the
// original work, as the page says) and Wikisource's header.
//
// Cleaning: French spacing is set on every paragraph as it is read (frenchSpacing in scripts/lib/french-spacing.mjs:
// U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a dash, U+00A0 after one that opens
// a line or follows punctuation), since the rendering gives its no-break spaces as spaces. Italics go (the shop's sign,
// "Au Bonheur des Dames"), raised letters read inline ("Mouret et Cie"), and the transcription's accents on capitals
// stay ("À" where the print sets "A", as French typography sets them now). The transcription marks the print's
// misprints it corrects ({{corr}}): a corrected misprint is taken (MISPRINTS: a verb or a participle that does not
// agree, "la question passionnante qui les secouaient tous", "elle t’a demandé toute la nuit"); a correction that
// changes a spelling the print's day used is not, and the print's reading stays (PRINTED: "blanc crême", an older
// spelling still in use, which the print sets here and "crème" twice elsewhere). The module throws on a correction it
// has not decided. The transcription keys four of the dashes that open a line of dialogue as en dashes ("caisse ! –
// Vous répondez", "– Voulez-vous que je reste ?", "le lendemain : – Non, non"), against the em dash of every other:
// each is the print's em dash, as page 440 shows it (DIALOGUE_DASHES).
//
// Sections: "Chapitre I" to "Chapitre XIV".
//
// Grouping: groupSection from madame-bovary.mjs, chapter by chapter (no chapter has a scene break), as in germinal.mjs,
// whose reader of these transcriptions (renderedPages, zolaSections, zolaUnits) this module uses: each sentence longer
// than a card cut at its clauses, a fragment too short for a passage of its own joined to a neighbour, nothing left
// out, and every passage read back against the text, character by character. The only characters a passage may add
// are the guillemets grouping sets where it cuts a quotation, with their narrow no-break space (`opens`, `closes`).

import { renderedPages, zolaSections, zolaUnits } from "./germinal.mjs";

const ID = "au-bonheur-des-dames";
const TITLE = "Au Bonheur des Dames";

/** The root page, whose table lists the chapter pages: [title, pinned revid]. */
const ROOT = ["Au bonheur des dames", 14112776];
/** The chapter pages, in order: [subpage, pinned revid]. */
export const PAGES = [
  ["1", 13849245],
  ["2", 13516920],
  ["3", 13516918],
  ["4", 13516917],
  ["5", 13516916],
  ["6", 13516914],
  ["7", 13516913],
  ["8", 13516905],
  ["9", 13516906],
  ["10", 13516907],
  ["11", 13516908],
  ["12", 13516910],
  ["13", 13516911],
  ["14", 13516912],
];
/** The SHA-256 of the pages' headings and paragraphs as read (see zolaSections in germinal.mjs). */
const PARAGRAPHS_SHA256 = "67e8dca0ea565def2ac8bad3d110fa29fa2f1d5b7f7324e77b15a0540f995ac9";

/** The print's misprints the transcription corrects, each [print, correction, times], with the scan pages. */
export const MISPRINTS = [
  ["secouaient", "secouait", 1], // page 350: "la question passionnante qui les secouait tous"
  ["demandé", "demandée", 1], // page 437: "elle t’a demandée toute la nuit"
  ["volé", "volée", 1], // page 459: "Je t’ai volée, l’argent venait de toi"
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [
  ["crême", "crème", 1], // page 292: "blanc crême"
];

/** The en dashes the transcription keys for the em dash that opens a line of dialogue, each set as the print's —. */
const DIALOGUE_DASHES = 4;

/** The chapters as sections (see zolaSections), each en dash the em dash of a line of dialogue (DIALOGUE_DASHES). */
export const sectionsOf = (pages) => {
  const sections = zolaSections(pages, {
    id: ID,
    pages: PAGES,
    parts: [{ heading: null, label: null, chapters: PAGES.length }],
    misprints: MISPRINTS,
    printed: PRINTED,
    sha256: PARAGRAPHS_SHA256,
  });
  let dashes = 0;
  const out = sections.map((section) => ({
    ...section,
    paragraphs: section.paragraphs.map((paragraph) => ({ ...paragraph, text: paragraph.text.replace(/–/g, () => (dashes++, "—")) })),
  }));
  if (dashes !== DIALOGUE_DASHES) throw new Error(`${ID}: ${dashes} en dashes, not ${DIALOGUE_DASHES}`);
  return out;
};

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Ladies' Paradise",
  language: "fr",
  author: "Émile Zola",
  category: "novels",
  yearLabel: "1883",
  description: "Arrivée de Valognes avec ses deux frères, Denise Baudu devient vendeuse au Bonheur des Dames, le grand magasin d'Octave Mouret qui ruine le petit commerce du quartier, et finit par accepter la main de son patron.",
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
