// Buddenbrooks. Verfall einer Familie, Thomas Mann (1875–1955): the novel in the text S. Fischer published from 1909 on
// ("Copyright 1909 by S. Fischer Verlag, Berlin"), in a printing of the Deutsche Buch-Gemeinschaft, Berlin, "Mit
// Genehmigung von S. Fischer Verlag" (Wien, Berlin SW 68, New York; printed by A. Seydel & Cie., Berlin). The novel
// first came out in two volumes, Berlin: S. Fischer, October 1901.
//
// Source: Project Gutenberg #34811 (released 1 January 2011, produced by Jana Srna, Norbert H. Langkau and the Online
// Distributed Proofreading Team from the page images of that printing), the file the build fetches from Gutenberg's
// mirror (cache/epub/34811/pg34811.txt) and caches as .cache/gutenberg/34811.txt, pinned by its SHA-256 (gutenbergText
// in scripts/lib/sources/gutenberg.mjs); the printing itself is on archive.org (buddenbrooksverf00mann, University of
// Illinois), whose pages were read where the file is in doubt. Edition: Fischer's later text carries Mann's
// corrections of the first edition, so it is the nearer to his final text, and this is the only proofread
// transcription of an old printing of it; the first edition of 1901 has none, and the Fraktur prints are not read by
// OCR. The transcribers kept the print's spelling and punctuation and mended its obvious misprints, which they list at
// the end of the file (each line as printed and as mended); their list of the spellings the print gives two ways, kept
// as printed ("Breite Straße"/"Breitestraße", "Comp."/"Komp."), goes with it. Mann died in 1955: the novel is public
// domain in Germany from 2026, and in the US, published in 1901.
//
// Cleaning, typography only (the shared reader below, `printed`): the transcribers' marks for the print's letter-spaced
// words (=…=) and its words in Antiqua (_…_, the French and Latin) go; their "--" is the print's dash (—), their
// straight apostrophe the curved one (’), and the no-break space they set before "..." and "--" a space. The print
// quotes in „…“, and in ‚…‘ inside them (pp. 17, 26, 221, 440 of the scan), which the transcription keys as »…«, and as
// ` and ´: so they are set back (`MARKS`). One erratum (ERRATA): the opening mark of Tony's „Ich verabscheue dich
// nicht!…“, which the print leaves out (p. 221; the speech closes with “, and the transcribers mended such a mark
// elsewhere, "Tony. »Aber nicht länger").
//
// Left out: the transcribers' notes, the title pages ("Mit Genehmigung … Copyright 1909 … Alle Rechte vorbehalten"),
// the closing "Ende", the publisher's page and the printer's line after it, and the transcribers' lists. The novel has
// no preface, notes or apparatus.
//
// Sections: the ninety-seven chapters of the eleven parts, as the print heads them, cited "Erster Teil, Erstes
// Kapitel". The print parts the scenes inside a chapter with a row of asterisks (fourteen times): each is a scene
// break, and the passage after it opens after a hard break (`breakBefore`), which no merge crosses. What the print sets
// apart, indented, is kept on lines of its own (SET_APART): the verse (Hoffstede's poem for the house-warming, the
// songs, Tony's hymn, Christian's Low German couplets), and the letters' datelines, salutations and signatures, a
// dateline and a salutation in the passage of the letter after them; the inscription on Hoffstede's sheet is prose. A
// letter the print quotes whole, opening its quotation before the salutation and closing it after the signature, reads
// as a quotation in each of its passages.
//
// Passages: each chapter grouped scene by scene with mannUnits below (groupBlocks, which cuts a sentence longer than a
// card at its clauses, after a comma where no ; or : will do, joins a fragment too short for a passage to a neighbour,
// closes and reopens a quotation a passage cuts, and reads every passage back against the text, so that nothing is
// left out). A full stop ends no sentence after the abbreviations the text uses (ABBREVIATIONS: Mme., Mlle., hl.,
// Joh., Gebr., Comp., Komp., and Herr Gr.), besides the German ones scripts/lib/chunker.mjs knows.
//
// The reader of these Gutenberg transcriptions (readGutenberg, mannUnits, printed) is shared with Mann's other works
// in the corpus, whose files are laid out alike (paragraphs between blank lines, what the print sets apart indented,
// headings on lines of their own): der-zauberberg, der-tod-in-venedig, tonio-kroeger and koenigliche-hoheit.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { groupBlocks, proseBlock, verseBlock } from "../../lib/sources/prose-verse.mjs";
import { curlyUnpaired, quotesUnpaired } from "../../lib/corpus-rules.mjs";
import { ORDINALS } from "./effi-briest.mjs";

