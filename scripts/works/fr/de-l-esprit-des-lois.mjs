// De l'esprit des lois, Montesquieu (Genève, Barrillot, 1748), in the edition "De l'esprit des lois. Nouvelle édition,
// revue, corrigée, & considérablement augmentée par l'auteur", "À Londres", 1777, four tomes.
//
// Source: French Wikisource, "De l'esprit des lois, Garnier, 1777" (ROOT, pinned at revision 15486135), whose four tome
// pages (TOMES, pinned) list the chapter pages "Esprit des lois (1777)/L<book>/C<chapter>", one page per chapter, each
// pinned to its revision (BOOKS), and the author's Avertissement and Préface (FRONT); all are read as MediaWiki renders
// them (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json), and the
// module checks that the tome pages list those pages, in that order. They transclude the scans "Montesquieu Esprit des
// Lois 1777 Garnier 1.djvu" to "4.djvu" (archive.org's lespritdeslois01montuoft and the other tomes), every page
// proofread or validated (checkQuality throws for any page below proofread). The paragraphs taken are pinned by their
// digest (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails loudly.
//
// Edition: a printing of the text as Montesquieu last revised it, the one proofread transcription of the whole work;
// Wikisource's file name says Garnier, but the title page gives "À Londres, 1777" and no publisher.
//
// Measured against the scan before the transcription was trusted: four pages read whole on the page images (tome 1,
// page 486; tome 2, pages 252 and 253; tome 3, page 158; about 1,100 words) showed one departure, "les lots de l'amitié"
// for the print's "les lois" (tome 2, page 253), put right (ERRATA), under the bar of about 2 in 1,000 words. The two
// Latin epigraphs, read on the scan too, had two more ("miximus" for "maximus", "In nove sert" for "In nova fert").
//
// What is taken: Montesquieu's Avertissement de l'auteur and his Préface, then the thirty-one books and their chapters,
// with the epigraphs he sets over books XX and XXVIII and his verses to Venus that open book XXIII. Left out: the
// publisher's Avertissement sur cette nouvelle édition, d'Alembert's Éloge and Analyse, Montesquieu's Discours de
// réception, which the tomes print first, the title pages, the tables of the books and chapters, the "Fin du second
// Volume." and the closing "Fin de l'Esprit des Lois.", and the index; the Défense de l'Esprit des lois, the Éclaircissements and Lysimaque at the end of tome 4,
// which are separate works; Montesquieu's notes, as every work leaves its notes out (their calls go with them); and
// Wikisource's headers and spelling switches. The page of book XV, chapter I transcludes, after its own text, the page
// of book XXI, chapter II, which is read in its place (the module cuts it off there).
//
// Cleaning, typography only: the long s (ſ), which part of the transcription keeps, is set as s; the few straight
// apostrophes it types are set as the ’ it types elsewhere (one doubled, "l’'esprit", once), and a space it leaves
// before a comma goes; the print's spelling
// stays otherwise ("connoître", "loix" where it has it, "&"). French spacing is set on every paragraph and line as it
// is read (frenchSpacing in scripts/lib/french-spacing.mjs), since the rendering gives its no-break spaces as spaces;
// italics go. The print sets the first word of a few chapters in capitals after a decorated initial ("LES Lois, dans
// la signification…"), set as a word opening a sentence (OPENINGS). The transcription marks thirteen places where it
// corrects the print ({{corr}}, the correction as its text and the print's reading as its title): a correction of a
// reading that was French in no period (an agreement, a dropped letter, a wrong word) is taken (MISPRINTS: "des
// conquérant", "neurent"); one that changes a spelling or a form the print's day used is not, and the print's reading
// stays (PRINTED: "déclara-il", "sénat", "put", "relâchat"). The module throws on a correction it has not decided. The
// print quotes a whole paragraph in the old way, a « at its start and a » at the start of each line it runs on to,
// none at its end, and the transcription keeps only the first: six such quotations are closed at the end of their
// paragraph, as French sets them now (CLOSE_BEFORE), and one the transcription closes but never opens is opened at its
// paragraph's start (OPEN_AT). A quotation of several paragraphs reopens each with «, which becomes the » that carries
// it on, the guillemet de suite (REOPENED).
//
// Sections: the Avertissement de l'auteur and the Préface, then each chapter, cited as the print heads it, "Livre
// premier, chapitre premier" to "Livre XXXI, chapitre XXXIV"; the chapters' and books' own titles are headings and
// are left out with them. An epigraph opens the first chapter of its book.
//
// Grouping: groupSection from madame-bovary.mjs, chapter by chapter: groupCut (scripts/lib/sources/long-sentences.mjs)
// groups as groupProse does after cutting each sentence longer than a card at its clauses, after a comma where no ; or
// : will do, and a fragment too short for a passage of its own joins a neighbour; lines set apart (the epigraphs and
// the verses) keep their lines. Nothing is left out: the module throws if anything would be. Each passage is read back
// against the text, character by character, which proves that nothing is lost, repeated or changed.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { normalizeTitle, pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { withAbbreviations } from "./les-dieux-ont-soif.mjs";
import { carriedSections, groupSection } from "./madame-bovary.mjs";
import { roman } from "./la-chanson-de-roland.mjs";

