// La Symphonie pastorale, André Gide (La Nouvelle Revue française, 1919; Éditions de la Nouvelle Revue française,
// 1919).
//
// Source: French Wikisource, "La Symphonie pastorale/Texte entier" (PAGES, pinned at revision 12214376), the whole
// text on one page, read as MediaWiki renders it (novelPages in cheri.mjs, cached as
// .cache/web/fr/ws/parse-<revid>.json). The page transcludes the scan "Gide - La Symphonie pastorale.pdf", whose pages
// are all validated, proofread twice (checkQuality throws for any page below proofread); the headings and paragraphs
// taken are pinned by their digest (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails
// loudly. (The work's main page, which parts the text over two pages, transcludes the same scan pages.)
//
// Edition: Librairie Gallimard, Éditions de la Nouvelle Revue française, a printing of 1934 of Gide's text, first
// published in 1919. Collated with a printing of 1925 (archive.org, lasymphoniepasto00andr_0, read in its OCR), it
// gives the same text but in two past participles, where the 1934 printing sets "laissé" and the 1925 one "laissée":
// "L'aveugle s'est laissée emmener" (page 18 of the print) and "elle s'était laissée glisser" (page 21). Those two take
// the 1925 reading (READINGS_1925), so that the text is Gide's as printed before 1931.
//
// What is taken: Gide's dedication ("À Jean Schlumberger", as the print sets it, in capitals) and the two notebooks,
// from "La neige qui n'a pas cessé de tomber depuis trois jours" to "et le mien plus aride que le désert.". Left out:
// the title pages, the table of contents and Wikisource's header.
//
// Cleaning: as for Chéri (the reader of cheri.mjs): French spacing set on every paragraph and line, italics gone, the
// numerals of the Bible's chapters, which the print sets in small capitals, read in capitals ("Rom. XIV, 15"). The
// transcription marks the print's misprints it corrects ({{corr}}). Taken (MISPRINTS): a dropped apostrophe, a dropped
// closing guillemet, the dash of two replies the print leaves out, and two points where the print sets the three of
// an ellipsis. Refused (PRINTED): "10 mars." and "12 mars.", which the print sets in lower case over two entries of
// the first notebook (the transcription capitalises them as the others). The module throws on a correction it has not
// decided.
//
// Errata: the transcription was collated word by word with the scan's own text layer and with the OCR of the 1925
// printing, and every place where a witness reads another word was read on the page image. Where the transcription
// departs from the scan, the print's reading is restored (ERRATA, 5 places, each with its scan page): it gives a few
// words as a later edition prints them ("quelques succès", "obtusément", "en couleurs", "du reste", "si tôt", where
// both printings read "quelque succès", "obtusement", "en couleur", "de reste" and "sitôt"). Pages read whole against
// the scan (18, 21, 30, 58, 73, 79, 89, 125 of the print) differ from the text as built nowhere else. The 1934
// printing also abbreviates "Mademoiselle" (the 1925 one spells it out, and sets "Mademoiselle de la M."); that is
// the printer's typography, and the 1934 printing's stays.
//
// Lines set apart, as the print sets them: the dedication, and the dates the pastor sets over the entries of his
// journal, each a line of its own. Each dated entry opens after a hard break (`breakBefore`), which no merge crosses,
// as the print leaves a wider space before its date; so does the wider space the print leaves inside an entry.
//
// Sections: the dedication ("Dédicace"), "Premier cahier" and "Deuxième cahier", as the print heads the notebooks.
//
// Grouping: novelUnits from cheri.mjs, which groups each scene as madame-bovary.mjs's groupSection does (groupCut,
// cutting a sentence longer than a card at its clauses, then reading every passage back against the text, character
// by character), with the abbreviations the text uses (M., Mme, Mlle) given to the sentence rules.

import { NOVEL_ABBREVIATIONS, novelPages, novelSections, novelUnits } from "./cheri.mjs";

const ID = "la-symphonie-pastorale";
const TITLE = "La Symphonie pastorale";

