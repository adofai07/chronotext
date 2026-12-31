// Mémoires d'outre-tombe, François-René de Chateaubriand (written 1811–1841 and revised to 1847; published after his
// death in July 1848, in the feuilleton of La Presse from October 1848 and in twelve volumes by Eugène et Victor Penaud
// frères, 1849–1850).
//
// Source: French Wikisource, "Mémoires d’outre-tombe" (ROOT, pinned at revision 14437642), whose table lists Biré's
// Introduction, the Préface testamentaire, the Avant-propos, the books of the four parts (one page per book), the
// Appendice Biré sets after each volume and the index of names. The 41 pages taken (PAGES) are each pinned to their
// revision and read as MediaWiki renders them (renderedChapters in les-dieux-ont-soif.mjs, cached as
// .cache/web/fr/ws/parse-<revid>.json); the module checks that the table lists them, with the pages it leaves out, in
// that order (LISTED). The pages transclude the scans "Chateaubriand - Mémoires d’outre-tombe t1.djvu" to "… t6.djvu",
// whose 3,165 pages taken are all validated (checkQuality throws for any page below proofread); the headings and blocks
// read are pinned by their digest (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails
// loudly.
//
// Edition: Paris, Garnier frères, "nouvelle édition avec une Introduction, des Notes et des Appendices par Edmond
// Biré", six volumes (the first volume's title page is dated 1910; Biré's edition first came out in 1898–1900), the
// only complete proofread transcription. Project Gutenberg has the same edition in five volumes only (18864, 23654,
// 45550, 25575, 28930: the sixth is missing), and the modern editions from Chateaubriand's manuscript are protected.
// Biré's notes, introduction and appendices are left out; his text is Chateaubriand's.
//
// Checked against the scans: six pages drawn at random (about 1,930 words) were read whole on the page images: they
// hold two departures and one slip of the print the transcription mends, 1.0 to 1.6 in a thousand, within the corpus's
// bar of 2; fifty passages drawn at random from the built book (about 2,500 words), compared word by word with the
// scans' text layer (the DjVu's OCR, from Commons), held one more. Reading the guillemets and the marked corrections on
// the page images, and the words of the transcription no French lexicon has where the text layer reads otherwise, found
// others, all put right here (ERRATA, each with its tome and scan page): guillemets the transcription drops or sets for
// the other mark, the « the print repeats at the head of each line of a quotation that the transcription keeps inside a
// line ("dit-il en riant, « d'avoir"), "Saleiman" for the print's "Suleiman", "venaient" for Joinville's "venoient",
// "délasser" for the "délaisser" of Julien's itinerary, "muletée" for "mulctée", "denamdait", "Cette homme". In the
// comparison of Washington and Bonaparte (Première partie, livre VI, tome 1, page 430) the transcription gives one
// paragraph in another edition's words and adds three more of that edition: the print's paragraph is kept (PRINTED) and
// the three left out (ADDED). The transcription's accents on capitals stay ("À l'instar" where the print sets "A
// l'instar"), as French typography sets them now.
//
// The transcription marks the print's misprints it corrects ({{corr}}, which renders the correction with the print's
// reading as its title), 270 in the text. A correction of a reading that was French in no period is taken (MISPRINTS:
// letters set wrong, a word dropped or doubled, a wrong ending, a stop or a guillemet set for another, lines of type
// transposed); one that changes a name as the print spells it, its punctuation, a capital, or Chateaubriand's own
// French ("quand et lui", "un corps piqué") is not, and the print's reading stays (PRINTED). The module throws on a
// correction it has not decided.
//
// What is taken: the Préface testamentaire, the Avant-propos and the books of the four parts, from "Sicut nubes… quasi
// naves… velut umbra." to "le crucifix à la main, dans l'éternité.". Left out: Biré's Introduction, notes, appendices
// and index; the title pages (the half-title MÉMOIRES with the epigraph under it, which also opens the Préface
// testamentaire and the Avant-propos, and each part's title and years: "ANNÉES DE JEUNESSE. — LE SOLDAT ET LE
// VOYAGEUR", "1768-1800"); the summary of its chapters the print sets under each book's heading, in the manner of a
// table of contents; the eighteen plates and their captions; the footnotes, Chateaubriand's own among them ("Ce livre a
// été écrit en 1839"); and the print's closing line, "FIN DES MÉMOIRES D’OUTRE-TOMBE", with the "Supplément à mes
// Mémoires" after it, which is the abbé Carron's life of Julie de Farcy (abridged by Chateaubriand, who says there is
// not a word of his in it), a letter of La Ferronnays's, and the preface to a genealogy the edition does not print.
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), since the rendering gives its no-break spaces as
// spaces. Italics go, and the wide spaces the transcription sets between the dots of a row are spaces. Small capitals
// the transcription types in lower case are set in capitals where the print's are capitals (Roman numerals, "an XII";
// the headings of documents Chateaubriand copies, CAPITALS), and stay in lower case where they stress words in a
// sentence; a correction that only sets in small capitals a signature the print sets in capitals keeps them small, as
// every other signature has them.
//
// Lines set apart, as the print sets them: Chateaubriand's datelines ("Paris, rue d'Enfer, 9 mai 1833."), the headings,
// datelines, salutations and signatures of the letters and dispatches he copies ("À MADAME RÉCAMIER.", "« Monsieur le
// comte,"), the verse he quotes, each line on a line of its own; and the row of dots the print sets for words or
// paragraphs left out of a quotation. Three pieces of verse the transcription sets with line breaks alone are read as
// verse (UNMARKED_VERSE); six paragraphs it breaks after dots run on (RUN_ON); one it runs together is parted where the
// print starts new ones (SPLIT_AT), and one it parts at a page's turn is joined (JOINED_AT), with the five paragraphs a
// plate or a page's turn parts before a lower-case word.
//
// Quotations: the print opens each paragraph of a letter or a document it quotes with «, which carries the quotation on
// (the guillemet de suite, 1,474 of them), as the corpus reads it. Where it closes a quotation inside another and the
// one round it with a single », or leaves one open at a letter's signature, a billet's date or the first lines of a
// song before the narrative goes on, the closing mark is added, as French sets them now (CLOSINGS, CLOSE_BEFORE); the
// words of Prince Louis-Ferdinand that it opens inside Madame de Staël's and never closes are read as part of hers
// (INNER); paragraphs that carry a quotation on with no mark of their own (the dialogue in the great pyramid, inside
// the Moniteur's report) are named (CONTINUES); and three « it sets before a dateline of Chateaubriand's own, which
// opens nothing, are taken out (SLIPS).
//
// Sections: the Préface testamentaire, the Avant-propos, then each book, cited as "Première partie, livre premier" to
// "Quatrième partie, livre X"; the six volumes of the print are the books ("Tome premier" to "Tome sixième"). The print
// parts the chapters of a book with a blank space and no heading, which the transcription keeps in places (a padding
// block or a blank line): where one falls between two paragraphs of prose, or before a dateline of Chateaubriand's own,
// with no quotation open across it, the passage after it opens after a hard break (`breakBefore`), which no merge
// crosses, unless the scene it would close or open is shorter than 400 characters (the blank space round lines quoted
// from a play).
//
// Grouping: groupSection from madame-bovary.mjs, scene by scene, the sentence rules given the abbreviations the text
// uses (M., MM., Mme, Mlle, Mgr, St, Ste), so that no passage ends on one: groupCut
// (scripts/lib/sources/long-sentences.mjs) groups as groupProse does after cutting each sentence longer than a card at
// its clauses, after a comma where no ; or : will do, and a fragment too short for a passage of its own joins a
// neighbour. Nothing is left out: the module throws if anything would be. Each passage is then read back against the
// text, character by character, which proves that nothing is lost, repeated or changed. The only characters a passage
// may add are the guillemets grouping sets where it cuts a quotation, with their narrow no-break space, recorded as its
// `opens` and `closes`.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { normalizeTitle } from "../../lib/sources/wikisource.mjs";
import { BREAK, carriedSections, groupSection } from "./madame-bovary.mjs";
import { MARK, applyErrata, checkErrata, paragraphOf, renderedChapters, withAbbreviations } from "./les-dieux-ont-soif.mjs";
import { joinSplit, kindOf, readMarked, styleMark, withoutHidden } from "./les-confessions.mjs";

