// Micromégas, Voltaire (1752).
//
// Source: French Wikisource, "Micromégas" (ROOT, pinned at revision 12042082), whose table lists the seven chapter
// pages (PAGES), each pinned to its revision and read as MediaWiki renders it (wsRenderedPages, cached as
// .cache/web/fr/ws/parse-<revid>.json); the module checks that the table lists those pages, in that order. The pages
// transclude the scan "Voltaire - Œuvres complètes Garnier tome21.djvu" (archive.org's oeuvrescomplte21voltuoft), whose
// pages are all validated (checkQuality throws for any page below proofread); the headings and paragraphs taken are
// pinned by their digest (SHA256).
//
// Edition: Œuvres complètes de Voltaire, edited by Louis Moland, Garnier frères, Paris, tome XXI, Romans (1879), pp.
// 105–122 (scan pages 131–148), Voltaire's final text. The validated transcription is chosen over Project Gutenberg
// #4649, one volunteer's OCR of Beuchot's edition.
//
// What is taken: the seven chapters, from "Dans une de ces planètes qui tournent autour de l’étoile nommée Sirius" to
// "« Ah ! dit-il, je m’en étais bien douté. »". Left out: the title page and the notes at the foot of the pages
// (Moland's and Beuchot's, with Voltaire's few among them), as every work leaves its notes out.
//
// Cleaning: as candide.mjs reads the tales of the same volume (molandSections): French spacing set on every paragraph,
// italics gone, the transcription's accents on capitals kept, the print's misprints the transcription marks
// ({{coquille}}) taken where they mend one (MISPRINTS: the guillemet the print drops after Micromégas's question to the
// philosophers). The heading of chapter III, which the transcription types "Voyage des deux habitants de Sirius et
// Saturne", is labelled as the print sets it, "et de Saturne".
//
// Errata: the transcription departs from its scan more than any other of the volume's tales here: it is another
// edition's text laid over Moland's pages, with words the print does not have ("s’est plu à vous manifester", "conta",
// "monsieur Micromégas" for the print's "M. Micromégas") and words and clauses left out ("ils allèrent aisément de lune
// en lune", "son origine, son mouvement", "tout cela est clair"), about 4 places in 1,000 words. It was collated with
// two independent OCR readings of the printing, archive.org's reading of the scan itself (the Toronto copy, ABBYY) and
// of another copy of the same volume (india.history.resource.78337, Tesseract), and every place where the transcription
// differs from them was read on the page image. The print's readings are restored (ERRATA, 28 places, each with its
// scan page); the text as built has none of the departures found. Thirteen passages, the first, the middle, the last
// and ten at random, were then read whole against the page images, and agree with the text as built.
//
// Sections: the seven chapters, labelled with the print's numerals and titles, in the case of its table of contents
// ("Chapitre I. Voyage d’un habitant du monde de l’étoile Sirius dans la planète de Saturne").
//
// Grouping: molandUnits (candide.mjs): groupSection from madame-bovary.mjs, chapter by chapter, with the abbreviations
// the text uses (M., MM., Mme, Mlle, St, chap.); nothing is left out, and each passage is read back against the text,
// character by character. A short work: about 6,600 words in seven chapters.

import { molandPages, molandSections, molandUnits, ROMAN } from "./candide.mjs";

const ID = "micromegas";
const TITLE = "Micromégas";

/** The root page, whose table lists the chapter pages: [title, pinned revid]. */
export const ROOT = ["Micromégas", 12042082];

/** The chapters' titles, as the headings set over them give their words and the table of contents their case. */
const TITLES = [
  "Voyage d’un habitant du monde de l’étoile Sirius dans la planète de Saturne",
  "Conversation de l’habitant de Sirius avec celui de Saturne",
  "Voyage des deux habitants de Sirius et de Saturne",
  "Ce qui leur arrive sur le globe de la terre",
  "Expériences et raisonnements des deux voyageurs",
  "Ce qui leur arriva avec les hommes",
  "Conversation avec les hommes",
];

/** The headings as the transcription types them, where they leave out a word the print has ("et de Saturne"). */
const TYPED = { 3: "Chapitre III. Voyage des deux habitants de Sirius et Saturne" };

