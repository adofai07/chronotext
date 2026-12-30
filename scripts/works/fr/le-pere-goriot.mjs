// Le Père Goriot, Honoré de Balzac (Revue de Paris, 1834–1835; Werdet, 1835), in the text of La Comédie humaine.
//
// Source: Project Gutenberg #55860, "La Comédie humaine - Volume 09. Scènes de la vie parisienne - Tome 01" (released
// 31 October 2017, produced by Claudine Corbasson, Hans Pieterse and the Online Distributed Proofreading Team from page
// images of The Internet Archive's Canadian Libraries), the file fetchText caches as .cache/gutenberg/55860.txt, pinned
// by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). Its title page reads "Paris, Furne, J. J.
// Dubochet et Cie, J. Hetzel, 1843": the ninth volume of the Furne edition, the last Balzac revised himself, and the
// only Furne volume of the novels found transcribed. Edition: Balzac's final printed text (his handwritten corrections
// on his own copy, the "Furne corrigé", are found only in twentieth-century critical editions, whose editors' work is
// avoided). The transcribers mended the printer's slips, which they list at the end, and the punctuation here and
// there.
//
// What is taken: the dedication to Geoffroy-Saint-Hilaire and the novel, from "Madame Vauquer, née de Conflans" to
// "chez madame de Nucingen.", with Balzac's place and date under it ("Saché, septembre 1834."). Left out: the
// transcribers' "Au lecteur" note, the title pages, Histoire des Treize (the volume's first work), the [Illustration]
// lines with their captions, the table of contents and the transcribers' list of corrections.
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—); French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), in place of the transcription's unspaced marks and
// of the dashes it runs together with the words on either side. The no-break spaces the transcription sets between
// words stay (in the dedication's heading, and in "l'A B C"). The print's spelling stays ("long-temps", "orfévre").
//
// Lines set apart, as the print sets them in small type or verse: the inscription under the statue of Love, the scraps
// of songs Vautrin hums, the letters (each paragraph on a line of its own, its signature too) and the dedication; each
// line of verse is kept on a line of its own, and the prose after them starts a line again.
//
// Sections: the dedication ("Dédicace"), then the novel, which Balzac left undivided in this edition (he took out the
// chapter titles of the first editions): each passage is cited by the stage of the novel it falls in, its passages in
// five equal runs, as a tale with no parts of its own is (Début, Première partie, Milieu, Dernière partie, Fin:
// TALE_STAGES.fr).
//
// Grouping: groupCut (scripts/lib/sources/long-sentences.mjs), which groups as groupProse does after cutting each
// sentence longer than a card at its clauses, after a comma where no ; or : will do; a fragment too short for a passage
// of its own joins a neighbour. No sentence ends inside a line of verse or of lines set apart, so a passage ends only
// where such a line does, nor inside a quotation inside another (groupProse closes and reopens only one); a letter's
// salutation shares its passage with what it heads. Nothing of the novel is left out: the module throws if anything
// would be. Each passage is then read back against the text, character by character (readBack), which proves that
// nothing is lost, repeated or changed, and gives it the text's own whitespace: the line breaks of the lines set apart
// and before the prose after them, which grouping joins with spaces, and the no-break spaces French sets. The only
// characters a passage may add are the guillemets grouping sets where it cuts a quotation, with their narrow no-break
// space, recorded as its `opens` and `closes`; where a guillemet de suite carries the quotation on, grouping's mark
// beside it goes.
//
// The reader of the Comédie humaine volumes (readComedie, groupComedie, stageUnits, quotationFaults) is exported for
// the other works built from the same Gutenberg series, whose transcriptions share this layout: eugenie-grandet,
// illusions-perdues and splendeurs-et-miseres-des-courtisanes. It also carries on with the guillemet de suite a
// quotation the print reopens with « (reopenQuotations), keeps a letter's interludes with the quoted words around them
// (`interludes`), and can group a run of paragraphs as one with budgets of its own (`join`, `prose`).