const ID = "memoires-d-outre-tombe";
const TITLE = "Mémoires d'outre-tombe";

/** The root page, whose table lists the Introduction, the books, Biré's appendices and the index: [title, pinned revid]. */
const ROOT = ["Mémoires d’outre-tombe", 14437642];

/** The parts, as the print heads them, and their labels. */
const PARTS = ["PREMIÈRE PARTIE", "DEUXIÈME PARTIE", "TROISIÈME PARTIE", "QUATRIÈME PARTIE"];
const PART_LABELS = ["Première partie", "Deuxième partie", "Troisième partie", "Quatrième partie"];

/**
 * The pages taken, in order: [subpage, pinned revid, the tome of the print it is in]. The Préface testamentaire and the
 * Avant-propos, then the books of the four parts, one page per book.
 */
export const PAGES = [
  ["Préface testamentaire", 5646258, 1],
  ["Avant-propos", 5646259, 1],
  ["Première partie/Livre premier", 5646263, 1],
  ["Première partie/Livre II", 5647396, 1],
  ["Première partie/Livre III", 5647398, 1],
  ["Première partie/Livre IV", 5647399, 1],
  ["Première partie/Livre V", 5647403, 1],
  ["Première partie/Livre VI", 5647405, 1],
  ["Première partie/Livre VII", 5647410, 2],
  ["Première partie/Livre VIII", 5647412, 2],
  ["Première partie/Livre IX", 5647413, 2],
  ["Deuxième partie/Livre premier", 5647416, 2],
  ["Deuxième partie/Livre II", 6845348, 2],
  ["Deuxième partie/Livre III", 5647422, 2],
  ["Deuxième partie/Livre IV", 5647423, 2],
  ["Deuxième partie/Livre V", 5647426, 3],
  ["Troisième partie/Livre premier", 5647433, 3],
  ["Troisième partie/Livre II", 5647435, 3],
  ["Troisième partie/Livre III", 5647437, 3],
  ["Troisième partie/Livre IV", 5647439, 3],
  ["Troisième partie/Livre V", 5673819, 4],
  ["Troisième partie/Livre VI", 5647445, 4],
  ["Troisième partie/Livre VII", 5647446, 4],
  ["Troisième partie/Livre VIII", 5653650, 4],
  ["Troisième partie/Livre IX", 5686411, 4],
  ["Troisième partie/Livre X", 5686429, 4],
  ["Troisième partie/Livre XI", 5872619, 4],
  ["Troisième partie/Livre XII", 6162263, 5],
  ["Troisième partie/Livre XIII", 6121135, 5],
  ["Troisième partie/Livre XIV", 6165820, 5],
  ["Troisième partie/Livre XV", 6171885, 5],
  ["Quatrième partie/Livre premier", 6426449, 5],
  ["Quatrième partie/Livre II", 6182599, 5],
  ["Quatrième partie/Livre III", 6224107, 6],
  ["Quatrième partie/Livre IV", 6224103, 6],
  ["Quatrième partie/Livre V", 6230019, 6],
  ["Quatrième partie/Livre VI", 6238094, 6],
  ["Quatrième partie/Livre VII", 6238096, 6],
  ["Quatrième partie/Livre VIII", 6246353, 6],
  ["Quatrième partie/Livre IX", 6257016, 6],
  ["Quatrième partie/Livre X", 6274634, 6],
];

/** How many pages of Biré's appendix follow each tome in the root's table (Appendice/Tome N and its pages 1 … n). */
const APPENDICES = [12, 12, 6, 9, 13, 7];

/**
 * The pages the root's table lists, in order: Biré's Introduction, the pages taken, each tome's appendix after its
 * last book, and the index of names.
 */
export const LISTED = [
  "Introduction",
  ...PAGES.flatMap(([page, , tome], p) => {
    const last = PAGES[p + 1]?.[2] !== tome;
    return last ? [page, `Appendice/Tome ${tome}`, ...Array.from({ length: APPENDICES[tome - 1] }, (_, k) => `Appendice/Tome ${tome}/${k + 1}`)] : [page];
  }),
  "Index alphabétique des noms propres",
];

/** The tomes of the print, the books. */
export const TOMES = ["Tome premier", "Tome deuxième", "Tome troisième", "Tome quatrième", "Tome cinquième", "Tome sixième"];

/** The section label of a page: "Préface testamentaire", "Avant-propos", "Première partie, livre premier" … */
export function labelOf(page) {
  if (!page.includes("/")) return page;
  const [part, book] = page.split("/");
  return `${part}, ${book === "Livre premier" ? "livre premier" : book.replace(/^Livre /, "livre ")}`;
}

// ── Reading the pages ────────────────────────────────────────────────────────────────────────────────────────────

/**
 * The styles that lay out no block of their own, whatever their properties say: the span that indents a line of verse
 * inside its stanza, and the floating span a quotation of the Études historiques is set in (Quatrième partie, livre
 * premier), whose style keeps the name of a template.
 */
const INLINE_STYLES = ["padding-left:18px; text-align:left;", "float: left; margin-left:35%;text-indent:inherit; &#123;&#123;&#123;supplémentaire&#125;&#125;&#125;"];

/**
 * Every style of a page's transcluded text with the mark it takes (styleMark, from its properties), as markedBlocks
 * takes them, but for INLINE_STYLES, which lay out no block.
 */
export function stylesOf(html) {
  const marks = new Map();
  for (const [, style] of html.slice(html.indexOf('class="prp-pages-output"')).matchAll(/style="([^"]*)"/g)) {
    if (!marks.has(style)) marks.set(style, INLINE_STYLES.includes(style) ? "" : styleMark(style));
  }
  return marks;
}

/**
 * A plate: its picture, the frame of its caption between two rules (the artist, the engraver, the printer, the title,
 * the publisher) and the line break the transcription sets after it, where a plate falls inside a paragraph.
 */
const PLATE =
  /<figure\b[^>]*>[\s\S]*?<\/figure>\s*(?:<hr style="width:100%; margin:0 auto;" \/>[\s\S]*?<hr style="width:100%; margin:0 auto;" \/>)?(?:<br style="font-size:0;line-height:0;display:block;margin:0;padding:0;" \/>)?/g;
/** The footnotes: their calls and their list. */
const NOTE_CALL = /<sup id="cite&#95;ref-[^"]*" class="reference">[\s\S]*?<\/sup>/g;
const NOTE_LIST = /<ol class="references">[\s\S]*?<\/ol>/g;
/** The navigation box Troisième partie, livre VIII sets after its text. */
const NAVIGATION = /<div class="ws-noexport" style="width: 98%;[^"]*">\s*<table[\s\S]*?<\/table>\s*<\/div>/g;
/** A blank paragraph inside a poem's block, which parts nothing its stanzas do not. */
const POEM = /(<div[^>]*class="[^"]*\bpoem\b[^"]*"[^>]*>)([\s\S]*?)(<\/div>)/g;
/**
 * A correction that only sets in small capitals what the print sets in capitals (a signature, "CHATEAUBRIAND"): the
 * small capitals stay, as every other signature has them.
 */
const CAPS_CORRECTION = /<span class="coquille" title="([^"<]*)">(<span class="sc">([^<]*)<\/span>)<\/span>/g;
/** Text the transcription sets in small capitals, typed in lower case: a span of class "sc", or a block styled so. */
const SMALL_CAPS = /(<span class="sc">)([^<]*)(<\/span>)|(<div style="[^"]*font-variant:small-caps;[^"]*">)([^<]*)(<\/div>)/g;
/**
 * The small capitals typed in lower case that the print sets as capitals: Roman numerals ("an xii", "chapitres iv, v,
 * vi"), the headings of the documents Chateaubriand copies ("journal du duc d’enghien.", "au roi.") and a book of the
 * Bible cited after a verse ("eccles"). The others are words he stresses inside a sentence ("sera exécuté de suite",
 * "pour ce trône"), which stay in lower case, as the transcription types them.
 */
