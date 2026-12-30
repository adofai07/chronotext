// Chéri, Colette (Arthème Fayard, 1920; Bernard Grasset, 1927).
//
// Source: French Wikisource, "Chéri" (ROOT, pinned at revision 14886879), whose table lists the twelve chapter pages
// (PAGES), each pinned to its revision and read as MediaWiki renders it (wsRenderedPages in
// scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module checks that the
// table lists those pages, in that order. The pages transclude the scan "Colette - Chéri, 1927.djvu", whose pages are
// all validated, proofread twice (checkQuality throws for any page below proofread); the headings and paragraphs taken
// are pinned by their digest (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails loudly.
//
// Edition: Bernard Grasset, Paris, 1927, a printing in Colette's lifetime of the novel Arthème Fayard first published
// in 1920. The validated transcription is chosen over Project Gutenberg #6484, which names no printing.
//
// What is taken: the twelve chapters, from "— Léa ! Donne-le-moi, ton collier de perles !" to "comme un évadé.". The
// print has no preface or dedication. Left out: the title pages, the table of contents (not part of the original
// work, as the page says) and Wikisource's header.
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs), since the rendering gives its no-break spaces as spaces; italics go; raised
// letters read inline ("Mme", "Mlle"), and a Roman numeral the transcription types in lower case under a style that
// sets it in capitals is read in capitals, as printed ("Louis XVI"). The transcription marks the print's misprints it
// corrects ({{corr}}, which renders the correction with the print's reading as its title). A correction of a reading
// that was French in no period (a dropped full stop or comma, a turned or doubled letter, a word that does not agree)
// is taken (MISPRINTS); one that changes a spelling the print's day used is not, and the print's reading stays
// (PRINTED: "arome", as the Académie spelled it until 1935). The module throws on a correction it has not decided.
// Measured against the scan: the transcription was collated word by word with the scan's own text layer, and every
// place where the text layer reads another real word was read on the page image ("entendît", "prît", "rendît", "nue",
// "d'importance"); each time the transcription has the print's word. Pages read whole (50, 78, 83, 156, 158, 179 and
// 184 of the print) differ from it nowhere, so ERRATA is empty.
//
// Lines set apart, as the print sets them: the salutation and the closing lines of Léa's letter to Charlotte Peloux
// (chapter VI), each a line of its own. Scene breaks: the wider space the print leaves between two paragraphs of a
// chapter (Wikisource's spacers) parts two scenes; the passage after it opens after a hard break (`breakBefore`), which
// no merge crosses. The space inside the letter, before its postscript, parts no scenes.
//
// Sections: "Chapitre I" to "Chapitre XII", as the print heads them with their numerals alone.
//
// Grouping: groupSection from madame-bovary.mjs, scene by scene: groupCut (scripts/lib/sources/long-sentences.mjs)
// groups as groupProse does after cutting each sentence longer than a card at its clauses, after a comma where no ; or
// : will do, and a fragment too short for a passage of its own joins a neighbour. The sentence rules are given the
// abbreviations the text uses (ABBREVIATIONS: M., Mme, Mlle), so that no passage ends on one. Nothing is left out: the
// module throws if anything would be. Each passage is then read back against the text, character by character, which
// proves that nothing is lost, repeated or changed, and gives it the text's own whitespace and no-break spaces. The
// only characters a passage may add are the guillemets grouping sets where it cuts a quotation, with their narrow
// no-break space, recorded as its `opens` and `closes`.
//
// The reader of these transcriptions (novelPages, novelSections, novelUnits) is exported for the other novels of Gide
// and Colette read from the same wiki in the same way: le-ble-en-herbe, claudine-a-l-ecole, la-porte-etroite,
// la-symphonie-pastorale and les-faux-monnayeurs. Their pages lay out the lines the print sets apart (a letter's
// salutation and signature, a date, an epigraph, verse) and the spaces it leaves between scenes in many ways, so the
// reader marks every block laid out apart before the text is read, reads each by its kind, and throws on any layout
// it does not know.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { isBreak, normalizeTitle, pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { corrected, PARAGRAPH } from "./la-bete-humaine.mjs";
import { BREAK, groupSection } from "./madame-bovary.mjs";