const ID = "buddenbrooks";
export const GUTENBERG = 34811;
export const SHA256 = "59b2688c4de9b74ccc7feca9051c22fd5202fa31b58fe0e5f54b79d3f895d375";

// ── Shared: Thomas Mann's works from Project Gutenberg ────────────────────────────────────────────────────────────

/** A row of asterisks alone on its line: the scene break the transcriptions set where the print parts two scenes. */
const ASTERISKS = /^\*(?:\s+\*){2,}$/;
/** An illustration the transcription marks, with or without its caption ("[Illustration: NACH DAENEMARK]"). */
const ILLUSTRATION = /^\[Illustration(?::[^\]]*)?\]$/;
/**
 * The kinds of block the print sets apart: verse (a stanza), lines (a signature), head (a letter's dateline or
 * salutation, which goes with what follows it) and prose (a block quote).
 */
const KINDS = new Set(["verse", "lines", "head", "prose"]);
/**
 * U+E000 (private use), after the last line of a letter's dateline or salutation while the text is grouped: the line
 * then ends no sentence, so that it shares its passage with the letter after it. Taken out again after grouping
 * (mannUnits).
 */
const HELD = "\uE000";

/**
 * A text of a transcription in the print's typography: the marks of letter-spaced words (=…=) and of words in Antiqua
 * or italics (_…_) go, the no-break space becomes a space, "--" the dash (—, between spaces where `dashes` is
 * "spaced", as the prints set it where a transcription runs it into the words on either side, but for the space
 * before a punctuation mark or a closing « after it), a straight apostrophe the curved one, and each mark of `marks`
 * the print's (an object, from → to). Spaces are collapsed.
 */
export function printed(text, { marks = {}, dashes = "keyed" } = {}) {
  let out = text.replace(/[_=]/g, "").replace(/\u00A0/g, " ").replaceAll("'", "’");
  out = dashes === "spaced" ? out.replace(/\s*--\s*/g, " — ").replace(/ — (?=[,;:.!?«])/g, " —") : out.replaceAll("--", "—");
  for (const [from, to] of Object.entries(marks)) out = out.replaceAll(from, to);
  return out.replace(/[ \t]+/g, " ").trim();
}

/** The text as blocks of lines between blank lines: [{ at (1-based line), lines }]. */
function blocksOf(text) {
  const blocks = [];
  let block = null;
  for (const [i, line] of text.split("\n").entries()) {
    if (line.trim() === "") block = null;
    else if (block) block.lines.push(line);
    else blocks.push((block = { at: i + 1, lines: [line] }));
  }
  return blocks;
}

const trimmed = (block) => block.lines.map((line) => line.trim());

/** How many blocks from `b` hold the lines `heading`, trimmed and in order, and nothing more (0 when they do not). */
function headingAt(blocks, b, heading) {
  let k = 0;
  let n = 0;
  while (n < heading.length && blocks[b + k]) {
    const lines = trimmed(blocks[b + k]);
    if (lines.some((line, i) => line !== heading[n + i])) return 0;
    n += lines.length;
    k += 1;
  }
  return n === heading.length ? k : 0;
}

/**
 * A block that looks like a heading the module's list may have missed: one short line set flush left that ends on a
 * letter or a figure ("Das Land", "Imma"), or a number with its full stop alone ("2.").
 */
const HEADING_LIKE = (lines) => lines.length === 1 && ((lines[0].length < 60 && /[\p{L}\p{N}]$/u.test(lines[0])) || /^(?:\d+|[IVXL]+)\.$/.test(lines[0]));

