// Les Rêveries du promeneur solitaire, Jean-Jacques Rousseau (written 1776–1778, left unfinished at his death; first
// published in the Collection complète des œuvres de J.-J. Rousseau, Geneva, 1782).
//
// Source: Project Gutenberg #65434, "Les Rêveries du Promeneur Solitaire" (released 24 May 2021, updated 18 October
// 2024, produced by Laura Natal Rodrigues at Free Literature from HathiTrust's page images), the file fetchText caches
// as .cache/gutenberg/65434.txt, pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). Its title
// page reads "Les Rêveries du promeneur solitaire, par J.-J. Rousseau … Paris, Librairie des Bibliophiles … M DCCC
// LXXXII": Jouaust's printing of 1882 in the Petits Chefs-d'œuvre, which keeps the eighteenth century's spelling
// ("paroît", "sentimens", "étoit"). Edition: a proofread transcription of the whole text; fr.wikisource's text of the
// 1782 first edition (Livre:Rousseau - Collection complète des œuvres t10.djvu) is mostly unproofread, so it cannot be
// the source, and no other proofread text was found. The transcription gives œ as the print does.
//
// What is taken: the ten Promenades, from "Me voici donc seul sur la terre" to the dots on which the tenth, unfinished,
// breaks off ("l'assistance que j'en avois reçue. . . ."). Left out: the title pages, the table, the publisher's "Note
// de l'éditeur", the half-title over the text, the "Sommaires des promenades" the publisher sets after it (a summary of
// each Promenade, in the manner of a contents page) and the figures (the print's headpieces and tailpieces,
// "[Figure 01]" to "[Figure 24]"). Nothing of Rousseau's is left out: the print has no notes.
//
// The transcription was read against the print: archive.org holds a scan of the same printing
// (lesrveriesdupr00rous, from the University of Ottawa's copy), and its own OCR (ABBYY) was aligned with the
// transcription word by word; every place where the two read differently, but for the scan OCR's plain misreadings, was
// read on the page image. The transcription keeps slips of the kind OCR leaves, 37 in its 40,700 words, all put
// right here (ERRATA, each read on the page image): three specks on the page read as apostrophes ("sur ceux 'que"), a
// word it drops ("n'ayant plus de frère", the very first line, set
// beside the decorated initial; "dépendu de nous"), a "y" it adds three times ("sans nuire", "ce qu'ils croient
// eux-mêmes", "je pusse vraiment"), misread words ("nuls" twice for its "nuis", "l'île" for "Pile", "méchans" for
// "médians", "et qui" for "t qui", "Je mourois" for "mourrois", "Magnanima" for "Magnanime"), and the print's
// spelling where the transcription modernises it: "présentoient", "différens", "boulevart", "devoient" twice, and
// "ame", which the print sets without its circumflex seventeen times (and as "âme" elsewhere, which stays). Eight
// pages drawn at random (1,765 words) were then read whole on the page images: they hold no other difference.
//
// Cleaning, typography only: the transcription's _underscores_ for italics go, and its "--" is the dash the print sets
// (—); French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash), in place of the transcription's unspaced marks and of the dashes it runs together with the words on either
// side. The asterisks of a name the print leaves out ("M***", "Mme ***", "M. F***", "la dame ***") are Rousseau's and
// stay.
//
// Lines set apart, as the print sets them: the line of Solon's that heads the third Promenade ("Je deviens vieux en
// apprenant toujours."), Tasso's two lines in the fourth ("Magnanima menzogna! or quando è il vero…") and the
// Lacedaemonians' two in the ninth ("Nous avons été jadis / Jeunes, vaillans et hardis."), each line on a line of its
// own and the prose after them starting a line again. The billet to Mme *** in the second, set in italics in a
// paragraph of its own, is prose. The transcription leaves two blank lines around each of these where it leaves one
// between paragraphs, and two between a heading and the text: the print has no scene breaks inside a Promenade, so the
// blank lines are read as one wherever they run to more.
//
// Sections: the ten Promenades, as the print heads them: "Première promenade", "Seconde promenade" … "Dixième
// promenade".
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per Promenade, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour.
// Nothing of the work is left out: the module throws if anything would be, and each passage is read back against the
// text, character by character, which proves that nothing is lost, repeated or changed. The only characters a passage
// may add are the guillemets grouping sets where it cuts a quotation, with their narrow no-break space, recorded as its
// `opens` and `closes`.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { carriedSections, groupSection, readWork } from "./madame-bovary.mjs";

const ID = "les-reveries-du-promeneur-solitaire";
const GUTENBERG = 65434;
const SHA256 = "3d5ceae147ce6ded85cd361d67a6831178801519625c631293e90a93af3bf6fd";
const TITLE = "Les Rêveries du promeneur solitaire";

