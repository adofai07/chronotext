// La Chartreuse de Parme, Stendhal (Ambroise Dupont, 1839).
//
// Source: French Wikisource, "La Chartreuse de Parme (édition Conquet, 1883)", the tables of its two volumes (TABLES,
// each checked to list the volume's pages in order) and its thirty text pages (PAGES: the edition's preface, Stendhal's
// Avertissement and the 28 chapters, one page each), each pinned to its revision and read as MediaWiki renders it
// (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the headings
// and paragraphs read are pinned by their digest (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page
// fails loudly. The pages transclude the scans "Stendhal - La chartreuse de Parme (Tome 1), 1883.djvu" and "(Tome 2),
// 1883.djvu", whose 835 pages they take are all validated, proofread twice; checkQuality throws for any below proofread.
//
// Edition: Librairie L. Conquet, Paris, 1883, two volumes illustrated with etchings by V. Foulquier, a "réimpression
// textuelle de l'édition originale" (Ambroise Dupont, 1839), as its title page says: Stendhal's published text, without
// the corrections he wrote into his own copy, which no edition of his lifetime printed. It is chosen for a validated
// transcription of a named printing of that text with no modern editor's work in it; Project Gutenberg's #796 names no
// edition, and the critical editions of the 1920s are their editors' (Martineau's is still protected in France). Eight
// random pages of the transcription were read against the scans (tome 1, pages 70, 160, 230 and 340 of the scan; tome 2,
// pages 50, 190, 320 and 420) and depart from the print in no word, accent or mark: the transcription sets an ellipsis
// for the print's run of dots ("N…", "ordre…") and accents the capitals the print leaves bare ("À la troisième"), as
// French typography sets them now. Each place where a page of the print turns between two of the transcription's
// paragraphs (but a line of dialogue), or inside one of them after a sentence's end, was read on the scans too
// (PAGE_TURNS).
//
// What is taken: Stendhal's Avertissement, with its date, and the 28 chapters, from "Le 15 mai 1796, le général
// Bonaparte" to "TO THE HAPPY FEW.". Left out: the edition's preface, by Francisque Sarcey (1883), which is not
// Stendhal's (its page is checked and dropped), the half-title over chapter I, the title pages and the tables, the
// etchings, and the footnotes (the corpus keeps no footnotes, the author's own included).
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs), since the rendering gives its no-break spaces as spaces. The transcription marks the
// print's misprints it corrects ({{corr}}, a span of class "coquille" whose title is the print's reading): a correction
// of a reading that was French in no period (a dropped, turned or doubled letter, a word that does not agree) is taken
// (MISPRINTS: "duchese", "n'en n'ayez", "Le duchesse"); one that changes the print's spelling or punctuation is refused
// and the print's reading stays (PRINTED: "Corrége", and the dash the transcription adds before a thought the print sets
// without one). The module throws on a correction it has not decided. The transcription's slips read on the scans are
// put right (ERRATA: the closing » of the archbishop's letter, which it drops, a hyphen typed for a dash, and a quotation
// mark left over from its italics), and so are the paragraphs it parts or runs on where a page turns (PAGE_TURNS). The words the print sets in small capitals and the
// transcription types in lower case are read in capitals, as the print shows them ("GRÂCE À LA BONTÉ DU PRINCE", "TO
// THE HAPPY FEW."); a Roman numeral set in capitals by its style is read so; a raised o is º ("1º", "nº 79"); and the
// dash the transcription types eight times as an en dash between words (a reply, an aside) is the em dash the print
// sets there.
//
// Lines set apart, as the print sets them: the Avertissement's date, the letters' closing lines and signatures (set
// right), the lines centred (the signals Fabrice reads in the night, "Ina pense a te.", the Italian line the abbé Blanès
// quotes, Cimarosa's air), and the verse (the lines of Ronsard that open chapter II, Petrarch's two lines, and La
// Fontaine's fable "Le Jardinier et son seigneur", read to the prince, with its moral as a second stanza): each is a
// line of its own, and the prose after them starts a line again. A long verse is cut only where a line ends.
//
// Quotations: the print opens each paragraph and closing line of a letter that runs over several with « again, in the
// old way; such a « carries the quotation on with the guillemet de suite instead (»), as French sets it now and as the
// corpus reads it (carriedSections in scripts/works/fr/madame-bovary.mjs; REOPENED counts them).
//
// Sections: "Avertissement", then "Chapitre I" to "Chapitre XXVIII", as the print heads them: it numbers the chapters
// through both volumes and sets no heading for the two books of the first edition.
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per section (the print has no scene breaks): each
// sentence longer than a card is cut at its clauses, a fragment too short for a passage of its own joins a neighbour,
// nothing of the novel is left out, and each passage is read back against the text, character by character.

