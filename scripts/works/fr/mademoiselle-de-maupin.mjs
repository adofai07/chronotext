// Mademoiselle de Maupin, Théophile Gautier (Eugène Renduel, 1835–1836; here G. Charpentier, 1880).
//
// Source: French Wikisource, "Mademoiselle de Maupin/Édition 1880" (ROOT, pinned at revision 14111357), whose table
// lists the preface's page and the seventeen chapter pages (PAGES), each pinned to its revision and read as MediaWiki
// renders it (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the
// module checks that the table lists those pages, in that order. The pages transclude the scan "Gautier - Mademoiselle
// de Maupin (Charpentier 1880).djvu", whose 421 pages taken are all validated (checkQuality throws for any page below
// proofread); the headings and blocks read are pinned by their digest (PARAGRAPHS_SHA256), so that a proofreader's
// later change to a scan page fails loudly.
//
// Edition: G. Charpentier, Paris, 1880, the "édition définitive" of the Bibliothèque-Charpentier, the text Gautier
// left, the only printing with a complete validated transcription. Project Gutenberg #14288 (which names no printing)
// served as a second witness.
//
// Checked against the scan: compared word by word and mark by mark with the scan's own text layer (the DjVu's OCR) and
// with Gutenberg's text, the transcription departs from the 1880 print at a handful of places in some 140,000 words:
// the dashes Gautier sets between two sentences of a paragraph (". — Il savait"), which it drops three times, a
// semicolon set as a colon twice, a comma, and the order of "Je ne sais — ; mais" (chapter IV). All are put right here
// (ERRATA), each read on the scan with its page. The text layer and Gutenberg's text, both in today's spelling, read
// "poète", "complètement", "privilège" where the print and the transcription have "poëte", "complétement",
// "privilége": the print's spelling stays. Page 201 of the scan, read whole (some 280 words), differs from the text
// nowhere.
//
// What is taken: Gautier's preface ("Une des choses les plus burlesques…", dated May 1834) and the seventeen chapters,
// from "Tu te plains, mon cher ami" to "dites-vous quelquefois mon nom dans un baiser.". Left out: the book's title
// over the preface, the closing "FIN.", the table of contents, Wikisource's header and footer.
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), since the rendering gives its no-break spaces as
// spaces. Italics go; the raised o of "in-8º" is set as º, as the corpus sets it. The transcription marks the print's
// misprints it corrects ({{corr}}, which renders the correction with the print's reading as its title). A correction
// of a reading that was French in no period (turned or dropped letters, a word that does not agree, "ou" for "où") is
// taken (MISPRINTS: "m'aprçus", "je vous ia donné", "blanc comme le fait"); one that changes a spelling or the print's
// stops is not, and the print's reading stays (PRINTED: "à priori", "en fait d'âmes; je m'y connais,"). The module
// throws on a correction it has not decided.
//
// Lines set apart, as the print sets them: the lines the preface sets in the middle of the page (the heading of its
// model articles, the verse it quotes, the barber's and the wall's signs) and its date; the row of points of chapter
// IV. The dialogues the print sets as a play sets them (chapter IV between Rosette and the narrator, "MOI", and
// chapter VI between Rosette and Théodore) keep each speaker's name, in capitals with any stage direction after it, on
// a line of its own over the speech ("ROSETTE, voyant que je ne dors plus."); no passage ends on a name (glueSpeeches).
//
// Quotations: Madeleine's letter that closes the book (chapter XVII) opens each of its paragraphs with « in the old
// way, read as the guillemet de suite that carries it on (REOPENED). Every other quotation opens and closes in its
// paragraph.
//
// Sections: "Préface", then "Chapitre I" to "Chapitre XVII", as the print heads them with their numerals alone. The
// print leaves no space between scenes inside a chapter.
//
// Grouping: groupSection from madame-bovary.mjs, chapter by chapter, the sentence rules given the abbreviations the
// text uses (ABBREVIATIONS in les-dieux-ont-soif.mjs: M., MM., Mme, Mlle, St, chap.), so that no passage ends on one:
// groupCut (scripts/lib/sources/long-sentences.mjs) groups as groupProse does after cutting each sentence longer than a
// card at its clauses, after a comma where no ; or : will do, and a fragment too short for a passage of its own joins a
// neighbour. Two sentences longer than a card whose clauses all stand between two dashes, which groupCut reads as an
// aside and does not cut, are cut after a semicolon (SPLITS). Nothing is left out: the module throws if anything would
// be. Each passage is then read back against the text, character by character, which proves that nothing is lost,
// repeated or changed. The reader is le-capitaine-fracasse.mjs's.