/** The Promenades: the heading the print sets over each, and the label it is cited by. */
export const PROMENADES = ["Première", "Seconde", "Troisième", "Quatrième", "Cinquième", "Sixième", "Septième", "Huitième", "Neuvième", "Dixième"].map(
  (ordinal) => ({ heading: `${ordinal.toUpperCase()} PROMENADE`, label: `${ordinal} promenade` }),
);
/** The print's figures (headpieces and tailpieces), as the transcription marks them. */
const FIGURE = /^\[Figure \d\d\]$/gm;
/** How many figures the file marks, from the title page's to the last. */
const FIGURES = 24;
/** The blocks the print sets apart as verse, by their first line as transcribed (after ERRATA). */
const SET_APART = new Map([
  ["Je deviens vieux en apprenant toujours.", "verse"],
  ["_Magnanima menzogna! or quando è il vero", "verse"],
  ["Nous avons été jadis", "verse"],
]);
/**
 * The transcription's slips, each read on the page image of archive.org's scan of the printing (see the header), as
 * [the transcription's text, the print's, how many times], applied to the file first.
 */
export const ERRATA = [
  // Words the transcription drops or adds.
  ["n'ayant de frère", "n'ayant plus de frère", 1],
  ["dépendu nous\nd'éviter", "dépendu de nous\nd'éviter", 1],
  ["agir sans y nuire", "agir sans nuire", 1],
  ["ce qu'ils croient y eux-mêmes", "ce qu'ils croient eux-mêmes", 1],
  ["je pusse y vraiment", "je pusse vraiment", 1],
  // Misread words.
  ["désormais nuis pour moi", "désormais nuls pour moi", 1],
  ["être\nnuis pour moi", "être\nnuls pour moi", 1],
  ["borde\nPile dans", "borde\nl'île dans", 1],
  ["atteintes des médians.", "atteintes des méchans.", 1],
  ["délicieuses, t qui", "délicieuses, et qui", 1],
  ["Je mourrois d'envie", "Je mourois d'envie", 1],
  ["_Magnanime menzogna!", "_Magnanima menzogna!", 1],
  // Specks on the page that the transcription reads as apostrophes.
  ["sur ceux 'que j'éprouve", "sur ceux que j'éprouve", 1],
  ["d'autant 'plus violente", "d'autant plus violente", 1],
  ["tranquillement 'que je", "tranquillement que je", 1],
  // The print's spelling, which the transcription modernises.
  ["se présentaient", "se présentoient", 1],
  ["principes si differens", "principes si différens", 1],
  ["jusqu'au boulevard pour me rappeler", "jusqu'au boulevart pour me rappeler", 1],
  ["qui les dévoient suivre", "qui les devoient suivre", 1],
  ["inexplicables, dévoient être", "inexplicables, devoient être", 1],
  // "ame", as the print sets it in these seventeen places.
  ...[
    "cruel à mon âme sens",
    "tenoit mon âme dans",
    "converser avec mon âme, pui",
    "corps,\nmon âme est",
    "modifications\nde mon âme et",
    "baromètre à mon âme, et",
    "qu'avec mon âme. Si",
    "habituel de mon âme\ndans",
    "degrés; mon âme ne",
    "infortunée, l'âme enco",
    "mouvemens de mon âme dès",
    "éternel de mon âme pour",
    "pour une âme fièr",
    "pas plus mon âme qu'u",
    "détresse,\nmon âme affa",
    "d'orner mon âme d'un",
    "affections. Mon âme expa",
  ].map((printed) => [printed, printed.replace("âme", "ame"), 1]),
];
/** Paragraphs that reopen with « a quotation the one before leaves open: none in this text. */
const REOPENED = 0;

/**
 * The work as [label, paragraphs] in reading order: the ten Promenades, between the heading of the first and the
 * publisher's "Sommaires des promenades" after the last. Throws unless the file holds the figures it should.
 */
export function sectionsOf(text) {
  const figures = text.match(FIGURE) ?? [];
  if (figures.length !== FIGURES) throw new Error(`${ID}: ${figures.length} figures in Gutenberg #${GUTENBERG}, not ${FIGURES}`);
  // The figures go, and runs of blank lines are read as one (see the header: the print has no scene breaks).
  const laid = text
    .replace(/\r\n?/g, "\n")
    .replace(FIGURE, "")
    .replace(/\n[ \t]*(?:\n[ \t]*){2,}/g, "\n\n");
  const sections = readWork(laid, {
    id: ID,
    volume: `Gutenberg #${GUTENBERG}`,
    headings: PROMENADES.map(({ heading, label }) => ({ lines: [heading], label })),
    end: ["SOMMAIRES", "DES PROMENADES"],
    setApart: SET_APART,
    errata: ERRATA,
  });
  return carriedSections(sections, { id: ID, reopened: REOPENED }).map(({ label, paragraphs }) => [label, paragraphs]);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Reveries of the Solitary Walker",
  language: "fr",
  author: "Jean-Jacques Rousseau",
  category: "memoirs-letters",
  yearLabel: "1782 / 1882",
  description:
    "Seul et se croyant proscrit de tous, Rousseau converse avec son âme en dix promenades, de sa chute à Ménilmontant et du mensonge qui perdit Marion à l'île de Saint-Pierre, à la botanique et au souvenir de Mme de Warens.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = sectionsOf(text).flatMap(([section, paragraphs]) => groupSection(paragraphs, helpers, { id: ID, section }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
