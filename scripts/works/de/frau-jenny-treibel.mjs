// Frau Jenny Treibel, Theodor Fontane (1819–1898): the novel first printed in the Deutsche Rundschau and published as a
// book by F. Fontane & Co. in 1892, here in a later printing by S. Fischer, Berlin.
//
// Source: Project Gutenberg #46184, "Frau Jenny Treibel: Roman aus der Berliner Gesellschaft" (released 3 July 2014,
// updated 24 October 2024, prepared by Norbert H. Langkau, Martin Oswald and the Online Distributed Proofreading Team
// from page images of the print), read from Gutenberg's mirror: the ebook's HTML (pg46184-images.html, cached as
// .cache/web/de/gutenberg/pg46184-images.html) and its plain-text file (fetchText's .cache/gutenberg/46184.txt), each
// pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs, `pinned` in scripts/lib/sources/pin.mjs).
// The text is the HTML's, which sets the print's marks as it sets them: the single guillemets ›…‹ (the plain text,
// made for Latin-1, writes > and <), the apostrophe ’ and the dash —. The plain text is read against it word by word
// and mark by mark (checkAgainstText below), and the two agree throughout the novel.
//
// Edition: the title page reads "Frau Jenny Treibel / Roman aus der Berliner Gesellschaft / von Theodor Fontane /
// S. Fischer, Verlag, Berlin / Alle Rechte vorbehalten", undated: one of Fischer's printings of Fontane's novels in
// Fraktur, in the spelling of 1901 ("Tür", "Gegenteil", "Bedürfnis"), with no editor's matter. The Deutsches
// Textarchiv has no copy of the novel and de.wikisource no transcription; TextGrid's text is the Aufbau edition of
// 1973. This is a transcription proofread against an old printing of Fontane's text, so it is the source. The
// transcribers mended fourteen misprints (stops and quotation marks, "persöhnlich", "tutst", "Hildegar", a doubled
// "und", "lieb" for "liebe"), which they list at the end of the file.
//
// Cleaning, typography only: the transcribers' marks for letter-spaced and Antiqua words (the HTML's <em>) go, and so
// do the page numbers, the transcribers' notes and their list of corrections. Errata (ERRATA), the print's slips in
// its quotation marks, which leave a speech unopened or open twice: Etienne's answer, whose words go on after "sagte
// dieser" with no opening mark, and the Kommerzienrätin's drawn-out "ja, Treibel", narrated in a paragraph that opens
// with a stray ».
//
// Left out: the title page and its back ("Alle Rechte vorbehalten"), the closing "Ende", and the transcribers' notes
// and list. The novel has no preface or notes.
//
// Sections: the sixteen chapters as the print heads them ("Erstes Kapitel" … "Sechzehntes Kapitel"). The print parts
// the scenes inside a chapter with a wider space, which the HTML marks with its class "break" (the plain text with a
// row of asterisks): each is a scene break, and the passage after it opens after a hard break (`breakBefore`), which
// no merge crosses. The songs (Jenny's song, twice, and Korinna's "Wenn nach Dir ich oft vergebens") are verse, each
// line on a line of its own and a stanza after a blank line; the signatures of Jenny's letter are lines of their own.
//
// Passages: each chapter grouped scene by scene with quotedUnits below (groupBlocks, which cuts a sentence longer
// than a card at its clauses, joins a fragment too short for a passage to a neighbour and reads every passage back
// against the text, so that nothing is left out). A quotation in »…«, a »…« inside it and a ›…‹ that a passage cuts is
// closed where the passage ends and reopened where the next begins.
//
// The reader of these Gutenberg ebooks (loadEbook, ebookBlocks, checkAgainstText, blockText, typography, errataFor,
// quotedUnits, joinRepeats) is exported for the other German works read from Gutenberg's HTML: unterm-birnbaum,
// die-chronik-der-sperlingsgasse, die-judenbuche and peter-schlemihls-wundersame-geschichte.

