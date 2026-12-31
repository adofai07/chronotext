// Indiana, George Sand (J.-P. Roret et H. Dupuy, 1832; here Hetzel, Œuvres illustrées de George Sand, 1853).
//
// Source: French Wikisource, "Indiana" (ROOT, pinned at revision 12159988), whose table lists Sand's notice, her two
// prefaces, the thirty chapter pages and the conclusion (PAGES), each pinned to its revision and read as MediaWiki
// renders it (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the
// module checks that the table lists those pages, in that order. The pages transclude the scan "Sand - Œuvres
// illustrées de George Sand, 1855.djvu" (the volume holding Indiana, printed in two columns), whose pages taken are all
// validated (checkQuality throws for any page below proofread); the headings and blocks read are pinned by their digest
// (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails loudly.
//
// Edition: the Œuvres illustrées Hetzel published in Sand's lifetime with her new notices (1852–1856; Indiana in 1853),
// which print the novel with the preface Sand wrote for its 1842 edition and the text she let stand, the only printing
// with a validated transcription. Gutenberg has no French Indiana.
//
// Checked against the scan: the scan's own text layer (the DjVu's OCR) is too faulty to collate word by word (it reads
// "de" as "do" on every page and normalises accents), so the transcription was read against the page images: the upper
// half of page 120, both columns, read whole (some 850 words), departs from the print once, "complètement" for
// "complétement", and silently mends a misprint of the print ("raprocher"), which stays mended. The transcription
// sets that adverb in today's spelling everywhere, where the print spells it "complétement" as the Académie did until
// 1878 (read on pages 120 and 189, four times): it is set back to the print's spelling (SPELLINGS). No other
// departure was found.
//
// What is taken: Sand's notice (Nohant, May 1852), her preface of 1832 and her preface of the 1842 edition, the
// thirty chapters of the four parts and the conclusion, from "J'ai écrit Indiana durant l'automne de 1831" to "souvenez-
// vous de notre chaumière indienne.". Left out: the book's title over the notice, Tony Johannot's illustrations and
// their captions, the rules the print sets after the notice's title and the 1842 preface, the table of contents,
// Wikisource's header and footer.
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), since the rendering gives its no-break spaces as
// spaces. Italics go. The transcription marks the print's misprints it corrects ({{corr}}, which renders the
// correction with the print's reading as its title). A correction of a reading that was French in no period (a turned
// letter, a word that does not agree, a name spelt otherwise once, a chapter's numeral repeated from the chapter
// before) is taken (MISPRINTS); one that changes a form the print's day used is not, and the print's reading stays
// (PRINTED: "un brouillard compacte", "assidument"). The module throws on a correction it has not decided.
//
// Lines set apart, as the print sets them: the notice's signature and its place and date, Ralph's note (chapter XVII),
// the heading of Indiana's letter to Raymon, its place and date and its signature (chapter XXIII), and the
// conclusion's dedication to Jules Néraud.
//
// Quotations: the print opens an exchange with « and closes it with » after its last reply, and opens each paragraph of
// a letter or of a story told at length with «, as French did then: such a mark is read as the guillemet de suite that
// carries the quotation on (REOPENED). In places it closes an exchange it never opened, its replies all opened with a
// dash, or leaves one open over the narration after it: the quotation is opened before the first reply (OPEN_AT) or
// closed at the end of the paragraph before the narration (CLOSE_BEFORE), as the print's marks read in today's
// typography.
//
// Sections: "Notice", "Préface de 1832", "Préface de l'édition de 1842", then each chapter in its part, "Première
// partie, chapitre I" to "Quatrième partie, chapitre XXX", and "Conclusion". The print leaves no space between scenes
// inside a chapter.
//
// Grouping: groupSection from madame-bovary.mjs, chapter by chapter, the sentence rules given the abbreviations the
// text uses (ABBREVIATIONS in les-dieux-ont-soif.mjs: M., MM., Mme, Mlle, St, chap.), so that no passage ends on one:
// groupCut (scripts/lib/sources/long-sentences.mjs) groups as groupProse does after cutting each sentence longer than a
// card at its clauses, after a comma where no ; or : will do, and a fragment too short for a passage of its own joins a
// neighbour. Nothing is left out: the module throws if anything would be. Each passage is then read back against the
// text, character by character, which proves that nothing is lost, repeated or changed. The reader is
// le-capitaine-fracasse.mjs's.