import { TALE_STAGES } from "../../lib/corpus-rules.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { groupCut } from "../../lib/sources/long-sentences.mjs";

const ID = "le-pere-goriot";
const GUTENBERG = 55860;
const SHA256 = "2e0b05269c964953aed9b94ac9b7a3679d751ad17d20173034a9dd26c9d937d8";
const TITLE = "Le Père Goriot";

/** Where the novel is in the volume: the heading it opens under, and the line the volume's own matter opens with. */
const VOLUME = { title: ["LE PÈRE GORIOT."], end: ["FIN DU NEUVIÈME VOLUME."] };

// ── The Comédie humaine volumes ──────────────────────────────────────────────────────────────────────────────────

/** A row of asterisks, which parts two scenes. */
export const BREAK = Symbol("break");
/** The section of a work's dedication. */
export const DEDICATION = "Dédicace";
/**
 * U+2060 WORD JOINER, between a stop and the space after it inside a line of verse or of lines set apart while the text
 * is grouped, so that the sentence rules see no sentence end there and a passage ends only where a line does. Taken
 * out again after grouping.
 */
const GLUE = "\u2060";
/**
 * U+02BF MODIFIER LETTER LEFT HALF RING, put after the space of a guillemet de suite that the print sets before the dots
 * of words left out ("»..... Il m'a fallu", des Grassins's letter read out in Eugénie Grandet) while the text is
 * grouped: groupProse knows a guillemet de suite by the word or opening mark after it (continuesAngle in
 * scripts/lib/chunker.mjs), and would read this one as closing the quotation. Taken out again after grouping.
 */
const SUITE = "\u02BF";
/** U+001F UNIT SEPARATOR, where two paragraphs meet in the text the passages are read back against. */
const SEAM = "\u001F";
/** A row of asterisks, as the transcription types it. */
const ASTERISKS = /^\*(?:\s+\*){2,}$/;
/** A footnote, set below the text with its number in brackets, and its anchor in the text. */
const NOTE = /^\[(\d+)\]\s/;
const ANCHOR = /\[(\d+)\]/g;
/** A stop inside a line, with any closing marks, before the space and the rest of the line. */
const STOP_IN_LINE = /([.!?…]+(?:[\u00A0\u202F]?[»”’)\]])*) (?=\S)/g;
/** A rule the print sets under a column of figures, as the transcription types it. */
const RULE = /^[-—=]{3,}$/;
/** A line of an account that ends an item: one with a column of figures after a gap, a sum, or a date. */
const ITEM_END = /\S {2,}\S|^[\d,]+(?: \d+)?$|^\(.*\)$/;
/** The » an account sets in the centimes column for none, after the francs. */
const NO_CENTIMES = /(\d) +»$/;

/** The transcription's typography as the print's: no _underscores_ for italics or =signs= for bold, and — for "--". */
export const typography = (text) => text.replaceAll("_", "").replaceAll("--", "—").replace(/=([^=\n]+)=/g, "$1");

/** A text's letters and figures alone. */
export const wordsOf = (text) => text.replace(/[^\p{L}\p{N}]/gu, "");

/** The text as blocks of lines between blank lines: [{ at (1-based line), lines }]. */
function blocksOf(lines) {
  const blocks = [];
  let block = null;
  for (const [i, line] of lines.entries()) {
    if (line.trim() === "") block = null;
    else if (block) block.lines.push(line);
    else blocks.push((block = { at: i + 1, lines: [line] }));
  }
  return blocks;
}

const indentOf = (line) => /^ */.exec(line)[0].length;
const trimmedLines = (block) => block.lines.map((line) => line.trim());

/** How many blocks from `b` hold the lines `heading`, trimmed and in order, and nothing more (0 when they do not). */
function headingAt(blocks, b, heading) {
  let k = 0;
  let n = 0;
  while (n < heading.length && blocks[b + k]) {
    const lines = trimmedLines(blocks[b + k]);
    if (lines.some((line, i) => line !== heading[n + i])) return 0;
    n += lines.length;
    k += 1;
  }
  return n === heading.length ? k : 0;
}

