// Le Vicomte de Bragelonne, Alexandre Dumas, with Auguste Maquet (Le Siècle, October 1847 to January 1850; in
// volumes, as the serial ran, 1848–1850).
//
// Source: French Wikisource, "Le Vicomte de Bragelonne", the text of the illustrated edition in one volume (Paris,
// Michel Lévy frères, 1876; the scan "Dumas - Le Vicomte de Bragelonne, 1876.djvu", from the Bibliothèque nationale de
// France): its table of contents (ROOT, revision 14887153) and its 268 chapters, one page each (PAGES, each pinned to
// its revision), read as MediaWiki renders them (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as
// .cache/web/fr/ws/parse-<revid>.json). The headings and paragraphs taken are pinned by their digest
// (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails loudly. Every one of the 808 scan
// pages the chapters are transcluded from is validated; checkQuality throws for any page below proofread.
//
// Why this edition: it is the whole novel in a proofread transcription of a named printing. Project Gutenberg's text
// (#13947 to #13950, from Ebooks libres et gratuits) names no printing. The novel is one work here, as it is in French
// (English editions split it into three or four novels, the last of them The Man in the Iron Mask).
//
// What is taken: the 266 numbered chapters, the Épilogue and "La mort de M. d'Artagnan", Dumas's whole text, from "Vers
// le milieu du mois de mai de l'année 1660" to "Dieu avait repris les âmes.". Left out: the title over the first
// chapter ("LE VICOMTE DE BRAGELONNE — SUITE DES TROIS MOUSQUETAIRES —") and the closing "fin du vicomte de
// bragelonne"; the print's 99 illustrations, each with its legend ("Préparatifs de la réception de Louis XIV à Blois.",
// "— Bonjour, Planchet, répondit d'Artagnan. — Page 56."), which are the illustrator's and the publisher's (SPEC's
// `illustrations` counts them); the one footnote, which translates the Jesuits' motto (the corpus keeps no notes, the
// author's own included); and the table of contents, read only for the chapters' titles.
//
// Cleaning:
//   - The transcription corrects the print's misprints in place ({{corr}}, rendered as a span of class "coquille" whose
//     title is the print's reading: "proccupations", "convessation", "Mensieur", "Louis XII" for Louis XIII, a dash
//     before narration, a word or a line the printer dropped), and the corrected reading is taken, as errata (SPEC's
//     `corrections`, 241; 208 of them read as Gutenberg's text does, which was made from another printing). Kept as
//     the print has it (`keepPrint`): "qu'il ne le fit", which the correction turns into a subjunctive. One
//     correction renders empty, and its word is read (`fixed`: the print's "palfreniers", for "palefreniers"); one
//     takes out a "pas" the print sets twice (`deleted`).
//   - The print's roman numerals in small capitals, which the transcription types in lower case ("xvii", "mccviii"),
//     are set in capitals, as the print shows them, and so is the inn's sign "AUX MÉDICIS" (`capitalWords`).
//   - The three horizontal bars (U+2015) the transcription types for a dash are the dash the print sets (`bars`).
//   - French spacing is set on every paragraph and line as it is read (frenchSpacing in scripts/lib/french-spacing.mjs:
//     U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a dash), since the rendering
//     gives its no-break spaces as spaces.
//   - `errata`: Manicamp's signature, typed in lower case; a space before a full stop and one a correction leaves
//     before its comma; and two closing guillemets the print sets after a speech set with a dash, which opens none.
//     `stray`: a full stop the transcription leaves alone after a signature that has its own.
//
// Lines set apart, as the print sets them: the letters' salutations, closing formulas, signatures and dates, and the
// mottoes and inscriptions, which the print sets flush right or centred (and the tomb's inscription, set apart in
// italics: `apart`; and each salutation or closing formula of a letter, SALUTATION: "« Monseigneur,", "» Votre
// affectionné,"); and the verse (the songs, Saint-Aignan's quatrain, Loret's and Boileau's lines), each a line of its
// own, the prose after them starting a line again; stanzas are parted by a blank line.
//
// Quotations: the print opens each paragraph of a letter or a speech that runs over several with « again, in the old
// way; such a « carries the quotation on with the guillemet de suite instead (»), as French sets it now and as the
// corpus reads it (carriedSections in scripts/works/fr/madame-bovary.mjs; `reopened` and `dashReopened` count
// them). Where the print never closes such a speech, or closes a quotation inside another with one » for both, the
// quotation is closed before the paragraph `closeBefore` names.
//
// Sections: each chapter, cited by its number and its title ("Chapitre I. La lettre", "Chapitre CCLXVI. Le dernier
// chant du poëme"), then "Épilogue" and "La mort de M. d'Artagnan", as the print heads them. The headings are in
// capitals or small capitals; the titles are given as the table of contents sets them in lower case, each checked
// letter for letter against its heading, but where the table words a title otherwise than the heading, which is then
// given in the heading's words (TITLES). The module checks each chapter's number against its place.
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per chapter, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour. No
// sentence ends inside a line set apart, which is grouped with what follows it where it ends none (a salutation, "Votre
// dévoué,"). Nothing of the novel is left out: the module throws if anything would be. Each passage is read back
// against the text, character by character, which proves that nothing is lost, repeated or changed, and gives it the
// text's own whitespace: the line breaks of the lines set apart, which grouping joins with spaces, and the no-break
// spaces French sets. The only characters a passage may add are the guillemets grouping sets where it cuts a
// quotation, with their narrow no-break space, recorded as its `opens` and `closes`. The print marks no scene breaks
// inside a chapter in this novel (a centred ornament would be one: the passage after it would open after a hard break,
// `breakBefore`, which no merge crosses).
//
// The reader of these transcriptions (loadWork, readChapter, newStats and checkStats, chapterSections, workUnits, with
// headingsOf, fold and roman) is exported for the other Dumas novels taken from fr.wikisource, whose pages are laid out
// alike: la-reine-margot and la-tulipe-noire.

