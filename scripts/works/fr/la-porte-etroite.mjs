// La Porte étroite, André Gide (La Nouvelle Revue française, 1909; Société du Mercure de France, 1909).
//
// Source: French Wikisource, "La Porte étroite" (ROOT, pinned at revision 13423440), whose table lists the nine pages
// of the text (PAGES), each pinned to its revision and read as MediaWiki renders it (novelPages in cheri.mjs, cached as
// .cache/web/fr/ws/parse-<revid>.json); the module checks that the table lists those pages, in that order. The pages
// transclude the scan "Gide - La Porte étroite, 1909.djvu", whose pages are all validated, proofread twice
// (checkQuality throws for any page below proofread); the headings and paragraphs taken are pinned by their digest
// (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails loudly.
//
// Edition: Société du Mercure de France, Paris, 1909, the first edition in book form, after the serial in La Nouvelle
// Revue française (February to April 1909).
//
// What is taken: the epigraph of the title page ("Efforcez-vous d'entrer par la porte étroite. Luc, XIII, 24.") and
// the dedication ("À M. A. G."), which the root page types as the print sets them (read on the scan's pages 5 and 7),
// then the eight chapters and Alissa's journal, from "D'autres en auraient pu faire un livre" to "Une servante entra
// qui apportait la lampe.". Left out: the title page's other lines, the publisher's list of the author's works, the
// table of contents (not part of the original work, as the page says) and Wikisource's header.
//
// Cleaning: as for Chéri (the reader of cheri.mjs): French spacing set on every paragraph and line, italics gone,
// raised letters inline, numerals the print sets in capitals read so ("Luc, XIII, 24", "IVe Cantique"). The
// transcription marks the print's misprints it corrects ({{corr}}): all are taken (MISPRINTS: "connaisant",
// "maintetenant", "outes", a full stop the print drops, and two lines the printer set in each other's place, "— Nous
// étions. Je t'attends à la porte du cimetière", page 166). The module throws on a correction it has not decided.
// Measured against the scan (whose text layer is too poor to collate word by word): pages read whole (60, 119, 194
// and 237 of the print) and the places the quotation checks led to differ from the text as built nowhere, so ERRATA is
// empty. One slip of the print's own is taken out: a guillemet that opens nothing, after the words Alissa recalls
// Jérôme crying to her (page 141, "fixe le but ! » « Puis enfin"; STRAY_MARKS).
//
// Lines set apart, as the print sets them: the letters' salutations and signatures, the dates over the letters and
// over the journal's entries, the lines of verse quoted in the text (Racine's hymns, Shakespeare, Dante), each a line
// of its own. Scene breaks: the asterism, the row of points after Alissa's last letter from Italy, the wider space the
// print leaves between two paragraphs of the narrative (a space of 1em as the transcription sets it; the narrower ones
// set the letters apart), and the space before each dated entry of the journal; the passage after each opens after a
// hard break (`breakBefore`), which no merge crosses. A letter's last words that run on into its signature ("Jusqu'à
// la fin je serai ton / Alissa.") stay with it.
//
// Quotations: the print opens a letter with « and closes it with », its paragraphs between, set in italics, opening
// with no mark; they carry the letter's quotation on. A speech the dash opens and the print carries on after a line it
// quotes with the guillemet de suite (Abel's "» Depuis longtemps…") is read as a quotation the guillemet reopens, and
// closed at its end, as today's typography sets it (QUOTATIONS, CLOSINGS).
//
// Sections: the epigraph and the dedication ("Épigraphe et dédicace"), then "Chapitre I" to "Chapitre VIII", as the
// print heads them with their numerals alone, and "Journal d'Alissa".
//
// Grouping: novelUnits from cheri.mjs, which groups each scene as madame-bovary.mjs's groupSection does (groupCut,
// cutting a sentence longer than a card at its clauses, then reading every passage back against the text, character
// by character), with the abbreviations the text uses (M., Mme, Mlle) given to the sentence rules.

import { NOVEL_ABBREVIATIONS, novelPages, novelSections, novelUnits } from "./cheri.mjs";

const ID = "la-porte-etroite";
const TITLE = "La Porte étroite";

/** The root page, whose table lists the pages of the text: [title, pinned revid]. */
export const ROOT = ["La Porte étroite", 13423440];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
const REVIDS = [12620838, 12620839, 12620841, 12620842, 12620843, 12620844, 12620845, 12620846];
/** The pages of the text, in order: [title, pinned revid, headings]. */
export const PAGES = [
  ...REVIDS.map((revid, i) => [`La Porte étroite/${i + 1}`, revid, [[ROMAN[i], `Chapitre ${ROMAN[i]}`]]]),
  ["La Porte étroite/9", 12620847, [["JOURNAL D’ALISSA", "Journal d’Alissa"]]],
];
/** The SHA-256 of the pages' headings and paragraphs as read (see novelSections in cheri.mjs). */
const PARAGRAPHS_SHA256 = "61e2ff6090b48afc2f34613e7bb876a96426183644dfc8daeec9a729902274cc";
/** The section of the epigraph and the dedication. */
export const FRONT = "Épigraphe et dédicace";