const ID = "de-l-esprit-des-lois";
/** The title, with the straight apostrophe of the catalog's other French titles, which search folds as typed. */
const TITLE = "De l'esprit des lois";
const { checkQuality, pageLinks, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

/** The root page: [title, pinned revid]. */
export const ROOT = ["De l’esprit des lois, Garnier, 1777", 15486135];
/** The four tome pages, whose tables list the chapter pages: [title, pinned revid]. */
export const TOMES = [
  ["De l’esprit des lois, Garnier, 1777/Tome 1", 5929365],
  ["De l’esprit des lois, Garnier, 1777/Tome 2", 5929389],
  ["De l’esprit des lois, Garnier, 1777/Tome 3", 5929400],
  ["De l’esprit des lois, Garnier, 1777/Tome 4", 5929407],
];
/** The author's Avertissement and Préface: [subpage, pinned revid, label]. */
export const FRONT = [
  ["Avertissement de l’auteur", 1960375, "Avertissement de l’auteur"],
  ["Préface", 1960379, "Préface"],
];
/** Each book's chapter pages, in order: [book, [pinned revid of chapter 1, 2, …]]. */
export const BOOKS = [
  [1, [2015226, 2015227, 2015228]],
  [2, [2015229, 2413388, 2015231, 2015232, 2015233]],
  [3, [2015234, 2015235, 2015236, 2015237, 2015238, 2015239, 2015240, 2015241, 2015242, 2015243, 2015245]],
  [4, [2015247, 2015250, 2015251, 2015252, 2015253, 2015255, 2015256, 2015260]],
  [5, [2015266, 2015267, 2015268, 2015269, 2015271, 2015272, 2015273, 2015274, 2015275, 2015277, 2015281, 2015283, 2015284, 2015285, 2015287, 2015288, 2015290, 2015291, 2015292]],
  [6, [2015294, 2015296, 2015297, 2015299, 2015301, 2015302, 2015305, 2015306, 2015308, 2015309, 2015310, 2015311, 2015312, 2015313, 2015314, 2015315, 2015316, 2015317, 2015319, 2015320, 2015321]],
  [7, [2015324, 2015326, 2015327, 2015328, 2015330, 2015332, 2015333, 2015341, 2015342, 2015343, 2015344, 2015345, 2015347, 2015349, 2015350, 2015351, 2015352]],
  [8, [2015353, 2015354, 2015355, 2015356, 2015358, 2015359, 2015361, 2015362, 2015363, 2015364, 2015365, 2015366, 2015367, 2015368, 2015370, 2015371, 2015372, 2015373, 2015374, 2015375, 2015376]],
  [9, [2015377, 2015378, 2015379, 2015380, 2015382, 2015383, 2015384, 2015385, 2015386, 2015388]],
  [10, [2015389, 2015390, 2015391, 2015392, 2015393, 2015394, 2015396, 2015399, 2015401, 2015402, 2015404, 2015405, 2015406, 2015407, 2015408, 2015409, 2015410]],
  [11, [2015412, 2015413, 2015414, 2015415, 2015416, 2015417, 2015418, 2015419, 2015420, 2015421, 2015423, 2015424, 2015426, 2015428, 2015429, 2015430, 2015431, 2015432, 2015433, 2015434]],
  [12, [2015435, 2015436, 2015437, 2015438, 2015439, 2015440, 2015441, 2015442, 2015443, 2015444, 2015445, 2015446, 2015448, 2015449, 2015450, 2015451, 2015452, 2015453, 2015454, 2015456, 2015457, 2015458, 2015459, 2015460, 2015461, 2015462, 2015463, 2015464, 2015465, 2015467]],
  [13, [2015469, 2015478, 12333780, 2015480, 2015481, 2015482, 12333781, 2015484, 2015485, 2015486, 2015487, 2015488, 2015489, 2015490, 2015491, 2015492, 2015493, 2015494, 2015495, 2015496]],
  [14, [2015497, 2015498, 2015499, 2015500, 2015501, 2015502, 2015503, 2015504, 2015505, 2015506, 2015507, 2015508, 2015509, 2015510, 2015511]],
  [15, [5929371, 2015513, 2015514, 2015515, 2015516, 2015517, 12333779, 2015519, 2015520, 12333776, 2015526, 2015528, 2015529, 2015530, 2015533, 2015534, 2015535, 2015536, 2015537]],
  [16, [2015538, 2015539, 2015540, 2015541, 2015542, 2015543, 2015546, 2015547, 2015548, 2015549, 2015550, 2015551, 2015553, 2015554, 6366249, 2015556]],
  [17, [2015557, 2015558, 2015559, 2015560, 2015561, 2015562, 2015563, 2015564]],
  [18, [2015565, 2015566, 2015567, 2015568, 2015570, 2015571, 2015572, 2015574, 2015575, 2015576, 2015578, 2015579, 2015580, 2015581, 2015583, 2015584, 2015585, 2015586, 2015587, 2015588, 2015589, 2015590, 2015591, 2015592, 2015593, 2015594, 2015595, 2015596, 2015606, 2015607, 2015609]],
  [19, [2015613, 2015614, 2015615, 2015616, 2015617, 2015618, 2015619, 2015620, 2015621, 2015624, 2015626, 2015632, 2015637, 2015639, 2015643, 2015645, 2015648, 2015649, 2015650, 2015651, 2015652, 2015653, 2015655, 2015656, 2015658, 2015659, 2015662]],
  [20, [5929235, 2015688, 2015690, 2015692, 2015694, 2015696, 2015698, 2015700, 2015701, 2015704, 2015705, 2015706, 2015707, 2015708, 2015709, 2015710, 2015712, 2015713, 2015715, 2015716, 2015717, 2015718, 2015720]],
  [21, [2015721, 5929367, 2015723, 2015724, 2015725, 2015726, 2015727, 2015729, 2015730, 2015731, 2015733, 2015735, 2015736, 2015737, 2015738, 2015739, 2015741, 2015742, 2015743, 2015744, 2015745, 2015747, 2015749]],
  [22, [5929405, 2015752, 2015753, 2015754, 2015755, 2015756, 2015757, 2015758, 2015762, 2015763, 2015765, 2015766, 2015767, 2015769, 2015771, 2015772, 2015773, 2015774, 2015775, 2015776, 2015777, 2015778]],
  [23, [2015780, 2015781, 2015782, 2015783, 2015784, 2015785, 2015786, 2015787, 2015788, 2015789, 2015790, 2015791, 2015792, 2015793, 2015794, 2015796, 2015797, 2015798, 2015799, 2015800, 2015801, 2015802, 2015803, 2015804, 2015805, 2015806, 2015807, 2015808, 2015809]],
  [24, [2015810, 2015813, 2015815, 2015818, 2015820, 2015822, 2015825, 2015827, 2015829, 2015832, 2015834, 2015837, 2015839, 2015841, 2015843, 2015847, 2015850, 2015852, 2015854, 2015857, 2015859, 2015861, 2015863, 2015865, 2015867, 2015869]],
  [25, [2015872, 2015874, 2015876, 2015878, 2015880, 2015882, 2015884, 2015885, 2015886, 2015888, 2015889, 2015891, 2015892, 2015893, 2015894]],
  [26, [2015895, 2015896, 2015897, 2015898, 2015900, 2015901, 2015902, 2015903, 2015905, 2015906, 2015907, 2015908, 2015909, 2015910, 2015911, 2015912, 2015913, 2015914, 2015915, 2015916, 2015917, 2015918, 2015919, 2015920, 2015921]],
  [27, [2015922]],
  [28, [2015924, 2015926, 2015927, 2015928, 2015930, 2015932, 2015933, 2015934, 2015935, 2015936, 2015937, 2015938, 2015939, 2015941, 2015942, 2015943, 2015944, 2015945, 2015946, 2015948, 2015950, 2015951, 2015952, 2015954, 1959401, 2015955, 1959451, 2015956, 2015957, 2015958, 2015961, 2015962, 2015963, 2015964, 2015965, 2015966, 2015967, 2015968, 2015970, 2015971, 2015972, 2015973, 2015974, 2015975, 2015976]],
  [29, [2015979, 2015980, 2015981, 2015982, 2015984, 2015985, 2015986, 2015988, 2015989, 2015990, 2015991, 1978064, 1978065, 1978066, 1978068, 1978069, 1978070, 1978072, 1978076]],
  [30, [1978077, 1978078, 1978079, 1978104, 1978110, 1978125, 1978132, 1978154, 1978161, 1978168, 1978177, 1978185, 1978194, 1978202, 1978209, 1978215, 1978222, 1978230, 1978237, 1978248, 1978254, 1978257, 1978258, 1978259, 1978260]],
  [31, [1978261, 1978263, 1978266, 1978268, 1978270, 2015993, 2015994, 2015996, 2015998, 2015999, 2016000, 2016001, 2016003, 2016004, 2016009, 2016017, 2016025, 2016242, 2016248, 2016257, 2016264, 2016265, 2016267, 2016268, 2016269, 2016270, 2016272, 2016273, 2016274, 2016275, 2016276, 2016280, 2016281, 2016305]],
];
/** A chapter page's title. */
export const chapterTitle = (book, chapter) => `Esprit des lois (1777)/L${book}/C${chapter}`;
/** The SHA-256 of the pages' paragraphs as read (see sectionsOf). */
const PARAGRAPHS_SHA256 = "6759120a1bffbde692495def55f52f49748dee587be47231b54eee037328ba2b";

/** The transcription's corrections taken, [the print's reading, the correction, times]. */
export const MISPRINTS = [
  ["elles", "elle", 1],
  ["conquérant", "conquérans", 1],
  ["qu’ils", "qu’il", 1],
  ["différets", "différents", 1],
  ["la", "le", 1],
  ["peut", "veut", 1],
  ["nequ quàm", "nequaquàm", 1],
  ["neurent", "n’eurent", 1],
];
/** The transcription's corrections refused, [the print's reading, the correction, times]: the print's reading stays. */
export const PRINTED = [
  ["déclara-il", "déclara-t-il", 1],
  ["sénat", "Sénat", 2],
  ["put", "pût", 1],
  ["relâchat", "relâchât", 1],
];
/** The transcription's slips, each read on the scan: [tome, scan page, as transcribed, as printed]. */
export const ERRATA = [
  [2, 253, "on pourroit oublier les lots de l’amitié", "on pourroit oublier les lois de l’amitié"],
  [2, 270, "Docuit quæ miximus Atlas.", "Docuit quæ maximus Atlas."],
  [3, 295, "In nove sert animus mutatas dicere formas", "In nova fert animus mutatas dicere formas"],
];

/** Abbreviations the text uses, besides the French ones. */
export const ABBREVIATIONS = ["liv", "chap", "tom", "ch", "pag", "l"];

/** U+E011 and U+E012 (private use): set at the start of a centred and a right-set block while a page is read. */
const CENTRED = "\uE011";
const RIGHT = "\uE012";
/** U+E010: set at the start of a line of verse set as an indented block (<dd>). */
const INDENTED = "\uE010";
/** The headings of the Avertissement and the Préface, left out. */
const FRONT_HEADINGS = [["AVERTISSEMENT", "DE L’AUTEUR"], ["PRÉFACE."]];
/** The title the third tome repeats over its first chapter, and the lines that close the second and the work: left out. */
const DROPPED = [`${CENTRED}DE\nL’ESPRIT\nDES LOIS.`, `${CENTRED}Fin du second Volume.`, "Fin de l’Esprit des Lois."];

/** The rendered page's HTML, ready to read (see the header); corrections are counted in `met`. */
function prepared(html, { what, met }) {
  // A page that transcludes another chapter's page after its own (book XV, chapter I) is cut off there.
  const headers = [...html.matchAll(/id="headertemplate"/g)].map(({ index }) => index);
  let out = headers.length > 1 ? html.slice(0, html.lastIndexOf("<", headers[1])) : html;
  if (headers.length > 1 && !(headers.length === 2 && /LIVRE XV\./.test(out) && /Des peuples d’Afrique/.test(html.slice(headers[1])))) {
    throw new Error(`${what}: a second transclusion where the module does not expect one`);
  }
  out = out.replace(/<span class="coquille" title="([^"]*)">([^<]*)<\/span>/g, (_, print, read) => {
    const [p, r] = [decodeEntities(print), decodeEntities(read)];
    for (const [list, take] of [[MISPRINTS, r], [PRINTED, p]]) {
      const entry = list.find(([a, b]) => a === p && b === r);
      if (entry) {
        met.set(entry, (met.get(entry) ?? 0) + 1);
        return take;
      }
    }
    throw new Error(`${what}: the transcription corrects "${p}" to "${r}", which the module has not decided`);
  });
  return out
    .replace(/<div align="center">|<div style="text-align: ?center;?(?:clear:both;)?">|<center>/g, (tag) => tag + CENTRED)
    .replace(/<div style="text-align:right; margin-right:0em;">/g, (tag) => tag + RIGHT)
    .replace(/<dd>(?!\s*<dl)/g, (tag) => tag + INDENTED)
    .replaceAll('<span style="font-size:0; line-height:0; display:block" class="lettrine"><br /></span>', "");
}

