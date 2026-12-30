// Zadig, ou la Destinée, Voltaire (1747, as Memnon; 1748 as Zadig).
//
// Source: French Wikisource, "Zadig" (ROOT, pinned at revision 9603489), whose table lists the page of the approbation
// and the dedicatory epistle and the twenty-one chapter pages (PAGES), each pinned to its revision and read as
// MediaWiki renders it (wsRenderedPages, cached as .cache/web/fr/ws/parse-<revid>.json); the module checks that the
// table lists those pages, in that order. The pages transclude the scan "Voltaire - Œuvres complètes Garnier
// tome21.djvu" (archive.org's oeuvrescomplte21voltuoft), whose pages are all validated (checkQuality throws for any
// page below proofread); the headings and paragraphs taken are pinned by their digest (SHA256).
//
// Edition: Œuvres complètes de Voltaire, edited by Louis Moland, Garnier frères, Paris, tome XXI, Romans (1879), pp.
// 31–93 (scan pages 57–119): Voltaire's final text, with the two chapters the Kehl edition added ("La Danse" and "Les
// Yeux bleus", chapters XIV and XV, where Moland sets them). The validated transcription is chosen over Project
// Gutenberg #4647, one volunteer's OCR of Beuchot's edition.
//
// What is taken: Voltaire's "Approbation" and the "Épître dédicatoire de Zadig à la sultane Sheraa, par Sadi", parts of
// the tale's fiction, and the twenty-one chapters, from "Du temps du roi Moabdar il y avait à Babylone un jeune homme
// nommé Zadig" to "et Zadig bénissait le Ciel.". Left out: the title page and the notes at the foot of the pages
// (Moland's and Beuchot's, with Voltaire's few among them), as every work leaves its notes out.
//
// Cleaning: as candide.mjs reads the tales of the same volume (molandSections): French spacing set on every line,
// italics gone, the transcription's accents on capitals kept, the print's misprints the transcription marks
// ({{coquille}}) taken where they mend one (MISPRINTS). The verse the tale quotes (the two halves of the tablet in
// chapter IV, the courtiers' song in chapter VI) keeps its lines, and the epistle's date and signature are lines set
// apart.
//
// Errata: the transcription departs from its scan in many places, another edition's readings laid over Moland's pages
// ("répond-il" for the print's "répondit-il", "aux pieds" for "au pied", "paierait" for "payerait", and commas, colons
// and semicolons the print sets otherwise). It was collated with two independent OCR readings of the printing,
// archive.org's reading of the scan itself (the Toronto copy, ABBYY) and of another copy of the same volume
// (india.history.resource.78337, Tesseract), and every place where the transcription differs from them was settled:
// where both readings agree on a word against the transcription, their word is the print's; every other difference that
// could be a reading, and every difference of punctuation, was read on the page image. The print's readings are
// restored (ERRATA, 90 places, each with its scan page): about 3.5 departures in 1,000 words, above the 2 a
// transcription may keep, so the text as built is the collated one, which has none of the departures found. The print's
// own misprints the transcription mends without marking them ("un plaie", "de qu'il éprouvait", "cents coups",
// "possesssion") keep the transcription's correction. Thirteen passages, the first, the middle, the last and ten at
// random, were then read whole against the page images: one comma was found and is taken out; the rest agree.
//
// Sections: "Approbation", "Épître dédicatoire", and the twenty-one chapters, labelled with the print's numerals and
// titles, in the case of its table of contents ("Chapitre I. Le borgne").
//
// Grouping: molandUnits (candide.mjs): groupSection from madame-bovary.mjs, section by section, with the abbreviations
// the text uses (M., MM., Mme, Mlle, St, chap.); nothing is left out, and each passage is read back against the text,
// character by character.

import { molandPages, molandSections, molandUnits, ROMAN } from "./candide.mjs";

const ID = "zadig";
const TITLE = "Zadig, ou la Destinée";

/** The root page, whose table lists the pages: [title, pinned revid]. */
export const ROOT = ["Zadig", 9603489];

/** The chapters' titles, as the table of contents gives them. */
const TITLES = [
  "Le borgne",
  "Le nez",
  "Le chien et le cheval",
  "L’envieux",
  "Les généreux",
  "Le ministre",
  "Les disputes et les audiences",
  "La jalousie",
  "La femme battue",
  "L’esclavage",
  "Le bûcher",
  "Le souper",
  "Le rendez-vous",
  "La danse",
  "Les yeux bleus",
  "Le brigand",
  "Le pêcheur",
  "Le basilic",
  "Les combats",
  "L’ermite",
  "Les énigmes",
];

/**
 * The pages, in order: [subpage, pinned revid, label, heading]. The first, the approbation and the epistle, has no
 * heading of its own (FRONT parts it); chapter XXI sets its title under its numeral.
 */
