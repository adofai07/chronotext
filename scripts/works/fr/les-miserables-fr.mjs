// Les Misérables, Victor Hugo (Bruxelles, A. Lacroix, Verboeckhoven et Cie; Paris, Pagnerre, 1862).
//
// Source: French Wikisource, "Les Misérables", the transcription of the Édition nationale (Paris, Émile Testard, 1890,
// five volumes illustrated by Georges Jeanniot; the scans "Hugo - Les Misérables Tome I (1890).djvu" to "Tome V", from
// the BnF): the main page (revision ROOT_REVID), which transcludes Hugo's preface, and one page per book and per
// chapter under it (BOOKS), each pinned to its revision and read as MediaWiki renders it (wsRenderedPages in
// scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the headings and paragraphs taken
// are pinned by their digest (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails loudly.
// Every scan page the text is transcluded from is validated (checkQuality throws for any below proofread). The chapter
// "Cambronne" (deuxième partie, livre premier, chapitre XV) is the page "LLes Misérables/Tome 2/Livre 1/15", whose
// title the wiki mistypes, and the main page links to it so.
//
// Why this edition: it is the only printing of the novel with a complete transcription proofread twice against its
// scans, and it prints Hugo's text whole, his preface included, with nothing added but Jeanniot's pictures. Project
// Gutenberg's text (#17489, #17493, #17494, #17518, #17519) names no printing and lacks the preface. The id carries
// "-fr": "les-miserables" is Isabel F. Hapgood's English translation, a built-in work.
//
// Checked against the scans: eight scan pages drawn at random (about 2,700 words) depart from the print at two marks (a
// comma and a colon, leaf 471 of the fourth volume), put right here. The transcription was also compared word by word
// with Gutenberg's text, which is another edition's: at every place checked on the scans where the two differ by words
// (eight, drawn from the 59 where one has four words or more the other lacks, and from the 242 where Gutenberg has one
// to three more), the transcription has the print's reading. But one chapter, "Comment Jean peut devenir Champ"
// (première partie, livre sixième, chapitre II), found by a quotation it leaves open, was transcribed from another
// edition's text and not put right against the scan: every page of it was read against the print (leaves 387 to 399 of
// the first volume), and its 25 departures are put right here (ERRATA), with five found elsewhere (the last, a space
// the transcription drops after a colon, "à Cosette :Nous partons", leaf 574 of the fourth volume).
//
// What is taken: Hugo's preface, with its place and date, and the five parts, every book and chapter, from "En 1815, M.
// Charles-François-Bienvenu Myriel était évêque de Digne." to "Comme la nuit se fait lorsque le jour s'en va.". Left
// out: Hugo's footnotes (the corpus keeps no footnotes, the author's own included: the glosses of the argot, the
// translations of the Latin), the tables of contents, the half-titles of the parts and books, which the labels cite,
// the pictures, and the "Notes" the edition sets after the novel, Hugo's letter of 1862 to M. Daelli, the editor of the
// Italian translation, which is not part of the novel. The plates of the fourth volume carry captions that repeat a
// passage of the chapter they illustrate under its number and title, and the transcription types four of them as text
// at a chapter's end (PLATES): they are left out, each checked to repeat words of its chapter.
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), since the rendering gives its no-break spaces as
// spaces. The figures and letters the print raises are read on the line, as the rendering gives them ("1er", "Mlle"),
// but for the abbreviation of numéro, a raised o after n, which is set as French sets it in plain text, "n°" (NUMERO).
// The text the transcription sets in hidden type to indent a line (the signature of Fabantou's letter, the cipher of
// the insurgents' notes) goes, as the page shows it (HIDDEN). The dash the transcription types as U+2015 on a few pages
// is the dash (BAR), and the words the print sets in small capitals that it types in lower case (the speakers of the
// convent's dialogue, "Louis XIV", an inscription) are set in capitals (SMALL_CAPS). The transcription sets accents on
// capitals where the print has none ("À la préfecture"), as French typography sets them now, and drops the « the print
// repeats at the start of each line of a quotation; both stay. It mends a few misprints of the print (a missing stop,
// "concue", "constrastait"), which it marks as such, and they stay mended, as the author's words.
//
// Lines set apart: what the print sets apart from the prose, as the transcription lays it out (a block that is no
// paragraph of running prose: a poem, a line centred or set to the right or indented, a table's cell, an item of a
// list): the songs and verse, the letters' salutations, signatures, places and dates, the inscriptions, the bishop's
// accounts and Thénardier's bill (each row of a table one line), the insurgents' lists. Each stands on lines of its own
// (`kind` "lines", or "verse" for a poem's stanzas), and the prose after them starts a line again (markedText). A few
// the transcription types as running prose are named (SET_APART). The rows of a table longer than a card are grouped as
// prose, each on a line of its own, so that the table is cut between two rows (spacedParagraphs).
//
// Quotations: the print opens each paragraph or line of a quotation that runs over several with « again, in the old way
// (the letters, the documents read out); each such mark becomes the guillemet de suite (»), as French sets it now and
// as the corpus reads it (carriedSections in scripts/works/fr/madame-bovary.mjs; REOPENED counts them).
//
// Sections: the preface, then each chapter, cited as French cites the novel's parts ("Première partie, livre premier,
// chapitre I", "Cinquième partie, livre neuvième, chapitre VI"); the one book with no chapters is cited alone
// ("Cinquième partie, livre quatrième", Javert déraillé). The module checks the parts, books and chapters in order
// against the headings, and the number of chapters of each book (BOOKS).
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per chapter, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour; no
// sentence ends inside a line set apart. In two periods longer than a card, the dashes after commas are read as pauses,
// so that one may be cut there (LONG_PERIODS). Nothing of the novel is left out: the module throws if anything would
// be, and each passage is read back against the text, character by character, which proves that nothing is lost,
// repeated or changed. The only characters a passage may add are the guillemets grouping sets where it cuts a
// quotation, with their narrow no-break space, recorded as its `opens` and `closes`.
//
// The reader of the rendered pages (markedText, headingsOf, spacedParagraphs) is exported, so that another
// fr.wikisource transcription laid out alike can be read the same way.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { carriedSections, groupSection } from "./madame-bovary.mjs";

