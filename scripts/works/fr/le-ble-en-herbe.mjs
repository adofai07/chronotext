// Le Blé en herbe, Colette (Le Matin, 1922–1923, unfinished; Ernest Flammarion, 1923).
//
// Source: French Wikisource, "Le Blé en herbe" (ROOT, pinned at revision 15082822), whose table lists the seventeen
// chapter pages (PAGES), each pinned to its revision and read as MediaWiki renders it (novelPages in cheri.mjs, cached
// as .cache/web/fr/ws/parse-<revid>.json); the module checks that the table lists those pages, in that order. The
// pages transclude the scan "Colette - Le Blé en herbe, 1923.djvu", whose pages are all validated, proofread twice
// (checkQuality throws for any page below proofread); the headings and paragraphs taken are pinned by their digest
// (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails loudly.
//
// Edition: Ernest Flammarion, Paris, 1923, the first edition. Le Matin printed the novel as a serial and stopped after
// the fifteenth instalment; the book gives the whole of it, the last two chapters at the length Colette wrote them
// (the sixteenth runs over seventy-seven pages).
//
// What is taken: the seventeen chapters, from "— Tu vas à la pêche, Vinca ?" to "que cela… que cela… »". Left out:
// the title pages, the half-title "Le blé en herbe" over the first chapter, the "FIN" that closes the print, the
// publisher's list of works, the table of contents (not part of the original work, as the page says) and Wikisource's
// header.
//
// Cleaning: as for Chéri (the reader of cheri.mjs): French spacing set on every paragraph, italics gone, raised
// letters inline. The transcription marks the corrections it makes ({{corr}}, which renders the correction with what
// the scan shows as its title). Taken (MISPRINTS): the print's misprints ("échangaient", "tibutant", "arrrêter", the
// misnumbered seventeenth chapter, which the print heads "XVI"), and the letters the scan loses where its pages are
// stained or cut at the margin ("?ui", "impa?????"), which the transcription restores as the sense requires. Refused
// (PRINTED): "l'arome", the spelling of the Académie's dictionary until 1935. The module throws on a correction it has
// not decided. The transcription was collated word by word with the scan's own text layer, and the places where the
// text layer reads another real word were read on the page image: the transcription had the print's word each time
// but once, where it mends a dropped accent ("d'avoir pleuré", page 148) as the corrections it marks do. A page read
// whole (65 of the print) differs from it nowhere. ERRATA put right the places where the transcription departs from
// the scan, each read on the page image: two full stops it drops (page 86), and three paragraphs it parts at a page's
// turn where the print runs on
// (pages 32–33, 109–110 and 255–256). Where the print itself drops a full stop at a paragraph's end and the
// transcription leaves it so ("J'en ai seize", page 53), the print's text stays.
//
// Quotations: Philippe's thoughts in the last chapter hold the words he means to say to Vinca; the print closes the
// two quotations with one mark, or leaves the inner one open where the next paragraph carries his thoughts on with its
// «. Each such paragraph is given the closing marks it lacks (CLOSINGS), and a « that carries the thoughts on becomes
// the guillemet de suite, as today's typography sets them.
//
// Scene breaks: the asterism the print sets in the second chapter, and the wider space it leaves in the sixteenth;
// the passage after each opens after a hard break (`breakBefore`), which no merge crosses.
//
// Sections: "Chapitre I" to "Chapitre XVII", as the print heads them with their numerals alone.
//
// Grouping: novelUnits from cheri.mjs, which groups each scene as madame-bovary.mjs's groupSection does (groupCut,
// cutting a sentence longer than a card at its clauses, then reading every passage back against the text, character
// by character), with the abbreviations the text uses (M., Mme, Mlle) given to the sentence rules.

import { NOVEL_ABBREVIATIONS, novelPages, novelSections, novelUnits } from "./cheri.mjs";
import { PARAGRAPH } from "./la-bete-humaine.mjs";

const ID = "le-ble-en-herbe";
const TITLE = "Le Blé en herbe";

/** The root page, whose table lists the chapter pages: [title, pinned revid]. */
export const ROOT = ["Le Blé en herbe", 15082822];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII"];
const REVIDS = [15082840, 15082839, 15082838, 15082837, 15082836, 15082835, 15082834, 15082832, 15082831, 15082830, 15082829, 15082828, 15082827, 15082826, 15082825, 15082824, 15082823];
/** The chapter pages, in order: [title, pinned revid, headings]. */
export const PAGES = REVIDS.map((revid, i) => [`Le Blé en herbe/${String(i + 1).padStart(2, "0")}`, revid, [[ROMAN[i], `Chapitre ${ROMAN[i]}`]]]);
/** The SHA-256 of the pages' headings and paragraphs as read (see novelSections in cheri.mjs). */
const PARAGRAPHS_SHA256 = "3dcb5bccdc789aa937c4b7896dbae0b2fde1f42bda3ff0094a2dc5b4321e2f74";