/** The whole text on one page: [title, pinned revid, headings]. */
export const PAGES = [
  [
    "La Symphonie pastorale/Texte entier",
    12214376,
    [
      ["PREMIER CAHIER", "Premier cahier"],
      ["DEUXIÈME CAHIER", "Deuxième cahier"],
    ],
  ],
];
/** The SHA-256 of the page's headings and paragraphs as read (see novelSections in cheri.mjs). */
const PARAGRAPHS_SHA256 = "944a49f7a3ebbea69f7d83cb6b1feb7ea2298762b2188db8f96897f00f49183a";
/** The section of the dedication. */
export const DEDICATION = "Dédicace";

/** The print's misprints the transcription corrects, each [print, correction, times], with the scan pages. */
export const MISPRINTS = [
  ["n était", "n’était", 1], // page 17
  ["", "\u00A0»", 1], // page 58
  ["", "— ", 2], // pages 85, 93: the dash that opens a reply
  ["..", "…", 1], // page 125
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [
  ["mars", "Mars", 2], // pages 83, 91: "10 mars.", "12 mars."
];
/** Where the transcription departs from the scan, each read on the page image: [title, the transcription's words, the print's]. */
export const ERRATA = [
  ["La Symphonie pastorale/Texte entier", "remporter quelques succès", "remporter quelque succès"], // scan page 43 (page 40)
  ["La Symphonie pastorale/Texte entier", "demeurait obtusément convaincue", "demeurait obtusement convaincue"], // scan page 43 (page 40)
  ["La Symphonie pastorale/Texte entier", "inscrite en couleurs sur leurs ailes", "inscrite en couleur sur leurs ailes"], // scan page 51 (page 48)
  ["La Symphonie pastorale/Texte entier", "sachant du reste que", "sachant de reste que"], // scan page 67 (page 64)
  ["La Symphonie pastorale/Texte entier", "m’attendait point si tôt", "m’attendait point sitôt"], // scan page 72 (page 69)
];
/** The two past participles the 1925 printing sets as "laissée" (see the header): [title, the 1934 words, the 1925 ones]. */
export const READINGS_1925 = [
  ["La Symphonie pastorale/Texte entier", "L’aveugle s’est laissé emmener", "L’aveugle s’est laissée emmener"], // scan page 21 (page 18)
  ["La Symphonie pastorale/Texte entier", "elle s’était laissé glisser", "elle s’était laissée glisser"], // scan page 24 (page 21)
];

/** A date the pastor sets over an entry: "10 Février 189…", "28 Févr.", "29", "Nuit du 19 Mai.", "28 au soir." */
export const ENTRY_DATE = /^(Nuit du )?\d+( \p{L}+\.?)?( 189…| au soir\.)?$/u;

/** The print's quotations, read in today's way (novelUnits in cheri.mjs). */
export const QUOTATIONS = { reopened: 0 };

/** The text as sections (see novelSections in cheri.mjs). */
export const sectionsOf = (rendered) =>
  novelSections(rendered, {
    id: ID,
    pages: PAGES,
    front: [{ page: 0, label: DEDICATION, lines: ["À", "JEAN SCHLUMBERGER"] }],
    errata: [...ERRATA, ...READINGS_1925],
    misprints: MISPRINTS,
    printed: PRINTED,
    numerals: 4,
    breaks: 20,
    breakSpace: 1,
    entries: { sections: ["Premier cahier", "Deuxième cahier"], date: ENTRY_DATE },
    sha256: PARAGRAPHS_SHA256,
  });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Pastoral Symphony",
  language: "fr",
  author: "André Gide",
  category: "novels",
  yearLabel: "1919",
  description: "Dans le journal qu'il tient l'hiver dans le Jura, un pasteur raconte comment il a recueilli et instruit Gertrude, une jeune aveugle qu'il aime sans se l'avouer, et que l'opération qui lui rend la vue mène à la mort.",
  books: [
    {
      title: TITLE,
      load: (helpers) => novelPages(helpers, { id: ID, root: null, pages: PAGES }),
      units: (rendered, helpers) => {
        const units = novelUnits(sectionsOf(rendered), helpers, { id: ID, abbreviations: NOVEL_ABBREVIATIONS, quotations: QUOTATIONS });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