import { ABBREVIATIONS, applyErrata, checkErrata, MARK, renderedChapters, withAbbreviations } from "./les-dieux-ont-soif.mjs";
import { carriedSections, groupSection } from "./madame-bovary.mjs";
import { paragraphsOf, readPages } from "./le-capitaine-fracasse.mjs";

const ID = "indiana";
const TITLE = "Indiana";

/** The root page, whose table lists the pages: [title, pinned revid]. */
const ROOT = ["Indiana", 12159988];
/** The parts, by the chapter each opens: [chapter, heading, label]. */
const PARTS = [
  [1, "PREMIÈRE PARTIE.", "Première partie"],
  [9, "DEUXIÈME PARTIE.", "Deuxième partie"],
  [17, "TROISIÈME PARTIE.", "Troisième partie"],
  [25, "QUATRIÈME PARTIE.", "Quatrième partie"],
];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI", "XXVII", "XXVIII", "XXIX", "XXX"];
const CHAPTER_REVIDS = [
  13185707, 10259427, 10259430, 10259434, 10259435, 10259440, 10259442, 10259447, 10259451, 10259453, 10259454, 10259475, 10259471, 10259480, 10259483,
  10259494, 10259499, 10259501, 10259504, 10259509, 10259510, 10259511, 10259516, 10259519, 10259522, 10259525, 10259527, 10259531, 10259533, 10259535,
];
/** The pages, in order: [subpage, pinned revid, the headings it opens with, its label]. */
export const PAGES = [
  ["Notice", 10259384, ["NOTICE"], "Notice"],
  ["Préface 1832", 10259411, ["PRÉFACE DE 1832."], "Préface de 1832"],
  ["Préface 1842", 13203131, ["PRÉFACE DE L’ÉDITION DE 1842"], "Préface de l’édition de 1842"],
  ...CHAPTER_REVIDS.map((revid, c) => {
    const part = PARTS.findLast(([first]) => first <= c + 1);
    return [`Chapitre ${String(c + 1).padStart(2, "0")}`, revid, [...(part[0] === c + 1 ? [part[1]] : []), `${ROMAN[c]}.`], `${part[2]}, chapitre ${ROMAN[c]}`];
  }),
  ["Conclusion", 13202233, ["CONCLUSION."], "Conclusion"],
];
/** The SHA-256 of the pages' headings and blocks as read, before the errata (see readPages). */
const PARAGRAPHS_SHA256 = "2bf2dc0fbbb109a99e583a8bd3eb05622ccf57cd50207dca4c8837cacbf8b849";

