// Sans famille, Hector Malot (Le Siècle, 1877–1878; E. Dentu, 1878).
//
// Source: French Wikisource, "Sans famille/Dentu, 1887" (ROOT, pinned at revision 13029652), whose table lists the
// forty-four chapter pages of the two parts (PAGES), each pinned to its revision and read as MediaWiki renders it
// (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module
// checks that the table lists those pages, in that order (novelPages in cheri.mjs). The pages transclude the scans
// "Malot - Sans famille, 1887, tome 1.djvu" and "tome 2.djvu" (E. Dentu, Paris, 1887; archive.org
// sansfamille01malouoft and sansfamille02malouoft), whose pages are all validated (checkQuality throws for any page
// below proofread); the headings and paragraphs taken are pinned by their digest (PARAGRAPHS_SHA256), so that a
// proofreader's later change to a scan page fails loudly.
//
// Edition: Dentu, the novel's first publisher, in a printing of 1887, in Malot's lifetime, of the complete text in two
// parts. The abridged school edition on Wikisource (Thieme, 1902) is not used, and Project Gutenberg has no French text.
//
// Measured against the scan: six pages picked at random and read whole against the page images (about 1,600 words)
// depart from the print once, an accent (the transcription's "Rémi" where the print sets "Remi" on that page, and
// "Rémi" elsewhere), put right (ERRATA): about 0.6 in 1,000 words, so the work needs no caution.
//
// What is taken: the two parts and their forty-four chapters, from "Je suis un enfant trouvé." to "et la voici :".
// Left out: the title over each part's first chapter ("PREMIÈRE PARTIE") and the rule under it, the score of the
// Neapolitan song on the last page (the print engraves it; the transcription has it as a score the wiki does not
// draw), the one footnote, the table of contents and Wikisource's header.
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs); italics go; the transcription's accents on capitals stay ("À ce soir", where the
// print sets "A ce soir"). The transcription marks the print's misprints it corrects ({{corr}}). A correction of a
// reading that was French in no period (a word that does not agree, a dropped, turned or doubled letter, a word or
// mark misplaced, a name spelt otherwise than everywhere else: "contraitée", "la quelle", "Ricardo") is taken
// (MISPRINTS); one that changes a form the print's day used is not, and the print's reading stays (PRINTED: the dash
// before the narration that follows a reply, "C'est" after a colon that opens speech, numbers written with hyphens,
// "très" without its hyphen). The module throws on a correction it has not decided.
//
// Lines set apart, as the print sets them: a line of the Neapolitan song quoted alone, and the salutations and
// signatures of the letters of Barberin, mère Barberin and Mattia (LINES); the songs' stanzas are verse. A letter's
// paragraphs, each opened with « in the old way, carry its quotation on with the guillemet de suite (QUOTATIONS).
//
// Sections: "Première partie, chapitre I. Au village" to "Deuxième partie, chapitre XXIII. En famille", each chapter
// cited by its part, its numeral and its title as the table of contents gives it.
//
// Grouping: the reader of _illustrated.mjs (illustratedSections, illustratedUnits), each paragraph of prose after
// a space as the print runs them (`lineEach: false`), chapter by chapter (no chapter has a scene break):
// madame-bovary.mjs's groupSection groups with groupCut as groupProse does after cutting each sentence longer than a
// card at its clauses, and a fragment too short for a passage of its own joins a neighbour; nothing is left out, and
// each passage is read back against the text, character by character. The sentence rules are given the abbreviations
// the text uses (M., MM., Mme, Mlle, St), so that no passage ends on one.

import { novelPages } from "./cheri.mjs";
import { ABBREVIATIONS, illustratedSections, illustratedUnits } from "./_illustrated.mjs";

const ID = "sans-famille";
const TITLE = "Sans famille";