const ID = "cheri";
const TITLE = "Chéri";
const { checkQuality, pageLinks, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

// ── The novels of Gide and Colette on fr.wikisource (shared with the five works named above) ─────────────────────

/**
 * Private-use characters, set at the start of each block laid out apart before a page is read, and taken out again:
 * CENTRED (a centred line: a heading inside a chapter, a salutation, a short quotation), RIGHT (a line set to the
 * right: a signature, a date), INDENTED (a block set in from the left: a salutation, an epigraph and its source),
 * VERSE (each stanza of a poem), SPACE (the wider space the print leaves between two paragraphs) and DOTS (a row of
 * points across the page).
 */
const CENTRED = "\uE020";
const RIGHT = "\uE021";
const INDENTED = "\uE022";
const VERSE = "\uE023";
const SPACE = "\uE024";
const DOTS = "\uE025";
/** U+E026, set at the start of a paragraph the print sets in italics from its first word (a letter's, a journal's). */
const ITALIC = "\uE026";
const MARKS = /[\uE020-\uE026]/;
const LEADING_MARKS = /^[\uE020-\uE026]+/;
/** A paragraph that introduces what follows it (a letter, an entry), which no scene break parts it from. */
const INTRODUCES = /:$/;
/** The kinds of the lines set apart, by their mark. */
const LINE_MARKS = new Set([CENTRED, RIGHT, INDENTED]);

/** A style that lays a block out apart: aligned, indented, spaced, floated or shown as a table. */
const LAYOUT = /text-align|margin-left|padding-left|text-indent|float|padding-bottom|line-height|display|margin-top|margin:/;
/** The layout styles of the page's furniture: its header and its links to the chapters before and after. */
const FURNITURE_STYLES = new Set([
  "width:100%;padding-left:0px;padding-right:0px",
  "text-align:left;float:left;max-width:33%",
  "text-align:right;float:right;max-width:33%",
  "text-align:center;margin-left:25%;margin-right:25%",
]);

/** A rendered page's text, the transcluded scan pages, without the header before it (the whole page if it has none). */
const textOf = (html) => {
  const at = html.indexOf('class="prp-pages-output"');
  return at < 0 ? html : html.slice(html.lastIndexOf("<", at));
};

/**
 * The pages of a work as rendered from their pinned revisions, in the order of `pages` ([title, revid], each title in
 * full), after checking that the root's table (`root`, [title, revid], or null for a work on one page) lists them in
 * that order, and that every scan page they take is proofread or validated (checkQuality, its answers cached under
 * `${id}-quality`; `accept` names the scan pages below proofread that the module has looked at). Returns [root (or
 * null), ...pages].
 */
export async function novelPages(helpers, { id, root, pages, accept = [] }) {
  const wanted = [...(root ? [[root[1], root[0]]] : []), ...pages.map(([title, revid]) => [revid, title])];
  const rendered = await wsRenderedPages(helpers, wanted);
  const table = root ? rendered.shift() : null;
  if (table) {
    const listed = pageLinks(table.html).map(({ title }) => title);
    const titles = pages.map(([title]) => normalizeTitle(title));
    if (listed.join("|") !== titles.join("|")) throw new Error(`${id}: the table of "${root[0]}" lists ${listed.join(", ")}`);
  }
  await checkQuality(helpers, [...new Set(rendered.flatMap((page) => scanPages(page.html)))], { what: id, name: `${id}-quality`, accept });
  return [table, ...rendered];
}

/** A Roman numeral's value, or NaN for anything that is not one. */
function romanValue(numeral) {
  const upper = numeral.toUpperCase();
  if (!upper || !/^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(upper)) return NaN;
  const values = { M: 1000, D: 500, C: 100, L: 50, X: 10, V: 5, I: 1 };
  return [...upper].reduce((sum, ch, i, all) => sum + (values[all[i + 1]] > values[ch] ? -values[ch] : values[ch]), 0);
}

/** The spans of a page's HTML read as `prepared` says (corrections, capitals, hidden letters, bars). */
function spans(html, { id, page, misprints, printed, met, counts }) {
  const decide = (print, read) => {
    for (const [list, take] of [[misprints, read], [printed, print]]) {
      const entry = list.find(([p, r]) => p === print && r === read);
      if (entry) {
        met.set(entry, (met.get(entry) ?? 0) + 1);
        return take;
      }
    }
    throw new Error(`${id}: ${page} corrects the print's "${print}" to "${read}", which the module has not decided`);
  };
  let corrections = 0;
  const out = html
    .replace(/<span class="coquille" title="([^"]*)">([^<]*)<\/span>/g, (_, print, read) => {
      corrections += 1;
      return decide(decodeEntities(print), decodeEntities(read));
    })
    .replace(/<span (?:title="(\d+)" style="text-transform:uppercase;"|class="romain" title="(\d+)")>([^<]*)<\/span>/g, (_, a, b, numeral) => {
      if (romanValue(numeral) !== Number(a ?? b)) throw new Error(`${id}: ${page} sets "${numeral}" in capitals, which is not the numeral ${a ?? b}`);
      counts.numerals = (counts.numerals ?? 0) + 1;
      return numeral.toUpperCase();
    })
    .replace(/<span class="sc">([^<]*)<\/span>/g, (_, words) => {
      if (/\p{Lu}/u.test(decodeEntities(words))) return words;
      counts.smallCaps = (counts.smallCaps ?? 0) + 1;
      return words.toUpperCase();
    })
    .replace(/<span style="visibility:hidden; color:transparent;">((?:<h[23][^>]*>.*?<\/h[23]>)|x+|-+)<\/span>/g, (_, inner) => {
      counts.hidden = (counts.hidden ?? 0) + 1;
      return inner.startsWith("<h") ? inner : "";
    })
    // A fraction the transcription sets in MathML (a sum on the blackboard) reads as its figures with a slash, as
    // plain text writes one; a row of points spaced apart in spans, as points with spaces between them.
    .replace(/<math\b[^>]*>([\s\S]*?)<\/math>/g, (_, inner) => {
      counts.fractions = (counts.fractions ?? 0) + 1;
      const text = inner
        .replace(/<\/?(mrow|mstyle)[^>]*>/g, "")
        .replace(/<mfrac><mn>(\d+)<\/mn><mn>(\d+)<\/mn><\/mfrac>/g, "$1/$2")
        .replace(/<mo>([,.])<\/mo>/g, "$1 ");
      if (/<|>/.test(text)) throw new Error(`${id}: ${page} has a formula the module does not read: ${inner.slice(0, 80)}`);
      return text.trim();
    })
    .replace(/(?:<span style="padding-right:1em;">\.<\/span>)+/g, (run) => {
      counts.points = (counts.points ?? 0) + 1;
      return Array((run.match(/<span/g) ?? []).length).fill(".").join(" ");
    })
    // The horizontal bar some lines of dialogue are typed with is the print's dash.
    .replace(/\u2015/g, () => {
      counts.bars = (counts.bars ?? 0) + 1;
      return "—";
    });
  if (corrections !== (html.match(/class="coquille"/g) ?? []).length) throw new Error(`${id}: ${page} has a correction the module cannot read`);
  if (/visibility:hidden|text-transform|class="(sc|romain)"/.test(out)) throw new Error(`${id}: ${page} has a span in capitals or hidden that the module does not read`);
  return out;
}