const ID = "les-miserables-fr";
const TITLE = "Les Misérables";
const ws = wikisource("fr");

// ── Reading a rendered page ─────────────────────────────────────────────────────────────────────────────────────

/** U+E000 and U+E001 (private use), put before the text of a block set apart while a page is read: lines, and verse. */
const LINES_MARK = "\uE000";
const VERSE_MARK = "\uE001";
/** U+E002, put before a row of a table (or of a list with dotted leaders) read as one line. */
const ROW_MARK = "\uE002";
const MARKS = /^[\uE000-\uE002]\s*/;

/** The elements renderedText reads as blocks (BLOCK in scripts/lib/sources/wikisource.mjs). */
const BLOCK = new Set(["p", "div", "dd", "dt", "li", "blockquote", "center", "pre", "tr", "table", "ul", "ol", "dl", "section", "td", "th", "hr"]);
/** Elements without content. */
const VOID = new Set(["br", "hr", "img", "link", "meta", "input", "wbr", "col", "area", "base", "source", "track", "embed", "param"]);
/** Furniture renderedText skips, whose text is not the work's. */
const FURNITURE = /(^|\s)(noprint|ws-noexport|mw-editsection|pagenum|ws-pagenum|reference|references|mw-references-wrap|mw-cite-backlink|catlinks|toc|interwiki-extra|mw-empty-elt)(\s|$)/;
/** A div the print sets apart by its layout: centred, set to the right, indented, or a poem, an indented item, a centred block. */
const SET_APART_DIV = /text-align\s*:\s*(center|right)|margin-(left|right)\s*:\s*[1-9]|padding-left\s*:\s*[1-9]|margin\s*:\s*[0-9.]+%/;
const SET_APART_CLASS = /(^|\s)(poem|alinea|center)(\s|$)/;
/** Blocks that are set apart wherever they are. */
const APART_TAGS = new Set(["dd", "dt", "td", "th", "li", "center", "blockquote", "caption"]);
/** The text the transcription hides to indent a line (a span in visibility:hidden), which the page does not show. */
const HIDDEN = /<span style="visibility:\s*hidden;[^"]*">[^<]*<\/span>/g;
/** The abbreviation of numéro, a raised o after n. */
const NUMERO = /(?<![\p{L}\p{N}])([nN])<sup\b[^>]*>o<\/sup>/gu;
/** A span in small capitals with its text (no tag inside). */
const SMALL_CAPS = /<span class="sc"[^>]*>([^<]*)<\/span>/g;
/** U+2015 HORIZONTAL BAR, which the transcription types for the dash (—) on a few pages. */
const BAR = /\u2015/g;