/**
 * The long s as s, and the transcription's typing set as the rest of it sets the print: a straight apostrophe as ’, the
 * one it doubles ("l’'esprit") once, and no space before a comma.
 */
const shortS = (text) => text.replaceAll("ſ", "s").replaceAll("’'", "’").replaceAll("'", "’").replace(/ +,/g, ",");
/** The heading of a book: "LIVRE PREMIER" or "LIVRE XX.", then its title on the next line (book XXVII has none). */
const BOOK_HEADING = /^LIVRE ([A-Z]+)\.?(\n|$)/;
/**
 * The heading of a chapter: "CHAPITRE PREMIER." or "CHAPITRE II", then (on the next line, or in the next block) its
 * title; the transcription types one as "CHAPITPRE III." (book XIV), a slip of a heading that is left out.
 */
const CHAPTER_HEADING = /^CHAPITP?RE\.? ([A-Z]+)\.?(\n|$)/;
/** A word opening a chapter in the print's capitals, then the rest of the sentence. */
const CAPITAL_OPENING = /^([A-ZÀ-Ý]{2,})(?=[ ,])/;

/**
 * The work's sections [{ label, paragraphs }], each paragraph { text, kind, before } as madame-bovary.mjs's
 * groupSection takes them ("prose", "lines" for a block set apart, "verse" for the verses to Venus), the long s set as
 * s and French spacing set, from the rendered pages: [the two front pages, then every chapter in order].
 */
