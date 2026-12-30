// Voyage au centre de la Terre, Jules Verne (Paris, J. Hetzel et Cie, 1864; the text enlarged by two chapters in 1867).
//
// Source: French Wikisource, "Voyage au centre de la Terre", the 45 chapter pages under it (PAGES, each pinned to its
// revision and read as MediaWiki renders it: wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as
// .cache/web/fr/ws/parse-<revid>.json), transcluded from the scan "Verne - Voyage au centre de la Terre.djvu" (J.
// Hetzel et Cie, Paris, illustrated by Édouard Riou; archive.org voyageaucentrede00vernuoft), which the index dates
// 1867, the year of the illustrated edition, in a printing whose half-title says the work was crowned by the Académie
// française, so 1872 or later. The headings and paragraphs taken are pinned by their digest (PARAGRAPHS_SHA256), so
// that a proofreader's later change to a scan page fails loudly; every one of the 222 scan pages the chapters are
// transcluded from is validated, and checkQuality throws for any below "proofread".
//
// Edition: the text of the illustrated edition of 1867, which Verne enlarged for it to 45 chapters (the plain of bones
// and the human body of the Quaternary, the forest of mastodons and their giant herdsman, chapters XXXVII to XXXIX),
// his final text and the one read since. The first edition of 1864 has 44 chapters.
//
// The transcription was not typed from this scan: it is an earlier e-text (Project Gutenberg #4791 reads as it does)
// that Wikisource's proofreaders checked against the scan page by page, and where that e-text's edition differs from
// this printing in a word, they mostly kept the e-text's. Read word by word against the scan's own OCR (archive.org's),
// it departs from the print in 39 places that the OCR's reading made likely, each read on the scan's page image: they
// are put right (ERRATA: "avec la patience" for "avec toute la patience", "Je le répéterai dès qu'il me parviendra" for
// "Je le répéterai", "d'eau douce recueillie dans les rochers" for "d'eau douce"…). The print's own misprints that the
// transcription mends are left mended ("ses cheveux entremêlés", which the print sets as "ses yeux", the word of the
// line above; "les siècles", "la tempête", "les circonstances" for "les siècle", "le tempête", "les circonstance").
// Differences in punctuation alone were not sought; where one was found beside a word put right it is put right too
// ("arc ou mère, mer » ?"). Of ten passages taken at random afterwards, the seven found on the scan read as the print
// does.
//
// What is taken: the 45 chapters, from "Le 24 mai 1863, un dimanche" to "des cinq parties du monde.". Left out: the
// title over the first chapter ("VOYAGE AU CENTRE DE LA TERRE"), the closing "FIN", Riou's illustrations and their
// captions, the table of contents (Wikisource's own), and the footnotes (the corpus keeps no footnotes, the author's
// own among them). The runes the print gives as pictures (the name "Arne Saknussemm" in chapters III and XVI, the
// initials "A. S." in chapter XXXIX) are pictures and go with the illustrations; the words that follow each read them
// out.
//
// Cleaning, typography only: French spacing is set on every line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), since the rendering gives its no-break spaces as
// spaces; the em space the transcription sets once inside the scrambled line of chapter III is a word space. A
// superscript o after a figure is º ("1º Un thermomètre"), as the corpus writes it; other superscripts read as letters
// ("1er", "XVIe"), and what the print sets in small capitals and the transcription types in lower case is in capitals.
// The transcription's corrections of the print's misprints ({{corr}}: "perts" read "verts", "Silaures" "Silures", "30
// juin" "2 juillet", and sixteen more) are taken, as a DTA <corr> is.
//
// Lines set apart, as the print sets them: the cryptogram (the three columns of seven words, each row a line), the
// sentence Axel writes from top to bottom (each row of letters a line) and the same read along its rows, the Latin
// series the professor dictates, the parchment's Latin and its French rendering, the sentence Axel finds he wrote, the
// readings noted on 1 July, the thermometer's on 14 August, and the line of Virgil (SET_APART); the six instruments are
// each a paragraph that starts a line. Tables are read row by row, the cells of a row one space apart. The rows of dots
// the print sets between the words Axel and his uncle exchange through the rock (chapter XXVIII), for the time each
// takes to carry, and for the lost pages of the journal (chapter XXXV), are kept, each a line.
//
// Sections: the chapters, "Chapitre I" to "Chapitre XLV", as the print heads them with a numeral alone (it has no
// titles). The module checks each heading's numeral; chapter XLIV's reads "LXIV" in the transcription.
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per chapter and scene, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour.
// Nothing of the novel is left out: the module throws if anything would be, and each passage is read back against the
// text, character by character, which proves that nothing is lost, repeated or changed. The print quotes in the old
// way, opening each paragraph of a speech that runs over several with « again: such a « carries the quotation on with
// the guillemet de suite instead (»), as French sets it now and as the corpus reads it (carriedSections there). The
// only characters a passage may add are the guillemets grouping sets where it cuts a quotation, with their narrow
// no-break space, recorded as its `opens` and `closes`.
//
// The reader of Verne's novels on fr.wikisource below (loadChapters, readPage, verneSections, verneUnits) is exported
// for the others read the same way: cinq-semaines-en-ballon, l-ile-mysterieuse and michel-strogoff.

