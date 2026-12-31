// Bérénice, Jean Racine (1639–1699): the tragedy in five acts, first played at the Hôtel de Bourgogne on 21 November
// 1670 and printed in 1671 (Paris, Claude Barbin); with Racine's dedication to Colbert and his preface.
//
// Source: French Wikisource, "Bérénice (éditions Didot, 1854)" (PAGES, pinned at revision 9890960), the whole play
// transcribed on one page, read with the reader of Didot's Racine in scripts/works/fr/phedre.mjs (see its header). It
// transcludes pages 164–184 of the scan "Racine - Œuvres, Didot, 1854.djvu" (Œuvres de Jean Racine, précédées des
// Mémoires sur sa vie, par Louis Racine, Paris, Firmin-Didot frères, 1854, pp. 152–172), all of them validated;
// checkQuality throws for any page below proofread. The digest of the page's paragraphs as rendered is pinned
// (PAGES_SHA256).
//
// Edition: Didot prints Racine's final text (the Œuvres of 1697), in the spelling of its own day ("siége", "poëte"),
// with the dedication to Colbert of the first edition; Didot gives the four plays of the catalog by Racine in one
// edition.
//
// Measured against the scans before it was trusted: the whole play, with the dedication and the preface, was collated
// word by word and mark by mark with an OCR reading of the same page images (scripts/ocr/ocr.py, read for this check
// alone and used only to find where to look), and every difference was read on the page images. The transcription
// departs from the print in two places (SPEC.errata): a full stop for the print's "?" in the preface ("ce qu'il pense
// ?") and one for its comma ("vouliez vous soustraire,"). Read again against the scans afterwards, the first column of
// page 178 departs from it nowhere.
//
// Cleaning, as for Phèdre (phedre.mjs): French spacing set on every line and paragraph; the transcription's accents on
// capitals and its "…" kept; italics and small capitals lose only their style. The transcription marks the print's
// misprints it corrects (SPEC.misprints), and each is taken: a full stop in the middle of a sentence ("le triste
// Antiochus."), the ";" the print drops at a clause's end ("viendront joindre les leurs"), "embrarassée", and Paulin's
// half-line "Elle sortait, seigneur." (II, 1), which the print drops at the foot of its page 157, leaving Titus's "Trop
// aimable princesse !" the half of an alexandrine; the transcription supplies it with a capital, set in lower case as
// the print sets "seigneur" everywhere else (SPEC.errata).
//
// Left out: the title lines and the year under them, the list of characters with the line on the setting, the scene
// headings (their labels instead) and the cast lines under them, the editor's footnotes (Suetonius's Latin, the notes
// on the critics Racine answers), which the rendering leaves out with their calls, the "FIN DE BÉRÉNICE." that closes
// the print, and, as in the other plays of the catalog, the stage directions ("à Phénice", "Titus lit une lettre",
// "Bérénice se laisse tomber sur un siége", "à part", "se levant"), with the words the transcription repeats unseen to
// set the rest of a shared alexandrine where the print sets it. The front of the page is read as the print orders it:
// the title, the dedication, the preface (which opens with Suetonius's Latin, kept) and the list of characters
// (SPEC.front).
//
// Speakers: in capitals, as the print heads them (ANTIOCHUS, ARSACE, BÉRÉNICE, PHÉNICE, TITUS, PAULIN, RUTILE), the
// direction after a name left out.
//
// Passages: the play is in verse, grouped by groupPlayLines with its speech seams recorded (speechSeams), each line on
// a line of its own, as phedre.mjs says. The dedication and the preface are prose, grouped with groupBlocks
// (scripts/lib/sources/prose-verse.mjs), the dedication's salutation, closing lines and signature set apart as the
// print sets them. The text sets no abbreviation. Nothing is left out.
//
// Sections: "À Monseigneur Colbert", "Préface", then one for each scene, "Acte I, scène 1" to "Acte V, scène 7" (five,
// five, four, eight and seven scenes).

import { didotPages, pinnedPages, playUnits, readPlay } from "./phedre.mjs";

const ID = "berenice";
const TITLE = "Bérénice";
/** The play, transcribed on one page, at a pinned revision. */
export const INDEX = null;
export const PAGES = [{ revid: 9890960, title: "Bérénice (éditions Didot, 1854)" }];
/** The digest of the page's paragraphs as rendered (pinnedPages). */
export const PAGES_SHA256 = "6bf1f7345b2de551d3cf5a83bcb201868ed71506a503bf5e18937148b3c8c882";
/**
 * How the reader takes the play (readPlay in phedre.mjs): the pieces before it, its scenes, the corrections the
 * transcription marks (taken, or the print kept) and the errata, the transcription's departures from the print, each read
 * on the scans: [as transcribed, as printed, times].
 */
export const SPEC = {
  id: ID,
  front: [
    { heading: ["BÉRÉNICE,", "TRAGÉDIE. — 1670."], label: null },
    { heading: ["À MONSEIGNEUR COLBERT,", "SECRÉTAIRE D’ÉTAT, CONTRÔLEUR GÉNÉRAL DES FINANCES, SURINTENDANT DES BÂTIMENTS, GRAND TRÉSORIER DES ORDRES DU ROI, MARQUIS DE SEGNELAY, etc."], label: "À Monseigneur Colbert", closing: 3 },
    { heading: ["PRÉFACE"], label: "Préface" },
    { heading: ["PERSONNAGES."], label: null },
  ],
  scenes: [5, 5, 4, 8, 7],
  misprints: [
    [".", "", 1],
    ["", ";", 1],
    ["", "Elle sortait, Seigneur.", 1],
    ["embrarassée", "embarrassée", 1],
  ],
  printed: [],
  errata: [
    ["construire ce qu’il pense.", "construire ce qu’il pense ?", 1],
    ["Elle sortait, Seigneur.", "Elle sortait, seigneur.", 1],
    ["vouliez vous soustraire.", "vouliez vous soustraire,", 1],
  ],
};

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Berenice",
  language: "fr",
  author: "Jean Racine",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  // First printed in 1671, after its first performance in November 1670.
  yearLabel: "1671",
  description:
    "Devenu empereur, Titus doit renvoyer de Rome la reine Bérénice, qu'il aime et dont il est aimé, tandis qu'Antiochus l'aime en silence ; tous trois se séparent sans que le sang coule, la tragédie avec l'épître à Colbert et la préface de Racine.",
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