import { ABBREVIATIONS, applyErrata, checkErrata, MARK, renderedChapters, withAbbreviations } from "./les-dieux-ont-soif.mjs";
import { carriedSections, groupSection } from "./madame-bovary.mjs";
import { glueSpeeches, paragraphsOf, readPages, stanzas } from "./le-capitaine-fracasse.mjs";

const ID = "mademoiselle-de-maupin";
const TITLE = "Mademoiselle de Maupin";

/** The root page, whose table lists the pages: [title, pinned revid]. */
const ROOT = ["Mademoiselle de Maupin/Édition 1880", 14111357];
/** The pages, in order: [subpage, pinned revid, the heading it opens with, its label]. */
export const PAGES = [
  ["Préface", 4898084, "PRÉFACE", "Préface"],
  ["Chapitre 1", 4849653, "I", "Chapitre I"],
  ["Chapitre 2", 4849671, "II", "Chapitre II"],
  ["Chapitre 3", 4849673, "III", "Chapitre III"],
  ["Chapitre 4", 4849675, "IV", "Chapitre IV"],
  ["Chapitre 5", 4849677, "V", "Chapitre V"],
  ["Chapitre 6", 4849679, "VI", "Chapitre VI"],
  ["Chapitre 7", 4849681, "VII", "Chapitre VII"],
  ["Chapitre 8", 4849683, "VIII", "Chapitre VIII"],
  ["Chapitre 9", 4849685, "IX", "Chapitre IX"],
  ["Chapitre 10", 4869320, "X", "Chapitre X"],
  ["Chapitre 11", 4869322, "XI", "Chapitre XI"],
  ["Chapitre 12", 4849659, "XII", "Chapitre XII"],
  ["Chapitre 13", 4849661, "XIII", "Chapitre XIII"],
  ["Chapitre 14", 4849663, "XIV", "Chapitre XIV"],
  ["Chapitre 15", 4849665, "XV", "Chapitre XV"],
  ["Chapitre 16", 4849667, "XVI", "Chapitre XVI"],
  ["Chapitre 17", 4849669, "XVII", "Chapitre XVII"],
];
/** The SHA-256 of the pages' headings and blocks as read, before the errata (see readPages). */
const PARAGRAPHS_SHA256 = "393af3f309f8616b31e242662e06be31fdd572305331de16528e9bd1113cffb3";

/** The layout styles of the transcluded text: the furniture's and inline ones (""), and the blocks set apart. */
const STYLES = new Map([
  ["", ""],
  ["font-size:90%;", ""],
  ["clear:both", ""],
  ["margin-bottom:1.5em", ""],
  ["width:100%;padding-left:0px;padding-right:0px", ""],
  ["text-align:center;margin-left:25%;margin-right:25%", ""],
  ["text-align:right;float:right;max-width:33%", ""],
  ["text-align:left;float:left;max-width:33%", ""],
  ["text-transform:uppercase;", ""],
  ["border-bottom:0 none;", ""],
  ["font-size:70%;", ""],
  ["font-size:70%", ""],
  ["line-height:5;", ""],
  ["font-size:0;line-height:0;display:block;margin:0;padding:0;", ""],
  ["clear:both;margin:0em auto ;border-top-width:1px;border-top-style:solid;width:8em;height:0;page-break-before:avoid", ""],
  // A speaker's name over a speech (chapters IV and VI).
  ["text-align:center; page-break-after: avoid; margin: 1.5em 0 0.5em;", MARK.SPEAKER],
  // The lines the preface sets apart (a heading, verse it quotes, the signs it copies), the row of points in chapter
  // IV, the book's title over the preface and the print's closing "FIN.".
  ["text-align:center;clear:both;", MARK.CENTRE],
  ["font-size:90%;margin:5%;padding:0 0; text-align:center", MARK.CENTRE],
  ["text-align:center;clear:both;font-size:350%;", MARK.CENTRE],
  ["text-indent:0px; text-align:center; margin-top:5px; margin-bottom : 10px ; font-size : 90%", MARK.CENTRE],
  ["text-align:center;clear:both;font-variant:small-caps;", MARK.CENTRE],
  ["text-align:center;clear:both;font-size:85%;", MARK.CENTRE],
  ["display:block; text-indent:0; width:100%; margin:0 auto; text-align-last:justify; white-space:nowrap; overflow:hidden;", MARK.CENTRE],
  // The date under the preface.
  ["font-size:90%;padding-left:7.5em;text-indent:1.5em;text-align:justify;margin:0 0 0 0;", MARK.LEFT],
]);
/** The rule under the book's title. */
const RULES = ["clear:both;margin:0em auto ;border-top-width:1px;border-top-style:solid;width:8em;height:0;page-break-before:avoid"];