import { decodeEntities } from "../../lib/html.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { BREAK, carriedSections, groupSection } from "./madame-bovary.mjs";

// ── The reader of Verne's novels on fr.wikisource ───────────────────────────────────────────────────────────────────

const ws = wikisource("fr");

/** U+E000, a private-use character: where an illustration stood, while a page is read. */
const PICTURE = "\uE000";

/** A heading's numeral in Roman figures, to a hundred. */
export function roman(number) {
  const digits = [[100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  let rest = number;
  for (const [value, letters] of digits) for (; rest >= value; rest -= value) out += letters;
  return out;
}

/** Folds a heading for comparison: letters and figures only, lower case, without accents. */
export const fold = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");

/** The end of the element of tag `tag` that opens at `at` in `html`, the same tags nested inside it counted. */
function elementEnd(html, at, tag) {
  const re = new RegExp(`<(/?)${tag}\\b[^>]*?(/?)>`, "g");
  re.lastIndex = at;
  let depth = 0;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    if (m[2]) continue;
    depth += m[1] ? -1 : 1;
    if (depth === 0) return m.index + m[0].length;
  }
  throw new Error(`an unclosed <${tag}> at ${at}: ${html.slice(at, at + 80)}`);
}

/** The words of a piece of HTML, as a caption is read: tags gone, entities decoded, spaces collapsed. */
const wordsOf = (html) =>
  decodeEntities(html.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();

/**
 * Each element an opening tag matching `opener` starts (`tag` its name), from its start to its end, replaced by what
 * `replace(element)` gives, or kept where it gives null.
 */
function replaceElements(html, opener, tag, replace) {
  let out = "";
  let from = 0;
  const re = new RegExp(opener.source, "g");
  for (let m = re.exec(html); m; m = re.exec(html)) {
    if (m.index < from) continue;
    const end = elementEnd(html, m.index, tag);
    const replacement = replace(html.slice(m.index, end));
    if (replacement === null) continue;
    out += html.slice(from, m.index) + replacement;
    from = end;
    re.lastIndex = end;
  }
  return out + html.slice(from);
}

/** A caption's page reference, as the prints set it under a picture: "(Page 248.)", "(p. 297).", "(page 303)." */
const PAGE_REFERENCE = /\((?:[Pp]age|p\.) ?\d+\.?\)\.?$/;
/** What may stand between a picture and its caption set apart below it: spaces, line breaks, a scan page's number. */
const BETWEEN = /^(?:\s|&#32;|<br\s*\/?>|<span><span class="pagenum[^"]*"[^>]*><\/span><\/span>)*/;

/**
 * A rendered page's HTML without its illustrations, each replaced by PICTURE, and the captions that went with them:
 * the templates that set a picture with its caption below it (a <div> or <span> styled "break-inside:avoid"), the
 * <figure>s with their <figcaption>, the pictures set alone (<span typeof="mw:File">, as the runes are), and the
 * caption a page sets apart under a picture (a <div> in small type, or one that ends on the page it faces, "(Page
 * 248.)"). Formulas (<math>) go too, with their picture.
 */
export function withoutIllustrations(html) {
  const captions = [];
  let out = replaceElements(html, /<(?:div|span)\b[^>]*\bstyle="[^"]*break-inside:\s*avoid[^"]*"[^>]*>/, "(?:div|span)", (element) => {
    if (!element.includes("<img")) return null;
    captions.push(wordsOf(element.replace(/<figure\b[\s\S]*?<\/figure>/g, "")));
    return PICTURE;
  });
  out = replaceElements(out, /<figure\b/, "figure", (element) => {
    captions.push(wordsOf(/<figcaption>([\s\S]*?)<\/figcaption>/.exec(element)?.[1] ?? ""));
    return PICTURE;
  });
  out = replaceElements(out, /<span\b[^>]*\btypeof="mw:File[^"]*"/, "span", () => PICTURE);
  out = replaceElements(out, /<span\b[^>]*\bclass="mwe-math-element/, "span", () => "").replace(/<math\b[\s\S]*?<\/math>/g, "");
  // A caption set apart under a picture, in a block of its own.
  let rest = out;
  out = "";
  for (let at = rest.indexOf(PICTURE); at >= 0; at = rest.indexOf(PICTURE)) {
    out += rest.slice(0, at + 1);
    rest = rest.slice(at + 1);
    const between = BETWEEN.exec(rest)[0];
    if (!rest.startsWith("<div", between.length)) continue;
    const end = elementEnd(rest, between.length, "div");
    const block = rest.slice(between.length, end);
    const words = wordsOf(block);
    const style = /^<div\b[^>]*style="([^"]*)"/.exec(block)?.[1] ?? "";
    if (words.length < 200 && (/font-size:\s*80%/.test(style) || PAGE_REFERENCE.test(words))) {
      captions.push(words);
      out += between;
      rest = rest.slice(end);
    }
  }
  out += rest;
  const furniture = replaceElements(out, /<div\b[^>]*class="[^"]*(?:ws-noexport|headertemplate|audioplayer)/, "div", () => "");
  if (/<img\b/.test(furniture)) throw new Error(`a picture is left on the page: ${furniture.slice(furniture.search(/<img\b/) - 200, furniture.search(/<img\b/))}`);
  return { html: out, captions };
}

/** A table cell's HTML as text inside a paragraph: block tags gone, so that the cell reads as one line. */
const cellHtml = (html) => html.replace(/<\/?(?:p|div|br)\b[^>]*>/g, " ").trim();

/**
 * A rendered page's HTML with each table read as a paragraph of lines, one per row, the cells of a row one space apart
 * (a cell that spans rows ends the last of them, as a figure a brace groups lines for), rows of rules and empty rows
 * left out; `tables` counts them.
 */
export function tablesAsLines(html, tables = { count: 0 }) {
  return html.replace(/<table\b[\s\S]*?<\/table>/g, (table) => {
    tables.count += 1;
    const rows = [...table.matchAll(/<tr\b[\s\S]*?<\/tr>/g)].map((row) =>
      [...row[0].matchAll(/<t([dh])\b([^>]*)>([\s\S]*?)<\/t\1>/g)].map((cell) => ({ html: cellHtml(cell[3]), span: Number(/rowspan="(\d+)"/.exec(cell[2])?.[1] ?? 1) })),
    );
    const own = rows.map(() => []);
    const spanned = rows.map(() => []);
    rows.forEach((cells, r) => cells.forEach((cell) => (cell.span > 1 ? spanned[Math.min(rows.length - 1, r + cell.span - 1)] : own[r]).push(cell.html)));
    const kept = own
      .map((cells, r) => [...cells, ...spanned[r]].filter((cell) => wordsOf(cell) && !/^[_=―—-]+$/.test(wordsOf(cell))).join(" "))
      .filter((line) => wordsOf(line));
    return `<p>${kept.join("<br />")}</p>`;
  });
}

/**
 * The text a page sets in small capitals and the transcription types in lower case ({{sc}}: a century's numeral, an
 * inscription, a label), in capitals, as the corpus shows small capitals; tags and entities are left as they are.
 */
const smallCapitals = (html) =>
  html.replace(/<span class="sc">([\s\S]*?)<\/span>/g, (span, inner) =>
    /\p{Lu}/u.test(decodeEntities(inner.replace(/<[^>]+>/g, ""))) ? span : `<span class="sc">${inner.split(/(<[^>]+>|&[#\w]+;)/).map((part, i) => (i % 2 ? part : part.toUpperCase())).join("")}</span>`,
  );

/**
 * One rendered page as read: { headings, paragraphs, captions, joined, tables }, renderedText's headings and paragraphs
 * (strings, or BREAK for a row of asterisks) after the illustrations are taken out (withoutIllustrations) and each
 * table is read as lines (tablesAsLines). A superscript o after a figure, or after the n of "numéro", is º, and text
 * set in small capitals that the transcription types in lower case is in capitals (smallCapitals). Where a picture
 * stood between two paragraphs that are one in the print, the text going on round it (the first ends on no stop, or on
 * a colon before words in lower case), the two are joined again (`joined` lists them); a picture inside a paragraph
 * leaves no trace. The spaces of the en to hair widths are word spaces.
 */
export function readPage(html) {
  const tables = { count: 0 };
  const { html: plain, captions } = withoutIllustrations(html);
  const prepared = tablesAsLines(smallCapitals(plain.replace(/(\d|\bn)<sup\b[^>]*>o<\/sup>/g, "$1º")), tables);
  const { headings, paragraphs, missingPages } = ws.renderedText(prepared);
  if (missingPages.length) throw new Error(`scan pages nobody typed: ${missingPages.join(", ")}`);
  // Each paragraph's text without its pictures, and whether a picture stood at its start or its end (or between it and
  // its neighbour, as a paragraph of its own).
  const read = paragraphs.map((paragraph) => {
    if (typeof paragraph !== "string") return { mark: paragraph };
    if (paragraph.split(PICTURE).some((side, k, sides) => k > 0 && /\S$/.test(sides[k - 1]) && /^\S/.test(side))) {
      throw new Error(`a picture inside a word: ${paragraph.slice(0, 80)}`);
    }
    const text = paragraph
      .replace(new RegExp(`[ ]*${PICTURE}[ ]*`, "g"), " ")
      .replace(/[\u2000-\u200A\u3000]/g, " ")
      .split("\n")
      .map((line) => line.replace(/ {2,}/g, " ").trim())
      .filter(Boolean)
      .join("\n");
    return { text, before: paragraph.trimStart().startsWith(PICTURE), after: paragraph.trimEnd().endsWith(PICTURE) };
  });
  for (const [i, p] of read.entries()) {
    if (p.text !== "" || !(p.before || p.after)) continue;
    if (read[i - 1]) read[i - 1].after = true;
    if (read[i + 1]) read[i + 1].before = true;
  }
  const joined = [];
  const out = [];
  const shift = []; // how many paragraphs before each read one were taken out or joined
  let taken = 0;
  let last = null; // the paragraph read last, which a picture may part from the next
  for (const [i, p] of read.entries()) {
    shift.push(taken);
    if ("mark" in p) {
      out.push(p.mark);
      last = null;
      continue;
    }
    if (!p.text) {
      taken += 1;
      continue;
    }
    const headed = headings.some((h) => h.index > (last?.at ?? i) && h.index <= i);
    if (last && (last.after || p.before) && !headed && (!/[.!?…:»)\]]$/.test(last.text) || (last.text.endsWith(":") && /^\p{Ll}/u.test(p.text)))) {
      joined.push(`${last.text.slice(-40).trim()} | ${p.text.slice(0, 40).trim()}`);
      last.text = `${last.text} ${p.text}`;
      last.after = p.after;
      out[out.length - 1] = last.text;
      taken += 1;
      continue;
    }
    last = { text: p.text, after: p.after, at: i };
    out.push(p.text);
  }
  const index = (n) => n - (n < shift.length ? shift[n] : taken);
  return { headings: headings.map((h) => ({ ...h, index: index(h.index) })), paragraphs: out, captions, joined, tables: tables.count };
}

