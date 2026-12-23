// Spanish statutes and constitutions as passages, for the Spanish work modules (a helper, not a work: the name
// starts with "_"): the constitutions (constituciones-espanolas) and the Ley de Enjuiciamiento Criminal.
//
//   groupArticles(blocks, helpers)  → units [{ text, joinBefore }]: a run of articles grouped into passages, which
//                                     rebuild the run's text exactly (the module throws otherwise)
//   PASSAGE_END                     → where such a passage may end, for the corpus tests' OWN_ENDINGS and check-book
//   TITLE_LINE                      → a constitution's title as a decree's sentence ends on it
//   boeLines(version, what)         → one BOE block's paragraphs as headings, text lines and signature lines
//   expiredBlocks(xml)              → the ids of the blocks BOE marks as no longer part of the law, with the day
//                                     (each block's `expires` in parseBoeText, which modules read instead)
//   fold(text)                      → a heading folded for comparison: no case, accents or punctuation
//   curlyQuotes(line)               → a line's straight double quotation marks as “ ”
//   uniqueUnits(units, options)     → a book's passages with those that repeat another word for word cut again
//
// Grouping: groupStatute (scripts/works/ko/_lawgo.mjs) does the work for every statute of the corpus. It takes a
// run of blocks, each an article (or a preamble, a disposición, a signature) with the headings set before it, and
// chooses the cuts over the whole run at once: between articles where it can, else before a paragraph, else between
// the items of a list, never between a heading and the line after it nor after a line that introduces a list (one
// that ends in a colon), for passages near the language's budgets. It is bound here to Spanish (`lang: "es"`, so
// the budgets are Spanish ones and a line ends a sentence as Spanish ends one), and a line longer than a card is cut
// first into its sentences and then, where a sentence is still longer than a card, at its clauses (cutSentence in
// scripts/works/es/_long-sentences.mjs: after a semicolon or colon where one serves, else after a comma), not at
// groupStatute's own comma nearest the middle, so that a piece ends on a clause the corpus rules count as complete
// where the sentence has one. Nothing is left out: groupArticles checks that the passages, joined as the build joins
// them back (each unit's `joinBefore`), are the run's lines again. Where an article's headings and its first line
// together are longer than a passage may be, the first line is cut at a clause so that its first piece goes with them
// (openingCut). A passage cut inside a quotation (a formula, an oath) closes it, and the next opens it again, with
// the marks recorded as the units' `closes` and `opens`.

import { clausePoints, cutSentence } from "./_long-sentences.mjs";
import { groupStatute } from "../ko/_lawgo.mjs";
import { sentenceEndFor } from "../../lib/corpus-rules.mjs";
import { scaled } from "../../lib/languages.mjs";
import { repeatKey } from "../../lib/repeats.mjs";

/**
 * A constitution's title, set as a line of its own where the decree that promulgates it ends on it ('…decretan y
 * sancionan la siguiente' / 'CONSTITUCIÓN DE LA MONARQUÍA ESPAÑOLA'; BOE's 1978 text: '…ratifica la siguiente' /
 * 'CONSTITUCIÓN'). It is the last word of the decree's sentence, so a passage may end on it.
 */
export const TITLE_LINE = /^CONSTITUCIÓN(?: [A-ZÁÉÍÓÚÑ]+)*$/u;

/** A sentence or clause end, as anywhere in the Spanish corpus (sentenceEndFor("es") in scripts/lib/corpus-rules.mjs). */
const SENTENCE_END = new RegExp(`(?:${sentenceEndFor("es").source})$`, "u");
/**
 * Where a passage of a Spanish statute may end: on a sentence or clause end, as anywhere in the Spanish corpus
 * (sentenceEndFor("es") in scripts/lib/corpus-rules.mjs), or on a constitution's title where the decree before it
 * ends on it (TITLE_LINE). An item of a list that ends without a full stop ('c) la intensificación … de delitos,')
 * is not a place to end, unlike the Korean statutes' items (PASSAGE_END in scripts/works/ko/_lawgo.mjs): a Spanish
 * item runs on into the next with a comma, an 'y' or an 'o', and a passage could not tell such an item's end from a
 * cut at a comma inside a long one. For the corpus tests' OWN_ENDINGS and
 * `node scripts/check-book.mjs <id> --lang=es --ends=<PASSAGE_END.source>`.
 */
