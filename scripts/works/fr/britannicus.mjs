// Britannicus, Jean Racine (1639–1699): the tragedy in five acts, first played at the Hôtel de Bourgogne on 13 December
// 1669 and printed in 1670 (Paris, Claude Barbin); with Racine's dedication to the duc de Chevreuse and his two
// prefaces.
//
// Source: French Wikisource, "Britannicus (éditions Didot, 1854)" (INDEX, pinned at revision 12368435), whose list of
// parts names the nine pages read here (PAGES: the dedication, the two prefaces, the list of characters and the five
// acts), each pinned to its revision and read with the reader of Didot's Racine in scripts/works/fr/phedre.mjs (see its
// header); the module checks that the index lists those pages, in that order. They transclude pages 138–163 of the scan
// "Racine - Œuvres, Didot, 1854.djvu" (Œuvres de Jean Racine, précédées des Mémoires sur sa vie, par Louis Racine,
// Paris, Firmin-Didot frères, 1854, pp. 126–151), all of them proofread; checkQuality throws for any page below
// proofread. The digest of the pages' paragraphs as rendered is pinned (PAGES_SHA256).
//
// Edition: Didot prints Racine's final text (the play revised for the Œuvres of 1676 and 1697), in the spelling of its
// own day, with both prefaces: the first of 1670 and the second, which replaced it in 1676. The first edition of 1670
// (Barbin, validated on Wikisource) is the text before Racine's revisions; Didot gives the four plays of the catalog by
// Racine in one edition.
//
// Measured against the scans before it was trusted: the whole play, with the dedication and the prefaces, was collated
// word by word and mark by mark with an OCR reading of the same page images (scripts/ocr/ocr.py, read for this check
// alone and used only to find where to look), and every difference was read on the page images. The transcription
// departs from the print in seven places, under 0.5 in 1,000 words (SPEC.errata): "privilège" twice and "pièges" for
// the print's "privilége" and "piéges", "Julia Silana" for "Junia Silana", a stray stop ("qu'il règne. ?"), a full stop
// for a comma ("plaindre sa disgrâce,") and a ";" for a ":". Read again against the scans afterwards, the first column
// of page 152 departs from it nowhere.
//
// Cleaning, as for Phèdre (phedre.mjs): French spacing set on every line and paragraph; the transcription's accents on
// capitals and its "…" kept; italics and small capitals lose only their style. Three slips of the print are put right
// (SPEC.errata): the letter it drops in Britannicus's "Ah ! si je le croyais…" (the transcription marks the line's "h"
// as a misprint for "Oh"; the print's "h" is kept for the correction, SPEC.printed, and made "Ah", the word of Racine's
// text), the closing » of the line of Terence that ends the first preface ("« Homine imperito numquam quidquam
// injustius »"), and the row of dots before Terence's "Occœpta est agi", which the transcription types as three
// ellipses, read as "…". The transcription's other marked correction is taken (SPEC.misprints: "importunes" for the
// rhyme's "importunés"), and so are the print's misprints it mends without a mark ("donnéz", "preférez"). The print's
// "etc." before a full stop in the first preface ("Exclamat, etc.. »", the call of a note between them in the print)
// stays.
//
// Left out: the title lines (on the index page, which is not read), the list of characters with the line on the
// setting, the scene headings (their labels instead) and the cast lines under them, the editor's footnotes (the
// references to Tacitus, Seneca and Terence, the translations of the Latin, Geoffroy's notes), which the rendering
// leaves out with their calls, and, as in the other plays of the catalog, the stage directions ("aux gardes", "à part",
// "se jetant aux pieds de Junie", "s'asseyant"), with the words the transcription repeats unseen to set the rest of a
// shared alexandrine where the print sets it.
//
// Speakers: in capitals, as the print heads them (AGRIPPINE, ALBINE, BURRHUS, BRITANNICUS, NARCISSE, NÉRON, JUNIE), the
// direction after a name left out.
//
// Passages: the play is in verse, grouped by groupPlayLines with its speech seams recorded (speechSeams), each line on
// a line of its own, as phedre.mjs says; the speeches the characters quote over several lines (the courtiers Néron
// quotes, Narcisse's report of Rome's talk, Burrhus's account of the poisoning, Junie's prayer to Augustus) carry their
// quotations on with the guillemet de suite where the print opens each line again with «. The dedication and the
// prefaces are prose, grouped with groupBlocks (scripts/lib/sources/prose-verse.mjs), the dedication's salutation,
// closing lines and signature set apart as the print sets them, and Terence's lines as lines. One passage ends with no
// stop, the line of Terence that closes the first preface, as the print ends it (one in 382, within the corpus tests'
// allowance). The text sets no abbreviation but that "etc.". Nothing is left out.
//
// Sections: "À Monseigneur le duc de Chevreuse", "Première préface", "Seconde préface", then one for each scene, "Acte
// I, scène 1" to "Acte V, scène 8" (four, eight, nine, four and eight scenes).