const NUMERALS = /^[ivxlc]+(?:, [ivxlc]+)*$/;
export const CAPITALS = [
  "le conseil de la ville de sion",
  "journal du duc d’enghien.",
  "commission militaire nommée.",
  "interrogatoire du capitaine-rapporteur.",
  "séance et jugement de la commission militaire.",
  "à m. le duc de richelieu",
  "eccles",
  "au roi.",
  "note.",
  "venise",
  "traduction.",
];

/**
 * A page's HTML before it is read: the text the transcription hides to align a line gone (withoutHidden), and the
 * plates, the footnotes (their calls and their list, the marked corrections inside them with them) and the navigation
 * box, none of which is the work's; the blank paragraphs inside a poem's block go too, a correction that only sets a
 * signature in small capitals keeps them (CAPS_CORRECTION), and small capitals typed in lower case are set in capitals
 * where the print sets them so (NUMERALS, CAPITALS). `stats` counts what it does.
 */
export function prepare(html, stats) {
  return withoutHidden(html)
    .replace(PLATE, () => ((stats.plates += 1), ""))
    .replace(NOTE_CALL, "")
    .replace(NOTE_LIST, "")
    .replace(NAVIGATION, () => ((stats.navigation += 1), ""))
    .replace(CAPS_CORRECTION, (match, print, small, text) => {
      if (print !== text.toUpperCase()) return match;
      stats.capitalsKept += 1;
      return small;
    })
    .replace(POEM, (_, open, inner, close) => `${open}${inner.replace(/<p><br \/>\s*<\/p>/g, "")}${close}`)
    .replace(SMALL_CAPS, (match, spanOpen, spanText, spanClose, divOpen, divText, divClose) => {
      const text = spanText ?? divText;
      if (/\p{Lu}/u.test(text) || !(NUMERALS.test(text) || CAPITALS.includes(text))) return match;
      if (!NUMERALS.test(text)) stats.capitals.push(text);
      else stats.numerals += 1;
      return `${spanOpen ?? divOpen}${text.toUpperCase()}${spanClose ?? divClose}`;
    });
}

// ── The books ────────────────────────────────────────────────────────────────────────────────────────────────────

/** The class of the summary the print sets under each book's heading, marked so that it is left out. */
const SUMMARY = MARK.DIRECTION;

/**
 * What the print sets over the first book of each part, before its summary (the title pages): the half-title MÉMOIRES
 * with the epigraph under it over the first part (the epigraph opens the Préface testamentaire and the Avant-propos
 * too), then each part's title and years.
 */
const TITLE_MATTER = [
  ["MÉMOIRES", "Sicut nubes… quasi naves… velut umbra", "Job.", "ANNÉES DE JEUNESSE. — LE SOLDAT ET LE VOYAGEUR", "1768-1800"],
  ["CARRIÈRE LITTÉRAIRE", "1800-1814"],
  ["CARRIÈRE POLITIQUE", "1814-1830"],
  ["LES DERNIÈRES ANNÉES", "1830–1841"],
];

/** The line the print closes the Mémoires with; the Supplément after it is left out. */
const END = "FIN DES MÉMOIRES D’OUTRE-TOMBE";
/** The headings of the Supplément the last page sets after the end. */
const SUPPLEMENT_HEADINGS = ["JULIE DE CHATEAUBRIAND.", "LETTRE DE M. DE LA FERRONNAYS.", "GÉNÉALOGIE DE MA FAMILLE."];

/**
 * The verse the transcription sets with line breaks alone, by its opening words: a song and two lines of a romance
 * (Quatrième partie, livre V), the lines of Sannazar and Chiabrera over Venice (livre VI).
 */
export const UNMARKED_VERSE = ["Je la suivis, mais je pleurai", "Vivandière du régiment,", "Salve, Italum Regina"];

/**
 * The paragraphs the transcription breaks after a row of dots or an ellipsis (the print's mark of words left out of
 * what Chateaubriand quotes), by their opening words: one paragraph each, the break a space.
 */
export const RUN_ON = [
  "« Tu sauras combien le pain d’autrui",
  "Un soir Limoëlan, sans nous communiquer son projet",
  "« Celui qui, depuis douze années",
  "« Le carrosse du roi était précédé",
  "« Sire, et c’est ici l’occasion",
  "M. Fouché ne m’a jamais pardonné",
];

/**
 * The paragraphs the transcription runs together where the print starts a new one after a row of dots (the end of what
 * Chateaubriand quotes of a page of Baudus's, Troisième partie, livre II): [section, the opening words of each paragraph
 * after the first]. The line break the transcription sets before one is a paragraph's end too.
 */
export const SPLIT_AT = [
  ["Troisième partie, livre II", "« Le spectacle offert à mes yeux"],
  ["Troisième partie, livre II", "« Ah ! sans doute, parmi ces chrétiens"],
];

/** A centred line in capitals: a heading (particles and initials aside, no lower-case letter). */
const HEADING = /^(?!.*\p{Ll}(?<!\b(?:de|du|des|la|le|les|à|au|aux|et|par|en|sur|d|l)\p{Ll}*)).*\p{Lu}{2}/u;

/** A run of spaces holding one of the typographer's wider spaces (en, em, three- to six-per-em, figure). */
const WIDE_SPACES = / *[\u2002-\u2007][ \u2002-\u2007]*/g;

/** A row of dots the print sets on a line of its own for words or paragraphs left out of what it quotes. */
const DOTS = /^[.\s]+$/;

/** A paragraph the reader holds before deciding whether the blank before it parts two scenes (see scenesOf). */
const BLANK = Symbol("blank");

/**
 * A page's blocks of text: after its title matter and its summary for a book, without the blank lines the
 * transcription ends it with, and, on the last page, without the Supplément after the print's closing line.
 */
function bodyOf({ headings, blocks }, p, { closings }) {
  const [page] = PAGES[p];
  const titles = headings.map(({ title }) => title);
  if (!page.includes("/")) {
    if (titles.join("|") !== page.toUpperCase()) throw new Error(`${ID}: ${page} is headed ${titles.join(", ")}`);
    return trimmed(blocks);
  }
  const [part, book] = page.split("/");
  const partIndex = PART_LABELS.indexOf(part);
  const first = book === "Livre premier";
  const expected = [...(first ? [PARTS[partIndex]] : []), book.toUpperCase(), ...(p === PAGES.length - 1 ? SUPPLEMENT_HEADINGS : [])];
  if (titles.join("|") !== expected.join("|")) throw new Error(`${ID}: ${page} is headed ${titles.join(", ")}`);
  const at = blocks.findIndex(({ mark }) => mark === SUMMARY);
  if (at < 0) throw new Error(`${ID}: ${page} has no summary`);
  const before = blocks.slice(0, at).filter((block) => !isBlank(block)).map(({ text }) => text);
  const matter = first ? TITLE_MATTER[partIndex] : [];
  if (before.join("|") !== matter.join("|")) throw new Error(`${ID}: ${page} has before its summary ${JSON.stringify(before)}`);
  let body = blocks.slice(at + 1);
  if (body.some(({ mark }) => mark === SUMMARY)) throw new Error(`${ID}: a second summary in ${page}`);
  if (p === PAGES.length - 1) {
    const end = body.findIndex(({ mark, text }) => mark === MARK.CENTRE && text === END);
    if (end < 0) throw new Error(`${ID}: ${page} has no closing line`);
    closings.push(body[end].text);
    body = body.slice(0, end);
  }
  return trimmed(body);
}

/** Whether a block is the print's blank space: a blank line, or a template's padding. */
const isBlank = ({ mark }) => mark === MARK.SPACE || mark === MARK.PAD;

/** Blocks without the blank space they end with. */
function trimmed(blocks) {
  const out = [...blocks];
  while (out.length && isBlank(out.at(-1))) out.pop();
  return out;
}

/**
 * A page's paragraphs, each { text, kind, before }, with BLANK before a paragraph that follows the print's blank space
 * where it may part two scenes: between two paragraphs of prose, and before a dateline Chateaubriand sets apart at the
 * head of a new stretch of his journal or his narrative ("Prague, 27 mai 1833.", "Deux heures."), not a letter's ("«
 * Paris, ce 30 juillet 1821.") nor the source a quotation is set under ("(Corneille.)"), after prose or verse (not
 * after a line set apart: a heading, the first line of a dateline set on two, a signature).
 */
