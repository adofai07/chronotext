// La Peau de chagrin, Honoré de Balzac (Paris, Gosselin, 1831; the Comédie humaine text of Furne, 1845).
//
// Source: Project Gutenberg #71773 (https://www.gutenberg.org/ebooks/71773, released 1 October 2023), "La Comédie
// humaine - Volume 14. Études philosophiques", proofread by Claudine Corbasson, Hans Pieterse and Distributed
// Proofreaders from the Internet Archive's scan of the Canadian Libraries' copy, the file fetchText caches as
// .cache/gutenberg/71773.txt, pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). Its title
// page names the printing: Œuvres complètes de H. de Balzac, La Comédie humaine, quatorzième volume, Paris, Ve
// Alexandre Houssiaux, 1870 (printed by Pillet fils aîné), the novel on the volume's pages 1–224. Edition: Houssiaux
// reprints Furne's Comédie humaine, Balzac's last text of the novel (Furne volume 14, 1845), which is the text the
// novel is read in today; the original of 1831 is famous too, but Balzac revised it for the Comédie humaine, so the
// final text it is. The transcribers mended the printer's errors they list at the end of the file (their "Corrections",
// the novel's on pages 11 to 222: inconnu → inconnue, exhorbitant → exorbitant, a line restored on page 40 from other
// editions …) and kept the printing's spelling (long-temps, protége, collége).
//
// Left out: the volume's title pages, the novel's title, and every [Illustration: …] block with its caption, the
// edition's plates: among them the wavy line Balzac borrowed from Tristram Shandy and set under the dedication, a
// drawing captioned "STERNE (Tristram Shandy, ch. CCCXXII.)", which no passage can show. The transcribers' corrections
// list goes with the rest of the volume. Kept, as Balzac's: the dedication to Savary, on its two lines, and the date
// line that closes the novel ("Paris, 1830-31.").
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, their "--" is the dash the print sets (—),
// and the = they set on either side of one letter, a mark of its type (the X of the savants' equations, in L'Agonie:
// "entassé des =X= sous des Aa--gG"), go; the dash of that equation is its minus sign (−, MARKS). French spacing is set
// on every paragraph and line as it is read (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and
// after «, U+00A0 before :, and a space on each side of a dash, U+00A0 after one that opens a line or follows
// punctuation), in place of the transcription's unspaced marks and of the dashes it runs together with the words on
// either side. The small capitals the transcription types as capitals stay capitals ("le JEU", "LE MOUVEMENT").
//
// Set apart, on lines of their own as on the page (the line before ends there, and the text after starts a new line):
// the dedication's two lines; the talisman's inscription, first in Arabic as the print sets it (ten lines, its letters
// drawn by the system's fonts, as the corpus leaves right-to-left scripts to them) and then in French, in the twelve
// lines of capitals that narrow down the page like the skin itself, each line a line and none cut inside; the fragments
// of Pauline's letters, each a paragraph of its own; and the closing date line.
//
// Sections: the novel's three parts and its epilogue, as headed: "Le Talisman" (opened by the dedication), "La Femme
// sans cœur", "L’Agonie", "Épilogue".
//
// Grouping: groupCut (scripts/lib/sources/long-sentences.mjs) per part, which groups as groupProse does after cutting
// each sentence longer than a card at its clauses, after a comma where no ; or : will do; a fragment too short for a
// passage of its own joins a neighbour. Nothing of the novel is left out: the module throws if anything would be. Each
// passage is read back against the text character by character (readBack), which proves that nothing is lost, repeated
// or changed, and gives it the text's own whitespace.
//
// The reader of these transcriptions is shared with the other Balzac works of the corpus (la-cousine-bette.mjs,
// le-cousin-pons.mjs, le-colonel-chabert.mjs, gobseck.mjs), which import it from here: the Distributed Proofreaders'
// transcriptions of the Houssiaux Comédie humaine on Gutenberg share one layout (a work runs between two headings of
// its volume; plates as [Illustration: …] blocks; matter set apart indented; "--" for the dash; transcribers' notes
// with a [*] call), and the same reading serves them all (see "The Comédie humaine reader" below).

