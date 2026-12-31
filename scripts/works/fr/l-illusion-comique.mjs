// L'Illusion comique, Pierre Corneille (1606–1684): the comedy first staged in 1636 and printed in 1639 (François
// Targa), in the text of Corneille's last edition, "Le Théâtre de P. Corneille, revu et corrigé par l'auteur" (1682),
// which titles it "L'Illusion", as every edition does from 1660; the work is listed under the title of its first
// edition, by which it is known. `yearLabel` is the first printing's year.
//
// Source: Project Gutenberg #34445, "Œuvres de P. Corneille, Tome 02" (prepared by Hélène de Mink, Carlo Traverso and
// the Online Distributed Proofreading Team from the BnF's page images), read with the reader of Le Cid
// (scripts/works/fr/le-cid.mjs, which says how the ebook's HTML and plain text are read, pinned and checked against
// each other). The HTML departs from its own plain text, and from the print, in four places, where it drops a letter
// or a mark ("inéga," and "riva." for "inégal," and "rival.", a question mark) or sets the full stop of "Elle a sauvé
// Clindor." after its paragraph (SPEC.errata, SPEC.slips); the plain text has the print's reading, and the reading is
// put right before the two are compared.
//
// Edition: Ch. Marty-Laveaux, "Œuvres de P. Corneille", tome II (Hachette, Les Grands Écrivains de la France, 1862),
// which prints the text of 1682 in its spelling ("paroît", "connoissant", "desir", "étoit"), the readings of the
// editions from 1639 in its notes, as tome III does for Le Cid; the text revised in 1660 and kept to 1682 is
// Corneille's final one, as for the other three plays of his in the catalog.
//
// Measured against the print: the archive.org copy of the volume (oeuvresdepcornei02corn, from the University of
// Ottawa). The ebook was collated word by word and mark by mark with fr.wikisource's transcription of the same edition
// ("L'Illusion (Corneille)", every page proofread) and with archive.org's OCR of its copy, and every place where the
// ebook departs from the Wikisource text without the OCR on its side, or where the OCR reads another word, was read on
// the page image. Both files of the ebook depart from the print in twelve places (SPEC.corrections, each with its
// page), put right: words ("sur mon âme" for "sur son âme", "pour moi" for "par moi", "incidents" for "accidents",
// "soupir" for "soupirs", "Ils suffit" for "Il suffit"), a spelling the transcription modernised ("connaissant" for
// "connoissant") and six marks (a comma, a semicolon or a colon for the print's colon, semicolon or full stop, and the
// "!" it leaves out after "Ah! l'impudence"): about 0.8 departures in 1,000 words. Where the ebook and the Wikisource
// text agree and the OCR alone reads another mark, twelve places read on the page images had the ebook's mark every
// time; page 455, read whole, has no departure. The transcribers mended the print's evident misprints, as their note
// says; their corrections stand.
//
// What is taken: Corneille's Examen (1660, printed before the play to 1682), with the two lines of Horace's Ars poetica
// it quotes, and the five acts, from "Je dirai peu de chose de cette pièce" to "Mon âme en gardera l'éternel
// souvenir.". Left out: Marty-Laveaux's notice, notes and variants and his "Complément des variantes"; the dedication
// "A Mademoiselle M. F. D. R.", which Corneille printed only before 1660 and dropped from his final text; the list of
// characters and "La scène est en Touraine, en une campagne proche de la grotte du Magicien"; the play's title, its
// act and scene headings, the cast lines and the lines that close the acts; and the stage directions, as in Le Cid,
// between speeches ("(Ici on rabaisse une toile qui couvre le jardin…)") and after a speaker's name ("MATAMORE, à
// Clindor.", "MATAMORE le tire à un coin du théâtre.").
//
// Cleaning, speakers, passages and sections as for Le Cid: French spacing on every line; the speakers in capitals as
// the print heads their speeches ("PRIDAMANT", "ALCANDRE", "MATAMORE", "LE GEÔLIER"; in the fifth act the actors
// playing the tragedy are headed by their own names, "ISABELLE", "LYSE", "CLINDOR", as the print heads them), the
// seven scenes of one character spoken by the name their cast line gives (`sole`); each scene grouped by
// groupPlayLines with its seams recorded, the Examen by groupSection; nothing left out, and no passage ending on an
// abbreviation. Sections: "Examen", then "Acte I, scène I" to "Acte V, scène V".