/** The layout styles of the transcluded text: the furniture's and inline ones (""), and the blocks set apart. */
const STYLES = new Map([
  ["", ""],
  ["clear:both", ""],
  ["margin-bottom:1.5em", ""],
  ["width:100%;padding-left:0px;padding-right:0px", ""],
  ["text-align:left;float:left;max-width:50%", ""],
  ["text-align:right;float:right;max-width:50%", ""],
  ["border-bottom:0 none;", ""],
  ["line-height:2;", ""],
  ["line-height:1;", ""],
  ["text-transform:uppercase;", ""],
  ["letter-spacing:0.3em; ;", ""],
  ["clear:both;margin:2em auto ;border-top-width:1px;border-top-style:solid;width:6em;height:0;page-break-before:avoid", ""],
  ["clear:both;margin:2em auto ;border-top-width:1px;border-top-style:solid;width:4em;height:0;page-break-before:avoid", ""],
  // The book's title over the notice, the heading of Indiana's letter (chapter XXIII), the dedication of the
  // conclusion.
  ["text-align:center;clear:both;", MARK.CENTRE],
  ["text-align:center;clear:both;font-size:200%;", MARK.CENTRE],
  ["text-align:center;clear:both;font-size:80%;", MARK.CENTRE],
  // Signatures, places and dates; the salutation of Ralph's note.
  ["text-align:right; margin-right:4em;font-variant:small-caps;", MARK.RIGHT],
  ["text-align:right; margin-right:5em;", MARK.RIGHT],
  ["text-align:right; margin-right:3em;", MARK.RIGHT],
  ["margin-left:4em;", MARK.LEFT],
  ["margin-left:5em;", MARK.LEFT],
]);
/** The rules under the notice's title and at the end of the 1842 preface. */
const RULES = [
  "clear:both;margin:2em auto ;border-top-width:1px;border-top-style:solid;width:6em;height:0;page-break-before:avoid",
  "clear:both;margin:2em auto ;border-top-width:1px;border-top-style:solid;width:4em;height:0;page-break-before:avoid",
];