import { taleStagesFor } from "../../lib/corpus-rules.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { groupCut } from "../../lib/sources/long-sentences.mjs";

// ── The Comédie humaine reader ────────────────────────────────────────────────
//
// A work of a volume is read from its first line to the line before the next work's heading, and becomes paragraphs
// ({ text, apart, line }) in reading order:
//   - the plates ([Illustration: …], with their captions, over as many lines as they take) go, and are counted;
//   - the transcribers' notes go with their calls ("[*]", and the note under the paragraph: "Disponible dans le volume
//     … de cette collection, https://www.gutenberg.org/ebooks/… (Note de transcription.)"), and are counted;
//   - a row of asterisks, which parts the newspaper items the text quotes one after the other, goes, and is counted;
//   - a block of lines flush left is a paragraph, its lines joined with spaces;
//   - an indented block is matter set apart (a letter, a notice, verse, an inscription, a signature, a date line): its
//     lines indented by two spaces are a paragraph wrapped over them (joined with spaces; one that takes a single line
//     is a line of its own), and each line indented further is a line of its own; a block the module lists is read as
//     lines of its own throughout.
// Matter set apart starts a line on the page, and so does the paragraph after it: the passages keep those line breaks
// (`apart`), and no passage is cut inside a line of its own (`line`), though one may end at its end, unless more
// matter set apart is beside it (a letter's heading and dateline, its closing and signature, the date under it), which
// it then stays with. The print often runs the lines of a dialogue on in one paragraph, each dash set right after the
// sentence before ("…la mort vous pressera.—Possible.—Sans les dissipateurs…"): French spacing sets the space before
// each dash, so the sentence ends there, and a passage may end on it.

/** U+2060 WORD JOINER, between a sentence's end and the space after it while the text is grouped (see glued). */
export const GLUE = "\u2060";
/** Joins the paragraphs of a run for readBack: no character of the text. */
const SEAM = "\u001F";
/** A row of asterisks. */
const ASTERISKS = /^\s*\*(?:\s+\*){4}\s*$/;
/** A plate: "[Illustration: …]", its caption over as many lines as it takes. */
const ILLUSTRATION = /^[ \t]*\[Illustration[^\]]*\][ \t]*$/gm;
/** A transcribers' note under a paragraph, and its call in the text. */
const NOTE = /^[ \t]*\[\*\] Disponible dans le volume [IVXL]+ de cette collection,\n[ \t]*https:\/\/www\.gutenberg\.org\/ebooks\/\d+ \(Note de transcription\.\)[ \t]*$/gm;
const NOTE_CALL = "[*]";

/** A text's letters and figures alone. */
export const wordsOf = (text) => text.replace(/[^\p{L}\p{N}]/gu, "");

/** The transcription's typography as the print's: no _underscores_ for italics, and the dash for its "--". */
export const typography = (text) => text.replaceAll("_", "").replaceAll("--", "—");

/**
 * The lines of one work of a volume, from the line that reads `start` (in the volume once) to the one before the next
 * line that reads `end`, each compared without its indentation, with the carriage returns gone.
 */
export function workLines(body, { start, end }, id) {
  const lines = body.replace(/\r/g, "").split("\n");
  const starts = lines.flatMap((line, i) => (line.trim() === start ? [i] : []));
  if (starts.length !== 1) throw new Error(`${id}: the line "${start}" is in the volume ${starts.length} times, not once`);
  const to = lines.findIndex((line, i) => i > starts[0] && line.trim() === end);
  if (to < 0) throw new Error(`${id}: no line "${end}" after "${start}"`);
  return lines.slice(starts[0], to);
}

/**
 * The work's lines as blocks (the runs of lines between blank lines), without what is not the work: `plates` plates,
 * `notes` transcribers' notes with their calls, and `rows` rows of asterisks (each count checked). `replacements`
 * ([found, read, count]) mend the transcription's own marks first, each found exactly `count` times. Throws if any
 * mark of the transcription is left (brackets, braces, asterisks, = or a tag).
 */
