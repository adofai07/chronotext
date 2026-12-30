// Le Mystère de la chambre jaune, Gaston Leroux (L'Illustration, 1907; Pierre Lafitte, 1908).
//
// Source: French Wikisource, "Le Mystère de la chambre jaune (Édition Lafitte 1910)" (ROOT, pinned at revision
// 16096657), whose table lists the novel's twenty-nine chapter pages, one page per chapter (PAGES), each pinned to its
// revision and read as MediaWiki renders it (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as
// .cache/web/fr/ws/parse-<revid>.json); the module checks that the table lists those pages, in that order. The pages
// transclude the scan "Leroux - Le Mystère de la chambre jaune, 1910.djvu" (Wikimedia Commons), whose 437 pages of text
// are all validated, proofread twice, and so is page 11, the dedication, which the root page sets out (checkQuality
// throws for any page below proofread); the headings and paragraphs taken are pinned by their digest
// (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails loudly.
//
// Edition: Pierre Lafitte, Paris, 1910, "Les Aventures extraordinaires de Joseph Rouletabille, reporter", a printing of
// the novel in Leroux's lifetime from the text of the first edition in book form (Lafitte, January 1908, after the
// serial in L'Illustration, 7 September to 30 November 1907). It is the one complete transcription proofread against
// its scan: the one Wikisource dates 1907 (Lafitte, with Simont's pictures) is not proofread, the 1932 one is
// posthumous, and Project Gutenberg #13765 names no printing. A validated page is not always the scan's text, so the
// transcription was read against the page images. Chapters I to III (scan pages 13 to 57, about 10,000 words) were
// read in full: there the transcription follows another text than the print in some twenty-five places (a word added
// or changed, "toujours rouge" for the print's "souvent rouge", "de ne publier jamais" for "de publier jamais"; a comma
// or a colon; a capital), each put right here (ERRATA). In the rest of the novel some twenty-five pages were read in
// full or in part (65, 107, 113, 120, 184, 188, 190, 208, 243, 246 to 248, 255, 300, 302, 344, 355, 391, 402, 410,
// 423, 433, 446 and 458, about 5,000 words), and the whole text was compared word by word with the scan's own OCR text,
// each word one has and the other lacks, beyond the OCR's garbled words and lines read out of order, looked up on the
// page image: together they found six more departures (a dialogue's dash, a colon, three guillemets, the letter of a
// decorated initial), all put right, and so is a "<" the transcription types before a word on page 402 ("« <justice »").
// Mended misprints of the print ("celà" for cela) and accents on capitals are the transcription's way and are not
// counted.
//
// What is taken: Leroux's dedication to Robert Charvay ("Dédicace", its five lines as the page sets them) and the
// twenty-nine chapters, from "Ce n'est pas sans une certaine émotion" to "Peut-être, un jour… un jour, peut-être… fit
// Rouletabille. / Et il poussa un gros soupir.". Left out: the series title and the title page, the publisher's
// imprint, the table of contents, Leroux's footnotes (the catalog leaves out footnotes, the author's own included), and
// the two plans of the Glandier (scan pages 85 and 230) with the numbered legends set under them, which explain the
// drawings and mean nothing without them; the text's own words for a plan stay ("je soumets au lecteur (page 73)").
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), since the rendering gives its no-break spaces as
// spaces. Italics go, raised letters read inline ("Mlle", "Mme", "Me", "Cie"), a raised o after a figure is the ordinal
// sign ("1º", "2º", "3º"), and Roman numerals the transcription sets in small capitals ("xiv" before a raised e) read
// in capitals, as printed. The transcription types the print's dash as a horizontal bar in places (―), read as the dash
// (—). The decorated initial of each chapter is a picture whose letter is its alt text, read as that letter ("C" + "e
// n'est pas"). Words the transcription types and hides to keep a line's layout (a burnt note's missing words,
// "presbytère … rien perdu … charme, ni le jar… de son éclat.", which the print leaves blank; the dedication's indent)
// are left out, as the print has them. The sum "2 + 2 = 4", set as a formula, is read as the print sets it. The
// transcription marks the print's misprints it corrects ({{corr}}, the correction as its text and the print's reading
// as its title); a correction of a reading that was French in no period (a dropped, doubled or turned letter, a word
// that does not agree, a stop missing or wrong) is taken (MISPRINTS: "étange", "gouttellettes", "d'un glace"), and one
// that changes a spelling or a form the print's day used is not, so the print's reading stays (PRINTED: "reviser",
// "Henri Robert", and "(page 73)", the print's reference to its plan, which the transcription rewrote as "voir
// ci-dessous"). The module throws on a correction it has not decided. The transcription's accents on capitals stay ("À
// ce moment" where the print sets "A ce moment"), as French typography sets them now.
//
// Quotations: Leroux quotes words and thoughts inside narration and speech at every turn, and the print closes two
// quotations, one inside the other, with one mark, and leaves a quotation opened inside a paragraph open at the
// paragraph's end; each gets its own closing mark where the quotation ends (QUOTES, each looked up in the text and,
// where in doubt, on the scan). The print opens each paragraph of a quotation that runs over several (the Matin's
// article, Rouletabille's account) with a «, in the old way: each such mark becomes the » that carries a quotation on
// (the guillemet de suite), as French sets it now and as the corpus reads it (REOPENED counts them). A reply that runs
// on over several paragraphs sets » at the head of each paragraph after the first, its dash opening no quotation; the
// first such » is set as « (QUOTES), so that the run is a quotation that closes where the print closes it.
//
// Lines set apart, as the print sets them (SET_APART): the dedication's lines; the lines that head the extracts of
// Rouletabille's notebook ("Extrait du carnet de Joseph Rouletabille.") and the clerk's narration; the burnt note; and
// the signature and date that close two entries of the notebook. Each is a line of its own, and the prose after it
// starts a line again. A row of asterisms (⁂) or of dots parts two scenes of a chapter: no passage runs across it, and
// the passage after it opens after a hard break (`breakBefore`), which no merge crosses (reviewable in
// scripts/lib/review.mjs).
//
// Sections: the dedication ("Dédicace"), then each chapter by its number and its title in the sentence case of the
// table of contents, as the catalog cites a novel whose chapters have titles ("Chapitre I. Où l'on commence à ne pas
// comprendre"); the module checks each title against the table and against the heading over the chapter, whose words it
// follows where the two differ (the heading's "« Maintenant, il va falloir manger du saignant »", "Joseph Rouletabille
// est impatiemment attendu", where the table has no comma and "Où Joseph Rouletabille …").
//
// Grouping: groupSection from madame-bovary.mjs, chapter by chapter and scene by scene: groupCut
// (scripts/lib/sources/long-sentences.mjs) groups as groupProse does after cutting each sentence longer than a card at
// its clauses, after a comma where no ; or : will do, and a fragment too short for a passage of its own joins a
// neighbour. Nothing is left out: the module throws if anything would be. Each passage is then read back against the
// text, character by character, which proves that nothing is lost, repeated or changed, and gives it the text's own
// whitespace and no-break spaces. The only characters a passage may add are the guillemets grouping sets where it cuts
// a quotation, with their narrow no-break space, recorded as its `opens` and `closes`. Besides the language's forms of
// address (M., Mme, Mlle, Me), the label "Demande." that heads the interrogation's first question ends no sentence
// (ABBREVIATIONS), so that it stays with its question; the later labels, "D." and "R.", are initials to the sentence
// rules.
//
// The reader of these Lafitte transcriptions (lafittePages, lafitteSections, lafitteUnits, lafitteGrouped) is exported
// for arsene-lupin-gentleman-cambrioleur, read from the same wiki in the same way.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { BREAK as WS_BREAK, normalizeTitle, pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { BREAK, carriedSections, groupSection } from "./madame-bovary.mjs";

