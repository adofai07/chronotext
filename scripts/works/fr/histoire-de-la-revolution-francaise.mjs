// Histoire de la Révolution française, Jules Michelet (Chamerot, 1847–1853; seven volumes).
//
// Source: French Wikisource, "Histoire de la Révolution française (Michelet)" (ROOT, pinned at revision 11133719),
// whose page sets out the tables of the seven volumes and links the work's 177 pages in reading order (TOMES): the
// prefaces and introductions, the two parts of the avant-propos and the 170 chapters of the twenty-one books, each
// pinned to its revision and read as MediaWiki renders it (wsRenderedPages in scripts/lib/sources/wikisource.mjs,
// cached as .cache/web/fr/ws/parse-<revid>.json); the module checks that the root links those pages, in that order, and
// that each takes its scan pages from its own volume. The pages transclude the scans "Michelet - OC, Histoire de la
// Révolution française, t. 1.djvu" to "t. 7.djvu" (archive.org oeuvrescompltes17mich to oeuvrescompltes23mich), 3,581
// scan pages, all proofread or validated (checkQuality throws for any below proofread; ACCEPTED names none). The
// headings and blocks read are pinned by their digest (BLOCKS_SHA256), so that a proofreader's later change to a scan
// page fails loudly.
//
// Edition: the Œuvres complètes de J. Michelet (Flammarion, Paris, undated, 1893–1898), "Histoire de la Révolution
// française", seven volumes: the last collected edition, with Michelet's text as revised for the edition of 1868–1869
// (its Introduction of 1868 and its Préface de 1868 among the author's prefaces), and the only complete printing
// transcribed and proofread on Wikisource (tomes 1 to 5 validated, 6 and 7 proofread once).
//
// Checked against the scans: the transcription was typed from the scans' own text layer (archive.org's OCR), so it was
// read again against a second, independent reading of the page images (Surya, run locally), and every difference that
// could be a reading was looked at on the page image. On fourteen pages drawn at random, two from each volume (about
// 3,200 words), tomes 1 to 5 showed no departure from the print and tomes 6 and 7 (proofread once) two in some 850
// words. Tomes 6 and 7 were then read again whole, and a list of the text's words found in no other French book of the
// corpus was read against the scans for all seven: the slips the proofreading kept, 295 in the 210,000 words of tomes 6
// and 7 and 23 in tomes 1 to 5 (names whose C the text layer reads as G, "11" for "Il", the preterite fit read as fît,
// eut for the print's eût, letters and stops read from specks, the guillemets the print repeats at the head of each
// line of a quotation, run-together or broken words: "Ghassagnon", "Coustard", "Garnot", "Talleyrand", a hyphen set
// apart from its word, "dit- il", "avez -vous"), are put right (ERRATA, each with the scan page that shows it), the
// print's own spellings among them ("éperduement", "inquiètement"). The transcription's typography stays: its "…" for
// the print's spaced dots and its accents on capitals ("À Trèves" where the print sets "A Trèves"). The print's own
// slips stay as it prints them ("vraimen", "Comitéde", "Cordorcet", "Mont-Flabert", "c’est à-dire" on t. 2.djvu/193),
// and so do its paragraph-final stops where it drops them ("assistait à leurs pensées", "donna congé au seigneur",
// checked on the scans).
//
// What is taken: Michelet's text as each volume prints it: in tome 1 the Introduction of 1868, the Préface of 1847 and
// the avant-propos (I, "De la religion du Moyen-âge"; II, "De l'ancienne monarchie"), then books I and II; in tome 2
// its introduction ("De la méthode et de l'esprit de ce livre"), books III and IV and the volume's conclusion; in tome
// 3 the Préface de 1868 (with the letters of Béranger and Proudhon it quotes), books V and VI; in tome 4 books VII and
// VIII; in tome 5 book IX and book X to its ninth chapter; in tome 6 the Préface de la Terreur ("Le Tyran"), the end of
// book X and books XI to XIV; in tome 7 books XV to XXI and the conclusion, to "Grands cœurs ! qui, de leur sang, nous
// ont fait la Patrie !". Left out: the footnotes, the tables of contents, the printer's lines, the half-title the
// transcription sets again at the head of tome 3's first chapter (and the stray "</noinclude>" after it), and the
// headings: those of the books, chapters and prefaces (the labels cite them, HEADING_LINES their dates and subtitles),
// the summary the print sets in small type under each chapter's heading (a list of the chapter's topics, a table of
// contents of the chapter), and the numerals and titles of the parts of the avant-propos and of a few chapters
// (SUBHEADINGS), the passage after them opening after a hard break.
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs), since the rendering gives its no-break spaces as spaces. Italics go; raised letters
// read inline ("1er", "Mme"), and a raised o after a figure or an n is "°" ("1°", "n°"), as the transcription types it
// elsewhere; the numerals set in small capitals are set in capitals ("Louis XVI"); a straight apostrophe is the
// typographic one the rest of the text uses; no space stands before a comma, a full stop or a closing parenthesis, or
// after an opening one (the transcription's spacing in tomes 6 and 7); a note's call goes with the space before it, and
// after "etc." with the stop the print sets after the call. The transcription marks the print's misprints it corrects
// ({{corr}}): each is decided (MISPRINTS taken, PRINTED refused), and the module throws on one it has not decided. A
// row of dots the print sets for words left out of a quoted speech is "…", and so are three dots the transcription
// parts at a line's end.
//
// Quotations: where the print sets one » for two quotations that end together, or leaves a quotation's opening or
// closing mark out, or sets « for », its marks are paired as the corpus reads them (MENDED, CLOSE_BEFORE; CONTINUES
// names the paragraphs that carry a quotation on without a mark of their own), and a paragraph or line that opens with
// « while a quotation is open carries it on as the guillemet de suite (REOPENED).
//
// Pages and seams: a few pages transclude more of the scan than their chapter (the next chapter's opening, or the
// previous chapter's end): text after a following chapter's heading must repeat the next page's opening and is left
// there, and text before a page's own heading either repeats the end of the page before (left out) or ends the chapter
// before (moved there). A paragraph the rendering parts at a page's turn is joined again (RUN_ON names each one, and
// the module throws on any other paragraph that opens in lower case). A blank line the print leaves between two
// paragraphs parts two scenes: the passage after it opens after a hard break (`breakBefore`).
//
// Lines set apart, as the print sets them: verse (the Ça ira, the Marseillaise, Cinna, and the two lines of Virgil that
// close the work, which the transcription runs into one paragraph: VERSE), the date and place under a preface or a
// letter, a letter's salutation and signature, and the titles of the two documents Michelet quotes (LINES): each a line
// of its own.
//
// Sections: the books of the work are the seven volumes ("Tome premier" to "Tome septième"); the sections are the
// prefaces and introductions as the tables name them, "Avant-propos, I" and "Avant-propos, II", each chapter cited as
// "Livre premier, chapitre premier" to "Livre XXI, chapitre X", and the two conclusions ("Conclusion").
//
// Grouping: groupSection from madame-bovary.mjs, scene by scene, the sentence rules given the abbreviations the text
// uses (ABBREVIATIONS), so that no passage ends on one: groupCut (scripts/lib/sources/long-sentences.mjs) groups as
// groupProse does after cutting each sentence longer than a card at its clauses, after a comma where no ; or : will do,
// and a fragment too short for a passage of its own joins a neighbour. Nothing is left out: the module throws if
// anything would be. Each passage is read back against the text, character by character, which proves that nothing is
// lost, repeated or changed, and gives it the text's own whitespace and no-break spaces. The only characters a passage
// may add are the guillemets grouping sets where it cuts a quotation, with their narrow no-break space, recorded as its
// `opens` and `closes`.