/**
 * The chapter pages, rendered at their pinned revisions (`pages`: [title under `root`, revid]), after checking that
 * every scan page they are transcluded from is proofread or validated (checkQuality, asked in the pages' order, as
 * cached under the name `${id}-quality`).
 */
export async function loadChapters(helpers, { id, root, pages }) {
  const rendered = await ws.wsRenderedPages(
    helpers,
    pages.map(([title, revid]) => [revid, `${root}/${title}`]),
  );
  await ws.checkQuality(helpers, [...new Set(rendered.flatMap((page) => ws.scanPages(page.html)))], { what: id, name: `${id}-quality` });
  return rendered;
}

/** A row of dots alone, which the print sets for time passing or pages lost. */
const DOTS = /^(?:\. ?){3,}$/;

/**
 * The work's sections, ready for verneUnits: [{ label, book: null, paragraphs }], each paragraph { text, kind, before }
 * or BREAK, French spacing set. `chapters` are [label, paragraphs] in reading order, the paragraphs as readPage gives
 * them, without the headings and the lines around them that are no part of the text. `setApart` maps the first line of
 * a paragraph (as read, before spacing) to how it is read, and every entry must be met (`what` names the work):
 *   - "lines": lines set apart, each kept on a line of its own (a document, an inscription), and grouped whole;
 *   - "verse": the same, for verse; a verse paragraph after another starts a stanza;
 *   - "verse line": a line of the stanza before it, where the source sets each line as a paragraph;
 *   - "items": each line a paragraph of prose that starts a line (an inventory), or, for a paragraph of one line, that
 *     paragraph alone.
 * A key that ends on "…" names the paragraphs that open with what comes before it. Prose after lines set apart starts a
 * line again. A row of dots is a line set apart too (`dots` is how many the work has), and a row of asterisks a scene
 * break (the BREAK readPage gives; `breaks` is how many). `errata` ([as read, as printed, times]) are put right first,
 * each found as many times as it says, or it throws.
 */
