// L'Ingénu, Voltaire (1767).
//
// Source: French Wikisource, "L’Ingénu" (ROOT, pinned at revision 12770982), whose table lists the twenty chapter pages
// (PAGES), each pinned to its revision and read as MediaWiki renders it (wsRenderedPages, cached as
// .cache/web/fr/ws/parse-<revid>.json); the module checks that the table lists those pages, in that order. The pages
// transclude the scan "Voltaire - Œuvres complètes Garnier tome21.djvu" (archive.org's oeuvrescomplte21voltuoft), whose
// pages are all validated (checkQuality throws for any page below proofread); the headings and paragraphs taken are
// pinned by their digest (SHA256).
//
// Edition: Œuvres complètes de Voltaire, edited by Louis Moland, Garnier frères, Paris, tome XXI, Romans (1879), pp.
// 247–304 (scan pages 273–330), Voltaire's final text. The validated transcription is chosen over Project Gutenberg
// #4651, one volunteer's OCR of Beuchot's edition.
//
// What is taken: the twenty chapters, from "Un jour saint Dunstan, Irlandais de nation et saint de profession" to
// "Combien d’honnêtes gens dans le monde ont pu dire : Malheur n’est bon à rien !". Left out: the title page ("histoire
// véritable tirée des manuscrits du P. Quesnel"), the "FIN DE L’INGÉNU." that closes the print, and the notes at the
// foot of the pages (Moland's and Beuchot's, with Voltaire's few among them), as every work leaves its notes out.
//
// Cleaning: as candide.mjs reads the tales of the same volume (molandSections): French spacing set on every line,
// italics gone, the transcription's accents on capitals kept, the print's misprints the transcription marks
// ({{coquille}}) taken where they mend one (MISPRINTS). The verse quoted in chapters VIII and XVIII keeps its lines.
//
// Errata: the transcription departs from its scan in places, another edition's readings laid over Moland's pages
// ("faites" for the print's "fait", "la confidente" made "notre confidente", a clause the print has and the
// transcription drops: "comme eux avec indifférence"). It was collated with two independent OCR readings of the
// printing, archive.org's reading of the scan itself (the Toronto copy, ABBYY) and of another copy of the same volume
// (india.history.resource.78337, Tesseract), and every place where the transcription differs from them was settled:
// where both readings agree on a word against the transcription, their word is the print's; every other difference that
// could be a reading, and every difference of punctuation, was read on the page image. The print's readings are
// restored (ERRATA, 44 places, each with its scan page): about 2.0 departures in 1,000 words, and the text as built has
// none of those found. Among them are two guillemets the transcription swaps without marking it, in chapter IV (scan
// page 284): the print closes the prior's speech at "venez avec nous. »" and opens Mlle de Saint-Yves's whispered
// question with "compagne : « Mademoiselle". The print's own misprints the transcription mends without marking them ("un jeune fille", "il
// sont", "vaiseau") keep the transcription's correction, and so do the coquilles it marks (MISPRINTS). One misprint of
// the print's own quotation marks is mended (MENDED): the exchange on the three languages in chapter I, set with dashes
// and opened by no guillemet, which the print closes with one. Thirteen passages, the first, the middle, the last and
// ten at random, were then read whole against the page images, and agree with the text as built.
//
// Sections: the twenty chapters, labelled with the print's numerals and the titles it sets under them, in the case of
// its table of contents ("Chapitre I. Comment le prieur de Notre-Dame de la Montagne et mademoiselle sa sœur
// rencontrèrent un Huron").
//
// Grouping: molandUnits (candide.mjs): groupSection from madame-bovary.mjs, chapter by chapter, with the abbreviations
// the text uses (M., MM., Mme, Mlle, St, chap.); nothing is left out, and each passage is read back against the text,
// character by character.

import { molandPages, molandSections, molandUnits, ROMAN } from "./candide.mjs";

const ID = "l-ingenu";
const TITLE = "L'Ingénu";

/** The root page, whose table lists the chapter pages: [title, pinned revid]. */
export const ROOT = ["L’Ingénu", 12770982];