const ID = "le-mystere-de-la-chambre-jaune";
const TITLE = "Le Mystère de la chambre jaune";
const { checkQuality, pageLinks, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

// ── The Lafitte transcriptions of fr.wikisource (shared with arsene-lupin-gentleman-cambrioleur) ─────────────────

/**
 * U+E011 (private use), set at the start of each block the print sets apart from the prose (a centred line, a line set
 * flush right or indented, a poem's lines) before a page is read, and taken out again; the module names each such
 * block (`setApart`) and how it is read.
 */
const APART = "\uE011";
/** U+E012 (private use), for a row of dots that parts two scenes, read as a scene break. */
const DOTS = "\uE012";
/** Roman numerals to thirty. */
export const ROMAN = Array.from({ length: 30 }, (_, i) => {
  const n = i + 1;
  return ["", "X", "XX", "XXX"][Math.floor(n / 10)] + ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"][n % 10];
});

/** The layout of the page's furniture (its header and footer), which renderedText leaves out. */
const FURNITURE = /^(?:width:100%;padding-left:0px;padding-right:0px|text-align:(?:left|right);float:(?:left|right);max-width:\d+%|text-align:center;margin-left:25%;margin-right:25%|display:none;speak:none|margin-bottom:1\.5em|clear:both)$/;
/** Styles that change nothing read: spacing, empty spacers, a rule, raised letters, a decorated initial, small type. */
const HARMLESS = [
  /^padding-bottom: ?[\d.]+em;?$/,
  /^line-height:\d+;$/,
  /^clear:both;margin:\d+em auto ;border-top-width:1px;border-top-style:solid;width:\d+em;height:0;page-break-before:avoid$/,
  /^font-size:70%;?$/,
  /^font-size:0; line-height:0; display:block$/,
  /^text-indent:0; display: block; font-size: 3em; line-height: 1em; float: left; margin: 0em \.1em 0em 0em;$/,
  /^display:block;position:relative;float:left;margin:0;margin-left:0;margin-right:\.25em;top:0;left:0;min-width:[\d.]+em;height:[\d.]+em;overflow:hidden;$/,
  /^display:block;position:absolute;margin:0 auto;top:;left:0;min-width:1\.25em;height:1\.25em;overflow:hidden;font-family:serif;font-style:normal;font-weight:bold;font-variant:normal;font-size:[\d.]+em;line-height:1\.25;text-indent:0;vertical-align:top;text-align:center;$/,
  /^text-transform:uppercase;$/,
  /^border-bottom:0 none;(?: font-size: 120%;)?margin: [\d.]+em 0em;$/,
  /^$/,
];
/** A block the print sets apart: a centred line, a line set flush right or indented. */
const APART_STYLE = /^(?:text-align:(?:center|right)|margin-left:\d+em)[^"]*$/;
/** A row of asterisms, which renderedText reads as a scene break. */
const ORNAMENT_BLOCK = /<div style="text-align:center; font-size:\d+%;">⁂<\/div>/g;
/** A row of dots set across the line: a scene break. */
const DOTS_ROW = /<p class="no&#95;erreurs&#95;communes" style="display:block; text-indent:0; width:100%; margin:0 auto; text-align-last:justify; white-space:nowrap; overflow:hidden;">(?:\. )+<\/p>/g;
/** A decorated initial set as a picture, whose alt text is its letter. */
const INITIAL_PICTURE = /<span class="dropinitial"[^>]*><span typeof="mw:File"><a [^>]*><img alt="(\p{Lu})"[^>]*\/><\/a><\/span> <\/span>/gu;
/** Words typed and hidden to hold a line's layout. */
const HIDDEN = /<span style="visibility:hidden; color:transparent;">[^<]*<\/span>/g;
/** A picture with its caption, and the legend set under a plan. */
const FIGURE = /<figure [^>]*>[\s\S]*?<\/figure>/g;
const LEGEND = /<div class="ws-p" style="font-size:90%;">(?:<p class="mw-empty-elt">\s*<\/p>)?(?:<p>[\s\S]*?<\/p>\s*)+<\/div>/g;
/** A formula (MathML). */
const MATH = /<math [^>]*>[\s\S]*?<\/math>/g;

/**
 * The pages of a work as rendered from their pinned revisions, { root, chapters }, after checking that the root's table
 * lists the chapter pages in order (its other links, such as a picture's, aside), and that every scan page they take,
 * and any `more` (the root's own, which it renders without their numbers), is proofread or validated (checkQuality,
 * its answers cached under `${id}-quality`).
 */
export async function lafittePages(helpers, { id, root, pages, more = [] }) {
  const [table, ...chapters] = await wsRenderedPages(helpers, [[root[1], root[0]], ...pages.map(([page, revid]) => [revid, `${root[0]}/${page}`])]);
  const prefix = `${normalizeTitle(root[0])}/`;
  const listed = pageLinks(table.html).map(({ title }) => title).filter((title) => title.startsWith(prefix));
  const wanted = pages.map(([page]) => normalizeTitle(`${root[0]}/${page}`));
  if (listed.join("|") !== wanted.join("|")) throw new Error(`${id}: the table of "${root[0]}" lists ${listed.join(", ")}`);
  await checkQuality(helpers, [...new Set([...chapters.flatMap((page) => scanPages(page.html)), ...more])], { what: id, name: `${id}-quality` });
  return { root: table, chapters };
}

/**
 * A rendered page's HTML, ready to read, with what it met counted in `met`: each correction the transcription marks
 * (a span of class "coquille", the correction as its text and the print's reading as its title) set as the module
 * decides it, the correction where it mends a misprint (`misprints`) and the print's reading where it changes the
 * print's spelling (`printed`), each [print, correction, times]; the decorated initial set as a picture read as its
 * letter; the words hidden for layout, the pictures and the plans' legends, left out; a formula read as `math` gives
 * it ([formula's text, reading]); a raised o after a figure or an n read as º, and Roman numerals in small capitals in
 * capitals; each block set apart marked at its start (APART), each row of dots marked as a scene break (DOTS). Throws
 * on a correction neither list names, and on a style it does not know.
 */
function prepared(html, { id, page, misprints, printed, math, met }) {
  /** A correction's text with its entities decoded and its no-break spaces as spaces, as renderedText reads them. */
  const plain = (text) => decodeEntities(text).replace(/[\u00A0\u202F]/g, " ");
  const count = (key, n = 1) => met.set(key, (met.get(key) ?? 0) + n);
  const decide = (print, read) => {
    for (const [list, take] of [[misprints, read], [printed, print]]) {
      const entry = list.find(([p, r]) => p === print && r === read);
      if (entry) {
        count(entry);
        return take;
      }
    }
    throw new Error(`${id}: ${page} corrects the print's "${print}" to "${read}", which the module has not decided`);
  };
  let out = html
    .replace(/<span class="coquille" title="([^"]*)">([^<]*)<\/span>/g, (_, print, read) => decide(plain(print), plain(read)))
    .replace(INITIAL_PICTURE, (_, letter) => {
      count("initials");
      return letter;
    })
    .replace(HIDDEN, () => {
      count("hidden");
      return "";
    })
    .replace(LEGEND, () => {
      count("legends");
      return "";
    })
    .replace(FIGURE, () => {
      count("figures");
      return "";
    })
    .replace(MATH, (formula) => {
      const text = decodeEntities(formula.replace(/<[^>]+>/g, ""));
      const entry = math.find(([t]) => t === text);
      if (!entry) throw new Error(`${id}: ${page} has a formula "${text}" the module does not read`);
      count(entry);
      return entry[1];
    })
    .replace(/(\d|<abbr class="abbr" title="numéro">n)<sup style="font-size:70%;?">o<\/sup>/g, "$1º")
    .replace(/<span class="romain" title="\d+">([ivxlc]+)<\/span>/g, (_, numeral) => numeral.toUpperCase())
    .replace(DOTS_ROW, () => {
      count("dots");
      return `<p>${DOTS}</p>`;
    })
    .replace(/<div class="poem">\s*<p>/g, () => {
      count("poems");
      return `<div class="poem"><p>${APART}`;
    })
    .replace(/<div style="([^"]*)">(?!⁂<\/div>)/g, (tag, style) => (APART_STYLE.test(style) && !FURNITURE.test(style) ? `${tag}${APART}` : tag));
  if (/class="coquille"/.test(out)) throw new Error(`${id}: ${page} has a correction the module cannot read`);
  if (/class="dropinitial"/.test(out)) throw new Error(`${id}: ${page} has a decorated initial the module cannot read`);
  if (/class="romain"/.test(out)) throw new Error(`${id}: ${page} has a numeral the module cannot read`);
  const body = out.slice(Math.max(0, out.indexOf('class="prp-pages-output"')));
  for (const [, style] of body.replace(ORNAMENT_BLOCK, "").matchAll(/style="([^"]*)"/g)) {
    if (FURNITURE.test(style) || HARMLESS.some((re) => re.test(style)) || APART_STYLE.test(style)) continue;
    throw new Error(`${id}: ${page} lays text out as "${style}", which the module does not read`);
  }
  if (/<(table|pre|blockquote|ul|dl|center)\b/.test(body.replace(/<ol class="references">[\s\S]*?<\/ol>/g, ""))) throw new Error(`${id}: ${page} has a block the module does not read`);
  return out;
}