export function verneSections(chapters, { what, setApart = new Map(), breaks = 0, dots = 0, errata = [] }) {
  const counts = errata.map(() => 0);
  const correct = (text) =>
    errata.reduce((out, [from, to], i) => {
      counts[i] += out.split(from).length - 1;
      return out.replaceAll(from, to);
    }, text);
  const seen = new Set();
  let found = 0;
  let rows = 0;
  const sections = chapters.map(([label, paragraphs]) => {
    const out = [];
    for (const paragraph of paragraphs) {
      if (typeof paragraph !== "string") {
        if (!out.length) throw new Error(`${what}: ${label} opens on a break`);
        out.push(BREAK);
        found += 1;
        continue;
      }
      const lines = correct(paragraph).split("\n");
      const row = lines.length === 1 && DOTS.test(lines[0]);
      if (row) rows += 1;
      const key = row ? null : setApart.has(lines[0]) ? lines[0] : [...setApart.keys()].find((k) => k.endsWith("…") && lines[0].startsWith(k.slice(0, -1)));
      const kind = row ? "lines" : key && setApart.get(key);
      if (key) seen.add(key);
      else if (lines.length > 1) throw new Error(`${what}: lines not set apart in ${label}: ${JSON.stringify(paragraph.slice(0, 80))}`);
      const previous = out.findLast((p) => p !== BREAK);
      const spaced = lines.map(frenchSpacing);
      if (kind === "items") {
        for (const line of spaced) out.push({ text: line, kind: "prose", before: "\n", item: true });
      } else if (kind === "lines" || kind === "verse") {
        out.push({ text: spaced.join("\n"), kind, before: previous?.kind === "verse" && kind === "verse" ? "\n\n" : "\n" });
      } else if (kind === "verse line") {
        if (previous?.kind !== "verse") throw new Error(`${what}: a line of verse after no verse in ${label}: "${lines[0]}"`);
        out.push({ text: spaced.join("\n"), kind: "verse", before: "\n" });
      } else if (kind) {
        throw new Error(`${what}: "${lines[0]}" set apart as "${kind}"`);
      } else {
        out.push({ text: spaced[0], kind: "prose", before: previous && (previous.kind !== "prose" || previous.item) ? "\n" : " " });
      }
    }
    if (out.at(-1) === BREAK) throw new Error(`${what}: ${label} ends on a break`);
    return { label, book: null, paragraphs: out.map((p) => (p === BREAK ? p : { text: p.text, kind: p.kind, before: p.before })) };
  });
  for (const key of setApart.keys()) if (!seen.has(key)) throw new Error(`${what}: "${key}" is set apart but not found`);
  for (const [i, [from, , times]] of errata.entries()) if (counts[i] !== times) throw new Error(`${what}: "${from}" found ${counts[i]} times, not ${times}`);
  if (found !== breaks) throw new Error(`${what}: ${found} scene breaks, not ${breaks}`);
  if (rows !== dots) throw new Error(`${what}: ${rows} rows of dots, not ${dots}`);
  return sections;
}