export const PAGES = [
  ["Épitre dédicatoire", 12769871, null, null],
  ...[
    13938717, 12769870, 12769897, 12769896, 12769893, 12769891, 12769890, 12769889, 12769888, 12769887, 12769886, 12769885, 12769884, 12769883, 12769882,
    12769880, 12769879, 12769878, 12769877, 12769876, 12769873,
  ].map((revid, i) => [
    `Chapitre ${ROMAN[i]}`,
    revid,
    `Chapitre ${ROMAN[i]}. ${TITLES[i]}`,
    i === 20 ? [`Chapitre ${ROMAN[i]}`, TITLES[i]] : `Chapitre ${ROMAN[i]}. ${TITLES[i]}`,
  ]),
];

/** The headings that part the first page: [subpage, the heading's lines, the section's label]. */
const FRONT = [
  ["Épitre dédicatoire", ["APPROBATION."], "Approbation"],
  ["Épitre dédicatoire", ["ÉPÎTRE DÉDICATOIRE", "DE ZADIG", "À LA SULTANE SHERAA", "PAR SADI."], "Épître dédicatoire"],
];

/** The SHA-256 of the pages' headings and paragraphs as rendered (see molandSections in candide.mjs). */
const SHA256 = "271bb622d10af8064cf79e226bc8e61747ecd6b75e79ef75c7908219f1526ddf";

/** The coquilles taken, [print, correction, times], with their scan pages. */
const MISPRINTS = [
  ["detersham", "Desterham", 1], // page 64: the name as the print spells it two lines above
  ["sonnez", "son nez", 1], // page 91: two words run together
];
/**
 * Where the transcription departs from its scan, each read on the page image or where both OCR readings agree: [subpage, the transcription's
 * words, the print's, scan page], applied in this order (from each page's end).
 */