/**
 * The work's sections as [{ label, book, paragraphs }] in reading order, from the rendered chapter pages (in the order
 * of `pages`), each paragraph { text, kind, before } as madame-bovary.mjs's groupSection takes them, or its BREAK:
 * "prose"; "lines", a block set apart (each line a line of its own); `before`, what parts it from the one before: " ",
 * or "\n" for a block set apart or the prose after one. French spacing is set.
 *
 * `spec`:
 * - `pages`, [subpage, revid, { label, book, heading }], one page per section: its label and book, and the heading over
 *   it (compared by its letters and figures alone, in capitals and without accents, as the print sets it in
 *   capitals), or null for a page with none;
 * - `misprints` and `printed`, the corrections taken and refused (prepared), each met as many times as it says;
 * - `math`, the formulas and how each is read, each met once;
 * - `setApart`, [first line, kind, times]: how each block set apart is read, "lines" (a line of its own) or "prose"
 *   (a paragraph, its lines joined), as many times as it says; `end`, the line set apart that closes the print and is
 *   not the work's ("FIN"), or null;
 * - `errata`, [subpage, printed, read, times], applied to a page's paragraphs as read, before French spacing;
 * - `counts`, how many decorated initials, hidden words, figures, legends, rows of dots and poems the pages have,
 *   and how many horizontal bars (U+2015) the transcription types for the print's dash (`bars`, read as —), and
 *   `breaks`, how many scene breaks;
 * - `sha256`, the digest of the pages' headings and paragraphs as read (textSha256 of [[headings, paragraphs], …]).
 */