/** The corrections taken, each [what the scan shows, correction, times], with the scan pages. */
export const MISPRINTS = [
  ["berc i", "berçait", 1], // page 17
  ["échangaient", "échangeaient", 1], // page 17
  ["Voyez la", "Voyez-la", 1], // page 30
  ["??", "ne", 1], // page 61
  ["larmes???", "larmes.", 1], // page 95
  ["impa?????", "impassible, où", 1], // page 95
  ["blessè????", "blessèrent Philippe.", 1], // page 95
  ["e? ????", "en blanc", 1], // page 99
  ["celle là", "celle-là", 1], // page 118
  ["", ".", 3], // pages 167, 180, 192: a full stop the print drops
  ["cet?? ?ombe", "cette combe", 1], // page 178
  ["est-c?", "est-ce", 1], // page 180
  // Page 181, its left margin cut off in the scan.
  ["?ue", "que", 1],
  ["?on", "mon", 1],
  ["Illimité", "illimité", 1],
  ["?e", "ce", 1],
  ["?e", "de", 3], // twice, and page 247
  ["?a", "La", 1],
  ["?ans", "dans", 1],
  ["?ui", "qui", 1],
  ["?aintenant", "maintenant", 1],
  ["?apier", "papier", 1],
  ["?olorée", "colorée", 1],
  ["?checs", "échecs", 1],
  ["Li-/?ette", "Lisette", 1],
  ["la", "la", 1],
  ["Phi-/ippe", "Philippe", 1],
  ["?’aller", "d’aller", 1],
  ["songea-/-il", "songea-t-il", 1],
  ["?iens", "Viens", 1], // page 201
  ["arrrêter", "arrêter", 1], // page 218
  ["tibutant", "titubant", 1], // page 233
  ["sou-/frir", "souffrir", 1], // page 233
  ["XVI", "XVII", 1], // page 253: the print heads the last chapter "XVI"
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [
  ["l’arome", "l’arôme", 1], // page 62: the spelling of the Académie's dictionary until 1935
];
/** Where the transcription departs from the scan, each read on the page image: [title, the transcription's words, the print's]. */
export const ERRATA = [
  ["Le Blé en herbe/02", `plus qu’une${PARAGRAPH}Vinca consternée`, "plus qu’une Vinca consternée"], // pages 32–33
  ["Le Blé en herbe/07", "un peu hautain", "un peu hautain."], // page 86
  ["Le Blé en herbe/07", "Des bêtises J’ai", "Des bêtises. J’ai"], // page 86
  ["Le Blé en herbe/09", `dans la voix de${PARAGRAPH}Mme Dalleray`, "dans la voix de Mme Dalleray"], // pages 109–110
  ["Le Blé en herbe/17", `besogne.${PARAGRAPH}C’était pour toi`, "besogne. C’était pour toi"], // pages 255–256
];

/**
 * Philippe's thoughts in the last chapter, which the print opens with « and closes with one » for two (the words he
 * means to say to Vinca inside his thoughts), or leaves open where the next paragraph carries them on with its «: each
 * paragraph named is given the closing marks it lacks, as today's typography sets them ([opening words, times]).
 */
export const CLOSINGS = [
  ["«\u202FMais elle, est-ce qu’elle dort\u202F?", 1], // page 253: "… emmenons Lisette. »"
  ["«\u202FJe lui dirai\u00A0: «\u202FTu penses bien", 1], // page 255: "… que je me trompe…"
  ["«\u202FJe lui dirai\u00A0: «\u202FC’est un rêve prématuré", 1], // page 256: "… courons sur le sable… »"
];

/** The chapters as sections (see novelSections in cheri.mjs). */
export const sectionsOf = (rendered) =>
  novelSections(rendered, {
    id: ID,
    pages: PAGES,
    drop: [
      [0, "Le blé en herbe"],
      [16, "FIN"],
    ],
    errata: ERRATA,
    misprints: MISPRINTS,
    printed: PRINTED,
    breaks: 2,
    closings: CLOSINGS,
    sha256: PARAGRAPHS_SHA256,
  });

/** The print's quotations, read in today's way (carriedSections in madame-bovary.mjs). */
export const QUOTATIONS = { reopened: 2 };

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Ripening Seed",
  language: "fr",
  author: "Colette",
  category: "novels",
  yearLabel: "1923",
  description: "Sur la côte bretonne, Philippe et Vinca, amis d'enfance de seize et quinze ans, voient leur amour troublé quand une dame en blanc, Mme Dalleray, fait de Philippe son amant d'un été.",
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