import { corneilleBook } from "./le-cid.mjs";

const TITLE = "L'Illusion comique";

/** The play in tome II, as readPlay and checkPlain read it (see readPlay in scripts/works/fr/le-cid.mjs). */
export const SPEC = {
  id: "l-illusion-comique",
  title: TITLE,
  volume: 2,
  heading: /^L'ILLUSION$/,
  examenEnd: "ACTEURS.",
  sole: {
    "Acte II, scène IX": "LYSE",
    "Acte III, scène II": "GÉRONTE",
    "Acte III, scène VI": "LYSE",
    "Acte III, scène VII": "MATAMORE",
    "Acte IV, scène I": "ISABELLE",
    "Acte IV, scène III": "LYSE",
    "Acte IV, scène VII": "CLINDOR",
  },
  // The HTML sets the full stop that ends Lyse's "Elle a sauvé Clindor." after the paragraph, as one of its own.
  slips: [[".", ""]],
  // Where the HTML departs from its own plain text and from the print (tome II, the printed page).
  errata: [
    ["Moi de qui tous les rois briguent les bonnes grâces", "Moi de qui tous les rois briguent les bonnes grâces?"], // p. 472
    ["n'est pas fort inéga,", "n'est pas fort inégal,"], // p. 481
    ["je vaux bien mon riva.", "je vaux bien mon rival."], // p. 481
    ["Elle a sauvé Clindor", "Elle a sauvé Clindor."], // p. 490
  ],
  // Where both files of the ebook depart from the print, read on the page images (tome II, the printed page).
  corrections: [
    ["Ce soir, si bon lui semble,", "Ce soir, si bon lui semble."], // p. 442
    ["Je les sais, je les crois, que voulez-vous de plus?", "Je les sais, je les crois: que voulez-vous de plus?"], // p. 459
    ["Ah! l'impudence", "Ah! l'impudence!"], // p. 464
    ["Apaisez vos soupir et", "Apaisez vos soupirs et"], // p. 467
    ["Par là j'ai sur mon âme assuré mon empire", "Par là j'ai sur son âme assuré mon empire"], // p. 492
    ["Et vous mande pour moi qu'environ à minuit", "Et vous mande par moi qu'environ à minuit"], // p. 493
    ["tout propre à l'éveiller;", "tout propre à l'éveiller:"], // p. 494
    ["Adieu donc; je te laisse,", "Adieu donc: je te laisse,"], // p. 494
    ["Ils suffit d'avoir vu", "Il suffit d'avoir vu"], // p. 506
    ["C'est en ces incidents manquer d'affection", "C'est en ces accidents manquer d'affection"], // p. 514
    ["et ce n'étoit que feinte:", "et ce n'étoit que feinte;"], // p. 521
    ["ne la connaissant pas", "ne la connoissant pas"], // p. 522
  ],
};

export default {
  id: SPEC.id,
  title: TITLE,
  englishTitle: "The Comic Illusion",
  language: "fr",
  author: "Pierre Corneille",
  category: "plays-epics",
  format: "play",
  joiner: "\n",
  yearLabel: "1639",
  description:
    "Dans la grotte du magicien Alcandre, Pridamant, qui cherche son fils Clindor, voit les aventures du jeune homme auprès du capitan Matamore et d'Isabelle, puis sa mort, avant de découvrir qu'il regardait des comédiens jouer une tragédie.",
  books: [corneilleBook(SPEC)],
};