export const PASSAGE_END = new RegExp(`${SENTENCE_END.source}|(?:^|\\n)${TITLE_LINE.source.slice(1, -1)}$`, "u");

/** A heading folded for comparison with a label: no case, no accents, every run of anything but letters and digits one space. */
export const fold = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/**
 * groupStatute's passages of `blocks` ([{ headings, lines }]), bound to Spanish, with a sentence longer than a card
 * cut at its clauses (see the header). `helpers` are a Spanish work module's units helpers. Throws unless the
 * passages rebuild the blocks' text: every heading and line in order, joined with line breaks.
 */
export function groupArticles(blocks, helpers, what = "groupArticles") {
  if (helpers.lang !== "es") throw new Error(`${what}: the helpers are bound to "${helpers.lang}", not Spanish`);
  const lines = blocks.flatMap((block) => [...block.headings, ...block.lines]);
  const bad = lines.find((line) => typeof line !== "string" || !line || line !== line.trim() || /\n|\s{2}|\uE002/.test(line));
  if (bad !== undefined) throw new Error(`${what}: a line that is empty, untrimmed or not one line: ${JSON.stringify(bad)}`);
  const splitSentences = (text) => helpers.splitSentences(text).flatMap((sentence) => cutSentence(sentence.trim(), { commas: true }));
  const units = groupStatute(blocks.map((block) => openingCut(block, what)), { splitSentences, lang: "es" }).map(({ text, joinBefore }, i) => {
    // The second piece of a cut opening line follows the first after a space, in a passage or across two.
    const joined = text.replaceAll(`\n${CONTINUES}`, " ");
    if (!joined.startsWith(CONTINUES)) return i ? { text: joined, joinBefore } : { text: joined };
    return { text: joined.slice(CONTINUES.length), joinBefore: " " };
  });
  const rebuilt = units.map((unit, i) => `${i ? unit.joinBefore : ""}${unit.text}`).join("");
  if (rebuilt !== lines.join("\n") || rebuilt.includes(CONTINUES)) {
    const whole = lines.join("\n");
    let at = 0;
    while (at < whole.length && whole[at] === rebuilt[at]) at++;
    throw new Error(`${what}: the passages do not rebuild the text, from "${whole.slice(at, at + 60)}"`);
  }
  return closeQuotations(units, what);
}

/** The longest a passage groupStatute makes may be in Spanish (its hardMax), less a margin for the marks closeQuotations adds. */
const LONGEST = scaled(650, "es") - 20;
/**
 * U+E002 (private use), set before the second piece of an opening line openingCut cuts, which groupStatute then sets
 * on a line of its own; groupArticles joins it back to the first piece with a space.
 */
const CONTINUES = "\uE002";

/**
 * A block whose headings and first line are too long for one passage, which groupStatute would refuse (it never cuts
 * after a heading, and cuts inside a line only when the line alone is longer than a card): the first line cut at the
 * last clause end (a semicolon or colon, else a comma) after which the headings and the first piece fit, its second
 * piece marked CONTINUES. Libro II of the Ley de Enjuiciamiento Criminal heads its art. 588 bis a with the 390
 * characters of its Capítulo IV's name. Any other block as it is.
 */
function openingCut(block, what) {
  const [first, ...rest] = block.lines;
  const headings = block.headings.reduce((sum, heading) => sum + heading.length + 1, 0);
  if (!block.headings.length || first.length > LONGEST || headings + first.length <= LONGEST) return block;
  const fits = clausePoints(first, { commas: true }).filter((point) => headings + point.end <= LONGEST && first.length - point.next >= 20);
  const best = fits.filter((point) => !point.weak).at(-1) ?? fits.at(-1);
  if (!best) throw new Error(`${what}: no clause end to cut "${first.slice(0, 60)}…" at, so that its headings and it fit in a passage`);
  return { ...block, lines: [first.slice(0, best.end), `${CONTINUES}${first.slice(best.next)}`, ...rest] };
}

/** The shortest piece uniqueUnits leaves when it cuts two passages again. */
const SHORTEST = scaled(60, "es");