/**
 * An account the novel prints (a bill of costs), as lines: an item the transcription wraps over several lines is one
 * line, its columns one space apart; the rules under a column go, and so does the » set in the centimes column for
 * none (counted in `stats.noCentimes`), which is table layout and no quotation mark.
 */
function accountLines(blocks, stats) {
  const items = [];
  let pending = [];
  for (const line of blocks.flatMap(trimmedLines)) {
    if (RULE.test(line)) {
      if (pending.length) throw new Error(`an account's rule inside an item: "${pending.join(" ")}"`);
      continue;
    }
    pending.push(line);
    if (!ITEM_END.test(line)) continue;
    let item = pending.join(" ").replace(/\s+/g, " ");
    if (NO_CENTIMES.test(item)) {
      stats.noCentimes += 1;
      item = item.replace(NO_CENTIMES, "$1");
    }
    items.push(item);
    pending = [];
  }
  if (pending.length) throw new Error(`an account ends inside an item: "${pending.join(" ")}"`);
  return items;
}

/**
 * The paragraph a block is ({ text, kind }), before its `before` is set:
 *   - "prose": a paragraph of the text, set flush left, its lines joined;
 *   - "title": a line in capitals set flush left inside the text (a poem's title);
 *   - "apart": prose the print sets apart in small type (a letter's paragraph, a dedication), wrapped by the
 *     transcription, on a line of its own;
 *   - "lines": lines set apart in small type (a signature, a heading, a card), each on a line of its own;
 *   - "verse": lines of verse, each on a line of its own.
 * French spacing is set line by line.
 */