import { normalizeTitle, pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { BREAK, carriedSections, groupSection, roman } from "./madame-bovary.mjs";
import { MARK, checkCorrections, decideCorrections, markedBlocks, paragraphOf, withAbbreviations } from "./les-dieux-ont-soif.mjs";

const ID = "histoire-de-la-revolution-francaise";
const TITLE = "Histoire de la Révolution française";
const { checkQuality, pageLinks, scanPages, wsRenderedPages } = wikisource("fr");

/** The root page, whose tables link the work's pages: [title, pinned revid]. */
const ROOT = ["Histoire de la Révolution française (Michelet)", 11133719];
/** The volumes, and the pages each holds in reading order: [subpage, pinned revid]. */
export const TOMES = [
  ["Tome premier", [
    ["Introduction", 6055450],
    ["Préface", 6055451],
    ["Avant-propos/1", 6154467],
    ["Avant-propos/2", 6154638],
    ["Livre I/Chapitre 1", 6161025],
    ["Livre I/Chapitre 2", 6161082],
    ["Livre I/Chapitre 3", 6161562],
    ["Livre I/Chapitre 4", 6161708],
    ["Livre I/Chapitre 5", 6161877],
    ["Livre I/Chapitre 6", 6162255],
    ["Livre I/Chapitre 7", 6164130],
    ["Livre II/Chapitre 1", 6063147],
    ["Livre II/Chapitre 2", 6063148],
    ["Livre II/Chapitre 3", 6063152],
    ["Livre II/Chapitre 4", 6063153],
    ["Livre II/Chapitre 5", 6063155],
    ["Livre II/Chapitre 6", 6072541],
    ["Livre II/Chapitre 7", 6072554],
    ["Livre II/Chapitre 8", 6072565],
    ["Livre II/Chapitre 9", 6072573],
  ]],
  ["Tome deuxième", [
    ["Introduction du tome 2", 6107023],
    ["Livre III/Chapitre 1", 6107024],
    ["Livre III/Chapitre 2", 6107025],
    ["Livre III/Chapitre 3", 6562501],
    ["Livre III/Chapitre 4", 6562502],
    ["Livre III/Chapitre 5", 6562504],
    ["Livre III/Chapitre 6", 6562505],
    ["Livre III/Chapitre 7", 6562506],
    ["Livre III/Chapitre 8", 6562507],
    ["Livre III/Chapitre 9", 6562509],
    ["Livre III/Chapitre 10", 6562510],
    ["Livre III/Chapitre 11", 6562511],
    ["Livre III/Chapitre 12", 6562512],
    ["Livre IV/Chapitre 1", 9209209],
    ["Livre IV/Chapitre 2", 10106831],
    ["Livre IV/Chapitre 3", 10106830],
    ["Livre IV/Chapitre 4", 10106832],
    ["Livre IV/Chapitre 5", 10106833],
    ["Livre IV/Chapitre 6", 10106834],
    ["Livre IV/Chapitre 7", 10106835],
    ["Livre IV/Chapitre 8", 10106836],
    ["Livre IV/Chapitre 9", 10106838],
    ["Livre IV/Chapitre 10", 10106839],
    ["Livre IV/Chapitre 11", 10106840],
    ["Livre IV/Chapitre 12", 10106841],
    ["Livre IV/Chapitre 13", 10106842],
  ]],
  ["Tome troisième", [
    ["Préface de 1868", 9495640],
    ["Livre V/Chapitre 1", 9495642],
    ["Livre V/Chapitre 2", 9495649],
    ["Livre V/Chapitre 3", 9495657],
    ["Livre V/Chapitre 4", 9495663],
    ["Livre V/Chapitre 5", 9495672],
    ["Livre V/Chapitre 6", 9495680],
    ["Livre V/Chapitre 7", 9495681],
    ["Livre V/Chapitre 8", 9495683],
    ["Livre V/Chapitre 9", 9495684],
    ["Livre V/Chapitre 10", 9495685],
    ["Livre V/Chapitre 11", 9495688],
    ["Livre VI/Chapitre 1", 9495691],
    ["Livre VI/Chapitre 2", 9495692],
    ["Livre VI/Chapitre 3", 9495694],
    ["Livre VI/Chapitre 4", 9495698],
    ["Livre VI/Chapitre 5", 9495700],
    ["Livre VI/Chapitre 6", 9495702],
    ["Livre VI/Chapitre 7", 9495705],
    ["Livre VI/Chapitre 8", 9495707],
    ["Livre VI/Chapitre 9", 9495710],
    ["Livre VI/Chapitre 10", 9495713],
  ]],
  ["Tome quatrième", [
    ["Livre VII/Chapitre 1", 9622829],
    ["Livre VII/Chapitre 2", 9622831],
    ["Livre VII/Chapitre 3", 9622833],
    ["Livre VII/Chapitre 4", 9622834],
    ["Livre VII/Chapitre 5", 9622835],
    ["Livre VII/Chapitre 6", 9622839],
    ["Livre VII/Chapitre 7", 9622840],
    ["Livre VII/Chapitre 8", 9622841],
    ["Livre VIII/Chapitre 1", 9622842],
    ["Livre VIII/Chapitre 2", 9622843],
    ["Livre VIII/Chapitre 3", 9622844],
    ["Livre VIII/Chapitre 4", 9622846],
    ["Livre VIII/Chapitre 5", 9622847],
    ["Livre VIII/Chapitre 6", 9622849],
    ["Livre VIII/Chapitre 7", 9622854],
    ["Livre VIII/Chapitre 8", 9622856],
  ]],
  ["Tome cinquième", [
    ["Livre IX/Chapitre 1", 9622872],
    ["Livre IX/Chapitre 2", 9624363],
    ["Livre IX/Chapitre 3", 9624365],
    ["Livre IX/Chapitre 4", 9624367],
    ["Livre IX/Chapitre 5", 9624368],
    ["Livre IX/Chapitre 6", 9624370],
    ["Livre IX/Chapitre 7", 9624372],
    ["Livre IX/Chapitre 8", 9624375],
    ["Livre IX/Chapitre 9", 9624379],
    ["Livre IX/Chapitre 10", 9624382],
    ["Livre IX/Chapitre 11", 9624386],
    ["Livre IX/Chapitre 12", 9624391],
    ["Livre IX/Chapitre 13", 9624393],
    ["Livre X/Chapitre 1", 9624401],
    ["Livre X/Chapitre 2", 9624405],
    ["Livre X/Chapitre 3", 9624409],
    ["Livre X/Chapitre 4", 9624412],
    ["Livre X/Chapitre 5", 9624414],
    ["Livre X/Chapitre 6", 9624415],
    ["Livre X/Chapitre 7", 9624418],
    ["Livre X/Chapitre 8", 9624419],
    ["Livre X/Chapitre 9", 9624424],
  ]],
  ["Tome sixième", [
    ["Préface de la Terreur", 13113734],
    ["Livre X/Chapitre 10", 11340622],
    ["Livre X/Chapitre 11", 11346587],
    ["Livre XI/Chapitre 1", 11347393],
    ["Livre XI/Chapitre 2", 11347396],
    ["Livre XI/Chapitre 3", 11347550],
    ["Livre XI/Chapitre 4", 11347589],
    ["Livre XI/Chapitre 5", 11347591],
    ["Livre XI/Chapitre 6", 11347595],
    ["Livre XII/Chapitre 1", 11358818],
    ["Livre XII/Chapitre 2", 11358828],
    ["Livre XII/Chapitre 3", 11358830],
    ["Livre XII/Chapitre 4", 11358836],
    ["Livre XII/Chapitre 5", 11358841],
    ["Livre XII/Chapitre 6", 11358842],
    ["Livre XII/Chapitre 7", 11358847],
    ["Livre XIII/Chapitre 1", 11358852],
    ["Livre XIII/Chapitre 2", 11358858],
    ["Livre XIII/Chapitre 3", 11358863],
    ["Livre XIII/Chapitre 4", 11358869],
    ["Livre XIII/Chapitre 5", 11358872],
    ["Livre XIII/Chapitre 6", 11358873],
    ["Livre XIII/Chapitre 7", 11358874],
    ["Livre XIII/Chapitre 8", 11358875],
    ["Livre XIII/Chapitre 9", 11358876],
    ["Livre XIV/Chapitre 1", 11358885],
    ["Livre XIV/Chapitre 2", 11358896],
    ["Livre XIV/Chapitre 3", 11358901],
    ["Livre XIV/Chapitre 4", 11358902],
    ["Livre XIV/Chapitre 5", 11358905],
  ]],
  ["Tome septième", [
    ["Livre XV/Chapitre 1", 13113738],
    ["Livre XV/Chapitre 2", 11495552],
    ["Livre XV/Chapitre 3", 11495556],
    ["Livre XV/Chapitre 4", 11495554],
    ["Livre XVI/Chapitre 1", 11495599],
    ["Livre XVI/Chapitre 2", 11495600],
    ["Livre XVI/Chapitre 3", 11495601],
    ["Livre XVI/Chapitre 4", 11495603],
    ["Livre XVI/Chapitre 5", 11495605],
    ["Livre XVII/Chapitre 1", 11495606],
    ["Livre XVII/Chapitre 2", 11495621],
    ["Livre XVII/Chapitre 3", 11495622],
    ["Livre XVII/Chapitre 4", 11495623],
    ["Livre XVII/Chapitre 5", 11495624],
    ["Livre XVII/Chapitre 6", 11495625],
    ["Livre XVII/Chapitre 7", 11495630],
    ["Livre XVIII/Chapitre 1", 11495629],
    ["Livre XVIII/Chapitre 2", 11495850],
    ["Livre XVIII/Chapitre 3", 11495854],
    ["Livre XVIII/Chapitre 4", 11495856],
    ["Livre XVIII/Chapitre 5", 11495857],
    ["Livre XVIII/Chapitre 6", 11495859],
    ["Livre XIX/Chapitre 1", 11495861],
    ["Livre XIX/Chapitre 2", 11495863],
    ["Livre XIX/Chapitre 3", 11495864],
    ["Livre XIX/Chapitre 4", 11495865],
    ["Livre XIX/Chapitre 5", 11495879],
    ["Livre XX/Chapitre 1", 11495896],
    ["Livre XX/Chapitre 2", 11495899],
    ["Livre XX/Chapitre 3", 11495902],
    ["Livre XX/Chapitre 4", 11495905],
    ["Livre XXI/Chapitre 1", 11495906],
    ["Livre XXI/Chapitre 2", 11495908],
    ["Livre XXI/Chapitre 3", 11495910],
    ["Livre XXI/Chapitre 4", 11495912],
    ["Livre XXI/Chapitre 5", 11495916],
    ["Livre XXI/Chapitre 6", 11495919],
    ["Livre XXI/Chapitre 7", 11495922],
    ["Livre XXI/Chapitre 8", 11495924],
    ["Livre XXI/Chapitre 9", 11495925],
    ["Livre XXI/Chapitre 10", 11495928],
  ]],
];
/** Every page in reading order: [subpage, revid, volume index]. */
export const PAGES = TOMES.flatMap(([, pages], t) => pages.map(([page, revid]) => [page, revid, t]));

/** Scan pages below proofread that someone has looked at (a page without text). */
export const ACCEPTED = [];

/** The SHA-256 of the pages' blocks as read (see readPages). */
const BLOCKS_SHA256 = "d54c4757acf388680e98616dcea9e427c1034914940b3496b108cf0c2931ae87";

/** U+E01F (private use), set before a heading's level and words when a page is read: a heading is a block of its own. */
const HEADING = "\uE01F";
/** The padding a heading's template sets between its number and its title, read as " | ". */
const HEADING_PAD = /<div style="padding-bottom: ?[0-9.]+em;"> <\/div>/g;

/** The rules the print sets under a heading. */
const RULES = [
  "clear:both;margin: auto ;border-top-width:1px;border-top-style:solid;width:3em;height:0;page-break-before:avoid",
  "clear:both;margin:2em auto ;border-top-width:1px;border-top-style:solid;width:5em;height:0;page-break-before:avoid",
  "clear:both;margin:0em auto ;border-top-width:1px;border-top-style:solid;width:8em;height:0;page-break-before:avoid",
];

/** The layout styles of the transcluded text: inline and furniture styles (""), and the blocks set apart. */
export const STYLES = new Map([
  // The page's header and footer.
  ["width:100%;padding-left:0px;padding-right:0px", ""],
  ["text-align:left;float:left;max-width:33%", ""],
  ["text-align:right;float:right;max-width:33%", ""],
  ["text-align:center;margin-left:25%;margin-right:25%", ""],
  ["margin-bottom:1.5em", ""],
  ["clear:both", ""],
  // Inline: raised letters, small capitals typed in capitals, smaller type, a heading's parts, a poem's indents.
  ["text-transform:uppercase;", ""],
  ["font-size:70%;", ""],
  ["font-size:70%", ""],
  ["font-size: 70%", ""],
  ["font-size:80%", ""],
  ["font-size:85%", ""],
  ["white-space: nowrap", ""],
  ["font-weight: bold;", ""],
  ["display:inline-block;min-width:1em;max-width:1em;", ""],
  ["display: inline-block; margin-inline-start: 1em;", ""],
  ["display: inline-block; margin-inline-start: 2em;", ""],
  // The space the print leaves over a date line.
  ["line-height:2;", ""],
  // A quotation and a quoted letter in smaller type: prose.
  ["font-size:90%", ""],
  ["font-size:90%;", ""],
  ["font-size:90%; margin: calc( 2em / ( 90 / 100 ) ) 0;", ""],
  // The summary under a chapter's heading (left out; markedBlocks has no mark of its own for it, so it takes the
  // stage direction's, which this text has no use for).
  ["font-size: 83%;", MARK.DIRECTION],
  // Lines set apart: centred (a heading's date or numeral, a subheading, a document's title, the half-title), set to
  // the right (a signature, a place and date), indented (a salutation, a place and date), and verse in smaller type.
  ["text-align:center;clear:both;", MARK.CENTRE],
  ["text-align:center;clear:both;font-variant:small-caps;", MARK.CENTRE],
  ["text-align:center;clear:both;font-size:150%;", MARK.CENTRE],
  ["text-align:center;clear:both;font-size:180%;", MARK.CENTRE],
  ["text-align:center;clear:both;font-size:125%;", MARK.CENTRE],
  ["text-align:right; margin-right:3em;", MARK.RIGHT],
  ["text-align:right; margin-right:4em;", MARK.RIGHT],
  ["margin-left:4em;", MARK.LEFT],
  ["margin-left:4em;font-variant:small-caps;", MARK.LEFT],
  ["margin-left:4em;margin-top:1em;margin-bottom:1em;font-variant:small-caps;", MARK.LEFT],
  ["font-size:90%;margin:5%;padding:0 0; text-align:left", MARK.POEM],
  ["font-size:90%;margin:5%;padding:0 0; text-align:center", MARK.POEM],
  ...RULES.map((style) => [style, ""]),
]);

/** The print's misprints the transcription corrects, each [print, correction, times], with its page. */
export const MISPRINTS = [
  ["occulaire", "oculaire", 1], // Introduction
  ["constiuât", "constituât", 1], // Livre I, chapitre III
  ["qu’ils", "qu’il", 1], // Livre I, chapitre IV: "qu'il en entoure l'Assemblée, qu'il les pousse"
  ["valait-t-il", "valait-il", 1], // Livre II, chapitre premier
  ["domestique", "domestiques", 1], // Livre II, chapitre II: "un de ses domestiques"
  ["appartiennnent", "appartiennent", 1], // Livre II, chapitre V
  ["occcasions", "occasions", 1], // Livre III, chapitre III
  ["au au", "au", 1], // Livre III, chapitre VII
  ["a", "à", 1], // Livre III, chapitre IX: "arriva en deux mois à la trentième édition"
  ["envoyes", "envoyés", 1], // Livre III, chapitre IX
  ["de de", "de", 1], // Livre IV, chapitre IV
  ["Révotion", "Révolution", 1], // Livre IV, chapitre V
  ["Il", "Ils", 1], // Livre IV, chapitre V: "Ils durent savoir"
  ["donnner", "donner", 1], // Livre IV, chapitre VIII
  ["adressse", "adresse", 1], // Livre V, chapitre premier
  ["poliques", "politiques", 1], // Livre V, chapitre V
  ["premieur", "premier", 1], // Livre V, chapitre VIII
  ["impresion", "impression", 1], // Livre VI, chapitre premier
  ["quoi", "quai", 1], // Livre VII, chapitre premier: "du quai de la Concorde"
  ["fut", "fût", 1], // Livre VII, chapitre II: "quoiqu'il fût son ennemi"
  ["pétitition", "pétition", 1], // Livre VII, chapitre III
  ["Toutetefois", "Toutefois", 1], // Livre VII, chapitre V
  ["aristocates", "aristocrates", 1], // Livre VII, chapitre V
  ["méprisaitet", "méprisait et", 1], // Livre VIII, chapitre II
  ["an", "au", 1], // Livre VIII, chapitre III
  ["Rebespierre", "Robespierre", 1], // Livre VIII, chapitre IV
  ["prender", "prendre", 1], // Livre VIII, chapitre IV
  ["dira-on", "dira-t-on", 1], // Livre VIII, chapitre VIII
  ["arrriver", "arriver", 1], // Livre IX, chapitre premier
  ["dans dans", "dans", 1], // Livre IX, chapitre II
  ["plongaient", "plongeaient", 1], // Livre IX, chapitre II
  ["l’Asssemblée", "l’Assemblée", 1], // Livre IX, chapitre III
  ["signé", "signe", 1], // Livre IX, chapitre VIII: "le signe sacré de la représentation nationale"
  ["Chaucun", "Chacun", 1], // Livre IX, chapitre XIII
  ["éducatien", "éducation", 1], // Livre X, chapitre premier
  ["peut", "peu", 1], // Livre X, chapitre premier
  ["plus plus", "plus", 1], // Livre X, chapitre III
  ["beux", "beaux", 1], // Livre X, chapitre IV
  ["qu’elles", "quelles", 1], // Livre X, chapitre V: "quelles qu'aient été ses fureurs"
  ["du", "de", 1], // Livre X, chapitre VI: "les biens de ceux qui auraient été tués"
  ["soutraite", "soustraite", 1], // Livre X, chapitre VII
  ["", "»", 2], // Livre X, chapitres VII and VIII: the » that closes a quotation, dropped by the print
  ["multiplant", "multipliant", 1], // Livre X, chapitre VIII
  ["scupule", "scrupule", 1], // Livre X, chapitre IX
  ["s’écria-elle", "s’écria-t-elle", 1], // Livre XII, chapitre IV
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [
  ["", ",", 1], // Livre X, chapitre VII: "Danton allait entraîné au mouvement des Jacobins", as printed
];

/**
 * A page's HTML made ready for markedBlocks: the footnotes gone, the marked corrections decided, each heading a block
 * of its own (HEADING, its level, its words, the padding between its number and title read as " | "), a raised o
 * after a figure or an n the ordinal sign, the numerals typed in small capitals in capitals, the hidden runs of x that
 * indent a line gone, a row of dots "…" (and so three dots the transcription parts at a line's end), no space before
 * a comma, a full stop or a closing parenthesis or after an opening one, a straight apostrophe between letters the
 * typographic one, and the date lines indented by definition lists set apart (margin-left).
 */
function prepared(html, { page, met, stats }) {
  let body = html.replace(/<ol class="references">[\s\S]*?<\/ol>/g, "");
  body = decideCorrections(body, { id: ID, page, misprints: MISPRINTS, printed: PRINTED, met });
  body = body
    // A note's call goes with the space before it, and with the stop after it where "etc." already ends the sentence.
    .replace(/\s+(?=<sup\b[^>]*class="reference")/g, () => {
      stats.spaces += 1;
      return "";
    })
    .replace(/(\betc\.)(<sup\b[^>]*class="reference"[^>]*>[\s\S]*?<\/sup>)\./g, (_, etc, call) => {
      stats.stops += 1;
      return `${etc}${call}`;
    })
    .replace(/<h([2-4])\b[^>]*>([\s\S]*?)<\/h\1>/g, (_, level, inner) => `<p>${HEADING}${level}${inner.replace(HEADING_PAD, " | ")}</p>`)
    .replace(/(\d|\b[nN])<sup style="font-size:70%;?">o<\/sup>/g, (_, before) => {
      stats.ordinals += 1;
      return `${before}°`;
    })
    .replace(/<span class="romain" title="(\d+)">([ivxlc]+)<\/span>/g, (_, value, numeral) => {
      if (roman(Number(value)) !== numeral.toUpperCase()) throw new Error(`${ID}: ${page} sets "${numeral}" as the numeral ${value}`);
      return numeral.toUpperCase();
    })
    .replace(/<span style="visibility:hidden; color:transparent;">x+<\/span>/g, () => {
      stats.hidden += 1;
      return "";
    })
    .replace(/(?:\s*<span style="padding-right:1em;">\.<\/span>)+/g, () => {
      stats.dots += 1;
      return "…";
    })
    .replace(/\.\s+\.\.(?!\.)|\s*\.{4,}/g, () => {
      stats.dots += 1;
      return "…";
    })
    .replace(/(\p{L})'(?=(?:<[^<>]*>)*\p{L})/gu, (_, letter) => {
      stats.apostrophes += 1;
      return `${letter}’`;
    })
    .replace(/<dl><dd><dl><dd>([\s\S]*?)<\/dd><\/dl><\/dd><\/dl>/g, (_, inner) => {
      stats.dated += 1;
      return `<div style="margin-left:4em;">${inner}</div>`;
    })
    .replace(/<div style="font-size: 83%;">\s*<p>([\s\S]*?)<\/p>\s*<\/div>/g, (_, inner) => {
      stats.summaries += 1;
      return `<p style="font-size: 83%;">${inner}</p>`;
    });
  // Between the tags only: no space before a comma, a full stop or a closing parenthesis, or after an opening one.
  body = body.replace(/(?<=^|>)[^<]+/g, (text) =>
    text.replace(/(?<=^|\S)[ \n]+(?=[,)])|(?<=[\p{L}\p{N}])[ \n]+(?=\.(?:[ \n]|$))|(?<=\()[ \n]+/gu, () => {
      stats.spaces += 1;
      return "";
    }),
  );
  if (/class="romain"|visibility:hidden|padding-right:1em|<dl>|<div style="font-size: 83%;">/.test(body)) throw new Error(`${ID}: ${page} keeps a layout the module does not read`);
  return body;
}

/**
 * The pages' blocks as read: for each page, [{ mark, text }] in order (markedBlocks), a heading as { heading: level,
 * text } (its words in one line, the parts of a numbered heading parted by " | "). The marked corrections are decided
 * and the blocks checked against their pinned digest.
 */
export function readPages(pages) {
  if (pages.length !== PAGES.length) throw new Error(`${ID}: ${pages.length} pages, not ${PAGES.length}`);
  const met = new Map();
  const stats = { ordinals: 0, hidden: 0, dots: 0, dated: 0, summaries: 0, apostrophes: 0, spaces: 0, stops: 0 };
  const read = pages.map((page, p) => {
    const name = PAGES[p][0];
    const { headings, blocks } = markedBlocks(prepared(page.html, { page: name, met, stats }), { id: ID, page: name, styles: STYLES, rules: RULES });
    if (headings.length) throw new Error(`${ID}: ${name} has a heading the module does not read`);
    return blocks.map(({ mark, text }) =>
      mark === null && text.startsWith(HEADING) ? { heading: Number(text[1]), text: text.slice(2).replace(/\s*\|\s*/g, " | ").trim() } : { mark, text },
    );
  });
  checkCorrections({ id: ID, misprints: MISPRINTS, printed: PRINTED, met });
  console.log(`${ID}: ${JSON.stringify(stats)}`);
  pinned(read, BLOCKS_SHA256, `${ID}: the Wikisource pages`);
  return read;
}

/**
 * The work's pages as rendered from their pinned revisions, after checking that the root links them in order, that
 * each takes its scan pages from its own volume's scan, and that every scan page they take is proofread or validated
 * (checkQuality, its answers cached under `${ID}-quality`, ACCEPTED naming those someone has looked at).
 */
export async function renderedPages(helpers) {
  const [root, ...pages] = await wsRenderedPages(helpers, [[ROOT[1], ROOT[0]], ...PAGES.map(([page, revid]) => [revid, `${ROOT[0]}/${page}`])]);
  const listed = [...new Set(pageLinks(root.html).map(({ title }) => title))];
  const wanted = PAGES.map(([page]) => normalizeTitle(`${ROOT[0]}/${page}`));
  if (listed.join("|") !== wanted.join("|")) throw new Error(`${ID}: the root links ${listed.join(", ")}`);
  for (const [p, page] of pages.entries()) {
    const scan = `Page:Michelet - OC, Histoire de la Révolution française, t. ${PAGES[p][2] + 1}.djvu/`;
    const other = scanPages(page.html).find((title) => !title.startsWith(scan));
    if (other) throw new Error(`${ID}: ${PAGES[p][0]} takes ${other}, outside its volume's scan`);
  }
  await checkQuality(helpers, [...new Set(pages.flatMap((page) => scanPages(page.html)))], { what: ID, name: `${ID}-quality`, accept: ACCEPTED });
  return pages;
}

// ── The sections ──────────────────────────────────────────────────────────────────────────────────────────────────

/** The marks of the blocks the module reads by kind. */
const SUMMARY = MARK.DIRECTION;
const SPACERS = new Set([MARK.SPACE, MARK.PAD, MARK.RULE]);

/** Centred lines that belong to a heading (left out with it): a preface's date, a part's numeral, a subtitle. */
const HEADING_LINES = new Map([
  ["Introduction", ["(1868)"]],
  ["Préface", ["(1847)"]],
  ["Avant-propos/1", ["I"]],
  ["Introduction du tome 2", ["DE LA MÉTHODE ET DE L’ESPRIT DE CE LIVRE"]],
  ["Préface de la Terreur", ["LE TYRAN"]],
]);
/**
 * Subheadings inside a part or a chapter, each [page, its words]: left out, the passage after them opening after a
 * hard break (the small-capital titles the print sets in the avant-propos and in Livre I, chapitre IV, and the
 * numbered parts of four chapters of Livre XI, whose second line, where they have one, follows).
 */
export const SUBHEADINGS = [
  ["Avant-propos/2", "du livre rouge."],
  ["Avant-propos/2", "la bastille."],
  ["Livre I/Chapitre 4", "projet de necker."],
  ["Livre I/Chapitre 4", "déclaration du roi (23 juin 1789)."],
  ["Livre XI/Chapitre 1", "§ 1. — LA MONTAGNE CRAINT LA DICTATURE."],
  ["Livre XI/Chapitre 1", "MISÈRE ET GRANDEUR DE LA CONVENTION (JUIN 1793)."],
  ["Livre XI/Chapitre 1", "§ 2. — ABSENCE DE TOUT GOUVERNEMENT (JUIN 1793)."],
  ["Livre XI/Chapitre 1", "§ 3. — L’ARMÉE RÉVOLUTIONNAIRE (JUIN 1793)."],
  ["Livre XI/Chapitre 2", "§ 1. — MÉRITES DE CETTE CONSTITUTION ; ATTAQUES DONT ELLE EST L’OBJET."],
  ["Livre XI/Chapitre 2", "§ 2. — SUITE DE LA CONSTITUTION, — L’ÊTRE SUPRÊME."],
  ["Livre XI/Chapitre 3", "§ 1. — LES GIRONDINS."],
  ["Livre XI/Chapitre 3", "§ 2. — ROBESPIERRE ENTRE LES GIRONDINS ET LES ENRAGÉS (JUIN 1793)."],
  ["Livre XI/Chapitre 6", "§ 1. — DANGER ET ABANDON DE NANTES (MARS-JUIN 1793)."],
  ["Livre XI/Chapitre 6", "§2. — LA RÉSISTANCE DE NANTES. — LE FERBLANTIER MEURIS (juin 1793)."],
  ["Livre XI/Chapitre 6", "§3. — COMBAT DE MEURIS A NORT. — LA DÉLIVRANCE DE NANTES (27-29 JUIN 1793)."],
];
/** The titles of the two documents Michelet quotes, centred lines kept as lines of their own: [page, words]. */
export const LINES = [
  ["Préface de 1868", "LETTRE DE BÉRANGER."],
  ["Livre XII/Chapitre 5", "DERNIÈRES PAROLES DE CHALIER"],
];
/**
 * Verse the transcription runs into one paragraph where the print sets it as lines (the two lines of Virgil that close
 * the work): [page, its lines].
 */
export const VERSE = [["Livre XXI/Chapitre 10", "Egregias animas qui sanguine nobis\nHanc Patriam peperere suo."]];
/**
 * Blocks that are none of the work's, each [page, its words]: the half-title the transcription sets again at the head
 * of tome 3's first chapter, with a stray tag after it, and a stray letter before a heading.
 */
export const STRAY = [
  ["Livre V/Chapitre 1", "HISTOIRE"],
  ["Livre V/Chapitre 1", "DE LA RÉVOLUTION"],
  ["Livre V/Chapitre 1", "FRANCAISE"],
  ["Livre V/Chapitre 1", "</noinclude>"],
  ["Livre XVI/Chapitre 4", "ǎ"],
];
/**
 * Paragraphs the rendering parts where the print's paragraph runs on (at a page's turn, or between two pages of the
 * wiki), each [page, the opening words of the part that runs on]: joined to the paragraph before with a space.
 */
export const RUN_ON = [
  ["Livre III/Chapitre 11", "à la partie leur cœur"],
  ["Livre VI/Chapitre 3", "la porte des prisons"], // the chapter's end, on the page of chapitre IV before its heading
  ["Livre XI/Chapitre 6", "deux partis alla plus loin"],
  ["Livre XII/Chapitre 2", "fermerait les portes"],
  ["Livre XII/Chapitre 5", "logique, sans suite"],
  ["Livre XVI/Chapitre 1", "ennemi d’Hérault"],
  ["Livre XVI/Chapitre 1", "communiquait avec eux"],
  ["Livre XVI/Chapitre 1", "était infiniment suspecte"],
  ["Livre XIX/Chapitre 2", "de Belgique n’eut lieu"],
  ["Livre XX/Chapitre 1", "de la Gironde ; il reconnaît"],
  ["Livre XXI/Chapitre 10", "changement par la mort"],
  // Parts that open with a capital (a name, a pronoun) after a part that ends inside its sentence.
  ["Livre VIII/Chapitre 7", "Danton, compromis pour toujours"],
  ["Livre XII/Chapitre 4", "— Depuis le 31 mai"],
  ["Livre XII/Chapitre 5", "Padovani, aidée de son fils"],
  ["Livre XVI/Chapitre 2", "Celui-ci, dans son vertige"],
  ["Livre XVI/Chapitre 3", "Robespierre que cette circonstance"],
  ["Livre XXI/Chapitre 10", "Robespierre avait bu du fiel"],
];
/**
 * The transcription's departures from the print, each [page, its text, the print's, the scan page that shows it]: the
 * page is that of the section the text ends up in (the chapter a page's text before its heading closes). A "\n" in
 * the print's text parts the paragraph there, as the print does.
 */
export const ERRATA = [
  ["Livre I/Chapitre 5", "dissipaient entre eux", "dissipaient entre eux.", "t. 1.djvu/214"], // the stop after a note's call
  ["Préface", "qui d’abord lui fît adopter", "qui d’abord lui fit adopter", "t. 1.djvu/52"],
  ["Préface", "indistincte qui fît le premier caractère", "indistincte qui fit le premier caractère", "t. 1.djvu/52"],
  ["Avant-propos/2", "en vain que » cette parole", "en vain que cette parole", "t. 1.djvu/115"], // a speck read as »
  ["Livre IV/Chapitre 10", "Le 2 avril au matin, il fit ouvrir", "« Le 2 avril au matin, il fit ouvrir", "t. 2.djvu/445"],
  ["Livre VI/Chapitre 8", "{Vifs applaudissements.)", "(Vifs applaudissements.)", "t. 3.djvu/486"],
  ["Livre VII/Chapitre 5", "qui lui fît sans cesse attester", "qui lui fit sans cesse attester", "t. 4.djvu/155"],
  ["Livre VIII/Chapitre 8", "la cour lui en fît donner", "la cour lui en fit donner", "t. 4.djvu/496"],
  ["Livre VIII/Chapitre 5", "signe de l’homme, le dévouement et le sacrifice", "signe de l’homme, le dévouement et le sacrifice.", "t. 4.djvu/410"], // the stop after a note's call
  ["Livre IX/Chapitre 6", "la liberté du commerce (N° 1207, p. 622). Cet éloge", "la liberté du commerce (N° 1207, p. 622).\nCet éloge", "t. 5.djvu/134"],
  ["Livre IX/Chapitre 8", "« Le roi a été tué… » Qui a le droit", "« Le roi a été tué… Qui a le droit", "t. 5.djvu/166"],
  ["Livre IX/Chapitre 8", "rare. — Et « comment savez-vous", "rare. — Et comment savez-vous", "t. 5.djvu/175"], // a guillemet the print repeats at a line's head
  ["Livre X/Chapitre 5", "mais jamais » vous n’en trouverez", "mais jamais vous n’en trouverez", "t. 5.djvu/412"], // a speck read as »
  ["Livre X/Chapitre 11", "pour empêcher la guerre civile. « — Mais Barbaroux", "pour empêcher la guerre civile. » — Mais Barbaroux", "t. 6.djvu/118"],
  ["Livre XI/Chapitre 3", "immolez-nous… « Si nous apaisons votre fureur, nous aurons assez « vécu. »", "immolez-nous… Si nous apaisons votre fureur, nous aurons assez vécu. »", "t. 6.djvu/173"], // the guillemets the print repeats at the head of each line
  ["Livre XIV/Chapitre 2", "i La fatalité", "La fatalité", "t. 6.djvu/490"], // a speck in the margin read as a letter
  ["Livre XIII/Chapitre 2", "Il écrivit : a Je veux Dunkerque.", "Il écrivit : « Je veux Dunkerque.", "t. 6.djvu/366"],
  ["Livre XIV/Chapitre 5", "prisonnier • de l’Inquisition", "prisonnier de l’Inquisition", "t. 6.djvu/539"], // a speck
  ["Livre XIV/Chapitre 5", "« Est-ce « bien toi, Orobio ? — Mais non, je ne suis point « moi… »", "« Est-ce bien toi, Orobio ? — Mais non, je ne suis point moi… »", "t. 6.djvu/539"], // repeated guillemets
  ["Livre XVII/Chapitre 5", "Je vous remercie, Renoît.)>", "Je vous remercie, Benoît. »", "t. 7.djvu/186"],
  ["Livre XVIII/Chapitre 2", "qui n’a dit cent fois : mort, si tu as", "qui n’a dit cent fois : O mort, si tu as", "t. 7.djvu/230"],
  ["Livre XVIII/Chapitre 3", "des morts… « Mange, peuple, rassasie-toi… car nous n’avons « rien de plus ! »", "des morts… Mange, peuple, rassasie-toi… car nous n’avons rien de plus ! »", "t. 7.djvu/241"], // repeated guillemets
  ["Livre X/Chapitre 10", "Les violents de l’Évèché", "Les violents de l’Évêché", "t. 6.djvu/66"],
  ["Livre X/Chapitre 11", "royaliste ni contrerévolutionnaire", "royaliste ni contre-révolutionnaire", "t. 6.djvu/98"],
  ["Livre XI/Chapitre 3", "Rorame et Prieur", "Romme et Prieur", "t. 6.djvu/171"],
  ["Livre XI/Chapitre 3", "Maîtres de la Comraune", "Maîtres de la Commune", "t. 6.djvu/185"],
  ["Livre XI/Chapitre 3", "et suc cesseurs de Marat", "et successeurs de Marat", "t. 6.djvu/186"],
  ["Livre XI/Chapitre 4", "ses vues cle mariage", "ses vues de mariage", "t. 6.djvu/193"],
  ["Livre XI/Chapitre 6", "éclaireurs de Gharette", "éclaireurs de Charette", "t. 6.djvu/222"],
  ["Livre XII/Chapitre 3", "s’en servirat-t-elle ? Elle eut voulu", "s’en servira-t-elle ? Elle eût voulu", "t. 6.djvu/277"],
  ["Livre XII/Chapitre 5", "Ghassagnon eut la très noble", "Chassagnon eut la très noble", "t. 6.djvu/298"],
  ["Livre XII/Chapitre 6", "Beauharnais, Gustine, Houchard", "Beauharnais, Custine, Houchard", "t. 6.djvu/321"],
  ["Livre XIII/Chapitre 3", "à la proposisition d’ériger", "à la proposition d’ériger", "t. 6.djvu/377"],
  ["Livre XIII/Chapitre 3", "population électotorale", "population électorale", "t. 6.djvu/378"],
  ["Livre XIII/Chapitre 8", "communications avec Tintérieur", "communications avec l’intérieur", "t. 6.djvu/441"],
  ["Livre XIII/Chapitre 9", "était Desfîeux", "était Desfieux", "t. 6.djvu/448"],
  ["Livre XIV/Chapitre 1", "La Cornmime fera", "La Commune fera", "t. 6.djvu/476"],
  ["Livre XIV/Chapitre 1", "plus bas que la bëte", "plus bas que la bête", "t. 6.djvu/480"],
  ["Livre XIV/Chapitre 3", "la tentative cl’Amar", "la tentative d’Amar", "t. 6.djvu/500"],
  ["Livre XIV/Chapitre 3", "Ce furent gênéralement", "Ce furent généralement", "t. 6.djvu/503"],
  ["Livre XIV/Chapitre 3", "Lorsque Coulhon leur demanda", "Lorsque Couthon leur demanda", "t. 6.djvu/506"],
  ["Livre XV/Chapitre 1", "Dubois-Crancé, Gouthon, rentré", "Dubois-Crancé, Couthon, rentré", "t. 7.djvu/17"],
  ["Livre XV/Chapitre 1", "immortelle de Klêber", "immortelle de Kléber", "t. 7.djvu/26"],
  ["Livre XV/Chapitre 4", "décisifs de contrerévolution", "décisifs de contre-révolution", "t. 7.djvu/59"],
  ["Livre XV/Chapitre 4", "dont la révélalion plus claire", "dont la révélation plus claire", "t. 7.djvu/70"],
  ["Livre XVI/Chapitre 1", "de l’armée, éreintèe deux fois", "de l’armée, éreintée deux fois", "t. 7.djvu/77"],
  ["Livre XVI/Chapitre 1", "appelait sans-cullottes", "appelait sans-culottes", "t. 7.djvu/86"],
  ["Livre XVI/Chapitre 2", "Mlle de La Métayric", "Mlle de La Métayrie", "t. 7.djvu/113"],
  ["Livre XVI/Chapitre 2", "— « A-t-on juré de faire tout périr « dans la Vendée", "— « A-t-on juré de faire tout périr dans la Vendée", "t. 7.djvu/106"],
  ["Livre XVI/Chapitre 2", "Cette question l’étonné", "Cette question l’étonne", "t. 7.djvu/106"],
  ["Livre XVI/Chapitre 2", "sur-le-champ, « dit-il, chercher les membres du comité ; qu’on me « les amène. Pour toi, ajouta-t-il en me serrant « la main", "sur-le-champ, dit-il, chercher les membres du comité ; qu’on me les amène. Pour toi, ajouta-t-il en me serrant la main", "t. 7.djvu/106"],
  ["Livre XVI/Chapitre 2", "« Que signifie, clit-il en « jurant, cet avis du comité concernant les enfants « vendéens, et qui t’a autorisé à le faire afficher ? « Vous mériteriez tous qu’on vous fit passer à la « guillotine… — Citoyen représentant, répondit en a balbutiant le président, le comité a pensé qu’il « ne faisait que prévenir tes intentions : il n’a pas « cru te déplaire… »", "« Que signifie, dit-il en jurant, cet avis du comité concernant les enfants vendéens, et qui t’a autorisé à le faire afficher ? Vous mériteriez tous qu’on vous fît passer à la guillotine… — Citoyen représentant, répondit en balbutiant le président, le comité a pensé qu’il ne faisait que prévenir tes intentions : il n’a pas cru te déplaire… »", "t. 7.djvu/106"],
  ["Livre XVI/Chapitre 2", "dit-il en menace çant, le comité n’a pas fait afficher un avis qui ce détruise celui-ci", "dit-il en menaçant, le comité n’a pas fait afficher un avis qui détruise celui-ci", "t. 7.djvu/106"],
  ["Livre XVII/Chapitre 5", "le bon vieux Renoit", "le bon vieux Benoît", "t. 7.djvu/186"],
  ["Livre XVII/Chapitre 5", "Pourquoi se défîe-t-on", "Pourquoi se défie-t-on", "t. 7.djvu/188"],
  ["Livre XVII/Chapitre 6", "intime confîdent", "intime confident", "t. 7.djvu/193"],
  ["Livre XVII/Chapitre 6", "le Danois Deiderikseu", "le Danois Deideriksen", "t. 7.djvu/198"],
  ["Livre XVII/Chapitre 6", "faussaire Coffînhal", "faussaire Coffinhal", "t. 7.djvu/203"],
  ["Livre XVII/Chapitre 7", "le cordonnier Willcheritz", "le cordonnier Wiltcheritz", "t. 7.djvu/207"],
  ["Livre XIX/Chapitre 1", "pensées funè bres", "pensées funèbres", "t. 7.djvu/281"],
  ["Livre XIX/Chapitre 2", "(inconciliabiliié", "(inconciliabilité", "t. 7.djvu/298"],
  ["Livre XIX/Chapitre 2", "c’està-dire", "c’est-à-dire", "t. 7.djvu/299"],
  ["Livre XX/Chapitre 1", "les Talley ranci, les Chapelier", "les Talleyrand, les Chapelier", "t. 7.djvu/340"],
  ["Livre XX/Chapitre 1", "le souschef Lanne", "le sous-chef Lanne", "t. 7.djvu/342"],
  ["Livre XXI/Chapitre 1", "lettres éperdues à Carnol", "lettres éperdues à Carnot", "t. 7.djvu/403"],
  ["Livre XXI/Chapitre 3", "et cons titué ainsi", "et constitué ainsi", "t. 7.djvu/426"],
  ["Livre XXI/Chapitre 7", "si ter rible en 1793", "si terrible en 1793", "t. 7.djvu/91"],
  ["Livre XXI/Chapitre 8", "allé à la Commime", "allé à la Commune", "t. 7.djvu/481"],
  ["Livre II/Chapitre 8", "voulaient entrer. 11 eut la plus grande", "voulaient entrer. Il eut la plus grande", "t. 1.djvu/426"],
  ["Livre XI/Chapitre 6", "etc.). Ge grand résultat", "etc.). Ce grand résultat", "t. 6.djvu/219"],
  ["Livre XI/Chapitre 6", "héroïque. Ge qui est sûr", "héroïque. Ce qui est sûr", "t. 6.djvu/242"],
  ["Livre XIII/Chapitre 1", "par masses. Ge sont de ces axiomes", "par masses. Ce sont de ces axiomes", "t. 6.djvu/351"],
  ["Livre XIII/Chapitre 2", "populaire. 11 se l’appropria", "populaire. Il se l’appropria", "t. 6.djvu/359"],
  ["Livre XIII/Chapitre 5", "Crevez, chiens !)) C’est", "Crevez, chiens ! » C’est", "t. 6.djvu/397"],
  ["Livre XIII/Chapitre 7", "vers lui. Ge petit jour inattendu", "vers lui. Ce petit jour inattendu", "t. 6.djvu/429"],
  ["Livre XIV/Chapitre 5", "« 11 parlait comme Mahomet", "« Il parlait comme Mahomet", "t. 6.djvu/539"],
  ["Livre XVI/Chapitre 3", "sauvait des gens pour rien", "sauvait des gens pour rien.", "t. 7.djvu/119"], // the stop after a note's call
  ["Livre XVI/Chapitre 4", "dès ton premier mot.)>", "dès ton premier mot. »", "t. 7.djvu/139"],
  ["Livre XVII/Chapitre 2", "Tallien, assez adroitement, fît ressortir", "Tallien, assez adroitement, fit ressortir", "t. 7.djvu/169"],
  ["Livre XVII/Chapitre 2", "vos . armées seront battues", "vos armées seront battues", "t. 7.djvu/170"],
  ["Livre XVII/Chapitre 2", "{Mouvement d’horreur.)", "(Mouvement d’horreur.)", "t. 7.djvu/170"],
  ["Livre XVII/Chapitre 7", "liberté ! » 11 se sépara", "liberté ! » Il se sépara", "t. 7.djvu/218"],
  ["Livre XVIII/Chapitre 4", "désespérée. Ge temps déjà trop oublié", "désespérée. Ce temps déjà trop oublié", "t. 7.djvu/252"],
  ["Livre XVIII/Chapitre 4", "Ge grand homme eût d’ailleurs", "Ce grand homme eût d’ailleurs", "t. 7.djvu/252"],
  ["Livre XIX/Chapitre 1", "ceux qu’il croit utiles.))", "ceux qu’il croit utiles. »", "t. 7.djvu/286"],
  ["Livre XIX/Chapitre 3", "11 n’y avait rien à faire du côté", "Il n’y avait rien à faire du côté", "t. 7.djvu/309"],
  ["Livre XIX/Chapitre 4", "en grondant. 11 marchait vite", "en grondant. Il marchait vite", "t. 7.djvu/316"],
  ["Livre XXI/Chapitre 1", "philanthropes : ce Que nous restera — t-il donc", "philanthropes : « Que nous restera-t-il donc", "t. 7.djvu/403"],
  ["Livre XXI/Chapitre 7", "à la Commune : a Sachons supporter", "à la Commune : « Sachons supporter", "t. 7.djvu/470"],
  // Tome 6: slips of the text layer found by reading the scans again (Surya) and on the page images.
  ["Livre X/Chapitre 11", "pour les Jacobins. S’il eut paru, ce", "pour les Jacobins. S’il eût paru, ce", "t. 6.djvu/111"],
  ["Livre X/Chapitre 11", "voisines que chacune lui envoyai huit", "voisines que chacune lui envoyât huit", "t. 6.djvu/120"],
  ["Livre X/Chapitre 11", "en concluait que septembre pétait désormais", "en concluait que septembre était désormais", "t. 6.djvu/120"],
  ["Livre X/Chapitre 11", "dans la lumière, noble et hère réponse", "dans la lumière, noble et fière réponse", "t. 6.djvu/123"],
  ["Livre XI/Chapitre 2", "sur tous les bancs de réassemblée, celui de", "sur tous les bancs de l’Assemblée, celui de", "t. 6.djvu/163"],
  ["Livre XI/Chapitre 3", "ils n’en furent pas moins perclus et", "ils n’en furent pas moins perdus et", "t. 6.djvu/179"],
  ["Livre XI/Chapitre 3", "donnait tout le maniement clés affaires", "donnait tout le maniement des affaires", "t. 6.djvu/180"],
  ["Livre XI/Chapitre 5", "Lescure et le clergé rirent", "Lescure et le clergé firent", "t. 6.djvu/201"],
  ["Livre XI/Chapitre 5", "La veille même, La Bochejaquelein déguisé", "La veille même, La Rochejaquelein déguisé", "t. 6.djvu/202"],
  ["Livre XI/Chapitre 5", "À huit heures, Goustard, voyant", "À huit heures, Coustard, voyant", "t. 6.djvu/203"],
  ["Livre XI/Chapitre 5", "— « À la mort », lui dit Goustard. Weissen", "— « À la mort », lui dit Coustard. Weissen", "t. 6.djvu/203"],
  ["Livre XI/Chapitre 5", "le bal, la messe et regorgement, tout", "le bal, la messe et l’égorgement, tout", "t. 6.djvu/208"],
  ["Livre XI/Chapitre 6", "du parti Beysser et Goustard. Les", "du parti Beysser et Coustard. Les", "t. 6.djvu/233"],
  ["Livre XI/Chapitre 6", "ils défendent (article 11) de", "ils défendent (article 17) de", "t. 6.djvu/243"],
  ["Livre XII/Chapitre 1", "sous les mitraillades de Gollot", "sous les mitraillades de Collot", "t. 6.djvu/246"],
  ["Livre XII/Chapitre 2", "l’Ouest, Kléber, Marceau, Ganclaux, la voix", "l’Ouest, Kléber, Marceau, Canclaux, la voix", "t. 6.djvu/252"],
  ["Livre XII/Chapitre 3", "que celle des dames de Gaux. Contre", "que celle des dames de Caux. Contre", "t. 6.djvu/280"],
  ["Livre XII/Chapitre 4", "Ces messieurs viennent de réapprendre que mes", "Ces messieurs viennent de m’apprendre que mes", "t. 6.djvu/289"],
  ["Livre XII/Chapitre 4", "pour rejoindre Charlotte Gorday. Cet", "pour rejoindre Charlotte Corday. Cet", "t. 6.djvu/293"],
  ["Livre XII/Chapitre 5", "met Lyon fort à paît de", "met Lyon fort à part de", "t. 6.djvu/295"],
  ["Livre XII/Chapitre 5", "Si Ghalier était", "Si Chalier était", "t. 6.djvu/301"],
  ["Livre XII/Chapitre 6", "le peuple sous les arbres clés", "le peuple sous les arbres des", "t. 6.djvu/317"],
  ["Livre XII/Chapitre 6", "à l’armée du Rhin ! Gustine,", "à l’armée du Rhin ! Custine,", "t. 6.djvu/321"],
  ["Livre XII/Chapitre 6", "tout le monde au nom de la Pairie.", "tout le monde au nom de la Patrie.", "t. 6.djvu/330"],
  ["Livre XII/Chapitre 7", "musée du Louvre, ou chaque", "musée du Louvre, où chaque", "t. 6.djvu/335"],
  ["Livre XII/Chapitre 7", "Prométhée de 1793 prît de", "Prométhée de 1793 prit de", "t. 6.djvu/338"],
  ["Livre XII/Chapitre 7", "prit de l’argile et en lira trois", "prit de l’argile et en tira trois", "t. 6.djvu/338"],
  ["Livre XIII/Chapitre 1", "aux Tuileries, au Comité ou il", "aux Tuileries, au Comité où il", "t. 6.djvu/350"],
  ["Livre XIII/Chapitre 1", "toujours : subordonner Boucholte, braver la", "toujours : subordonner Bouchotte, braver la", "t. 6.djvu/352"],
  ["Livre XIII/Chapitre 1", "dantonistes, Hérault et Thuriol, qui, pour", "dantonistes, Hérault et Thuriot, qui, pour", "t. 6.djvu/353"],
  ["Livre XIII/Chapitre 1", "qu’il fût à la personne de Garnot, je", "qu’il fût à la personne de Carnot, je", "t. 6.djvu/353"],
  ["Livre XIII/Chapitre 3", "Le Comité donna cette aimée à", "Le Comité donna cette armée à", "t. 6.djvu/378"],
  ["Livre XIII/Chapitre 5", "il s’absenta, mena sa mûre malade", "il s’absenta, mena sa mère malade", "t. 6.djvu/394"],
  ["Livre XIII/Chapitre 5", "Qui le rendait clone si hardi ?", "Qui le rendait donc si hardi ?", "t. 6.djvu/399"],
  ["Livre XIII/Chapitre 5", "le vantaient aux dépens de Garnot.", "le vantaient aux dépens de Carnot.", "t. 6.djvu/399"],
  ["Livre XIII/Chapitre 5", "Kléber le rendait à Ganclaux. La", "Kléber le rendait à Canclaux. La", "t. 6.djvu/404"],
  ["Livre XIII/Chapitre 7", "tyran ou le compromettre. Gollot écrivit un", "tyran ou le compromettre. Collot écrivit un", "t. 6.djvu/433"],
  ["Livre XIII/Chapitre 9", "et violemment délivré par Gollot, par", "et violemment délivré par Collot, par", "t. 6.djvu/455"],
  ["Livre XIII/Chapitre 9", "au-dessous d’eux-mêmes. Et Ton avait eu", "au-dessous d’eux-mêmes. Et l’on avait eu", "t. 6.djvu/461"],
  ["Livre XIV/Chapitre 2", "leurs créanciers. Gollot d’Herbois", "leurs créanciers. Collot d’Herbois", "t. 6.djvu/492"],
  ["Livre XIV/Chapitre 2", "ils persécutaient ; ils étaient à ces", "ils persécutaient ; ils ôtaient à ces", "t. 6.djvu/496"],
  ["Livre XIV/Chapitre 3", "que, visitée par la liaison, elle lui", "que, visitée par la Raison, elle lui", "t. 6.djvu/510"],
  ["Livre XIV/Chapitre 4", "que les robespierristes mômes, qui", "que les robespierristes mêmes, qui", "t. 6.djvu/515"],
  ["Livre XIV/Chapitre 4", "royalistes ; mais elles ne Tétaient pas plus", "royalistes ; mais elles ne l’étaient pas plus", "t. 6.djvu/523"],
  ["Livre XIV/Chapitre 5", "sans doute pour celle de Homme à la", "sans doute pour celle de Romme à la", "t. 6.djvu/528"],
  ["Livre XIV/Chapitre 5", "marche de l’échafaud. La roule était", "marche de l’échafaud. La route était", "t. 6.djvu/530"],
  ["Livre XIV/Chapitre 5", "; Camille lui avait lu son rouvre. Ce grand", "; Camille lui avait lu son œuvre. Ce grand", "t. 6.djvu/537"],
  ["Livre XIV/Chapitre 5", "génie, dont elle a si peu profilé : « France", "génie, dont elle a si peu profité : « France", "t. 6.djvu/539"],
  ["Livre XIII/Chapitre 9", "la Gironde. Quoi qu’on put leur", "la Gironde. Quoi qu’on pût leur", "t. 6.djvu/457"],
  ["Livre XIV/Chapitre 5", "trouva réduite à peu près a l’enceinte", "trouva réduite à peu près à l’enceinte", "t. 6.djvu/534"],
  // Tome 7: slips of the text layer found by reading the scans again (Surya) and on the page images.
  ["Livre XV/Chapitre 1", "la chose. On fit taire Dubois-Grancé.", "la chose. On fit taire Dubois-Crancé.", "t. 7.djvu/17"],
  ["Livre XV/Chapitre 1", "Voyant pourtant le vent souiller à gauche,", "Voyant pourtant le vent souffler à gauche,", "t. 7.djvu/18"],
  ["Livre XV/Chapitre 1", "les derrières de l’ennemi. Pais, lui-même,", "les derrières de l’ennemi. Puis, lui-même,", "t. 7.djvu/24"],
  ["Livre XV/Chapitre 1", "». Ce commandement fat aux Garnies, dans une", "». Ce commandement fut aux Carmes, dans une", "t. 7.djvu/25"],
  ["Livre XV/Chapitre 1", "patriotes à venir prier à Taris pour leur", "patriotes à venir prier à Paris pour leur", "t. 7.djvu/30"],
  ["Livre XV/Chapitre 2", "Phelippeaux, l’adversaire cle", "Phelippeaux, l’adversaire de", "t. 7.djvu/37"],
  ["Livre XV/Chapitre 2", "impossible, lui étant la foi de", "impossible, lui ôtant la foi de", "t. 7.djvu/41"],
  ["Livre XV/Chapitre 3", "Voici cependant deux mois qui", "Voici cependant deux mots qui", "t. 7.djvu/56"],
  ["Livre XV/Chapitre 3", "(Mémoire sur les prisons, l,", "(Mémoire sur les prisons, I,", "t. 7.djvu/56"],
  ["Livre XVI/Chapitre 2", "éclata dans le Morbihan cuire le", "éclata dans le Morbihan entre le", "t. 7.djvu/110"],
  ["Livre XVI/Chapitre 3", "le condamne aussi, ce qui Ta perdu,", "le condamne aussi, ce qui l’a perdu,", "t. 7.djvu/117"],
  ["Livre XVI/Chapitre 1", "toute là Bretagne", "toute la Bretagne", "t. 7.djvu/77"],
  ["Livre XVI/Chapitre 4", "grands travailleurs clu Comité de", "grands travailleurs du Comité de", "t. 7.djvu/134"],
  ["Livre XVII/Chapitre 1", "au procès une Vendéenne. Pais, comme", "au procès une Vendéenne. Puis, comme", "t. 7.djvu/157"],
  ["Livre XVII/Chapitre 1", "Qui a donné ce spectacle ? Tous, citoyens,", "Qui a donné ce spectacle ? Vous, citoyens,", "t. 7.djvu/158"],
  ["Livre XVII/Chapitre 1", "royaliste qui l’aimait éperdument. Simon et", "royaliste qui l’aimait éperduement. Simon et", "t. 7.djvu/159"],
  ["Livre XVII/Chapitre 2", "à mort, comme accapareur ; Terreur reconnue", "à mort, comme accapareur ; l’erreur reconnue", "t. 7.djvu/165"],
  ["Livre XVII/Chapitre 4", "Voulland, Dubarran, Elle Lacoste,", "Voulland, Dubarran, Élie Lacoste,", "t. 7.djvu/184"],
  ["Livre XVII/Chapitre 2", "cependant que Robespierre eut déjà", "cependant que Robespierre eût déjà", "t. 7.djvu/164"],
  ["Livre XVII/Chapitre 2", "de Robespierre. Le Comité eut sacrifié", "de Robespierre. Le Comité eût sacrifié", "t. 7.djvu/167"],
  ["Livre XVIII/Chapitre 1", "pour le peuple, le traître lit tout.", "pour le peuple, le traître fit tout.", "t. 7.djvu/226"],
  ["Livre XVII/Chapitre 6", "par la richesse des mots a la", "par la richesse des mots à la", "t. 7.djvu/199"],
  ["Livre XVII/Chapitre 7", "« Ah ! f… botes ! ils vont", "« Ah ! f… bêtes ! ils vont", "t. 7.djvu/214"],
  ["Livre XVIII/Chapitre 3", "l’hébertiste, Gobel, évoque de Paris,", "l’hébertiste, Gobel, évêque de Paris,", "t. 7.djvu/244"],
  ["Livre XVIII/Chapitre 5", "auxquels se mêlèrent ceux clés marchands,", "auxquels se mêlèrent ceux des marchands,", "t. 7.djvu/258"],
  ["Livre XVIII/Chapitre 6", "à la Convention ; Parère occupait", "à la Convention ; Barère occupait", "t. 7.djvu/271"],
  ["Livre XIX/Chapitre 1", "en lui le seul homme qui eut vécu l’âge", "en lui le seul homme qui eût vécu l’âge", "t. 7.djvu/280"],
  ["Livre XIX/Chapitre 2", "liberté ? Ces pensées lui étaient toute", "liberté ? Ces pensées lui ôtaient toute", "t. 7.djvu/296"],
  ["Livre XIX/Chapitre 2", "n’eut lieu que parce que Carnet et Lindet", "n’eut lieu que parce que Carnot et Lindet", "t. 7.djvu/302"],
  ["Livre XX/Chapitre 1", "c’est qu’elle veillait inquiétèrent sur ses", "c’est qu’elle veillait inquiètement sur ses", "t. 7.djvu/338"],
  ["Livre XX/Chapitre 2", "austère, si cruellement agile, acharné à", "austère, si cruellement agité, acharné à", "t. 7.djvu/347"],
  ["Livre XX/Chapitre 2", "Il y trouva, prit, emporta clés papiers", "Il y trouva, prit, emporta des papiers", "t. 7.djvu/353"],
  ["Livre XIX/Chapitre 5", "l’eût désavoué, se fut déclaré", "l’eût désavoué, se fût déclaré", "t. 7.djvu/327"],
  ["Livre XX/Chapitre 2", "fait, une occasion qu’on put saisir.", "fait, une occasion qu’on pût saisir.", "t. 7.djvu/353"],
  ["Livre XXI/Chapitre 1", "devant son opinion, et Ton décida", "devant son opinion, et l’on décida", "t. 7.djvu/397"],
  ["Livre XXI/Chapitre 1", "et la proposa en l’an vu, par un", "et la proposa en l’an VII, par un", "t. 7.djvu/402"],
  ["Livre XXI/Chapitre 2", "de sûreté le bureau cl’Herman,", "de sûreté le bureau d’Herman,", "t. 7.djvu/407"],
  ["Livre XXI/Chapitre 2", "liste à Robespierre et le rirent", "liste à Robespierre et le firent", "t. 7.djvu/407"],
  ["Livre XXI/Chapitre 2", "soldats pour l’artillerie. Tour", "soldats pour l’artillerie. Pour", "t. 7.djvu/408"],
  ["Livre XX/Chapitre 4", "Il amenait, on en était sur, de", "Il amenait, on en était sûr, de", "t. 7.djvu/379"],
  ["Livre XXI/Chapitre 4", "il dit : « Les serpents au Marais… »", "il dit : « Les serpents du Marais… »", "t. 7.djvu/430"],
  ["Livre XXI/Chapitre 6", "tous les jours de tirer Pépée, durent", "tous les jours de tirer l’épée, durent", "t. 7.djvu/463"],
  ["Livre XXI/Chapitre 7", "Luxembourg (Mucius Scaevola), ancien", "Luxembourg (Mucius Scævola), ancien", "t. 7.djvu/476"],
  ["Livre XXI/Chapitre 8", "libres des terreurs de la huit, ne", "libres des terreurs de la nuit, ne", "t. 7.djvu/480"],
  ["Livre XXI/Chapitre 8", "des Arcis et Saint-Martin, el", "des Arcis et Saint-Martin, et", "t. 7.djvu/480"],
  // The C of the scans' type that the text layer reads as G, in the names it gives.
  ["Livre IV/Chapitre 6", "du Commerce ; Glootz, rue Jacob", "du Commerce ; Clootz, rue Jacob", "t. 2.djvu/350"],
  ["Livre XV/Chapitre 1", "On avait démembré pour Garnot, Prieur et", "On avait démembré pour Carnot, Prieur et", "t. 7.djvu/14"],
  ["Livre XV/Chapitre 2", "se rattacher à son ennemi, Gollot d’Herbois,", "se rattacher à son ennemi, Collot d’Herbois,", "t. 7.djvu/36"],
  ["Livre XV/Chapitre 2", "à la terrible alliance de Gollot,", "à la terrible alliance de Collot,", "t. 7.djvu/38"],
  ["Livre XV/Chapitre 3", "les bras de ses ennemis, Gollot, Hébert et", "les bras de ses ennemis, Collot, Hébert et", "t. 7.djvu/51"],
  ["Livre XVI/Chapitre 3", "Successeur de Gollot à Lyon, il", "Successeur de Collot à Lyon, il", "t. 7.djvu/120"],
  ["Livre XVI/Chapitre 3", "vengeances nationales, les Gollot et les", "vengeances nationales, les Collot et les", "t. 7.djvu/121"],
  ["Livre XVI/Chapitre 3", "exagéré, Javogues, ami de Gollot, de", "exagéré, Javogues, ami de Collot, de", "t. 7.djvu/131"],
  ["Livre XVI/Chapitre 4", "chez un restaurateur avec Gollot", "chez un restaurateur avec Collot", "t. 7.djvu/135"],
  ["Livre XVI/Chapitre 4", "fût aisément arrangé avec Gollot, Carrier,", "fût aisément arrangé avec Collot, Carrier,", "t. 7.djvu/136"],
  ["Livre XVII/Chapitre 4", "Carnot, Lebas, Louis, Gollot, Barère,", "Carnot, Lebas, Louis, Collot, Barère,", "t. 7.djvu/184"],
  ["Livre XVII/Chapitre 6", "celle de la Commune, de Glootz et", "celle de la Commune, de Clootz et", "t. 7.djvu/197"],
  ["Livre XVIII/Chapitre 3", "Fouché, et qui eût atteint Gollot sans le 9", "Fouché, et qui eût atteint Collot sans le 9", "t. 7.djvu/245"],
  ["Livre XIX/Chapitre 1", "Devant Billaud, devant Gollot, à la", "Devant Billaud, devant Collot, à la", "t. 7.djvu/285"],
  ["Livre XX/Chapitre 1", "de Robespierre et de Gollot, et des", "de Robespierre et de Collot, et des", "t. 7.djvu/344"],
  ["Livre XXI/Chapitre 5", "Il blâmait Carnot, Gollot et", "Il blâmait Carnot, Collot et", "t. 7.djvu/444"],
  // Specks of the scans the text layer read as marks.
  ["Livre IV/Chapitre 12", "le voit ainsi, .elle détournera", "le voit ainsi, elle détournera", "t. 2.djvu/497"],
  ["Livre V/Chapitre 11", "circuler de .main en main", "circuler de main en main", "t. 3.djvu/234"],
  ["Livre XX/Chapitre 4", "que tant... S’il", "que tant… S’il", "t. 7.djvu/386"],
  ["Livre XXI/Chapitre 3", "votre oreille.., »", "votre oreille… »", "t. 7.djvu/420"],
  ["Livre III/Chapitre 10", "pris dans les ' quatre millions", "pris dans les quatre millions", "t. 2.djvu/204"],
  ["Livre VII/Chapitre 1", "un ramas de ' populace", "un ramas de populace", "t. 4.djvu/12"],
  ["Livre VIII/Chapitre 3", "pour que ' l’Assemblée", "pour que l’Assemblée", "t. 4.djvu/352"],
  ["Livre XII/Chapitre 5", "moulée > reproduite", "moulée, reproduite", "t. 6.djvu/314"],
  ["Livre XV/Chapitre 1", "Serait* elle", "Serait-elle", "t. 7.djvu/16"],
  ["Livre XVI/Chapitre 1", "dis-je, \" qu’on le fit général en chef de’toutes", "dis-je, qu’on le fit général en chef de toutes", "t. 7.djvu/77"],
  ["Livre XVI/Chapitre 3", "être /un scélérat", "être un scélérat", "t. 7.djvu/118"],
  ["Livre XVI/Chapitre 5", "asservit* le peuple", "asservit le peuple", "t. 7.djvu/147"],
  ["Livre XVII/Chapitre 2", "Leur épée était] trouvée", "Leur épée était trouvée", "t. 7.djvu/170"],
  ["Livre XIX/Chapitre 2", "moyen de nourri] de telles", "moyen de nourrir de telles", "t. 7.djvu/302"],
  ["Livre XX/Chapitre 1", "furent saisis [d’horreur", "furent saisis d’horreur", "t. 7.djvu/332"],
  ["Livre XX/Chapitre 2", "\"Vadier fit", "Vadier fit", "t. 7.djvu/357"],
  ["Livre XX/Chapitre 4", "9 juillet], quand", "9 juillet), quand", "t. 7.djvu/385"],
  ["Livre XXI/Chapitre 5", "un homme [sera le maître", "un homme sera le maître", "t. 7.djvu/452"],
  ["Livre XXI/Chapitre 6", "l’Hôtel de \"Ville", "l’Hôtel de Ville", "t. 7.djvu/467"],
  // Tomes 6 and 7: the preterite fit that the scans' text layer reads as fît, a slip the proofreading kept (every fît
  // there outside a subjunctive; a subjunctive fît after que stays).
  ["Livre X/Chapitre 11", "nuit du 31 mai, l’Évêché le fît", "nuit du 31 mai, l’Évêché le fit", "t. 6.djvu/114"],
  ["Livre X/Chapitre 11", "président par le bras et le fît", "président par le bras et le fit", "t. 6.djvu/115"],
  ["Livre X/Chapitre 11", "très prudent secrétaire les fît", "très prudent secrétaire les fit", "t. 6.djvu/118"],
  ["Livre XI/Chapitre 2", "Chabot le dénonça, fît", "Chabot le dénonça, fit", "t. 6.djvu/161"],
  ["Livre XI/Chapitre 2", "non Robespierre) proposa et fît", "non Robespierre) proposa et fit", "t. 6.djvu/168"],
  ["Livre XI/Chapitre 3", "Tout ceci fît", "Tout ceci fit", "t. 6.djvu/179"],
  ["Livre XI/Chapitre 3", "de Danton. Il proposa et fît", "de Danton. Il proposa et fit", "t. 6.djvu/179"],
  ["Livre XI/Chapitre 4", "Devenu ministre, il lui fît", "Devenu ministre, il lui fit", "t. 6.djvu/193"],
  ["Livre XI/Chapitre 6", "Il chansonnait l’ennemi et fît", "Il chansonnait l’ennemi et fit", "t. 6.djvu/223"],
  ["Livre XI/Chapitre 6", "Ce gouvernement girondin fît", "Ce gouvernement girondin fit", "t. 6.djvu/224"],
  ["Livre XI/Chapitre 6", "? À Ancenis, d’Elbée fît", "? À Ancenis, d’Elbée fit", "t. 6.djvu/230"],
  ["Livre XII/Chapitre 1", "ne lui imposèrent pas. Il ne fît", "ne lui imposèrent pas. Il ne fit", "t. 6.djvu/245"],
  ["Livre XII/Chapitre 2", "dans le fleuve. Phelippeaux fît", "dans le fleuve. Phelippeaux fit", "t. 6.djvu/257"],
  ["Livre XII/Chapitre 2", "de la ville et bravement fît", "de la ville et bravement fit", "t. 6.djvu/257"],
  ["Livre XII/Chapitre 2", "lieues de l’ennemi, Ronsin fît", "lieues de l’ennemi, Ronsin fit", "t. 6.djvu/258"],
  ["Livre XII/Chapitre 2", "fut un outrage qu’on lui fît", "fut un outrage qu’on lui fit", "t. 6.djvu/259"],
  ["Livre XII/Chapitre 4", "tournée vers lui. Elle le fît", "tournée vers lui. Elle le fit", "t. 6.djvu/289"],
  ["Livre XII/Chapitre 4", "faveur qu’on lui fît", "faveur qu’on lui fit", "t. 6.djvu/290"],
  ["Livre XII/Chapitre 5", "rentrait-il que le canon se fît", "rentrait-il que le canon se fit", "t. 6.djvu/308"],
  ["Livre XII/Chapitre 5", "qu’il aima fort et qui lui fît", "qu’il aima fort et qui lui fit", "t. 6.djvu/310"],
  ["Livre XII/Chapitre 6", "le titre et la manière, se fît", "le titre et la manière, se fit", "t. 6.djvu/318"],
  ["Livre XII/Chapitre 6", "aux Cordeliers, Hébert se fît", "aux Cordeliers, Hébert se fit", "t. 6.djvu/318"],
  ["Livre XII/Chapitre 6", "de paraître. Celui qui le fît", "de paraître. Celui qui le fit", "t. 6.djvu/318"],
  ["Livre XII/Chapitre 6", "pour les pillards, il se fît", "pour les pillards, il se fit", "t. 6.djvu/321"],
  ["Livre XII/Chapitre 6", "le pendre ; c’est ce qui fît", "le pendre ; c’est ce qui fit", "t. 6.djvu/321"],
  ["Livre XII/Chapitre 6", "Normandie. Et le Comité n’y fît", "Normandie. Et le Comité n’y fit", "t. 6.djvu/329"],
  ["Livre XII/Chapitre 7", "fît", "fit", "t. 6.djvu/340"],
  ["Livre XIII/Chapitre 1", "Comité si audacieux et lui fît", "Comité si audacieux et lui fit", "t. 6.djvu/348"],
  ["Livre XIII/Chapitre 1", "mais de sa main la fît", "mais de sa main la fit", "t. 6.djvu/354"],
  ["Livre XIII/Chapitre 1", "légalité. C’est ce qui lui fît", "légalité. C’est ce qui lui fit", "t. 6.djvu/354"],
  ["Livre XIII/Chapitre 1", "du Nord. Le 14, il se le fît", "du Nord. Le 14, il se le fit", "t. 6.djvu/355"],
  ["Livre XIII/Chapitre 1", "et maladive imagination lui fît", "et maladive imagination lui fit", "t. 6.djvu/355"],
  ["Livre XIII/Chapitre 2", "Hébert ne parla pas, mais fît", "Hébert ne parla pas, mais fit", "t. 6.djvu/358"],
  ["Livre XIII/Chapitre 2", "les grandes mesures et les fît", "les grandes mesures et les fit", "t. 6.djvu/359"],
  ["Livre XIII/Chapitre 2", "parler. C’est ce que Danton fît", "parler. C’est ce que Danton fit", "t. 6.djvu/362"],
  ["Livre XIII/Chapitre 3", "Dalbert, que le Comité fît", "Dalbert, que le Comité fit", "t. 6.djvu/376"],
  ["Livre XIII/Chapitre 5", "Chalbos s’éloigna de Kléber, fît", "Chalbos s’éloigna de Kléber, fit", "t. 6.djvu/406"],
  ["Livre XIII/Chapitre 5", "» Ce brave homme le fît", "» Ce brave homme le fit", "t. 6.djvu/407"],
  ["Livre XIII/Chapitre 5", "pauvre Allemand, Riffle, se fît", "pauvre Allemand, Riffle, se fit", "t. 6.djvu/407"],
  ["Livre XIII/Chapitre 6", "remercier. C’est ce qu’elle fît", "remercier. C’est ce qu’elle fit", "t. 6.djvu/420"],
  ["Livre XIII/Chapitre 6", "hébertistes, Robespierre le fît", "hébertistes, Robespierre le fit", "t. 6.djvu/425"],
  ["Livre XIII/Chapitre 7", "à coups d’aiguille que lui fît", "à coups d’aiguille que lui fit", "t. 6.djvu/426"],
  ["Livre XIII/Chapitre 8", "pas d’abord, mais on le fît", "pas d’abord, mais on le fit", "t. 6.djvu/439"],
  ["Livre XIII/Chapitre 9", "à la Convention, mais ne fît", "à la Convention, mais ne fit", "t. 6.djvu/451"],
  ["Livre XIV/Chapitre 1", "publiques, la Commune fît", "publiques, la Commune fit", "t. 6.djvu/475"],
  ["Livre XIV/Chapitre 1", "un Girondin. Un M. Laënnec fît", "un Girondin. Un M. Laënnec fit", "t. 6.djvu/478"],
  ["Livre XIV/Chapitre 2", "la mesure même de la terre, fît", "la mesure même de la terre, fit", "t. 6.djvu/481"],
  ["Livre XIV/Chapitre 3", "siégeant au conseil général, fît", "siégeant au conseil général, fit", "t. 6.djvu/501"],
  ["Livre XIV/Chapitre 4", "élan sauvage. Le 13, il le fît", "élan sauvage. Le 13, il le fit", "t. 6.djvu/518"],
  ["Livre XIV/Chapitre 5", "au passage du Jourdain, leur fît", "au passage du Jourdain, leur fit", "t. 6.djvu/541"],
  ["Livre XIV/Chapitre 5", "la Vendée. À Paris, on en fît", "la Vendée. À Paris, on en fit", "t. 6.djvu/543"],
  ["Livre XV/Chapitre 2", "immense succès d’alors leur fît", "immense succès d’alors leur fit", "t. 7.djvu/37"],
  ["Livre XV/Chapitre 2", "qui de même en décembre lui fît", "qui de même en décembre lui fit", "t. 7.djvu/37"],
  ["Livre XV/Chapitre 2", "autre casuiste, Couthon, lui fît", "autre casuiste, Couthon, lui fit", "t. 7.djvu/39"],
  ["Livre XV/Chapitre 3", "Ce prêtre nia la nature, en fît", "Ce prêtre nia la nature, en fit", "t. 7.djvu/48"],
  ["Livre XV/Chapitre 3", "mitraillades. C’est ce qu’il fît", "mitraillades. C’est ce qu’il fit", "t. 7.djvu/51"],
  ["Livre XV/Chapitre 3", "de ses papiers qui se fît", "de ses papiers qui se fit", "t. 7.djvu/56"],
  ["Livre XV/Chapitre 4", "de l’affaire. Amar, effrayé, fît", "de l’affaire. Amar, effrayé, fit", "t. 7.djvu/60"],
  ["Livre XVI/Chapitre 2", "par sa soutane, elle le fît", "par sa soutane, elle le fit", "t. 7.djvu/97"],
  ["Livre XVI/Chapitre 2", "souciait peu de vivre et ne fît", "souciait peu de vivre et ne fit", "t. 7.djvu/100"],
  ["Livre XVI/Chapitre 2", "Tout ce qu’on fît", "Tout ce qu’on fit", "t. 7.djvu/112"],
  ["Livre XVI/Chapitre 2", "l’a fait ; et tout ce qu’on fît", "l’a fait ; et tout ce qu’on fit", "t. 7.djvu/112"],
  ["Livre XVI/Chapitre 2", "travaillant contre lui-même, fît", "travaillant contre lui-même, fit", "t. 7.djvu/114"],
  ["Livre XVI/Chapitre 3", "énorme de ce que fît", "énorme de ce que fit", "t. 7.djvu/124"],
  ["Livre XVII/Chapitre 1", "discours de Saint-Just leur fît", "discours de Saint-Just leur fit", "t. 7.djvu/151"],
  ["Livre XVII/Chapitre 1", "calomnié… Danton ! qu’on fît", "calomnié… Danton ! qu’on fit", "t. 7.djvu/156"],
  ["Livre XVII/Chapitre 2", "Hier encore un membre fît", "Hier encore un membre fit", "t. 7.djvu/168"],
  ["Livre XVII/Chapitre 3", "qui se pouvait, il le fît", "qui se pouvait, il le fit", "t. 7.djvu/173"],
  ["Livre XVII/Chapitre 7", "Laflotte l’écouta et le fît", "Laflotte l’écouta et le fit", "t. 7.djvu/209"],
  ["Livre XVIII/Chapitre 2", "fuite de proscrit qui lui fît", "fuite de proscrit qui lui fit", "t. 7.djvu/230"],
  ["Livre XVIII/Chapitre 3", "1793. Le volcan, au moins, y fît", "1793. Le volcan, au moins, y fit", "t. 7.djvu/241"],
  ["Livre XVIII/Chapitre 5", "demeurait Prudhomme, fît", "demeurait Prudhomme, fit", "t. 7.djvu/260"],
  ["Livre XVIII/Chapitre 5", "il présida le comité et lui fît", "il présida le comité et lui fit", "t. 7.djvu/260"],
  ["Livre XVIII/Chapitre 5", "l’arrestation ; 4° il la fît", "l’arrestation ; 4° il la fit", "t. 7.djvu/260"],
  ["Livre XVIII/Chapitre 5", "Dubois-Crancé fît", "Dubois-Crancé fit", "t. 7.djvu/266"],
  ["Livre XIX/Chapitre 1", "pour l’armée, Robespierre fît", "pour l’armée, Robespierre fit", "t. 7.djvu/290"],
  ["Livre XIX/Chapitre 2", "même. Le discours du 7 mai fît", "même. Le discours du 7 mai fit", "t. 7.djvu/300"],
  ["Livre XIX/Chapitre 3", "et là ce pauvre homme fît", "et là ce pauvre homme fit", "t. 7.djvu/304"],
  ["Livre XIX/Chapitre 5", "le 15 avril, Saint-Just fît", "le 15 avril, Saint-Just fit", "t. 7.djvu/320"],
  ["Livre XX/Chapitre 1", "par exemple, et même on les fît", "par exemple, et même on les fit", "t. 7.djvu/332"],
  ["Livre XX/Chapitre 1", "signé de Robespierre, qui fît", "signé de Robespierre, qui fit", "t. 7.djvu/343"],
  ["Livre XX/Chapitre 2", "de comédie de Fabre qu’on fît", "de comédie de Fabre qu’on fit", "t. 7.djvu/352"],
  ["Livre XX/Chapitre 4", "foudroyante adresse qu’on fît", "foudroyante adresse qu’on fit", "t. 7.djvu/380"],
  ["Livre XX/Chapitre 4", "même chef et même titre, fît", "même chef et même titre, fit", "t. 7.djvu/383"],
  ["Livre XXI/Chapitre 6", "de Robespierre qu’on fît", "de Robespierre qu’on fit", "t. 7.djvu/459"],
  ["Livre XXI/Chapitre 7", "l’initiative, demanda et fît", "l’initiative, demanda et fit", "t. 7.djvu/471"],
  ["Livre XXI/Chapitre 7", "ne donna aucun ordre, ne fît", "ne donna aucun ordre, ne fit", "t. 7.djvu/472"],
  ["Livre XXI/Chapitre 7", "la police et de la mairie, fît", "la police et de la mairie, fit", "t. 7.djvu/474"],
  ["Livre XXI/Chapitre 9", "Robespierre, à ce service, fît", "Robespierre, à ce service, fit", "t. 7.djvu/493"],
  ["Livre XXI/Chapitre 10", "neuf ou dix heures du matin, fît", "neuf ou dix heures du matin, fit", "t. 7.djvu/497"],
  ["Livre XXI/Chapitre 10", "qui se moqua du scrupule et fît", "qui se moqua du scrupule et fit", "t. 7.djvu/497"],
  // Hyphens and spaces the transcription sets where the print has none, or leaves out where it has one, and a speck
  // read as a hyphen.
  ["Livre II/Chapitre 1", "faire de pardon, dit- il. En servant", "faire de pardon, dit-il. En servant", "t. 1.djvu/283"],
  ["Livre IV/Chapitre 13", "comment avez -vous assez d’influence", "comment avez-vous assez d’influence", "t. 2.djvu/512"],
  ["Livre VIII/Chapitre 1", "Prenez garde, disait- elle, défiez-vous", "Prenez garde, disait-elle, défiez-vous", "t. 4.djvu/278"],
  ["Livre XV/Chapitre 4", "les soixante -treize que sauva", "les soixante-treize que sauva", "t. 7.djvu/60"],
  ["Livre XV/Chapitre 4", "Conservait -il quelque doute", "Conservait-il quelque doute", "t. 7.djvu/69"],
  ["Livre XVI/Chapitre 1", "à Merlin (de Thion ville)", "à Merlin (de Thionville)", "t. 7.djvu/79"],
  ["Livre XIX/Chapitre 3", "qui lui fut si -dévoué", "qui lui fut si dévoué", "t. 7.djvu/310"], // a speck
  ["Livre XXI/Chapitre 9", "déterminée de robes pierristes", "déterminée de robespierristes", "t. 7.djvu/485"],
];

/**
 * The print's quotation marks paired, each [page, the text, as mended]: where the print sets one » for two quotations
 * that end together, the second is added; where it leaves a quotation's opening or closing mark out, or sets « for »,
 * the mark is set (or the stray one taken out), so that every quotation opens and closes as the corpus reads them.
 */
export const MENDED = [
  ["Introduction", "il me trouve un pénétrant génie »", "il me trouve « un pénétrant génie »"],
  ["Avant-propos/2", "il faut savoir souffrir quelquefois. »", "il faut savoir souffrir quelquefois. » »"],
  ["Livre I/Chapitre 3", "les princes apparemment l’ont circonvenue. »", "les princes apparemment l’ont circonvenue. » »"],
  ["Livre II/Chapitre 5", "le bonheur de mourir libres ! »", "le bonheur de mourir libres ! » »"],
  ["Livre III/Chapitre 7", "prospérez et acquérez ?… »", "prospérez et acquérez ?… » »"],
  ["Livre III/Chapitre 7", "son culte est le seul autorisé. » (12 avril 1790.)", "son culte est le seul autorisé. » » (12 avril 1790.)"],
  ["Livre III/Chapitre 8", "Salut, roi des Juifs ! »", "Salut, roi des Juifs ! » »"],
  ["Livre III/Chapitre 9", "la convocation d’un concile. — Dans", "la convocation d’un concile. » — Dans"],
  ["Livre IV/Chapitre 3", "Varus, rends-moi mes légions ! »", "Varus, rends-moi mes légions ! » »"],
  ["Livre IV/Chapitre 9", "qu’il me démente ! — Une voix", "qu’il me démente ! » — Une voix"],
  ["Livre IV/Chapitre 9", "avoir dit : « Non ? » — La même voix", "avoir dit : « Non ? » » — La même voix"],
  ["Livre IV/Chapitre 10", "quand il a rompu le pont de l’Ister. »", "quand il a rompu le pont de l’Ister. » »"],
  ["Livre V/Chapitre 1", "de l’Assemblée. Notre roi est là-dedans", "de l’Assemblée. « Notre roi est là-dedans"],
  ["Livre V/Chapitre 2", "de la reconquérir !… Le souper interrompit.", "de la reconquérir !… » Le souper interrompit."],
  ["Livre V/Chapitre 7", "tous les moyens constitutionnels ? — Ces moyens", "tous les moyens constitutionnels ? » — Ces moyens"],
  ["Livre VI/Chapitre 5", "qui l’accusent aujourd’hui. »", "qui l’accusent aujourd’hui. » »"],
  ["Livre VI/Chapitre 6", "du génie et des vertus ? » (N° 147", "du génie et des vertus ? » » (N° 147"],
  ["Livre VI/Chapitre 8", "fait gagner du temps : Lorsque Cromwell", "fait gagner du temps : « Lorsque Cromwell"],
  ["Livre VI/Chapitre 8", "est « inaliénable ».", "est « inaliénable » »."],
  ["Livre VI/Chapitre 8", "pour modifier la constitution… »", "pour modifier la constitution… » »"],
  ["Livre VI/Chapitre 9", "criez : « Vive la nation ! »", "criez : « Vive la nation ! » »"],
  ["Livre VI/Chapitre 10", "pour Robespierre, qu’il se cache. »", "pour Robespierre, qu’il se cache. » »"],
  ["Livre VII/Chapitre 1", "pour ouvrir la porte à l’Autriche ! »", "pour ouvrir la porte à l’Autriche ! » »"],
  ["Livre VII/Chapitre 1", "un peuple immense qui arrive ! »", "un peuple immense qui arrive ! » »"],
  ["Livre VII/Chapitre 6", "« Vive la nation ! » disaient-ils", "« Vive la nation ! » » disaient-ils"],
  ["Livre VII/Chapitre 7", "assurer le bonheur de la France et fonder la liberté ! »", "assurer le bonheur de la France et fonder la liberté ! » »"],
  ["Livre VIII/Chapitre 4", "dans un moment d’enthousiasme. Cet homme", "dans un moment d’enthousiasme. » Cet homme"],
  ["Livre VIII/Chapitre 6", "de bornes que le Rhin. »", "de bornes que le Rhin. » »"],
  ["Livre VIII/Chapitre 7", "en vain : Faites-vous apporter", "en vain : « Faites-vous apporter"],
  ["Livre IX/Chapitre 6", "d’avouer que : Ne plus payer", "d’avouer que : « Ne plus payer"],
  ["Livre IX/Chapitre 6", "la liberté du commerce (N° 1207", "la liberté du commerce » (N° 1207"],
  ["Livre IX/Chapitre 8", "Capet reprit : « Je vous demande", "Capet reprit : Je vous demande"],
  ["Livre IX/Chapitre 8", "faire venir autant. — Monsieur Chaumette", "faire venir autant. » — Monsieur Chaumette"],
  ["Livre IX/Chapitre 8", "une femme de grand sens. »", "une femme de grand sens. » »"],
  ["Livre IX/Chapitre 10", "Au printemps, j’aurai ma revanche. »", "Au printemps, j’aurai ma revanche. » »"],
  ["Livre IX/Chapitre 12", "Il s’agit bien de comédie ! dit-il", "« Il s’agit bien de comédie ! dit-il"],
  ["Livre X/Chapitre 5", "il répondit : Stofflet et Cathelineau. »", "il répondit : « Stofflet et Cathelineau. »"],
  ["Livre X/Chapitre 6", "(Applaudissements.) Je me suis retranché", "(Applaudissements.) « Je me suis retranché"],
  ["Livre X/Chapitre 7", "de la République : L’autre jour dit Phelippeaux", "de la République : « L’autre jour dit Phelippeaux"],
  ["Livre X/Chapitre 9", "la grande affaire de Lille ».", "la grande affaire de Lille."],
  ["Livre X/Chapitre 11", "du pigeon de Mahomet… « Ce pigeon", "du pigeon de Mahomet… » Ce pigeon"],
  ["Livre XII/Chapitre 5", "comme l’enfant qui vient de naître. »", "comme l’enfant qui vient de naître. » »"],
  ["Livre XII/Chapitre 6", "et périsse mon nom ! »", "et périsse mon nom ! » »"],
  ["Livre XII/Chapitre 7", "bat donc mon cœur ? « Cela", "bat donc mon cœur ? » Cela"],
  ["Livre XIII/Chapitre 6", "à ceci : « Êtes-vous mort ? »", "à ceci : « Êtes-vous mort ? » »"],
  ["Livre XI/Chapitre 3", "nous aurons assez vécu. »", "nous aurons assez vécu. » »"],
  ["Livre XIV/Chapitre 5", "je ne suis point moi… »", "je ne suis point moi… » »"],
  ["Livre XII/Chapitre 4", "formé ce dessein ? —", "formé ce dessein ?"], // the dash the print repeats at a line's turn
  ["Livre XVI/Chapitre 2", "si matin ? — « A-t-on juré", "si matin ? — A-t-on juré"],
  ["Livre XVII/Chapitre 2", "dans le larmoyant. » Si vous ne frappez", "dans le larmoyant. « Si vous ne frappez"],
  ["Livre XVII/Chapitre 7", "pour l’amour et l’amitié ? »", "pour l’amour et l’amitié ?"],
  ["Livre XVIII/Chapitre 2", "fois : O mort, si tu as", "fois : « O mort, si tu as"],
  ["Livre XVIII/Chapitre 3", "car nous n’avons rien de plus ! »", "car nous n’avons rien de plus ! » »"],
  ["Livre XIX/Chapitre 3", "déjà roi : Robespierre a fait ordonner", "déjà roi : « Robespierre a fait ordonner"],
  ["Livre XX/Chapitre 1", "pris part au complot. Un blanc", "pris part au complot. » Un blanc"],
];
/**
 * Quotations the print leaves open at a paragraph's end, before narration: closed there, each [the opening words of
 * the paragraph after] (carriedSections' closeBefore).
 */
export const CLOSE_BEFORE = [
  "Deux femmes furent blessées",
  "Les voyageurs ne bougeaient pas",
  "Les Feuillants se montraient",
  "Dans la réalité, le complet anéantissement",
  "Ce petit mot fédéral",
  "Tous frémissaient",
  "Nouvelle saignée le 17 mars",
];
/** Paragraphs that carry on a quotation without a mark of their own (carriedSections' continues). */
export const CONTINUES = [
  "Les représentants revenus de mission",
  "Du reste, qu’ai-je pu",
];

/** Words that never end a sentence in this text, in lower case without their full stop. */
export const ABBREVIATIONS = ["m", "mm", "mme", "mlle", "mgr", "st", "ste"];

/** A text in one line, its blanks collapsed, for comparing the pages' overlaps. */
const flat = (items) => items.map(({ text }) => text).join(" ").replace(/\s+/g, " ").trim();

/** The section a page opens, its label and how its own heading reads: [label, test of the heading]. */
function opening(page) {
  const chapter = /^Livre ([IVXL]+)\/Chapitre (\d+)$/.exec(page);
  if (chapter) {
    const n = Number(chapter[2]);
    const livre = chapter[1] === "I" ? "premier" : chapter[1];
    const numeral = n === 1 ? "PREMIER" : roman(n);
    return {
      label: `Livre ${livre}, chapitre ${n === 1 ? "premier" : roman(n)}`,
      heading: (item) => item.heading === 3 && item.text.startsWith(`CHAPITRE ${numeral} | `),
      livre: chapter[1],
    };
  }
  const own = {
    Introduction: ["Introduction", "INTRODUCTION"],
    Préface: ["Préface", "PRÉFACE"],
    "Avant-propos/1": ["Avant-propos, I", "AVANT-PROPOS"],
    "Avant-propos/2": ["Avant-propos, II", "II | DE L’ANCIENNE MONARCHIE"],
    "Introduction du tome 2": ["Introduction", "INTRODUCTION"],
    "Préface de 1868": ["Préface de 1868", "PRÉFACE"],
    "Préface de la Terreur": ["Préface de la Terreur", "PRÉFACE DE LA TERREUR"],
  }[page];
  if (!own) throw new Error(`${ID}: no section for ${page}`);
  return { label: own[0], heading: (item) => item.heading && item.text === own[1] };
}

/** Whether an item is a heading that opens another section: a book's, a chapter's, or a conclusion's. */
const opensSection = (item) => item.heading && item.heading <= 3 && /^(LIVRE|CHAPITRE|CONCLUSION)\b/.test(item.text);

/**
 * The work as books of sections, [{ title, sections: [{ label, items }] }]: each page's items from its own heading,
 * what it holds before the heading laid at the end of the section before (or left out where it repeats it), what it
 * holds after another section's heading left out (it must open the next page), and a conclusion a section of its own.
 */
export function sectionsByPage(read) {
  const books = TOMES.map(([title]) => ({ title, sections: [] }));
  const met = { stray: new Set(), runOn: new Set() };
  let previous = null; // the section the page before closed
  for (const [p, items] of read.entries()) {
    const [page, , t] = PAGES[p];
    const strayHere = STRAY.filter(([where]) => where === page);
    const kept = items.filter((item) => {
      const stray = strayHere.find(([, words]) => words === item.text);
      if (stray) met.stray.add(stray);
      return !stray;
    });
    const { label, heading, livre } = opening(page);
    let own = kept.findIndex(heading);
    if (own < 0) throw new Error(`${ID}: ${page} has no heading of its own`);
    // A book's heading over the chapter that opens it.
    const before = kept.slice(0, own);
    const book = before.findLastIndex((item) => item.heading === 2);
    if (livre && book >= 0) {
      const words = kept[book].text;
      const expected = livre === "I" ? "LIVRE PREMIER" : `LIVRE ${livre}`;
      if (words !== expected && !words.startsWith(`${expected} |`)) throw new Error(`${ID}: ${page} opens under the heading "${words}"`);
    }
    const start = livre && book >= 0 ? book : own;
    const pre = kept.slice(0, start).filter((item) => !SPACERS.has(item.mark));
    if (pre.some((item) => item.heading)) throw new Error(`${ID}: ${page} has a heading before its own`);
    if (pre.length) {
      if (!previous) throw new Error(`${ID}: ${page} opens with text before any section`);
      const repeated = flat(previous.items).endsWith(flat(pre));
      if (!repeated) previous.items.push(...pre);
    }
    let end = kept.findIndex((item, i) => i > own && opensSection(item) && !/^CONCLUSION$/.test(item.text));
    if (end < 0) end = kept.length;
    const post = kept.slice(end);
    if (post.length) {
      const next = read[p + 1];
      if (!next || !flat(next).startsWith(flat(post.filter((item) => !SPACERS.has(item.mark))).slice(0, -20))) throw new Error(`${ID}: ${page} holds text after another section's heading that the next page does not open with`);
    }
    const body = kept.slice(own, end);
    const conclusion = body.findIndex((item) => item.heading && item.text === "CONCLUSION");
    const sections = conclusion < 0 ? [{ label, items: body }] : [{ label, items: body.slice(0, conclusion) }, { label: "Conclusion", items: body.slice(conclusion) }];
    for (const section of sections) books[t].sections.push({ ...section, page });
    previous = books[t].sections.at(-1);
  }
  const unmet = STRAY.filter((stray) => !met.stray.has(stray));
  if (unmet.length) throw new Error(`${ID}: stray blocks not found: ${unmet.map(([page, words]) => `${page} "${words}"`).join(", ")}`);
  return books;
}

/**
 * The ERRATA and MENDED of a page applied to the text of its sections' blocks, each found exactly once (added to
 * `met`); a "\n" in the new text parts a block in two there.
 */
function corrected(sections, page, met) {
  const items = sections.flatMap((section) => section.items);
  for (const entry of [...ERRATA, ...MENDED]) {
    const [where, read, printed] = entry;
    if (where !== page) continue;
    // The transcription spaces its marks as it pleases ("que»", "voici: la"); French spacing is set later.
    const pattern = new RegExp(read.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s*"), "g");
    const found = items.filter((item) => !item.heading && pattern.test(item.text));
    if (found.length !== 1 || (found[0].text.match(pattern) ?? []).length !== 1) throw new Error(`${ID}: "${read}" is not found once in ${page}`);
    if (found[0].mark === SUMMARY) throw new Error(`${ID}: "${read}" is in a summary, which is left out (${page})`);
    found[0].text = found[0].text.replace(pattern, () => printed);
    met.add(entry);
  }
  for (const section of sections) {
    section.items = section.items.flatMap((item) => (!item.heading && item.text.includes("\n") && item.mark === null ? item.text.split("\n").map((text) => ({ ...item, text })) : [item]));
  }
}

/**
 * The work as books of sections [{ title, sections: [{ label, paragraphs }] }], each paragraph { text, kind, before }
 * as madame-bovary.mjs's groupSection takes them ("prose", or "lines" and "verse" set apart), French spacing set, and
 * BREAK where the print leaves a blank line between two paragraphs of prose or sets a subheading.
 */
export function paragraphSections(pages) {
  const books = sectionsByPage(readPages(pages));
  const met = { subheadings: new Set(), lines: new Set(), verse: new Set(), headingLines: new Set(), runOn: new Set(), errata: new Set() };
  const all = books.flatMap((book) => book.sections);
  for (const section of all) section.items = section.items.map((item) => ({ ...item }));
  for (const page of new Set(all.map((section) => section.page))) corrected(all.filter((section) => section.page === page), page, met.errata);
  for (const book of books) {
    for (const section of book.sections) {
      const { page, label } = section;
      const items = section.items;
      const paragraphs = [];
      let summary = 0;
      const lastText = () => paragraphs.findLast((paragraph) => paragraph !== BREAK);
      for (const [i, item] of items.entries()) {
        if (i === 0) {
          if (!item.heading) throw new Error(`${ID}: ${label} does not open on its heading`);
          continue;
        }
        if (item.heading) {
          // The numbered parts of the avant-propos.
          if (item.heading === 4 && /^[IVX]+$/.test(item.text)) {
            if (paragraphs.length && paragraphs.at(-1) !== BREAK) paragraphs.push(BREAK);
            continue;
          }
          // A chapter's heading under its book's.
          if (i === items.findIndex((other) => other.heading === 3) && items[0].heading === 2) continue;
          throw new Error(`${ID}: a heading "${item.text}" inside ${label}`);
        }
        if (SPACERS.has(item.mark)) {
          if (item.mark !== MARK.SPACE) continue;
          const before = items.slice(0, i).findLast((other) => !SPACERS.has(other.mark));
          const after = items.slice(i + 1).find((other) => !SPACERS.has(other.mark));
          const prose = (other) => other && !other.heading && other.mark === null && !other.text.startsWith("{{");
          if (prose(before) && prose(after) && paragraphs.length && paragraphs.at(-1) !== BREAK) paragraphs.push(BREAK);
          continue;
        }
        if (item.mark === SUMMARY || (item.mark === null && item.text.startsWith("{{bloc smaller|") && item.text.endsWith("}"))) {
          summary += 1;
          if (paragraphs.length) throw new Error(`${ID}: a summary inside ${label}`);
          continue;
        }
        if (item.mark === MARK.CENTRE) {
          const heading = HEADING_LINES.get(page)?.includes(item.text);
          if (heading) {
            met.headingLines.add(`${page}|${item.text}`);
            if (paragraphs.length) throw new Error(`${ID}: a heading's line "${item.text}" inside ${label}`);
            continue;
          }
          const sub = SUBHEADINGS.find(([where, words]) => where === page && words === item.text);
          if (sub) {
            met.subheadings.add(sub);
            if (paragraphs.length && paragraphs.at(-1) !== BREAK) paragraphs.push(BREAK);
            continue;
          }
          const line = LINES.find(([where, words]) => where === page && words === item.text);
          if (!line) throw new Error(`${ID}: a centred line "${item.text}" in ${label}`);
          met.lines.add(line);
        } else if (item.mark !== null && ![MARK.RIGHT, MARK.LEFT, MARK.POEM].includes(item.mark)) {
          throw new Error(`${ID}: a block laid out as ${item.mark.codePointAt(0).toString(16)} in ${label}: "${item.text.slice(0, 60)}"`);
        }
        const verse = item.mark === null ? VERSE.find(([where, lines]) => where === page && item.text === lines.replace(/\n/g, " ")) : null;
        if (verse) {
          met.verse.add(verse);
          paragraphs.push({ ...paragraphOf(verse[1], "verse", paragraphs.at(-1) === BREAK ? null : lastText()), raw: verse[1] });
          continue;
        }
        const kind = item.mark === null ? "prose" : item.mark === MARK.POEM ? "verse" : "lines";
        // A paragraph the rendering parts where the print's runs on.
        const listed = kind === "prose" ? RUN_ON.find(([where, words]) => where === page && item.text.startsWith(words)) : null;
        if (kind === "prose" && (listed || /^\p{Ll}/u.test(item.text))) {
          const run = listed;
          const previous = paragraphs.at(-1);
          if (!run || !previous || previous === BREAK || previous.kind !== "prose") throw new Error(`${ID}: a paragraph opens in lower case in ${label}: "${item.text.slice(0, 60)}"`);
          met.runOn.add(run);
          previous.text = paragraphOf(`${previous.raw} ${item.text}`, "prose", null).text;
          previous.raw = `${previous.raw} ${item.text}`;
          continue;
        }
        const previous = paragraphs.at(-1) === BREAK ? null : lastText();
        paragraphs.push({ ...paragraphOf(item.text, kind, previous), raw: item.text });
      }
      const chapter = /^Livre /.test(label);
      if (summary !== (chapter ? 1 : 0)) throw new Error(`${ID}: ${label} has ${summary} summaries`);
      while (paragraphs.at(-1) === BREAK) paragraphs.pop();
      section.paragraphs = paragraphs.map((paragraph) => (paragraph === BREAK ? BREAK : { text: paragraph.text, kind: paragraph.kind, before: paragraph.before }));
      delete section.items;
    }
  }
  const missing = [
    ...SUBHEADINGS.filter((entry) => !met.subheadings.has(entry)).map(([page, words]) => `the subheading "${words}" (${page})`),
    ...LINES.filter((entry) => !met.lines.has(entry)).map(([page, words]) => `the line "${words}" (${page})`),
    ...VERSE.filter((entry) => !met.verse.has(entry)).map(([page, lines]) => `the verse "${lines}" (${page})`),
    ...[...HEADING_LINES].flatMap(([page, lines]) => lines.filter((words) => !met.headingLines.has(`${page}|${words}`)).map((words) => `the heading's line "${words}" (${page})`)),
    ...RUN_ON.filter((entry) => !met.runOn.has(entry)).map(([page, words]) => `the run-on "${words}" (${page})`),
    ...[...ERRATA, ...MENDED].filter((entry) => !met.errata.has(entry)).map(([page, read]) => `the text "${read}" (${page})`),
  ];
  if (missing.length) throw new Error(`${ID}: not found: ${missing.join("; ")}`);
  return books.map(({ title, sections }) => ({ title, sections: sections.map(({ label, paragraphs }) => ({ label, paragraphs })) }));
}

/** The sections of paragraphSections with their quotations carried (carriedSections), the whole work at once. */
export function sectionsOf(pages) {
  const books = paragraphSections(pages);
  const sections = books.flatMap(({ title, sections }) => sections.map((section) => ({ ...section, book: title })));
  carriedSections(sections, { id: ID, reopened: REOPENED, closeBefore: CLOSE_BEFORE, continues: CONTINUES });
  return books.map(({ title }) => ({ title, sections: sections.filter(({ book }) => book === title).map(({ label, paragraphs }) => ({ label, paragraphs })) }));
}

/** How many paragraphs and lines carry a quotation on with a guillemet de suite (carriedSections). */
const REOPENED = 47;

// ── The work ────────────────────────────────────────────────────────────────────────────────────────────────────

let loaded = null;
let read = null;
/** The pages, fetched once for the seven books. */
const pagesOnce = (helpers) => (loaded ??= renderedPages(helpers));
/** The sections of the work, read once for the seven books. */
const sectionsOnce = (pages) => {
  if (read?.pages !== pages) read = { pages, books: sectionsOf(pages) };
  return read.books;
};

/** One volume's passages: each section grouped (groupSection), the abbreviations the text uses never ending one. */
export function bookUnits(pages, helpers, title) {
  const bound = withAbbreviations(helpers, ABBREVIATIONS);
  const book = sectionsOnce(pages).find((candidate) => candidate.title === title);
  const units = book.sections.flatMap(({ label, paragraphs }) => groupSection(paragraphs, bound, { id: ID, section: label }));
  console.log(`${ID}: ${title}: ${units.length} passages`);
  return units;
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "History of the French Revolution",
  language: "fr",
  author: "Jules Michelet",
  category: "history-documents",
  yearLabel: "1847–1853",
  description:
    "Des élections de 1789 et de la prise de la Bastille aux fédérations, à la Terreur et à la chute de Robespierre au 9 thermidor, Michelet raconte la Révolution comme l'œuvre du peuple de France.",
  books: TOMES.map(([title]) => ({ title, load: pagesOnce, units: (pages, helpers) => bookUnits(pages, helpers, title) })),
};