/** The chapters' titles, as the print sets them under the numerals, in the case of its table of contents. */
const TITLES = [
  "Comment le prieur de Notre-Dame de la Montagne et mademoiselle sa sœur rencontrèrent un Huron",
  "Le Huron, nommé l’Ingénu, reconnu de ses parents",
  "Le Huron, nommé l’Ingénu, converti",
  "L’Ingénu baptisé",
  "L’Ingénu amoureux",
  "L’Ingénu court chez sa maîtresse, et devient furieux",
  "L’Ingénu repousse les Anglais",
  "L’Ingénu va en cour. Il soupe en chemin avec des huguenots",
  "Arrivée de l’Ingénu à Versailles. Sa réception à la cour",
  "L’Ingénu enfermé à la Bastille avec un janséniste",
  "Comment l’Ingénu développe son génie",
  "Ce que l’Ingénu pense des pièces de théâtre",
  "La belle Saint-Yves va à Versailles",
  "Progrès de l’esprit de l’Ingénu",
  "La belle Saint-Yves résiste à des propositions délicates",
  "Elle consulte un jésuite",
  "Elle succombe par vertu",
  "Elle délivre son amant et un janséniste",
  "L’Ingénu, la belle Saint-Yves et leurs parents, sont rassemblés",
  "La belle Saint-Yves meurt, et ce qui en arrive",
];

/** The chapter pages, in order: [subpage, pinned revid, label, [heading, title]]. */
export const PAGES = [
  12770986, 12770988, 12770990, 6845358, 6080410, 6080411, 12770994, 12871702, 12771001, 12771003, 12771006, 12771008, 12771011, 6080434, 12771015,
  12771032, 4770430, 12771034, 6080456, 12771151,
].map((revid, i) => [`Chapitre ${ROMAN[i]}`, revid, `Chapitre ${ROMAN[i]}. ${TITLES[i]}`, [`Chapitre ${ROMAN[i]}`, TITLES[i]]]);

/** The SHA-256 of the pages' headings and paragraphs as rendered (see molandSections in candide.mjs). */
const SHA256 = "a16e26a4d4d2e3c2ca8621b478ca5a94a45c71cb74274c4a0bac004fdb2abc85";

/**
 * The coquilles taken, [print, correction, times], with their scan pages: the guillemets the print drops, and the one
 * it sets after the narration in chapter XIX instead of after the Ingénu's words.
 */
const MISPRINTS = [
  ["mieux", "mieux »", 1], // page 282
  ["Votre", "« Votre", 1], // page 309
  ["vie.", "vie. »", 1], // page 309
  ["pénibles.", "pénibles. »", 1], // page 324
  ["cruauté. »", "cruauté.", 1], // page 324
];
/** The coquilles refused, [print, correction, times]: the print's reading stays. */
const PRINTED = [];
/**
 * Where the transcription departs from its scan, each read on the page image or where both OCR readings agree: [subpage, the transcription's
 * words, the print's, scan page], applied in this order (from each page's end).
 */