function paragraphOf(block, where) {
  const indents = block.lines.map(indentOf);
  const lines = trimmedLines(block);
  const spaced = (text) => frenchSpacing(typography(text));
  if (indents.every((n) => n === 0)) {
    const text = spaced(lines.join(" "));
    const title = lines.length === 1 && !/\p{Ll}/u.test(text) && /\p{Lu}.*\p{Lu}/u.test(text) && !/^[—«»(]/.test(text);
    return { text, kind: title ? "title" : "prose" };
  }
  if (indents.some((n) => n === 0)) throw new Error(`a block partly indented at ${where}: "${lines[0]}"`);
  const least = Math.min(...indents);
  // A paragraph the transcription wraps: one line, or a line before the last as long as a wrapped one.
  if (least < 4 && (lines.length === 1 || lines.slice(0, -1).some((line) => line.length >= 45))) return { text: spaced(lines.join(" ")), kind: "apart" };
  return { text: lines.map((line) => spaced(line.replace(/\s+/g, " "))).join("\n"), kind: least < 4 ? "lines" : "verse" };
}

/**
 * One work's text in one volume of the Comédie humaine, as sections [{ label, paragraphs }] in reading order, each
 * paragraph { text, kind, before } (see paragraphOf; `before`, what parts it from the paragraph before it: " ", "\n" for
 * a paragraph that starts a line, "\n\n" for a stanza after another) or BREAK.
 *
 * `spec`: `title`, the lines of the heading the work opens under (once in the volume); `end`, the lines of the heading
 * it ends before (the first after it); `parts`, the headings of its parts in order, each [lines, label]; the work's
 * indented blocks before its first part (or before its first paragraph, in a work with no parts) are its dedication;
 * `accounts`, the first line of each account it prints (see accountLines); `errata`, [printed, read, times]. A work with
 * no parts has its text in one section labelled null, for stageUnits to cite by stage.
 */
export function readComedie(raw, { id, volume, title, end, parts = [], accounts = [], errata = [] }) {
  let text = raw.replace(/\r\n?/g, "\n");
  for (const [printed, read, times] of errata) {
    const found = text.split(printed).length - 1;
    if (found !== times) throw new Error(`${id}: the erratum "${printed}" is in ${volume} ${found} times, not ${times}`);
    text = text.replaceAll(printed, read);
  }
  const blocks = blocksOf(text.split("\n"));
  const starts = blocks.flatMap((_, b) => (headingAt(blocks, b, title) ? [b] : []));
  if (starts.length !== 1) throw new Error(`${id}: the heading "${title.join(" ")}" is in ${volume} ${starts.length} times`);
  const first = starts[0] + headingAt(blocks, starts[0], title);
  let last = first;
  while (last < blocks.length && !headingAt(blocks, last, end)) last += 1;
  if (last === blocks.length) throw new Error(`${id}: "${end.join(" ")}" is not found after the heading in ${volume}`);

  const sections = [];
  const stats = { noCentimes: 0, illustrations: 0, notes: [], anchors: [] };
  let current = null;
  let part = 0;
  const add = (paragraph) => {
    const previous = current.paragraphs.length && current.paragraphs.at(-1) !== BREAK ? current.paragraphs.at(-1) : null;
    if (paragraph.kind === "prose") paragraph.before = previous && previous.kind !== "prose" ? "\n" : " ";
    else paragraph.before = previous?.kind === "verse" && paragraph.kind === "verse" ? "\n\n" : "\n";
    current.paragraphs.push(paragraph);
  };
  for (let b = first; b < last; b++) {
    const block = blocks[b];
    const where = `line ${block.at} of ${volume}`;
    const lines = trimmedLines(block);
    if (lines[0].startsWith("[Illustration")) {
      // Its caption may run over several blocks, to the closing bracket.
      while (b < last && !blocks[b].lines.at(-1).trim().endsWith("]")) b += 1;
      if (b === last) throw new Error(`${id}: an illustration's caption runs on past the work at ${where}`);
      stats.illustrations += 1;
      continue;
    }
    if (NOTE.test(lines[0]) && indentOf(block.lines[0]) > 0) {
      stats.notes.push(NOTE.exec(lines[0])[1]);
      continue;
    }
    if (part < parts.length) {
      const k = headingAt(blocks, b, parts[part][0]);
      if (k) {
        sections.push((current = { label: parts[part][1], paragraphs: [] }));
        part += 1;
        b += k - 1;
        continue;
      }
    }
    if (lines.length === 1 && ASTERISKS.test(lines[0])) {
      if (!current?.paragraphs.length || current.paragraphs.at(-1) === BREAK) throw new Error(`${id}: a row of asterisks at ${where} parts nothing`);
      current.paragraphs.push(BREAK);
      continue;
    }
    for (const m of block.lines.join(" ").matchAll(ANCHOR)) stats.anchors.push(m[1]);
    const unanchored = { ...block, lines: block.lines.map((line) => line.replace(ANCHOR, "")) };
    let paragraph;
    if (accounts.includes(lines[0])) {
      const run = [unanchored];
      while (b + 1 < last && blocks[b + 1].lines.every((line) => indentOf(line) >= 4)) run.push(blocks[++b]);
      paragraph = { text: accountLines(run, stats).map((line) => frenchSpacing(typography(line))).join("\n"), kind: "lines" };
    } else {
      paragraph = paragraphOf(unanchored, where);
    }
    // The dedication: the indented blocks before the first part, or before the first paragraph of a work with none.
    const indented = paragraph.kind !== "prose" && paragraph.kind !== "title";
    if (!current) sections.push((current = { label: indented ? DEDICATION : null, paragraphs: [] }));
    if (current.label === DEDICATION && !indented) {
      if (parts.length) throw new Error(`${id}: text before the first part at ${where}: "${lines[0]}"`);
      sections.push((current = { label: null, paragraphs: [] }));
    }
    if (current.label === null && parts.length) throw new Error(`${id}: text before the first part at ${where}: "${lines[0]}"`);
    add(paragraph);
  }
  if (part !== parts.length) throw new Error(`${id}: the part "${parts[part][1]}" is not found in ${volume}`);
  stats.reopened = sections.flatMap(({ paragraphs }) => reopenQuotations(paragraphs));
  if (stats.notes.join() !== stats.anchors.join()) throw new Error(`${id}: footnotes ${stats.notes} and anchors ${stats.anchors} differ in ${volume}`);
  for (const section of sections) {
    if (!section.paragraphs.some((p) => p !== BREAK) || section.paragraphs.at(-1) === BREAK) throw new Error(`${id}: the section "${section.label}" is empty or ends on a break`);
  }
  return { sections, stats };
}

/**
 * A section's paragraphs with the quotations the print carries on in the old way, reopening an open one with « at the
 * start of a paragraph or line (a letter's heading, then its text; a signature: "«Madame, / «Vous me demandez…",
 * "«Ton frère, / «LUCIEN.»"), carried on with the guillemet de suite instead, as French sets it now and as the corpus
 * reads it; changed in place. Returns the paragraphs (or lines) so changed, for the module to count. The quotations are
 * counted as quotationFaults counts them.
 */
function reopenQuotations(paragraphs) {
  const changed = [];
  let depth = 0;
  for (const paragraph of paragraphs) {
    if (paragraph === BREAK) {
      depth = 0;
      continue;
    }
    const lines = paragraph.text.split("\n").map((line) => {
      if (depth > 0 && line.startsWith("«")) {
        changed.push(line);
        line = `»${line.slice(1)}`;
      }
      for (const [index, mark] of [...line].entries()) {
        if (mark === "«") depth += 1;
        else if (mark === "»") depth = index === 0 ? Math.max(depth, 1) : Math.max(0, depth - 1);
      }
      return line;
    });
    paragraph.text = lines.join("\n");
  }
  return changed;
}

/**
 * The quotations of a section's paragraphs as the corpus reads them, or the places they go wrong (strings): a « opens
 * one; a » at the start of a paragraph or of a line set apart carries one on (a guillemet de suite), any other closes
 * one, and a closing mark with none open is a fault; a paragraph of narration (prose set flush left) that does not carry
 * on a quotation still open is a fault, and so is a section or scene that ends inside one. The paragraphs a print sets
 * apart may run on inside a quotation without carrying it on (a letter's paragraphs). `interludes` are the openings of
 * the paragraphs of narration the print sets inside a quotation it carries on after them with a guillemet de suite (a
 * letter read out and broken off by the reader's words: "«Ma chère femme, … depuis un mois.... / —Un mois! se dit
 * Eugénie… / »..... Il m'a fallu…"); each must be found so, and its place is listed in `found`.
 */
export function quotationFaults(paragraphs, section, interludes = []) {
  const faults = [];
  const found = new Set();
  let depth = 0;
  for (const [i, paragraph] of [...paragraphs, BREAK].entries()) {
    if (paragraph === BREAK) {
      if (depth > 0) faults.push(`${section}: a scene ends inside a quotation`);
      depth = 0;
      continue;
    }
    const { text, kind } = paragraph;
    const interlude = interludes.some((opening) => text.startsWith(opening));
    const next = paragraphs[i + 1];
    const carriedOn = next && next !== BREAK && (next.text.startsWith("»") || interludes.some((opening) => next.text.startsWith(opening)));
    if (interlude && (depth === 0 || kind !== "prose" || !carriedOn)) faults.push(`${section}: the interlude "${text.slice(0, 40)}" is not set inside a quotation carried on after it`);
    else if (interlude) found.add(i);
    else if (depth > 0 && kind === "prose" && !text.startsWith("»")) faults.push(`${section}: narration inside a quotation: "${text.slice(0, 70)}"`);
    for (const { 0: mark, index } of text.matchAll(/[«»]/g)) {
      if (mark === "«") depth += 1;
      else if (index === 0 || text[index - 1] === "\n") depth = Math.max(depth, 1);
      else if (depth === 0) faults.push(`${section}: a closing mark with none open: "${text.slice(Math.max(0, index - 60), index + 1)}"`);
      else depth -= 1;
    }
  }
  return { faults, found };
}

/**
 * The passages of one scene read back against its paragraphs, character by character, whitespace aside: every
 * character of the text must arrive, in order, once, or it throws. Each passage gets the text's own whitespace between
 * its characters (a paragraph's `before` where two meet, and inside a paragraph its own spaces and line breaks), and
 * the whitespace before it as `joinBefore` where that is not a space. The only characters a passage may add are the
 * guillemets grouping sets where it cuts a quotation: a « at its start and a » at its end, given the narrow no-break
 * space French sets inside them and recorded as `opens` and `closes`.
 */
function readBack(passages, paragraphs, { id, section, first }) {
  const source = paragraphs.map(({ text }) => text).join(SEAM);
  const befores = paragraphs.map(({ before }) => before);
  let s = 0; // where the rest of the text starts in `source`
  let seams = 0; // paragraphs met so far
  /** The text's whitespace from `s` to its next character (a paragraph's `before` where two meet), and that character's place. */
  const gap = () => {
    let i = s;
    let space = "";
    let met = 0;
    for (; i < source.length && (source[i] === SEAM || /\s/.test(source[i])); i++) {
      if (source[i] === SEAM) {
        met += 1;
        space = befores[seams + met];
      } else if (!met) space += source[i];
    }
    return { space, next: i, met };
  };
  const units = passages.map((passage, p) => {
    let text = "";
    // A scene after a break follows the one before as its first paragraph follows the paragraph before it.
    let joinBefore = p === 0 && !first ? paragraphs[0].before : " ";
    let started = false;
    let opens = "";
    let closes = "";
    let skipOpen = false;
    const chars = [...passage];
    const end = chars.findLastIndex((ch) => !/\s/.test(ch));
    for (const [k, ch] of chars.entries()) {
      if (/\s/.test(ch)) continue;
      const found = gap();
      // Before a paragraph that opens with a guillemet de suite, a » that ends the passage is the one grouping added to
      // close it, and so is one that the guillemet de suite follows in the passage, where grouping joined a short
      // paragraph to the one before (a letter's signature): that one goes, since the guillemet de suite carries the
      // quotation on.
      const suite = ch === "»" && started && found.met > 0 && source[found.next] === "»";
      const next = chars.slice(k + 1).find((c) => !/\s/.test(c));
      if (suite && k !== end && next === "»") continue;
      // A » and a « that grouping added inside the passage, where it joined a short sentence to the passage before
      // (closing the quotation there and reopening it), both go: the quotation runs on in the text.
      if (ch === "»" && started && k !== end && next === "«" && source[found.next] !== "»" && source[found.next] !== "«") {
        skipOpen = true;
        continue;
      }
      if (ch === "«" && skipOpen) {
        skipOpen = false;
        continue;
      }
      const added = suite && k === end;
      if (source[found.next] === ch && !closes && !added) {
        if (started) text += found.space;
        else if (p > 0) joinBefore = found.space;
        text += ch;
        s = found.next + 1;
        seams += found.met;
        started = true;
      } else if (ch === "«" && !started && !opens && next === "»" && source[found.next] === "»") {
        // Grouping reopened the quotation before a guillemet de suite that carries it on: the mark goes.
        continue;
      } else if (ch === "«" && !started && !opens) {
        opens = "«\u202F";
        text += opens;
      } else if (ch === "»" && started && !closes) {
        closes = "\u202F»";
        text += closes;
      } else {
        throw new Error(`${id}: a passage of ${section} does not follow the text at "${passage.slice(Math.max(0, k - 30), k + 10)}" (the text goes on "${source.slice(found.next, found.next + 30)}")`);
      }
    }
    if (!started) throw new Error(`${id}: a passage of ${section} holds none of the text: "${passage}"`);
    return { text, ...(joinBefore !== " " ? { joinBefore } : {}), ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
  });
  const rest = source.slice(s).replace(/[\s\u001F]/g, "");
  if (rest) throw new Error(`${id}: the passages of ${section} leave out "${rest.slice(0, 60)}…"`);
  return units;
}

/**
 * A scene's paragraphs with GLUE after each sentence end that falls inside a quotation inside another, the inner one
 * still open after any closing marks that follow the stop: groupProse closes and reopens only one quotation where a
 * passage cuts, so a cut there would leave the inner one open. Where the inner one closes after the stop ("…de la
 * musique ! » Songez…"), a passage may end, the outer one closed after it by grouping ("» »"). The quotations are
 * counted as quotationFaults counts them, across the scene's paragraphs.
 */
function glueNested(texts) {
  let depth = 0;
  return texts.map((text) => {
    let out = "";
    let stopped = false; // after a stop, while only closing marks and their spaces follow it
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === "«") depth += 1;
      else if (ch === "»") depth = i === 0 || text[i - 1] === "\n" ? Math.max(depth, 1) : Math.max(0, depth - 1);
      if (/[.!?…]/.test(ch)) stopped = true;
      else if (ch === " ") {
        if (stopped && depth >= 2) out += GLUE;
        stopped = false;
      } else if (!/[»”’)\]\u00A0\u202F]/.test(ch)) stopped = false;
      out += ch;
    }
    return out;
  });
}