/**
 * Passages that repeat another word for word cut again, so that each is unique while every passage still fits on a
 * card. A statute repeats itself (the Ley de Enjuiciamiento Criminal gives the same paragraph to arts. 636 and 779 on
 * telling victims of a sobreseimiento), and the build joins a repeated passage to a whole neighbour, which in a
 * statute's long paragraphs runs past a card. Here a repeated unit is joined to a neighbour of its section where the
 * two fit in one passage; else the two are cut again at another sentence end between them, nearest the middle, where
 * both pieces fit and are unique; else it is left to the build. `units` are a book's [{ section, text, joinBefore?,
 * opens?, closes? }] in order (a unit with marks a cut inside a quotation added is left alone); `headings` the
 * heading lines of its blocks, after which no cut is made; `splitSentences` the module's, bound to Spanish.
 */
export function uniqueUnits(units, { headings, splitSentences }) {
  let list = units.map((unit) => ({ ...unit }));
  for (let pass = 0; pass < 20; pass++) {
    const counts = new Map();
    for (const unit of list) counts.set(repeatKey(unit.text), (counts.get(repeatKey(unit.text)) ?? 0) + 1);
    const i = list.findIndex((unit) => counts.get(repeatKey(unit.text)) > 1 && !unit.opens && !unit.closes);
    if (i < 0) break;
    const unique = (text) => !counts.has(repeatKey(text));
    let done = false;
    for (const at of [i, i - 1]) {
      const [a, b] = [list[at], list[at + 1]];
      if (!a || !b || a.section !== b.section || a.opens || a.closes || b.opens || b.closes) continue;
      const seam = b.joinBefore ?? "\n";
      const whole = `${a.text}${seam}${b.text}`;
      if (whole.length <= CARD && unique(whole)) {
        list.splice(at, 2, { ...a, text: whole });
        done = true;
        break;
      }
      const cut = recut(whole, { headings, splitSentences, unique, original: a.text.length });
      if (cut) {
        list.splice(at, 2, { ...a, text: cut.left }, { section: b.section, text: cut.right, joinBefore: cut.seam });
        done = true;
        break;
      }
    }
    if (!done) break;
  }
  return list;
}

/** The longest passage uniqueUnits makes: groupStatute's hardMax in Spanish. */
const CARD = scaled(650, "es");

/**
 * Where two passages' text (`whole`) may be cut again (see uniqueUnits): { left, right, seam } at a line break or
 * between two sentences of a line, but not where they were cut before (`original`, the first's length), after a
 * heading line, or where the first piece would not end on a sentence; both pieces no longer than a card, no shorter
 * than SHORTEST, and unique. The cut nearest the middle, or null.
 */
function recut(whole, { headings, splitSentences, unique, original }) {
  const points = [];
  let offset = 0;
  for (const line of whole.split("\n")) {
    let at = 0;
    for (const sentence of splitSentences(line)) {
      const start = line.indexOf(sentence, at);
      if (start < 0) break;
      at = start + sentence.length;
      if (at < line.length && line[at] === " ") points.push({ end: offset + at, seam: " " });
    }
    offset += line.length;
    if (offset < whole.length && !headings.has(line)) points.push({ end: offset, seam: "\n" });
    offset += 1;
  }
  const fits = points
    .map(({ end, seam }) => ({ left: whole.slice(0, end), right: whole.slice(end + seam.length), seam, end }))
    .filter(({ left, right, end }) => end !== original && left.length <= CARD && right.length <= CARD && left.length >= SHORTEST && right.length >= SHORTEST)
    .filter(({ left, right }) => PASSAGE_END.test(left) && left !== right && unique(left) && unique(right));
  return fits.sort((x, y) => Math.max(x.left.length, x.right.length) - Math.max(y.left.length, y.right.length))[0] ?? null;
}

/** The quotation marks a statute quotes in (a formula, an oath, a title), each opening mark with its closing one. */
const PAIRS = { "“": "”", "«": "»" };
const OPENER = Object.fromEntries(Object.entries(PAIRS).map(([open, close]) => [close, open]));

/** The quotations still open after `text`, innermost last, from those open before it. Throws on a mark that closes none. */
function openAfter(text, open, what) {
  const stack = [...open];
  for (const ch of text) {
    if (PAIRS[ch]) stack.push(ch);
    else if (OPENER[ch]) {
      if (stack.at(-1) !== OPENER[ch]) throw new Error(`${what}: a ${ch} that closes no ${OPENER[ch]} in "${text.slice(0, 60)}…"`);
      stack.pop();
    }
  }
  return stack;
}

