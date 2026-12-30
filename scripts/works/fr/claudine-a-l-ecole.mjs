// Claudine à l'école, Colette (Paul Ollendorff, 1900, published under the name of Willy).
//
// Source: French Wikisource, "Claudine à l'École" (ROOT, pinned at revision 14815209), whose table lists the preface
// and the four parts of the text (PAGES), each pinned to its revision and read as MediaWiki renders it (novelPages in
// cheri.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module checks that the table lists those pages, in
// that order. The pages transclude the scan "Claudine a l'Ecole.pdf", whose pages are all validated, proofread twice
// (checkQuality throws for any page below proofread); the headings and paragraphs taken are pinned by their digest
// (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails loudly.
//
// Edition: Paul Ollendorff, Paris, a printing of 1902 of the text first published in 1900. The novel came out under
// the name of Willy (Henry Gauthier-Villars), whose preface presents Claudine's journal as a manuscript sent to him; it
// is part of the book as published, and stays. Colette, who wrote the novel, is named as its author, as every edition
// since hers has named her. Both are free: Willy died in 1931, Colette in 1954, and the book was published in 1900.
//
// What is taken: the preface, signed "Willy.", and the novel, from "Je m'appelle Claudine, j'habite Montigny" to
// "ça m'étonnera bien si je m'y amuse autant qu'à l'École.". Left out: the title pages, the closing "FIN", the
// footnotes (Claudine's glosses of the local words, "Bramant : confortablement, à l'aise", left out as the catalog
// leaves out every footnote), the table of contents (not part of the original work, as the page says) and Wikisource's
// header.
//
// Cleaning: as for Chéri (the reader of cheri.mjs): French spacing set on every paragraph and line, italics gone,
// raised letters inline ("Mlle", "no 2"), numerals the print sets in small capitals read in capitals ("Louis XV"). The
// fractions Claudine is set at the blackboard, which the transcription sets as formulas, read as their figures and a
// slash ("3525/5712"); the four points the print spaces apart before the end of the deputy's speech read ". . . .".
// The transcription marks the print's misprints it corrects ({{corr}}). Taken (MISPRINTS): doubled words and letters,
// dropped and turned letters ("indrécottable", "frambroise", "blouclés"), a dropped accent ("semera"). Refused
// (PRINTED): "toussotte" (twice), "m'époumonne" and "camelotte", spellings of the day that other prints of the period
// set too. The module throws on a correction it has not decided.
//
// Errata: the transcription was collated word by word with the scan's own text layer, and the places where the scan
// reads another word were read on the page image. Where the transcription departs from the scan, the print's reading
// is restored (ERRATA, 5 places, each with its scan page): a full stop it drops, a misread Latin name ("limax flacus"
// for "flavus"), two
// words broken over a page's turn and typed with letters twice ("occuppée", "instititutrice"), and a footnote's call
// typed as an asterisk besides the note. Pages read whole against the scan (21, 81, 181 and 281 of the print) differ
// from the text as built only where the transcription mends a slip of the print ("ménage-toi" for "ménage toi"), as
// the corrections it marks do.
//
// Lines set apart, as the print sets them: the preface's signature, the songs, poems and lines of verse the girls
// sing and recite, Luce's letter's salutation and signature, the inscriptions of the prize-giving ("SOYEZ LES
// BIENVENUS !"), the order of the girls on their bench, and the deputy's salutation and the row of points that stands
// for his speech, each a line of its own. Scene breaks: the row of points after the description of the woods, and the
// wider space the print leaves between two paragraphs; the passage after each opens after a hard break
// (`breakBefore`), which no merge crosses.
//
// Sections: the preface ("Préface"), and the four parts of the novel, which the print opens on a fresh page with a
// wide space and no heading ("Première partie" to "Quatrième partie", as Wikisource's table numbers them).
//
// Grouping: novelUnits from cheri.mjs, which groups each scene as madame-bovary.mjs's groupSection does (groupCut,
// cutting a sentence longer than a card at its clauses, then reading every passage back against the text, character
// by character), with the abbreviations the text uses (M., Mme, Mlle) given to the sentence rules.

import { NOVEL_ABBREVIATIONS, novelPages, novelSections, novelUnits } from "./cheri.mjs";

const ID = "claudine-a-l-ecole";
const TITLE = "Claudine à l'école";

/** The root page, whose table lists the preface and the parts: [title, pinned revid]. */
export const ROOT = ["Claudine à l’École", 14815209];
/** The pages, in order: [title, pinned revid, headings]; the parts have none. */
export const PAGES = [
  ["Claudine à l’École/Préface", 12221672, [["PRÉFACE", "Préface"]]],
  ["Claudine à l’École/Partie 1", 12221676, [[null, "Première partie"]]],
  ["Claudine à l’École/Partie 2", 12221679, [[null, "Deuxième partie"]]],
  ["Claudine à l’École/Partie 3", 12221681, [[null, "Troisième partie"]]],
  ["Claudine à l’École/Partie 4", 12221682, [[null, "Quatrième partie"]]],
];
/** The SHA-256 of the pages' headings and paragraphs as read (see novelSections in cheri.mjs). */
const PARAGRAPHS_SHA256 = "237b7e7a05991dba3dd657cce09f448b59a7a048ee212368a10b41badc430616";

