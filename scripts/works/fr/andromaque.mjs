// Andromaque, Jean Racine (1639–1699): the tragedy in five acts, first played before the court on 17 November 1667 and
// printed in 1668 (Paris, Théodore Girard); with Racine's dedication to Madame (Henriette d'Angleterre) and his two
// prefaces.
//
// Source: French Wikisource, "Andromaque (Racine, éditions Didot, 1854)" (INDEX, pinned at revision 12367255), whose
// list of parts names the nine pages read here (PAGES: the dedication, the two prefaces, the list of characters and the
// five acts), each pinned to its revision and read with the reader of Didot's Racine in scripts/works/fr/phedre.mjs
// (see its header); the module checks that the index lists those pages, in that order. They transclude pages 96–117 of
// the scan "Racine - Œuvres, Didot, 1854.djvu" (Œuvres de Jean Racine, précédées des Mémoires sur sa vie, par Louis
// Racine, Paris, Firmin-Didot frères, 1854, pp. 84–105), all of them proofread; checkQuality throws for any page below
// proofread. The digest of the pages' paragraphs as rendered is pinned (PAGES_SHA256).
//
// Edition: Didot prints Racine's final text (the play revised for the Œuvres of 1676 and 1697), in the spelling of its
// own day, with both prefaces: the first of 1668 and the second, which replaced it in 1676. The first edition of 1668
// (Girard, proofread on Wikisource) is the text before Racine's revisions; Mesnard's edition of 1865, validated there,
// is another editor's; Didot gives the four plays of the catalog by Racine in one edition.
//
// Measured against the scans before it was trusted: the whole play, with the dedication and the prefaces, was collated
// word by word and mark by mark with an OCR reading of the same page images (scripts/ocr/ocr.py, read for this check
// alone and used only to find where to look), and every difference was read on the page images. The transcription
// departs from the print in 16 places, about 1 in 1,000 words (SPEC.errata): readings ("ne la connaissaient guère" for
// the print's "connaissent", "qu'un autre" for "qu'une autre", "porté sur des soldats" for "par des soldats"),
// spellings ("déjà" for the print's "déja", "ô dieux" for "o dieux"), capitals after ? and ! where the print sets lower
// case ("est-ce Hermione ?", "j'y consens"), and stops (a "?" for a "!", a ";" for a ":", commas the print does not
// set). Read again against the scans afterwards, the first column of page 110 departs from it nowhere.
//
// Cleaning, as for Phèdre (phedre.mjs): French spacing set on every line and paragraph; the transcription's accents on
// capitals and its "…" kept; italics and small capitals ("Votre Altesse Royale") lose only their style. Where the print
// leaves out the full stop that ends a sentence at a line's end ("…pour ne rien obtenir", "…les laisser frapper"), or
// prints a full stop for a comma ("Et croit que. trop heureux"), the transcription's reading stays. The second preface
// quotes Virgil in Latin, verse set as lines, each row of dots the print sets across it for the lines it leaves out
// read as "…"; the print opens each line of the quotation again with «, and those lines carry it on with the guillemet
// de suite (»), as the plays' speeches do (Hector's farewell in Act III, Pyrrhus's oath in Act V), as French sets it
// now.
//
// Left out: the title lines (on the index page, which is not read), the list of characters with the line on the
// setting, the scene headings (their labels instead) and the cast lines under them, the editor's footnotes (the
// references to Virgil, Hérodote and the others, the notes on the dedicatee), which the rendering leaves out with their
// calls, the "FIN D'ANDROMAQUE" that closes the print, and, as in the other plays of the catalog, the stage directions
// ("à Pyrrhus", "à part", "se jetant aux pieds de Pyrrhus"), with the words the transcription repeats unseen to set the
// rest of a shared alexandrine where the print sets it.
//
// Speakers: in capitals, as the print heads them (ORESTE, PYLADE, PYRRHUS, PHŒNIX, ANDROMAQUE, HERMIONE, CLÉONE,
// CÉPHISE; the transcription's "Pyrrhus" and "Andromaque" in capitals too), the direction after a name left out.
//
// Passages: the play is in verse, grouped by groupPlayLines with its speech seams recorded (speechSeams), each line on
// a line of its own, as phedre.mjs says. The dedication and the prefaces are prose, grouped with groupBlocks
// (scripts/lib/sources/prose-verse.mjs), the dedication's salutation, closing lines and signature set apart as the
// print sets them, and Virgil's lines kept whole in one passage. The text sets no abbreviation. Nothing is left out.
//
// Sections: "À Madame", "Première préface", "Seconde préface", then one for each scene, "Acte I, scène 1" to "Acte V,
// scène 5" (four, five, eight, six and five scenes).

