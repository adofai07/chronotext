// Manon Lescaut (Histoire du chevalier des Grieux et de Manon Lescaut), Antoine François Prévost (1731; revised 1753).
//
// Source: French Wikisource, "Manon Lescaut" (ROOT, pinned at revision 13890495), whose table lists the editor's
// notice, the author's "Avis", the two parts of the novel and a critic's essay; the module takes the "Avis" and the two
// parts (PAGES), each pinned to its revision and read as MediaWiki renders it (wsRenderedPages, cached as
// .cache/web/fr/ws/parse-<revid>.json), and checks that the table lists the five pages, in that order. The pages
// transclude the scan "Prévost - Manon Lescaut, Charpentier, 1846.djvu" (archive.org's histoiredemanon00plangoog),
// whose pages of text are all validated (checkQuality throws for any page below proofread); the headings and paragraphs
// taken are pinned by their digest (SHA256).
//
// Edition: Histoire de Manon Lescaut et du chevalier des Grieux, Paris, Charpentier, 1846, which prints the text
// Prévost revised for the edition of 1753 (with the episode of the Italian prince), his final text and the one every
// later edition prints. The validated transcription is chosen over Project Gutenberg #17983, which names no printing.
//
// What is taken: the author's "Avis de l'auteur" (the author of the Mémoires d'un homme de qualité, whose seventh
// volume the novel first was) and the two parts, from "Quoique j'eusse pu faire entrer dans mes Mémoires" to "où mon
// frère m'écrit qu'il doit attendre mon arrivée.". Left out: the edition's "Notice sur l'abbé Prévost" and its essay
// "Sur le roman de Prévost" (Gustave Planche's), critics' prose that is not the work, the headings and the lines that
// close each part ("fin de la première partie."), and the few notes.
//
// Cleaning: as candide.mjs reads the tales of Voltaire's volume (molandSections): French spacing set on every line,
// italics gone, the transcription's accents on capitals kept. The transcription marks the print's misprints it corrects
// ({{coquille}}): the corrections of a dropped letter or full stop and of words run together are taken (MISPRINTS), and
// the print's reading is kept where the correction changes a mark the print sets rightly (PRINTED: "perdre ;"). The
// Latin of Horace in the "Avis" and the lines of Racine Manon and des Grieux parody keep their lines; the signature of
// Manon's letter is a line set apart.
//
// Errata: the transcription departs from its scan in places, readings of another edition laid over the Charpentier
// pages ("vous marquer" for the print's "vous exprimer", "ne m'avez pas entendu" for "point", "sa table" for "la
// table"). Read whole against the page images, eight random pages (about 2,600 words) hold 4 departures, 1.5 in 1,000
// words, within the 2 a transcription may keep; a collation with the scan's own OCR (archive.org's, ABBYY) and with
// another edition's (Bourdin, 1840) found more, each read on the page image. Every departure found is put right
// (ERRATA, 24 places, each with its scan page). The scan's OCR is too poor (a Google scan of a small, worn copy) for a
// collation that would find every departure, so a few of the same kind may remain, at about the rate measured. Two
// speeches the print leaves open where the narration goes on are closed (MENDED). The first, the middle and the last
// passages and ten at random were then read against the page images, and agree with the text as built.
//
// Sections: "Avis de l’Auteur", "Première partie", "Seconde partie", as the print and its table head them.
//
// Grouping: molandUnits (candide.mjs): groupSection from madame-bovary.mjs, section by section, with the abbreviations
// the text uses (M., MM., Mme, Mlle, St, chap.); nothing is left out, and each passage is read back against the text,
// character by character.

import { molandPages, molandSections, molandUnits } from "./candide.mjs";

const ID = "manon-lescaut";
const TITLE = "Manon Lescaut";

/** The root page, whose table lists the pages: [title, pinned revid]. */
export const ROOT = ["Manon Lescaut", 13890495];

/** The pages the root's table lists, in order: the editor's notice and the critic's essay are not the work's. */
const TABLE = ["Notice sur l’abbé Prévost", "Avis de l’Auteur", "Première partie", "Seconde partie", "Sur le roman de Prévost"];

/** The pages taken, in order: [subpage, pinned revid, label, heading]; each heads itself in a paragraph (FRONT). */
export const PAGES = [
  ["Avis de l’Auteur", 14884904, null, null],
  ["Première partie", 3295164, null, null],
  ["Seconde partie", 3295165, null, null],
];

/** The headings the pages open with: [subpage, the heading's lines, the section's label]. */
const FRONT = [
  ["Avis de l’Auteur", ["AVIS DE L’AUTEUR"], "Avis de l’Auteur"],
  ["Première partie", ["PREMIÈRE PARTIE."], "Première partie"],
  ["Seconde partie", ["SECONDE PARTIE."], "Seconde partie"],
];