/**
 * A work's text in one Gutenberg file (gutenbergText's, without Gutenberg's header and licence), as sections [{ label,
 * book, scenes }] in reading order, each scene a list of blocks for groupBlocks (scripts/lib/sources/prose-verse.mjs):
 * a paragraph set flush left is a block of running prose, its lines joined; a block the print sets apart, indented, is
 * read as `setApart` names it by its first line, trimmed: "verse" (each line a line, a blank line between two stanzas),
 * "lines" (each line a line: a signature), "head" (each line a line, ending no sentence while grouped, HELD: a letter's
 * dateline or salutation; a paragraph set flush left may be named so too) or "prose" (a quotation set apart, its lines
 * joined), and one it does not name throws, as does a block of one short line set flush left that looks like a heading,
 * unless named (as "prose"). What parts a block from the one before it: a space between two paragraphs, a line break
 * before and after a block of lines, a blank line between two stanzas. A row of asterisks parts two scenes (`breaks` is
 * how many the text must have), and an illustration (`illustrations`, how many) goes with its caption.
 *
 * `spec`: `what`, the work and volume in errors; `headings`, in order, each { lines, label, book }: the trimmed lines
 * of the heading, over one or more blocks, the section it opens and its book; `end`, the first line, trimmed, of the
 * block the work ends before (none: the work runs to the end of the file); `errata`, [as keyed, as read, times (1 if
 * not given)], made on the file first, each found exactly so many times; `typography`, the options of `printed`. What
 * comes before the first heading (the title pages, the transcribers' notes) is not the work's. Every name of `setApart`
 * must be met.
 */
export function readGutenberg(raw, { what, headings, end = null, setApart = new Map(), errata = [], breaks = 0, illustrations = 0, typography = {} }) {
  // The no-break spaces a transcription sets before "..." and "--" are spaces, in the names and errata too.
  let text = raw.replace(/\r\n?/g, "\n").replace(/\u00A0/g, " ");
  for (const [keyed, read, times = 1] of errata) {
    const found = text.split(keyed).length - 1;
    if (found !== times) throw new Error(`${what}: the erratum "${keyed}" is found ${found} times, not ${times}`);
    text = text.replaceAll(keyed, read);
  }
  const blocks = blocksOf(text);
  for (const kind of setApart.values()) if (!KINDS.has(kind)) throw new Error(`${what}: a block set apart as "${kind}"`);
  const sections = [];
  const seen = new Set();
  let b = 0;
  const found = { breaks: 0, illustrations: 0 };
  let current = null;
  let previous = null;
  const take = (to, next) => {
    for (; b < to; b++) {
      const block = blocks[b];
      const lines = trimmed(block);
      const where = `line ${block.at}`;
      if (!current) throw new Error(`${what}: text outside a section at ${where}: "${lines[0]}"`);
      if (lines.length === 1 && ASTERISKS.test(lines[0])) {
        if (!current.scenes.at(-1).length) throw new Error(`${what}: a scene break opens a scene at ${where}`);
        current.scenes.push([]);
        previous = null;
        found.breaks++;
        continue;
      }
      if (lines.length === 1 && ILLUSTRATION.test(lines[0])) {
        found.illustrations++;
        continue;
      }
      if (lines.some((line) => /[[\]{}<>]|^\*|\*$/.test(line))) throw new Error(`${what}: markup at ${where}: "${lines.join(" | ")}"`);
      const indented = block.lines.map((line) => /^\s/.test(line));
      let kind = setApart.get(lines[0]);
      if (kind) seen.add(lines[0]);
      else if (indented.some(Boolean)) throw new Error(`${what}: a block set apart that no name reads at ${where}: "${lines.join(" | ")}"`);
      else if (HEADING_LIKE(lines)) throw new Error(`${what}: a block like a heading at ${where}: "${lines[0]}"`);
      else kind = "prose";
      const scene = current.scenes.at(-1);
      if (kind === "prose") {
        scene.push(proseBlock(printed(lines.join(" "), typography), previous && previous !== "prose" ? "\n" : " "));
      } else {
        const set = lines.map((line) => printed(line, typography));
        if (kind === "head") set[set.length - 1] += HELD;
        scene.push({ ...verseBlock(set, previous === "verse" && kind === "verse" ? "\n\n" : "\n"), ...(kind === "head" ? { head: true } : {}) });
      }
      previous = kind;
    }
    if (current && current.scenes.some((scene) => !scene.length)) throw new Error(`${what}: "${current.label}" has an empty scene before ${next}`);
  };
  const find = (lines) => {
    for (let at = b; at < blocks.length; at++) {
      const k = headingAt(blocks, at, lines);
      if (k) return [at, k];
    }
    throw new Error(`${what}: the heading "${lines.join(" | ")}" is not found`);
  };
  for (const [h, heading] of headings.entries()) {
    const [at, k] = find(heading.lines);
    if (h === 0) b = at;
    else take(at, `"${heading.lines.join(" | ")}"`);
    current = { label: heading.label, book: heading.book ?? null, scenes: [[]] };
    sections.push(current);
    previous = null;
    b = at + k;
  }
  let last = blocks.length;
  if (end !== null) {
    last = blocks.findIndex((block, i) => i >= b && trimmed(block)[0] === end);
    if (last < 0) throw new Error(`${what}: the end "${end}" is not found`);
  }
  take(last, "the end");
  if (found.breaks !== breaks) throw new Error(`${what}: ${found.breaks} scene breaks, not ${breaks}`);
  if (found.illustrations !== illustrations) throw new Error(`${what}: ${found.illustrations} illustrations, not ${illustrations}`);
  for (const key of setApart.keys()) if (!seen.has(key)) throw new Error(`${what}: the block set apart "${key}" is not found`);
  return sections;
}