export const ERRATA = [
  ["Chapitre I", "pas anglais,", "pas Anglais,", 275],
  ["Chapitre II", "pour son oncle", "pour oncle", 280],
  ["Chapitre II", "; il se", "; ils se", 279],
  ["Chapitre III", "erreur ; ce", "erreur : ce", 283],
  ["Chapitre IV", "cependant répartit au", "cependant repartit au", 284],
  ["Chapitre IV", "compagne : » Mademoiselle", "compagne : « Mademoiselle", 284],
  ["Chapitre IV", "venez avec nous. « Mlle", "venez avec nous. » Mlle", 284],
  ["Chapitre V", "prieuré ; si", "prieuré : si", 287],
  ["Chapitre VI", "que sans", "que, sans", 289],
  ["Chapitre VI", "de la paroisse", "de paroisse", 289],
  ["Chapitre VII", "mariage et", "mariage, et", 293],
  ["Chapitre VII", "l’exhorta de faire", "l’exhorta à faire", 293],
  ["Chapitre VIII", "guerre, de", "guerre de", 295],
  ["Chapitre IX", "contre des Anglais", "contre les Anglais", 296],
  ["Chapitre X", "poignard comme", "poignard, comme", 301],
  ["Chapitre XIII", "vie, comme", "vie : comme", 309],
  ["Chapitre XIII", "avait faites dans", "avait fait dans", 309],
  ["Chapitre XIII", "l’horreur bouleversaient", "l’horreur, bouleversaient", 308],
  ["Chapitre XIV", "toujours au-delà de", "toujours au delà de", 311],
  ["Chapitre XIV", "rendu réellement malheureux", "rendu malheureux", 311],
  ["Chapitre XV", "charmes dans cet", "charmes en cet", 313],
  ["Chapitre XV", "est fils", "est le fils", 313],
  ["Chapitre XVI", "faut bien que", "faut que", 315],
  ["Chapitre XVII", "parer de ses pendants", "parer des pendants", 317],
  ["Chapitre XVII", ", notre confidente", ", la confidente", 317],
  ["Chapitre XVII", "êtes permise une", "êtes permis une", 316],
  ["Chapitre XIX", "avec celles qu’ils", "avec celle qu’ils", 325],
  ["Chapitre XIX", "caractère ; parce", "caractère, parce", 324],
  ["Chapitre XIX", "désirait qu’un ministre", "désirait que ce ministre", 324],
  ["Chapitre XIX", "lui-même pour", "lui-même, pour", 324],
  ["Chapitre XIX", "le Prince jusqu’au", "le prince jusqu’au", 322],
  ["Chapitre XIX", "fournit des conversations", "fournit de ces conversations", 322],
  ["Chapitre XIX", "qui appartenait l’équipage", "qui appartient l’équipage", 321],
  ["Chapitre XIX", "homme revînt avec", "homme revint avec", 320],
  ["Chapitre XIX", "frère abbé de", "frère l’abbé de", 320],
  ["Chapitre XX", "de Saint-Yves et quelques", "de Saint-Yves, et quelques", 329],
  ["Chapitre XX", "âme qui", "âme, qui", 329],
  ["Chapitre XX", "eux que", "eux avec indifférence que", 328],
  ["Chapitre XX", "à leurs toilettes,", "à leur toilette,", 327],
  ["Chapitre XX", "flattait que", "flattait, que", 327],
  ["Chapitre XX", "pitié tous", "pitié, tous", 326],
  ["Chapitre XX", "! Ah !", "! ah !", 326],
  ["Chapitre XX", ", fut attaqué", ", fût attaqué", 325],
  ["Chapitre XVI", "ne crut point mal faire en sauvant la vie à son mari", "ne crut point faire mal en sauvant son mari", 315],
];

/**
 * The print's own misprints of its quotation marks, mended: [subpage, the print's words, as mended, scan page]. The
 * exchange on the three languages, set with dashes and opened by none, closes with a guillemet.
 */
const MENDED = [["Chapitre I", "après le bas-breton. »", "après le bas-breton.", 276]];

/** How molandSections reads the tale. */
export const SPEC = { id: ID, pages: PAGES, closing: "FIN DE L’INGÉNU.", misprints: MISPRINTS, printed: PRINTED, errata: ERRATA, mended: MENDED, verse: 2, sha256: SHA256 };

/** The paragraphs of a speech the print opens with « while the one before is still open, carried on with the guillemet de suite. */
const QUOTATIONS = { reopened: 10 };

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Ingenu",
  language: "fr",
  author: "Voltaire",
  category: "novels",
  yearLabel: "1767",
  description: "Débarqué en Basse-Bretagne, un jeune Huron baptisé malgré lui s'éprend de la belle Saint-Yves, découvre la cour de Louis XIV et la Bastille, d'où elle ne le tire qu'au prix de son honneur et de sa vie.",
  books: [
    {
      title: TITLE,
      load: (helpers) => molandPages(helpers, { id: ID, root: ROOT, pages: PAGES }),
      units: (rendered, helpers) => {
        const units = molandUnits(molandSections(rendered, SPEC), helpers, { id: ID, quotations: QUOTATIONS });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