import { didotPages, pinnedPages, playUnits, readPlay } from "./phedre.mjs";

const ID = "britannicus";
const TITLE = "Britannicus";
/** The play's index page and its parts, each at a pinned revision. */
export const INDEX = { revid: 12368435, title: "Britannicus (éditions Didot, 1854)" };
export const PAGES = [
  { revid: 12368385, title: "Britannicus (éditions Didot, 1854)/À Monseigneur" },
  { revid: 12368391, title: "Britannicus (éditions Didot, 1854)/Première Préface" },
  { revid: 12368400, title: "Britannicus (éditions Didot, 1854)/Seconde Préface" },
  { revid: 12368404, title: "Britannicus (éditions Didot, 1854)/Personnages" },
  { revid: 12368410, title: "Britannicus (éditions Didot, 1854)/Acte I" },
  { revid: 12368417, title: "Britannicus (éditions Didot, 1854)/Acte II" },
  { revid: 12368421, title: "Britannicus (éditions Didot, 1854)/Acte III" },
  { revid: 12368426, title: "Britannicus (éditions Didot, 1854)/Acte IV" },
  { revid: 12368429, title: "Britannicus (éditions Didot, 1854)/Acte V" },
];
/** The digest of the pages' paragraphs as rendered (pinnedPages). */
export const PAGES_SHA256 = "ec685f1310b0402c059dfa2a12656144ee447b1a492e4fb7391b19cb532c181f";
/**
 * How the reader takes the play (readPlay in phedre.mjs): the pieces before it, its scenes, the corrections the
 * transcription marks (taken, or the print kept) and the errata, the transcription's departures from the print, each read
 * on the scans: [as transcribed, as printed, times].
 */
export const SPEC = {
  id: ID,
  front: [
    { heading: ["À MONSEIGNEUR", "LE DUC DE CHEVREUSE."], label: "À Monseigneur le duc de Chevreuse", closing: 3 },
    { heading: ["PREMIÈRE PRÉFACE"], label: "Première préface" },
    { heading: ["SECONDE PRÉFACE."], label: "Seconde préface" },
    { heading: ["PERSONNAGES."], label: null },
  ],
  scenes: [4, 8, 9, 4, 8],
  misprints: [["importunes", "importunés", 1]],
  printed: [["h", "Oh", 1]],
  errata: [
    ["« ……… Occœpta est agi :", "« … Occœpta est agi :", 1],
    ["ce privilège.", "ce privilége.", 2],
    ["« Homine imperito numquam quidquam injustius", "« Homine imperito numquam quidquam injustius »", 1],
    ["sa vertu ; Civitati", "sa vertu : Civitati", 1],
    ["Julia Silana", "Junia Silana", 1],
    ["n’est-il pas temps qu’il règne. ?", "n’est-il pas temps qu’il règne ?", 1],
    ["plaindre sa disgrâce.", "plaindre sa disgrâce,", 1],
    ["h ! si je le croyais…", "Ah ! si je le croyais…", 1],
    ["quelques pièges dressés", "quelques piéges dressés", 1],
  ],
};

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Britannicus",
  language: "fr",
  author: "Jean Racine",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  // First printed in 1670, after its first performance in December 1669.
  yearLabel: "1670",
  description:
    "Néron fait enlever Junie, la fiancée de son frère Britannicus, s'affranchit de sa mère Agrippine et, poussé par Narcisse contre les conseils de Burrhus, empoisonne son rival, la tragédie avec l'épître au duc de Chevreuse et les deux préfaces de Racine.",
  // Lines of verse stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: TITLE,
      load: async (helpers) => pinnedPages(await didotPages(helpers, { id: ID, index: INDEX, pages: PAGES }), PAGES_SHA256, `${ID}: the pages`),
      units: (pages, helpers) => playUnits(readPlay(pages, SPEC), helpers, { id: ID }),
    },
  ],
};