/**
 * The units of a work's sections (verneSections): their quotations carried as the corpus reads them (carriedSections,
 * whose `quotes` options are the work's: `reopened`, `continues`, `closeBefore`, `openAt`), then each section grouped
 * scene by scene (groupSection), the first unit after a break marked `breakBefore`.
 */
export function verneUnits(sections, helpers, { id, ...quotes }) {
  const carried = carriedSections(sections, { id, ...quotes });
  return carried.flatMap(({ label, paragraphs }) => groupSection(paragraphs, helpers, { id, section: label }));
}

/**
 * The work's chapter pages read (readPage) and pinned: throws unless the headings and paragraphs read have the SHA-256
 * `sha256`, and unless the pages hold `tables` tables, `captions` captions, and the paragraphs joined round a picture
 * listed in `joins` (the end of the first and the start of the second, 40 characters each, " | " between), or as many
 * as `joins` says.
 */
export function readChapters(pages, { id, sha256, tables = 0, captions, joins = [] }) {
  const read = pages.map(({ html }) => readPage(html));
  pinned(
    read.map(({ headings, paragraphs }) => [headings.map(({ level, title, index }) => [level, title, index]), paragraphs]),
    sha256,
    `${id}: the Wikisource pages`,
  );
  const count = (key) => read.reduce((n, page) => n + (typeof page[key] === "number" ? page[key] : page[key].filter(Boolean).length), 0);
  if (count("tables") !== tables) throw new Error(`${id}: ${count("tables")} tables, not ${tables}`);
  if (count("captions") !== captions) throw new Error(`${id}: ${count("captions")} captions, not ${captions}`);
  const met = read.flatMap((page) => page.joined);
  if (typeof joins === "number" ? met.length !== joins : met.join("\n") !== joins.join("\n")) throw new Error(`${id}: ${met.length} paragraphs joined round a picture:\n${met.join("\n")}`);
  return read;
}