export function sectionsOf(pages) {
  const met = new Map();
  const titles = [...FRONT.map(([subpage]) => `Esprit des lois (1777)/${subpage}`), ...BOOKS.flatMap(([book, revids]) => revids.map((_, c) => chapterTitle(book, c + 1)))];
  if (pages.length !== titles.length) throw new Error(`${ID}: ${pages.length} pages, not ${titles.length}`);
  const read = pages.map((page, p) => renderedText(prepared(page.html, { what: `${ID}: ${titles[p]}`, met })));
  pinned(read.map(({ paragraphs }) => paragraphs), PARAGRAPHS_SHA256, `${ID}: the Wikisource pages`);
  for (const [list, what] of [[MISPRINTS, "misprint"], [PRINTED, "printed reading"]]) {
    for (const entry of list) if ((met.get(entry) ?? 0) !== entry[2]) throw new Error(`${ID}: the ${what} "${entry[0]}" → "${entry[1]}" is met ${met.get(entry) ?? 0} times, not ${entry[2]}`);
  }
  const openings = [];
  const multiline = [];
  const sections = read.map(({ headings, paragraphs, missingPages }, p) => {
    const what = `${ID}: ${titles[p]}`;
    if (missingPages.length) throw new Error(`${what} lacks ${missingPages.join(", ")}`);
    if (headings.length) throw new Error(`${what}: headings ${headings.map(({ title }) => title).join(" / ")}`);
    const texts = paragraphs.map((paragraph) => {
      if (typeof paragraph !== "string") throw new Error(`${what}: a scene break`);
      return shortS(paragraph);
    }).filter((text) => !DROPPED.includes(text) && text !== CENTRED);
    let label;
    let k = 0;
    if (p < FRONT.length) {
      label = FRONT[p][2];
      const heading = FRONT_HEADINGS[p];
      if (texts.slice(0, heading.length).join("|") !== heading.join("|")) throw new Error(`${what}: no heading: "${texts[0]}"`);
      k = heading.length;
    } else {
      const index = p - FRONT.length;
      let rest = index;
      const [book, revids] = BOOKS.find(([, list]) => (rest < list.length ? true : ((rest -= list.length), false)));
      const chapter = rest + 1;
      const bookWord = book === 1 ? "premier" : roman(book);
      // Book XXVII has one chapter, which the print heads "CHAPITRE UNIQUE.".
      const chapterWord = revids.length === 1 ? "unique" : chapter === 1 ? "premier" : roman(chapter);
      if (chapter === 1) {
        const heading = BOOK_HEADING.exec(texts[k]?.slice(1) ?? "");
        if (!texts[k]?.startsWith(CENTRED) || !heading || heading[1] !== bookWord.toUpperCase()) throw new Error(`${what}: the book's heading is "${texts[k]}"`);
        k += 1;
      }
      label = `Livre ${bookWord}, chapitre ${chapterWord}`;
      // An epigraph or the verses before the chapter's heading open the chapter.
      const before = [];
      while (texts[k] !== undefined && !CHAPTER_HEADING.test(texts[k].replace(/^[\uE011\uE012]/, ""))) before.push(texts[k++]);
      const heading = CHAPTER_HEADING.exec(texts[k]?.replace(/^[\uE011\uE012]/, "") ?? "");
      if (!heading || heading[1] !== chapterWord.toUpperCase()) throw new Error(`${what}: the chapter's heading is "${texts[k]}"`);
      // A heading set as two blocks: its title follows in a centred block of its own.
      if (!heading[2] && texts[k + 1]?.startsWith(CENTRED)) k += 1;
      k += 1;
      if (before.length > 3) throw new Error(`${what}: ${before.length} blocks before the chapter's heading`);
      texts.splice(0, k, ...before);
      k = 0;
      if (revids[chapter - 1] !== pages[p].revid && pages[p].revid !== undefined) throw new Error(`${what}: the page is not the one pinned`);
    }
    const body = texts.slice(k);
    if (!body.length) throw new Error(`${what}: no text`);
    const out = [];
    for (const raw of body) {
      const mark = /^[\uE010\uE011\uE012]/.test(raw) ? raw[0] : null;
      let text = mark ? raw.slice(1) : raw;
      if (/[\uE010-\uE012]/.test(text)) throw new Error(`${what}: a mark inside a block: "${text.slice(0, 60)}"`);
      if (mark === CENTRED) throw new Error(`${what}: a centred block in the text: "${text.slice(0, 60)}"`);
      if (!out.length && !mark) {
        const caps = CAPITAL_OPENING.exec(text);
        if (caps && caps[1] !== "I") {
          openings.push(caps[1]);
          text = caps[1][0] + caps[1].slice(1).toLowerCase() + text.slice(caps[1].length);
        }
      }
      if (!mark && text.includes("\n")) multiline.push(text.split("\n")[0]);
      const spaced = frenchSpacing(text);
      const previous = out.at(-1);
      if (mark === INDENTED && previous?.kind === "verse") {
        previous.text += `\n${spaced}`;
        continue;
      }
      // The source of the epigraph of book XXVIII, set under its lines.
      if (text === EPIGRAPH_SOURCE && previous?.kind === "lines") {
        previous.text += `\n${spaced}.`;
        continue;
      }
      const kind = mark === INDENTED ? "verse" : mark === RIGHT || text.includes("\n") ? "lines" : "prose";
      const before = !previous ? " " : kind === "prose" && previous.kind === "prose" ? " " : "\n";
      out.push({ text: spaced, kind, before });
    }
    return { label, paragraphs: out };
  });
  if (openings.join("|") !== OPENINGS.join("|")) throw new Error(`${ID}: the chapters open with the capitals ${openings.join(", ")}`);
  if (multiline.join("|") !== LINES.join("|")) throw new Error(`${ID}: blocks of several lines open with ${multiline.map((line) => `"${line}"`).join(", ")}`);
  // The transcription's slips, each found once.
  for (const [, , from, to] of ERRATA) {
    const found = sections.flatMap((section) => section.paragraphs.filter((paragraph) => paragraph.text.includes(frenchSpacing(from))));
    if (found.length !== 1) throw new Error(`${ID}: the slip "${from}" is found ${found.length} times`);
    found[0].text = found[0].text.replace(frenchSpacing(from), frenchSpacing(to));
  }
  return sections;
}