import { decodeEntities } from "../../lib/html.mjs";
import { curlyUnpaired, quotesUnpaired } from "../../lib/corpus-rules.mjs";
import { GUTENBERG_MIRROR, gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { scaled } from "../../lib/languages.mjs";
import { joinUnits, repeatKey } from "../../lib/repeats.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { groupBlocks } from "../../lib/sources/prose-verse.mjs";
import { GENERIC_USER_AGENT } from "./_dta.mjs";
import { BREAK, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { chapterLabels } from "./effi-briest.mjs";

const ID = "frau-jenny-treibel";

// ── Shared: German ebooks read from Gutenberg's HTML ──────────────────────────────────────────────────────────────

/**
 * Gutenberg ebook `gutenberg` as { text, html }: the plain-text file through the build's fetchText, pinned by
 * `sha256` and without Gutenberg's boilerplate (gutenbergText), and the ebook's HTML from the mirror the build reads
 * Gutenberg from, fetched with the generic User-Agent of the German helpers (_dta.mjs), cached as
 * de/gutenberg/pg<id>-images.html and pinned by `htmlSha256`.
 */
export async function loadEbook(helpers, { id, gutenberg, sha256, htmlSha256 }) {
  const text = await gutenbergText(helpers, gutenberg, sha256);
  const url = `${GUTENBERG_MIRROR}/cache/epub/${gutenberg}/pg${gutenberg}-images.html`;
  const page = await helpers.fetchWeb(url, `de/gutenberg/pg${gutenberg}-images.html`, { headers: { "User-Agent": GENERIC_USER_AGENT } });
  const html = pinned(page, htmlSha256, `${id}: the HTML of Gutenberg #${gutenberg}`);
  return { text, html };
}

/** The elements that make a block of text of their own. */
const BLOCK_TAGS = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6", "li", "td", "th", "pre"]);
/** The elements that have no end tag. */
const VOID_TAGS = new Set(["br", "hr", "img", "meta", "link", "wbr", "col", "input"]);
/** U+FFFC OBJECT REPLACEMENT CHARACTER, where a block holds a picture. */
export const PICTURE = "\uFFFC";

/**
 * The ebook's body (between Gutenberg's header and footer) as blocks in reading order:
 *   { kind: "p", tag, classes, within, text }   a paragraph, a heading, a list item or a table cell: its text as the
 *                                              HTML has it, entities decoded, each run of the source's whitespace one
 *                                              space, a <br> a "\n" and a picture PICTURE;
 *   { kind: "line", classes, within, stanza, text }  a line of verse set as a span (span.i0, span.i2 …) in a stanza,
 *                                              `stanza` naming the stanza (or poem) it is in (by a number);
 *   { kind: "hr", classes, within }, { kind: "img", classes, within, alt }, { kind: "text", within, text } (text set
 *   outside any block).
 * `within` lists the elements a block sits in ("div.poem", "div.tnote"), `classes` its own classes. The page numbers
 * (span.pagenum, a.pagenum) go with what they hold, and so do the anchors of footnote calls (a.fnanchor, counted as
 * `notes` on the block that held them). A decorated initial is its letter: an <img class="initial"> in a block, or one
 * in a div.initial before the block it opens. A paragraph in a poem names it as `stanza` too. A block with no text and
 * no class (one that holds only a page number, or a space the HTML sets for room) is no block; one with a class but no
 * text stays (a blank the print leaves between two scenes).
 */
export function ebookBlocks(html, what) {
  const start = html.indexOf('<div id="pg-start-separator">');
  const end = html.indexOf('<div id="pg-end-separator">');
  if (start < 0 || end < 0) throw new Error(`${what}: Gutenberg's separators are not found in the HTML`);
  const body = html.slice(html.indexOf("</header>", start) + "</header>".length, html.lastIndexOf("<footer", end)).replace(/<!--[\s\S]*?-->/g, "");
  const blocks = [];
  const stack = [];
  let current = null;
  let skipped = 0;
  let initial = "";
  let ids = 0;
  const name = (element) => [element.tag, ...element.classes].join(".");
  const within = () => stack.map(name);
  for (const { 1: closing, 2: rawTag, 3: attributes, 4: rawText } of body.matchAll(/<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^>]*)>|([^<]+)/g)) {
    if (rawText !== undefined) {
      if (skipped) continue;
      const text = decodeEntities(rawText).replace(/\s+/g, " ");
      if (current) current.text += text;
      else if (text.trim()) blocks.push({ kind: "text", within: within(), text });
      continue;
    }
    const tag = rawTag.toLowerCase();
    const classes = (/\bclass="([^"]*)"/.exec(attributes)?.[1] ?? "").split(/\s+/).filter(Boolean);
    if (closing) {
      const at = stack.findLastIndex((element) => element.tag === tag);
      if (at < 0) throw new Error(`${what}: a stray </${tag}> in the HTML`);
      for (const element of stack.splice(at)) {
        if (element.skip) skipped--;
        if (current?.element === element) {
          const { element: _, ...block } = current;
          if (block.text.trim() || block.notes || block.classes.length) blocks.push(block);
          current = null;
        }
      }
      continue;
    }
    if (skipped) {
      if (!VOID_TAGS.has(tag) && !/\/\s*$/.test(attributes)) stack.push({ tag, classes, skip: false });
      continue;
    }
    if (tag === "br") {
      if (current) current.text += "\n";
      continue;
    }
    if (tag === "img") {
      const alt = decodeEntities(/\balt="([^"]*)"/.exec(attributes)?.[1] ?? "");
      if (classes.includes("initial")) {
        if (!current) throw new Error(`${what}: a decorated initial outside a block`);
        current.text += alt;
      } else if (!current && stack.some((element) => element.tag === "div" && element.classes.includes("initial"))) initial += alt;
      else if (current) current.text += PICTURE;
      else blocks.push({ kind: "img", classes, within: within(), alt });
      continue;
    }
    if (tag === "hr") {
      if (current) throw new Error(`${what}: a rule inside a block`);
      blocks.push({ kind: "hr", classes, within: within() });
      continue;
    }
    if (VOID_TAGS.has(tag) || /\/\s*$/.test(attributes)) continue;
    const skip = classes.includes("pagenum") || classes.includes("fnanchor");
    const element = { tag, classes, skip, id: ++ids };
    if (skip) {
      skipped++;
      if (classes.includes("fnanchor")) {
        if (!current) throw new Error(`${what}: a footnote call outside a block`);
        current.notes = (current.notes ?? 0) + 1;
      }
    }
    if (!skip && BLOCK_TAGS.has(tag)) {
      if (current) throw new Error(`${what}: a <${tag}> inside a <${current.tag}>: "${current.text.slice(0, 60)}"`);
      const poem = stack.findLast((e) => e.tag === "div" && (e.classes.includes("stanza") || e.classes.includes("poem")));
      current = { element, kind: "p", tag, classes, within: within(), ...(poem ? { stanza: poem.id } : {}), text: initial };
      initial = "";
    } else if (!skip && !current && tag === "span" && classes.some((c) => /^i\d+$/.test(c))) {
      const poem = stack.findLast((e) => e.tag === "div" && (e.classes.includes("stanza") || e.classes.includes("poem")));
      if (!poem) throw new Error(`${what}: a line of verse outside a poem`);
      current = { element, kind: "line", classes, within: within(), stanza: poem.id, text: "" };
    }
    stack.push(element);
  }
  if (stack.length || current) throw new Error(`${what}: the HTML leaves ${stack.map(name).join(", ")} open`);
  if (initial) throw new Error(`${what}: a decorated initial before no block`);
  return blocks;
}