import { decodeEntities } from "../../lib/html.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { BREAK as WS_BREAK, pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { BREAK, carriedSections, groupSection } from "./madame-bovary.mjs";

const ID = "le-vicomte-de-bragelonne";
const TITLE = "Le Vicomte de Bragelonne";
const { checkQuality, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

// ── The Dumas transcriptions on fr.wikisource ──────────────────────────────────────────────────────────────────────

/** U+E000, put at the start of a block the print sets apart (flush right or centred) while the page is read. */
const LINE = "\uE000";
/** U+E001, put at the start of each stanza of verse while the page is read. */
const VERSE = "\uE001";
/** A paragraph of nothing but these marks is a scene break: asterisks, a dinkus, an asterism. */
const ORNAMENT = /^[\s*＊⁂·•]+$/u;
/**
 * A letter's salutation or closing formula, a line of its own in the print: a paragraph inside a quotation, of eight
 * words at most, that ends on a comma ("« Monseigneur,", "« Cher filleul,", "« Votre affectionné,").
 */
const SALUTATION = /^[«»] ?\S(?:\S*\s+){0,7}\S*,$/u;

/** Roman numerals. */
export function roman(number) {
  const digits = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let rest = number;
  let out = "";
  for (const [value, letters] of digits) {
    for (; rest >= value; rest -= value) out += letters;
  }
  return out;
}

/** Folds a title for comparison: letters and figures only, lower case, without accents. */
export const fold = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");

/** The end (exclusive) of the element whose opening tag starts at `start`, the nested elements of its tag counted. */
function elementEnd(html, start) {
  const tag = /^<([a-z][a-z0-9]*)/i.exec(html.slice(start, start + 20))[1].toLowerCase();
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "gi");
  re.lastIndex = start;
  let depth = 0;
  for (let m; (m = re.exec(html)); ) {
    if (m[0].endsWith("/>")) continue;
    depth += m[1] ? -1 : 1;
    if (depth === 0) return m.index + m[0].length;
  }
  throw new Error(`an unclosed <${tag}> at ${start}`);
}

/**
 * `html` with each element whose opening tag `open` (a global RegExp) matches replaced by `replace({ element, inner,
 * openTag, closeTag })`. An element inside one replaced is not visited again.
 */
function replaceElements(html, open, replace) {
  let out = "";
  let at = 0;
  open.lastIndex = 0;
  for (let m; (m = open.exec(html)); ) {
    if (m.index < at) continue;
    const end = elementEnd(html, m.index);
    const openEnd = m.index + m[0].length;
    const closeStart = html.lastIndexOf("</", end - 1);
    out += html.slice(at, m.index) + replace({ element: html.slice(m.index, end), inner: html.slice(openEnd, closeStart), openTag: m[0], closeTag: html.slice(closeStart, end) });
    at = end;
    open.lastIndex = end;
  }
  return out + html.slice(at);
}