/**
 * The marks a quotation inside another is set in while a scene is grouped (mannUnits), by the print's style:
 *   - "low" („…“: Buddenbrooks, Der Zauberberg, Tonio Kröger, Königliche Hoheit): a ‚…‘ in the white corner marks 『』, a
 *     „…“ inside an open „…“ in the reversed guillemets »…« (Thomas's tale of Graf Strelitz, who says „Wollen Sie nicht
 *     übrigens einen Stuhl nehmen?“), and the »…« the print sets inside a quotation (Clawdia's »vous« and »tu«) in the
 *     corner marks 「」;
 *   - "reversed" (»…«: Der Tod in Venedig): a ›…‹ in 『』, and a »…« inside an open »…« in 「」.
 * groupBlocks closes and reopens these inner styles where a passage cuts one (`inner`); no German text has 『』 or 「」.
 * `added` sets back a mark grouping added: the encoded mark as the print's.
 */
const STYLES = {
  low: {
    open: "„",
    close: "“",
    single: ["‚", "‘"],
    nested: ["»", "«"],
    literal: { "»": "「", "«": "」" },
    inner: ["reversed", "whiteCorner", "corner"],
    added: { "»": "„", "«": "“", "『": "‚", "』": "‘", "「": "»", "」": "«" },
  },
  reversed: {
    open: "»",
    close: "«",
    single: ["›", "‹"],
    nested: ["「", "」"],
    literal: {},
    inner: ["whiteCorner", "corner"],
    added: { "『": "›", "』": "‹", "「": "»", "」": "«" },
  },
};
const ENCODED = { low: /[»«『』「」\u2015]/g, reversed: /[『』「」\u2015]/g };
/**
 * U+2015 HORIZONTAL BAR, for a dash after a comma or a semicolon while a scene is grouped. Mann sets a dash there for a
 * pause ("…erzählen wollen, – nicht um seinetwillen"; Der Zauberberg has some 1,400), never to open an aside that a
 * later dash closes, as groupCut reads a German dash inside a sentence (Hans Castorp – dies der Name des jungen Mannes
 * – befand sich…); so a period longer than a card may still be cut between two of them. Set back to the dash after
 * grouping (the texts have no U+2015 of their own).
 */
const PAUSE = "\u2015";

/** The language's helpers with the work's abbreviations added to every grouping and sentence split. */
function withAbbreviations(helpers, abbreviations) {
  return {
    ...helpers,
    groupProse: (paragraphs, options = {}) => helpers.groupProse(paragraphs, { ...options, sentences: { abbreviations, ...options.sentences } }),
    splitSentences: (text, options = {}) => helpers.splitSentences(text, { abbreviations, ...options }),
  };
}