export function lafitteSections(chapterPages, spec) {
  const { id, pages, misprints = [], printed = [], math = [], setApart = [], end = null, errata = [], counts = {}, breaks = 0, sha256 } = spec;
  if (chapterPages.length !== pages.length) throw new Error(`${id}: ${chapterPages.length} pages, not ${pages.length}`);
  const met = new Map();
  const read = chapterPages.map((page, p) => renderedText(prepared(page.html, { id, page: pages[p][0], misprints, printed, math, met })));
  pinned(
    read.map(({ headings, paragraphs }) => [headings.map(({ title }) => title), paragraphs.map((p) => (p === WS_BREAK ? "⁂" : p))]),
    sha256,
    `${id}: the Wikisource pages`,
  );
  for (const [list, what] of [[misprints, "misprint"], [printed, "printed reading"]]) {
    for (const entry of list) if ((met.get(entry) ?? 0) !== entry[2]) throw new Error(`${id}: the ${what} "${entry[0]}" → "${entry[1]}" is met ${met.get(entry) ?? 0} times, not ${entry[2]}`);
  }
  for (const entry of math) if (met.get(entry) !== 1) throw new Error(`${id}: the formula "${entry[0]}" is met ${met.get(entry) ?? 0} times`);
  for (const key of ["initials", "hidden", "figures", "legends", "dots", "poems"]) {
    if ((met.get(key) ?? 0) !== (counts[key] ?? 0)) throw new Error(`${id}: ${met.get(key) ?? 0} ${key}, not ${counts[key] ?? 0}`);
  }
  const apartMet = new Map();
  const errataMet = new Map();
  const sections = [];
  let found = 0;
  let bars = 0;
  for (const [p, { headings, paragraphs, missingPages }] of read.entries()) {
    const [page, , { label, book = null, heading }] = pages[p];
    if (missingPages.length) throw new Error(`${id}: ${page} lacks ${missingPages.join(", ")}`);
    const squeeze = (text) => text.normalize("NFD").replace(/[^\p{L}\p{N}]/gu, "").toUpperCase();
    const titles = headings.map(({ title }) => squeeze(title));
    if (heading === null ? titles.length : titles.join("|") !== squeeze(heading)) throw new Error(`${id}: ${page} is headed "${headings.map(({ title }) => title).join(" / ")}"`);
    if (headings.some(({ index }) => index !== 0)) throw new Error(`${id}: text before a heading in ${page}`);
    const texts = [...paragraphs];
    if (p === read.length - 1 && end !== null) {
      if (texts.at(-1) !== `${APART}${end}`) throw new Error(`${id}: the text does not end on "${end}"`);
      texts.pop();
    }
    const out = [];
    for (const raw of texts) {
      if (raw === WS_BREAK || raw === DOTS) {
        if (!out.length || out.at(-1) === BREAK) throw new Error(`${id}: a scene break with no scene before it in ${page}`);
        out.push(BREAK);
        found += 1;
        continue;
      }
      let text = raw;
      bars += (text.match(/\u2015/g) ?? []).length;
      text = text.replaceAll("\u2015", "—");
      for (const entry of errata) {
        if (entry[0] !== page || !text.includes(entry[1])) continue;
        errataMet.set(entry, (errataMet.get(entry) ?? 0) + text.split(entry[1]).length - 1);
        text = text.replaceAll(entry[1], entry[2]);
      }
      const apart = text.startsWith(APART);
      if (apart) text = text.slice(APART.length);
      if (/[\uE011\uE012]/.test(text)) throw new Error(`${id}: a block set apart inside a paragraph in ${page}: "${text.slice(0, 60)}"`);
      let kind = "prose";
      if (apart) {
        const entry = setApart.find(([first]) => text.split("\n")[0] === first);
        if (!entry) throw new Error(`${id}: a block set apart in ${page} the module does not name: "${text.slice(0, 60)}"`);
        apartMet.set(entry, (apartMet.get(entry) ?? 0) + 1);
        kind = entry[1];
        if (kind === "prose") text = text.replace(/\n/g, " ");
        else if (kind !== "lines") throw new Error(`${id}: a block set apart as "${kind}"`);
      } else if (text.includes("\n")) throw new Error(`${id}: a paragraph of several lines in ${page}: "${text.slice(0, 60)}"`);
      const spaced = frenchSpacing(text);
      const previous = out.findLast((paragraph) => paragraph !== BREAK);
      const before = kind === "lines" || (previous && previous.kind !== "prose" && out.at(-1) !== BREAK) ? "\n" : " ";
      out.push({ text: spaced, kind, before });
    }
    if (out.at(-1) === BREAK) throw new Error(`${id}: ${page} ends on a scene break`);
    sections.push({ label: frenchSpacing(label), book, paragraphs: out });
  }
  if (found !== breaks) throw new Error(`${id}: ${found} scene breaks, not ${breaks}`);
  if (bars !== (counts.bars ?? 0)) throw new Error(`${id}: ${bars} horizontal bars for dashes, not ${counts.bars ?? 0}`);
  for (const entry of setApart) if ((apartMet.get(entry) ?? 0) !== entry[2]) throw new Error(`${id}: the block set apart "${entry[0]}" is met ${apartMet.get(entry) ?? 0} times, not ${entry[2]}`);
  for (const entry of errata) if ((errataMet.get(entry) ?? 0) !== entry[3]) throw new Error(`${id}: the erratum "${entry[1]}" in ${entry[0]} is met ${errataMet.get(entry) ?? 0} times, not ${entry[3]}`);
  return sections;
}