/** A block's text as the work reads it: its whitespace one space each, trimmed, and its line breaks kept. */
export const blockText = (text) =>
  text
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");

/**
 * The print's typography where the HTML sets it otherwise: with `dash`, the en dash its transcribers set for the dash
 * (the plain text's "--") is the dash, —, as the corpus sets it.
 */
export const typography = (text, { dash = false } = {}) => (dash ? text.replaceAll("–", "—") : text);

/** A row of asterisks alone on its line: the plain text's mark for a scene break. */
const ASTERISKS = /^[ \t]*\*(?:[ \t]+\*)+[ \t]*$/gm;

/**
 * Reads the HTML's text against the plain-text file of the same ebook, word by word and mark by mark, from the first
 * occurrence of `from` in each to the first of `to` after it (and through it, with `through`), and throws at the
 * first place they differ. The two are one transcription set in two ways, and this proves that the HTML read here
 * loses, adds or changes nothing:
 *   - the HTML: every block's text but those `skip` names (a row of asterisks set as a paragraph), its marks set as the
 *     plain text sets them (`marks`: { "’": "'", "›": ">" … });
 *   - the plain text, its line ends as "\n": its marks for letter-spaced, Antiqua and bold words (`markup`, a RegExp
 *     of the characters), its "[Illustration]" lines and its rows of asterisks taken out, and `differences`, [plain,
 *     HTML, times], put as the HTML has them: the few places where the two files set a passage differently (a
 *     transliteration the HTML gives in Greek), each found `times` times.
 * Whitespace is not compared. Returns how many words were read.
 */