/** The chapter pages, in order: [subpage, pinned revid, label, heading]. */
export const PAGES = [12769928, 12769929, 12769934, 12769933, 12769932, 12769931, 12769930].map((revid, i) => [
  `Chapitre ${ROMAN[i]}`,
  revid,
  `Chapitre ${ROMAN[i]}. ${TITLES[i]}`,
  TYPED[i + 1] ?? `Chapitre ${ROMAN[i]}. ${TITLES[i]}`,
]);

/** The SHA-256 of the pages' headings and paragraphs as rendered (see molandSections in candide.mjs). */
const SHA256 = "85d2cd3859bb24a7c508942734640925d2af98df6f6b00b8329ec235e24d5389";

/** The coquilles taken, [print, correction, times], with their scan pages. */
const MISPRINTS = [
  ["idées.", "idées. »", 1], // page 146: the closing guillemet the print drops after Micromégas's question
];
/**
 * Where the transcription departs from its scan, each read on the page image: [subpage, the transcription's words,
 * the print's, scan page], applied in this order (from each page's end).
 */
export const ERRATA = [
  ["Chapitre I", "globe, lui", "globe lui", 133],
  ["Chapitre I", "rien au-delà de", "rien au delà de", 133],
  ["Chapitre II", "remercier l’auteur de", "remercier l’Auteur de", 135],
  ["Chapitre II", "dans les pays", "dans des pays", 135],
  ["Chapitre II", "va au-delà de", "va au delà de", 134],
  ["Chapitre III", "allèrent de", "allèrent aisément de", 137],
  ["Chapitre III", "d’instruments mathématiques", "d’instruments de mathématiques", 136],
  ["Chapitre IV", "de Botnie,", "de Bothnie,", 140],
  ["Chapitre IV", "âme fut logée", "âme fût logée", 140],
  ["Chapitre IV", "son mouvement", "son origine, son mouvement", 139],
  ["Chapitre IV", "a quelques apparence", "a quelque apparence", 139],
  ["Chapitre V", "de ses microscopes", "de ces microscopes", 141],
  ["Chapitre V", "moi ; c’est", "moi : c’est", 141],
  ["Chapitre VI", "leur conta le", "leur raconta le", 143],
  ["Chapitre VI", "y a eu quelqu’un", "y eut quelqu’un", 143],
  ["Chapitre VI", "âme ; or", "âme : or", 142],
  ["Chapitre VI", "pas ; d’ailleurs", "pas : d’ailleurs", 142],
  ["Chapitre VII", "les animalcules", "les autres animalcules", 148],
  ["Chapitre VII", ": cela", ": tout cela", 147],
  ["Chapitre VII", "tout, répondit le philosophe", "tout, dit le philosophe", 147],
  ["Chapitre VII", "Alors monsieur Micromégas", "Alors M. Micromégas", 147],
  ["Chapitre VII", "me dirais-tu bien", "me diras-tu bien", 147],
  ["Chapitre VII", "Très-bien, répondit l’homme", "Très-bien, lui répondit l’homme", 147],
  ["Chapitre VII", "comptez-vous, dit-il, de", "comptez-vous, dit celui-ci, de", 146],
  ["Chapitre VII", "lequel ils s’égorgent.", "lequel il s’égorge.", 145],
  ["Chapitre VII", "mutuellement n’a", "mutuellement, n’a", 145],
  ["Chapitre VII", "animaux qui", "animaux, qui", 145],
  ["Chapitre VII", "à vous manifester", "à manifester", 144],
];

/** How molandSections reads the tale. */
export const SPEC = { id: ID, pages: PAGES, misprints: MISPRINTS, errata: ERRATA, sha256: SHA256 };

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Micromégas",
  language: "fr",
  author: "Voltaire",
  category: "novels",
  yearLabel: "1752",
  description: "Un géant de l'étoile Sirius et un nain de Saturne voyagent de planète en planète jusqu'à la Terre, où ils découvrent les hommes, atomes pensants qui savent mesurer les astres et ignorent ce qu'est leur âme.",
  books: [
    {
      title: TITLE,
      load: (helpers) => molandPages(helpers, { id: ID, root: ROOT, pages: PAGES }),
      units: (rendered, helpers) => {
        const units = molandUnits(molandSections(rendered, SPEC), helpers, { id: ID });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