/**
 * The sections as units { section, text, joinBefore?, opens?, closes?, breakBefore? } (with `book` where the work has
 * several): their quotations read (carriedSections, which throws on any quotation the text leaves open, and unless
 * `reopened` paragraphs carry one on with the guillemet de suite), then each section grouped and read back against its
 * text (groupSection). `abbreviations` (lower case) are words of the work after which a full stop ends no sentence,
 * besides the language's own (M., Mme, Mlle, St, chap. …), given to every grouping and sentence split.
 */
export function lafitteUnits(sections, helpers, { id, reopened, dashReopened = 0, continues = [], closeBefore = [], openAt = [], abbreviations = [] }) {
  carriedSections(sections, { id, reopened, dashReopened, continues, closeBefore, openAt });
  return lafitteGrouped(sections, helpers, { id, abbreviations });
}

/** lafitteUnits for sections whose quotations are already read (carriedSections), as a work in several books reads them all at once. */
export function lafitteGrouped(sections, helpers, { id, abbreviations = [] }) {
  const words = new Set(abbreviations);
  const bound = words.size
    ? {
        ...helpers,
        groupProse: (paragraphs, options = {}) => helpers.groupProse(paragraphs, { ...options, sentences: { abbreviations: words, ...options.sentences } }),
        splitSentences: (text, options = {}) => helpers.splitSentences(text, { abbreviations: words, ...options }),
      }
    : helpers;
  return sections.flatMap(({ label, book, paragraphs }) =>
    groupSection(paragraphs, bound, { id, section: label }).map((unit) => (book === null ? unit : { book, ...unit })),
  );
}

// ── Le Mystère de la chambre jaune ─────────────────────────────────────────────────────────────────────────────────

/** The root page, whose table lists the chapter pages: [title, pinned revid]. */
const ROOT = ["Le Mystère de la chambre jaune (Édition Lafitte 1910)", 16096657];
/** The scan page of the dedication, which the root page sets out without its number. */
const DEDICATION_PAGE = "Page:Leroux - Le Mystère de la chambre jaune, 1910.djvu/11";
/** The dedication's lines, as the root page reads (its hidden words left out) and as the scan prints them. */
export const DEDICATION = ["À Robert CHARVAY", "Souvenir reconnaissant des débuts", "du jeune Rouletabille.", "Affectueusement,", "Gaston LEROUX"];
/**
 * The chapters' titles, in the table of contents' sentence case and in the words of the heading over each, and each
 * chapter page's pinned revision.
 */
export const CHAPTERS = [
  ["Où l’on commence à ne pas comprendre", 16021240],
  ["Où apparaît pour la première fois Joseph Rouletabille", 16025021],
  ["« Un homme a passé comme une ombre à travers les volets »", 16028369],
  ["« Au sein d’une nature sauvage »", 16031748],
  ["Où Joseph Rouletabille adresse à M. Robert Darzac une phrase qui produit son petit effet", 16032126],
  ["Au fond de la chênaie", 16034622],
  ["Où Rouletabille part en expédition sous le lit", 16039971],
  ["Le juge d’instruction interroge Mlle Stangerson", 16040271],
  ["Reporter et policier", 16046540],
  ["« Maintenant, il va falloir manger du saignant »", 16055159],
  ["Où Frédéric Larsan explique comment l’assassin a pu sortir de la Chambre Jaune", 16056021],
  ["La canne de Frédéric Larsan", 16058898],
  ["« Le presbytère n’a rien perdu de son charme ni le jardin de son éclat »", 16059491],
  ["« J’attends l’assassin, ce soir »", 16059498],
  ["Traquenard", 16059506],
  ["Étrange phénomène de dissociation de la matière", 16059515],
  ["La galerie inexplicable", 16059527],
  ["Rouletabille a dessiné un cercle entre les deux bosses de son front", 16059539],
  ["Rouletabille m’offre à déjeuner à l’auberge du « Donjon »", 16059891],
  ["Un geste de Mlle Stangerson", 16060142],
  ["À l’affût", 16060148],
  ["Le cadavre incroyable", 16060158],
  ["La double piste", 16060167],
  ["Rouletabille connaît les deux moitiés de l’assassin", 16060173],
  ["Rouletabille part en voyage", 16060177],
  ["Joseph Rouletabille est impatiemment attendu", 16060184],
  ["Joseph Rouletabille apparaît dans toute sa gloire", 16060192],
  ["Où il est prouvé qu’on ne pense pas toujours à tout", 16060198],
  ["Le mystère de Mlle Stangerson", 16060203],
];
/** The titles as the table of contents gives them, where its words are not the heading's: chapter → title. */
const TABLE_TITLES = new Map([
  [10, "« Maintenant il va falloir manger du saignant »"],
  [11, "Où Frédéric Larsan explique comment l’assassin a pu sortir de la « Chambre Jaune »"],
  [14, "« J’attends l’assassin ce soir »"],
  [26, "Où Joseph Rouletabille est impatiemment attendu"],
  [27, "Où Joseph Rouletabille apparaît dans toute sa gloire"],
]);
/** The section of the dedication, and each chapter's: "Chapitre I. Où l’on commence à ne pas comprendre". */
export const LABELS = ["Dédicace", ...CHAPTERS.map(([title], i) => `Chapitre ${ROMAN[i]}. ${title}`)];
/** The chapter pages, in order: [subpage, revid]. */
export const PAGES = CHAPTERS.map(([, revid], i) => [ROMAN[i], revid]);
/** The SHA-256 of the pages' headings and paragraphs as read (see lafitteSections). */
const PARAGRAPHS_SHA256 = "bc0d0f2202ed9bf8b8d5f29b5306fa571cca4f247b20acb99afbc0fe132855c7";