export function workBlocks(lines, { plates, notes = 0, rows = 0, replacements = [] }, id) {
  let text = lines.join("\n");
  for (const [found, read, count] of replacements) {
    if (text.split(found).length - 1 !== count) throw new Error(`${id}: "${found}" is not there ${count} times`);
    text = text.replaceAll(found, read);
  }
  const plateCount = text.match(ILLUSTRATION)?.length ?? 0;
  text = text.replace(ILLUSTRATION, "");
  if (plateCount !== plates || text.includes("[Illustration")) throw new Error(`${id}: ${plateCount} plates, not ${plates}`);
  const noteCount = text.match(NOTE)?.length ?? 0;
  text = text.replace(NOTE, "");
  if (noteCount !== notes || text.split(NOTE_CALL).length - 1 !== notes) throw new Error(`${id}: ${noteCount} transcribers' notes, not ${notes}`);
  text = text.replaceAll(NOTE_CALL, "");
  const blocks = [];
  let block = [];
  for (const line of [...text.split("\n"), ""]) {
    if (line.trim()) block.push(line);
    else if (block.length) {
      blocks.push(block);
      block = [];
    }
  }
  const kept = blocks.filter((b) => !(b.length === 1 && ASTERISKS.test(b[0])));
  if (blocks.length - kept.length !== rows) throw new Error(`${id}: ${blocks.length - kept.length} rows of asterisks, not ${rows}`);
  const left = kept.flat().find((line) => /[[\]{}*=<>|#~^]/.test(line));
  if (left) throw new Error(`${id}: a mark of the transcription is left: "${left.trim()}"`);
  return kept;
}

/** The text of a block as the transcription has it, its lines without their indentation: the key modules list it by. */
export const blockKey = (block) => block.map((line) => line.trim()).join("\n");

/**
 * A block's paragraphs ({ text, apart, line }), typography mended and French spacing set (see the reader's header):
 * flush left, one paragraph; indented, set apart, each run of lines indented by two spaces one paragraph (a line of
 * its own if it is one line) and each line indented further a line of its own; with `asLines`, each line a line of its
 * own. With `whole`, no passage ends inside the block (an inscription read as one).
 */
export function blockParagraphs(block, { asLines = false, whole = false } = {}) {
  const indents = block.map((line) => /^ */.exec(line)[0].length);
  const spaced = (text) => frenchSpacing(typography(text));
  if (indents.every((n) => n === 0) && !asLines) return [{ text: spaced(block.map((line) => line.trim()).join(" ")), apart: false, line: false }];
  if (indents.some((n) => n === 0) && indents.some((n) => n > 0)) throw new Error(`a block both flush left and indented: "${blockKey(block).slice(0, 60)}"`);
  const out = [];
  let wrapped = false;
  for (const [i, line] of block.entries()) {
    const wraps = !asLines && indents[i] === 2;
    // A paragraph on one line is a line of its own too (a salutation, a signature, a date).
    if (wraps && wrapped) Object.assign(out[out.length - 1], { text: `${out[out.length - 1].text} ${line.trim()}`, line: false });
    else out.push({ text: line.trim(), apart: true, line: true });
    wrapped = wraps;
  }
  // A block kept whole: no passage ends inside it, between its lines either (GLUE after each line but the last).
  return out.map((paragraph, i) => ({ ...paragraph, text: `${spaced(paragraph.text)}${whole && i < out.length - 1 ? GLUE : ""}` }));
}

/**
 * The longest quotation inside another whose sentences are glued together (carryQuotations): such a quotation stays
 * whole in its passage, with the text around it up to the sentences before and after, so it must leave them room on a
 * card. A longer one is cut where grouping cuts it; grouping closes and reopens only the outer quotation there, and
 * readBack closes and reopens the one inside too ("» »", "« «").
 */
const NESTED_MAX = 420;

/**
 * A run's paragraphs with their quotations as the corpus reads them: a paragraph that opens with « a quotation the one
 * before leaves open (the print reopening a letter's paragraph in the old way) carries it on with the guillemet de
 * suite instead, counted in `stats.reopened`. A paragraph after one that leaves a quotation open, which opens with
 * neither, is counted in `stats.unclosed` (the print never closes the quotation: a conversation reported in « » that
 * runs to the end of its paragraph, a speech broken off). A closing mark with none open, and a run that ends inside a
 * quotation, go to `stats.faults`. Inside a quotation within another
 * that is no longer than NESTED_MAX, a sentence's end is glued to the next (GLUE), since grouping closes and reopens
 * only the outer one.
 */
export function carryQuotations(paragraphs, where, stats) {
  let depth = 0;
  let previous = "";
  const out = paragraphs.map((paragraph) => {
    let text = paragraph.text;
    if (depth > 0 && text.startsWith("«")) {
      stats.reopened.push(`${where}: ${text.slice(0, 50)}`);
      text = `»${text.slice(1)}`;
    } else if (depth > 0 && !text.startsWith("»")) {
      // The paragraph before left a quotation open, and this one does not carry it on: grouping closes it at the end
      // of the passage that paragraph ends (a » recorded as the passage's `closes`), as it closes any it cuts.
      stats.unclosed.push(`${where}: "…${previous.slice(-50)}" before "${text.slice(0, 30)}…"`);
      depth = 0;
    }
    previous = text;
    // The depth before each character, and the spans of the quotations inside another that close in the paragraph.
    const chars = [...text];
    const inner = [];
    let opened = -1;
    for (const [k, ch] of chars.entries()) {
      if (ch === "«" && ++depth === 2) opened = k;
      else if (ch === "»" && !(k === 0 && depth > 0)) {
        if (depth === 0) stats.faults.push(`${where}: a closing mark with none open: "${text.slice(Math.max(0, k - 50), k + 1)}"`);
        if (depth === 2 && opened >= 0) inner.push([opened, k]);
        depth = Math.max(0, depth - 1);
      }
    }
    const short = inner.filter(([from, to]) => to - from <= NESTED_MAX);
    for (const [from, to] of inner) if (to - from > NESTED_MAX) stats.longNested.push(`${where}: ${chars.slice(from, from + 50).join("")}… (${to - from} characters)`);
    let built = "";
    for (const [k, ch] of chars.entries()) {
      const glue = short.some(([from, to]) => from < k && k < to);
      built += ch === " " && glue && /[.!?…][\u00A0\u202F]?[»”’)]*$/.test(built) ? `${GLUE}${ch}` : ch;
    }
    return { ...paragraph, text: built };
  });
  if (depth !== 0) stats.faults.push(`${where}: ends inside a quotation`);
  return out;
}

/**
 * How many quotations are open in `source` (paragraphs joined by SEAM, carried on as carryQuotations carries them)
 * before and after each character: a « opens one, a » that opens a paragraph carries one on (a guillemet de suite), any
 * other » closes one, and a paragraph that opens with neither while one is open leaves it closed where the paragraph
 * before ends (the print never closes it there: stats.unclosed). { before, after }, by index.
 */
function openQuotations(source) {
  const before = new Array(source.length).fill(0);
  const after = new Array(source.length).fill(0);
  let depth = 0;
  let opening = true; // at a paragraph's first character
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (ch === SEAM) opening = true;
    else if (opening && !/\s/.test(ch)) {
      if (depth > 0 && ch !== "»") depth = 0;
    }
    before[i] = depth;
    if (ch === "«") depth += 1;
    else if (ch === "»" && !(opening && depth > 0)) depth = Math.max(0, depth - 1);
    after[i] = depth;
    if (ch !== SEAM && !/\s/.test(ch)) opening = false;
  }
  return { before, after };
}

