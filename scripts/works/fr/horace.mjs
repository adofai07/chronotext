// Horace, Pierre Corneille (1606–1684): the tragedy first staged in 1640 and printed in 1641 (Augustin Courbé), in
// the text of Corneille's last edition, "Le Théâtre de P. Corneille, revu et corrigé par l'auteur" (1682). `yearLabel`
// is the first printing's year.
//
// Source: Project Gutenberg #36011, "Œuvres de P. Corneille, Tome 03" (released 1 May 2011, prepared by Hélène de Mink,
// Carlo Traverso and the Online Distributed Proofreading Team from the BnF's page images), the volume Le Cid is read
// from, with the same reader (scripts/works/fr/le-cid.mjs, which says how the ebook's HTML and plain text are read,
// pinned and checked against each other).
//
// Edition: Ch. Marty-Laveaux, "Œuvres de P. Corneille", tome III (Hachette, Les Grands Écrivains de la France, 1862),
// which prints the text of 1682 in its spelling ("foiblesse", "desirée", "sacrilége", "pourroit"), the readings of the
// editions from 1641 in its notes: Corneille's final text, as for Le Cid and Cinna.
//
// Measured against the print: the archive.org copy of the volume (oeuvresdepcornei03corn), as for Le Cid. The ebook
// was collated word by word and mark by mark with fr.wikisource's transcription of the same edition (every page of the
// Examen and the play validated) and with archive.org's OCR of its copy, and every place where the ebook departs from
// the Wikisource text without the OCR on its side, or where the OCR reads another word, was read on the page image.
// Both files of the ebook depart from the print in five places (SPEC.corrections, each with its page), put right: a
// word ("quelque maux" for "quelques maux") and four marks ("pardonnable!" for "pardonnable?", a full stop for a
// comma and a colon for a full stop, and the "!" the ebook leaves out after "l'État et vous"): about 0.3 departures in
// 1,000 words. Page 300, read whole, has no departure. The transcribers mended the print's evident misprints, as
// their note says; their corrections stand.
//
// What is taken: Corneille's Examen (1660, printed before the play to 1682) and the five acts, from "C'est une
// croyance assez générale" to "En un même tombeau voie enfermer leurs corps.". Left out: Marty-Laveaux's notice, notes,
// variants and list of the editions he collated; the front matter Corneille printed only before 1660 and dropped from
// his final text, the dedication to Cardinal Richelieu (1641–1656) and the extract from Livy in Latin (1648–1656); the
// list of characters and the line on the place; the play's title, its act and scene headings, the cast lines and the
// lines that close the acts; and the stage directions, as in Le Cid, between speeches ("(Procule porte en sa main les
// trois épées des Curiaces.)") and after a speaker's name ("CAMILLE, blessée derrière le théâtre.").
//
// Cleaning, speakers, passages and sections as for Le Cid: French spacing on every line; the speakers in capitals as
// the print heads their speeches ("SABINE", "LE VIEIL HORACE", "TULLE"), the two scenes of one character (Sabine's
// "Prenons parti, mon âme", Camille's "Oui, je lui ferai voir") spoken by the name their cast line gives (`sole`);
// each scene grouped by groupPlayLines with its seams recorded, the Examen by groupSection, with the lines of Horace's
// Ars poetica it quotes set apart; nothing left out, and no passage ending on an abbreviation. Sections:
// "Examen", then "Acte I, scène I" to "Acte V, scène III".

import { corneilleBook } from "./le-cid.mjs";

const TITLE = "Horace";

/** The play in tome III, as readPlay and checkPlain read it (see readPlay in scripts/works/fr/le-cid.mjs). */
export const SPEC = {
  id: "horace",
  title: TITLE,
  volume: 3,
  heading: /^HORACE\b/,
  examenEnd: "LISTE DES ÉDITIONS",
  sole: { "Acte III, scène I": "SABINE", "Acte IV, scène IV": "CAMILLE" },
  // Where both files of the ebook depart from the print, read on the page images (tome III, the printed page).
  corrections: [
    ["Quoi! le manque de foi vous semble pardonnable!", "Quoi! le manque de foi vous semble pardonnable?"], // p. 289
    ["Et contre sa coutume, il ne put me déplaire.", "Et contre sa coutume, il ne put me déplaire,"], // p. 291
    ["trop d'art et de tendresse:", "trop d'art et de tendresse."], // p. 311
    ["Fortune, quelque maux", "Fortune, quelques maux"], // p. 314
    ["Pour avoir bien servi les siens, l'État et vous", "Pour avoir bien servi les siens, l'État et vous!"], // p. 352
  ],
};

export default {
  id: SPEC.id,
  title: TITLE,
  englishTitle: "Horace",
  language: "fr",
  author: "Pierre Corneille",
  category: "plays-epics",
  format: "play",
  joiner: "\n",
  yearLabel: "1641",
  description:
    "Rome et Albe remettent leur sort à trois frères chacune ; seul survivant, le jeune Horace tue les trois Curiaces, puis sa sœur Camille, fiancée de l'un d'eux, qui maudit Rome devant lui.",
  books: [corneilleBook(SPEC)],
};