export function checkAgainstText(blocks, text, { what, from, to, through = false, marks = {}, markup = /[_=#]/g, differences = [], skip = () => false }) {
  let plain = text.replace(/\r\n?/g, "\n");
  for (const [printed, read, times] of differences) {
    const found = plain.split(printed).length - 1;
    if (found !== times) throw new Error(`${what}: the plain text has "${printed}" ${found} times, not ${times}`);
    plain = plain.replaceAll(printed, read);
  }
  plain = plain.replace(markup, "").replace(/\[Illustration\]/g, "").replace(ASTERISKS, "");
  const html = blocks
    .filter((block) => block.text !== undefined && !skip(block))
    .map((block) => block.text.replaceAll(PICTURE, ""))
    .join(" ")
    .replace(/[^\s]/gu, (mark) => marks[mark] ?? mark);
  const region = (source, name) => {
    const a = source.indexOf(from);
    const b = source.indexOf(to, a);
    if (a < 0 || b < 0) throw new Error(`${what}: "${a < 0 ? from : to}" is not found in the ${name}`);
    return source.slice(a, through ? b + to.length : b).split(/([\p{L}\p{N}]+)/u);
  };
  const [ours, theirs] = [region(html, "HTML"), region(plain, "plain text")];
  for (let i = 0; i < Math.max(ours.length, theirs.length); i++) {
    if ((ours[i] ?? "").replace(/\s+/g, "") === (theirs[i] ?? "").replace(/\s+/g, "")) continue;
    const near = (tokens) => tokens.slice(Math.max(0, i - 6), i + 6).join("").replace(/\s+/g, " ");
    throw new Error(`${what}: the HTML and the plain text differ: "${near(ours)}" against "${near(theirs)}"`);
  }
  return (ours.length - 1) / 2;
}

/**
 * Errata, [as printed, as read, how many times (1 if not given)], made in the text of the blocks that hold them:
 * { apply, check }, `apply(text)` making them in one block's text and `check()` throwing unless each was found as
 * often as it says.
 */
export function errataFor(errata, what) {
  const found = errata.map(() => 0);
  const apply = (text) =>
    errata.reduce((out, [printed, read], i) => {
      const n = out.split(printed).length - 1;
      found[i] += n;
      return n ? out.replaceAll(printed, read) : out;
    }, text);
  const check = () =>
    errata.forEach(([printed, , times = 1], i) => {
      if (found[i] !== times) throw new Error(`${what}: the erratum "${printed}" is found ${found[i]} times, not ${times}`);
    });
  return { apply, check };
}

/**
 * The two ways the prints quote (quotedUnits' `style`): »…« with ›…‹ inside (`reversed`), and „…“ with ‚…‘ inside
 * (`low`). `open`, `close` and `single` are the print's marks; `inner` the marks a quotation inside another is set in
 * while a scene is grouped, styles groupBlocks closes and reopens where a passage cuts one (`innerStyles`): a »…«
 * inside an open »…« in „…“, a „…“ inside an open „…“ in »…«, which German closes a sentence with as it does with
 * « and “, and the single marks in the white corner marks 『』 (no German text has them). After grouping each is set
 * back: the print's in their places, those a cut added in the print's style.
 */
const STYLES = {
  reversed: { open: "»", close: "«", single: ["›", "‹"], inner: { "»": "„", "«": "“", "›": "『", "‹": "』" }, innerStyles: ["low", "corner", "whiteCorner"] },
  low: { open: "„", close: "“", single: ["‚", "‘"], inner: { "„": "»", "“": "«", "‚": "『", "‘": "』" }, innerStyles: ["reversed", "corner", "whiteCorner"] },
};
/** The marks a quotation `spans` names inside another it names is set in while a scene is grouped: the corner marks. */
const NESTED_SPAN = ["「", "」"];

/** How many of `mark` a text holds. */
const countOf = (text, mark) => text.split(mark).length - 1;

/**
 * Throws unless each unit of a scene opens and closes the quotations it starts or ends inside, as the print's marks
 * have them open there: the opening marks before a unit's first letter or figure must be as many as the quotations
 * open at that letter, and the closing marks after its last as many as are open at that one, the double and the single
 * marks each. The quotations are read over the whole scene, and with `reopens` a paragraph opening with a mark while
 * a quotation of its kind is open reopens it, as most prints do, rather than opening another (a print that never
 * reopens one sets such a mark for a quotation inside the open one). `units` are the scene's, as the cards read them;
 * `blocks`, its blocks as printed; `style`, one of STYLES. The single marks of a block `untracked` names are not
 * counted.
 */
function checkQuotations(units, blocks, where, { open: o, close: c, single: [so, sc] }, { untracked, reopens }) {
  const depths = [];
  let [d, s] = [0, 0];
  for (const block of blocks) {
    const singles = !untracked.some((snippet) => block.text.includes(snippet));
    const lead = /^[^\p{L}\p{N}]*/u.exec(block.text)[0];
    let [reopen, reopenSingle] = [reopens && d > 0 && lead.includes(o), reopens && s > 0 && lead.includes(so)];
    for (const ch of block.text) {
      if (ch === o) reopen ? (reopen = false) : d++;
      else if (ch === c) d = Math.max(0, d - 1);
      else if (ch === so && singles) reopenSingle ? (reopenSingle = false) : s++;
      else if (ch === sc && singles) s = Math.max(0, s - 1);
      else if (/[\p{L}\p{N}]/u.test(ch)) depths.push([d, singles ? s : null]);
    }
  }
  let at = 0;
  for (const unit of units) {
    const letters = (unit.text.match(/[\p{L}\p{N}]/gu) ?? []).length;
    const head = /^[^\p{L}\p{N}]*/u.exec(unit.text)[0];
    const tail = /[^\p{L}\p{N}]*$/u.exec(unit.text)[0];
    const [first, last] = [depths[at], depths[at + letters - 1]];
    at += letters;
    if (!first || !last) throw new Error(`${where}: the units do not follow the scene's text`);
    const doubles = countOf(head, o) !== first[0] || countOf(tail, c) !== last[0];
    const singles = first[1] !== null && last[1] !== null && (countOf(head, so) !== first[1] || countOf(tail, sc) !== last[1]);
    if (doubles || singles) throw new Error(`${where}: a passage that does not open or close the ${doubles ? o + c : so + sc} the text has open (${first} at its start, ${last} at its end): "${unit.text.slice(0, 80)}" … "${unit.text.slice(-40)}"`);
  }
  if (at !== depths.length) throw new Error(`${where}: the units do not hold the scene's text`);
}

/**
 * The units of a work that quotes in »…« with ›…‹ inside (`style` "reversed") or in „…“ with ‚…‘ inside ("low"), from
 * its sections [{ label, scenes }] (each scene the blocks of scenesOf in
 * scripts/works/de/die-elixiere-des-teufels.mjs): each scene grouped with groupBlocks
 * (scripts/lib/sources/prose-verse.mjs), which cuts a sentence longer than a card at its clauses (after a comma where
 * no ; or : will do), joins a fragment too short for a passage to a neighbour, closes and reopens a quotation a passage
 * cuts, and reads every passage back against the text; the first unit of each scene after the first opens after a hard
 * break (`breakBefore`), which no merge crosses. groupProse reads a paragraph as opening outside any quotation, as the
 * prints set a speech of several paragraphs, each reopening it; a closing mark with none open in the paragraph closes
 * one the paragraph carries on (the last line of a letter), and stays. A quotation the print opens once and closes
 * paragraphs later, with no mark to reopen it in between (a letter quoted whole, from its salutation or its place and
 * date to its signature; a story a character tells over many paragraphs) is named in `spans`, [its first words, with
 * the mark that opens it; its last words, with the mark that closes it; and 2 for one inside another `spans` names],
 * each found once, and its two marks are set as an inner quotation's while the scene is grouped (one inside another in
 * the corner marks 「」), which groupBlocks tracks over the whole scene. `reopens: false` tells checkQuotations that the
 * print never reopens a quotation at a paragraph's start. The single marks of a paragraph listed in `untracked` (a
 * snippet of each) are not tracked. Every passage keeps its marks paired, and is then read against the print's marks
 * (checkQuotations): it opens and closes each quotation it starts or ends inside. `abbreviations` (a Set of words, in
 * lower case, without their full stop) are the work's own words whose full stop ends no sentence, which the language's
 * helpers (`language`) then split and group by too.
 */
export function quotedUnits(sections, language, what, { style: name = "reversed", untracked = [], spans = [], reopens = true, abbreviations } = {}) {
  // The language's helpers, with the work's own abbreviations added to every grouping and sentence split.
  const helpers = abbreviations
    ? {
        ...language,
        groupProse: (paragraphs, options = {}) => language.groupProse(paragraphs, { ...options, sentences: { abbreviations, ...options.sentences } }),
        splitSentences: (text, options = {}) => language.splitSentences(text, { abbreviations, ...options }),
      }
    : language;
  const style = STYLES[name];
  const { open: o, close: c, single, inner: INNER, innerStyles } = style;
  // A mark as encoded → the print's; the nested spans' corner marks too.
  const ADDED = { ...Object.fromEntries(Object.entries(INNER).map(([mark, encoded]) => [encoded, mark])), [NESTED_SPAN[0]]: o, [NESTED_SPAN[1]]: c };
  const ENCODED = new RegExp(`[${[...Object.values(INNER), ...NESTED_SPAN].join("")}]`, "g");
  const MARKS = new RegExp(`[${o}${c}${single.join("")}]`, "g");
  const unpaired = (text) => (name === "low" ? curlyUnpaired(text, "de") : quotesUnpaired(text, "de"));
  const used = spans.map(() => [0, 0]);
  const all = sections.flatMap(({ scenes }) => scenes.flat().map((block) => block.text));
  spans.forEach(([first, last]) => {
    for (const snippet of [first, last]) {
      const found = all.reduce((n, text) => n + text.split(snippet).length - 1, 0);
      if (found !== 1) throw new Error(`${what}: the quotation's words "${snippet}" are found ${found} times, not once`);
    }
  });
  const units = sections.flatMap(({ label, scenes }) =>
    scenes.flatMap((scene, k) => {
      const where = `${what}: ${label}`;
      const marks = [];
      const blocks = scene.map((block) => {
        if (ENCODED.test(block.text)) throw new Error(`${where}: a text with ${Object.values(INNER).join(" ")}: "${block.text.slice(0, 60)}"`);
        ENCODED.lastIndex = 0;
        const singles = !untracked.some((snippet) => block.text.includes(snippet));
        // The marks of the quotations `spans` names: where each opens, and where it closes, and how deep it is.
        const spanMarks = new Map();
        spans.forEach(([first, last, level = 1], i) => {
          for (const [snippet, end, mark] of [[first, 0, o], [last, 1, c]]) {
            if (snippet.at(end ? -1 : 0) !== mark) throw new Error(`${what}: the quotation's words "${snippet}" do not ${end ? "end" : "open"} with ${mark}`);
            for (let at = block.text.indexOf(snippet); at >= 0; at = block.text.indexOf(snippet, at + 1)) {
              used[i][end]++;
              spanMarks.set(end ? at + snippet.length - 1 : at, level === 1 ? INNER[mark] : NESTED_SPAN[end]);
            }
          }
        });
        let depth = 0;
        const inner = (mark, encoded = INNER[mark]) => (marks.push([mark, encoded]), encoded);
        const text = block.text.replace(MARKS, (mark, at) => {
          if (single.includes(mark)) return singles ? inner(mark) : mark;
          if (spanMarks.has(at)) return inner(mark, spanMarks.get(at));
          if (mark === o) return ++depth >= 2 ? inner(mark) : mark;
          if (depth === 0) return mark;
          return depth-- >= 2 ? inner(mark) : mark;
        });
        return { ...block, text };
      });
      const grouped = groupBlocks(blocks, helpers, { what: where, quoteStyle: name, inner: innerStyles, commas: true, fragments: "before" });
      let n = 0;
      const out = grouped.map((unit, i) => {
        const [opens, closes] = [unit.opens ?? "", unit.closes ?? ""];
        const body = unit.text.slice(opens.length, unit.text.length - closes.length).replace(ENCODED, (mark) => {
          if (marks[n]?.[1] !== mark) throw new Error(`${where}: an inner quotation mark out of place: "${unit.text.slice(0, 60)}"`);
          return marks[n++][0];
        });
        const [opened, closed] = [opens.replace(ENCODED, (mark) => ADDED[mark]), closes.replace(ENCODED, (mark) => ADDED[mark])];
        const text = opened + body + closed;
        if (unpaired(text)) throw new Error(`${where}: a passage with its quotation marks unpaired: "${text.slice(0, 80)}"`);
        return { section: label, ...unit, text, ...(opens ? { opens: opened } : {}), ...(closes ? { closes: closed } : {}), ...(k > 0 && i === 0 ? { breakBefore: true } : {}) };
      });
      if (n !== marks.length) throw new Error(`${where}: ${marks.length - n} inner quotation marks not set back`);
      checkQuotations(out, scene, where, style, { untracked, reopens });
      return out;
    }),
  );
  used.forEach(([opened, closed], i) => {
    if (opened !== 1 || closed !== 1) throw new Error(`${what}: the quotation "${spans[i][0]}" … "${spans[i][1]}" is found ${opened} and ${closed} times, not once`);
  });
  return units;
}

/**
 * The units with each one whose words repeat another's (repeatKey in scripts/lib/repeats.mjs, which reads letters and
 * figures alone: Jenny's song, sung twice, has its last two stanzas so) joined whole to the unit after it in its scene,
 * or failing that the one before, where the two fit on a card (`scaled(650)`, groupProse's hardMax). The build merges
 * a verbatim repeat into a neighbour too, but borrows the neighbour's adjacent sentence where the whole would not fit,
 * which may cut a line of verse ("Was soll Gold? / Ich liebe Rosen"); joined here, the build finds none to merge.
 * Throws where a repeat cannot be joined, or where one is left.
 */
export function joinRepeats(units, what, lang = "de") {
  const max = scaled(650, lang);
  const counts = new Map();
  for (const unit of units) counts.set(repeatKey(unit.text), (counts.get(repeatKey(unit.text)) ?? 0) + 1);
  const out = [];
  for (let i = 0; i < units.length; i++) {
    const unit = units[i];
    if (counts.get(repeatKey(unit.text)) === 1) {
      out.push(unit);
      continue;
    }
    const next = units[i + 1];
    const fits = (a, b) => a.section === b.section && !b.breakBefore && joinUnits(a, b, " ", lang).text.length <= max;
    if (next && fits(unit, next)) {
      out.push(joinUnits(unit, next, " ", lang));
      i++;
    } else if (out.length && fits(out.at(-1), unit)) out.push(joinUnits(out.pop(), unit, " ", lang));
    else throw new Error(`${what}: a passage repeated word for word joins neither neighbour: "${unit.text.slice(0, 60)}"`);
  }
  const keys = out.map((unit) => repeatKey(unit.text));
  if (new Set(keys).size !== keys.length) throw new Error(`${what}: passages still repeated word for word`);
  return out;
}

/** A stanza's lines from a paragraph of verse set with <br>, its stanzas parted by an empty line. */
export const stanzasOf = (text) =>
  text
    .split(/\n\s*\n/)
    .map((stanza) => blockText(stanza).split("\n"))
    .filter((lines) => lines.length && lines[0]);

// ── Frau Jenny Treibel ────────────────────────────────────────────────────────────────────────────────────────────

const GUTENBERG = 46184;
const SHA256 = "37f5046d2d3bfe7bc9d5554b4da4fc7b6672c51110cab32d0f413dc99a6b0bfc";
const HTML_SHA256 = "797cca367ba3d22924f63d700dcd8cb9eb5776abfd1a8dee5d9630029ae5898d";

export const LABELS = chapterLabels(16);
/** The scene breaks inside the chapters (the paragraphs of class "break"). */
export const SCENE_BREAKS = 23;
/** The paragraph that closes the novel, left out. */
const END = "Ende";
/** How the plain text sets the HTML's marks (the Latin-1 file has no › ‹ ’ —). */
export const MARKS = { "’": "'", "›": ">", "‹": "<", "—": "--" };

/** Errata, [as printed, as read, how many times (1 if not given)]: the print's slips in its quotation marks. */
export const ERRATA = [
  // Etienne's answer goes on after "sagte dieser" with no opening mark, though a « closes it (p. 78).
  ["»Gewiß«, sagte dieser. Von der George Sand.", "»Gewiß«, sagte dieser. »Von der George Sand."],
  // A paragraph of narration that opens with a stray » (p. 136).
  ["»Die Kommerzienrätin antwortete mit einem langgedehnten", "Die Kommerzienrätin antwortete mit einem langgedehnten"],
  // Distelkamp's speeches close the words they quote and the speech itself with one mark, as the print then did: the
  // second is put in, so that each quotation closes with its own (pp. 67, 68).
  ["denn jeder kann sie brauchen.«", "denn jeder kann sie brauchen.««"],
  ["Herr Direktor, dann bitt’ ich ...«", "Herr Direktor, dann bitt’ ich ...««"],
];

/** The novel as chapters [{ label, scenes }], each chapter's scenes parted at the print's breaks (scenesOf). */
export function readTreibel({ text, html }) {
  const blocks = ebookBlocks(html, ID);
  checkAgainstText(blocks, text, { what: ID, from: "Erstes Kapitel", to: "Liste korrigierter Druckfehler", marks: MARKS });
  const errata = errataFor(ERRATA, ID);
  const read = (raw) => errata.apply(blockText(raw));
  const first = blocks.findIndex((block) => block.kind === "p" && block.tag === "h2");
  const last = blocks.findIndex((block) => block.kind === "p" && block.text === END);
  if (first < 0 || last < first) throw new Error(`${ID}: the chapters are not found`);
  const chapters = [];
  let breaks = 0;
  for (const block of blocks.slice(first, last)) {
    if (block.kind === "hr" && block.classes.join() === "chap") continue;
    if (block.kind === "p" && block.tag === "h2") {
      chapters.push({ label: blockText(block.text), blocks: [] });
      continue;
    }
    if (block.kind !== "p" || block.tag !== "p" || block.within.length || block.text.includes(PICTURE)) {
      throw new Error(`${ID}: a ${block.kind} block (${block.tag ?? ""}.${block.classes?.join(".")}) in ${chapters.at(-1)?.label}`);
    }
    chapters.at(-1).blocks.push(block);
  }
  const out = chapters.map(({ label, blocks: chapter }) => {
    const items = chapter.flatMap((block, i) => {
      const before = i > 0 && block.classes.includes("break") ? [BREAK] : [];
      if (block.classes.includes("poem")) return [...before, ...stanzasOf(block.text).map((lines) => ({ lines: lines.map(read) }))];
      if (block.classes.includes("signature")) return [...before, { text: read(block.text), line: true }];
      const known = ["noindent", "initial", "break"];
      if (block.classes.some((c) => !known.includes(c))) throw new Error(`${ID}: a paragraph of class "${block.classes.join(" ")}" in ${label}`);
      return [...before, { text: read(block.text) }];
    });
    breaks += items.filter((item) => item === BREAK).length;
    return { label, scenes: scenesOf(items, (item) => item, `${ID}: ${label}`) };
  });
  errata.check();
  if (out.map((chapter) => chapter.label).join("|") !== LABELS.join("|")) throw new Error(`${ID}: the chapters are ${out.map((c) => c.label).join(", ")}`);
  if (breaks !== SCENE_BREAKS) throw new Error(`${ID}: ${breaks} scene breaks, not ${SCENE_BREAKS}`);
  return out;
}

export default {
  id: ID,
  title: "Frau Jenny Treibel",
  englishTitle: "Jenny Treibel",
  language: "de",
  author: "Theodor Fontane",
  category: "novels",
  yearLabel: "1892",
  description:
    "Die Berliner Kommerzienrätin Jenny Treibel, Tochter eines kleinen Materialwarenhändlers, schwärmt für Poesie und das Höhere, verhindert aber mit allen Mitteln, dass ihr Sohn Leopold die mittellose Professorentochter Korinna Schmidt heiratet, die am Ende ihren Vetter Marcell nimmt.",
  books: [
    {
      title: "Frau Jenny Treibel",
      load: (helpers) => loadEbook(helpers, { id: ID, gutenberg: GUTENBERG, sha256: SHA256, htmlSha256: HTML_SHA256 }),
      units: (source, helpers) => joinRepeats(quotedUnits(readTreibel(source), helpers, ID), ID),
    },
  ],
};