/** A line of its own with its sentences glued together, so that no passage ends inside it. */
const glued = (text) => text.replace(/([.!?…][\u00A0\u202F]?[»”’)]*)( )(?=\S)/g, `$1${GLUE}$2`);

/**
 * The passages of one run read back against its paragraphs, character by character, whitespace aside: every character
 * of the text must arrive, in order, once, or it throws. Each passage gets the text's own whitespace between its
 * characters (a line break where a paragraph set apart meets another, else a space, and inside a paragraph its own
 * spaces), and the whitespace before it as `joinBefore` where that is not a space. The only characters a passage may
 * add are the guillemets grouping sets where it cuts a quotation, a « at its start and a » at its end, given the narrow
 * no-break space French sets inside them and recorded as `opens` and `closes`, and inside it a » closing a quotation a
 * paragraph leaves open, before the next paragraph (listed in `inner`). A » grouping sets inside a passage before a
 * paragraph that carries the quotation on with a guillemet de suite is left out, as the text has none there, and so is
 * a » and « it sets one after the other inside a passage. Where grouping cuts inside a quotation inside another (one
 * too long to keep whole: NESTED_MAX), it closes and reopens only one of them; the passage before the cut closes both
 * ("» »") and the passage after it reopens both ("« «"), so that each passage pairs its marks.
 */