/** The root page, whose table lists the chapters' pages of both parts: [title, pinned revid]. */
export const ROOT = ["Sans famille/Dentu, 1887", 13029652];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII"];
/** The parts: their titles as printed, labels, chapters' titles as the table of contents gives them, and the chapters' pinned revids. */
const PARTS = [
  {
    heading: "PREMIÈRE PARTIE",
    label: "Première partie",
    path: "Première partie",
    titles: [
      "Au village", "Un père nourricier", "La troupe du signor Vitalis", "La maison maternelle", "En route", "Mes débuts", "J’apprends à lire",
      "Par monts et par vaux", "Je rencontre un géant chaussé de bottes de sept lieues", "Devant la justice", "En bateau", "Mon premier ami",
      "Enfant trouvé", "Neige et loups", "Monsieur Joli-Cœur", "Entrée à Paris", "Un padrone de la rue de Lourcine", "Les carrières de Gentilly",
      "Lise", "Jardinier", "La famille dispersée",
    ],
    revids: [
      5070999, 5071013, 5071015, 5071027, 5071030, 5071028, 5071029, 5071031, 5071032, 5071033, 5071034, 5071035, 5071036, 5071037, 5071038,
      5071039, 5071040, 5071041, 5071042, 5071068, 5071072,
    ],
  },
  {
    heading: "DEUXIÈME PARTIE",
    label: "Deuxième partie",
    path: "Deuxième partie",
    titles: [
      "En avant", "Une ville noire", "Rouleur", "L’inondation", "Dans la remontée", "Sauvetage", "Une leçon de musique", "La vache du prince",
      "Mère Barberin", "L’ancienne et la nouvelle famille", "Barberin", "Recherches", "La famille Driscoll", "Père et mère honoreras",
      "Capi perverti", "Les beaux langes ont menti", "L’oncle d’Arthur : — M. James Milligan", "Les nuits de Noël", "Les peurs de Mattia",
      "Bob", "Le Cygne", "Les beaux langes ont dit vrai", "En famille",
    ],
    revids: [
      5880009, 5071045, 5071046, 5071047, 5071048, 5071049, 5071050, 5071051, 5071052, 5071054, 5071053, 5071055, 5071057, 5071056, 5071058,
      5071059, 5071060, 5071061, 5071062, 5071063, 5071064, 5071065, 7318544,
    ],
  },
];
/** The chapter headings the transcription reads otherwise than the table of contents titles them: [part, chapter] → heading. */
const HEADINGS = new Map([
  ["2/17", "XVII L’ONCLE D’ARTHUR : — M. JAMES MILLIGAN."],
  ["2/20", "XX BOB."],
  ["2/23", "XXIII EN FAMILLE."],
]);
/** The chapter pages, in order: [title, pinned revid, headings]. */
export const PAGES = PARTS.flatMap((part, p) =>
  part.revids.map((revid, i) => [
    `${ROOT[0]}/${part.path}/${i + 1}`,
    revid,
    [
      ...(i === 0 ? [[part.heading, null]] : []),
      [HEADINGS.get(`${p + 1}/${i + 1}`) ?? `${ROMAN[i]} ${part.titles[i].toLocaleUpperCase("fr")}`, `${part.label}, chapitre ${ROMAN[i]}. ${part.titles[i]}`],
    ],
  ]),
);
/** The SHA-256 of the pages' headings and paragraphs as read (see illustratedSections). */
const PARAGRAPHS_SHA256 = "53d018734438a16b47117b23cb27ac6e6731ed604ab0207341a614044c55fd7c";

/**
 * The print's misprints the transcription corrects ({{corr}}), each [print, correction, times]: a word that does not
 * agree, a dropped, turned or doubled letter, a word or mark misplaced, a name spelt otherwise than everywhere else.
 */