function paragraphsOf(blocks, page, { runOn, verse }) {
  const paragraphs = [];
  let blank = false;
  for (const block of blocks) {
    if (isBlank(block)) {
      blank = true;
      continue;
    }
    // The wide spaces the transcription sets between the dots of a row ("braves. \u2003 . \u2003 .") are spaces.
    let text = block.text.replace(WIDE_SPACES, " ");
    if (block.mark === null && text.includes("\n") && !UNMARKED_VERSE.some((words) => text.startsWith(words))) {
      const words = RUN_ON.find((opening) => text.startsWith(opening));
      if (!words) throw new Error(`${ID}: lines with no layout of their own in ${page}: "${text.slice(0, 60)}"`);
      runOn.add(words);
      text = text.replace(/\n/g, " ");
    }
    const kind = DOTS.test(text) ? "lines" : kindOf({ ...block, text }, { verse: UNMARKED_VERSE, met: verse });
    const previous = paragraphs.findLast((paragraph) => paragraph !== BLANK);
    const dateline = block.mark === MARK.RIGHT && !/^[«(]/.test(text);
    if (blank && previous && ((kind === "prose" && previous.kind === "prose") || (dateline && previous.kind !== "lines"))) paragraphs.push(BLANK);
    const paragraph = paragraphOf(text, kind, previous ?? null);
    // A heading the print centres over a document or a letter ("ITINÉRAIRE DE JULIEN.", "NOTE."), or a row of dots
    // over what a quotation leaves out, goes with what follows it (unitsOf).
    if (kind === "lines" && ((block.mark === MARK.CENTRE && HEADING.test(text)) || DOTS.test(text))) paragraph.leads = true;
    paragraphs.push(paragraph);
    blank = false;
  }
  return paragraphs;
}

/**
 * The paragraphs with each BLANK made a scene break where no quotation is open across it, or dropped: the print also
 * leaves a blank before the postscript of a letter it quotes, or between two of its paragraphs. A paragraph that opens
 * with « while a quotation is open carries it on, as the print sets the paragraphs of a letter. Counted in `stats`.
 */
function scenesOf(paragraphs, stats) {
  const out = [];
  let depth = 0;
  for (const [i, paragraph] of paragraphs.entries()) {
    if (paragraph === BLANK) {
      const next = paragraphs[i + 1];
      if (depth === 0 && !/^[«»—]/.test(next.text) && out.length && out.at(-1) !== BREAK) {
        out.push(BREAK);
        stats.breaks += 1;
      } else stats.kept += 1;
      continue;
    }
    for (const line of paragraph.text.split("\n")) {
      for (const [k, ch] of [...line].entries()) {
        if (ch === "«" && !(k === 0 && depth > 0)) depth += 1;
        else if (ch === "»" && !(k === 0 && depth > 0)) depth = Math.max(0, depth - 1);
      }
    }
    out.push(paragraph);
  }
  return out;
}

/** The blocks with each block parted before the words SPLIT_AT names in `section`, each added to `met`. */
function splitAt(blocks, section, met) {
  const out = [];
  for (const block of blocks) {
    let rest = block;
    for (const entry of SPLIT_AT) {
      const [where, words] = entry;
      const at = rest.text.indexOf(words);
      if (where !== section || at <= 0) continue;
      if (rest.text.indexOf(words, at + 1) >= 0 || met.has(entry)) throw new Error(`${ID}: "${words}" is met twice in ${section}`);
      out.push({ ...rest, text: rest.text.slice(0, at).trimEnd() });
      rest = { ...rest, text: rest.text.slice(at) };
      met.add(entry);
    }
    out.push(rest);
  }
  return out;
}

/** The blocks with each slip SLIPS names in `section` mended, each added to `met`; throws unless it is found once. */
function mendSlips(blocks, section, met) {
  for (const slip of SLIPS) {
    const [where, line, mended, after] = slip;
    if (where !== section) continue;
    const at = blocks.flatMap((block, b) => {
      if (block.text !== line) return [];
      let n = b + 1;
      while (blocks[n] && isBlank(blocks[n])) n += 1;
      return blocks[n]?.text.startsWith(after) ? [b] : [];
    });
    if (at.length !== 1) throw new Error(`${ID}: the slip "${line}" is in ${section} ${at.length} times, not once`);
    blocks[at[0]] = { ...blocks[at[0]], text: mended };
    met.add(slip);
  }
  return blocks;
}

/**
 * The blocks with a closing guillemet added at the end of the block before each block CLOSE_BEFORE names in `section`
 * by its opening words, each added to `met`; throws unless the block is found once.
 */
function closeBefore(blocks, section, met) {
  for (const entry of CLOSE_BEFORE) {
    const [where, words] = entry;
    if (where !== section) continue;
    const at = blocks.flatMap((block, b) => (block.text.startsWith(words) ? [b] : []));
    if (at.length !== 1) throw new Error(`${ID}: "${words}" opens ${at.length} blocks of ${section}, not one`);
    let b = at[0] - 1;
    while (b >= 0 && isBlank(blocks[b])) b -= 1;
    if (b < 0) throw new Error(`${ID}: nothing to close before "${words}"`);
    blocks[b] = { ...blocks[b], text: `${blocks[b].text} »` };
    met.add(entry);
  }
  return blocks;
}

/**
 * The blocks with each block JOINED_AT names in `section` by its opening words joined to the block before it with a
 * space, each added to `met`: a paragraph the transcription parts at a page's turn before a capital, which joinSplit
 * does not see.
 */
function joinedAt(blocks, section, met) {
  const out = [];
  for (const block of blocks) {
    const entry = JOINED_AT.find(([where, words]) => where === section && block.text.startsWith(words));
    if (entry) {
      if (met.has(entry) || out.at(-1)?.mark !== null || block.mark !== null) throw new Error(`${ID}: cannot join "${entry[1]}" in ${section}`);
      out[out.length - 1] = { ...out.at(-1), text: `${out.at(-1).text} ${block.text}` };
      met.add(entry);
    } else out.push(block);
  }
  return out;
}

/**
 * The paragraphs without the scene breaks that would leave a scene shorter than SHORT_SCENE characters: the print also
 * leaves its blank space round the lines it quotes from a play or a letter, which part no stretch of the narrative.
 * Counted in `stats.short`.
 */
function withoutShortScenes(paragraphs, stats) {
  const scenes = [[]];
  for (const paragraph of paragraphs) {
    if (paragraph === BREAK) scenes.push([]);
    else scenes.at(-1).push(paragraph);
  }
  const length = (scene) => scene.reduce((n, { text }) => n + text.length, 0);
  const out = [scenes[0]];
  for (const scene of scenes.slice(1)) {
    if (length(scene) < SHORT_SCENE || length(out.at(-1)) < SHORT_SCENE) {
      out.at(-1).push(...scene);
      stats.short += 1;
    } else out.push(scene);
  }
  return out.flatMap((scene, k) => (k ? [BREAK, ...scene] : scene));
}

/** The shortest scene a blank space of the print's is taken to open or close (see withoutShortScenes). */
const SHORT_SCENE = 400;
/**
 * How many paragraphs joinSplit rejoins where a plate or a page's turn parts them, how many blanks part two scenes, how
 * many of those withoutShortScenes leaves out again, and how many blanks fall inside a quotation (a letter's
 * postscript, a document Chateaubriand quotes).
 */
const JOINED = 5;
const BREAKS = 227;
const SHORT_SCENES = 7;
const KEPT_BLANKS = 20;

/** How many plates prepare takes out, Roman numerals it sets in capitals, and signatures whose capitals it keeps small. */
const PLATES = 18;
const NUMERALS_SET = 15;
const CAPITALS_KEPT = 1;

/**
 * The pages' headings and blocks as read (readMarked: each page prepared, its marked corrections decided, the whole
 * checked against its pinned digest), after checking what prepare did.
 */
export function readPages(pages) {
  const stats = { plates: 0, navigation: 0, numerals: 0, capitals: [], capitalsKept: 0 };
  const read = readMarked(pages, {
    id: ID,
    names: PAGES.map(([page]) => page),
    styles: stylesOf,
    classes: new Map([["alineanegatif", SUMMARY]]),
    prepare: (html) => prepare(html, stats),
    misprints: MISPRINTS,
    printed: PRINTED,
    sha256: PARAGRAPHS_SHA256,
  });
  if (stats.plates !== PLATES || stats.navigation !== 1 || stats.numerals !== NUMERALS_SET || stats.capitalsKept !== CAPITALS_KEPT) {
    throw new Error(`${ID}: ${stats.plates} plates, ${stats.navigation} navigation boxes, ${stats.numerals} numerals and ${stats.capitalsKept} signatures read`);
  }
  if (stats.capitals.join("|") !== CAPITALS.join("|")) throw new Error(`${ID}: small capitals set in capitals: ${stats.capitals.join(", ")}`);
  return read;
}

/** The sections [{ label, book, paragraphs }] from the pages as read (readPages), before their quotations are carried. */
export function rawSections(read) {
  const closings = [];
  const runOn = new Set();
  const verse = new Set();
  const joins = { count: 0 };
  const scenes = { breaks: 0, kept: 0, short: 0 };
  const applied = new Set();
  const closed = new Set();
  const joined = new Set();
  const mended = new Set();
  const split = new Set();
  const added = [];
  const sections = read.map((page, p) => {
    const [name, , tome] = PAGES[p];
    const label = labelOf(name);
    const body = bodyOf(page, p, { closings }).filter((block) => {
      const entry = ADDED.find(([where, words]) => where === label && block.text.startsWith(words));
      if (entry) added.push(entry);
      return !entry;
    });
    for (const list of [ERRATA, INNER, CLOSINGS]) applyErrata(body, list, { id: ID, section: label, met: applied });
    mendSlips(body, label, mended);
    closeBefore(body, label, closed);
    const parted = splitAt(joinedAt(body, label, joined), label, split);
    const paragraphs = withoutShortScenes(scenesOf(paragraphsOf(joinSplit(parted, joins), name, { runOn, verse }), scenes), scenes);
    return { label, book: TOMES[tome - 1], paragraphs };
  });
  if (closings.length !== 1) throw new Error(`${ID}: the closing line is met ${closings.length} times`);
  for (const list of [ERRATA, INNER, CLOSINGS]) checkErrata(list, applied, ID);
  if (mended.size !== SLIPS.length) throw new Error(`${ID}: slips not mended: ${SLIPS.filter((slip) => !mended.has(slip)).map(([, line]) => line).join(", ")}`);
  const unclosed = CLOSE_BEFORE.filter((entry) => !closed.has(entry));
  if (unclosed.length) throw new Error(`${ID}: no quotation closed before ${unclosed.map(([, words]) => `"${words}"`).join(", ")}`);
  if (added.length !== ADDED.length || new Set(added).size !== ADDED.length) throw new Error(`${ID}: ${added.length} paragraphs of another edition left out, not ${ADDED.length}`);
  if (split.size !== SPLIT_AT.length) throw new Error(`${ID}: paragraphs not parted at ${SPLIT_AT.filter((entry) => !split.has(entry)).map(([, words]) => `"${words}"`).join(", ")}`);
  const unjoined = JOINED_AT.filter((entry) => !joined.has(entry));
  if (unjoined.length) throw new Error(`${ID}: no paragraph joined at ${unjoined.map(([, words]) => `"${words}"`).join(", ")}`);
  if (runOn.size !== RUN_ON.length) throw new Error(`${ID}: paragraphs broken after dots not found: ${RUN_ON.filter((words) => !runOn.has(words)).join(", ")}`);
  if (verse.size !== UNMARKED_VERSE.length) throw new Error(`${ID}: verse not found: ${UNMARKED_VERSE.filter((words) => !verse.has(words)).join(", ")}`);
  if (joins.count !== JOINED) throw new Error(`${ID}: ${joins.count} paragraphs rejoined across a page, not ${JOINED}`);
  if (scenes.breaks !== BREAKS || scenes.kept !== KEPT_BLANKS || scenes.short !== SHORT_SCENES) {
    throw new Error(`${ID}: ${scenes.breaks} scene breaks (${scenes.short} of them round a short scene), ${scenes.kept} blanks inside a quotation`);
  }
  return sections;
}

// ── The text put right ───────────────────────────────────────────────────────────────────────────────────────────

/**
 * The transcription's departures from the print, each [section, its text, the print's, tome/scan page], read on the
 * page images and put right. The text is as the rendering gives it (plain spaces, typographic apostrophes).
 */
export const ERRATA = [
  // Guillemets the transcription drops, or sets for the print's other mark.
  ["Première partie, livre VI", "J’ai les ordres du roi d’inviter", "« J’ai les ordres du roi d’inviter", "1/466"],
  ["Troisième partie, livre II", "Le conseil de régence a pourvu", "« Le conseil de régence a pourvu", "3/393"],
  ["Troisième partie, livre II", "tant de pays ! « Des trois commissaires", "tant de pays ! » Des trois commissaires", "3/283"],
  ["Troisième partie, livre premier", "» il ajouta : Lorsque je paraîtrai", "» Il ajouta : « Lorsque je paraîtrai", "3/232"],
  ["Troisième partie, livre premier", "dit Alexandre à Rabelais, toutes ces contrées", "dit Alexandre à Rabelais, « toutes ces contrées", "3/153"],
  ["Deuxième partie, livre III", "comme à un saint, s’asseyoit sous un chesne", "comme à un saint, « s’asseyoit sous un chesne", "2/472"],
  ["Troisième partie, livre VI", "\" Je meurs dans l’union", "« Je meurs dans l’union", "4/122"],
  ["Troisième partie, livre XIII", "Les membres du Sacré Collège s’enfermeront", "« Les membres du Sacré Collège s’enfermeront", "5/167"],
  ["Troisième partie, livre XIII", "Mon premier courrier étant arrivé", "« Mon premier courrier étant arrivé", "5/169"],
  ["Troisième partie, livre II", "Ah ! sans doute, parmi ces chrétiens", "« Ah ! sans doute, parmi ces chrétiens", "3/296"],
  ["Troisième partie, livre II", "madame de Staël, a régénéré l’empire", "madame de Staël, « a régénéré l’empire", "3/308"],
  // The « the print repeats at the head of each line of a quotation, which the transcription keeps inside a line.
  ["Troisième partie, livre IV", "dit-il en riant, « d’avoir déjà fait", "dit-il en riant, d’avoir déjà fait", "3/481"],
  ["Troisième partie, livre VIII", "mais je « n’avais pas mission", "mais je n’avais pas mission", "4/229"],
  ["Quatrième partie, livre III", "en Chine ? — « Je suis revenu", "en Chine ? — Je suis revenu", "6/69"],
  ["Troisième partie, livre II", "son immense « perte. »", "son immense perte. »", "3/301"],
  // Words.
  ["Première partie, livre VI", "Cette homme qui frappe peu", "Cet homme qui frappe peu", "1/430"],
  ["Troisième partie, livre premier", "les imans, Saleiman, Ibrahim", "les imans, Suleiman, Ibrahim", "3/151"],
  ["Troisième partie, livre premier", "Saleiman : « C’était un puissant", "Suleiman : « C’était un puissant", "3/151"],
  ["Troisième partie, livre premier", "Saleiman (s’inclinant)", "Suleiman (s’inclinant)", "3/151"],
  ["Troisième partie, livre premier", "Saleiman : « Il étendit", "Suleiman : « Il étendit", "3/151"],
  ["Deuxième partie, livre III", "venaient luy parler", "venoient luy parler", "2/472"],
  ["Deuxième partie, livre IV", "pour nous délasser, nous nous sommes baignés", "pour nous délaisser, nous nous sommes baignés", "2/551"],
  ["Troisième partie, livre VIII", "des vers que me denamdait la duchesse", "des vers que me demandait la duchesse", "4/233"],
  ["Troisième partie, livre XV", "parce qu’elle est muletée d’un trône", "parce qu’elle est mulctée d’un trône", "5/420"],
];

/**
 * Paragraphs the transcription adds from another edition, which the print does not have, by their opening words:
 * [section, words, tome/scan page]. Left out.
 */
export const ADDED = [
  ["Première partie, livre VI", "Washington et Bonaparte sortirent du sein d’une république", "1/430"],
  ["Première partie, livre VI", "Le nom de Washington se répandra", "1/430"],
  ["Première partie, livre VI", "Le nom de Bonaparte sera redit", "1/430"],
];

/**
 * Slips of the print put right, each [section, the print's line, as mended, the opening words of the paragraph after
 * it, tome/scan page]: a « the print sets before a dateline of Chateaubriand's own, which opens no quotation (the
 * narrative after it is his).
 */
export const SLIPS = [
  ["Troisième partie, livre XIII", "« 10 mai 1829.", "10 mai 1829.", "Je visite souvent Monte-Cavallo", "5/215"],
  ["Quatrième partie, livre premier", "« Paris, rue d’Enfer, mai 1832.", "Paris, rue d’Enfer, mai 1832.", "Le choléra, sorti du Delta", "5/498"],
  ["Quatrième partie, livre premier", "« Paris, rue d’Enfer, mai 1832.", "Paris, rue d’Enfer, mai 1832.", "Madame de Berry a son petit conseil", "5/503"],
];

/**
 * Quotations inside another that the print opens and never closes, read as part of the one round them, their « left
 * out, as French sets a reply inside a quotation now (with its dash alone): [section, the print's text, as read,
 * tome/scan page]. Prince Louis-Ferdinand's words in the page of Madame de Staël's Dix années d'exil that
 * Chateaubriand quotes.
 */
export const INNER = [
  ["Deuxième partie, livre III", "venir lui parler. — « Savez-vous, me dit-il", "venir lui parler. — Savez-vous, me dit-il", "2/487"],
];

/**
 * Where the print closes a quotation inside another and the quotation round it with one guillemet, inside a paragraph:
 * the second is added, as French sets them now. Each [section, the print's text, with the mark added, tome/scan page].
 */
export const CLOSINGS = [
  ["Troisième partie, livre premier", "son historien. « If the general system", "son historien. » « If the general system", "3/178"],
  ["Troisième partie, livre premier", "faire la paix. » Ce récit du duc de Cadore", "faire la paix. » » Ce récit du duc de Cadore", "3/261"],
  ["Troisième partie, livre XIII", "votre fille est muette. » Et voilà", "votre fille est muette. » » Et voilà", "5/162"],
  ["Quatrième partie, livre II", "qu’on en voudra. » L’Achille de Harlay", "qu’on en voudra. » » L’Achille de Harlay", "5/540"],
];

/**
 * Where the print leaves a quotation open at the end of a paragraph or a line (a letter's signature, a billet's date,
 * the first lines of a song) or closes it with the one guillemet that closes a quotation inside it, before the narrative
 * goes on: a » is added at the end of the block before the block named by its opening words, [section, words, tome/scan
 * page].
 */
export const CLOSE_BEFORE = [
  ["Deuxième partie, livre IV", "C’était là le vrai nouvel Homère", "2/573"],
  ["Troisième partie, livre premier", "De telles parades ne changent rien", "3/152"],
  ["Troisième partie, livre premier", "Dans le rapport officiel du major général", "3/167"],
  ["Troisième partie, livre III", "Un jeune homme, dans les rues de Paris", "3/402"],
  ["Troisième partie, livre X", "J’ai souligné ces dernières phrases", "4/351"],
  ["Troisième partie, livre XII", "De Brosses croit que si le prince de Galles", "5/57"],
  ["Troisième partie, livre XIII", "J’y répliquai sur-le-champ", "5/257"],
  ["Quatrième partie, livre premier", "On y remarquait cette strophe", "5/463"],
  ["Quatrième partie, livre II", "Paris, rue d’Enfer, janvier 1833.", "5/609"],
  ["Quatrième partie, livre premier", "Je n’avais garde de perdre l’avantage", "5/512"],
  ["Quatrième partie, livre IV", "Noble calcul que celui-là", "6/101"],
  ["Quatrième partie, livre IV", "Le roi me secoua l’épaule", "6/103"],
];

/**
 * The paragraphs that carry a quotation on with no mark of their own, by their opening words: the speeches of the
 * dialogue in the great pyramid that the Moniteur's report gives (Troisième partie, livre premier), what the print sets
 * after a row of dots inside a quotation, and the address under the date of a letter.
 */
export const CONTINUES = [
  "Bonaparte : « Dieu est grand",
  "Suleiman : « C’était un puissant",
  "Bonaparte : « Le grand Cyrus",
  "Suleiman (s’inclinant)",
  "Bonaparte : « Gloire à Allah",
  "Ibrahim : « Que les anges",
  "Bonaparte : « Il a été livré",
  "Suleiman : « Il étendit",
  "Bonaparte : « Les trésors",
  "Toutes les déterminations dans les ordres",
  "Le désordre avait été si grand",
  "La multitude immense entassée",
  "Réponse, s. v. p., à M. Gibert-Arnaud,",
];

/** The paragraphs the transcription parts at a page's turn before a capital, by their opening words: [section, words]. */
export const JOINED_AT = [["Troisième partie, livre premier", "République leur fait grâce »"]];

/**
 * The print's misprints the transcription corrects ({{corr}}, the correction rendered with the print's reading as its
 * title), taken: each [print, correction, times], with its tomes and scan pages. A word set wrong, left out, doubled
 * or run together, a verb's or an agreement's wrong ending, a stop or a guillemet set for another.
 */
export const MISPRINTS = [
  ["qu’il", "qu’ils", 2], // 1/62, 3/177
  ["Christrophe", "Christophe", 1], // 1/77
  ["toute", "toutes", 1], // 1/85
  ["Cristophe", "Christophe", 1], // 1/109
  ["", "m’a ", 1], // 1/269
  ["de", "du", 4], // 1/270, 1/356, 3/194, 6/22
  ["dise : » Vous", "dise\u00A0: «\u00A0Vous", 1], // 1/312
  ["routière", "roturière", 1], // 1/314
  ["vu, le sabre comme de ne l’avoir pas au côté", "comme de ne l’avoir pas vu, le sabre au côté", 1], // 1/369
  ["me", "mes", 1], // 1/383
  ["désolés", "désolées", 1], // 1/414
  ["se", "ce", 1], // 1/450
  ["uvec", "avec", 1], // 1/468
  ["futilité,", "futilité.", 1], // 1/472
  ["; Cette", ". Cette", 1], // 1/475
  ["revint", "revînt", 1], // 1/484
  ["Towsend", "Townsend", 1], // 1/493
  ["voix", "voie", 1], // 2/61
  ["et et", "et", 3], // 2/91, 3/405, 6/141
  ["rejoins", "rejoint", 1], // 2/103
  ["ever", "lever", 1], // 2/110
  ["haut", "hauts", 1], // 2/118
  ["s’aperçut", "s’aperçût", 1], // 2/138
  ["reproche", "reproches", 1], // 2/169
  ["un", "une", 1], // 2/169
  ["Liverpol", "Liverpool", 1], // 2/245
  ["ouvrrge", "ouvrage", 1], // 2/287
  ["saas", "sans", 1], // 2/325
  ["plaque", "place", 1], // 2/339
  ["snr", "sur", 1], // 2/342
  ["«", "»", 1], // 2/381
  ["convertions", "conversations", 1], // 2/422
  ["li", "il", 1], // 2/485
  ["adicale", "radicale", 1], // 2/486
  ["Cydomocée", "Cymodocée", 1], // 2/499
  ["il", "ils", 3], // 2/544, 3/20, 6/85
  ["Augerville", "Angerville", 1], // 2/560
  ["la la", "la", 1], // 3/21
  ["fois", "foi", 1], // 3/25
  ["commoncé", "commencé", 1], // 3/28
  ["juqu’au", "jusqu’au", 1], // 3/29
  ["eut-il", "eût-il", 1], // 3/35
  ["qu’ils", "qu’il", 1], // 3/81
  ["fondemants", "fondements", 1], // 3/97
  ["Mottedo", "Moltedo", 1], // 3/111
  ["se", "sa", 1], // 3/115
  ["à à", "à", 1], // 3/166
  ["guète", "guère", 1], // 3/234
  ["Allemangne", "Allemagne", 1], // 3/275
  ["révolulutionnaire", "révolutionnaire", 1], // 3/275
  ["moument", "mouvement", 1], // 3/282
  ["leur", "leurs", 3], // 3/285, 4/38, 5/339
  ["de", "que", 1], // 3/294
  ["ébouissante", "éblouissante", 1], // 3/294
  ["aréostat", "aérostat", 1], // 3/307
  ["éaient", "étaient", 1], // 3/307
  ["lorqu’elle", "lorsqu’elle", 1], // 3/349
  ["vie", "ville", 1], // 3/382
  ["cette", "cet", 2], // 3/394, 4/83
  ["recrouvrerions", "recouvrerions", 1], // 3/411
  ["qu’elles", "qu’elle", 2], // 3/412, 5/606
  ["sustituer", "substituer", 1], // 3/418
  ["opinons", "opinions", 1], // 3/419
  ["Coulaincourt", "Caulaincourt", 1], // 3/431
  ["s’es", "s’est", 2], // 3/432, 4/93
  ["dirant", "disant", 1], // 3/438
  ["promînes", "promîmes", 1], // 3/438
  ["appéitt", "appétit", 1], // 3/439
  ["mesure", "mesures", 1], // 3/440
  ["gouvernenement", "gouvernement", 1], // 3/440
  ["adressee", "adresses", 1], // 3/463
  ["consololent", "consolent", 1], // 3/473
  ["ou", "où", 3], // 3/480, 6/55, 6/294
  ["avait avait", "avait", 1], // 3/484
  ["événenements", "événements", 1], // 3/487
  ["soixant-quinze", "soixante-quinze", 1], // 3/501
  ["millons", "millions", 1], // 3/516
  ["Personnne", "Personne", 1], // 3/524
  ["spectre", "sceptre", 1], // 3/529
  ["histoires", "histoire", 1], // 3/533
  ["changement", "changements", 1], // 4/23
  ["fenêtras", "fenêtres", 1], // 4/28
  ["elle", "elles", 1], // 4/28
  ["l’approbre", "l’opprobre", 1], // 4/65
  ["incomptabilité", "incompatibilité", 1], // 4/70
  ["vulgarités", "vulgarité", 1], // 4/75
  ["constraste", "contraste", 1], // 4/86
  ["Montboisier", "Montboissier", 1], // 4/144
  ["entrenir", "entretenir", 1], // 4/172
  ["négociaciations", "négociations", 1], // 4/187
  ["voulu voulu", "voulu", 1], // 4/209
  ["correspondandance", "correspondance", 1], // 4/213
  ["de de", "de", 2], // 4/216, 5/547
  ["Postdam", "Potsdam", 1], // 4/229
  ["embassadeurs", "ambassadeurs", 1], // 4/230
  ["c’est", "n’est", 1], // 4/258
  ["a", "ai", 1], // 4/270
  ["faîtes", "faites", 1], // 4/280
  ["le", "la", 1], // 4/334
  ["point", "points", 1], // 4/350
  ["s’étai", "s’était", 1], // 4/372
  ["simpliciié", "simplicité", 1], // 4/401
  ["chosés", "choses", 1], // 4/434
  ["-", "-vous", 1], // 4/473
  ["aussi aussi", "aussi", 1], // 4/484
  ["Citiva-Vecchia", "Civita-Vecchia", 1], // 5/23
  ["Giuccioli", "Guiccioli", 1], // 5/24
  ["Entomeures", "Entommeures", 1], // 5/49
  ["gités", "gîtés", 1], // 5/67
  ["indépendadce", "indépendance", 1], // 5/85
  ["heures, et demie", "heures et demie", 1], // 5/115
  ["Guistiniani", "Giustiniani", 1], // 5/152
  ["personne", "de personne", 1], // 5/152
  ["que que", "que", 1], // 5/181
  ["obtacles", "obstacles", 1], // 5/182
  ["Constitionnel", "Constitutionnel", 1], // 5/188
  ["dans dans", "dans", 1], // 5/191
  ["terminine", "termine", 1], // 5/213
  ["Malhesherbes", "Malesherbes", 1], // 5/238
  ["fut", "fût", 2], // 5/243, 6/481
  ["henreuse", "heureuse", 1], // 5/249
  ["par", "pas", 1], // 5/258
  ["ne ne", "ne", 2], // 5/266, 5/576
  ["condammée", "condamnée", 1], // 5/284
  ["ordonnance", "ordonnances", 1], // 5/288
  ["communicationa", "communication", 1], // 5/300
  ["Vive", "«\u00A0Vive", 1], // 5/336
  ["tous", "tout", 1], // 5/339
  ["autre", "autres", 1], // 5/372
  ["rveision", "révision", 1], // 5/374
  ["aller", "allez", 1], // 5/404
  ["mouvemement", "mouvement", 1], // 5/418
  ["accompagné", "accompagnée", 1], // 5/448
  ["roses", "rose", 1], // 5/453
  ["l’intruisent", "l’instruisent", 1], // 5/469
  ["livres", "livre", 1], // 5/514
  ["minstre", "ministre", 1], // 5/523
  ["avait", "avais", 1], // 5/534
  ["reconduis", "reconduit", 1], // 5/537
  ["prisonsonnier", "prisonnier", 1], // 5/547
  ["don", "dont", 1], // 5/558
  ["perpective", "perspective", 1], // 5/567
  ["n’assagisent", "n’assagissent", 1], // 5/574
  ["vie, Même", "vie. Même", 1], // 5/578
  ["torrent", "torrents", 1], // 5/587
  ["plaidoierie", "plaidoirie", 1], // 5/617
  ["rapelleraient", "rappelleraient", 1], // 6/20
  ["centres", "cendres", 1], // 6/24
  [",", ".", 1], // 6/45
  ["monde", "mont", 1], // 6/46
  ["faubourg", "faubourgs", 1], // 6/50
  ["Ambasseur", "Ambassadeur", 1], // 6/54
  ["heure", "heures", 1], // 6/57
  ["Marcasssin", "Marcassin", 1], // 6/65
  ["souvenir", "souvenirs", 1], // 6/81
  ["blanc", "blancs", 1], // 6/84
  ["passa", "passai", 1], // 6/98
  ["est", "ait", 1], // 6/107
  ["laisser", "laissé", 1], // 6/117
  ["quelle", "qu’elle", 1], // 6/145
  ["ses ses", "ses", 1], // 6/190
  ["Vallée-aux-Loups,", "Vallée-aux-Loups.", 1], // 6/196
  ["fin", "vie", 1], // 6/217
  ["ans, ans,", "ans,", 1], // 6/223
  ["Quant", "Quand", 1], // 6/236
  ["Pontalier", "Pontarlier", 1], // 6/237
  ["spectacteurs", "spectateurs", 1], // 6/240
  ["microscome", "microcosme", 1], // 6/253
  ["disait :", "disait\u00A0: «", 1], // 6/268
  ["ainée", "aînée", 1], // 6/279
  ["elles", "elle", 1], // 6/279
  ["redoutable", "redoutables", 1], // 6/283
  ["La Tasse", "Le Tasse", 1], // 6/291
  [", Il", ". Il", 1], // 6/297
  ["respendit", "resplendit", 1], // 6/299
  ["condottierri", "condottieri", 1], // 6/302
  ["jettaient", "jetaient", 1], // 6/309
  ["obtinait", "obstinait", 1], // 6/316
  ["duc Modène", "duc de Modène", 1], // 6/320
  ["famile", "famille", 1], // 6/330
  ["arrrêtée", "arrêtée", 1], // 6/337
  ["l estime", "l’estime", 1], // 6/347
  ["s’atchaient", "s’attachaient", 1], // 6/362
  ["trember", "trembler", 1], // 6/373
  ["Tive-Live", "Tite-Live", 1], // 6/377
  ["fût", "fut", 1], // 6/400
  ["volonté", "volontés", 1], // 6/411
  ["supérieuses", "supérieures", 1], // 6/427
  ["qu", "qui", 1], // 6/451
  ["autrant", "autant", 1], // 6/454
  ["ayons", "nous ayons", 1], // 6/460
  ["victoirs", "victoires", 1], // 6/461
  ["chose", "choses", 1], // 6/465
  ["suite", "suite.", 1], // 6/487
  ["malgre", "malgré", 1], // 6/501
  ["Dien", "Dieu", 1], // 6/507
  ["Saint-Pétesbourg", "Saint-Pétersbourg", 1], // 6/518
  ["formdaible", "formidable", 1], // 6/518
  ["satisfacton", "satisfaction", 1], // 6/520
  ["mécontement", "mécontentement", 1], // 6/523
  ["l empereur", "l’empereur", 1], // 6/532
];
/**
 * The corrections refused, each [print, correction, times]: the print's reading stays, as its day allowed it. The
 * names as the print spells them (Rosambo, Bédée, Capo-d'Istrias, Mackensie, Salicetti, Lebon, Laffite, Plancouët
 * …), its punctuation, a capital after a mark, "quand et lui" (with him) and the "corps piqué" (a stiffened bodice)
 * of Chateaubriand's own French, "que l'on disait", the Latin "vultûs", and one paragraph of the Préface's
 * comparison of Washington and Bonaparte (Première partie, livre VI) that the transcription gives in another
 * edition's words, adding three more paragraphs of that edition after it (ADDED).
 */
export const PRINTED = [
  ["Capo-d’Istrias", "Capo-d’Istria", 1], // 1/52
  ["Bédée", "Bedée", 1], // 1/84
  ["corps", "corset", 1], // 1/94
  ["quand et lui", "quant à lui", 1], // 1/205
  ["Rosambo", "Rosanbo", 19], // 1/260, 1/279, 1/283, 1/297, 1/298, 1/299, 1/300, 1/371, 2/57, 2/59, 2/94, 2/145, 2/149, 2/498, 5/237, 5/238
  ["Mackensie", "Mackenzie", 1], // 1/300
  ["La république de Washington subsiste ; l’empire de Bonaparte est détruit. Washington et Bonaparte sortirent du sein de la démocratie : nés tous deux de la liberté, le premier lui fut fidèle, le second la trahit.", "La République de Washington subsiste\u00A0; l’Empire de Bonaparte est détruit\u00A0: il s’est écoulé entre le premier et le second voyage d’un Français (La Fayette) qui a trouvé une nation renaissante là où il avait combattu pour quelques colons opprimés,\n", 1], // 1/430
  ["il", "Il", 1], // 1/506
  ["Lancelotti", "Lancellotti", 2], // 2/372
  ["Bacchiochi", "Bacciochi", 1], // 2/495
  ["Coningham", "Conyngham", 1], // 2/501
  ["Labbé", "Labé", 1], // 2/518
  ["provisions", "provisions\u00A0:", 1], // 2/519
  ["magnanime", "magnanime,", 1], // 3/58
  ["Salicetti", "Saliceti", 1], // 3/98
  ["Bourienne", "Bourrienne", 1], // 3/104
  ["que", "ce que", 1], // 3/298
  ["Ricé", "Riccé", 2], // 4/53, 4/55
  ["Lebon", "Le Bon", 1], // 4/144
  ["Laffite", "Laffitte", 1], // 5/328
  ["Philippon", "Philipon", 1], // 5/549
  ["La Villatte", "La Villate", 2], // 6/118
  ["morts", "morts\u00A0;", 1], // 6/205
  ["Bernstorf", "Bernstorff", 1], // 6/241
  ["Plancouët", "Plancoët", 2], // 6/345, 6/356
  ["génie", "génie,", 1], // 6/464
  ["vultûs", "vultus", 1], // 6/468
  ["", ",", 1], // 6/472
  ["Montvallon", "Montavallon", 1], // 6/498
];
/** The SHA-256 of the pages' headings and blocks as read, before the errata (see readPages). */
const PARAGRAPHS_SHA256 = "26106347053b901e07df81f56eb393a68f51e2971126ca4869164983d5a08d2f";

/** How many paragraphs and lines carry a quotation on with a guillemet de suite (the letters and documents quoted). */
const REOPENED = 1474;

/** The sections [{ label, book, paragraphs }] from the rendered pages, their quotations carried (carriedSections). */
export function sectionsOf(pages) {
  const sections = rawSections(readPages(pages));
  return carriedSections(sections, { id: ID, reopened: REOPENED, continues: CONTINUES.map(frenchSpacing) });
}

/** The abbreviations the text uses, in lower case without their full stop: M. (monsieur), MM., Mme, Mlle, Mgr, St. */
export const ABBREVIATIONS = ["m", "mm", "mme", "mlle", "mgr", "st", "ste"];

/** The pages, rendered once for the six books (renderedChapters checks the root's table and the scan pages' quality). */
let rendered = null;
const load = (helpers) =>
  (rendered ??= renderedChapters(helpers, {
    id: ID,
    root: ROOT,
    pages: PAGES,
    listed: LISTED.map((page) => normalizeTitle(`${ROOT[0]}/${page}`)),
  }).then(sectionsOf));

/**
 * A section's units with each heading or row of dots that a unit ends on (a paragraph marked `leads`) moved to the
 * start of the unit after it in the same scene, so that no passage ends on a heading over what follows: the two read
 * on as before, the line break between them now the `joinBefore` of the second. Left where it is when a mark the
 * grouping added stands between (`closes`, `opens`), when the text before it ends no sentence or clause (a row of dots
 * that carries a sentence on), and when what it leaves behind is shorter than LEFT_BEHIND characters (a signature).
 * Counted in `stats.moved`.
 */
export function unitsOf(paragraphs, helpers, section, stats) {
  const units = groupSection(paragraphs, helpers, { id: ID, section });
  const leads = new Set(paragraphs.filter((paragraph) => paragraph !== BREAK && paragraph.leads).map(({ text }) => text));
  for (const [u, unit] of units.entries()) {
    const next = units[u + 1];
    const at = unit.text.lastIndexOf("\n");
    if (!next || next.breakBefore || at < 0 || unit.closes || next.opens || (next.joinBefore ?? " ") !== "\n") continue;
    const line = unit.text.slice(at + 1);
    const rest = unit.text.slice(0, at);
    if (!leads.has(line) || rest.length < LEFT_BEHIND || !/[.!?…:;»)]$/.test(rest)) continue;
    unit.text = unit.text.slice(0, at);
    next.text = `${line}\n${next.text}`;
    stats.moved += 1;
  }
  return units;
}