/**
 * One section's paragraphs as units { text, joinBefore?, opens?, closes?, breakBefore? }, scene by scene (no passage
 * runs across a BREAK, and the first of each scene after the first opens after a hard break, `breakBefore`, which no
 * merge crosses: reviewable in scripts/lib/review.mjs): each sentence longer than a card cut at its clauses (after a
 * comma where no ; or : will do) and each fragment
 * joined to a neighbour; throws if anything would be left out, and reads the passages back against the text. `sentences`
 * are the sentence rules' options (a work's own `abbreviations`). An interlude (see quotationFaults) is grouped as one
 * paragraph with the paragraphs on either side of it, no sentence ending inside it or where it meets them (GLUE), so
 * that it shares its passage with the quoted sentences around it: a passage that began or ended in it would have its
 * narration opened or closed with a guillemet as quoted words. So is a line set apart that ends on a comma (a letter's
 * salutation) with the paragraph after it, which it heads. `stats.interludes` counts the interludes found, for the
 * module to check against its list. `prose` are groupProse's budgets for these paragraphs where a module sets its own
 * (min, target, max, maxSentences), and `after` says that they go on from paragraphs grouped before them, so that the
 * first passage keeps the break before its paragraph as its `joinBefore`. With `join`, the paragraphs are grouped as
 * one, so that a passage may run on from one into the next (groupProse ends a passage where a paragraph ends inside a
 * quotation, as a letter's paragraphs do).
 */