/** The print's misprints the transcription corrects, each [print, correction, times], with the scan pages. */
export const MISPRINTS = [
  ["exècre", "j’exècre", 1], // page 43
  ["souven", "souvent,", 1], // page 43
  ["tou", "tout", 1], // page 67
  ["courbé", "courbe", 1], // page 80
  ["indrécottable", "indécrottable", 1], // page 92
  ["),", ",", 1], // page 121
  ["vous", "vous\u00A0?", 1], // page 139
  ["elle", "elles", 1], // page 142
  ["secourons", "secouerons", 1], // page 149
  ["pas pas", "pas", 1], // page 153
  ["fe ferai", "ferai", 1], // page 156
  ["et et", "et", 1], // page 196
  ["adddoré", "adoré", 1], // page 198
  ["qne", "que", 1], // page 285
  ["s’incrivent", "s’inscrivent", 1], // page 299
  ["semera", "sèmera", 1], // page 310
  ["un un", "un", 1], // page 311
  ["laisant", "laissant", 1], // page 321
  ["frambroise", "framboise", 1], // page 334
  ["blouclés", "bouclés", 1], // page 340
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [
  ["toussotte", "toussote", 2], // pages 32, 260
  ["m’époumonne", "m’époumone", 1], // page 59
  ["camelotte", "camelote", 1], // page 150
];
/** Where the transcription departs from the scan, each read on the page image: [title, the transcription's words, the print's]. */
export const ERRATA = [
  ["Claudine à l’École/Partie 1", "parce qu’on est enfermé", "parce qu’on est enfermé."], // page 49
  ["Claudine à l’École/Partie 1", "un limax flacus", "un limax flavus"], // page 53
  ["Claudine à l’École/Partie 1", "bien plaisante, arriée* ;", "bien plaisante, arriée ;"], // page 124: the footnote's call, typed twice
  ["Claudine à l’École/Partie 2", "est occuppée à écrire", "est occupée à écrire"], // pages 158–159
  ["Claudine à l’École/Partie 3", "son instititutrice", "son institutrice"], // pages 246–247
];

/**
 * The print's quotations, read in today's way (novelUnits in cheri.mjs). The print opens with « an exchange that the
 * replies carry on, each opening with its dash, and closes it with » after the last reply, or not at all where the
 * narration takes up again: the exchange is then closed at the end of the paragraph before the narration
 * (`closeBefore`), or of the scene (CLOSINGS), and so it is before a new voice that the print quotes after a dash with
 * guillemets of its own (Roubaud's "— « Mademoiselle Claudine » !", which breaks into Luce's exchange and keeps its
 * marks). A reply that opens with its dash alone and that the print closes with » is opened with « (`openAt`).
 */
export const QUOTATIONS = {
  reopened: 0,
  closeBefore: [
    "Je ne peux pas m’empêcher de rire\u202F; elle",
    "Tralala\u202F! Pareilles toutes deux",
    "Car la passion des «\u202Farticles de bureau",
    "Ce n’est pas un sujet trop idiot",
    "La pauvre Marie, tout essoufflée",
    "Pas de réponse, silence toujours.",
    "On «\u202Fainde\u202F» volontiers",
    "—\u00A0«\u202FMademoiselle Claudine\u202F»",
  ],
  openAt: ["—\u00A0Mesdemoiselles je pense que vous ne vous faites pas"],
};

/** The exchanges the print leaves open at a scene's end: [opening words of its last paragraph, times]. */
export const CLOSINGS = [["—\u00A0Comme ça, je veux bien.", 1]];

/** The text as sections (see novelSections in cheri.mjs). */
export const sectionsOf = (rendered) =>
  novelSections(rendered, {
    id: ID,
    pages: PAGES,
    drop: [[4, "FIN"]],
    errata: ERRATA,
    misprints: MISPRINTS,
    printed: PRINTED,
    numerals: 6,
    fractions: 1,
    points: 1,
    breaks: 70,
    dots: ["break", "line"],
    closings: CLOSINGS,
    runOn: 1,
    sha256: PARAGRAPHS_SHA256,
  });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Claudine at School",
  language: "fr",
  author: "Colette",
  category: "novels",
  yearLabel: "1900",
  description: "À Montigny, Claudine, quinze ans, raconte une année de l'école communale, les amours de la directrice Mlle Sergent et de l'institutrice Aimée Lanthenay, le brevet et l'inauguration des écoles par le ministre.",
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