/**
 * A work's sections (readGutenberg) as units { section, text, joinBefore?, opens?, closes?, breakBefore? }: each scene
 * grouped with groupBlocks (scripts/lib/sources/prose-verse.mjs), which cuts a sentence longer than a card at its
 * clauses (after a comma where no ; or : will do), joins a fragment too short for a passage to a neighbour, closes and
 * reopens a quotation a passage cuts, and reads every passage back against the text; the first unit of each scene after
 * the first opens after a hard break (`breakBefore`), which no merge crosses. `style` is the print's quotation marks
 * (STYLES): while a scene is grouped, the marks of a quotation inside another are set in other marks, each paragraph
 * read from outside any quotation (a closing mark with none open closes one the paragraph carries on, and stays), and
 * after grouping each is set back, the print's in their places, the ones a cut added as the print's; so is a dash after
 * a comma or a semicolon (PAUSE), which sets no aside apart. A paragraph whose single marks do not pair throws, but
 * those `singles` names (a snippet of each, each found once), which the print opens again at each paragraph of a
 * quotation and whose single marks stay untracked, as printed. Every passage keeps its quotation marks paired
 * (quotesUnpaired, curlyUnpaired). `abbreviations`: the words after which a full stop ends no sentence in this work,
 * besides the language's. `alone`: the openings of paragraphs that are a passage of their own (each found once), a
 * fragment no card holds with the sentence after it (a chapter's opening cry before a period of nearly a card's
 * length), which grouping would otherwise leave out; the passage after it records the paragraphs' seam as its
 * `joinBefore` where that is not a space.
 */
export function mannUnits(sections, helpers, { what, style, singles = [], abbreviations = new Set(), alone = [] }) {
  const { open, close, single, nested, literal, inner, added } = STYLES[style];
  const encoded = ENCODED[style];
  const grouping = withAbbreviations(helpers, abbreviations);
  const met = singles.map(() => 0);
  const lone = alone.map(() => 0);
  /**
   * A paragraph with the marks of a quotation inside another set in other marks (`marks` records each, in order).
   * `letters` counts the letters whose quotation a salutation opened and no paragraph has closed yet (see below).
   */
  const encode = (block, marks, where, state) => {
    if (/[『』「」\u2015]/.test(block.text) || (style === "reversed" && /[„“‚‘]/.test(block.text))) throw new Error(`${where}: a mark of another style: "${block.text.slice(0, 60)}"`);
    const untracked = singles.findIndex((snippet) => block.text.includes(snippet));
    if (untracked >= 0) met[untracked]++;
    else if (block.text.split(single[0]).length !== block.text.split(single[1]).length) throw new Error(`${where}: a paragraph's single quotation marks are unpaired: "${block.text.slice(0, 80)}"`);
    let depth = 0;
    let singleDepth = 0;
    const set = (mark, as) => (marks.push([mark, as]), as);
    const chars = [...block.text];
    // A letter's salutation that opens the quotation the letter is (»Lieber Papa!), which the print closes only after
    // the signature: its mark, and the mark after the signature that closes it, are set as a quotation inside another,
    // which groupBlocks closes and reopens in every passage of the letter, so that the salutation runs on into the
    // letter and each passage of it reads as a quotation, as the print's does.
    const unclosed = new Set();
    if (block.head) {
      const stack = [];
      for (const [i, mark] of chars.entries()) {
        if (mark === open) stack.push(i);
        else if (mark === close) stack.pop();
      }
      for (const i of stack) unclosed.add(i);
    }
    const text = chars
      .map((mark, i) => {
        if (unclosed.has(i)) return (depth++, set(mark, nested[0]));
        if (/[—–]/.test(mark) && chars[i - 1] === " " && /[,;]/.test(chars[i - 2] ?? "")) return set(mark, PAUSE);
        if (literal[mark]) return set(mark, literal[mark]);
        if (mark === single[0] && untracked < 0) {
          if (++singleDepth > 1) throw new Error(`${where}: a single quotation inside another: "${block.text.slice(0, 80)}"`);
          return set(mark, "『");
        }
        if (mark === single[1] && untracked < 0) return (singleDepth--, set(mark, "』"));
        if (mark === open) return ++depth >= 2 ? set(mark, nested[0]) : mark;
        if (mark === close) {
          if (depth === 0 && state.letters > 0) return (state.letters--, set(mark, nested[1]));
          if (depth === 0) return mark;
          return depth-- >= 2 ? set(mark, nested[1]) : mark;
        }
        return mark;
      })
      .join("");
    state.letters += unclosed.size;
    return { ...block, text };
  };
  /** One run of a scene's paragraphs as units, its marks set back. */
  const runUnits = (run, where) => {
    const marks = [];
    const state = { letters: 0 };
    const blocks = run.map((block) => encode(block, marks, where, state));
    if (state.letters) throw new Error(`${where}: a letter's quotation that its salutation opens is not closed`);
    const grouped = groupBlocks(blocks, grouping, { what: where, quoteStyle: style, inner, commas: true, fragments: "before" });
    let n = 0;
    const back = (text) => text.replace(encoded, (mark) => added[mark]);
    const units = grouped.map((unit) => {
      const [opens, closes] = [unit.opens ?? "", unit.closes ?? ""];
      const body = unit.text.slice(opens.length, unit.text.length - closes.length).replace(encoded, (mark) => {
        if (marks[n]?.[1] !== mark) throw new Error(`${where}: an inner quotation mark out of place: "${unit.text.slice(0, 60)}"`);
        return marks[n++][0];
      });
      const text = (back(opens) + body + back(closes)).replaceAll(HELD, "");
      if (quotesUnpaired(text, "de") || curlyUnpaired(text, "de")) throw new Error(`${where}: a passage with its quotation marks unpaired: "${text.slice(0, 80)}"`);
      return { ...unit, text, ...(opens ? { opens: back(opens) } : {}), ...(closes ? { closes: back(closes) } : {}) };
    });
    if (n !== marks.length) throw new Error(`${where}: ${marks.length - n} inner quotation marks not set back`);
    return units;
  };
  const units = sections.flatMap(({ label, scenes }) =>
    scenes.flatMap((scene, k) => {
      const where = `${what}: ${label}`;
      // The scene's runs: each paragraph `alone` names is one of its own.
      const runs = [[]];
      for (const block of scene) {
        const i = alone.findIndex((opening) => block.text.startsWith(opening));
        if (i >= 0) {
          lone[i]++;
          runs.push([block], []);
        } else runs.at(-1).push(block);
      }
      return runs
        .filter((run) => run.length)
        .flatMap((run, r) => runUnits(run, where).map((unit, i) => (r > 0 && i === 0 && run[0].before !== " " ? { ...unit, joinBefore: run[0].before } : unit)))
        .map((unit, i) => ({ section: label, ...unit, ...(k > 0 && i === 0 ? { breakBefore: true } : {}) }));
    }),
  );
  met.forEach((times, i) => {
    if (times !== 1) throw new Error(`${what}: the paragraph with untracked single marks "${singles[i]}" found ${times} times, not once`);
  });
  lone.forEach((times, i) => {
    if (times !== 1) throw new Error(`${what}: the paragraph "${alone[i]}" grouped alone is found ${times} times, not once`);
  });
  return units;
}