/** The print's misprints the transcription corrects, each [print, correction, times], with the scan page. */
export const MISPRINTS = [
  ["timides", "timide", 1], // page 109: "les novateurs [m'ont trouvé] trop timide"
  ["Iodiana", "Indiana", 1], // page 112
  ["Raimon", "Raymon", 2], // page 125: the name as the print spells it everywhere else
  ["XV", "XVI", 1], // page 147: the chapter's numeral, which the print repeats from the chapter before
  ["XVI", "XVII", 1], // page 149: the same
  ["seuls", "seules", 1], // page 151: "ses affaires … l'absorbaient seules"
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [
  ["compacte", "compact", 1], // page 167: "compacte" of both genders, as the Académie gave it then
  ["assidument", "assidûment", 1], // page 168: the period's spelling
];
/** The transcription's departures from the print, each [section, its text, the print's, scan page]. */
export const ERRATA = [];
/**
 * The print's spellings the transcription sets in today's, everywhere it does, each [its spelling, the print's, times]:
 * the print spells the adverb "complétement", as the Académie did until 1878 (read on the scans of pages 120 and 189).
 */
export const SPELLINGS = [["complètement", "complétement", 8]];

/**
 * The illustrations (Tony Johannot's, and the portrait over the notice), each a block with its caption ("Mais ce
 * sang, Monsieur. (Page 7.)", "Noun.") or none.
 */
const ILLUSTRATION = /<div style="break-inside:avoid; margin:1\.0em auto;text-align:center;padding:0 0\.5em;background-color:transparent;color:inherit;width:\d+px;"><figure[\s\S]*?<\/figure>(?:<br \/>)?([^<]*)<\/div>/g;
/** How many illustrations the pages hold. */
const ILLUSTRATIONS = 22;

/** A page's HTML without its illustrations and their captions, which must leave no picture behind. */
let illustrations = 0;
function prepare(html, page) {
  const out = html.replace(ILLUSTRATION, () => {
    illustrations += 1;
    return "";
  });
  if (/<figure|<img /.test(out.slice(out.indexOf('class="prp-pages-output"')))) throw new Error(`${ID}: ${page} has a picture the module does not read`);
  return out;
}

/**
 * The print opens an exchange with « and closes it with » after its last reply, but in places it closes one it never
 * opened (the replies all opened with a dash) or leaves one open over the narration that follows. Such an exchange is
 * opened before the first of its replies (OPEN_AT, a « added), or closed at the end of the paragraph before the
 * narration (CLOSE_BEFORE, a » added), as the print's marks read in today's typography.
 */
const OPEN_AT = [
  "—\u00A0Ce n’est pas bien, mon cher Ralph",
  "—\u00A0Quelles misérables terreurs de femmes",
  "—\u00A0Je le saurai, Madame",
  "—\u00A0Dépêchez-vous, disait à un de ses amis",
  "—\u00A0Ma mère, lui dit-il en saisissant",
  "—\u00A0Reconnais-moi donc, s’écria-t-elle",
];
const CLOSE_BEFORE = [
  "Elle se mit à pleurer amèrement",
  "Ils étaient dans leur entier",
  "La crise était si pressante",
  "Madame de Ramière, assise dans sa voiture",
  // Indiana's answer to Ralph, which the print opens with « as a new speech while his is still open.
  "«\u202FAllons-nous-en, répondit-elle",
];

/**
 * The paragraphs that open with « while a quotation is open, the print's way of carrying it on, read as the guillemet
 * de suite: the paragraphs of the letters (chapters XV, XVIII, XXII, XXIII, XXX) and of the stories told in the first
 * person (Ralph's in chapters XIII and XXIX and in the conclusion).
 */
const REOPENED = 55;

/** The pages' blocks as read, [{ label, blocks }], before the errata. */
export function sectionBlocks(pages) {
  illustrations = 0;
  const read = readPages(pages, { id: ID, names: PAGES.map(([page]) => page), styles: STYLES, rules: RULES, misprints: MISPRINTS, printed: PRINTED, prepare, sha256: PARAGRAPHS_SHA256 });
  if (illustrations !== ILLUSTRATIONS) throw new Error(`${ID}: ${illustrations} illustrations, not ${ILLUSTRATIONS}`);
  return read.map(({ headings, blocks }, p) => {
    const [, , expected, label] = PAGES[p];
    const titles = headings.map(({ title }) => title);
    if (titles.join("|") !== expected.join("|")) throw new Error(`${ID}: ${PAGES[p][0]} is headed ${titles.join(" / ")}`);
    const before = blocks.slice(0, headings.at(-1).index);
    // The book's title over the notice.
    const title = p === 0 ? before.findIndex(({ mark, text }) => mark === MARK.CENTRE && text === "INDIANA") : -1;
    if (p === 0 && title < 0) throw new Error(`${ID}: no title over the notice`);
    if (before.some(({ mark }, b) => b !== title && mark !== MARK.SPACE && mark !== MARK.RULE)) throw new Error(`${ID}: text before the heading of ${label}`);
    return { label, blocks: blocks.slice(headings.at(-1).index) };
  });
}

/** The sections [{ label, paragraphs }]. */
export function sectionsOf(pages) {
  const applied = new Set();
  const spelled = new Map();
  const sections = sectionBlocks(pages).map(({ label, blocks }) => {
    applyErrata(blocks, ERRATA, { id: ID, section: label, met: applied });
    for (const block of blocks) {
      for (const [modern, printed] of SPELLINGS) {
        const times = block.text.split(modern).length - 1;
        if (!times) continue;
        spelled.set(modern, (spelled.get(modern) ?? 0) + times);
        block.text = block.text.replaceAll(modern, printed);
      }
    }
    return { label, paragraphs: paragraphsOf(blocks, { id: ID, section: label, met: new Set() }) };
  });
  checkErrata(ERRATA, applied, ID);
  for (const [modern, , times] of SPELLINGS) if (spelled.get(modern) !== times) throw new Error(`${ID}: "${modern}" is met ${spelled.get(modern) ?? 0} times, not ${times}`);
  return carriedSections(sections, { id: ID, reopened: REOPENED, openAt: OPEN_AT, closeBefore: CLOSE_BEFORE });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Indiana",
  language: "fr",
  author: "George Sand",
  category: "novels",
  yearLabel: "1832",
  description: "Mariée à un vieux colonel qu'elle n'aime pas, la créole Indiana se donne au séduisant Raymon de Ramière, qui la trahit, avant de trouver auprès de son cousin, le taciturne sir Ralph, l'amour qu'il lui cachait.",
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