/** The shortest passage unitsOf leaves behind a heading it moves. */
const LEFT_BEHIND = 60;
/** How many headings and rows of dots unitsOf moves to the passage after them. */
const MOVED = 16;
/** What unitsOf has done, over the six books. */
const moved = { moved: 0, books: 0 };

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Memoirs from Beyond the Grave",
  language: "fr",
  author: "François-René de Chateaubriand",
  category: "memoirs-letters",
  yearLabel: "1849–1850 / 1910",
  description:
    "De son enfance à Saint-Malo et à Combourg jusqu'à sa vieillesse, Chateaubriand raconte sa vie de voyageur, d'écrivain et d'homme d'État : l'Amérique, l'émigration à Londres, le Génie du christianisme, Napoléon, les ambassades de Berlin, de Londres et de Rome, la chute de Charles X et l'exil des Bourbons.",
  books: TOMES.map((tome) => ({
    title: tome,
    load,
    units: (sections, helpers) => {
      const bound = withAbbreviations(helpers, ABBREVIATIONS);
      const units = sections.filter(({ book }) => book === tome).flatMap(({ label, paragraphs }) => unitsOf(paragraphs, bound, label, moved));
      moved.books += 1;
      if (moved.books === TOMES.length && moved.moved !== MOVED) throw new Error(`${ID}: ${moved.moved} headings and rows of dots moved to the passage after them, not ${MOVED}`);
      console.log(`${ID}: ${tome}, ${units.length} passages`);
      return units;
    },
  })),
};