/**
 * A rendered page's HTML, ready to read (`counts` gathers what was changed, for the work's checks):
 * - each correction the transcription marks (a span of class "coquille", the correction as its text and the print's
 *   reading as its title) set as the module decides it: the correction where it mends a misprint (`misprints`) and the
 *   print's reading where it changes what the print's day wrote (`printed`), each [print, correction, times], counted
 *   in `met`; a correction neither list names throws;
 * - a Roman numeral set in capitals by its style (a span "text-transform:uppercase", or of class "romain", whose title
 *   is the numeral's value) is read in capitals, as the print sets it (counts.numerals); a word in small capitals typed
 *   all in lower case is read in capitals (counts.smallCaps); one typed with its capitals stays as typed;
 * - the horizontal bar (U+2015) a line of dialogue is sometimes typed with is the print's dash (counts.bars);
 * - a fraction set in MathML reads as its figures and a slash ("3525/5712", counts.fractions), and a row of points the
 *   transcription spaces apart in spans as points with spaces between them (". . . .", counts.points);
 * - a span the transcription hides (visibility:hidden) is read as its text where it holds a heading, which it may
 *   hide, and left out where it holds letters that only pad a line (counts.hidden);
 * - a paragraph the wiki renders as preformatted text (a line of its source that opens with a space) is read as a
 *   paragraph (counts.pre);
 * - each block laid out apart is marked at its start (CENTRED, RIGHT, INDENTED, VERSE, SPACE, DOTS), and a block that
 *   only holds others (a poem's frame, a block in smaller type) is not; any other layout throws; a paragraph set in
 *   italics from its first word is marked ITALIC.
 */