export const MISPRINTS = [
  ["il", "ils", 2],
  ["fumes", "fûmes", 1],
  ["n’avais", "n’avait", 1],
  ["Joli Cœur", "Joli-Cœur", 2],
  ["contraitée", "contractée", 1],
  [",", ".", 2],
  ["; »", "» ;", 1],
  ["?", "!", 1],
  ["sous", "sou", 1],
  ["le", "de", 1],
  ["Je", "je", 1],
  ["compte", "comptes", 1],
  ["part", "parts", 1],
  ["eut", "eût", 1],
  ["Joli-cœur", "Joli-Cœur", 1],
  ["la", "là", 1],
  ["Ricardo", "Riccardo", 1],
  ["la quelle", "laquelle", 1],
  ["dit-il", "dit", 1],
  ["quelque", "quelques", 1],
  ["Remy", "Rémi", 1],
  ["veux", "veut", 1],
  ["le", "les", 1],
  ["y", "y a", 1],
  ["", "de", 1],
  ["avait", "avec", 1],
  ["quelle", "qu’elle", 1],
  ["Allons-en", "Allons en", 1],
  ["est-là", "est là", 1],
  ["m’avait", "m’avais", 1],
  ["par", "pas", 1],
  ["d’une", "d’un", 1],
  ["les", "le", 1],
  ["Pensez-donc", "Pensez donc", 1],
  ["leur", "le", 1],
  ["s’engage", "s’engagea", 1],
  ["bleuâtre", "bleuâtres", 1],
  ["avec", "avez", 1],
  ["avait", "avaient", 1],
  ["a", "as", 1],
  ["n’eut", "n’eût", 1],
  ["formidables", "formidable", 1],
  ["de", "du", 1],
  ["parles", "parle", 1],
  ["ne je", "je ne", 1],
  ["m’éveillait", "m’éveillai", 1],
  ["une", "un", 1],
  ["avoir après", "après avoir", 1],
];
/**
 * The corrections refused, each [print, correction, times]: the print's reading stays where it is a form the print's
 * day used (the dash before the narration that follows a reply, a capital after a colon that opens speech, numbers
 * written with hyphens, "très" without its hyphen).
 */
export const PRINTED = [
  ["— Et", "Et", 1],
  ["— Au", "Au", 1],
  ["— Après", "Après", 1],
  ["C’est", "c’est", 1],
  ["cent-vingt", "cent vingt", 1],
  ["Cent-vingt", "Cent vingt", 1],
  ["cent-quarante-six", "cent quarante-six", 1],
  ["très", "très-", 1],
];

/** Where the transcription departs from the scan, read on the page image: [title, the transcription's words, the print's]. */
export const ERRATA = [
  [`${ROOT[0]}/Deuxième partie/9`, "Oh ! mon Rémi, comment peux-tu penser", "Oh ! mon Remi, comment peux-tu penser"], // tome 2, page 211
];

/** The lines the print sets apart: a line of the Neapolitan song, and the salutations and signatures of three letters. */
const LINES = ["Fenesta vascia e patrona crudele…", "« Ma chère femme,", "Barberin. »", "« Mon petit Rémi,", "« Ta mère nourrice,", "« Ve Barberin. »", "« Mattia. »"];

/** The print's quotations, read in today's way: a paragraph or line of a letter that the print opens with « again carries it on. */
export const QUOTATIONS = { reopened: 15 };

export const sectionsOf = (rendered) =>
  illustratedSections(rendered, {
    id: ID,
    pages: PAGES,
    lineEach: false,
    misprints: MISPRINTS,
    printed: PRINTED,
    errata: ERRATA,
    lines: LINES,
    pictures: 1,
    poems: 5,
    rules: 1,
    sha256: PARAGRAPHS_SHA256,
  });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Nobody's Boy",
  language: "fr",
  author: "Hector Malot",
  category: "fairy-tales-kids",
  yearLabel: "1878",
  description: "Enfant trouvé vendu par le mari de sa nourrice au vieux musicien ambulant Vitalis, Rémi parcourt la France avec ses chiens et le singe Joli-Cœur, survit à la mine inondée et à Londres avec son ami Mattia, et retrouve enfin sa mère, Mme Milligan.",
  books: [
    {
      title: TITLE,
      load: (helpers) => novelPages(helpers, { id: ID, root: ROOT, pages: PAGES }),
      units: (rendered, helpers) => {
        const units = illustratedUnits(sectionsOf(rendered), helpers, { id: ID, abbreviations: ABBREVIATIONS, quotations: QUOTATIONS });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