import { decodeEntities } from "../../lib/html.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { normalizeTitle, pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { carriedSections, groupSection, roman } from "./madame-bovary.mjs";

const ID = "la-chartreuse-de-parme";
const TITLE = "La Chartreuse de Parme";
const { checkQuality, pageLinks, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

/** The work's pages on fr.wikisource, each a subpage of this one. */
const ROOT = "La Chartreuse de Parme (édition Conquet, 1883)";
/** The tables of the two volumes, each listing its pages: [subpage, pinned revid]. */
const TABLES = [
  ["Tome 1", 11531323],
  ["Tome 2", 13445326],
];
/** The text pages, in order: [subpage, pinned revid]. */
export const PAGES = [
  ["Tome 1/0.1", 11334242],
  ["Tome 1/0.2", 11334247],
  ["Tome 1/1", 11334453],
  ["Tome 1/2", 11335140],
  ["Tome 1/3", 11335141],
  ["Tome 1/4", 11354906],
  ["Tome 1/5", 11354902],
  ["Tome 1/6", 11360116],
  ["Tome 1/7", 11361509],
  ["Tome 1/8", 11369508],
  ["Tome 1/9", 11379036],
  ["Tome 1/10", 11379037],
  ["Tome 1/11", 11380278],
  ["Tome 1/12", 11394165],
  ["Tome 1/13", 11394166],
  ["Tome 2/14", 11396301],
  ["Tome 2/15", 11412919],
  ["Tome 2/16", 11417407],
  ["Tome 2/17", 11420369],
  ["Tome 2/18", 11431117],
  ["Tome 2/19", 11431118],
  ["Tome 2/20", 11435499],
  ["Tome 2/21", 11435511],
  ["Tome 2/22", 11453460],
  ["Tome 2/23", 11453461],
  ["Tome 2/24", 11461090],
  ["Tome 2/25", 11472660],
  ["Tome 2/26", 11472892],
  ["Tome 2/27", 11475010],
  ["Tome 2/28", 11475095],
];

/** U+E020 and U+E021 (private use), around the number of a block set apart while a page is read (see readPage). */
const PLACE_OPEN = "\uE020";
const PLACE_CLOSE = "\uE021";
const PLACEHOLDER = /^\uE020(\d+)\uE021$/;

/** A spacer: the wider space the print leaves around a letter or a verse. Holds no text. */
const SPACER = /^(padding-bottom: ?[\d.]+em;|line-height:\d+;)$/;
/** Blocks set apart from the prose: a line set right (a signature, a date) or centred, a verse, a fable's table. */
const APART = [
  /^text-align:right; margin-right:\d+em;$/,
  /^text-align:center;clear:both;(font-size:\d+%;|margin-top:\d+(\.\d+)?em;margin-bottom:\d+(\.\d+)?em;|margin-bottom:\d+(\.\d+)?em;)?$/,
  /^display:table; position:relative; margin:0 auto; width:auto;( font-size:\d+%;;)?$/,
  /^margin:0 auto; text-align:center; width:100%;$/,
];
/** Wrappers (read inside) and furniture (skipped whole). */
const WRAPPER = /class="(mw-content-ltr mw-parser-output|prp-pages-output)"|itemscope=""/;
const FURNITURE = /class="[^"]*\b(ws-noexport|references|mw-references-wrap|footertemplate)\b|id="(headertemplate|subheader|ws-data)"/;

/** The index just past the element whose opening tag starts at `start` (a balanced match of its tag). */
function elementEnd(html, start, tag) {
  const re = new RegExp(`<(/?)${tag}\\b[^>]*?(/?)>`, "g");
  re.lastIndex = start;
  let depth = 0;
  for (let m; (m = re.exec(html)); ) {
    if (m[2]) continue;
    depth += m[1] ? -1 : 1;
    if (depth === 0) return re.lastIndex;
  }
  throw new Error(`an unclosed <${tag}>`);
}

