// Cinna ou la Clémence d'Auguste, Pierre Corneille (1606–1684): the tragedy first staged in 1641 or 1642 and printed
// in 1643 (Toussaint Quinet), in the text of Corneille's last edition, "Le Théâtre de P. Corneille, revu et corrigé par
// l'auteur" (1682). `yearLabel` is the first printing's year.
//
// Source: Project Gutenberg #36011, "Œuvres de P. Corneille, Tome 03" (released 1 May 2011, prepared by Hélène de Mink,
// Carlo Traverso and the Online Distributed Proofreading Team from the BnF's page images), the volume Le Cid is read
// from, with the same reader (scripts/works/fr/le-cid.mjs, which says how the ebook's HTML and plain text are read,
// pinned and checked against each other). The HTML heads the third scene of the first act "SCÈNE" alone and sets a
// full stop after the heading of the sixth scene of the fourth, outside it (SPEC.slips); the plain text has
// "SCÈNE III." and "SCÈNE VI.".
//
// Edition: Ch. Marty-Laveaux, "Œuvres de P. Corneille", tome III (Hachette, Les Grands Écrivains de la France, 1862),
// which prints the text of 1682 in its spelling ("desirs", "connoître", "siége", "pourroit"), the readings of the
// editions from 1643 in its notes: Corneille's final text, as for Le Cid and Horace.
//
// Measured against the print: the archive.org copy of the volume (oeuvresdepcornei03corn), as for Le Cid. The ebook
// was collated word by word and mark by mark with fr.wikisource's transcription of the same edition ("Cinna ou la
// Clémence d'Auguste", every page validated) and with archive.org's OCR of its copy, and every place where the ebook
// departs from the Wikisource text without the OCR on its side, or where the OCR reads another word, was read on the
// page image. Both files of the ebook depart from the print in six places (SPEC.corrections, each with its page), put
// right: two spellings ("pourrait" and "brulât" for the print's "pourroit" and "brûlât") and four marks (a comma
// where the print sets a semicolon or a full stop, and the comma it leaves out before "Évandre"): about 0.4 departures
// in 1,000 words. Page 430, read whole, has no departure. The transcribers mended the print's evident misprints, as
// their note says; their corrections stand.
//
// What is taken: Corneille's Examen (1660, printed before the play to 1682) and the five acts, from "Ce poëme a tant
// d'illustres suffrages" to "Qu'Auguste a tout appris, et veut tout oublier.". Left out: Marty-Laveaux's notice, notes,
// variants and list of the editions he collated; the front matter Corneille printed only before 1660 and dropped from
// his final text, the dedication to Monsieur de Montoron and the extracts from Seneca, in Latin, and from Montaigne
// (1643–1656); the list of characters and the line on the place; the play's title, its act and scene headings, the
// cast lines and the lines that close the acts; and the stage directions between speeches, as in Le Cid ("(Il lui
// parle à l'oreille.)", "(Tous se retirent, à la réserve de Cinna et de Maxime.)").
//
// Cleaning, speakers, passages and sections as for Le Cid: French spacing on every line; the speakers in capitals as
// the print heads their speeches ("ÉMILIE", "AUGUSTE", "MAXIME", "LIVIE"), the four scenes of one character (Émilie's
// "Impatients desirs d'une illustre vengeance", Cinna's, Auguste's "Ciel, à qui voulez-vous désormais que je fie",
// Maxime's) spoken by the name their cast line gives (`sole`); each scene grouped by groupPlayLines with its seams
// recorded, the Examen, all prose, by groupSection; nothing left out, and no passage ending on an abbreviation.
// Sections: "Examen", then "Acte I, scène I" to "Acte V, scène III".

import { corneilleBook } from "./le-cid.mjs";

const TITLE = "Cinna ou la Clémence d'Auguste";

/** The play in tome III, as readPlay and checkPlain read it (see readPlay in scripts/works/fr/le-cid.mjs). */
export const SPEC = {
  id: "cinna",
  title: TITLE,
  volume: 3,
  heading: /^CINNA\b/,
  examenEnd: "LISTE DES ÉDITIONS",
  sole: { "Acte I, scène I": "ÉMILIE", "Acte III, scène III": "CINNA", "Acte IV, scène II": "AUGUSTE", "Acte IV, scène VI": "MAXIME" },
  // The HTML heads the third scene of the first act "SCÈNE" alone, and sets a full stop after the heading of the sixth
  // scene of the fourth, outside it; the plain text has "SCÈNE III." and "SCÈNE VI.".
  slips: [
    ["SCÈNE", "SCÈNE III."],
    [".", ""],
  ],
  // Where both files of the ebook depart from the print, read on the page images (tome III, the printed page).
  corrections: [
    ["Et sa tête à la main demandant son salaire,", "Et sa tête à la main demandant son salaire;"], // p. 393
    ["Le sais-tu bien Évandre?", "Le sais-tu bien, Évandre?"], // p. 397
    ["qui pourrait m'empêcher", "qui pourroit m'empêcher"], // p. 403
    ["De combattre un avis où vous semblez pencher,", "De combattre un avis où vous semblez pencher;"], // p. 404
    ["qu'il brulât pour moi", "qu'il brûlât pour moi"], // p. 454
    ["Fut un crime d'Octave, et non de l'Empereur,", "Fut un crime d'Octave, et non de l'Empereur."], // p. 456
  ],
};

export default {
  id: SPEC.id,
  title: TITLE,
  englishTitle: "Cinna",
  language: "fr",
  author: "Pierre Corneille",
  category: "plays-epics",
  format: "play",
  joiner: "\n",
  yearLabel: "1643",
  description:
    "Poussé par Émilie, qui veut venger son père, Cinna conspire avec Maxime contre l'empereur Auguste ; trahi et démasqué, il reçoit d'Auguste un pardon qui désarme les conjurés.",
  books: [corneilleBook(SPEC)],
};
