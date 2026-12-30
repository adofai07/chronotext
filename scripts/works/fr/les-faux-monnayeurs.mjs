// Les Faux-Monnayeurs, André Gide (La Nouvelle Revue française, 1925; Librairie Gallimard, Éditions de la Nouvelle
// Revue française, 1925).
//
// Source: French Wikisource, "Les Faux-monnayeurs" (ROOT, pinned at revision 12720078), whose table lists the
// forty-three chapter pages (PAGES), each pinned to its revision and read as MediaWiki renders it (novelPages in
// cheri.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module checks that the table lists those pages, in
// that order. The pages transclude the scan "Gide - Les Faux-monnayeurs.djvu", whose pages are all proofread, a few of
// them validated (checkQuality throws for any page below proofread); the headings and paragraphs taken are pinned by
// their digest (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails loudly.
//
// Edition: Librairie Gallimard, Éditions de la Nouvelle Revue française, Paris, 1925, a printing of the first edition
// in book form marked "vingt-neuvième édition", after the serial in La Nouvelle Revue française. A few pages of the
// third part are stained and patched in the scan (page 364, the opening of the seventh chapter, the worst), where the
// transcription gives the words the patches cover.
//
// Measured against the scan, since most pages were proofread once: the transcription was collated word by word with the
// scan's own text layer, and every place where the text layer reads another real word was looked at; none was a
// misreading of the transcription's. Pages read whole against the scan (56 and 177 of the print) differ from it
// nowhere. The quotation marks, read through for the whole text (below), showed where the transcription departs from
// the scan (ERRATA, each read on the page image): a guillemet it drops at a paragraph's start in Édouard's journal, two
// paragraphs it parts at a page's turn where the print runs on, and the preposition of a heading set in small capitals,
// typed "a" ("De Bernard à Olivier").
//
// What is taken: Gide's dedication to Roger Martin du Gard, signed "A. G.", from the title pages; the epigraphs he sets
// over his chapters and over the third part (Lucien Febvre's, which opens that part's first chapter); and the three
// parts, from "— C'est le moment de croire que j'entends des pas dans le corridor" to "Je suis bien curieux de
// connaître Caloub.". Left out: the title pages' other lines, the parts' headings ("PREMIÈRE PARTIE / PARIS",
// "SAAS-FÉE"), the closing "FIN", the table of contents, which titles the chapters, and Wikisource's header.
//
// Cleaning: as for Chéri (the reader of cheri.mjs): French spacing set on every paragraph and line, italics gone,
// raised letters inline, numerals and words the print sets in small capitals read in capitals ("XVIIe siècle", "LE
// RÉGIME CELLULAIRE"), the letters that only pad a line in the transcription left out, and two paragraphs the wiki
// renders as preformatted text read as paragraphs. The transcription marks the print's misprints it corrects
// ({{corr}}): taken (MISPRINTS) where the print's reading was French in no period ("absourdi", "mumura", "voudais",
// "attenant" for "attenants"); refused (PRINTED) where it was ("certains anglais", the noun in lower case, as earlier
// prints set it). The module throws on a correction it has not decided.
//
// Lines set apart, as the print sets them: the epigraphs and their sources, the heading "Journal d'Édouard" the print
// sets over the pages of the journal Bernard and Olivier read, the letters' salutations, dates and signatures, the
// verse quoted, the inscription and the epigraph Passavant writes in his book; each a line of its own. Scene breaks:
// the wider space the print leaves between two paragraphs, which also parts the entries of Édouard's journal; the
// passage after each opens after a hard break (`breakBefore`), which no merge crosses.
//
// Quotations: the print sets the journal and the letters as quotations whose every paragraph opens with «, and the
// replies inside them as « —: each « that carries a quotation on becomes the guillemet de suite (`reopened`), and a
// quotation may run on over the wider spaces between the journal's entries (`quotedBreaks`). Where the print leaves a
// quotation open (an exchange it opens with « and the narration takes up again; Armand's tale of Lafleur's visit; the
// last entry of the journal in the tenth chapter of the third part), it is closed (`closeBefore`, CLOSINGS), and a
// paragraph of a letter or of the journal that the print sets without its guillemet carries the quotation on
// (`continues`), as today's typography sets them.
//
// Sections: the dedication ("Dédicace"), then "Première partie, chapitre I" to "Troisième partie, chapitre XVIII", the
// chapters as the print numbers them ("I", and from the seventh chapter of the third part "CHAPITRE VII").
//
// Grouping: novelUnits from cheri.mjs, which groups each scene as madame-bovary.mjs's groupSection does (groupCut,
// cutting a sentence longer than a card at its clauses, then reading every passage back against the text, character by
// character), with the abbreviations the text uses (M., Mme, Mlle) given to the sentence rules.

