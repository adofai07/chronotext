// La Débâcle, Émile Zola (La Vie populaire, 1892; G. Charpentier et E. Fasquelle, 1892).
//
// Source: French Wikisource, "La Débâcle" (ROOT, pinned at revision 13517055), whose table lists the twenty-four
// chapter pages (PAGES), each pinned to its revision and read as MediaWiki renders it (wsRenderedPages in
// scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module checks that the table
// lists those pages, in that order. The pages transclude the scan "Zola - La Débâcle.djvu" (BnF ark bpt6k645832),
// whose 635 pages are all validated, proofread twice (checkQuality throws for any page below proofread); the headings
// and paragraphs taken are pinned by their digest (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan
// page fails loudly.
//
// Edition: G. Charpentier et E. Fasquelle, Paris, 1892, the first edition in book form, after the serial in La Vie
// populaire. Zola did not revise the text later, so it is also his final text. The validated transcription is chosen
// over Project Gutenberg #17831, from Ebooks libres et gratuits, which names no edition.
//
// What is taken: the three parts and their twenty-four chapters, from "À deux kilomètres de Mulhouse, vers le Rhin" to
// "de toute une France à refaire.". The novel has no preface. Left out: the "FIN" that closes the print, the table of
// contents (not part of the original work, as the page says) and Wikisource's header.
//
// Cleaning: French spacing is set on every paragraph as it is read (frenchSpacing in scripts/lib/french-spacing.mjs:
// U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a dash, U+00A0 after one that opens
// a line or follows punctuation), since the rendering gives its no-break spaces as spaces. Italics go (the Latin the
// old bailiff quotes), raised letters read inline ("le 106e", "le 1er corps", "la 1re division"), and the
// transcription's accents on capitals stay ("À" where the print sets "A", as French typography sets them now). A Roman
// numeral the transcription sets in capitals by its style, often typed in lower case, is read in capitals, as the print
// sets it ("Napoléon III", "la IVe armée", "le XIe corps"; printedCase in la-bete-humaine.mjs). The transcription marks
// the print's misprints it corrects ({{corr}}): a corrected misprint is taken (MISPRINTS: the captain's name, which the
// print sets "Beaudoin" everywhere else, and the numeral over the eighth chapter of the second part, which the print
// sets "VII"); a correction that changes a form French uses is not, and the print's reading stays (PRINTED: "les
// bruits errants, le souffle de la défaite peut-être venait de tirer", the verb agreeing with the last of the subjects
// that build to it, as Gutenberg's text has it too). The module throws on a correction it has not decided.
//
// Errata: the transcription was collated word by word with two witnesses, the scan's own text layer (the BnF's OCR, in
// the DjVu file) and Gutenberg #17831 (a modernised text of no named edition), and the places where both read otherwise
// were read on the page image: the transcription follows the print there ("malechance", "l'insolence aggressive",
// "se réflétaient", "les côteaux", "névrosité", "le Chêne-Populeux" are the print's), but for one place, where the
// print's reading is restored (ERRATA: "la 1re division", which the transcription sets "1er").
//
// Sections: each chapter, cited as French cites the novel, "Première partie, chapitre I" to "Troisième partie,
// chapitre VIII". The module checks the parts and chapters in order against the headings (PARTS).
//
// Grouping: groupSection from madame-bovary.mjs, chapter by chapter (no chapter has a scene break), through the reader
// la-bete-humaine.mjs gives the Zola novels it reads from fr.wikisource (zolaPages, zolaChapters, zolaUnits): each
// sentence longer than a card cut at its clauses, after a comma where no ; or : will do, a fragment too short for a
// passage of its own joined to a neighbour, nothing left out, and every passage read back against the text, character
// by character, which proves that nothing is lost, repeated or changed. The only characters a passage may add are the
// guillemets grouping sets where it cuts a quotation, with their narrow no-break space, recorded as its `opens` and
// `closes`.

import { zolaChapters, zolaPages, zolaUnits } from "./la-bete-humaine.mjs";

const ID = "la-debacle";
const TITLE = "La Débâcle";