import { didotPages, pinnedPages, playUnits, readPlay } from "./phedre.mjs";

const ID = "andromaque";
const TITLE = "Andromaque";
/** The play's index page and its parts, each at a pinned revision. */
export const INDEX = { revid: 12367255, title: "Andromaque (Racine, éditions Didot, 1854)" };
export const PAGES = [
  { revid: 12367253, title: "Andromaque (Racine, éditions Didot, 1854)/À Madame" },
  { revid: 12367237, title: "Andromaque (Racine, éditions Didot, 1854)/Première Préface" },
  { revid: 12367239, title: "Andromaque (Racine, éditions Didot, 1854)/Seconde Préface" },
  { revid: 12367241, title: "Andromaque (Racine, éditions Didot, 1854)/Personnages" },
  { revid: 15531037, title: "Andromaque (Racine, éditions Didot, 1854)/Acte I" },
  { revid: 12367245, title: "Andromaque (Racine, éditions Didot, 1854)/Acte II" },
  { revid: 12367247, title: "Andromaque (Racine, éditions Didot, 1854)/Acte III" },
  { revid: 12367249, title: "Andromaque (Racine, éditions Didot, 1854)/Acte IV" },
  { revid: 12367251, title: "Andromaque (Racine, éditions Didot, 1854)/Acte V" },
];
/** The digest of the pages' paragraphs as rendered (pinnedPages). */
export const PAGES_SHA256 = "13ecc636a9409d1b7cc0a91e61ea90d43d4c06d8aae4fe92c8aed18351e0ca34";
/**
 * How the reader takes the play (readPlay in phedre.mjs): the pieces before it, its scenes, the corrections the
 * transcription marks (taken, or the print kept) and the errata, the transcription's departures from the print, each read
 * on the scans: [as transcribed, as printed, times].
 */
export const SPEC = {
  id: ID,
  front: [
    { heading: ["À MADAME."], label: "À Madame", closing: 4 },
    { heading: ["PREMIÈRE PRÉFACE"], label: "Première préface" },
    { heading: ["SECONDE PRÉFACE."], label: "Seconde préface" },
    { heading: ["PERSONNAGES."], label: null },
  ],
  scenes: [4, 5, 8, 6, 5],
  misprints: [],
  printed: [],
  errata: [
    ["ne la connaissaient guère", "ne la connaissent guère", 1],
    ["Lacedæmoniosque", "lacedæmoniosque", 1],
    ["Le très-humble, très-obéissant, et très-fidèle serviteur,", "Le très-humble, très-obéissant et très-fidèle serviteur,", 1],
    ["Phœnix ! J’y consens", "Phœnix ! j’y consens", 1],
    ["que vous me retenez ?", "que vous me retenez !", 1],
    ["Je fais ce que tu veux ; je consens", "Je fais ce que tu veux : je consens", 1],
    ["Je vous réponds déjà de son consentement", "Je vous réponds déja de son consentement", 1],
    ["Tu l’as vu, comme elle m’a traité.", "Tu l’as vu comme elle m’a traité.", 1],
    ["qu’en dépit de la Grèce,", "qu’en dépit de la Grèce", 1],
    ["un père au fils d’Hector,", "un père au fils d’Hector.", 1],
    ["Si je vous aime ! ô dieux !", "Si je vous aime ! o dieux !", 1],
    ["qui me voudra venger.", "qui me voudra venger,", 1],
    ["Ne souffre qu’à regret qu’un autre t’entretienne.", "Ne souffre qu’à regret qu’une autre t’entretienne.", 1],
    ["ma couronne et ma foi !", "ma couronne et ma foi,", 1],
    ["Que vois-je ? Est-ce Hermione", "Que vois-je ? est-ce Hermione", 1],
    ["Elle a trouvé Pyrrhus porté sur des soldats", "Elle a trouvé Pyrrhus porté par des soldats", 1],
  ],
};

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Andromache",
  language: "fr",
  author: "Jean Racine",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  // First printed in 1668, after its first performance in November 1667.
  yearLabel: "1668",
  description:
    "À Buthrote, Oreste aime Hermione, qui aime Pyrrhus, qui aime Andromaque, fidèle à Hector ; la captive consent à épouser Pyrrhus pour sauver son fils, et Oreste tue le roi sur l'ordre d'Hermione avant de sombrer dans la folie, la tragédie avec l'épître à Madame et les deux préfaces de Racine.",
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