export const ERRATA = [
  ["Épitre dédicatoire", "juger ; car", "juger : car", 58],
  ["Épitre dédicatoire", "assuré monsieur le", "assuré M. le", 57],
  ["Chapitre I", "après l’abcès", "après, l’abcès", 60],
  ["Chapitre I", "Sémire évanouie", "Sémire, évanouie", 60],
  ["Chapitre I", "fortune rendaient", "fortune, rendaient", 59],
  ["Chapitre I", "naissance et", "naissance, et", 59],
  ["Chapitre I", "de l’état que", "de l’État que", 59],
  ["Chapitre I", "l’être ; car", "l’être : car", 59],
  ["Chapitre II", "Azora ayant", "Azora, ayant", 61],
  ["Chapitre II", "? qui vous", "? Qui vous", 61],
  ["Chapitre II", "colère, et", "colère et", 61],
  ["Chapitre II", "jour Azora", "jour, Azora", 61],
  ["Chapitre III", "lui rapporter ses", "lui apporter ses", 65],
  ["Chapitre III", "l’amende des quatre", "l’amende de quatre", 65],
  ["Chapitre III", "et à la", "et la", 65],
  ["Chapitre III", "enfin par", "enfin, par", 65],
  ["Chapitre III", "d’or, pour", "d’or pour", 64],
  ["Chapitre IV", "tous ; et", "tous, et", 69],
  ["Chapitre IV", "terre aux", "terre, aux", 69],
  ["Chapitre IV", "visage, et", "visage et", 68],
  ["Chapitre IV", "Zadig, parce", "Zadig parce", 67],
  ["Chapitre IV", "vanité ; car", "vanité : car", 67],
  ["Chapitre IV", "savant qui", "savant, qui", 66],
  ["Chapitre V", "Votre majesté seule", "Votre Majesté seule", 71],
  ["Chapitre V", "maîtresse qu’on", "maîtresse, qu’on", 71],
  ["Chapitre V", "doux ; c’était", "doux : c’était", 71],
  ["Chapitre V", "hier Zadig", "hier, Zadig", 71],
  ["Chapitre V", "de la ville", "de ville", 70],
  ["Chapitre VI", "mot frappa Zadig", "mot frappe Zadig", 72],
  ["Chapitre VI", "Zadig ayant", "Zadig, ayant", 71],
  ["Chapitre VII", "» la reine", "» La reine", 75],
  ["Chapitre VII", "matin les", "matin, les", 75],
  ["Chapitre VII", "d’expédier le", "d’expédier, le", 75],
  ["Chapitre VIII", "vue, et", "vue ; et", 78],
  ["Chapitre IX", "! répond-il ;", "! répondit-il ;", 82],
  ["Chapitre IX", "lui tire", "lui, tire", 82],
  ["Chapitre IX", "L’Égyptien hors", "L’Égyptien, hors", 82],
  ["Chapitre X", "à votre grandeur d’ordonner", "à Votre Grandeur d’ordonner", 85],
  ["Chapitre XII", "Grec : est-ce", "Grec ; est-ce", 89],
  ["Chapitre XIII", "énorme, en", "énorme en", 91],
  ["Chapitre XIV", "! j’espère que", "! J’espère que", 94],
  ["Chapitre XIV", "Zadig ; les", "Zadig, les", 93],
  ["Chapitre XIV", "confiance, que", "confiance que", 93],
  ["Chapitre XIV", "trompé, et", "trompé et", 93],
  ["Chapitre XIV", "les différents entre", "les différends entre", 92],
  ["Chapitre XIV", "? mais il", "? Mais il", 92],
  ["Chapitre XV", "l’adora : mais", "l’adora ; mais", 96],
  ["Chapitre XV", "Falide ; c’était", "Falide : c’était", 96],
  ["Chapitre XV", "d’étonnement, et", "d’étonnement et", 96],
  ["Chapitre XV", "qui sa majesté n’avait", "qui Sa Majesté n’avait", 96],
  ["Chapitre XV", "rien. Le roi", "rien. » Le roi", 95],
  ["Chapitre XV", "mots le", "mots, le", 95],
  ["Chapitre XVI", "Enfin doucement", "Enfin, doucement", 100],
  ["Chapitre XVI", "satrape, pour", "satrape pour", 99],
  ["Chapitre XVI", "Arabe qui", "Arabe, qui", 98],
  ["Chapitre XVII", "hommes ; je", "hommes : je", 102],
  ["Chapitre XVII", "lui paie.", "lui paye.", 101],
  ["Chapitre XVII", "me paierait point", "me payerait point", 101],
  ["Chapitre XVII", "se regardant comme", "se regardait comme", 100],
  ["Chapitre XVIII", "légèreté, et", "légèreté et", 108],
  ["Chapitre XVIII", "second il", "second, il", 108],
  ["Chapitre XVIII", "jour fut", "jour, fut", 108],
  ["Chapitre XVIII", "courrier, pour", "courrier pour", 108],
  ["Chapitre XVIII", "qui d’un", "qui, d’un", 106],
  ["Chapitre XVIII", "Missouf aux pieds de", "Missouf au pied de", 106],
  ["Chapitre XVIII", "muet m’avertît de", "muet m’avertit de", 104],
  ["Chapitre XVIII", "yeux dont", "yeux, dont", 104],
  ["Chapitre XVIII", "D ; il", "D : il", 104],
  ["Chapitre XVIII", "A ; il", "A : il", 104],
  ["Chapitre XIX", "envoyée ; c’eût", "envoyée : c’eût", 111],
  ["Chapitre XIX", "mage, déclarer", "mage déclarer", 111],
  ["Chapitre XIX", "tour : il", "tour ; il", 110],
  ["Chapitre XIX", "et lui", "et, lui", 110],
  ["Chapitre XIX", "régner ; ainsi on", "régner ; » ainsi on", 110],
  ["Chapitre XIX", "lendemain la", "lendemain, la", 109],
  ["Chapitre XIX", "combats ; car", "combats : car", 109],
  ["Chapitre XIX", "paraissait être plus", "paraissait plus", 108],
  ["Chapitre XX", "hasard ; tout", "hasard : tout", 116],
  ["Chapitre XX", "brûlée : mais", "brûlée ; mais", 116],
  ["Chapitre XX", "d’ascendant, que", "d’ascendant que", 114],
  ["Chapitre XX", "saisissement, il", "saisissement ; il", 114],
  ["Chapitre XX", "étonné introduisit", "étonné, introduisit", 113],
  ["Chapitre XX", "valet étonné", "valet, étonné", 113],
  ["Chapitre XX", "séparerez point de", "séparerez pas de", 113],
  ["Chapitre XX", "touchante, que", "touchante que", 113],
  ["Chapitre XXI", "gloire, et", "gloire et", 119],
  ["Chapitre XXI", "somme et", "somme, et", 119],
  ["Chapitre XXI", "reine qui", "reine, qui", 118],
  ["Chapitre XXI", "postérité et", "postérité, et", 118],
  ["Chapitre XXI", "lui-même, et", "lui-même et", 117],
];

/** How molandSections reads the tale. */
export const SPEC = {
  id: ID,
  pages: PAGES,
  front: FRONT,
  misprints: MISPRINTS,
  errata: ERRATA,
  apart: ["Le 10 du mois de schewal", "Sadi."],
  verse: 4,
  sha256: SHA256,
};

/** The paragraphs of a speech the print opens with « while the one before is still open, carried on with the guillemet de suite. */
const QUOTATIONS = { reopened: 8 };

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Zadig, or The Book of Fate",
  language: "fr",
  author: "Voltaire",
  category: "novels",
  yearLabel: "1747",
  description: "À Babylone, le sage Zadig, tour à tour comblé et persécuté, ministre, fugitif puis esclave, apprend de l'ermite Jesrad que la Providence passe les vues des hommes, et finit roi auprès d'Astarté.",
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