import { NOVEL_ABBREVIATIONS, novelPages, novelSections, novelUnits } from "./cheri.mjs";
import { PARAGRAPH } from "./la-bete-humaine.mjs";

const ID = "les-faux-monnayeurs";
const TITLE = "Les Faux-Monnayeurs";

/** The root page, whose title page carries the dedication and whose table lists the chapter pages: [title, pinned revid]. */
export const ROOT = ["Les Faux-monnayeurs", 12720078];
/** The parts: the heading the print sets over each and its label. */
const PARTS = { 1: ["PARIS", "Première partie"], 2: ["SAAS-FÉE", "Deuxième partie"], 3: ["PARIS", "Troisième partie"] };
const LIST = [["1/01",12216018,["PARIS","I"]],["1/02",12239999,["II"]],["1/03",12252020,["III"]],["1/04",12269093,["IV"]],["1/05",12281273,["V"]],["1/06",12287172,["VI"]],["1/07",12301066,["VII"]],["1/08",12317274,["VIII"]],["1/09",12333663,["IX"]],["1/10",12346430,["X"]],["1/11",12357912,["XI"]],["1/12",12460274,["XII"]],["1/13",12497505,["XIII"]],["1/14",12499884,["XIV"]],["1/15",12503737,["XV"]],["1/16",12508136,["XVI"]],["1/17",12520037,["XVII"]],["1/18",12531506,["XVIII"]],["2/01",12272209,["SAAS-FÉE","I"]],["2/02",12272207,["II"]],["2/03",12276637,["III"]],["2/04",12284962,["IV"]],["2/05",12285016,["V"]],["2/06",12285065,["VI"]],["2/07",12285092,["VII"]],["3/01",12617171,["PARIS","I"]],["3/02",12239501,["II"]],["3/03",12239676,["III"]],["3/04",12239797,["IV"]],["3/05",12242039,["V"]],["3/06",12243961,["VI"]],["3/07",12248027,["CHAPITRE VII"]],["3/08",12248024,["CHAPITRE VIII"]],["3/09",12246178,["CHAPITRE IX"]],["3/10",12257838,["CHAPITRE X"]],["3/11",12261871,["CHAPITRE XI"]],["3/12",12262191,["CHAPITRE XII"]],["3/13",12702804,["CHAPITRE XIII"]],["3/14",12702808,["CHAPITRE XIV"]],["3/15",12702809,["CHAPITRE XV"]],["3/16",12269338,["CHAPITRE XVI"]],["3/17",12269335,["CHAPITRE XVII"]],["3/18",12269334,["CHAPITRE XVIII"]]];
/** The chapter pages, in order: [title, pinned revid, headings]. */
export const PAGES = LIST.map(([page, revid, headings]) => {
  const [part, label] = PARTS[page[0]];
  return [
    `Les Faux-monnayeurs/${page}`,
    revid,
    headings.map((heading) => (heading === part ? [heading, null] : [heading, `${label}, chapitre ${heading.replace(/^CHAPITRE /, "")}`])),
  ];
});
/** The SHA-256 of the pages' headings and paragraphs as read (see novelSections in cheri.mjs). */
const PARAGRAPHS_SHA256 = "ef0077c81695ac2183e5c86589639ca73ad2932445f7d9988b5d2c09b51aee60";
/** The section of the dedication. */
export const DEDICATION = "Dédicace";