// ── Voyage au centre de la Terre ─────────────────────────────────────────────────────────────────────────────────

const ID = "voyage-au-centre-de-la-terre";
const TITLE = "Voyage au centre de la Terre";
const ROOT = "Voyage au centre de la Terre";

/** The chapter pages, in order: [subpage, pinned revid]. */
export const PAGES = [
  3573351, 13955232, 3573353, 3573354, 3573355, 3573356, 3573357, 3573359, 3573360, 3573361, 10459455, 3573363, 3573365, 12496169, 3282832,
  3282833, 13955229, 3282835, 3282838, 3282840, 3282841, 3282843, 3282844, 3282845, 3282846, 3282849, 3282852, 3282853, 3282854, 3404706,
  3282857, 3282858, 3282859, 3282860, 3282861, 12463877, 3282863, 3282865, 3282866, 3282868, 3282869, 3282871, 3282874, 3282875, 3282876,
].map((revid, i) => [`Chapitre ${i + 1}`, revid]);
/** The SHA-256 of the pages' headings and paragraphs as read (readChapters). */
const PARAGRAPHS_SHA256 = "8be13c906ee4a5454d39a8980d6c673ddfb18f6327cbbc6d2a6b2786ef745e70";

/** The numeral the transcription heads a chapter with where it is not the chapter's own. */
const HEADING_SLIPS = { 44: "LXIV" };
/** The title over the first chapter, and the line that closes the last. */
const OPENING = "VOYAGE\nAU CENTRE DE LA TERRE";
const CLOSING = "FIN";

/** The paragraphs set apart, by their first line as read, and how each is read (verneSections). */
const SET_APART = new Map([
  ["m.rnlls esreuel seecJde", "lines"],
  ["J m n e G e", "lines"],
  ["JmneGe ee, trn t’bmia ! aiatü iepeb", "lines"],
  ["Je t’aime bien, ma petite Graüben !", "lines"],
  ["mmessunkaSenrA.icefdoK.segnittamurtn", "lines"],
  ["In Sneffels Yoculis craterem kem delibat", "lines"],
  ["Descends dans le cratère du Yocul", "lines"],
  ...["1º Un thermomètre…", "2º Un manomètre…", "3º Un chronomètre…", "4º Deux boussoles…", "5º Une lunette…", "6º Deux appareils…"].map((start) => [start, "items"]),
  ["Lundi 1er juillet.", "lines"],
  ["Chronomètre : 8 h. 17 m. du matin.", "lines"],
  ["Baromètre : 29 p. 7 l.", "lines"],
  ["Thermomètre : 6°.", "lines"],
  ["Direction : E.-S.-E.", "lines"],
  ["Thermomètre : + 32° centigr.", "lines"],
  ["Immanis pecoris custos, immanior ipse !", "verse"],
]);

/**
 * [as the transcription has it, as the print reads, how many times]: where the transcription departs from the print it
 * is transcluded from, each read on the scan (the leaf the comment names).
 */