/**
 * The blocks of several lines that are not set apart by their layout, by their first lines as transcribed: the epigraph
 * of book XXVIII.
 */
export const LINES = ["In nove sert animus mutatas dicere formas"];
/**
 * The line under the epigraph of book XXVIII that names its source, a line of the epigraph, as transcribed: the print
 * sets a full stop after it ("OVID. Metam.", read on the scan), which the line is given back.
 */
const EPIGRAPH_SOURCE = "Ovid. Metam";
/**
 * The paragraphs before which a quotation is closed: the print sets a quotation of a whole paragraph in the old way, a «
 * at its start and a » at the start of each line it runs on to, but none at its end, and the transcription leaves out
 * the marks at the lines' starts. Each quotation is closed at the end of its paragraph (page 400 of tome 1 read on the
 * scan), before the paragraph that opens with these words.
 */
export const CLOSE_BEFORE = [
  "Le peuple tombe dans ce malheur, lorsque",
  "Dion nous dit, que Publius Rutilius",
  "Voilà ce qui fit que la force des provinces",
  "Faustinien ayant écrit au même empereur",
  "La corruption des mœurs détruisit la censure",
  "Comme les lois civiles dépendent des lois politiques",
];
/**
 * How many paragraphs reopen with « a quotation the paragraph before leaves open, in the old way: each such mark becomes
 * the » that carries a quotation on (the guillemet de suite), as French sets it now.
 */