/** The print's misprints the transcription corrects, each [print, correction, times], with the scan pages. */
export const MISPRINTS = [
  ["absourdi", "abasourdi", 1], // page 150
  ["mumura", "murmura", 1], // page 218
  ["voudais", "voudrais", 1], // page 243
  ["banir", "bannir", 1], // page 248
  ["a", "as", 1], // page 347
  ["gîvre", "givre", 1], // page 348
  ["soie", "sois", 1], // page 351
  ["commencer", "commencé", 1], // page 351
  ["parler", "parlé", 1], // page 368
  ["était", "avait", 1], // page 374
  ["aujoud’hui", "aujourd’hui", 1], // page 427
  ["attenant", "attenants", 1], // page 457
  ["convanicu", "convaincu", 1], // page 476
  ["Raehel", "Rachel", 1], // page 478
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [
  ["anglais", "Anglais", 1], // page 86: "Tu me rappelles certains anglais"
];
/** Where the transcription departs from the scan, each read on the page image: [title, the transcription's words, the print's]. */
export const ERRATA = [
  ["Les Faux-monnayeurs/1/12", `repartit Armand.${PARAGRAPH}Alors vous venez`, "repartit Armand. Alors vous venez"], // pages 140–141
  ["Les Faux-monnayeurs/1/18", "La vieille alors a protesté", "« La vieille alors a protesté"], // page 211
  ["Les Faux-monnayeurs/2/01", "De Bernard a Olivier :", "De Bernard à Olivier :"], // page 275, in small capitals
  ["Les Faux-monnayeurs/3/12", `son avenir.${PARAGRAPH}Le « justum`, "son avenir. Le « justum"], // page 432
];

/** The print's quotations, read in today's way (novelUnits in cheri.mjs; see the header). */
export const QUOTATIONS = {
  reopened: 921,
  quotedBreaks: 41,
  continues: ["Nous nous sommes assis avec elles", "Je vous écris en grande hâte", "Sitôt en ma présence, Georges", "Et savez-vous à quoi je me suis occupée"],
  closeBefore: ["Tout cela était dit assez gravement", "Bernard était fort amusé de l’entendre"],
};

/**
 * The paragraphs that end inside quotations the print never closes, each given the closing marks it lacks: [opening
 * words, times]. Armand's tale of Lafleur's visit, whose two speeches the print opens with « and leaves open (page
 * 471), and the last entry of Édouard's journal in the tenth chapter of the third part (page 413).
 */
export const CLOSINGS = [
  ["—\u00A0Eh bien\u202F! mon vieux, tu devrais le connaître", 2],
  ["«\u202FIl ne me laissa le quitter qu’au matin.", 1],
];

/** The text as sections (see novelSections in cheri.mjs). */
export const sectionsOf = (rendered) =>
  novelSections(rendered, {
    id: ID,
    pages: PAGES,
    front: [{ page: "root", label: DEDICATION, lines: ["À Roger Martin du Gard\nje dédie mon premier roman\nen témoignage d’amitié profonde.", "A. G."] }],
    drop: [[42, "FIN"]],
    errata: ERRATA,
    misprints: MISPRINTS,
    printed: PRINTED,
    numerals: 65,
    smallCaps: 3,
    hidden: 4,
    pre: 2,
    breaks: 77,
    dots: "line",
    runOn: 1,
    closings: CLOSINGS,
    lineBreaks: ["J’avais d’abord mis, pour rassurer le lecteur :"],
    sha256: PARAGRAPHS_SHA256,
  });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Counterfeiters",
  language: "fr",
  author: "André Gide",
  category: "novels",
  yearLabel: "1925",
  description: "Autour de Bernard Profitendieu, qui se découvre bâtard et fuit sa famille, d'Olivier Molinier et de son oncle Édouard, romancier qui tient le journal du livre qu'il écrit, des lycéens écoulent de la fausse monnaie jusqu'au suicide du petit Boris.",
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