function prepared(html, context) {
  let out = spans(textOf(html), context);
  const { id, page } = context;
  // A paragraph the wiki sets as preformatted text, where a line of its source opens with a space, is a paragraph.
  out = out.replace(/<pre>([\s\S]*?)<\/pre>/g, (_, inner) => {
    context.counts.pre = (context.counts.pre ?? 0) + 1;
    return `<p>${inner.replace(/\n/g, " ")}</p>`;
  });
  // A paragraph set in italics from its first word, after any guillemet or points that open it.
  out = out.replace(/<p>(?=\s*(?:«&#160;\s*)?(?:…\s*)?<i>)/g, `<p>${ITALIC}`);
  // A poem's stanzas, each a paragraph of lines.
  out = out.replace(/(<div[^>]*class="poem[^"]*"[^>]*>)([\s\S]*?)(<\/div>)/g, (_, open, inner, close) => `${open.replace(/ style="[^"]*"/, "")}${inner.replace(/<p>/g, `<p>${VERSE}`)}${close}`);
  // The spaces the print leaves, a row of points, and every other block by its layout.
  out = out
    .replace(/<div style="padding-bottom: ?([\d.]+)em;?"> <\/div>/g, (_, size) => `<div>${SPACE}${size}</div>`)
    .replace(/<div style="line-height:\d;"><br \/><\/div>/g, "")
    .replace(/<p class="no&#95;erreurs&#95;communes" style="[^"]*">/g, `<p>${DOTS}`)
    .replace(/<div style="position:relative;max-width:100%;margin-bottom: 0px;"> <div style="position:relative;"><div class="ws-pds-dots" style="[^"]*"><span style="[^"]*">&#160;<\/span> <\/div><\/div><\/div><div style="clear:right;"><\/div>/g, `<div>${DOTS}</div>`)
    .replace(/<(div|p)\b([^>]*)>/g, (tag, name, attrs) => {
      const style = /style="([^"]*)"/.exec(attrs)?.[1] ?? "";
      const cls = /class="([^"]*)"/.exec(attrs)?.[1] ?? "";
      if (FURNITURE_STYLES.has(style) || /position:absolute|display:none/.test(style) || /mw-empty-elt|ws-noexport|headertemplate|footertemplate/.test(cls)) return tag;
      // A block that only holds others: a poem's frame, a block in smaller type.
      if (cls === "ws-p" || /^display:table;/.test(style) || /^font-size:\d+%; line-height:normal;$/.test(style)) return `<${name}>`;
      if (cls === "center") return `<${name}>${CENTRED}`;
      if (/text-align:\s*center/.test(style)) return `<${name}>${CENTRED}`;
      if (/text-align:\s*right/.test(style)) return `<${name}>${RIGHT}`;
      if (/margin-left:\s*[\d.]+(em|%)|padding-left:\s*[\d.]+em/.test(style)) return `<${name}>${INDENTED}`;
      if (style === "text-indent:0") return `<${name}>`;
      if (LAYOUT.test(style)) throw new Error(`${id}: ${page} lays a block out as "${style}", which the module does not read`);
      return tag;
    });
  if (/<(center|table|pre|blockquote|ul|dl|dd|math)\b/.test(out.replace(/<ol class="references">[\s\S]*?<\/ol>/g, ""))) throw new Error(`${id}: ${page} has a block the module does not read`);
  return out;
}

/**
 * The work's sections, [{ label, paragraphs }] in reading order, from its rendered pages (`novelPages`), each paragraph
 * { text, kind, before } as madame-bovary.mjs's groupSection takes them, or its BREAK: "prose"; "lines", lines set
 * apart, each on a line of its own (a run of them is one paragraph); or "verse", a stanza. `before` is what parts it
 * from the paragraph before: " ", "\n" before lines set apart or verse and before the prose after them, "\n\n" for a
 * stanza after another. French spacing is set on every line.
 *
 * `spec`:
 * - `pages`, [title, revid, headings], in the order of the pages given: `headings`, the page's headings in order, each
 *   [heading, label], `label` the section it opens, or null for a heading that opens none (a part's, over its first
 *   chapter's), whose text (the part's epigraph) opens the next section; a page with no heading is [[null, label]];
 * - `front`, the lines the work takes from before its first heading (a dedication, an epigraph):
 *   [{ page, label, lines }], `page` the index in `pages` (or "root"), the lines as read (each a block of the page),
 *   made one section of lines set apart; `drop`, the blocks a page has that are not the work's (a half-title, the closing "FIN"): [page,
 *   text], each met once;
 * - `errata`, as la-bete-humaine.mjs's corrected takes them ([title, the transcription's words, the print's]), applied
 *   after the pin, so that the digest pins the transcription as it stands; `misprints` and `printed`, the corrections
 *   taken and refused (prepared), each met as many times as it says; `numerals`, `smallCaps`, `hidden`, `bars`,
 *   `fractions`, `points` and `pre`, how many of each prepared reads;
 * - `breaks`, how many scene breaks the work has (a space the print leaves between two paragraphs of prose, or an
 *   ornament), `breakSpace`, how wide (in em, as the transcription spaces it) a space must be to part two scenes, where
 *   the print sets letters apart with narrower ones, and `notBreaks`, the opening words of each paragraph of prose
 *   after a space that parts no scenes; a space next to lines set apart or verse never parts scenes; `entries`,
 *   { sections, date }, the sections that are a journal and the dates (a RegExp) set apart over its entries, each of
 *   which opens a scene (but the first, or one that follows other lines); `dots`, how a row of points is read ("break"
 *   or "line"), or how each is, in order, and `lineBreaks`, the opening words of each paragraph of prose whose line
 *   breaks the print keeps (its lines are read as lines set apart);
 * - `runOn`, how many paragraphs end inside a sentence that runs on into the lines set apart after them (a letter's
 *   last words and its signature), which they keep, each on a line of its own;
 * - `closings`, [opening words, times]: the paragraph (French spacing set) that ends inside quotations the print closes
 *   with one mark for two, or leaves open where the next paragraph carries the outer one on with its «, given that many
 *   closing marks (» with its narrow no-break space) at its end, as today's typography sets them;
 * - `sha256`, the digest of the pages' headings and paragraphs as read (textSha256 of [[headings, paragraphs], …]).
 */
export function novelSections(rendered, spec) {
  const { id, pages, front = [], drop = [], errata = [], misprints = [], printed = [], breaks = 0, breakSpace = 0, notBreaks = [], entries = null, dots = null, lineBreaks = [], closings = [], runOn = 0, sha256 } = spec;
  const [root, ...chapterPages] = rendered;
  if (chapterPages.length !== pages.length) throw new Error(`${id}: ${chapterPages.length} pages, not ${pages.length}`);
  const met = new Map();
  const counts = {};
  // The root page, typed on the page itself, whose front lines (a dedication, an epigraph) a work may take, its spans
  // read alike.
  const frontPage = root && front.some(({ page }) => page === "root") ? renderedText(spans(root.html, { id, page: "the root page", misprints, printed, met, counts })).paragraphs : null;
  const read = chapterPages.map((page, p) => renderedText(prepared(page.html, { id, page: pages[p][0], misprints, printed, met, counts })));
  pinned(
    [...(frontPage ? [frontPage] : []), ...read.map(({ headings, paragraphs }) => [headings.map(({ title }) => title), paragraphs])],
    sha256,
    `${id}: the Wikisource pages`,
  );
  for (const key of ["numerals", "smallCaps", "hidden", "bars", "fractions", "points", "pre"]) {
    if ((counts[key] ?? 0) !== (spec[key] ?? 0)) throw new Error(`${id}: ${counts[key] ?? 0} ${key} read, not ${spec[key] ?? 0}`);
  }
  for (const [list, what] of [[misprints, "misprint"], [printed, "printed reading"]]) {
    for (const entry of list) if ((met.get(entry) ?? 0) !== entry[2]) throw new Error(`${id}: the ${what} "${entry[0]}" → "${entry[1]}" is met ${met.get(entry) ?? 0} times, not ${entry[2]}`);
  }
  const fixed = new Set();
  const pagesRead = read.map((page, p) => ({ ...page, paragraphs: corrected(page.paragraphs, { id, page: pages[p][0], errata, met: fixed }) }));
  for (const erratum of errata) if (!fixed.has(erratum)) throw new Error(`${id}: the erratum "${erratum[1]}" is for ${erratum[0]}, which is not a page of the work`);

  const sections = [];
  // The front lines, each made a section of lines set apart; those on a page stand before its first heading.
  const before = pagesRead.map(({ headings, paragraphs }, p) => (pages[p][2][0]?.[0] === null ? [] : paragraphs.slice(0, headings[0]?.index ?? paragraphs.length)));
  for (const { page, label, lines } of front) {
    // The blocks of the page before its first heading, the spaces between them (a dedication's) left out.
    const isSpace = (text) => typeof text === "string" && text.startsWith(SPACE);
    if (page !== "root") before[page] = before[page].filter((text) => !isSpace(text));
    const source = page === "root" ? frontPage.filter((text) => !isSpace(text)) : before[page];
    const at = source.findIndex((_, i) => lines.every((line, k) => strip(source[i + k] ?? "") === line));
    if (at < 0) throw new Error(`${id}: the front lines "${lines[0]}" are not found`);
    if (page !== "root") before[page].splice(at, lines.length);
    const text = lines.map(frenchSpacing).join("\n");
    // Front lines under one label (an epigraph and a dedication) are one section, each run a block of lines.
    if (sections.at(-1)?.label === label) sections.at(-1).paragraphs.push({ text, kind: "lines", before: "\n" });
    else sections.push({ label, paragraphs: [{ text, kind: "lines", before: " " }] });
  }
  const dropped = new Set();
  /** A run of blocks without those `drop` names on page `p`. */
  const kept = (run, p) =>
    run.filter((text) => {
      const k = drop.findIndex(([page, words], j) => page === p && !dropped.has(j) && strip(text) === words);
      if (k >= 0) dropped.add(k);
      return k < 0;
    });
  const stats = { breaks: 0, notBreaks: new Set(), lineBreaks: new Set(), runOn: 0, dots: 0 };
  for (const [p, { headings, paragraphs, missingPages }] of pagesRead.entries()) {
    const [title, , expected] = pages[p];
    if (missingPages.length) throw new Error(`${id}: ${title} lacks ${missingPages.join(", ")}`);
    // A page with no heading of its own (the print runs its parts on without one) is one section, `expected` naming
    // it as [[null, label]].
    const unheaded = expected.length === 1 && expected[0][0] === null;
    if (unheaded ? headings.length : headings.map(({ title: heading }) => heading).join("|") !== expected.map(([heading]) => heading).join("|")) {
      throw new Error(`${id}: ${title} is headed ${headings.map(({ title: heading }) => `"${heading}"`).join(", ")}`);
    }
    if (unheaded) headings.push({ level: 0, title: null, index: 0 });
    const left = kept(before[p], p).filter((text) => strip(text));
    if (left.length) throw new Error(`${id}: text before the first heading of ${title}: "${strip(left[0]).slice(0, 60)}"`);
    // What stands under a heading that opens no section (a part's epigraph, under its title) opens the next section.
    let carried = [];
    for (const [h, [, label]] of expected.entries()) {
      const run = [...carried, ...kept(paragraphs.slice(headings[h].index, headings[h + 1]?.index ?? paragraphs.length), p)];
      if (label === null) {
        carried = run.filter((text) => typeof text !== "string" || strip(text));
        continue;
      }
      carried = [];
      sections.push({ label, paragraphs: shaped(run, { id, page: title, notBreaks, dots, lineBreaks, breakSpace, entries: entries?.sections.includes(label) ? entries.date : null, stats }) });
    }
    if (carried.length) throw new Error(`${id}: text under the last heading of ${title}, which opens no section`);
  }
  for (const [k, [page, words]] of drop.entries()) if (!dropped.has(k)) throw new Error(`${id}: "${words}" is not found in ${pages[page]?.[0]}`);
  // The quotations the print closes with one mark for two, or leaves open where the next paragraph carries the outer
  // one on: each paragraph `closings` names is given the closing marks it lacks at its end.
  for (const [words, times] of closings) {
    const found = sections.flatMap(({ paragraphs }) => paragraphs.filter((paragraph) => paragraph !== BREAK && paragraph.text.startsWith(words)));
    if (found.length !== 1) throw new Error(`${id}: ${found.length} paragraphs open with "${words}", not one`);
    found[0].text += "\u202F»".repeat(times);
  }
  if (stats.breaks !== breaks) throw new Error(`${id}: ${stats.breaks} scene breaks, not ${breaks}`);
  if (Array.isArray(dots) && stats.dots !== dots.length) throw new Error(`${id}: ${stats.dots} rows of points, not ${dots.length}`);
  if (stats.runOn !== runOn) throw new Error(`${id}: ${stats.runOn} paragraphs run on into the lines after them, not ${runOn}`);
  for (const words of notBreaks) if (!stats.notBreaks.has(words)) throw new Error(`${id}: no space parts "${words}" from the paragraph before`);
  for (const words of lineBreaks) if (!stats.lineBreaks.has(words)) throw new Error(`${id}: no paragraph "${words}" keeps its line breaks`);
  return sections;
}

/** A block's text without the marks prepared set at its start. */
const strip = (text) => (typeof text === "string" ? text.replace(LEADING_MARKS, "") : text);


/**
 * A section's blocks as paragraphs (see novelSections): the marks prepared set read, the spaces the print leaves
 * between two paragraphs of prose read as scene breaks (BREAK) but where `notBreaks` names the paragraph after one,
 * and the lines set apart and the stanzas each read as their kind.
 */
function shaped(blocks, { id, page, notBreaks, dots, lineBreaks, breakSpace, entries, stats }) {
  const items = [];
  for (const block of blocks) {
    if (isBreak(block)) {
      items.push({ kind: "break" });
      continue;
    }
    const allMarks = LEADING_MARKS.exec(block)?.[0] ?? "";
    // The block's text, without the space the layout leaves between the mark and its first word.
    const text = block.slice(allMarks.length).replace(/^ +/, "");
    if (MARKS.test(text)) throw new Error(`${id}: a block laid out apart inside a paragraph in ${page}: "${text.slice(0, 60)}"`);
    const italic = allMarks.includes(ITALIC);
    const marks = allMarks.replaceAll(ITALIC, "");
    const mark = marks.at(-1);
    if (mark === SPACE) {
      if (!/^\d+(\.\d+)?$/.test(text)) throw new Error(`${id}: text in a space in ${page}: "${text.slice(0, 60)}"`);
      items.push({ kind: "space", size: Number(text) });
      continue;
    }
    if (!text) {
      // A row of points the page draws as a rule, with no text.
      if (mark === DOTS && (Array.isArray(dots) ? dots[stats.dots++] : dots) === "break") items.push({ kind: "break" });
      else if (mark === DOTS) throw new Error(`${id}: a row of points in ${page}, which the work does not read`);
      continue;
    }
    // An ornament (asterisks, an asterism) the page centres parts two scenes, as one it does not.
    if (/^[\s*＊⁂]+$/u.test(text)) {
      items.push({ kind: "break" });
      continue;
    }
    if (mark === DOTS) {
      if (!/^[. ]+$/.test(text)) throw new Error(`${id}: a row of points with text in ${page}: "${text}"`);
      const as = Array.isArray(dots) ? dots[stats.dots++] : dots;
      if (as === "break") items.push({ kind: "break" });
      else if (as === "line") items.push({ kind: "lines", text: text.replace(/ +/g, " ").trim() });
      else throw new Error(`${id}: a row of points in ${page}, which the work does not read`);
      continue;
    }
    if (mark === VERSE) {
      items.push({ kind: "verse", text });
      continue;
    }
    if (LINE_MARKS.has(mark)) {
      items.push({ kind: "lines", text });
      continue;
    }
    if (text.includes("\n")) {
      const words = lineBreaks.find((w) => text.startsWith(w));
      if (!words) throw new Error(`${id}: a paragraph of several lines in ${page}: "${text.slice(0, 80)}"`);
      stats.lineBreaks.add(words);
      items.push({ kind: "lines", text });
      continue;
    }
    items.push({ kind: "prose", text, italic });
  }
  // A space between two paragraphs of prose parts two scenes, if it is as wide as `breakSpace` (in em); any other space
  // is layout. A date over an entry of a journal (`entries`) opens a scene. Neither parts a paragraph that ends on a
  // colon from what it introduces (a letter, a dated entry).
  const resolved = [];
  for (const [i, item] of items.entries()) {
    if (item.kind !== "space") {
      const last = resolved.at(-1);
      if (entries?.test(item.text ?? "") && item.kind === "lines" && last && last.kind !== "break" && last.kind !== "lines" && !INTRODUCES.test(last.text)) {
        resolved.push({ kind: "break" });
      }
      resolved.push(item);
      continue;
    }
    const before = resolved.at(-1);
    const after = items.slice(i + 1).find((next) => next.kind !== "space");
    if (before?.kind !== "prose" || after?.kind !== "prose" || item.size < breakSpace || INTRODUCES.test(before.text)) continue;
    const words = notBreaks.find((w) => after.text.startsWith(w));
    if (words) {
      stats.notBreaks.add(words);
      continue;
    }
    resolved.push({ kind: "break" });
  }
  const paragraphs = [];
  for (const item of resolved) {
    if (item.kind === "break") {
      if (!paragraphs.length || paragraphs.at(-1) === BREAK) throw new Error(`${id}: a scene break with no scene before it in ${page}`);
      stats.breaks += 1;
      paragraphs.push(BREAK);
      continue;
    }
    const text = frenchSpacing(item.text);
    const previous = paragraphs.at(-1);
    const last = previous && previous !== BREAK ? previous : null;
    if (item.kind === "lines" && last?.kind === "lines") {
      last.text += `\n${text}`;
      continue;
    }
    const before = item.kind === "prose" ? (last && last.kind !== "prose" ? "\n" : " ") : item.kind === "verse" && last?.kind === "verse" ? "\n\n" : "\n";
    paragraphs.push({ text, kind: item.kind, before, ...(item.italic ? { italic: true } : {}) });
  }
  if (paragraphs.at(-1) === BREAK) throw new Error(`${id}: ${page} ends on a scene break`);
  // A paragraph whose sentence runs on into the lines set apart after it (a letter's last words and its signature,
  // "Jusqu'à la fin je serai ton" / "Alissa.") keeps them, each on a line of its own, and the prose that carries the
  // sentence on after them, so that no passage ends between.
  for (let i = paragraphs.length - 2; i >= 0; i--) {
    const [first, next] = [paragraphs[i], paragraphs[i + 1]];
    if (first === BREAK || next === BREAK || first.kind !== "prose" || next.kind !== "lines" || !/\p{L}$/u.test(first.text)) continue;
    first.text += `\n${next.text}`;
    paragraphs.splice(i + 1, 1);
    // And the prose after the lines, where the sentence goes on after them (an inscription named in its sentence).
    const after = paragraphs[i + 1];
    if (after && after !== BREAK && after.kind === "prose" && /^\p{Ll}/u.test(after.text)) {
      first.text += `\n${after.text}`;
      paragraphs.splice(i + 1, 1);
    }
    stats.runOn += 1;
  }
  return paragraphs;
}

/** U+2060 WORD JOINER, between a stop and the space after it inside a quotation inside another, as madame-bovary.mjs's GLUE. */
const GLUE = "\u2060";

/**
 * A section's paragraphs with their quotations as the corpus reads them, as madame-bovary.mjs's carryQuotations reads
 * them (a paragraph or line that opens with « while a quotation is open carries it on, the mark becoming the guillemet
 * de suite; `closeBefore` and `openAt`; `glued` and `endsNested` for groupSection), with what the prints of Gide and
 * Colette add:
 *   - a letter's paragraphs after its first, which the print sets in italics and opens with no mark (La Porte étroite),
 *     carry its quotation on (`stats.letters`), and so does a paragraph `continues` names;
 *   - a speech the dash opens, which the print carries on into a paragraph of its own with the guillemet de suite
 *     ("» Depuis longtemps…", after a line Abel quotes), is open from that guillemet (`speeches`, the opening words of
 *     each such paragraph, which must then close it);
 *   - a paragraph or line inside a quotation whose « opens a quotation of its own rather than carrying the open one on
 *     (a letter that quotes its reader's words at a paragraph's start, a line of verse that opens a speech) is read so
 *     (`inner`, its opening words).
 * A quotation may run over a scene break (a journal read out, whose entries the print parts with a wider space), each
 * counted in `stats.quotedBreaks`, but must close by the section's end; anything else goes to `stats.faults`.
 */
function carryNovel(paragraphs, section, { continues, closeBefore, openAt, speeches, inner, stats }) {
  let depth = 0;
  let previous = null;
  const opening = (list, text) => list.find((words) => text.startsWith(words));
  for (const paragraph of paragraphs) {
    if (paragraph === BREAK) {
      // A quotation that runs over several scenes (a journal or a letter read out, whose entries the print parts with
      // a wider space) carries on into the next.
      if (depth !== 0) stats.quotedBreaks++;
      previous = null;
      continue;
    }
    const lines = paragraph.text.split("\n").map((line, i) => {
      let text = line;
      const close = i === 0 && depth > 0 && opening(closeBefore, text);
      if (close) {
        if (depth !== 1 || !previous) stats.faults.push(`${section}: no quotation to close before "${close}"`);
        previous.text += "\u202F»";
        previous.glued += "\u202F»";
        stats.closed.push(close);
        depth = 0;
      }
      const open = i === 0 && depth === 0 && opening(openAt, text);
      if (open) {
        text = `«\u202F${text}`;
        stats.opened.push(open);
      }
      let suite = depth > 0 && text.startsWith("»");
      const speech = i === 0 && depth === 0 && text.startsWith("»\u202F") && opening(speeches, text);
      if (speech) {
        stats.speeches.push(speech);
        depth = 1;
        suite = true;
      }
      const inside = depth > 0 && text.startsWith("«\u202F") && opening(inner, text);
      if (inside) stats.inner.push(inside);
      else if (depth > 0 && text.startsWith("«\u202F")) {
        stats.reopened++;
        text = `»${text.slice(1)}`;
        suite = true;
      } else if (depth > 0 && text.startsWith("—\u00A0«\u202F")) {
        stats.dashReopened++;
        text = `»\u202F—\u00A0${text.slice(4)}`;
        suite = true;
      } else if (depth > 0 && i === 0 && paragraph.kind === "prose" && !/^[»—]/.test(text)) {
        const allowed = opening(continues, text);
        if (allowed) stats.continued.add(allowed);
        else if (paragraph.italic) stats.letters++;
        else stats.faults.push(`${section}: narration inside a quotation: "${text.slice(0, 70)}"`);
      }
      let glued = "";
      for (const [k, ch] of [...text].entries()) {
        if (ch === "«") depth++;
        else if (ch === "»" && !(k === 0 && suite)) {
          if (depth === 0) stats.faults.push(`${section}: a closing mark with none open: "${text.slice(Math.max(0, k - 60), k + 1)}"`);
          depth = Math.max(0, depth - 1);
        }
        glued += ch === " " && depth >= 2 && /[.!?…][\u00A0\u202F]?[»”’)]*$/.test(glued) ? `${GLUE} ` : ch;
      }
      return { text, glued };
    });
    paragraph.text = lines.map((line) => line.text).join("\n");
    paragraph.glued = lines.map((line) => line.glued).join("\n");
    paragraph.endsNested = depth >= 2;
    previous = paragraph;
  }
  if (depth !== 0) stats.faults.push(`${section}: ends inside a quotation`);
}

/**
 * The sections as units { section, text, joinBefore?, opens?, closes?, breakBefore? }: their quotations carried
 * (carryNovel), then each section grouped scene by scene and read back against its text (madame-bovary.mjs's
 * groupSection), the sentence rules given the work's `abbreviations` (words that never end a sentence, in lower case
 * without their full stop). `quotations` holds what carryNovel must meet, each counted or met once: `reopened`
 * (guillemets de suite the print sets as «), `dashReopened`, `letters` (a letter's paragraphs carried on unmarked),
 * `quotedBreaks` (scene breaks inside a quotation),
 * and the opening words `continues`, `closeBefore`, `openAt`, `speeches` and `inner` name.
 */
export function novelUnits(sections, helpers, { id, abbreviations = [], quotations = {} }) {
  const { reopened = 0, dashReopened = 0, letters = 0, quotedBreaks = 0, continues = [], closeBefore = [], openAt = [], speeches = [], inner = [] } = quotations;
  const stats = { reopened: 0, dashReopened: 0, letters: 0, quotedBreaks: 0, faults: [], continued: new Set(), closed: [], opened: [], speeches: [], inner: [] };
  for (const { label, paragraphs } of sections) carryNovel(paragraphs, label, { continues, closeBefore, openAt, speeches, inner, stats });
  if (stats.faults.length) throw new Error(`${id}: quotations out of order:\n${stats.faults.join("\n")}`);
  for (const [key, wanted] of [["reopened", reopened], ["dashReopened", dashReopened], ["letters", letters], ["quotedBreaks", quotedBreaks]]) {
    if (stats[key] !== wanted) throw new Error(`${id}: ${stats[key]} ${key}, not ${wanted}`);
  }
  for (const words of continues) if (!stats.continued.has(words)) throw new Error(`${id}: no quotation is carried on by "${words}"`);
  for (const [list, done, what] of [[closeBefore, stats.closed, "closed before"], [openAt, stats.opened, "opened at"], [speeches, stats.speeches, "carried on into"], [inner, stats.inner, "opened inside another at"]]) {
    for (const words of list) {
      const times = done.filter((w) => w === words).length;
      if (times !== 1) throw new Error(`${id}: a quotation is ${what} "${words}" ${times} times, not once`);
    }
  }
  const words = new Set(abbreviations);
  const bound = {
    ...helpers,
    splitSentences: (text, options = {}) => helpers.splitSentences(text, { ...options, abbreviations: new Set([...(options.abbreviations ?? []), ...words]) }),
    groupProse: (paragraphs, options = {}) => helpers.groupProse(paragraphs, { ...options, sentences: { ...options.sentences, abbreviations: new Set([...(options.sentences?.abbreviations ?? []), ...words]) } }),
  };
  return sections.flatMap(({ label, paragraphs }) => groupSection(paragraphs, bound, { id, section: label }));
}

/** The abbreviations these texts use: M. (monsieur), MM., Mme, Mlle, St (saint), chap. */
export const NOVEL_ABBREVIATIONS = ["m", "mm", "mme", "mlle", "st", "chap"];

// ── Chéri ────────────────────────────────────────────────────────────────────────────────────────────────────────

/** The root page, whose table lists the chapter pages: [title, pinned revid]. */
export const ROOT = ["Chéri", 14886879];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
/** The chapter pages, in order: [title, pinned revid, headings]. */
export const PAGES = [14886881, 14886882, 14886883, 14886884, 14886885, 14886887, 14886888, 14886889, 14886890, 14886891, 14886892, 14886893].map((revid, i) => [
  `Chéri/${String(i + 1).padStart(2, "0")}`,
  revid,
  [[ROMAN[i], `Chapitre ${ROMAN[i]}`]],
]);
/** The SHA-256 of the pages' headings and paragraphs as read (see novelSections). */
const PARAGRAPHS_SHA256 = "3ddc62a374dca9d9854554791dabdb189efd3378ffb3b9d14f9aa9993a62c7aa";

/** The print's misprints the transcription corrects, each [print, correction, times], with the scan pages. */
export const MISPRINTS = [
  ["parce-", "parce", 1], // page 22
  ["", ".", 4], // pages 37, 59, 82, 194: a full stop the print drops
  ["va", "va,", 1], // page 61
  ["plus dit-il avec orgueil.,", "plus, dit-il avec orgueil.", 1], // page 70
  ["répondit", "répondît", 1], // page 74
  ["se", "ses", 1], // page 74
  ["te", "tu", 1], // page 96
  ["soufletta", "souffleta", 1], // page 96
  ["chrysantèmes", "chrysanthèmes", 1], // page 114
  ["", ",", 1], // page 148
  ["«", "»", 1], // page 158
  ["rookings", "rockings", 1], // page 164
  ["", "\u00A0»", 3], // pages 165, 186, 195: a closing guillemet the print drops
  ["inconsience", "inconscience", 1], // page 170
  ["entraînée", "entraînés", 1], // page 172
  ["uen", "une", 1], // page 177
  ["détachez", "détacher", 1], // page 183
  ["m’as tu", "m’as-tu", 1], // page 196
  ["Qu’est ce", "Qu’est-ce", 1], // page 197
  ["eut", "eût", 1], // page 203
  ["enthousisame", "enthousiasme", 1], // page 204
  ["là bas", "là-bas", 1], // page 215
  ["maintenent", "maintenant", 1], // page 219
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [
  ["arome", "arôme", 1], // page 158: the spelling of the Académie's dictionary until 1935
];
/** Where the transcription departs from the scan, each read on the page image: [title, the transcription's words, the print's]. */
export const ERRATA = [];

/**
 * The print's quotations, read in today's way (carriedSections in madame-bovary.mjs): Léa's thoughts, which the print
 * opens with « and leaves open where a reply or the narration breaks in, are closed at the end of their paragraph
 * (`closeBefore`, the opening words of the paragraph after); a reply that opens with its dash and that the print
 * closes with » before the narration goes on in its paragraph is opened with « (`openAt`); a paragraph of Léa's
 * thoughts that the print opens with « while the one before is still open carries it on (`reopened`).
 */
export const QUOTATIONS = {
  reopened: 6,
  closeBefore: ["—\u00A0Qu’est-ce que tu disais, petit\u202F?", "—\u00A0Qu’est-ce que tu as, ma Léa\u202F?", "Elle entendit, dans son souvenir récent", "Elle se leva pour aller sonner"],
  openAt: ["—\u00A0Mais si, ma Lolotte"],
};

/** The chapters as sections (see novelSections). */
export const sectionsOf = (rendered) =>
  novelSections(rendered, {
    id: ID,
    pages: PAGES,
    errata: ERRATA,
    misprints: MISPRINTS,
    printed: PRINTED,
    numerals: 2,
    hidden: 12,
    bars: 1,
    breaks: 15,
    sha256: PARAGRAPHS_SHA256,
  });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Chéri",
  language: "fr",
  author: "Colette",
  category: "novels",
  yearLabel: "1920",
  description: "Après six ans de liaison, Léa de Lonval, courtisane vieillissante, voit Chéri, le fils de son amie Charlotte Peloux, épouser la jeune Edmée, puis le renvoie à sa femme quand il revient à elle.",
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