/** The print's misprints the transcription corrects, each [print, correction, times], with the scan page. */
export const MISPRINTS = [
  [".", "", 2], // pages 69 and 441: a full stop after a chapter's heading
  ["étange", "étrange", 1], // page 74
  ["", ".", 2], // pages 76 and 328: a sentence's stop left out
  ["d’un", "d’une", 1], // page 100: "le reflet d’un glace"
  ["gouttellettes", "gouttelettes", 1], // page 101
  ["asquiesça", "acquiesça", 1], // page 110
  ["..", "…", 3], // pages 110, 113 and 434: two dots for the three of words left out
  [",", ".", 1], // page 126: a comma that ends a chapter
  ["cranienne", "crânienne", 1], // page 129
  ["flottait", "flottaient", 1], // page 133: "sur laquelle flottait encore quelques pauvres feuilles"
  ["toussotta", "toussota", 1], // page 169
  ["prévevenus", "prévenus", 1], // page 187
  ["fais-là", "fais là", 1], // page 241: "Qu’est-ce que je fais-là ?"
  [".", ", ", 2], // pages 265 and 382: a full stop before the clause that carries the sentence on
  ["Sherlok", "Sherlock", 1], // page 281
  ["entièrerement", "entièrement", 1], // page 289
  ["mécontement", "mécontentement", 1], // page 290
  ["kilomêtres", "kilomètres", 1], // page 363
  ["..,", "…,", 1], // page 363
  ["Rouletabillle", "Rouletabille", 1], // page 364
  ["laisser", "laissé", 1], // page 371: "de s’être laisser aveugler"
  ["connaisons", "connaissons", 1], // page 377
  ["nécesssité", "nécessité", 1], // page 387
  [".", ",", 1], // page 392: "que c’était lui. maintenant, qui commandait"
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [
  ["page 73", "voir ci-dessous", 1], // page 84: the print's reference to the plan on its page 73
  ["Henri Robert", "Henri-Robert", 1], // page 385: the advocate's name as the print sets it
  ["reviser", "réviser", 1], // page 439: the spelling of the print's day (the Académie's of 1878)
];
/**
 * The transcription's departures from the print, read on the scan and put right: [subpage, transcription, print,
 * times], with the scan page. Chapters I to III were read against the page images in full; the rest of the novel at
 * sampled pages and wherever the scan's own OCR text disagreed with the transcription in a word.
 */
export const ERRATA = [
  ["I", "désespérer de ne publier jamais", "désespérer de publier jamais", 1], // page 13
  ["I", "de la « Chambre Jaune », génératrice", "de la « Chambre jaune », génératrice", 1], // page 13
  ["I", "du monde entier, au lendemain du drame", "du monde entier au lendemain du drame", 1], // page 15
  ["I", "à l’académie des sciences", "à l’Académie des sciences", 1], // page 16
  ["I", "la Dissociation de la Matière", "la Dissociation de la matière", 1], // page 16
  ["I", "Mais, hélas ! Elle était fermée", "Mais, hélas ! elle était fermée", 1], // page 19
  ["I", "« Au secours !… Au secours ! » Et", "« Au secours !… Au secours !… » Et", 1], // page 19
  ["I", "sorti du pavillon, courant comme", "sorti du pavillon courant comme", 1], // page 20
  ["I", "nous lui aurions fait un mauvais parti", "nous lui aurions fait mauvais parti", 1], // page 22
  ["I", "phrase : « il faudra bien croire au diable", "phrase : « Il faudra bien croire au diable", 1], // page 27
  ["I", "« le cri de la Bête du Bon Dieu »", "« le cri de la Bête du bon Dieu »", 1], // page 27
  ["I", "« La Chambre Jaune, la Bête du Bon Dieu,", "« La Chambre Jaune, la bête du bon Dieu,", 1], // page 27
  ["II", "— Tiens ! Voilà ce « sacré »", "— Tiens ! voilà ce « sacré »", 1], // page 30
  ["II", "Il était toujours rouge comme une tomate", "Il était souvent rouge comme une tomate", 1], // page 30
  ["II", "au médecin légiste attaché", "au médecin-légiste attaché", 1], // page 31
  ["II", "Avocats, criminels et journalistes", "Avocats criminels et journalistes", 1], // page 32
  ["II", "n’est-ce pas ? Avec lesquels", "n’est-ce pas ? avec lesquels", 1], // page 34
  ["II", "Jeune homme ! Fit-il, sur un ton dont je n’essaierai point", "Jeune homme ! fit-il, sur un ton dont je n’essayerai point", 1], // page 35
  ["II", "jeune homme… vous êtes avocat", "jeune homme… Vous êtes avocat", 1], // page 35
  ["II", "logique que le revolver a servi à", "logique que le revolver ait servi à", 1], // page 37
  ["II", "Stangerson… Après avoir vainement", "Stangerson… après avoir vainement", 1], // page 37
  ["II", "sorti de la « Chambre Jaune » !", "sorti de la « Chambre Jaune ! »", 1], // page 38
  ["II", "le mouchoir vulgaire et les traces", "le mouchoir vulgaire, et les traces", 1], // page 39
  ["III", "l’honneur de parler c’est à", "l’honneur de parler : c’est à", 1], // page 44
  ["III", "la main rouge une main rouge d’homme", "la main rouge — une main rouge d’homme", 1], // page 54
  ["XI", "je ne pus retenir un cri « Stangerson", "je ne pus retenir un cri : « Stangerson", 1], // page 184
  ["XV", "à toutes les issues possibles", "à toutes les issues possibles ».", 1], // page 255
  ["XVIII", "Mous nous quittâmes", "Nous nous quittâmes", 1], // page 279: the decorated initial's letter
  ["XXVII", "il « doit être passé avant", "il « doit » être passé avant", 1], // page 423
  ["XXVII", "Si, m’sieur, il le savait, puisque je le lui", "— Si, m’sieur, il le savait, puisque je le lui", 1], // page 402
  ["XXVII", "« <justice »", "« justice »", 1], // page 402: a "<" typed before the word
  ["XXIX", "« une créature d’un autre monde que nous", "« une créature d’un autre monde », que nous", 1], // page 458
];
/**
 * The quotation marks the print leaves out, set in its own manner: [subpage, text, text with the mark, times], with the
 * scan page. The print closes two quotations, one inside the other, with one mark, and leaves a quotation opened
 * inside a paragraph open at the paragraph's end; each gets its own closing mark, where the quotation ends.
 */
export const QUOTES = [
  ["I", "« Bête du Bon Dieu ! » Monsieur", "« Bête du Bon Dieu ! » » Monsieur", 1], // page 18
  ["I", "comme dit le père Jacques ! »", "comme dit le père Jacques ! » »", 1], // page 27
  ["II", "« Rouletabille ! » — As-tu vu", "« Rouletabille ! » « — As-tu vu", 1], // page 30
  ["III", "et l’on n’y trouve pas l’assassin !", "et l’on n’y trouve pas l’assassin ! »", 1], // page 48
  ["III", "Il faudra que je me renseigne.", "Il faudra que je me renseigne. »", 1], // page 49
  ["VII", "ni au verrou !…", "ni au verrou !… »", 1],
  ["X", "que je ne te voie pas !", "que je ne te voie pas ! »", 1],
  ["XI", "dans la « Chambre Jaune… »", "dans la « Chambre Jaune… » »", 1],
  ["XI", "M. A. T. H. S. N. ! L’employé", "M. A. T. H. S. N. ! » L’employé", 1], // page 184
  ["XI", "de l’assassin de la « Chambre Jaune ! »", "de l’assassin de la « Chambre Jaune ! » »", 1],
  ["XII", "le soir même du crime, vers huit heures.", "le soir même du crime, vers huit heures. »", 1],
  ["XIII", "« parfum de la dame en noir ? » Qu’il vous", "« parfum de la dame en noir ? » » Qu’il vous", 1],
  ["XIII", "comme si vous étiez le maître, monsieur, mais oubliez la soirée de l’Élysée.", "comme si vous étiez le maître, monsieur, mais oubliez la soirée de l’Élysée. »", 1],
  ["XIII", "dans la nuit du 24 au 25 !… Il a répondu", "dans la nuit du 24 au 25 !… » Il a répondu", 1],
  ["XV", "dont je ne l’ai pas encore vue sortir.", "dont je ne l’ai pas encore vue sortir. »", 1], // page 243
  ["XV", "« Il n’est pas là ! — « Qui ? »", "« Il n’est pas là ! » — « Qui ? »", 1], // page 247
  ["XV", "qui la séparent de son assassin ?", "qui la séparent de son assassin ? »", 1], // page 248
  ["XIX", "« qu’Arthur Rance avait coutume de venir au château.", "« qu’Arthur Rance avait coutume de venir au château. »", 1],
  ["XIX", "» Pourquoi ce « maintenant » ?", "« Pourquoi ce « maintenant » ?", 1],
  ["XIX", "« Pourquoi ? « — Parce que", "« Pourquoi ? » — « Parce que", 1], // page 302: a turned mark
  ["XIX", "« vous aurez eu seul l’idée. »", "« vous aurez eu seul l’idée. » »", 1],
  ["XIX", "que j’ai tracé avec le bon bout de ma raison. »", "que j’ai tracé avec le bon bout de ma raison. » »", 1],
  ["XIX", "« galerie inexplicable », comme j’avais besoin de gens dévoués ici, je résolus de me les attacher immédiatement en faisant cesser leur captivité. Et voilà !", "« galerie inexplicable », comme j’avais besoin de gens dévoués ici, je résolus de me les attacher immédiatement en faisant cesser leur captivité. Et voilà ! »", 1],
  ["XXVI", "« auquel nous nous proposons d’avoir affaire, aujourd’hui même.", "« auquel nous nous proposons d’avoir affaire, aujourd’hui même. »", 1],
  ["XXVI", "« explication irréfutable de sa culpabilité. »", "« explication irréfutable de sa culpabilité. » »", 1],
  ["XXVI", "« La lettre qui contient le nom de l’assassin ! »", "« La lettre qui contient le nom de l’assassin ! » »", 1],
  ["XXVII", "» Une piqûre de morphine", "« Une piqûre de morphine", 1],
  ["XXVII", "quelqu’un penché à sa fenêtre, sur le bout de cour…", "quelqu’un penché à sa fenêtre, sur le bout de cour… »", 1],
  ["XXVII", "» Là, je me suis rendu compte", "« Là, je me suis rendu compte", 1],
  ["XXVII", "il est dedans ! Qui vois-je donc", "il est dedans ! » Qui vois-je donc", 1], // page 410
  ["XXVII", "Ce binocle, m’sieur le président !", "Ce binocle, m’sieur le président ! »", 1],
  ["XXVII", "» Vous voyez, monsieur, quel est mon système", "« Vous voyez, monsieur, quel est mon système", 1],
  ["XXVII", "» Je dis : quoi qu’il arrive", "« Je dis : quoi qu’il arrive", 1],
  ["XXVII", "« et il en était bien débarrassé ! »", "« et il en était bien débarrassé ! » »", 1],
  ["XXVII", "l’explication du mystère de la « Chambre Jaune ! »", "l’explication du mystère de la « Chambre Jaune ! » »", 1],
  ["XXVII", "qu’il soit passé là, avant ! Examinons", "qu’il soit passé là, avant ! » Examinons", 1], // page 423
  ["XXVII", "» Après la publication de l’article", "« Après la publication de l’article", 1],
  ["XXVII", "« me retint un instant ». Il y a donc", "« me retint un instant » ». Il y a donc", 1], // page 433
  ["XXVII", "je rejoignis ma fille qui était déjà au travail !", "je rejoignis ma fille qui était déjà au travail ! »", 1], // page 433
  ["XXVII", "» C’est donc dans ces courtes minutes", "« C’est donc dans ces courtes minutes", 1], // page 433
  ["XXVII", "« au travail déjà ! »", "« au travail déjà ! » »", 1],
  ["XXVIII", "» Ces « voilà ! »", "« Ces « voilà ! »", 1],
  ["XXVIII", "» Oui, en dehors du raisonnement", "« Oui, en dehors du raisonnement", 1],
  ["XXVIII", "au lieu de penser : Fred ment ; il était à Londres", "au lieu de penser : « Fred ment ; il était à Londres", 1], // page 446
  ["XXVIII", "point de départ de soupçon, cela ! Et quand", "point de départ de soupçon, cela ! » Et quand", 1], // page 446
  ["XXVIII", "sans que nous nous en doutions !", "sans que nous nous en doutions ! »", 1],
];
/** The blocks the novel sets apart, by their first line, how each is read and how many times it is met. */
const SET_APART = [
  ["presbytère rien perdu charme, ni le jar de son éclat.", "lines", 1],
  ["La narration du greffier.", "lines", 1],
  ["Extrait du carnet de Joseph Rouletabille.", "lines", 1],
  ["Extrait du carnet de Joseph Rouletabille (suite)", "lines", 2],
  ["Joseph Rouletabille.", "lines", 2],
  ["30 octobre, midi.", "lines", 1],
  ["30 octobre, minuit.", "lines", 1],
];
/**
 * Words a full stop ends no sentence after, besides the language's own: "Demande.", the label that heads the first
 * question of the interrogation's transcript (the later ones are "D." and "R.", initials to the sentence rules), so that
 * it stays with its question.
 */
export const ABBREVIATIONS = ["demande"];
/** How many paragraphs reopen with « a quotation the one before leaves open, each carried on with the guillemet de suite instead. */
const REOPENED = 34;

/** The dedication, as a section, from the root page (its hidden words left out). */
function dedication(root) {
  const lines = renderedText(root.html.replace(HIDDEN, "")).paragraphs;
  const at = lines.indexOf(DEDICATION[0]);
  if (at < 0 || lines.slice(at, at + DEDICATION.length).join("|") !== DEDICATION.join("|")) throw new Error(`${ID}: the root page does not set out the dedication`);
  return { label: LABELS[0], book: null, paragraphs: [{ text: frenchSpacing(DEDICATION.join("\n")), kind: "lines", before: "\n" }] };
}

/** The table of contents on the root page lists the chapters by these titles (TABLE_TITLES where they differ), in order. */
function checkTable(root) {
  const { paragraphs } = renderedText(root.html.replace(HIDDEN, ""));
  const start = paragraphs.indexOf("TABLE DES MATIÈRES");
  const entries = paragraphs.slice(start + 1);
  const expected = CHAPTERS.flatMap(([title], i) => [`${ROMAN[i]}.`, TABLE_TITLES.get(i + 1) ?? title]);
  if (start < 0 || entries.join("|") !== expected.join("|")) throw new Error(`${ID}: the table of contents is not the chapters' titles: ${entries.slice(0, 6).join(" | ")}…`);
}

/** The novel as sections [{ label, book, paragraphs }]: the dedication, then the chapters (see lafitteSections). */
export function sectionsOf({ root, chapters }) {
  checkTable(root);
  const pages = PAGES.map(([page, revid], i) => [page, revid, { label: LABELS[i + 1], heading: CHAPTERS[i][0] }]);
  return [
    dedication(root),
    ...lafitteSections(chapters, {
      id: ID,
      pages,
      misprints: MISPRINTS,
      printed: PRINTED,
      math: [["2+2=4", "2 + 2 = 4"]],
      setApart: SET_APART,
      errata: [...ERRATA, ...QUOTES],
      counts: { initials: 29, hidden: 3, figures: 2, legends: 2, dots: 4, bars: 101 },
      breaks: 16,
      sha256: PARAGRAPHS_SHA256,
    }),
  ];
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Mystery of the Yellow Room",
  language: "fr",
  author: "Gaston Leroux",
  category: "novels",
  // The book's year: the serial ran in L'Illustration from 7 September to 30 November 1907, and Pierre Lafitte
  // published the book in January 1908.
  yearLabel: "1908",
  description: "Au Glandier, Mlle Stangerson est frappée dans une chambre close d'où l'assassin s'est évanoui, et le jeune reporter Joseph Rouletabille, aux prises avec le grand policier Frédéric Larsan, perce le mystère.",
  books: [
    {
      title: TITLE,
      load: (helpers) => lafittePages(helpers, { id: ID, root: ROOT, pages: PAGES, more: [DEDICATION_PAGE] }),
      units: (pages, helpers) => {
        const units = lafitteUnits(sectionsOf(pages), helpers, { id: ID, reopened: REOPENED, abbreviations: ABBREVIATIONS });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