/** The SHA-256 of the pages' headings and paragraphs as rendered (see molandSections in candide.mjs). */
const SHA256 = "c024016db45c6ee15c0b43161270ecfa059083369e1b2675e7e444a3777533dc";

/** The coquilles taken, [print, correction, times], with their scan pages. */
const MISPRINTS = [
  ["pendre", "prendre", 1], // page 88
  ["comparaisson", "comparaison", 1], // page 135
  ["promptitude", "promptitude.", 1], // page 160: the full stop the print drops
  ["coquinait", "coquin ait", 1], // page 210
];
/** The coquilles refused, [print, correction, times]: the print's reading stays. */
const PRINTED = [
  ["perdre ;", "perdre,", 1], // page 153: "qu'il allait nous perdre ; il m'arracha ma canne"
];

/**
 * Where the transcription departs from its scan, each read on the page image: [subpage, the transcription's words, the
 * print's, scan page].
 */
export const ERRATA = [
  ["Première partie", "homme qui a de la naissance", "homme qui avait de la naissance", 50],
  ["Première partie", "vous marquer mon immortelle", "vous exprimer mon immortelle", 53],
  ["Première partie", "J’employai la nuit", "J’employai ma nuit", 62],
  ["Première partie", "ne m’avez pas entendu", "ne m’avez point entendu", 65],
  ["Première partie", "et que madame lui avait", "et que Madame lui avait", 65],
  ["Première partie", "Ah Dieux !", "Ah dieux !", 68],
  ["Première partie", "dans quantités d’endroits", "dans quantité d’endroits", 77],
  ["Première partie", "Mon cher Chevalier", "Mon cher chevalier", 78],
  ["Première partie", "qui était sur sa table", "qui était sur la table", 110],
  ["Première partie", "de recevoir ses présents", "de recevoir ces présents", 117],
  ["Première partie", "les quatre ou cinq mille", "les quatre à cinq mille", 118],
  ["Première partie", "à Saint-Lazare, s’il m’eût", "à Saint-Lazare s’il m’eût", 130],
  ["Première partie", "paisibles et fortunées", "paisibles et fortunés", 136],
  ["Première partie", "la délivrer, dis-je à mes amis", "la délivrer, disais-je à mes amis", 142],
  ["Première partie", "qu’il regarderait mon amitié", "qu’il regardait mon amitié", 146],
  ["Première partie", "eût sans doute apprêtés à rire", "eût sans doute apprêté à rire", 151],
  ["Première partie", "je ne serais pas en", "je ne serai pas en", 153],
  ["Seconde partie", "plaisir à donner qui c’est connu", "plaisir à donner qui n’est connu", 160],
  ["Seconde partie", "je ne pensai qu’à jouir", "je ne pensais qu’à jouir", 165],
  ["Seconde partie", "je lui demandais tout bas", "je lui demandai tout bas", 191],
  ["Seconde partie", "pour le Mississippi", "pour le Mississipi", 219],
  ["Seconde partie", "Je tournai de là", "Je retournai de là", 223],
  ["Seconde partie", "jusqu’au dernier sol", "jusqu’au dernier sou", 230],
  ["Seconde partie", "que c’était à La Rochelle", "que c’était à la Rochelle", 230],
];

/**
 * The print's own misprints of its quotation marks, mended: [subpage, the print's words, as mended, scan page]. Two
 * speeches of des Grieux close with no mark before the narration goes on.
 */
const MENDED = [
  ["Première partie", "cette démarche pour elle. Il me laissa seul", "cette démarche pour elle. » Il me laissa seul", 61],
  ["Seconde partie", "pour exécuter mon dessein.", "pour exécuter mon dessein. »", 191],
];

/** How molandSections reads the novel. */
export const SPEC = {
  id: ID,
  pages: PAGES,
  front: FRONT,
  closings: { "Première partie": "fin de la première partie.", "Seconde partie": "fin de la seconde et dernière partie." },
  misprints: MISPRINTS,
  printed: PRINTED,
  errata: ERRATA,
  mended: MENDED,
  apart: ["Manon Lescaut. »"],
  verse: 3,
  sha256: SHA256,
};

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Manon Lescaut",
  language: "fr",
  author: "Antoine François Prévost",
  category: "novels",
  yearLabel: "1731",
  description: "Le jeune chevalier des Grieux sacrifie sa famille, sa fortune et son honneur à l'inconstante Manon Lescaut, la suit jusqu'en Louisiane où elle est déportée, et la voit mourir dans le désert.",
  books: [
    {
      title: TITLE,
      load: (helpers) => molandPages(helpers, { id: ID, root: ROOT, pages: PAGES, table: TABLE }),
      units: (rendered, helpers) => {
        const units = molandUnits(molandSections(rendered, SPEC), helpers, { id: ID });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