/** The text of a piece of HTML: tags gone, entities decoded, blanks collapsed. */
const textOf = (html) => decodeEntities(html.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim().normalize("NFC");

/** The letters of a piece of HTML set in capitals, its tags and entities left as they are. */
const capitals = (html) =>
  html
    .split(/(<[^>]+>|&[#a-z0-9]+;)/i)
    .map((part, i) => (i % 2 ? part : part.toUpperCase()))
    .join("");

/** An illustration: a floated or unbreakable box, which holds a picture and its legend. */
const ILLUSTRATION = /<(?:span|div)\b[^>]*style="[^"]*(?:float:\s*(?:left|right)|break-inside:\s*avoid)[^"]*"[^>]*>/g;
/** A misprint the transcription corrects ({{corr}}): the print's reading is the title, the correction the content. */
const COQUILLE = /<span class="coquille" title="[^"]*">/g;
/** Letters the print sets in capitals that the transcription types in lower case: roman numerals in small capitals. */
const UPPER = /<span\b[^>]*(?:class="romain"|style="text-transform:uppercase;")[^>]*>/g;
/** Words in small capitals. */
const SMALL_CAPS = /<span class="sc">/g;
/** Verse: a poem's box, or the centred table a song is set in. */
const POEM = /<div\b[^>]*(?:class="poem"|style="display:table;[^"]*")[^>]*>/g;
/** A block the print sets apart, flush right or centred. */
const SET_APART = /<(?:div|p)\b[^>]*(?:style="[^"]*text-align:\s*(?:center|right)[^"]*"|class="center")[^>]*>/g;
/** A signature floated to the right at the end of a paragraph. */
const FLOAT_RIGHT = /<span\b[^>]*style="float:\s*right[^"]*"[^>]*>/g;

/**
 * A chapter page's HTML made ready to read (counting in `stats`): the illustrations gone; each misprint the
 * transcription corrects read as corrected, unless `keepPrint` names it ([print, corrected, times]) or `fixed` gives
 * its reading where the correction renders empty ([print, reading, times]); a correction that renders empty takes
 * out a mark, or a word `deleted` names ([print, times]), and throws otherwise; lower-case roman numerals in
 * capitals, and the words in small capitals `capitalWords` names; each stanza of verse marked VERSE, and each block
 * set apart LINE.
 */
function prepare(html, { keepPrint = [], fixed = [], deleted = [], capitalWords = [] }, stats) {
  let out = replaceElements(html, ILLUSTRATION, ({ element }) => {
    if (!/<img\b/.test(element)) return element;
    stats.illustrations += 1;
    return "";
  });
  if (/<img\b/.test(out)) throw new Error(`a picture outside an illustration: ${out.slice(out.search(/<img\b/) - 200, out.search(/<img\b/))}`);
  out = replaceElements(out, COQUILLE, ({ openTag, inner }) => {
    const print = decodeEntities(/title="([^"]*)"/.exec(openTag)[1]).normalize("NFC");
    const corrected = textOf(inner);
    stats.corrections += 1;
    const keep = keepPrint.findIndex(([p, c]) => p === print && c === corrected);
    if (keep >= 0) {
      stats.keepPrint[keep] += 1;
      return print;
    }
    const fix = fixed.findIndex(([p]) => p === print && corrected === "");
    if (fix >= 0) {
      stats.fixed[fix] += 1;
      return fixed[fix][1];
    }
    // A correction that takes something out: a mark, or a word `deleted` names (a word the print sets twice).
    if (corrected === "" && !/^[—,.;:!?«» -]*$/.test(print)) {
      const word = deleted.findIndex(([p]) => p === print);
      if (word < 0) throw new Error(`a correction renders empty where the print reads "${print}"`);
      stats.deleted[word] += 1;
    }
    return inner;
  });
  out = replaceElements(out, UPPER, ({ openTag, inner, closeTag }) => `${openTag}${capitals(inner)}${closeTag}`);
  out = replaceElements(out, SMALL_CAPS, ({ element, openTag, inner, closeTag }) => {
    const words = capitalWords.findIndex((w) => w === textOf(inner));
    if (words < 0) return element;
    stats.capitals[words] += 1;
    return `${openTag}${capitals(inner)}${closeTag}`;
  });
  // Verse: each stanza a block of its own (a blank line, two <br>, parts two inside one block), marked.
  out = replaceElements(
    out,
    POEM,
    ({ openTag, inner, closeTag }) =>
      `${openTag}${VERSE}${inner.replace(/(?:<br\s*\/?>\s*){2,}/g, `</p><p>${VERSE}<br />`).replace(/<(p|div)\b[^>]*>/g, `$&${VERSE}`)}${closeTag}`,
  );
  out = replaceElements(out, SET_APART, ({ openTag, inner, closeTag }) => `${openTag}${LINE}${inner}${closeTag}`);
  out = replaceElements(out, FLOAT_RIGHT, ({ inner }) => `<br />${LINE}${inner}`);
  return out;
}

/** A heading's text: its lines (a <div> or <br> inside it) parted by " | ", tags and entities gone, spaces collapsed. */
const headingText = (html) =>
  decodeEntities(
    html
      .replace(/<(?:div|br)\b[^>]*>/g, " | ")
      .replace(/<[^>]+>/g, ""),
  )
    .replace(/\s+/g, " ")
    .replace(/(?:\s*\|\s*)+/g, " | ")
    .replace(/^\s*\|\s*|\s*\|\s*$/g, "")
    .trim()
    .normalize("NFC");

/** The headings of a rendered page, h2 to h5, in order, as headingText gives them. */
export const headingsOf = (html) => [...html.matchAll(/<h([2-5])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({ level: Number(m[1]), text: headingText(m[2]) }));

/**
 * One chapter page read: its headings ({ level, text, index }, `index` the number of paragraphs before it) and its
 * paragraphs, each { text, kind } (`kind` "prose", "lines" for a block set apart, or "verse" for a stanza, with
 * `stanza` true where a blank line parts it from the stanza before) or BREAK. Throws on a page whose headings do not
 * read as rendered, on a scan page nobody has typed, and on a line break inside prose.
 */
export function readChapter(html, spec, stats) {
  const ready = prepare(html, spec, stats);
  const shown = headingsOf(ready).filter((h) => fold(h.text));
  const { headings, paragraphs, missingPages } = renderedText(ready);
  if (missingPages.length) throw new Error(`the page lacks ${missingPages.join(", ")}`);
  if (shown.length !== headings.length || shown.some((h, i) => h.level !== headings[i].level || !fold(h.text).endsWith(fold(headings[i].title)))) {
    throw new Error(`the headings do not read as rendered: ${shown.map((h) => h.text).join(" / ")}`);
  }
  const out = [];
  const starts = headings.map(({ index }) => index);
  const heads = shown.map((h, i) => ({ ...h, index: 0, at: starts[i] }));
  for (const [i, paragraph] of paragraphs.entries()) {
    for (const head of heads) if (head.at === i) head.index = out.length;
    if (paragraph === WS_BREAK) {
      out.push(BREAK);
      continue;
    }
    // A signature floated right starts a line inside its paragraph: each part is a paragraph of its own.
    for (const part of paragraph.split(/\n(?=[\uE000\uE001])/)) {
      const kind = part.includes(VERSE) ? "verse" : part.includes(LINE) ? "lines" : "prose";
      const stanza = /^\uE001+\n/.test(part);
      const text = part
        .replace(/[\uE000\uE001]/g, "")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .join("\n");
      if (!text) continue;
      if (ORNAMENT.test(text)) out.push(BREAK);
      else if (kind === "prose" && text.includes("\n")) throw new Error(`a line break inside prose: "${text.slice(0, 80)}"`);
      else out.push({ text, kind, ...(kind === "verse" ? { stanza } : {}) });
    }
  }
  for (const head of heads) if (head.at >= paragraphs.length) head.index = out.length;
  return { headings: heads.map(({ level, text, index }) => ({ level, text, index })), paragraphs: out };
}

/**
 * A work's pages, rendered: its table of contents (`root`, [title, revid]) and its chapters (`pages`, [[title, revid]
 * …]), in order. Every scan page the chapters are transcluded from must be proofread or validated (checkQuality,
 * whose answers are cached as .cache/web/fr/ws/<id>-quality-<hash>.json).
 */
export async function loadWork(helpers, { id, root, pages }) {
  const rendered = await wsRenderedPages(helpers, [root, ...pages].map(([title, revid]) => [revid, title]));
  await checkQuality(helpers, [...new Set(rendered.slice(1).flatMap((page) => scanPages(page.html)))], { what: id, name: `${id}-quality` });
  return rendered;
}

/**
 * The chapters as sections [{ label, paragraphs }], each paragraph { text, kind, before } (French spacing set;
 * `before`, what parts it from the paragraph before: " ", "\n" for a line set apart, verse or the prose after them,
 * "\n\n" for a stanza after another) or BREAK, with their quotations carried (carriedSections), from `chapters`, [{
 * label, paragraphs }] as readChapter gives them. `spec`: `id`; `errata`, [read, put right, times], applied to the
 * paragraphs' text; `stray`, [text, times], paragraphs the transcription leaves alone that are no text of the print's;
 * `bars`, how many horizontal bars (U+2015) the transcription types for the dash the print sets (—), which they
 * become; `apart`, [opening words, times], paragraphs the print sets apart without the transcription marking them so
 * (an inscription, a letter's date), which become lines set apart; `salutations`, how many paragraphs are a letter's
 * salutation or closing formula (SALUTATION: "« Cher filleul,", "» Votre dévoué,"), which become lines set apart too;
 * `reopened` and the other options of carriedSections.
 */
export function chapterSections(chapters, { id, errata = [], stray = [], bars = 0, apart = [], salutations = 0, reopened, dashReopened, continues, closeBefore, openAt }) {
  const counts = errata.map(() => 0);
  const strays = stray.map(() => 0);
  const aparts = apart.map(() => 0);
  let salutationsFound = 0;
  let barsFound = 0;
  const sections = chapters.map(({ label, paragraphs }) => {
    const out = [];
    for (const paragraph of paragraphs) {
      if (paragraph === BREAK) {
        if (!out.length || out.at(-1) === BREAK) throw new Error(`${id}: a break at the start of ${label}, or two`);
        out.push(BREAK);
        continue;
      }
      const s = stray.findIndex(([text]) => text === paragraph.text);
      if (s >= 0) {
        strays[s] += 1;
        continue;
      }
      barsFound += paragraph.text.split("\u2015").length - 1;
      const text = errata.reduce((t, [from, to], i) => {
        counts[i] += t.split(from).length - 1;
        return t.replaceAll(from, to);
      }, paragraph.text.replaceAll("\u2015", "—"));
      const a = paragraph.kind === "prose" ? apart.findIndex(([words]) => text.startsWith(words)) : -1;
      if (a >= 0) aparts[a] += 1;
      const salutation = paragraph.kind === "prose" && SALUTATION.test(text);
      if (salutation) salutationsFound += 1;
      const kind = a >= 0 || salutation ? "lines" : paragraph.kind;
      const previous = out.findLast((p) => p !== BREAK);
      const before = kind === "prose" ? (previous && previous.kind !== "prose" ? "\n" : " ") : kind === "verse" && previous?.kind === "verse" ? (paragraph.stanza ? "\n\n" : "\n") : "\n";
      out.push({ text: frenchSpacing(text), kind, before });
    }
    if (out.at(-1) === BREAK) throw new Error(`${id}: a break at the end of ${label}`);
    if (!out.length) throw new Error(`${id}: ${label} is empty`);
    return { label, paragraphs: out };
  });
  for (const [i, [from, , times]] of errata.entries()) if (counts[i] !== times) throw new Error(`${id}: "${from}" found ${counts[i]} times, not ${times}`);
  for (const [i, [text, times]] of stray.entries()) if (strays[i] !== times) throw new Error(`${id}: the stray "${text}" found ${strays[i]} times, not ${times}`);
  if (barsFound !== bars) throw new Error(`${id}: ${barsFound} horizontal bars, not ${bars}`);
  for (const [i, [words, times]] of apart.entries()) if (aparts[i] !== times) throw new Error(`${id}: the paragraph set apart "${words}" met ${aparts[i]} times, not ${times}`);
  if (salutationsFound !== salutations) throw new Error(`${id}: ${salutationsFound} salutations, not ${salutations}`);
  return carriedSections(sections, { id, reopened, dashReopened, continues, closeBefore, openAt });
}

/** What prepare counts, for the module to check: `spec` gives the lists it counts each entry of. */
export const newStats = (spec) => ({
  illustrations: 0,
  corrections: 0,
  keepPrint: (spec.keepPrint ?? []).map(() => 0),
  fixed: (spec.fixed ?? []).map(() => 0),
  deleted: (spec.deleted ?? []).map(() => 0),
  capitals: (spec.capitalWords ?? []).map(() => 0),
});

/** Throws unless prepare met what `spec` expects: `illustrations`, `corrections`, and each list entry its times. */
export function checkStats(stats, spec) {
  const { id } = spec;
  if (stats.illustrations !== spec.illustrations) throw new Error(`${id}: ${stats.illustrations} illustrations, not ${spec.illustrations}`);
  if (stats.corrections !== spec.corrections) throw new Error(`${id}: ${stats.corrections} corrections, not ${spec.corrections}`);
  for (const [list, counts] of [[spec.keepPrint ?? [], stats.keepPrint], [spec.fixed ?? [], stats.fixed]]) {
    for (const [i, [print, , times]] of list.entries()) if (counts[i] !== times) throw new Error(`${id}: the print's "${print}" met ${counts[i]} times, not ${times}`);
  }
  for (const [i, [print, times]] of (spec.deleted ?? []).entries()) if (stats.deleted[i] !== times) throw new Error(`${id}: the print's "${print}" taken out ${stats.deleted[i]} times, not ${times}`);
  for (const [i, words] of (spec.capitalWords ?? []).entries()) if (stats.capitals[i] !== 1) throw new Error(`${id}: "${words}" in small capitals met ${stats.capitals[i]} times, not once`);
}

/** The units of a work's sections, grouped chapter by chapter (groupSection). */
export const workUnits = (sections, helpers, id) => sections.flatMap(({ label, paragraphs }) => groupSection(paragraphs, helpers, { id, section: label }));

// ── Le Vicomte de Bragelonne ─────────────────────────────────────────────────────────────────────────────────────

/** The table of contents. */
export const ROOT = [TITLE, 14887153];
/** The chapters' revisions, in order: chapters I to CCLXVI, the Épilogue and "La mort de M. d'Artagnan". */
const REVIDS = [
  14812243, 14812249, 14812250, 14812253, 14812256, 14812261, 14812266, 14812273, 14812277, 14812282,
  14812285, 14812287, 14812290, 14812292, 14812308, 14812312, 14812313, 14812722, 14812723, 14812725,
  14812726, 14812727, 14812729, 14812731, 14812734, 14812738, 14812745, 14812746, 14812749, 14812750,
  14812751, 14812752, 14812758, 14812762, 14812763, 14812764, 14812765, 14812769, 14812771, 14812772,
  14812773, 14812775, 14812780, 14812781, 14812786, 14812787, 14812789, 14812791, 14812792, 14812795,
  14812799, 14812800, 14812802, 14812805, 14812806, 14812807, 14812809, 14812811, 14812814, 14812815,
  14812817, 14812818, 14812820, 14815474, 14815476, 14815478, 14815481, 14815483, 14815486, 14815489,
  14815490, 14815491, 14815493, 14815494, 14815496, 14826181, 14826183, 14827542, 14827545, 14827547,
  14827552, 14827555, 14827558, 14827559, 14827560, 14827561, 14827562, 14828868, 14828873, 14828879,
  14828881, 14829683, 14829690, 14829698, 14829705, 14829713, 14829721, 14831401, 14831402, 14831403,
  14831405, 14831408, 14835697, 14835700, 14835703, 14835704, 14835706, 14835709, 14835712, 14835713,
  14835717, 14835718, 14835720, 14835721, 14835723, 14835724, 14835725, 14837923, 14837924, 14837927,
  14837939, 14837940, 14837942, 14850068, 14850070, 14850071, 14850072, 14850073, 14850074, 14850076,
  14850077, 14850079, 14850081, 14850085, 14850086, 14850090, 14850092, 14850093, 14850095, 14850099,
  14850101, 14852039, 14852040, 14852041, 14852042, 14852043, 14852044, 14852045, 14852047, 14852048,
  14852049, 14852052, 14852053, 14852054, 14852055, 14852056, 14852058, 14852059, 14853736, 14853737,
  14853738, 14853739, 14853740, 14853741, 14853742, 14853743, 14853744, 14853745, 14855078, 14855079,
  14855080, 14855081, 14855083, 14857178, 14857184, 14857191, 14857198, 14857203, 14863343, 14863345,
  14863346, 14863348, 14863350, 14863353, 14863354, 14863355, 14863357, 14863358, 14863360, 14863362,
  14863363, 14863364, 14865788, 14865791, 14865792, 14865794, 14865797, 14865799, 14865801, 14865802,
  14865804, 14865805, 14865806, 14865808, 14865809, 14868866, 14868868, 14868869, 14872768, 14872770,
  14872772, 14886576, 14874353, 14874354, 14874357, 14874359, 14874361, 14874364, 14875527, 14875529,
  14875531, 14875532, 14875534, 14875536, 14875540, 14875542, 14875547, 14875550, 14875553, 14875554,
  14879524, 14879526, 14879528, 14879530, 14879531, 14879533, 14879540, 14879541, 14879542, 14879543,
  14879544, 14886135, 14886137, 14886138, 14886141, 14886143, 14886144, 14886146, 14886149, 14886153,
  14886155, 14886156, 14886157, 14886159, 14886160, 14886161, 14886162, 14886163, 14886165, 14886167,
  14886174, 14886175, 14886178, 14886180, 14886183, 14886185, 14886188, 14886581,
];
/** The numbered chapters. */
const NUMBERED = 266;
/** The chapters' pages, [title, revid]: the wiki names chapter CCXXXIX's page "Chapitre CCCXXXIX". */
export const PAGES = REVIDS.map((revid, i) => [`${TITLE}/Chapitre ${i === 238 ? "CCCXXXIX" : roman(i + 1)}`, revid]);
/** The SHA-256 of the pages' headings and paragraphs as read (textSha256 of [[headings, paragraphs], …]). */
const PARAGRAPHS_SHA256 = "472ce34f1925129c01c39dddba2bad335ec81fdf39533bc2fbfd272749117031";

/** The titles the table of contents words otherwise than the heading, in the heading's words: chapter → title. */
const TITLES = new Map([
  [8, "Ce qu’était Sa Majesté le roi Louis XIV à l’âge de vingt-deux ans"],
  [20, "De la société qui se forme rue des Lombards, à l’enseigne du Pilon d’Or, pour exploiter l’idée de M. d’Artagnan"],
  [32, "Comment Athos et d’Artagnan se retrouvèrent encore une fois à l’hôtellerie de la Corne du Cerf"],
  [63, "Comment le diamant de M. d’Eymeris passa entre les mains de d’Artagnan"],
  [78, "Où l’on voit enfin reparaître la véritable héroïne de cette histoire"],
  [133, "Ce que n’avait prévu ni naïade ni dryade"],
  [187, "La quittance de M. de Mazarin"],
  [192, "Visite domicilaire"],
  [238, "Captif et geôliers"],
  [244, "Conseils d’ami"],
  [245, "Comment le roi Louis XIV joua son petit rolet"],
  [252, "Le fils de Biscarrat"],
]);
/** What heads the first chapter (the novel's title) and closes the last, as read. */
const OPENING = "LE VICOMTE DE BRAGELONNE\n— SUITE DES TROIS MOUSQUETAIRES —";
const CLOSING = "fin du vicomte de bragelonne";

/** What the reading must meet (see prepare and chapterSections). */
const SPEC = {
  id: ID,
  illustrations: 99,
  corrections: 241,
  keepPrint: [["fit", "fît", 1]],
  fixed: [["palfreniers", "palefreniers", 1]],
  deleted: [["pas", 1]],
  capitalWords: ["aux médicis"],
  stray: [[".", 1]],
  bars: 3,
  // The Latin inscription on the tomb, which the print sets apart in italics, with its abbreviations.
  apart: [["Hic jacet venerabilis", 1]],
  salutations: 13,
  errata: [
    // Manicamp's signature in small capitals, which the transcription types in lower case.
    ["« de manicamp. »", "« de Manicamp. »", 1],
    // A space before a full stop, and the space a correction leaves before its comma (the print's ";" before it).
    ["Quo non ascendam .", "Quo non ascendam.", 1],
    ["doit avoir raison, et , quant", "doit avoir raison, et, quant", 1],
    // Closing guillemets the print sets after a speech set with a dash, which opens none (Gutenberg's text has the
    // second too).
    ["Adieu, Manicamp. »", "Adieu, Manicamp.", 1],
    ["elle t’a semblé préférable à la vie. »", "elle t’a semblé préférable à la vie.", 1],
  ],
  reopened: 214,
  dashReopened: 2,
  // Where the print leaves a quotation open: the letter that ends on the Jesuits' motto; the speeches it carries on
  // over several paragraphs, each opened with « again, and never closes (Saint-Aignan's tale and Madame's, d'Artagnan's
  // account of the duel and his thoughts at Nantes, Raoul's, the prisoner's story); and the quotations inside another
  // that it closes with one » for both (Aramis's message to Percerin, Fouquet's order).
  closeBefore: [
    "—\u00A0Bien\u202F! dit le franciscain, nous voici en présence",
    "Un léger murmure d’approbation",
    "Le portrait était si ressemblant",
    "—\u00A0Et maintenant vous avez fini, n’est-ce pas",
    "Le roi fit un signe d’assentiment",
    "Le roi, fort en peine de ce qui allait suivre",
    "—\u00A0Alors vous êtes sûr qu’ils sont venus à deux",
    "Raoul en était là de ses réflexions sinistres",
    "Le jeune homme s’arrêta tout ému.",
    "—\u00A0Opposé\u202F! s’écria le tailleur",
    "—\u00A0Arrêtez, Monseigneur, s’écria Baisemeaux",
    "Et d’Artagnan suivit, sur le faîte des maisons",
    "Et d’Artagnan se mit bravement en route.",
  ],
};

/** The table of contents: each chapter's title, in order, from the root page. */
function tableOf(html) {
  const { paragraphs } = renderedText(html);
  if (paragraphs[0] !== "TABLE DES CHAPITRES" || paragraphs.at(-1) !== "fin de la table des chapitres") throw new Error(`${ID}: the table of contents reads otherwise`);
  return paragraphs.slice(1, -1).map((entry, i) => {
    const m = /^([IVXLC]*)\. (.+)$/.exec(entry);
    if (!m || m[1] !== (i < NUMBERED ? roman(i + 1) : "")) throw new Error(`${ID}: the table's entry "${entry}"`);
    return m[2];
  });
}

/** The work as sections [{ label, paragraphs }] in reading order (see chapterSections), from the rendered pages. */
export function sectionsOf(pages) {
  if (pages.length !== PAGES.length + 1) throw new Error(`${ID}: ${pages.length} pages`);
  const toc = tableOf(pages[0].html);
  if (toc.length !== PAGES.length) throw new Error(`${ID}: the table lists ${toc.length} chapters`);
  const stats = newStats(SPEC);
  const read = pages.slice(1).map((page, i) => {
    try {
      return readChapter(page.html, SPEC, stats);
    } catch (error) {
      throw new Error(`${ID}: ${PAGES[i][0]}: ${error.message}`);
    }
  });
  checkStats(stats, SPEC);
  pinned(
    read.map(({ headings, paragraphs }) => [headings, paragraphs.map((p) => (p === BREAK ? "BREAK" : p))]),
    PARAGRAPHS_SHA256,
    `${ID}: the Wikisource pages`,
  );
  const chapters = read.map(({ headings, paragraphs }, i) => {
    const where = PAGES[i][0];
    if (headings.length !== 1) throw new Error(`${ID}: ${where} has ${headings.length} headings`);
    const [{ text, index }] = headings;
    const opening = paragraphs.slice(0, index).map((p) => p.text);
    if (opening.join("\n") !== (i === 0 ? OPENING : "")) throw new Error(`${ID}: text before the heading of ${where}: "${opening.join(" | ")}"`);
    let body = paragraphs.slice(index);
    if (i === PAGES.length - 1) {
      if (body.at(-1)?.text !== CLOSING) throw new Error(`${ID}: the novel does not close on "${CLOSING}"`);
      body = body.slice(0, -1);
    }
    const head = text.split(" | ");
    let label;
    if (i < NUMBERED) {
      if (head.length !== 2 || head[0] !== roman(i + 1)) throw new Error(`${ID}: ${where} is headed "${text}"`);
      const title = TITLES.get(i + 1) ?? toc[i];
      if (fold(title) !== fold(head[1])) throw new Error(`${ID}: ${where}'s title "${head[1]}" is "${toc[i]}" in the table`);
      label = `Chapitre ${roman(i + 1)}. ${title.replace(/\.$/, "")}`;
    } else {
      label = i === NUMBERED ? "Épilogue" : "La mort de M. d’Artagnan";
      if (head.length !== 1 || fold(head[0]) !== fold(label)) throw new Error(`${ID}: ${where} is headed "${text}"`);
    }
    return { label: frenchSpacing(label), paragraphs: body };
  });
  return chapterSections(chapters, SPEC);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Vicomte of Bragelonne (Ten Years Later; The Man in the Iron Mask)",
  language: "fr",
  author: "Alexandre Dumas",
  category: "novels",
  yearLabel: "1848–1850",
  description:
    "De la restauration de Charles II à la mort de d'Artagnan, les mousquetaires vieillis au service du jeune Louis XIV, entre Fouquet et Colbert, l'amour malheureux de Raoul pour Louise de La Vallière et le complot d'Aramis autour du prisonnier masqué de la Bastille.",
  books: [
    {
      title: TITLE,
      load: (helpers) => loadWork(helpers, { id: ID, root: ROOT, pages: PAGES }),
      units: (pages, helpers) => {
        const units = workUnits(sectionsOf(pages), helpers, ID);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