export function groupComedie(paragraphs, helpers, { id, section, sentences, interludes = [], stats, prose = {}, after = false, join = false }) {
  const { faults, found } = quotationFaults(paragraphs, section, interludes);
  if (faults.length) throw new Error(`${id}: quotations out of order:\n${faults.join("\n")}`);
  if (stats) stats.interludes = (stats.interludes ?? 0) + found.size;
  const scenes = [[]];
  for (const [i, paragraph] of paragraphs.entries()) {
    if (paragraph === BREAK) scenes.push([]);
    else scenes.at(-1).push({ ...paragraph, interlude: found.has(i) });
  }
  const onDrop = (text) => {
    throw new Error(`${id}: "${text.slice(0, 80)}…" in ${section} would be left out`);
  };
  return scenes.flatMap((scene, k) => {
    // No sentence ends inside a line of verse or of lines set apart, nor inside a quotation inside another (GLUE).
    const glued = glueNested(scene.map(({ text, kind }) => (kind === "verse" || kind === "lines" ? text.replace(STOP_IN_LINE, `$1${GLUE} `) : text)));
    // An interlude joins the paragraphs on either side of it, glued, and a line set apart that ends on a comma (a
    // letter's salutation, "«Madame,"; the first line of a signature, "«Ton frère,") the paragraph after it; with
    // `join`, every paragraph joins the one before it.
    const holds = ({ interlude, kind, text }) => interlude || ((kind === "apart" || kind === "lines") && /,$/.test(text));
    const texts = [];
    for (const [i, text] of glued.entries()) {
      const { interlude } = scene[i];
      const joined = i > 0 && (join || interlude || holds(scene[i - 1]));
      if (interlude && i === 0) throw new Error(`${id}: an interlude opens a scene of ${section}`);
      if (!joined) texts.push(text);
      else if (!interlude && !scene[i - 1].interlude) texts[texts.length - 1] = `${texts.at(-1)} ${text}`;
      else texts[texts.length - 1] = `${texts.at(-1).replace(/([.!?…]+(?:[\u00A0\u202F]?[»”’)\]])*)$/, `$1${GLUE}`)} ${interlude ? text.replace(STOP_IN_LINE, `$1${GLUE} `) : text}`;
    }
    // A guillemet de suite before dots is marked as one (SUITE): it opens a paragraph, or follows the space an interlude
    // is joined with, where a closing » follows a no-break space.
    const marked = texts.map((text) => text.replace(/(^|[\n ])»([\u00A0\u202F])(?=[.…])/g, `$1»$2${SUITE}`));
    const passages = groupCut(marked, helpers, { quoteStyle: "frenchAngle", commas: true, fragments: "before", onDrop, ...(sentences ? { sentences } : {}), ...prose });
    // The first passage of a scene after a break opens after a hard break, which no merge crosses.
    return readBack(
      passages.map((passage) => passage.replaceAll(GLUE, "").replaceAll(SUITE, "")),
      scene,
      { id, section, first: k === 0 && !after },
    ).map((unit, i) => (k > 0 && i === 0 ? { ...unit, breakBefore: true } : unit));
  });
}