/**
 * Units cut inside a quotation (a long formula: the 1812 Constitution's powers of the deputies, the King's oath)
 * closed at the end and reopened at the start of the next, as the other modules do, with the marks added recorded
 * as the units' `closes` and `opens`, so that a merge of the two drops them again (joinUnits in
 * scripts/lib/repeats.mjs). Throws when a quotation is left open at the end of the run.
 */
function closeQuotations(units, what) {
  let open = [];
  const closed = units.map((unit) => {
    const opens = open.join("");
    open = openAfter(unit.text, open, what);
    const closes = [...open].reverse().map((mark) => PAIRS[mark]).join("");
    return { ...unit, text: `${opens}${unit.text}${closes}`, ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
  });
  if (open.length) throw new Error(`${what}: a quotation is left open at the end (${open.join("")})`);
  return closed;
}

/**
 * A line's straight double quotation marks set as “ and ”: one at the start of the line or after a space or an
 * opening bracket opens a quotation, any other closes one. Throws unless every quotation opened on the line closes
 * on it, which is so in every text that sets them (a transcription's typing of the print's marks).
 */
export function curlyQuotes(line, what = "curlyQuotes") {
  const curly = line.replace(/"/g, (_, at) => (at === 0 || /[\s(\[]/.test(line[at - 1]) ? "“" : "”"));
  if (openAfter(curly, [], what).length) throw new Error(`${what}: a quotation left open in "${line.slice(0, 60)}…"`);
  return curly;
}

/** BOE's paragraph classes for the parts of a block: headings, the text, a signature. */
const HEADING_CLASSES = new Set(["titulo", "titulo_num", "titulo_tit", "libro_num", "libro_tit", "capitulo", "capitulo_num", "capitulo_tit", "seccion", "anexo", "centro_redonda", "centro_negrita", "articulo"]);
const TEXT_CLASSES = new Set(["parrafo", "parrafo_2"]);
const SIGNATURE_CLASSES = new Set(["firma_rey", "firma_ministro"]);

/**
 * One BOE block version's paragraphs ({ class, text }, from parseBoeText in scripts/works/es/_boe.mjs) sorted by
 * what they are: [{ kind: "heading" | "text" | "signature", class, text }]. A class this does not know throws, so
 * that nothing BOE adds later (a note set among the paragraphs) slips into a passage unread. BOE's own notes on a
 * block (what amended it, its former wording) are in the version's `notes`, never here. The soft hyphens BOE sets
 * in some long words (U+00AD, 'artícu\u00ADlo'), hints for breaking a line that no reader sees, go.
 */
export function boeLines(version, what) {
  return version.paragraphs.map((p) => {
    const kind = HEADING_CLASSES.has(p.class) ? "heading" : TEXT_CLASSES.has(p.class) ? "text" : SIGNATURE_CLASSES.has(p.class) ? "signature" : null;
    if (!kind) throw new Error(`${what}: a paragraph of class "${p.class}": ${p.text.slice(0, 60)}`);
    return { kind, class: p.class, text: p.text.replace(/\u00AD/g, "") };
  });
}

/**
 * The blocks BOE's /texto XML marks as no longer part of the law: Map(id → the day, YYYYMMDD, from which it is not).
 * The API sets `fecha_caducidad` on such a block (a heading of a chapter a later act restructured away, an article
 * a later act replaced with blocks of its own), whose last version still reads as when it was in force. parseBoeText
 * (scripts/works/es/_boe.mjs) keeps that day as the block's `expires`, from which versionAt gives the block no
 * version, and a module reads it there: this stays only while the statute modules still import it.
 */
export function expiredBlocks(xml) {
  const expired = new Map();
  for (const [, attributes] of String(xml).matchAll(/<bloque\b([^>]*)>/g)) {
    const id = /\bid="([^"]*)"/.exec(attributes)?.[1];
    const day = /\bfecha_caducidad="([^"]*)"/.exec(attributes)?.[1];
    if (day === undefined) continue;
    if (!id || !/^\d{8}$/.test(day)) throw new Error(`BOE: a block with a malformed fecha_caducidad: ${attributes.trim()}`);
    expired.set(id, day);
  }
  return expired;
}