export const ERRATA = [
  // Hans answers in his own tongue inside an exchange still open, which the print quotes in guillemets after the dash
  // of his reply: the words are set in “ ”, as French sets a quotation inside another, so that they are not read as
  // reopening the exchange.
  ["— « Vatten, » répondit le chasseur.", "— “Vatten,” répondit le chasseur.", 1],
  ["— « Nedat, » répondit Hans.", "— “Nedat,” répondit Hans.", 1],
  ["— « Nej, » répondit Hans.", "— “Nej,” répondit Hans.", 1],
  ["fermés, signe d’un tempérament", "fermés, signes d’un tempérament", 1], // leaf 14
  ["Oui, car il reste ouvert", "Oui, car il est ouvert", 1], // leaf 16
  ["il déployait soigneusement sur sa table", "il déployait soigneusement sur la table", 1], // leaf 17
  ["s’aimaient avec toute la patience", "s’aimaient avec la patience", 1], // leaf 24
  ["— Jésus ! nous n’avons donc plus", "— Jésus ! nous n’avons plus", 1], // leaf 28
  ["changeant, mère, arc ou mer ? » Le", "changeant, arc ou mère, mer » ? Le", 1], // leaf 30
  ["je m’endormis sur un bout du canapé", "je m’endormis sur un bout de canapé", 1], // leaf 32
  ["de sa table de travail, et moi à l’autre.", "de sa table de travail, moi à l’autre.", 1], // leaf 37
  ["nous prenions pied à Copenhague", "nous prenions pieds à Copenhague", 1], // leaf 52
  ["ses vieilles armes de pierre, ses hanaps", "ses vieilles armes de pierres, ses hanaps", 1], // leaf 52
  ["des lettres de recommandations pressantes", "des lettres de recommandation pressantes", 1], // leaf 56
  ["n’offrit aucun incident remarquable", "n’offrit aucun accident remarquable", 1], // leaf 58
  ["des savants ont déjà passé par ici ?", "des savants ont déjà passé ici ?", 1], // leaf 64
  ["explosions volcaniques et des commotions", "explosions volcaniques et de commotions", 1], // leaf 74
  ["assis sur des morceaux de lave, le regardaient", "assis sur des monceaux de lave, le regardaient", 1], // leaf 95
  ["tourner insensiblement vers l’astre radieux", "tourner insensiblement avec l’astre radieux", 1], // leaf 97
  ["l’autre s’éleva dans l’air", "l’autre s’éleva en l’air", 1], // leaf 100
  ["des castors, et nous nous glissions", "des castors, et nous glissions", 1], // leaf 110
  ["Mais mon tempérament de géologue l’emporta", "Mais mon tempérament géologue l’emporta", 1], // leaf 112
  ["vertes, serpentaient des filons métalliques", "vertes, serpentaient les filons métalliques", 1], // leaf 122
  ["pour lui le coup du désespoir", "pour lui le coup de désespoir", 1], // leaf 124
  ["il ne fallait même pas songer", "il ne fallait même plus songer", 1], // leaf 124
  ["trente lieues de rocs, d’océan, de continents", "trente lieues de rocs, d’océans, de continents", 1], // leaf 138
  ["Je le répéterai, et vous observerez", "Je le répéterai dès qu’il me parviendra, et vous observerez", 1], // leaf 146
  // The print closes the professor's first words and carries his speech on unmarked; it is reopened (and the print's
  // full stop after "oncle" is followed).
  ["« Quarante secondes, » dit alors mon oncle ; il s’est écoulé", "« Quarante secondes, » dit alors mon oncle. « Il s’est écoulé", 1], // leaf 146
  ["« Eh bien, cela se franchit, Axel ! »", "« Eh ! cela se franchit, Axel ! »", 1], // leaf 147
  ["je me sens ragaillardi", "je me sens tout ragaillardi", 1], // leaf 150
  ["point partie des deux cent mille", "point partie de deux cent mille", 1], // leaf 156
  ["J’allai m’asseoir alors", "J’allais m’asseoir alors", 1], // leaf 158
  ["un océan et des tempêtes", "un océan et ses tempêtes", 1], // leaf 163
  ["quantité d’eau douce se trouvaient", "quantité d’eau douce recueillie dans les rochers, se trouvaient", 1], // leaf 166
  ["sous des pressions de près de quatre cents", "sous des pressions de quatre cents", 1], // leaf 167
  ["Toute la vie de la terre se résume", "Toute la vie se résume", 1], // leaf 170
  ["« Un poisson ! s’écrie mon oncle.", "« Un poisson ! s’écria mon oncle.", 1], // leaf 168
  ["Les plantes disparaissent ;", "Les plantes disparaissaient ;", 1], // leaf 171
  ["le soleil et brillante comme lui", "le soleil et brillant comme lui", 1], // leaf 171
  ["que les Anglais nomment le lias", "que les Anglais nomment lias", 1], // leaf 175
  ["s’abat, se relève, se recourbe", "s’abat, se recourbe", 1], // leaf 178
  ["de lumière et de chaleur, et nous versait", "de lumière et de chaleur, nous versait", 1], // leaf 235
];