// ── Buddenbrooks ──────────────────────────────────────────────────────────────────────────────────────────────────

/** The parts' headings and how many chapters each has. */
const PARTS = [
  ["Erster Teil", 10],
  ["Zweiter Teil", 7],
  ["Dritter Teil", 15],
  ["Vierter Teil", 11],
  ["Fünfter Teil", 9],
  ["Sechster Teil", 11],
  ["Siebenter Teil", 8],
  ["Achter Teil", 9],
  ["Neunter Teil", 4],
  ["Zehnter Teil", 9],
  ["Elfter Teil", 4],
];

/** The chapters' headings: "Erstes Kapitel" … "Fünfzehntes Kapitel". */
const chapter = (n) => `${ORDINALS[n - 1]} Kapitel`;

/** The headings, in order: each part's heading with its first chapter's, then the chapters'. */
export const HEADINGS = PARTS.flatMap(([part, chapters]) =>
  Array.from({ length: chapters }, (_, i) => ({ lines: i === 0 ? [part, chapter(1)] : [chapter(i + 1)], label: `${part}, ${chapter(i + 1)}` })),
);

/** The print's quotation marks, which the transcription keys as guillemets, and as ` and ´ inside them (see the header). */
export const MARKS = { "»": "„", "«": "“", "`": "‚", "´": "‘" };

/** Errata, [as keyed, as read]: see the header. */
export const ERRATA = [["emporzuheben. Ich verabscheue", "emporzuheben. »Ich verabscheue"]];