/** Units of a text with no parts of its own, each cited by the stage it falls in: the units in five equal runs. */
export const stageUnits = (units) => units.map((unit, i) => ({ section: TALE_STAGES.fr[Math.floor((i * TALE_STAGES.fr.length) / units.length)], ...unit }));

// ── Le Père Goriot ───────────────────────────────────────────────────────────────────────────────────────────────

/**
 * How many paragraphs (or lines set apart) carry on with « a quotation still open, as the print sets a letter's heading,
 * its text and its signature; each becomes the guillemet de suite (reopenQuotations in le-pere-goriot.mjs).
 */
const REOPENED = 0;

/** The work as [label, paragraphs] in reading order: the dedication, and the novel (labelled null). */
export function sectionsOf(text) {
  const { sections, stats } = readComedie(text, { id: ID, volume: `Gutenberg #${GUTENBERG}`, ...VOLUME });
  if (sections.map(({ label }) => String(label)).join("|") !== `${DEDICATION}|null`) throw new Error(`${ID}: sections ${sections.map(({ label }) => label)}`);
  if (stats.illustrations !== 2) throw new Error(`${ID}: ${stats.illustrations} illustrations`);
  if (stats.reopened.length !== REOPENED) throw new Error(`${ID}: ${stats.reopened.length} quotations reopened with «, not ${REOPENED}:\n${stats.reopened.join("\n")}`);
  return sections.map(({ label, paragraphs }) => [label, paragraphs]);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Father Goriot",
  language: "fr",
  author: "Honoré de Balzac",
  category: "novels",
  yearLabel: "1835",
  description: "À la pension Vauquer, l'étudiant Eugène de Rastignac voit le vieux Goriot se ruiner pour ses deux filles, tandis que Vautrin lui enseigne comment on parvient dans le monde.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const [[dedication, front], [, body]] = sectionsOf(text);
        const units = [
          ...groupComedie(front, helpers, { id: ID, section: dedication }).map((unit) => ({ section: dedication, ...unit })),
          ...stageUnits(groupComedie(body, helpers, { id: ID, section: "le roman" })),
        ];
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