/** The print's misprints the transcription corrects, each [print, correction, times], with the scan page. */
export const MISPRINTS = [
  ["vingt quatre", "vingt-quatre", 1], // page 42
  ["m’aprçus", "m’aperçus", 1], // page 88
  ["vois tu", "vois-tu", 1], // page 90
  ["où", "ou", 1], // page 110: "si j'étais moi ou un autre"
  ["ou", "où", 2], // pages 110, 210: "au bout de l'allée, où un bruit de pas", "des moments où il me semble"
  ["fait", "fait.", 1], // page 121: "Si fait."
  ["m’embraser", "m’embrasser", 1], // page 122
  ["ia", "ai", 1], // page 125: "je vous ai donné", turned letters
  ["fait", "lait", 1], // page 138: "blanc comme le lait"
  ["son", "sont", 1], // page 175
  ["gran de", "grande", 1], // page 213
  ["petit", "petite", 1], // page 322: Madeleine writes of herself as a girl
  ["inépuisable,", "inépuisables, ", 1], // page 352: "des trésors … inépuisables"
  ["Le", "Les", 1], // page 382: "Les maisons commençaient"
  ["lavés", "lavées", 1], // page 390: "des ocres lavées"
  ["le", "la", 1], // page 401: "après la crinière"
  ["ressenti", "ressentir.", 1], // page 411
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [
  ["à priori", "a priori", 1], // page 15: the period's spelling
  [";", ",", 1], // page 255: the print's stops, "en fait d'âmes; je m'y connais, je m'y connais aussi bien"
  [",", "\u00A0;", 1], // page 255
  ["aime", "aime,", 1], // page 358: "je vous aime je vous adore", as printed
];
/** The transcription's departures from the print, each [section, its text, the print's, scan page]. */
export const ERRATA = [
  ["Chapitre IV", "Je ne sais ; — mais", "Je ne sais — ; mais", "123"],
  ["Chapitre IV", "reste :", "reste ;", "126"],
  ["Chapitre X", "cher et", "cher, et", "243"],
  ["Chapitre XII", "poitrine :", "poitrine ;", "330"],
  ["Chapitre XV", "contenance. Il savait", "contenance. — Il savait", "399"],
  ["Chapitre XV", "entrebâillé. Je passai", "entrebâillé. — Je passai", "400"],
  ["Chapitre XV", "ainsi. Il avait quelquefois", "ainsi. — Il avait quelquefois", "407"],
];

/**
 * A page's HTML ready to read: its poems' stanzas apart, its speakers' names in capitals as the print sets them, and
 * the one marked correction that holds italics (the preface's "à priori") set as the others are.
 */
const prepare = (html) =>
  stanzas(html)
    .replace(/<span class="personnage" style="">([^<]*)<\/span>/g, (_, name) => name.toUpperCase())
    .replace('<span class="coquille" title="&#39;&#39;à priori&#39;&#39;"><i>a priori</i></span>', '<i><span class="coquille" title="à priori">a priori</span></i>')
    // "in-8º", its raised o set as the corpus sets it (the Journal des Goncourt's "in-4º").
    .replace('8<sup style="font-size:70%;">o</sup>', "8\u00BA");

/**
 * The two sentences longer than a card whose clauses are all inside a pair of dashes, which grouping reads as an
 * aside and does not cut (Gautier opens a long development with ": —" or "; —" and closes it with another dash): each
 * is cut before these words, after a semicolon (see paragraphsOf).
 */
const SPLITS = [
  ["Chapitre XII", "si j’étais en danger, quelqu’un se jetterait"],
  ["Chapitre XV", "puis je serais revenue avec mon costume de femme"],
];

/** The paragraphs that open with « while a quotation is open: the print's way of carrying it on (guillemet de suite). */
const REOPENED = 10;

/** The pages' blocks as read, [{ label, blocks }], before the errata. */
export function sectionBlocks(pages) {
  const read = readPages(pages, { id: ID, names: PAGES.map(([page]) => page), styles: STYLES, rules: RULES, misprints: MISPRINTS, printed: PRINTED, prepare, sha256: PARAGRAPHS_SHA256 });
  return read.map(({ headings, blocks }, p) => {
    const [, , heading, label] = PAGES[p];
    const titles = headings.map(({ title }) => title);
    const expected = p === 0 ? ["MADEMOISELLE", heading] : [heading];
    if (titles.join("|") !== expected.join("|")) throw new Error(`${ID}: ${PAGES[p][0]} is headed ${titles.join(" / ")}`);
    const before = blocks.slice(0, headings.at(-1).index);
    // The book's title over the preface: "MADEMOISELLE" a heading, "DE MAUPIN" a centred line.
    const title = p === 0 ? before.findIndex(({ text }) => text === "DE MAUPIN") : -1;
    if (p === 0 && title < 0) throw new Error(`${ID}: no title over the preface`);
    if (before.some(({ mark }, b) => b !== title && mark !== MARK.SPACE && mark !== MARK.RULE)) throw new Error(`${ID}: text before the heading of ${label}`);
    const own = blocks.slice(headings.at(-1).index);
    if (p === PAGES.length - 1) {
      while (own.at(-1).mark === MARK.SPACE) own.pop();
      if (own.at(-1).mark !== MARK.CENTRE || own.at(-1).text !== "FIN.") throw new Error(`${ID}: the text does not end on the print's "FIN."`);
      own.pop();
    }
    return { label, blocks: own };
  });
}

/** The sections [{ label, paragraphs }]. */
export function sectionsOf(pages) {
  const applied = new Set();
  const splits = new Set();
  const sections = sectionBlocks(pages).map(({ label, blocks }) => {
    applyErrata(blocks, ERRATA, { id: ID, section: label, met: applied });
    return { label, paragraphs: paragraphsOf(blocks, { id: ID, section: label, splits: SPLITS, met: splits }) };
  });
  checkErrata(ERRATA, applied, ID);
  if (splits.size !== SPLITS.length) throw new Error(`${ID}: a cut is not found`);
  return glueSpeeches(carriedSections(sections, { id: ID, reopened: REOPENED }));
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Mademoiselle de Maupin",
  language: "fr",
  author: "Théophile Gautier",
  category: "novels",
  yearLabel: "1835–1836",
  description: "Las des femmes qu'il ne sait aimer, le jeune d'Albert s'éprend du beau cavalier Théodore, que Rosette aime aussi, avant de découvrir sous son habit Madeleine de Maupin, partie seule à la découverte des hommes.",
  books: [
    {
      title: TITLE,
      load: (helpers) => renderedChapters(helpers, { id: ID, root: ROOT, pages: PAGES.map(([page, revid]) => [page, revid]) }),
      units: (pages, helpers) => {
        const bound = withAbbreviations(helpers, ABBREVIATIONS);
        const units = sectionsOf(pages).flatMap(({ label, paragraphs }) => groupSection(paragraphs, bound, { id: ID, section: label }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