export function readBack(passages, paragraphs, where, inner = []) {
  const source = paragraphs.map(({ text }) => text.replaceAll(GLUE, "")).join(SEAM);
  const depths = openQuotations(source);
  const befores = paragraphs.map((paragraph, i) => (i > 0 && (paragraph.apart || paragraphs[i - 1].apart) ? "\n" : " "));
  let s = 0;
  let seams = 0;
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
  const units = passages.map((raw, p) => {
    const passage = raw.replaceAll(GLUE, "");
    // A » that ends the passage is the one grouping adds where it cuts a quotation when the text goes on with a
    // paragraph that carries the quotation on (a guillemet de suite), which it would otherwise be read as.
    const last = passage.trimEnd().length - 1;
    let text = "";
    let joinBefore = " ";
    let started = false;
    let opens = "";
    let closes = "";
    let reopened = false;
    let [first, final] = [-1, -1];
    for (const [k, ch] of [...passage].entries()) {
      if (/\s/.test(ch)) continue;
      if (reopened) {
        reopened = false;
        continue;
      }
      const found = gap();
      // A » and a « grouping sets one after the other inside a passage, closing a quotation where it cut one and
      // reopening it after, where it then joined the two pieces again (a fragment kept with the passage before): the
      // text has neither, so both go.
      if (ch === "»" && started && !/[«»]/.test(source[found.next]) && passage.slice(k + 1).trimStart().startsWith("«")) {
        reopened = true;
        continue;
      }
      // A » grouping adds where a passage it closes inside a quotation takes back a fragment that carries the quotation
      // on (»Agréez, etc.): the guillemet de suite after it reopens what it closes, so it goes.
      if (ch === "»" && found.met > 0 && source[found.next] === "»" && passage.slice(k + 1).trimStart().startsWith("»")) continue;
      const added = k === last && ch === "»" && found.met > 0;
      if (source[found.next] === ch && !added) {
        if (closes) {
          // A » added inside the passage: only where a paragraph leaves a quotation open (stats.unclosed) and the
          // passage goes on with the next, a fragment grouping joined to it.
          if (!found.met) throw new Error(`${where}: a » added inside a paragraph: "${passage.slice(Math.max(0, k - 50), k + 10)}"`);
          inner.push(passage.slice(Math.max(0, k - 50), k + 10));
          closes = "";
        }
        if (started) text += found.space;
        else if (p > 0) joinBefore = found.space;
        text += ch;
        if (!started) first = found.next;
        final = found.next;
        s = found.next + 1;
        seams += found.met;
        started = true;
      } else if (ch === "«" && !started && !opens) {
        opens = "«\u202F";
        text += opens;
      } else if (ch === "»" && started && !closes) {
        closes = "\u202F»";
        text += closes;
      } else {
        throw new Error(`${where}: a passage does not follow the text at "${passage.slice(Math.max(0, k - 30), k + 10)}" (the text goes on "${source.slice(found.next, found.next + 30)}")`);
      }
    }
    if (!started) throw new Error(`${where}: a passage holds none of the text: "${passage}"`);
    // A cut inside a quotation inside another: every quotation open there is closed before it and reopened after it.
    const [before, after] = [depths.before[first], depths.after[final]];
    if (closes && text.endsWith(closes) && after >= 2) {
      text = text.slice(0, -closes.length);
      closes = "\u202F»".repeat(after);
      text += closes;
    }
    if (opens && text.startsWith(opens) && before >= 2) {
      text = text.slice(opens.length);
      opens = "«\u202F".repeat(before);
      text = `${opens}${text}`;
    }
    return { text, ...(joinBefore !== " " ? { joinBefore } : {}), ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
  });
  const rest = source.slice(s).replace(/[\s\u001F]/g, "");
  if (rest) throw new Error(`${where}: the passages leave out "${rest.slice(0, 60)}…"`);
  return units;
}

/**
 * One run of paragraphs (a part, or a whole work with no parts) as units: quotations carried on (carryQuotations, its
 * findings in `stats`), each sentence longer than a card cut at its clauses and each fragment joined to a neighbour
 * (groupCut), read back against the text (readBack). Throws if anything would be left out.
 */
export function groupRun(paragraphs, helpers, where, stats) {
  // A line of its own inside matter set apart stays with the matter beside it there: with what it follows (a letter's
  // closing and signature, a signature's date line), and with what follows it (a heading, a letter's dateline): GLUE at
  // the end of the paragraph before keeps the sentence rules from ending one there.
  const carried = carryQuotations(paragraphs, where, stats).map((paragraph, i, all) => {
    const next = all[i + 1];
    const stays = paragraph.apart && next?.apart && (paragraph.line || next.line);
    return { ...paragraph, text: `${paragraph.line ? glued(paragraph.text) : paragraph.text}${stays ? GLUE : ""}` };
  });
  if (stats.faults.length) throw new Error(`${where}: quotations out of order:\n${stats.faults.join("\n")}`);
  const onDrop = (text) => {
    throw new Error(`${where}: "${text.slice(0, 80)}…" would be left out`);
  };
  const passages = groupCut(
    carried.map(({ text }) => text),
    helpers,
    { quoteStyle: "frenchAngle", commas: true, fragments: "before", onDrop },
  );
  return readBack(passages, carried, where, stats.inner);
}

/** What carryQuotations finds in a work (see checkQuotations). */
export const quotationStats = () => ({ reopened: [], unclosed: [], inner: [], faults: [], longNested: [] });

/**
 * Checks a work's quotations: throws on any fault, or unless `reopened` paragraphs reopened one with «, `unclosed`
 * quotations were left open at a paragraph's end, and `longNested` quotations inside another were too long to keep
 * whole.
 */
export function checkQuotations(stats, { reopened = 0, unclosed = 0, longNested = 0 }, id) {
  if (stats.faults.length) throw new Error(`${id}: quotations out of order:\n${stats.faults.join("\n")}`);
  if (stats.unclosed.length !== unclosed) throw new Error(`${id}: ${stats.unclosed.length} quotations left open at a paragraph's end, not ${unclosed}:\n${stats.unclosed.join("\n")}`);
  if (stats.inner.length > stats.unclosed.length) throw new Error(`${id}: ${stats.inner.length} » added inside passages, for ${stats.unclosed.length} quotations left open`);
  if (stats.longNested.length !== longNested) throw new Error(`${id}: ${stats.longNested.length} quotations inside another too long to keep whole, not ${longNested}:\n${stats.longNested.join("\n")}`);
  if (stats.reopened.length !== reopened) throw new Error(`${id}: ${stats.reopened.length} paragraphs reopen a quotation with «, not ${reopened}:\n${stats.reopened.join("\n")}`);
}

/** The five stages of the story, which cite the passages of a work with no parts of its own. */
export const STAGES = taleStagesFor("fr");

/** Units cited by the stage of the story they fall in, the units divided into five equal runs. */
export const byStage = (units) => units.map((unit, i) => ({ section: STAGES[Math.floor((i * STAGES.length) / units.length)], ...unit }));

// ── La Peau de chagrin ────────────────────────────────────────────────────────

const ID = "la-peau-de-chagrin";
const GUTENBERG = 71773;
const SHA256 = "43e0a405b7e393f714b31f46f279ababd6b3f72f334a869485c9a0762dcbe115";
const TITLE = "La Peau de chagrin";

/** The novel's first line (the dedication's) and the heading of the next work of the volume, which it ends before. */
export const RANGE = { start: "A MONSIEUR SAVARY,", end: "JÉSUS-CHRIST EN FLANDRE." };
/**
 * The plates in the novel, and the transcription's marks mended: the bracket it closes one plate's title with, before
 * the caption under it, which then runs to the plate's closing bracket as the others' do; the "=X=" around a letter in
 * another type; and the dash between the two terms of the savants' equation ("des Aa--gG"), which is a minus sign, set
 * as one (−, U+2212, as the corpus sets the minus of Barbicane's formulas in De la Terre à la Lune), so that French
 * spacing, which sets a dash apart from the words on either side, leaves it between its terms.
 */
const MARKS = {
  plates: 5,
  replacements: [
    ["[Illustration: RAPHAËL.]", "[Illustration: RAPHAËL.", 1],
    ["=X=", "X", 1],
    ["Aa--gG", "Aa−gG", 1],
  ],
};
/** The parts' headings as printed, and their labels. */
export const PARTS = [
  ["LE TALISMAN.", "Le Talisman"],
  ["LA FEMME SANS CŒUR.", "La Femme sans cœur"],
  ["L’AGONIE.", "L’Agonie"],
  ["ÉPILOGUE.", "Épilogue"],
];
/** The blocks read as lines of their own throughout: the dedication. */
const AS_LINES = new Set(["A MONSIEUR SAVARY,\nMEMBRE DE L’ACADÉMIE DES SCIENCES."]);
/** The blocks no passage ends inside: the talisman's inscription in Arabic and in French, by their first lines. */
const WHOLE = ["لو ملكتنى ملكت آلكلّ", "SI TU ME POSSÈDES, TU POSSÉDERAS TOUT."];
/** How many paragraphs reopen a quotation with «, and quotations inside another are too long to keep whole (carryQuotations). */
const QUOTATIONS = { reopened: 0, longNested: 0 };

/** The novel as [label, paragraphs] by part, the dedication opening the first. */
export function sectionsOf(body) {
  const blocks = workBlocks(workLines(body, RANGE, ID), MARKS, ID);
  const sections = [];
  const pending = [];
  const seen = new Set();
  for (const block of blocks) {
    const key = blockKey(block);
    const part = PARTS.find(([heading]) => heading === key && block.length === 1 && !/^\s/.test(block[0]));
    if (part) {
      if (part !== PARTS[sections.length]) throw new Error(`${ID}: the part "${key}" out of order`);
      sections.push([part[1], sections.length === 0 ? pending.splice(0) : []]);
      continue;
    }
    const whole = WHOLE.includes(key.split("\n")[0]);
    if (AS_LINES.has(key) || whole) seen.add(whole ? key.split("\n")[0] : key);
    const paragraphs = blockParagraphs(block, { asLines: AS_LINES.has(key), whole });
    if (sections.length) sections.at(-1)[1].push(...paragraphs);
    else if (key === [...AS_LINES][0]) pending.push(...paragraphs);
    else throw new Error(`${ID}: text before the first part: "${key.slice(0, 60)}"`);
  }
  if (sections.length !== PARTS.length) throw new Error(`${ID}: ${sections.length} parts`);
  for (const key of [...AS_LINES, ...WHOLE]) if (!seen.has(key)) throw new Error(`${ID}: the block "${key.slice(0, 40)}" is not found`);
  return sections;
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Wild Ass's Skin",
  language: "fr",
  author: "Honoré de Balzac",
  category: "novels",
  yearLabel: "1831",
  description: "Ruiné et prêt à se jeter dans la Seine, Raphaël de Valentin reçoit d'un antiquaire une peau d'onagre qui exauce tous ses désirs, mais rétrécit à chacun d'eux avec les jours qui lui restent à vivre.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (body, helpers) => {
        const stats = quotationStats();
        const units = sectionsOf(body).flatMap(([section, paragraphs]) => groupRun(paragraphs, helpers, `${ID}, ${section}`, stats).map((unit) => ({ section, ...unit })));
        checkQuotations(stats, QUOTATIONS, ID);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