/** The inner HTML of the element `outer` (its opening and closing tags taken off). */
const innerOf = (outer) => outer.slice(outer.indexOf(">") + 1, outer.lastIndexOf("<"));

/** The paragraphs of a piece of HTML, read as renderedText reads a page. */
const paragraphsOf = (html) => renderedText(`<div class="mw-parser-output">${html}</div>`).paragraphs;

/** Counts one more of `key` in `stats`. */
const count = (stats, key, n = 1) => {
  stats[key] = (stats[key] ?? 0) + n;
};

/** Folds a text for comparison: letters and figures only, lower case, without accents. */
const fold = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");

/** A heading's text: its lines (a <div> or <br> inside it) parted by " | ", tags and entities gone, spaces collapsed. */
const headingText = (html) =>
  decodeEntities(
    html
      .replace(/<span id="[^"]*"><\/span>/g, "")
      .replace(/<(?:div|br)\b[^>]*>/g, " | ")
      .replace(/<[^>]+>/g, ""),
  )
    .replace(/\s+/g, " ")
    .replace(/(?:\s*\|\s*)+/g, " | ")
    .replace(/^\s*\|\s*|\s*\|\s*$/g, "")
    .trim()
    .normalize("NFC");

/**
 * A rendered page's HTML as the print reads, before its blocks are read: the transcription's slips put right (`errata`,
 * [page, the transcription's HTML, the print's, times], applied to the page they name); each correction it marks
 * ({{corr}}: a span of class "coquille", the correction as its text and the print's reading as its title) taken where
 * it mends a misprint (`misprints`) or refused where it changes the print's spelling or punctuation (`printed`), each
 * [print, correction, times], throwing on one neither names; the words set in small capitals and typed in lower case
 * ({{sc}}) read in capitals, as the print shows them; a Roman numeral set in capitals by its style read so, checked
 * against its value; a raised o read as º ("nº 79"); everything counted in `stats`.
 */