const attr = (attrs, name) => new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`).exec(attrs)?.[1] ?? "";

/** The page's HTML as a tree of { tag, attrs, start, open, close, closeEnd, children } and { text, at }, as renderedText parses it. */
function htmlTree(html) {
  const root = { tag: "#root", attrs: "", start: 0, open: 0, children: [] };
  const stack = [root];
  const tags = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|([^<]+)|</g;
  for (const m of html.matchAll(tags)) {
    if (m[0].startsWith("<!--")) continue;
    if (m[5] !== undefined || m[0] === "<") {
      stack.at(-1).children.push({ text: m[0], at: m.index });
      continue;
    }
    const [, closing, rawTag, attrs, selfClosing] = m;
    const tag = rawTag.toLowerCase();
    if (closing) {
      const at = stack.findLastIndex((node) => node.tag === tag);
      if (at > 0) {
        stack[at].close = m.index;
        stack[at].closeEnd = m.index + m[0].length;
        stack.length = at;
      }
      continue;
    }
    const node = { tag, attrs, start: m.index, open: m.index + m[0].length, children: [] };
    stack.at(-1).children.push(node);
    if (!VOID.has(tag) && !selfClosing) stack.push(node);
  }
  return root;
}

const skippedNode = (node) => FURNITURE.test(attr(node.attrs, "class")) || /display\s*:\s*none/i.test(attr(node.attrs, "style")) || ["style", "script"].includes(node.tag);
/** Whether a node shows any text (its furniture aside). */
const showsText = (node) =>
  node.text !== undefined
    ? /[^\s]/.test(node.text.replace(/&#(160|32|8204|65279|x25c4);|&nbsp;/g, " "))
    : !skippedNode(node) && node.children.some(showsText);
const hasBlock = (node) => node.children.some((child) => child.tag && !skippedNode(child) && (BLOCK.has(child.tag) || hasBlock(child)));

/**
 * The page's HTML with a mark (LINES_MARK, VERSE_MARK) before the text of every block the print sets apart, and the
 * rows of a table that holds no paragraph read as one line each, their cells parted by a space: see the header. Also
 * takes out the text the transcription hides, and sets the abbreviation of numéro and the small capitals it types in
 * lower case as the print shows them (counted in `counts`).
 */
function markedHtml(source, counts) {
  let html = source.replace(HIDDEN, () => {
    counts.hidden += 1;
    return "";
  });
  html = html.replace(NUMERO, (_, n) => {
    counts.numero += 1;
    return `${n}°`;
  });
  // Words the print sets in small capitals and the transcription types in lower case (a speaker's name, a numeral, a
  // placard's words) read in capitals, as the print shows them; not the end of a word whose capital stands before the
  // span (J<sc>avert</sc>), nor a span the transcription types in capitals and lower case.
  html = html.replace(SMALL_CAPS, (span, text, at) => {
    if (/\p{Lu}/u.test(text) || !/\p{Ll}/u.test(text) || /\p{L}$/u.test(html.slice(Math.max(0, at - 200), at).replace(/(?:<[^>]*>)+$/, ""))) return span;
    counts.smallCaps += 1;
    return span.replace(text, text.replace(/&[^;\s]+;|[^&]+/g, (part) => (part.startsWith("&") ? part : part.toUpperCase())));
  });
  const edits = []; // [at, end, replacement]
  const walk = (node, inPoem, inTable) => {
    if (node.text !== undefined || skippedNode(node)) return;
    const poem = inPoem || (node.tag === "div" && /(^|\s)poem(\s|$)/.test(attr(node.attrs, "class")));
    const table = inTable || node.tag === "table";
    const row =
      (node.tag === "tr" && node.children.filter((c) => c.tag === "td" || c.tag === "th").length > 1 && !JSON.stringify(node, ["tag", "children"]).includes('"tag":"p"')) ||
      (node.tag === "div" && /max-width/.test(attr(node.attrs, "style")) && JSON.stringify(node, ["attrs", "children"]).includes("ws-pds-dots"));
    if (row && showsText(node)) {
      // A row of a table, or a line of a list with dotted leaders, read as one line: its cells and the blocks inside
      // them become inline.
      edits.push([node.open, node.open, ROW_MARK]);
      const inline = (n) => {
        for (const child of n.children) {
          if (child.text !== undefined || skippedNode(child)) continue;
          if (["td", "th", "div"].includes(child.tag)) {
            edits.push([child.start, child.open, "<span>"]);
            if (child.close !== undefined) edits.push([child.close, child.closeEnd, "</span> "]);
          }
          inline(child);
        }
      };
      inline(node);
      return;
    }
    const apart =
      APART_TAGS.has(node.tag) ||
      (node.tag === "div" && (SET_APART_DIV.test(attr(node.attrs, "style")) || SET_APART_CLASS.test(attr(node.attrs, "class")))) ||
      (node.tag === "p" && (poem || table));
    if (apart) {
      // Each run of inline content with text gets the mark before it.
      let run = null;
      const close = () => {
        if (run && run.some(showsText)) {
          const first = run[0];
          const at = first.text !== undefined ? first.at : first.start;
          edits.push([at, at, poem ? VERSE_MARK : LINES_MARK]);
        }
        run = null;
      };
      for (const child of node.children) {
        if (child.tag && (BLOCK.has(child.tag) || hasBlock(child)) && !skippedNode(child)) close();
        else (run ??= []).push(child);
      }
      close();
    }
    for (const child of node.children) if (child.tag && (BLOCK.has(child.tag) || APART_TAGS.has(child.tag) || hasBlock(child))) walk(child, poem, table);
  };
  walk(htmlTree(html), false, false);
  for (const [at, end, text] of edits.sort((a, b) => b[0] - a[0] || b[1] - a[1])) html = html.slice(0, at) + text + html.slice(end);
  return html;
}

/**
 * The text of a rendered page as renderedText reads it, each paragraph { text, kind }: "prose" for a paragraph of
 * running prose, "lines" for a block set apart, "verse" for a stanza of a poem, "row" for a row of a table or of a list
 * with dotted leaders (see markedHtml), with { headings,
 * missingPages } as renderedText gives them. A paragraph of prose that holds a line break reads as lines, and the dash
 * typed as U+2015 reads as the dash. `counts` gathers what was changed ({ hidden, numero, smallCaps, bar }).
 */
export function markedText(html, counts = { hidden: 0, numero: 0, bar: 0, smallCaps: 0 }) {
  const { headings, paragraphs, missingPages } = ws.renderedText(markedHtml(html, counts));
  const marked = paragraphs.map((paragraph) => {
    if (typeof paragraph !== "string") return paragraph;
    const mark = MARKS.exec(paragraph)?.[0]?.[0];
    const text = paragraph.replace(MARKS, "").replace(BAR, () => {
      counts.bar += 1;
      return "—";
    });
    if (/[\uE000-\uE002]/.test(text)) throw new Error(`${ID}: a mark inside a paragraph: "${text.slice(0, 80)}"`);
    const kind = mark === VERSE_MARK ? "verse" : mark === ROW_MARK ? "row" : mark === LINES_MARK || text.includes("\n") ? "lines" : "prose";
    return { text, kind };
  });
  if (marked.some((p) => typeof p !== "symbol" && !p.text)) throw new Error(`${ID}: a block set apart holds no text`);
  return { headings, paragraphs: marked, missingPages };
}

/** A heading's text: its lines (a <div> or <br> inside it) parted by " | ", tags and entities gone, spaces collapsed. */
const headingText = (html) =>
  html
    .replace(/<(?:div|br)\b[^>]*>/g, " | ")
    .replace(/<[^>]+>/g, "")
    .replace(/&#160;|&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .replace(/(?:\s*\|\s*)+/g, " | ")
    .replace(/^\s*\|\s*|\s*\|\s*$/g, "")
    .trim()
    .normalize("NFC");

/** The headings of a rendered page, h2 to h5, in order, as headingText gives them. */
export const headingsOf = (html) => [...html.matchAll(/<h([2-5])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({ level: Number(m[1]), text: headingText(m[2]) }));

/** Folds a heading for comparison: letters and figures only, lower case, without accents. */
export const fold = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");

/** A text's letters and figures alone. */
export const wordsOf = (text) => text.replace(/[^\p{L}\p{N}]/gu, "");

/** The longest table whose rows stay together as lines set apart (a little under a card's 683 characters). */
const ROWS_MAX = 600;

/** Roman numerals to twenty-four. */
export const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV"];
/** The ordinals of books as the headings print them (PREMIER …), lower-cased in the labels. */
export const ORDINALS = ["PREMIER", "DEUXIÈME", "TROISIÈME", "QUATRIÈME", "CINQUIÈME", "SIXIÈME", "SEPTIÈME", "HUITIÈME", "NEUVIÈME", "DIXIÈME", "ONZIÈME", "DOUZIÈME", "TREIZIÈME", "QUATORZIÈME", "QUINZIÈME"];

/**
 * A section's paragraphs ({ text, kind }) as groupSection takes them: French spacing set line by line, and `before`,
 * what parts each from the one before: " " between two of prose, "\n" before lines set apart and before the prose after
 * them, "\n\n" between two stanzas. A row of a table stands on a line of its own too; the rows of a table that fits on
 * a card (ROWS_MAX) are lines set apart, kept together, and those of a longer one are grouped as prose, so that it is
 * cut between two rows, where one ends a sentence, rather than inside one.
 */
export function spacedParagraphs(paragraphs) {
  // The length of the run of rows each row belongs to.
  const runs = paragraphs.map(() => 0);
  for (let i = 0; i < paragraphs.length; ) {
    let j = i;
    while (j < paragraphs.length && paragraphs[j].kind === "row") j += 1;
    const length = paragraphs.slice(i, j).reduce((sum, { text }) => sum + text.length + 1, 0);
    for (let k = i; k < j; k++) runs[k] = length;
    i = Math.max(j, i + 1);
  }
  return paragraphs.map(({ text, kind }, i) => {
    const previous = paragraphs[i - 1];
    const before = !previous ? " " : kind === "prose" && previous.kind === "prose" ? " " : kind === "verse" && previous.kind === "verse" ? "\n\n" : "\n";
    return { text: frenchSpacing(text), kind: kind === "row" ? (runs[i] > ROWS_MAX ? "prose" : "lines") : kind, before };
  });
}

// ── Les Misérables ──────────────────────────────────────────────────────────────────────────────────────────────

/**
 * The share of passages as cut that may open in lower case: Hugo's periods run on through semicolons, colons and commas,
 * and those longer than a card are cut at their clauses, so the next passage opens on the clause ("qu'il fallait donc de
 * la patience ; …"): 99 of the 13,449 passages as cut (0.74%), a little under this limit. For the corpus tests.
 */
export const START_LIMIT = 0.008;

/** The main page: Hugo's preface, then the tables of contents. */
const ROOT = "Les Misérables";
export const ROOT_REVID = 15495767;
/**
 * Each book: [part (tome), book, the revid of the book's page (its half-title), the revids of its chapters' pages in
 * order]. The pages are "Les Misérables/Tome 1/Livre 1" and "Les Misérables/Tome 1/Livre 1/01" (the fourth part's
 * books numbered "01" …); the one book with no chapters (Javert déraillé) is its own page.
 */
export const BOOKS = [
  [1, 1, 7060314, [7060042, 7060046, 7060049, 7060052, 7060056, 7060130, 7060133, 7060136, 7060142, 7060147, 7060262, 7060266, 7060267, 7060268]],
  [1, 2, 7060333, [7060286, 7060287, 15896345, 7060289, 7060291, 7060292, 7060293, 7060294, 7060295, 7060299, 7060303, 7060304, 7060307]],
  [1, 3, 7060377, [7060311, 7060341, 7060343, 7060345, 7060348, 7060349, 7060358, 7060366, 13735232]],
  [1, 4, 7060376, [7060394, 7060401, 7060428]],
  [1, 5, 9370859, [9370858, 9370856, 9370855, 9370853, 9369614, 10099347, 9370862, 9370863, 9370864, 9370865, 9370866, 9370868, 9370869]],
  [1, 6, 9370870, [9370871, 9370872]],
  [1, 7, 9370873, [9370874, 9370875, 9370876, 9370877, 9370878, 9370879, 9370880, 9370881, 9370882, 9370883, 9370884]],
  [1, 8, 9370885, [9370886, 9370887, 9370888, 9370889, 9370890]],
  [2, 1, 7061610, [7060994, 7061011, 7061015, 7061017, 7061021, 7061024, 7061032, 7061035, 7061041, 7061130, 7061136, 7061137, 7061142, 7061149, 7061154, 7061158, 7061170, 7061207, 7061219]],
  [2, 2, 7061611, [7061228, 7061232, 7061242]],
  [2, 3, 7061612, [7061258, 7061261, 7061265, 7061267, 7061368, 7061376, 7061386, 7061421, 7061429, 7061436, 7061437]],
  [2, 4, 7061614, [7061444, 7061469, 7061475, 7061476, 7061480]],
  [2, 5, 7061613, [7061485, 7061489, 7061494, 7061496, 7061505, 7061507, 7061510, 7061513, 7061518, 7061526]],
  [2, 6, 7061615, [7061533, 7061536, 7061539, 7061543, 7061546, 7061547, 7061549, 7061550, 7061551, 7061552, 7061554]],
  [2, 7, 7061616, [7061555, 7061556, 7061557, 7061559, 7061560, 7061563, 7061564, 7061565]],
  [2, 8, 7061617, [7061569, 7061571, 7061581, 7061586, 7061592, 7061594, 7061601, 7061604, 7061609]],
  [3, 1, 7217442, [7217367, 7217375, 7217379, 7217380, 7217382, 7217384, 7217386, 7217388, 7217390, 7217393, 7217395, 7217396, 7217402]],
  [3, 2, 7217463, [7217444, 7217447, 7217448, 7217449, 7217450, 7217452, 7217453, 7217455]],
  [3, 3, 7217484, [7217467, 7217468, 7217469, 7217470, 7217471, 7217472, 7217475, 7217476]],
  [3, 4, 7217583, [7217563, 7217564, 7217566, 7217567, 7217569, 7217570]],
  [3, 5, 7217635, [7217593, 7217596, 7217599, 7217602, 7217613, 7217615]],
  [3, 6, 7217669, [7217638, 7217642, 7217643, 7217646, 7217648, 7217650, 7217652, 7217656, 7217659]],
  [3, 7, 7217847, [7217718, 7217721, 7217723, 7217725]],
  [3, 8, 7217851, [7217749, 7217750, 7217753, 7217754, 7217755, 7217756, 7217757, 7217758, 7217760, 7217762, 7217763, 7217764, 7217765, 7217766, 7217769, 7217770, 7217773, 7217775, 7217781, 7217798, 7217810, 7217825]],
  [4, 1, 7217915, [7217879, 7217893, 7217900, 7217907, 7217908, 7217909]],
  [4, 2, 7218119, [7217916, 7217917, 7217918, 7217919]],
  [4, 3, 7218121, [12955503, 7217921, 7217922, 7217923, 7217924, 7217926, 7217931, 7217934]],
  [4, 4, 7218123, [7217936, 7217938]],
  [4, 5, 7218125, [7217939, 7217941, 7217942, 7217943, 7217944, 7217945]],
  [4, 6, 7218128, [7218021, 7218027, 7218030]],
  [4, 7, 7218130, [7218035, 7218039, 7218040, 7218041]],
  [4, 8, 7218132, [7218042, 7218043, 7218045, 7218046, 7218047, 7218048, 7218050]],
  [4, 9, 7218134, [7218051, 7218052, 7218053]],
  [4, 10, 7218135, [7218054, 7218056, 7218057, 7218058, 7218059]],
  [4, 11, 7218136, [7218060, 7218061, 7218062, 7218064, 7218065, 7218067]],
  [4, 12, 7218138, [7218068, 7218069, 7218070, 7218071, 7218073, 7218074, 7218078, 7218080]],
  [4, 13, 7218139, [7218082, 7218084, 7218086]],
  [4, 14, 7218141, [7218088, 7218089, 7218090, 7218092, 7218093, 7218094, 7218096]],
  [4, 15, 7218143, [7218103, 7218104, 7218105, 7218107]],
  [5, 1, 7219189, [7218296, 7218297, 7218299, 7218302, 7218305, 7218306, 7218307, 7218310, 7218313, 7218315, 7218316, 7218319, 7218322, 7218323, 7218332, 7218329, 7218334, 7218336, 7218339, 7218340, 7218342, 7218344, 7218345, 7218347]],
  [5, 2, 7219190, [7218348, 7218351, 7218352, 7218354, 7218355, 7218358]],
  [5, 3, 7219191, [7218360, 7218362, 7218364, 7218365, 7218368, 7218370, 7218374, 7218377, 7218378, 7218381, 7218382, 7218385]],
  [5, 4, 7218391, []],
  [5, 5, 7219192, [7218393, 7218395, 7218399, 7218400, 7218402, 7218403, 7218405, 7218406]],
  [5, 6, 7219194, [7219158, 7219159, 7219161, 7219163]],
  [5, 7, 7219195, [7219164, 7219165]],
  [5, 8, 7219197, [7219167, 7219168, 7219169, 7219170]],
  [5, 9, 7219199, [7219171, 7219172, 7219173, 7219175, 7219176, 7219177]],
];
/** The page the wiki titles with a typing slip, by the title it should have. */
const MISTITLED = { "Les Misérables/Tome 2/Livre 1/15": "LLes Misérables/Tome 2/Livre 1/15" };
/** The parts, as the main page heads them, and as the labels cite them. */
const PARTS = [
  ["PREMIÈRE PARTIE | FANTINE", "Première partie"],
  ["DEUXIÈME PARTIE | COSETTE", "Deuxième partie"],
  ["TROISIÈME PARTIE | MARIUS", "Troisième partie"],
  ["QUATRIÈME PARTIE | L’IDYLLE RUE PLUMET | ET L’ÉPOPÉE RUE SAINT-DENIS", "Quatrième partie"],
  ["CINQUIÈME PARTIE | JEAN VALJEAN", "Cinquième partie"],
];
/** The SHA-256 of the pages' headings and paragraphs as renderedText reads them (textSha256 of [[headings, paragraphs], …]). */
const PARAGRAPHS_SHA256 = "9c1a11ee59cbf3ce7e0312569407f8f9b9de18d89a20fbc5066ac7d3ebb48903";

/**
 * The captions of the fourth volume's plates that the transcription types at a chapter's end: [page, the caption's
 * first paragraph (the chapter's number and title), how many paragraphs it takes]. Each repeats a passage of its
 * chapter, and ends the page.
 */
const PLATES = [
  ["Tome 4/Livre 02/03", "III\nAPPARITION AU PÈRE MABEUF", 3],
  ["Tome 4/Livre 03/08", "VIII\nLA CADÈNE", 3],
  ["Tome 4/Livre 08/04", "IV", 5],
  ["Tome 4/Livre 11/06", "VI", 4],
];
/** U+2029 PARAGRAPH SEPARATOR, in an erratum's reading where the print starts a paragraph the transcription runs on. */
const NEW_PARAGRAPH = "\u2029";
/**
 * [page, the text as the transcription has it, as the print reads it, the scan page (Tome, leaf)]: the places where
 * the transcription departs from the print, each read on its scan. The chapter "Comment Jean peut devenir Champ"
 * (première partie, livre sixième, chapitre II) was transcribed from another edition's text and not put right against
 * the scan, so every page of it was read against the print (leaves 387 to 399 of the first volume): its words,
 * punctuation and paragraphs are the print's here. The print's own slips there stay mended as the transcription
 * mends them ("son enfant, Il faut", "N'allez-vous vous pas"). The others were found in measuring the text against the
 * scans, by a quotation the transcription leaves open, or by a colon it sets against the word after it.
 */
export const ERRATA = [
  ["Tome 1/Livre 6/02", "Un matin, M. Madeleine était", "Un matin M. Madeleine était", "I 387"],
  ["Tome 1/Livre 6/02", "sans rompre le silence. Un physionomiste", `sans rompre le silence.${NEW_PARAGRAPH}Un physionomiste`, "I 388"],
  ["Tome 1/Livre 6/02", "du Romain, du Spartiate,", "du romain, du spartiate,", "I 388"],
  ["Tome 1/Livre 6/02", "En entrant, il s’était incliné", "En entrant il s’était incliné", "I 388"],
  ["Tome 1/Livre 6/02", "se tourna à demi.", "se tourna à demi :", "I 389"],
  ["Tome 1/Livre 6/02", "pas la simplicité :", "pas la simplicité.", "I 389"],
  ["Tome 1/Livre 6/02", "sur son fauteuil. Javert poursuivit", "sur son fauteuil ; Javert poursuivit", "I 390"],
  ["Tome 1/Livre 6/02", "et reprit toujours froidement", "et reprit, toujours froidement", "I 390"],
  ["Tome 1/Livre 6/02", "m’étais figuré… Enfin, j’ai fait", "m’étais figuré… — Enfin j’ai fait", "I 391"],
  ["Tome 1/Livre 6/02", "qui s’écrie : « Eh mais ! je connais", "qui s’écrie : Eh, mais ! je connais", "I 392"],
  ["Tome 1/Livre 6/02", "Nous y étions ensemble.", "Nous étions ensemble.", "I 393"],
  ["Tome 1/Livre 6/02", "ce qu’on trouve : ce Champmathieu", "ce qu’on trouve. Ce Champmathieu", "I 393"],
  ["Tome 1/Livre 6/02", "en Auvergne, puis à Paris", "en Auvergne ; puis à Paris", "I 393"],
  ["Tome 1/Livre 6/02", "avoir eu une fille", "avoir une fille", "I 393"],
  ["Tome 1/Livre 6/02", "enfin dans ce pays-ci", "enfin dans ces pays-ci", "I 393"],
  ["Tome 1/Livre 6/02", "en ce moment-là même que j’envoyais", "en ce moment-là que j’envoyais", "I 394"],
  ["Tome 1/Livre 6/02", "et caetera", "et cætera", "I 395"],
  ["Tome 1/Livre 6/02", "porté aux assises, à Arras", "porté aux assises à Arras", "I 395"],
  ["Tome 1/Livre 6/02", "Après vous constaterez", "Après, vous constaterez", "I 396"],
  ["Tome 1/Livre 6/02", "Renée Le Bossé", "Renée le Bossé", "I 396"],
  ["Tome 1/Livre 6/02", "y ait pourtant abus", "y ait partout abus", "I 397"],
  ["Tome 1/Livre 6/02", "châtier autrui, et pas moi", "châtier autrui et pas moi", "I 398"],
  ["Tome 1/Livre 6/02", "m’a fait faire assez de mauvais sang", "m’a fait assez faire de mauvais sang", "I 398"],
  ["Tome 1/Livre 6/02", "pour les autres. Je n’en veux pas", "pour les autres, je n’en veux pas", "I 398"],
  ["Tome 1/Livre 6/02", "d’être bon, le malaisé c’est d’être juste. Allez", "d’être bon ; le malaisé, c’est d’être juste ! Allez", "I 398"],
  ["Tome 4/Livre 12/01", "Vers 1830, le père Hucheloup", "Vers 1830 le père Hucheloup", "IV 471"],
  ["Tome 4/Livre 12/01", "l’honneur de mame Hucheloup :", "l’honneur de mame Hucheloup.", "IV 471"],
  ["Tome 5/Livre 9/04", "J’atends dans l’entichambre les ordres de monsieur le baron. »", "« J’atends dans l’entichambre les ordres de monsieur le baron.", "V 477"],
  ["Tome 4/Livre 14/07", ":Nous partons ce soir", ": Nous partons ce soir", "IV 574"],
  ["Tome 5/Livre 9/05", "— Gêné quoi ! gêné qui ! repartit", "— Gêné quoi ? gêné qui ? repartit", "V 507"],
];

/** A page's paragraphs with ERRATA applied (`counts` gathers how many times each was met), a paragraph split where one asks. */
function corrected(paragraphs, page, counts) {
  const fixes = ERRATA.map((erratum, i) => [erratum, i]).filter(([[where]]) => where === page);
  if (!fixes.length) return paragraphs;
  return paragraphs.flatMap(({ text, kind }) => {
    let out = text;
    for (const [[, from, to], i] of fixes) {
      counts[i] += out.split(from).length - 1;
      out = out.replaceAll(from, to);
    }
    return out.split(NEW_PARAGRAPH).map((part) => ({ text: part, kind }));
  });
}

/**
 * Paragraphs the print sets apart that the transcription types as running prose, by page: the second half of the
 * insurgents' list (on the page after the one where the transcription lays it out as a list) and the row of dots that
 * stands for words left out of the letter from Pontarlier.
 */
const SET_APART = {
  "Tome 1/Livre 2/04": [". . . . . . . . . . . . . . . . . . . . . . . . ."],
  "Tome 4/Livre 01/05": [
    "Chute des Girondins. Derbac. Maubuée.",
    "Washington. Pinson. 1 pist. 86 cart.",
    "Marseillaise.",
    "Souver. du peuple. Michel. Quincampoix. Sabre.",
    "Hoche.",
    "Marceau. Platon. Arbre-sec.",
    "Varsovie. Tilly, crieur du Populaire.",
  ],
};

/**
 * U+2015 HORIZONTAL BAR, for a dash after a comma while the text is grouped (as madame-bovary.mjs's groupSection reads
 * a dash after a semicolon): in the two periods longer than a card listed here, Hugo's dashes after commas part the
 * members of a period ("Il se répétait …, — que, quel que dût être le résultat, … ; — que cela même était prudent") or
 * set off an aside longer than a card ("Une après-midi, — c'était une des premières journées d'avril, … le renouveau, —
 * Marius dit à Cosette"), which groupCut would otherwise keep whole, so it may cut there at a comma. Set back to the dash
 * after grouping.
 */
const PAUSE = "\u2015";
/** [section, the opening words of a paragraph whose dashes after a comma are read as pauses (PAUSE)]. */
const LONG_PERIODS = [
  ["Première partie, livre septième, chapitre V", "Il se répétait ce qu’il s’était déjà dit"],
  ["Cinquième partie, livre huitième, chapitre III", "Une après-midi, — c’était une des premières journées"],
];

/** The line under a caption that names where its passage is, which the text does not have. */
const PLATE_PLACE = /^\(Volume IV\. — Livre [IVX]+ : Chapitre [IVX]+\.?\)\.?$/;
/**
 * How many hidden indents the transcription sets (HIDDEN), how many times it raises the o of numéro (NUMERO), types the
 * dash as U+2015 (BAR) and types small capitals in lower case (SMALL_CAPS).
 */
const COUNTS = { hidden: 14, numero: 25, bar: 18, smallCaps: 8 };
/** How many paragraphs and lines reopen with « a quotation the one before leaves open. */
const REOPENED = 118;

/** The pages to read, in order: [revid, title]: the main page, then each book's page and its chapters'. */
export function pageList() {
  const pages = [[ROOT_REVID, ROOT]];
  for (const [tome, book, revid, chapters] of BOOKS) {
    const base = `${ROOT}/Tome ${tome}/Livre ${tome === 4 ? String(book).padStart(2, "0") : book}`;
    pages.push([revid, base]);
    chapters.forEach((chapter, c) => {
      const title = `${base}/${String(c + 1).padStart(2, "0")}`;
      pages.push([chapter, MISTITLED[title] ?? title]);
    });
  }
  return pages;
}

/** A page's place for messages: "Tome 1/Livre 1/01". */
const where = (title) => title.replace(/^L?Les Misérables\/?/, "") || "the main page";

/**
 * The novel as sections [{ label, book: null, paragraphs }] in reading order, from the rendered pages (in the order of
 * pageList): the preface, then each chapter, its paragraphs as spacedParagraphs gives them.
 */
export function sectionsOf(pages) {
  const list = pageList();
  if (pages.length !== list.length) throw new Error(`${ID}: ${pages.length} pages, not ${list.length}`);
  const counts = { hidden: 0, numero: 0, bar: 0, smallCaps: 0 };
  const read = pages.map((page) => markedText(page.html, counts));
  pinned(
    pages.map((page) => {
      const { headings, paragraphs } = ws.renderedText(page.html);
      return [headings.map(({ title }) => title), paragraphs.map(String)];
    }),
    PARAGRAPHS_SHA256,
    `${ID}: the Wikisource pages`,
  );
  for (const [key, times] of Object.entries(COUNTS)) if (counts[key] !== times) throw new Error(`${ID}: ${key} met ${counts[key]} times, not ${times}`);
  for (const [p, { paragraphs, missingPages }] of read.entries()) {
    if (missingPages.length) throw new Error(`${ID}: ${where(list[p][1])} lacks ${missingPages.join(", ")}`);
    if (paragraphs.some((paragraph) => typeof paragraph === "symbol")) throw new Error(`${ID}: a scene break in ${where(list[p][1])}`);
  }
  const sections = [];

  // The main page: the preface and its place and date, then the tables of contents under the parts' headings.
  const root = read[0];
  const rootHeadings = headingsOf(pages[0].html);
  if (rootHeadings.map((h) => h.text).join(" / ") !== PARTS.map(([heading]) => heading).join(" / ")) {
    throw new Error(`${ID}: the main page heads ${rootHeadings.map((h) => h.text).join(" / ")}`);
  }
  const preface = root.paragraphs.slice(0, root.headings[0].index);
  if (preface.length !== 3 || preface[2].text !== "Préface" || preface[1].text !== "Hauteville-House, 1862." || !preface[0].text.startsWith("Tant qu’il existera")) {
    throw new Error(`${ID}: the preface reads ${JSON.stringify(preface.map((p) => p.text.slice(0, 40)))}`);
  }
  sections.push({ label: "Préface", book: null, paragraphs: spacedParagraphs(preface.slice(0, 2)) });

  const plates = new Map(PLATES.map(([page, first, n]) => [page, { first, n, met: false }]));
  const met = ERRATA.map(() => 0);
  let p = 1;
  for (const [tome, book, , chapters] of BOOKS) {
    const part = PARTS[tome - 1][1];
    const bookLabel = `${part}, livre ${ORDINALS[book - 1].toLowerCase()}`;
    // The book's page: its half-title, a heading over no text, but for the book with no chapters.
    const bookPage = read[p];
    const bookHeadings = headingsOf(pages[p].html);
    const half = bookHeadings[0];
    if (half?.level !== 3 || !half.text.startsWith(`LIVRE ${ORDINALS[book - 1]} | `)) throw new Error(`${ID}: ${where(list[p][1])} is headed "${half?.text}"`);
    if (!chapters.length) {
      // Javert déraillé: the book's title over its one chapter, headed again with the same words.
      const title = half.text.split(" | ")[1];
      if (bookHeadings.length !== 2 || bookHeadings[1].level !== 4 || bookHeadings[1].text !== title) throw new Error(`${ID}: ${where(list[p][1])} is headed ${bookHeadings.map((h) => h.text).join(" / ")}`);
      sections.push({ label: bookLabel, book: null, paragraphs: spacedParagraphs(bookPage.paragraphs) });
      p += 1;
      continue;
    }
    if (bookHeadings.length !== 1 || bookPage.paragraphs.length) throw new Error(`${ID}: ${where(list[p][1])} holds more than a half-title`);
    p += 1;
    for (const [c] of chapters.entries()) {
      const page = list[p][1];
      const headings = headingsOf(pages[p].html);
      const [number] = headings[0]?.text.split(" | ") ?? [];
      if (headings.length !== 1 || headings[0].level !== 4 || number !== ROMAN[c + 1] || read[p].headings[0]?.index !== 0) {
        throw new Error(`${ID}: ${where(page)} is headed ${headings.map((h) => h.text).join(" / ")}, not as chapter ${c + 1}`);
      }
      let paragraphs = read[p].paragraphs;
      const plate = plates.get(where(page));
      if (plate) {
        const at = paragraphs.length - plate.n;
        const caption = paragraphs.slice(at);
        const own = paragraphs.slice(0, at).map(({ text }) => wordsOf(text)).join("");
        const body = caption.slice(1).filter(({ text }) => !PLATE_PLACE.test(text) && !/^[A-ZÀ-Ý’ ]+$/u.test(text));
        if (caption[0].text !== plate.first || !body.length || body.some(({ text }) => !own.includes(wordsOf(text)))) {
          throw new Error(`${ID}: the plate's caption at the end of ${where(page)} is not as listed: ${JSON.stringify(caption.map(({ text }) => text.slice(0, 50)))}`);
        }
        paragraphs = paragraphs.slice(0, at);
        plate.met = true;
      }
      if (paragraphs.some(({ text }) => PLATE_PLACE.test(text))) throw new Error(`${ID}: a plate's caption in ${where(page)}`);
      paragraphs = corrected(paragraphs, where(page), met);
      const apart = SET_APART[where(page)] ?? [];
      if (apart.some((text) => paragraphs.filter((paragraph) => paragraph.text === text && paragraph.kind === "prose").length !== 1)) {
        throw new Error(`${ID}: the paragraphs set apart in ${where(page)} are not as listed`);
      }
      paragraphs = paragraphs.map((paragraph) => (apart.includes(paragraph.text) ? { ...paragraph, kind: "lines" } : paragraph));
      sections.push({ label: `${bookLabel}, chapitre ${ROMAN[c + 1]}`, book: null, paragraphs: spacedParagraphs(paragraphs) });
      p += 1;
    }
  }
  for (const [page, { met: found }] of plates) if (!found) throw new Error(`${ID}: no plate's caption in ${page}`);
  for (const [i, [page, from]] of ERRATA.entries()) if (met[i] !== 1) throw new Error(`${ID}: the erratum "${from}" is in ${page} ${met[i]} times, not once`);
  if (sections.some(({ paragraphs }) => !paragraphs.length)) throw new Error(`${ID}: an empty section`);
  carriedSections(sections, { id: ID, reopened: REOPENED });
  for (const [label, opening] of LONG_PERIODS) {
    const found = sections.find((section) => section.label === label)?.paragraphs.filter((paragraph) => paragraph.text.startsWith(opening.replace(/ — /g, " —\u00A0"))) ?? [];
    if (found.length !== 1 || !found[0].glued.includes(", —")) throw new Error(`${ID}: the period "${opening}" is not found once in ${label}`);
    found[0].glued = found[0].glued.replaceAll(", —", `, ${PAUSE}`);
  }
  return sections;
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Les Misérables",
  language: "fr",
  author: "Victor Hugo",
  category: "novels",
  yearLabel: "1862",
  description:
    "Du bagnard Jean Valjean, que la bonté de l'évêque Myriel arrache au mal, à Fantine, à Cosette qu'il élève, à Marius et aux barricades de juin 1832, sous la traque obstinée de l'inspecteur Javert.",
  books: [
    {
      title: TITLE,
      load: async (helpers) => {
        const pages = await ws.wsRenderedPages(helpers, pageList());
        // Every scan page the text is transcluded from is proofread or validated: the preface's on the main page, the
        // half-titles' and the chapters'.
        const scans = [...new Set([ws.scanPages(pages[0].html)[0], ...pages.slice(1).flatMap((page) => ws.scanPages(page.html))])];
        await ws.checkQuality(helpers, scans, { what: ID, name: `${ID}-quality` });
        return pages;
      },
      units: (pages, helpers) => {
        const units = sectionsOf(pages).flatMap(({ label, paragraphs }) => groupSection(paragraphs, helpers, { id: ID, section: label }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