/** The root page, whose table lists the chapter pages: [title, pinned revid]. */
const ROOT = ["La Débâcle", 13517055];
/** The chapter pages, in order: [subpage, pinned revid]. */
export const PAGES = [
  ["Partie 1/Chapitre I", 13517057],
  ["Partie 1/Chapitre II", 13517058],
  ["Partie 1/Chapitre III", 13517061],
  ["Partie 1/Chapitre IV", 13517062],
  ["Partie 1/Chapitre V", 13517064],
  ["Partie 1/Chapitre VI", 13517065],
  ["Partie 1/Chapitre VII", 13517067],
  ["Partie 1/Chapitre VIII", 13517069],
  ["Partie 2/Chapitre I", 13517070],
  ["Partie 2/Chapitre II", 13517071],
  ["Partie 2/Chapitre III", 13517072],
  ["Partie 2/Chapitre IV", 13517073],
  ["Partie 2/Chapitre V", 13517074],
  ["Partie 2/Chapitre VI", 13517075],
  ["Partie 2/Chapitre VII", 13517076],
  ["Partie 2/Chapitre VIII", 13517077],
  ["Partie 3/Chapitre I", 13517079],
  ["Partie 3/Chapitre II", 13517080],
  ["Partie 3/Chapitre III", 13517081],
  ["Partie 3/Chapitre IV", 13517084],
  ["Partie 3/Chapitre V", 13517085],
  ["Partie 3/Chapitre VI", 13517086],
  ["Partie 3/Chapitre VII", 13517087],
  ["Partie 3/Chapitre VIII", 13517088],
];
/** The SHA-256 of the pages' headings and paragraphs as read (see zolaChapters in la-bete-humaine.mjs). */
const PARAGRAPHS_SHA256 = "2a2c24e967b5301739979f05016fb1f80e6ddd69bfdf44a615e5b0bbdd1be8c0";

/** The parts: their headings as printed, their labels and how many chapters each has. */
const PARTS = [
  ["PREMIÈRE PARTIE", "Première partie", 8],
  ["DEUXIÈME PARTIE", "Deuxième partie", 8],
  ["TROISIÈME PARTIE", "Troisième partie", 8],
].map(([heading, label, chapters]) => ({ heading, label, chapters }));

/** The print's misprints the transcription corrects, each [print, correction, times], with its scan page. */
export const MISPRINTS = [
  ["Beaudouin", "Beaudoin", 1], // scan page 22: "— C’est vous, Beaudoin ?", the captain's name everywhere else
  ["VII", "VIII", 1], // scan page 379: the numeral over the second part's eighth chapter
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [
  ["venait", "venaient", 1], // scan page 23: "les bruits errants, le souffle de la défaite peut-être venait de tirer de son dur sommeil"
];
/**
 * Where the transcription departs from the scan, read on the page image of the scan page given: [subpage, the
 * transcription's words, the print's] (see corrected in la-bete-humaine.mjs).
 */
export const ERRATA = [
  ["Partie 1/Chapitre VI", "la 1er division, qui escortait", "la 1re division, qui escortait"], // scan page 146
];

/** The chapters as sections (see zolaChapters in la-bete-humaine.mjs). */
export const sectionsOf = (pages) =>
  zolaChapters(pages, {
    id: ID,
    pages: PAGES,
    parts: PARTS,
    errata: ERRATA,
    numerals: 26,
    centred: 1,
    misprints: MISPRINTS,
    printed: PRINTED,
    end: "FIN",
    sha256: PARAGRAPHS_SHA256,
  });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Debacle",
  language: "fr",
  author: "Émile Zola",
  category: "novels",
  yearLabel: "1892",
  description: "Du camp de Mulhouse au désastre de Sedan, puis à la Commune, le caporal Jean Macquart et le volontaire Maurice Levasseur traversent ensemble la guerre de 1870, jusqu'à ce que Jean, dans l'armée de Versailles, blesse à mort son ami sur une barricade.",
  books: [
    {
      title: TITLE,
      load: (helpers) => zolaPages(helpers, { id: ID, root: ROOT, pages: PAGES }),
      units: (pages, helpers) => {
        const units = zolaUnits(sectionsOf(pages), helpers, { id: ID });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