/** The print's misprints the transcription corrects, each [print, correction, times], with the scan pages. */
export const MISPRINTS = [
  ["m’apparaitre", "m’apparaître", 1], // page 84
  ["connaisant", "connaissant", 1], // page 84
  ["vacances", "vacances.", 1], // page 89
  ["maintetenant", "maintenant", 1], // page 110
  ["outes", "routes", 1], // page 134
  ["", ".", 1], // page 165
  ["— Nous étions. Je t’attends", "— Je t’attends.\n", 1], // page 166
  ["tne", "ne", 1], // page 167
  ["out", "tout", 1], // page 167
  ["’T is", "’Tis", 1], // page 173
  ["m’étonnais", "m’étonnai", 1], // page 174
  ["ou", "au", 1], // page 232
  ["N en", "N’en", 1], // page 235
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [];
/** Where the transcription departs from the scan, each read on the page image: [title, the transcription's words, the print's]. */
export const ERRATA = [];
/**
 * The print's own misprints in its marks, which the transcription keeps: [title, the text with the mark, without it].
 * A guillemet that opens nothing, after Jérôme's words Alissa recalls (page 141: "fixe le but ! » « Puis enfin").
 */
export const STRAY_MARKS = [["La Porte étroite/5", "fixe le but ! » « Puis enfin", "fixe le but ! » Puis enfin"]];

/** The paragraphs that carry on with the guillemet de suite a speech the dash opened, after a line it quotes. */
const SPEECHES = ["»\u202FCe matin, je crois", "»\u202FDepuis longtemps il me semblait", "»\u202FVoyons\u202F! tu ne vas pas", "»\u202FTu ne m’avais pas dit"];

/**
 * The print's quotations, read in today's way (novelUnits in cheri.mjs): the paragraphs of a letter after its first,
 * which the print sets in italics with no mark, carry its quotation on (`letters`), and so does the prose after a
 * stanza Alissa copies into hers (`continues`); a speech the dash opens and the print carries on with the guillemet de
 * suite after a line it quotes is open from that guillemet (`speeches`), and closed at its end (CLOSINGS); and a « that
 * opens Jérôme's words Alissa quotes at a paragraph's start, or a speech in a hymn she copies, opens a quotation inside
 * the letter's (`inner`).
 */
export const QUOTATIONS = {
  reopened: 0,
  letters: 51,
  continues: ["auxquels j’avoue que je préfère"],
  speeches: SPEECHES,
  inner: ["«\u202FS’il ne suffisait pas, ce ne serait pas le bonheur", "«\u202FEnfants des hommes, dit-elle"],
};

/**
 * The paragraphs that end inside quotations the print closes with one mark for two, or never closes (a speech carried
 * on with the guillemet de suite, which ends where the next reply opens), each given the closing marks it lacks:
 * [opening words, times].
 */
export const CLOSINGS = [
  ["Je lisais hier ces paroles de l’Internelle Consolacion", 1], // page 143: the letter and Alissa's thought in one »
  ...SPEECHES.map((words) => [words, 1]), // pages 65, 87–88, 88: each speech ends where the next reply or the narration opens
];

/** A date the journal sets over an entry: "24 mai.", "Lundi soir.", "16 septembre, 10 heures du soir.", "Aigues-Vives." */
export const ENTRY_DATE = /^(Aigues-Vives|(Lundi|Mardi|Mercredi|Jeudi|Vendredi|Samedi|Dimanche)( \d+ \p{L}+| soir)?|\d+(er)? (janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)(, .*)?)\.$/u;

/** The text as sections (see novelSections in cheri.mjs). */
export const sectionsOf = (rendered) =>
  novelSections(rendered, {
    id: ID,
    pages: PAGES,
    front: [
      { page: "root", label: FRONT, lines: ["Efforcez-vous d’entrer par la porte étroite.", "Luc, XIII, 24."] },
      { page: "root", label: FRONT, lines: ["À", "M. A. G."] },
    ],
    errata: [...ERRATA, ...STRAY_MARKS],
    closings: CLOSINGS,
    runOn: 1,
    misprints: MISPRINTS,
    printed: PRINTED,
    numerals: 2,
    breaks: 43,
    breakSpace: 1,
    entries: { sections: ["Journal d’Alissa"], date: ENTRY_DATE },
    dots: "break",
    sha256: PARAGRAPHS_SHA256,
  });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Strait Is the Gate",
  language: "fr",
  author: "André Gide",
  category: "novels",
  yearLabel: "1909",
  description: "Jérôme aime depuis l'enfance sa cousine Alissa, qui l'aime aussi mais se refuse à lui pour suivre la porte étroite de la sainteté, et meurt seule, laissant un journal où elle dit son combat.",
  books: [
    {
      title: TITLE,
      load: (helpers) => novelPages(helpers, { id: ID, root: ROOT, pages: PAGES }),
      units: (rendered, helpers) => {
        const units = novelUnits(sectionsOf(rendered), helpers, { id: ID, abbreviations: NOVEL_ABBREVIATIONS, quotations: QUOTATIONS });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