export const REOPENED = 3;
/** The paragraph that a quotation opens, closed with » but not opened in the transcription (book XXV, chapter VII). */
export const OPEN_AT = ["Ceux-là sont impies envers les dieux"];
/** The words the print sets in capitals at the opening of a chapter (see the header). */
export const OPENINGS = ["LES", "SI", "IL"];

/** The sections as units { section, text, … } (see the header). */
export function unitsOf(sections, helpers) {
  carriedSections(sections, { id: ID, reopened: REOPENED, closeBefore: CLOSE_BEFORE, openAt: OPEN_AT });
  const bound = withAbbreviations(helpers, ABBREVIATIONS);
  return sections.flatMap(({ label, paragraphs }) => groupSection(paragraphs, bound, { id: ID, section: label }));
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Spirit of the Laws",
  language: "fr",
  author: "Montesquieu",
  category: "history-documents",
  yearLabel: "1748",
  description:
    "Montesquieu y rapporte les lois de chaque peuple à la nature et au principe de son gouvernement, au climat, au sol, au commerce, à la religion et aux mœurs, distingue les trois pouvoirs dont la séparation garantit la liberté et retrace l'histoire des lois féodales des Francs.",
  books: [
    {
      title: TITLE,
      load: async (helpers) => {
        const chapters = BOOKS.flatMap(([book, revids]) => revids.map((revid, c) => [revid, chapterTitle(book, c + 1)]));
        const [, ...rest] = await wsRenderedPages(helpers, [[ROOT[1], ROOT[0]], ...TOMES.map(([title, revid]) => [revid, title]), ...FRONT.map(([subpage, revid]) => [revid, `Esprit des lois (1777)/${subpage}`]), ...chapters]);
        const tomes = rest.slice(0, TOMES.length);
        const pages = rest.slice(TOMES.length);
        const listed = tomes.flatMap((tome) => pageLinks(tome.html).map(({ title }) => title)).filter((title) => /^Esprit des lois \(1777\)\/(L\d+\/C\d+|Avertissement de l’auteur|Préface)$/.test(title));
        const wanted = [...FRONT.map(([subpage]) => `Esprit des lois (1777)/${subpage}`), ...chapters.map(([, title]) => title)].map(normalizeTitle);
        if (listed.join("|") !== wanted.join("|")) throw new Error(`${ID}: the tomes' tables do not list the pinned pages in order`);
        await checkQuality(helpers, [...new Set(pages.flatMap((page) => scanPages(page.html)))], { what: ID, name: `${ID}-quality` });
        return pages;
      },
      units: (pages, helpers) => {
        const units = unitsOf(sectionsOf(pages), helpers);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