function prepared(html, { page, errata, misprints, printed, met, stats }) {
  let out = html;
  for (const [where, found, read, times] of errata) {
    if (where !== page) continue;
    const n = out.split(found).length - 1;
    if (n !== times) throw new Error(`the erratum "${found}" is met ${n} times in ${page}, not ${times}`);
    out = out.replaceAll(found, () => read);
    count(stats, "errata", n);
  }
  const decide = (print, read) => {
    for (const [list, take] of [[misprints, read], [printed, print]]) {
      const i = list.findIndex(([p, r]) => p === print && r === read);
      if (i >= 0) {
        met.set(list[i], (met.get(list[i]) ?? 0) + 1);
        return take;
      }
    }
    throw new Error(`${page} corrects the print's "${print}" to "${read}", which the module has not decided`);
  };
  out = out.replace(/<span class="coquille" title="([^"]*)">([^<]*)<\/span>/g, (_, print, read) => decide(decodeEntities(print), decodeEntities(read)));
  if (out.includes('class="coquille"')) throw new Error(`${page} has a correction the module cannot read`);
  // Small capitals, the innermost first.
  const SMALL_CAPS = '<span class="sc">';
  for (let at = out.lastIndexOf(SMALL_CAPS); at >= 0; at = at === 0 ? -1 : out.lastIndexOf(SMALL_CAPS, at - 1)) {
    const end = elementEnd(out, at, "span");
    const inner = innerOf(out.slice(at, end));
    let read = inner;
    if (!/\p{Lu}/u.test(decodeEntities(inner.replace(/<[^>]+>/g, "")))) {
      count(stats, "smallCaps");
      read = inner.replace(/<[^>]+>|&[#\w]+;|[^<&]+/g, (part) => (/^[<&]/.test(part) ? part : part.toUpperCase()));
    }
    out = out.slice(0, at) + read + out.slice(end);
  }
  out = out.replace(/<span (?:class="romain" title="(\d+)"|title="(\d+)" style="text-transform:uppercase;")>([^<]*)<\/span>/g, (_, a, b, numeral) => {
    const value = Number(a ?? b);
    if (roman(value) !== numeral.toUpperCase()) throw new Error(`${page}: "${numeral}" set as a numeral is not ${value}`);
    count(stats, "numerals");
    return numeral.toUpperCase();
  });
  out = out.replace(/<sup style="font-size:70%;?">o<\/sup>/g, () => {
    count(stats, "ordinals");
    return "º";
  });
  if (/<span [^>]*(text-transform|visibility|white-space:nowrap|class="sc")/.test(out)) throw new Error(`${page}: a span set in capitals, hidden or kept on one line that the module does not read`);
  return out;
}

/**
 * One rendered page as the module reads it: { headings: [{ level, text, index }], paragraphs: [{ text, kind }] } in
 * reading order (`index`, the number of paragraphs before the heading; `text`, its lines parted by " | "). Each block
 * the page lays out apart is read on its own: a spacer must hold nothing, and any other block set apart gives its
 * lines ("lines"). The paragraphs of the prose ("prose") are each one line. Throws on any layout it does not know.
 */
function readPage(html, { page, stats }) {
  const blocks = [];
  let out = "";
  let from = 0;
  const tag = /<(div|p|table|figure|center|blockquote|ul|ol|dl|pre|h[1-6])\b([^>]*)>/g;
  for (let m; (m = tag.exec(html)); ) {
    const [, name, attrs] = m;
    if (WRAPPER.test(attrs)) continue;
    const style = /style="([^"]*)"/.exec(attrs)?.[1];
    const cls = /class="([^"]*)"/.exec(attrs)?.[1];
    if (name === "p" && !style && (!cls || cls === "mw-empty-elt")) continue;
    const stop = elementEnd(html, m.index, name);
    // A heading is read as it is, furniture never.
    if (FURNITURE.test(attrs) || /^h\d$/.test(name)) {
      tag.lastIndex = stop;
      continue;
    }
    if (name === "figure") {
      if (/<figcaption>(?!<\/figcaption>)/.test(html.slice(m.index, stop))) throw new Error(`${page}: a caption under a picture`);
      tag.lastIndex = stop;
      continue;
    }
    const outer = html.slice(m.index, stop);
    let kind;
    if (name === "div" && style && SPACER.test(style)) {
      if (paragraphsOf(innerOf(outer)).length) throw new Error(`${page}: a spacer with text: "${outer.slice(0, 80)}"`);
      kind = "spacer";
    } else if (name === "div" && style && APART.some((re) => re.test(style))) kind = "lines";
    else throw new Error(`${page}: a block laid out as <${name}${attrs}>, which the module does not read`);
    out += html.slice(from, m.index);
    from = stop;
    tag.lastIndex = stop;
    if (kind === "spacer") {
      count(stats, "spacers");
      continue;
    }
    out += `<p>${PLACE_OPEN}${blocks.length}${PLACE_CLOSE}</p>`;
    blocks.push(outer);
  }
  out += html.slice(from);
  const read = renderedText(out);
  if (read.missingPages.length) throw new Error(`${page} lacks ${read.missingPages.join(", ")}`);
  const shown = [...out.matchAll(/<h([2-5])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((h) => ({ level: Number(h[1]), text: headingText(h[2]) }));
  if (shown.length !== read.headings.length || shown.some((h, i) => h.level !== read.headings[i].level || !fold(h.text).endsWith(fold(read.headings[i].title)))) {
    throw new Error(`${page}'s headings do not read as rendered: ${shown.map((h) => h.text).join(" / ")}`);
  }
  const paragraphs = [];
  const at = [];
  for (const text of read.paragraphs) {
    at.push(paragraphs.length);
    if (typeof text !== "string") throw new Error(`${page}: a scene break`);
    const place = PLACEHOLDER.exec(text);
    if (!place) {
      if (/[\uE020\uE021]/.test(text)) throw new Error(`${page}: a block set apart inside a paragraph: "${text.slice(0, 60)}"`);
      if (text.includes("\n")) throw new Error(`${page}: a paragraph of several lines: "${text.slice(0, 60)}"`);
      paragraphs.push({ text, kind: "prose" });
      continue;
    }
    // A block set apart may hold several stanzas (the fable and its moral), each a paragraph.
    const stanzas = paragraphsOf(innerOf(blocks[Number(place[1])]));
    if (!stanzas.length || stanzas.some((stanza) => typeof stanza !== "string")) throw new Error(`${page}: a block set apart reads as nothing: "${blocks[Number(place[1])].slice(0, 80)}"`);
    count(stats, "apart");
    count(stats, "stanzas", stanzas.length - 1);
    stanzas.forEach((text, k) => paragraphs.push({ text, kind: "lines", ...(k > 0 ? { stanza: true } : {}) }));
  }
  at.push(paragraphs.length);
  return { headings: shown.map((h, i) => ({ ...h, index: at[read.headings[i].index] })), paragraphs };
}

/**
 * A section's paragraphs as madame-bovary.mjs's groupSection takes them ({ text, kind, before }): French spacing set
 * line by line, a dash the transcription types as an en dash where it parts words (a reply, an aside) set as the em
 * dash the print has there (counted in `stats.dashes`), and `before`, what parts each from the one before: " " between
 * two paragraphs of prose, "\n" before a block set apart and before the prose after one, "\n\n" before a stanza after
 * another of the same block.
 */
function spaced(paragraphs, stats) {
  const out = [];
  for (const { text, kind, stanza } of paragraphs) {
    const dashed = text.replace(/(^|[ \n])–(?=[ \u00A0])/g, (_, before) => {
      count(stats, "dashes");
      return `${before}—`;
    });
    const previous = out.at(-1);
    const before = stanza ? "\n\n" : previous && (kind !== "prose" || previous.kind !== "prose") ? "\n" : " ";
    out.push({ text: frenchSpacing(dashed), kind, before });
  }
  return out;
}

/**
 * The transcription's departures from the print, each read on the scan the transcription is made from: [page, the
 * transcription's HTML, the print's, times].
 */
export const ERRATA = [
  // The archbishop's letter, which the print closes (tome 1, page 359 of the print).
  ["Tome 1/12", "daigné m’accorder.<div", "daigné m’accorder.&#160;»<div", 1],
  // The prince's reply, which the print opens with a dash, typed as a hyphen (tome 1, page 215).
  ["Tome 1/7", "<p>- Peste&#160;!", "<p>— Peste&#160;!", 1],
  // A quotation mark left over from the italics the transcription opens before the page turns ("en l’appelant
  // général.", tome 1, pages 127–128), which the print does not have.
  ["Tome 1/5", "en l’appelant '<b>", "en l’appelant <b>", 1],
];

/**
 * Where a page of the print turns, the transcription sometimes parts a paragraph the print runs on (the new page's
 * first line is not indented) or runs on a paragraph the print parts (it is): [subpage, tome, the scan's page, "join"
 * or "part"], each read on the scan. The transcription marks the turn with the page's number (a span of class pagenum
 * titled with the scan's page): a paragraph joined loses the paragraph break after it, a paragraph parted gains one.
 */
export const PAGE_TURNS = [
  ["Tome 1/3", 1, 107, "join"], // "Ah ! / nous sommes attaqués, se dit-il"
  ["Tome 1/11", 1, 339, "join"], // "La vieille femme ouvrit d’un grand sang-froid"
  ["Tome 2/15", 2, 41, "join"], // "Le brigadier qui les commandait"
  ["Tome 2/17", 2, 98, "part"], // "Il serait difficile de décrire le désespoir du pauvre ministre."
  ["Tome 2/20", 2, 172, "join"], // "Les seules représentations de Ludovic"
  ["Tome 2/20", 2, 174, "join"], // Clélia's letter: "Vous dites que vous avez de l’amitié pour moi"
  ["Tome 2/23", 2, 299, "join"], // "Notre souverain actuel n’est pas sûr"
  ["Tome 2/24", 2, 309, "join"], // "Ces figures-là n’imposaient guère au prince"
  ["Tome 2/26", 2, 373, "part"], // "— Ah çà, mon ami, parlons en hommes"
  ["Tome 2/26", 2, 378, "join"], // "Puis, se disant : et mes yeux ne te regarderont jamais"
  ["Tome 2/27", 2, 402, "join"], // "Fabrice avait fait annoncer"
];

/** The span that marks where the scan's page `n` of tome `tome` begins. */
const pageMark = (tome, n) => `title="Page:Stendhal - La chartreuse de Parme (Tome ${tome}), 1883.djvu/${n}"></span></span>`;

/** A page's HTML with its paragraphs joined or parted where a page of the print turns (PAGE_TURNS), counted in `stats`. */
function turned(html, page, stats) {
  let out = html;
  for (const [where, tome, n, how] of PAGE_TURNS) {
    if (where !== page) continue;
    const mark = pageMark(tome, n);
    const at = out.indexOf(mark);
    if (at < 0 || out.indexOf(mark, at + 1) >= 0) throw new Error(`${page}: the turn to page ${n} of tome ${tome} is not met once`);
    const after = at + mark.length;
    const rest = out.slice(after);
    if (how === "join") {
      const parting = /^\s*<\/p>\s*(<p>)?/.exec(rest);
      if (!parting) throw new Error(`${page}: no paragraph ends at the turn to page ${n} of tome ${tome}`);
      out = out.slice(0, after) + rest.slice(parting[0].length);
    } else {
      if (/^\s*<\/p>/.test(rest)) throw new Error(`${page}: a paragraph already ends at the turn to page ${n} of tome ${tome}`);
      out = `${out.slice(0, after)}</p><p>${rest}`;
    }
    count(stats, how === "join" ? "joined" : "parted");
  }
  return out;
}

/** The print's misprints the transcription corrects, each [print, correction, times], with the chapter. */
export const MISPRINTS = [
  ["deux", "d’eux", 1], // chapter II: "l’un d’eux, cousin de madame Pietranera"
  ["demi-cerle", "demi-cercle", 1], // chapter IV
  ["", "", 1], // chapter V: a correction of nothing, which changes nothing
  ["francaise", "française", 1], // chapter VI
  ["cordo n", "cordon", 1], // chapter VI
  ["duchese", "duchesse", 1], // chapter VI
  ["probament", "probablement", 1], // chapter VIII
  ["n’en n’ayez", "n’en ayez", 1], // chapter XI: "ils vous arrêteront, n’en ayez aucun doute"
  ["tentavive", "tentative", 1], // chapter XII
  ["Le", "La", 1], // chapter XIV: "La duchesse parlait assez lentement"
  ["occcupés", "occupés", 1], // chapter XVIII
  ["au", "aux", 1], // chapter XXII: "cent sequins aux pauvres de Sacca"
  [".", ",", 1], // chapter XXII: "disait le dernier vers du sonnet, j’aurais trouvé", the full stop before a word in lower case
  ["princese", "princesse", 1], // chapter XXIV
  ["Modone", "Madone", 1], // chapter XXV
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [
  ["Corrége", "Corrège", 1], // chapter XXIII: the period's spelling of the painter's name
  ["", "— ", 1], // chapter XXI: Clélia's "Grand Dieu !", which the print sets as a thought, with no dash
];

/** What the reading must meet: how many of each change and of each layout the pages hold (see prepared and readPage). */
const SPEC = { joined: 9, parted: 2, errata: 3, smallCaps: 2, numerals: 39, ordinals: 17, spacers: 89, apart: 15, stanzas: 1, dashes: 8 };
/** How many paragraphs and lines of a letter reopen with « a quotation still open, read as the guillemet de suite. */
const REOPENED = 20;
/** The SHA-256 of the pages' headings and paragraphs as readPage reads them (textSha256 of [[headings, [[kind, text], …]], …]). */
const PARAGRAPHS_SHA256 = "d71d6d5918ddc9d8c0ec9f8ff5f82970d30871c279d13b29ca24f75cb7ce4e03";

/** The preface of the 1883 edition, its heading and its signature, and the half-title over chapter I after it. */
const PREFACE = { heading: "PRÉFACE", signature: "Francisque Sarcey.", halfTitle: "LA | CHARTREUSE DE PARME" };

/**
 * The work as sections [{ label, paragraphs }] in reading order, each paragraph { text, kind, before } (see spaced),
 * from the rendered pages in the order of PAGES: the Avertissement, then chapters I to XXVIII. The first page, the
 * edition's preface and the half-title, is checked and left out.
 */
export function sectionsOf(pages) {
  if (pages.length !== PAGES.length) throw new Error(`${ID}: ${pages.length} pages, not ${PAGES.length}`);
  const stats = {};
  const met = new Map();
  const read = pages.map((page, p) => {
    const where = PAGES[p][0];
    try {
      return readPage(prepared(turned(page.html, where, stats), { page: where, errata: ERRATA, misprints: MISPRINTS, printed: PRINTED, met, stats }), { page: where, stats });
    } catch (error) {
      throw new Error(`${ID}: ${error.message}`);
    }
  });
  pinned(
    read.map(({ headings, paragraphs }) => [headings.map(({ text }) => text), paragraphs.map(({ text, kind }) => [kind, text])]),
    PARAGRAPHS_SHA256,
    `${ID}: the Wikisource pages`,
  );
  for (const [list, what] of [[MISPRINTS, "misprint"], [PRINTED, "printed reading"]]) {
    for (const entry of list) if ((met.get(entry) ?? 0) !== entry[2]) throw new Error(`${ID}: the ${what} "${entry[0]}" → "${entry[1]}" is met ${met.get(entry) ?? 0} times, not ${entry[2]}`);
  }
  const [preface, ...rest] = read;
  const shownPreface = preface.headings.map(({ text }) => text);
  if (shownPreface.join(" / ") !== `${PREFACE.heading} / ${PREFACE.halfTitle}` || preface.paragraphs.at(-1)?.text !== PREFACE.signature || preface.headings[1].index !== preface.paragraphs.length) {
    throw new Error(`${ID}: the first page is not the edition's preface and the half-title: ${shownPreface.join(" / ")}`);
  }
  const sections = rest.map(({ headings, paragraphs }, i) => {
    const where = PAGES[i + 1][0];
    if (headings.length !== 1 || headings[0].index !== 0) throw new Error(`${ID}: ${where} has ${headings.length} headings, or text before its heading`);
    const [{ text }] = headings;
    let label;
    if (i === 0) {
      if (text !== "AVERTISSEMENT") throw new Error(`${ID}: ${where} is headed "${text}"`);
      label = "Avertissement";
    } else {
      if (text !== roman(i)) throw new Error(`${ID}: ${where} is headed "${text}", not chapter ${roman(i)}`);
      label = `Chapitre ${text}`;
    }
    return { label, paragraphs: spaced(paragraphs, stats) };
  });
  for (const key of new Set([...Object.keys(SPEC), ...Object.keys(stats)])) {
    if ((stats[key] ?? 0) !== (SPEC[key] ?? 0)) throw new Error(`${ID}: ${stats[key] ?? 0} ${key}, not ${SPEC[key] ?? 0}`);
  }
  return keepLines(carriedSections(sections, { id: ID, reopened: REOPENED }));
}

/**
 * U+2060 WORD JOINER, set after a ; or : inside a line of verse in the text grouping reads (`glued`), which is the mark
 * madame-bovary.mjs's grouping reads as no clause's end and takes out again: a long verse (the fable) is then cut where
 * a line ends on its clause, never inside a line ("— Çà, déjeunons, dit-il ; vos poulets sont-ils tendres ?").
 */
const JOINER = "\u2060";

/** The sections with the clause marks inside a line of a block of several lines kept from cuts (JOINER). */
function keepLines(sections) {
  for (const { paragraphs } of sections) {
    for (const paragraph of paragraphs) {
      if (paragraph.kind !== "lines" || !paragraph.text.includes("\n")) continue;
      paragraph.glued = paragraph.glued
        .split("\n")
        .map((line) => line.replace(/([;:])(?= \S)/g, (_, mark) => `${mark}${JOINER}`))
        .join("\n");
    }
  }
  return sections;
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Charterhouse of Parma",
  language: "fr",
  author: "Stendhal",
  category: "novels",
  yearLabel: "1839",
  description:
    "Fabrice del Dongo erre à Waterloo sans comprendre la bataille, puis, protégé à la cour de Parme par sa tante la duchesse Sanseverina et le comte Mosca, s'éprend dans la tour Farnèse de Clélia Conti, la fille de son geôlier.",
  books: [
    {
      title: TITLE,
      load: async (helpers) => {
        const rendered = await wsRenderedPages(helpers, [...TABLES, ...PAGES].map(([page, revid]) => [revid, `${ROOT}/${page}`]));
        for (const [i, [table]] of TABLES.entries()) {
          const listed = pageLinks(rendered[i].html).map(({ title }) => title);
          const wanted = PAGES.filter(([page]) => page.startsWith(`${table}/`)).map(([page]) => normalizeTitle(`${ROOT}/${page}`));
          if (listed.join("|") !== wanted.join("|")) throw new Error(`${ID}: the table of ${table} lists ${listed.join(", ")}`);
        }
        const pages = rendered.slice(TABLES.length);
        // Every scan page the text pages are transcluded from is proofread or validated.
        await checkQuality(helpers, [...new Set(pages.flatMap((page) => scanPages(page.html)))], { what: ID, name: `${ID}-quality` });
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