/** What the print sets apart, by the first line of each block (see readGutenberg). */
const SET_APART = new Map([
  // Hoffstede's sheet, its inscription and the poem; his epigram on the Pompadour.
  ["»Gelegentlich der freundschaftlichen Teilnahme an dem frohen", "prose"],
  ["Hochverehrte! -- Nicht versäumen", "verse"],
  ["Dir soll's, Freund im Silberhaare,", "verse"],
  ["Tüchtigkeit und zücht'ge Schöne", "verse"],
  ["Keine trübe Zukunft störe", "verse"],
  ["Freuen, ja unendlich freuen", "verse"],
  ["Lebet wohl im prächt'gen Hause", "verse"],
  ["»Als Sachsens Marschall einst die stolze Pompadour", "verse"],
  // The songs the old Buddenbrook sings, and the word between two of them.
  ["»Ein guter Mann, ein braver Mann,", "verse"],
  ["»Der Omnibus fährt durch die Stadt ...«", "verse"],
  ["oder", "prose"],
  ["»Kiek, doa sitt'n Brummer an de Wand ...«", "verse"],
  // The letters' datelines and salutations, which go with the letter after them, and their signatures.
  ["»Mein Vater!", "head"],
  ["=Gotthold Buddenbrook.=«", "lines"],
  ["»Teuerste Demoiselle Buddenbrook!", "head"],
  ["Dero Hochwohlgeboren ergebenster", "lines"],
  ["»Lieber Papa!", "head"],
  ["Deine gehorsame Tochter", "lines"],
  ["»Meine liebe Tony!", "head"],
  ["In treuer Liebe", "lines"],
  ["Den 30. April 1846.", "head"],
  ["Meine liebe Mama,", "head"],
  ["Deine treugehorsame Tochter", "lines"],
  ["Den 2. August 1846.", "head"],
  ["Mein lieber Thomas,", "head"],
  ["In sorgender Liebe", "lines"],
  ["Den 8. Oktober 1846.", "head"],
  ["Liebe und hochverehrte Eltern!", "head"],
  ["=B. Grünlich.=", "lines"],
  ["T.", "lines"],
  ["Amsterdam, den 20. Juli 56.", "head"],
  ["Meine liebe Mutter!", "head"],
  ["München, den 2. April 1857.", "head"],
  // Tony's hymn, the verses the Konsulin recalls, Christian's songs, the night-watchman's call, the grace, and the
  // English verse Hanno's tutor reads.
  ["»Ich bin ein rechtes Rabenaas,", "verse"],
  ["»Will Satan mich verschlingen ...«", "verse"],
  ["»Tüchtigkeit und zücht'ge Schöne", "verse"],
  ["»Ick güng so ganz pomad'", "verse"],
  ["»Der Mond der scheint,", "verse"],
  ["»Komm, Herr Jesus, sei unser Gast", "verse"],
  ["»_Monkey, little merry fellow,", "verse"],
]);

/**
 * The share of the passages as cut that may open in lower case (the corpus tests' limit for this work): a sentence
 * longer than a card is cut at its clauses, and the clause after a semicolon, a colon or a comma goes on in lower
 * case, 18 of the 5,660 passages (0.32%).
 */
export const START_LIMIT = 0.0035;

/** The words after which a full stop ends no sentence in this novel, besides the language's (see the header). */
export const ABBREVIATIONS = new Set(["mme", "mlle", "hl", "joh", "gebr", "comp", "komp", "gr"]);

/**
 * The paragraphs that are a passage of their own (mannUnits' `alone`): the cry that opens the seventh part, before a
 * paragraph of 672 characters, one period, which no card holds with it.
 */
export const ALONE = ["Taufe!... Taufe in der Breiten Straße!"];

/** The novel as sections [{ label, book, scenes }] (readGutenberg), from the Gutenberg file's text. */
export const readBuddenbrooks = (text) =>
  readGutenberg(text, { what: ID, headings: HEADINGS, end: "=Ende=", setApart: SET_APART, errata: ERRATA, breaks: 14, typography: { marks: MARKS } });

export default {
  id: ID,
  title: "Buddenbrooks",
  englishTitle: "Buddenbrooks",
  language: "de",
  author: "Thomas Mann",
  category: "novels",
  yearLabel: "1901",
  description:
    "Über vier Generationen erzählt der Roman vom Niedergang der norddeutschen Kaufmannsfamilie Buddenbrook, von Tonys gescheiterten Ehen, Christians Haltlosigkeit und Thomas’ erschöpfter Pflichterfüllung bis zum frühen Tod des musikalischen Hanno.",
  books: [
    {
      title: "Buddenbrooks",
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = mannUnits(readBuddenbrooks(text), helpers, { what: ID, style: "low", abbreviations: ABBREVIATIONS, alone: ALONE });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