/**
 * The print leaves a speech's quotation open over the narration that follows it: the quotation is closed before the
 * paragraphs these words open (carryQuotations in scripts/works/fr/madame-bovary.mjs).
 */
export const CLOSE_BEFORE = [
  "J’obéis, et j’obtins la phrase",
  "Et mon oncle, à son grand",
  "Je me souvins alors que nous",
  "Lorsque la terre se refroidit peu",
  "Le professeur ne répondit pas.",
  "Je ne répondis pas, et j’allai",
  "Il faut croire que, sous",
  "Où\u202F? en bas\u202F! Je comprenais tout.",
];
/**
 * The replies that close a quotation the print never opened (narration, or a line that closes its own, comes before
 * them): the quotation is opened at the start of the replies these words open, which run on to the closing mark.
 */
export const OPEN_AT = [
  "—\u00A0Qu’as-tu donc\u202F? dit-elle",
  "—\u00A0Le recteur\u202F! répéta ce dernier.",
  "—\u00A0Il paraît qu’il faut aller plus haut",
  "—\u00A0Que signifie ce mot\u202F?",
  "—\u00A0En avant\u202F!\u202F» répondit mon oncle.",
  "—\u00A0Attention\u202F!\u202F» répétait mon oncle.",
  "—\u00A0Là-haut.\u202F»",
  "—\u00A0Bonjour, Hans, bonjour,",
  "—\u00A0Quoi\u202F! deux\u202F? Il prétend que",
  "—\u00A0Là-bas\u202F?\u202F» répond mon oncle.",
  "—\u00A0Eh\u202F! sans doute, geyser\u202F!",
  "—\u00A0Tiens\u202F! dit-il, tu avais donc",
  "—\u00A0L’eau est brûlante\u202F!\u202F»",
];

/** The novel's chapters as [label, paragraphs], from the pages read. */
export function chaptersOf(read) {
  return read.map(({ headings, paragraphs }, i) => {
    const n = i + 1;
    const label = `Chapitre ${roman(n)}`;
    const [heading, ...more] = headings;
    if (more.length || heading?.level !== 2 || heading.title !== (HEADING_SLIPS[n] ?? roman(n))) throw new Error(`${ID}: chapter ${n} is headed ${JSON.stringify(headings)}`);
    const before = paragraphs.slice(0, heading.index);
    if (before.join("|") !== (n === 1 ? OPENING : "")) throw new Error(`${ID}: before the heading of chapter ${n}: ${JSON.stringify(before)}`);
    let body = paragraphs.slice(heading.index);
    if (n === read.length) {
      if (body.at(-1) !== CLOSING) throw new Error(`${ID}: the last chapter ends on ${JSON.stringify(body.at(-1))}`);
      body = body.slice(0, -1);
    }
    return [label, body];
  });
}

/** The novel's sections (verneSections), from the rendered pages. */
export function sectionsOf(pages) {
  const read = readChapters(pages, { id: ID, sha256: PARAGRAPHS_SHA256, tables: 2, captions: 53, joins: [] });
  return verneSections(chaptersOf(read), { what: ID, setApart: SET_APART, dots: 37, errata: ERRATA });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Journey to the Center of the Earth",
  language: "fr",
  author: "Jules Verne",
  category: "novels",
  yearLabel: "1864",
  description:
    "Sur la foi d'un cryptogramme runique, le professeur Lidenbrock, son neveu Axel et le guide Hans descendent par le cratère du Sneffels jusqu'à une mer souterraine peuplée de monstres d'un autre âge.",
  books: [
    {
      title: TITLE,
      load: (helpers) => loadChapters(helpers, { id: ID, root: ROOT, pages: PAGES }),
      units: (pages, helpers) => {
        const units = verneUnits(sectionsOf(pages), helpers, { id: ID, reopened: 0, closeBefore: CLOSE_BEFORE, openAt: OPEN_AT });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
