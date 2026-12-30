// Der Untertan, Heinrich Mann (1871–1950): the novel in its first trade edition, Leipzig and Vienna: Kurt Wolff, 1918
// ("Vierundfünfzigstes bis zweiundachtzigstes Tausend", printed by the Spamersche Buchdruckerei, Leipzig; "Der Roman
// wurde abgeschlossen Anfang Juli 1914"). The novel's serial in the weekly Zeit im Bild was broken off when the war
// began in 1914; the book of 1918 is the text readers know, and the only one transcribed cleanly.
//
// Source: Project Gutenberg #38126 (released 24 November 2011, updated 17 June 2020), its producer not named, read from
// the file the build's fetchText caches as .cache/gutenberg/38126.txt (from the mirror gutenberg.pglaf.org) and pinned
// by its SHA-256 (SHA256; gutenbergText in scripts/lib/sources/gutenberg.mjs). It was keyed from the 1918 printing in
// Fraktur, its pages numbered as the print numbers them, and it mends 20 of the print's misprints, which it lists by
// page ("Bemerkungen zur Textgestalt": full stops and quotation marks the print leaves out, "Diedrich", "aufzuspi ßen",
// "Wulckowin", "Offentlichkeit", a full stop for a comma): those corrections are taken, as errata. Since the
// transcription does not say how it was proofread, it was measured against a scan of the same printing (Wikimedia
// Commons, "File:H.M. Der Untertan.djvu", from Google Books _24MAQAAIAAJ): ten pages drawn at random (pp. 37, 92, 121,
// 148, 203, 266, 318, 389, 421, 457; about 2,700 words), read word by word and mark by mark on the page images. They
// showed two departures, both on p. 266, a misread word and a comma left out (ERRATA), about 0.7 in 1,000; the
// transcription's other differences from the scan are the misprints it lists. The text needs no caution.
//
// Cleaning: the underscores the transcription sets around the Antiqua and letter-spaced words go. The transcription
// keys the print's dash as an en dash; the print sets the long dash of its Fraktur (read on the scan, as at "in die
// Hände — worauf er weglief", p. 5), so each is the em dash (—), but between two figures. Its apostrophes and its
// quotation marks („…“ and ‚…‘) are the print's already. The print's spelling and punctuation stay ("Bureau", "ward",
// "allmählich", "’rein").
//
// Left out: the title page and its back, the line under the title ("Der Roman wurde abgeschlossen Anfang Juli 1914"),
// and the transcription's "Bemerkungen zur Textgestalt" with its list of corrections. The novel has no notes, preface
// or apparatus, and nothing of its text is left out.
//
// Sections: the six chapters, which the print heads with a Roman numeral alone ("I." to "VI."), labelled with their
// numbers in Arabic digits ("1" to "6"), as the corpus labels a bare number (Das Schloß's chapters, Niebla's), so that
// the reader shows them as a grid. The print parts the scenes inside a chapter with a wider space, which the
// transcription marks with three blank lines (30 of them): each is a scene break, and the passage after it opens after
// a hard break (`breakBefore`), which no merge crosses. The two lines of "Ich hatt’ einen Kameraden" Diederich sings
// in chapter 1 are verse, each on a line of its own.
//
// Passages: each chapter grouped scene by scene with novelUnits (effi-briest.mjs: groupBlocks, which cuts a sentence
// longer than a card at its clauses, after a comma where no ; or : will do, joins a fragment too short for a passage to
// a neighbour, closes and reopens a quotation a passage cuts, a ‚…‘ inside one too, and reads every passage back
// against the text, so that nothing is left out), with the firms' "& Cie." and "Co." among the abbreviations no
// sentence ends after (ABBREVIATIONS).
//
// The reader of these Gutenberg transcriptions below (readTranscription, guillemetUnits, byStage) is shared with
// professor-unrat, die-verwirrungen-des-zoeglings-toerless, der-blonde-eckbert and die-harzreise.

import { quotesUnpaired, taleStagesFor } from "../../lib/corpus-rules.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { groupBlocks, proseBlock, verseBlock } from "../../lib/sources/prose-verse.mjs";
import { novelUnits } from "./effi-briest.mjs";

// ── Shared: German texts from Project Gutenberg ──────────────────────────────────────────────────────────────────
// Professor Unrat, Die Verwirrungen des Zöglings Törleß, Der blonde Eckbert and Die Harzreise read theirs with these too.

/** A row of asterisks, which the transcriptions set where the print parts two scenes. */
const ASTERISKS = /^\*(?:\s+\*)+$/;
/** The longest line of an indented block read as verse without being named (`kinds`). */
const VERSE_LINE = 60;

/** A text's lines as blocks between blank lines: [{ at (1-based line), gap (blank lines before it), lines }]. */
function blocksOf(lines) {
  const blocks = [];
  let block = null;
  let gap = 0;
  lines.forEach((line, i) => {
    if (line.trim() === "") {
      block = null;
      gap += 1;
    } else if (block) block.lines.push(line);
    else {
      blocks.push((block = { at: i + 1, gap, lines: [line] }));
      gap = 0;
    }
  });
  return blocks;
}

/** The index of the one block whose first line, trimmed, is `line`; throws unless there is exactly one. */
function blockOpening(blocks, line, what) {
  const found = blocks.flatMap((block, i) => (block.lines[0].trim() === line ? [i] : []));
  if (found.length !== 1) throw new Error(`${what}: ${found.length} blocks open with "${line}", not one`);
  return found[0];
}

/**
 * Replacements made in the text before it is read, [as transcribed, as read, how many times (1 if not given)]; throws
 * unless each is found exactly that many times, so that a changed file is read again before its errata are.
 */
export function applyErrata(text, errata, what) {
  let out = text;
  for (const [from, to, times = 1] of errata) {
    const found = out.split(from).length - 1;
    if (found !== times) throw new Error(`${what}: "${from}" is in the text ${found} times, not ${times}`);
    out = out.replaceAll(from, to);
  }
  return out;
}

/**
 * The typography of these transcriptions as the print's: Gutenberg's "--" is the dash (—), and the apostrophe, keyed
 * straight, is the curved one (’), as the German works set it.
 */
export const printedTypography = (text) => text.replaceAll("--", "—").replace(/'/g, "’");

/**
 * A work's text in a Gutenberg transcription (its paragraphs between blank lines, the print's verse and small type
 * indented, its headings on lines of their own), as sections [{ label, scenes }], each scene a list of blocks for
 * groupBlocks (scripts/lib/sources/prose-verse.mjs): a paragraph a block of running prose, verse a block of its lines,
 * and what parts a block from the one before it a space between two paragraphs, a line break before or after verse,
 * a blank line between two stanzas. `spec`:
 *   what        the work's id, for errors;
 *   start, end  the first line (trimmed) of the block the work opens with, and of the block after its last;
 *   headings    [{ lines, label }], in order: the trimmed lines of each heading (one block) and the section it opens;
 *               without any, the whole text is one section labelled `label`;
 *   sceneGap    the blank lines before a block that part two scenes, where the transcription marks them so (a row of
 *               asterisks always does);
 *   marks       the characters the transcription sets around letter-spaced and Antiqua words, which go (each must be
 *               paired in its block);
 *   errata      [as transcribed, as read, times], made in the work's text (from `start` to `end`) before it is read
 *               (applyErrata);
 *   kinds       Map(first line, trimmed → "verse" | "prose" | "head") for the blocks read otherwise than by their
 *               setting: an indented block is verse, each line a line, unless a line is longer than VERSE_LINE, which
 *               must be named; "prose" reads an indented block as a paragraph (a letter set in small type), and
 *               "head" a block as the first line of the verse block after it (the number over a part of a poem);
 *   typography  (text) → text, for each paragraph and line once the marks are gone.
 * A scene break at a section's start or end, or after another, parts nothing. Throws on what it cannot read.
 */
export function readTranscription(text, spec) {
  const { what, start, end, headings = [], label, sceneGap = Infinity, marks = "", errata = [], kinds = new Map(), typography = printedTypography } = spec;
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const all = blocksOf(lines);
  const [first, last] = [start, end].map((line) => all[blockOpening(all, line, what)].at - 1);
  const blocks = blocksOf(applyErrata(lines.slice(first, last).join("\n"), errata, what).split("\n")).map((block) => ({ ...block, at: block.at + first }));
  const sections = headings.length ? [] : [{ label, scenes: [[]] }];
  const used = new Set();
  let next = 0;
  let previous = null;
  let heads = [];
  const clean = (line) => {
    let out = line;
    for (const mark of marks) out = out.replaceAll(mark, "");
    return typography(out).replace(/\s+/g, " ").trim();
  };
  for (const block of blocks) {
    const lines = block.lines.map((line) => line.trim());
    const where = `${what}: line ${block.at}`;
    const heading = headings[next];
    if (heading && lines.join("\n") === heading.lines.join("\n")) {
      if (heads.length) throw new Error(`${where}: a part's number before a heading`);
      sections.push({ label: heading.label, scenes: [[]] });
      next += 1;
      previous = null;
      continue;
    }
    if (!sections.length) throw new Error(`${where}: text before the first heading: "${lines[0]}"`);
    const scenes = sections.at(-1).scenes;
    const breakScene = () => {
      if (heads.length) throw new Error(`${where}: a part's number before a scene break`);
      if (scenes.at(-1).length) scenes.push([]);
      previous = null;
    };
    if (lines.length === 1 && ASTERISKS.test(lines[0])) {
      breakScene();
      continue;
    }
    if (block.gap >= sceneGap) breakScene();
    for (const mark of marks) {
      if (lines.join(" ").split(mark).length % 2 === 0) throw new Error(`${where}: an unpaired ${mark} in "${lines.join(" ").slice(0, 60)}"`);
    }
    const indented = block.lines.every((line) => /^\s/.test(line));
    if (!indented && block.lines.some((line) => /^\s/.test(line))) throw new Error(`${where}: a block partly indented: "${lines[0]}"`);
    const named = kinds.get(lines[0]);
    if (named) used.add(lines[0]);
    const kind = named ?? (!indented ? "prose" : lines.every((line) => line.length <= VERSE_LINE) ? "verse" : null);
    if (!kind) throw new Error(`${where}: an indented block of long lines, not named: "${lines[0]}"`);
    if (kind === "head") {
      heads.push(...lines.map(clean));
      continue;
    }
    const scene = scenes.at(-1);
    if (kind === "verse") {
      scene.push(verseBlock([...heads, ...lines.map(clean)], previous === "verse" ? "\n\n" : "\n"));
      heads = [];
      previous = "verse";
    } else if (kind === "prose") {
      if (heads.length) throw new Error(`${where}: a part's number before prose`);
      scene.push(proseBlock(clean(lines.join(" ")), previous === "verse" ? "\n" : " "));
      previous = "prose";
    } else throw new Error(`${where}: a block of kind "${kind}"`);
  }
  if (heads.length) throw new Error(`${what}: a part's number at the end`);
  if (next !== headings.length) throw new Error(`${what}: heading ${JSON.stringify(headings[next].lines)} not found`);
  for (const line of kinds.keys()) if (!used.has(line)) throw new Error(`${what}: no block opens with "${line}"`);
  return sections.map((section) => ({ ...section, scenes: section.scenes.filter((scene) => scene.length) }));
}

/**
 * The marks a single quotation inside a »…« quotation is set in (›…‹) while a scene is grouped: the white corner marks
 * 『』, an inner style groupBlocks closes and reopens where a passage cuts one (no German text has them).
 */
const SINGLE = { "›": "『", "‹": "』" };
const SINGLE_BACK = { "『": "›", "』": "‹" };

/**
 * Sections (readTranscription's) of a text that quotes in »…« as units { section, text, joinBefore?, opens?, closes?,
 * breakBefore? }: each scene grouped apart with groupBlocks, which cuts a sentence longer than a card at its clauses
 * (after a comma where no ; or : will do), joins a fragment too short for a passage to a neighbour, closes and reopens
 * a quotation a passage cuts (a ›…‹ inside one too), reads every passage back against the text and throws if anything
 * would be left out; the first unit of each scene after the first opens after a hard break (`breakBefore`), which no
 * merge crosses. A paragraph that carries a speech on without opening it again is opened where its passage starts, and
 * one that leaves it open is closed where its passage ends (groupProse). Every passage keeps its guillemets paired, the
 * single ones too, and has no „ or “.
 */
export function guillemetUnits(sections, helpers, { what }) {
  return sections.flatMap(({ label, scenes }) =>
    scenes.flatMap((scene, k) => {
      const where = `${what}: ${label}`;
      const blocks = scene.map((block) => {
        if (/[『』„“”]/.test(block.text)) throw new Error(`${where}: a text with 『 』 „ “ or ”: "${block.text.slice(0, 60)}"`);
        return { ...block, text: block.text.replace(/[›‹]/g, (mark) => SINGLE[mark]) };
      });
      const back = (text) => text.replace(/[『』]/g, (mark) => SINGLE_BACK[mark]);
      const units = groupBlocks(blocks, helpers, { what: where, quoteStyle: "reversed", inner: ["whiteCorner"], commas: true, fragments: "before" });
      return units.map((unit, i) => {
        const text = back(unit.text);
        if (quotesUnpaired(text, "de") || (text.match(/›/g) ?? []).length !== (text.match(/‹/g) ?? []).length) {
          throw new Error(`${where}: a passage with its quotation marks unpaired: "${text.slice(0, 80)}"`);
        }
        return {
          section: label,
          ...unit,
          text,
          ...(unit.opens ? { opens: back(unit.opens) } : {}),
          ...(unit.closes ? { closes: back(unit.closes) } : {}),
          ...(k > 0 && i === 0 ? { breakBefore: true } : {}),
        };
      });
    }),
  );
}

/**
 * The language's helpers with a work's abbreviations added to every sentence split and grouping, as words a full stop
 * ends no sentence after (`abbreviations` in scripts/lib/chunker.mjs).
 */
export const withAbbreviations = (helpers, abbreviations) => ({
  ...helpers,
  groupProse: (paragraphs, options = {}) => helpers.groupProse(paragraphs, { ...options, sentences: { abbreviations, ...options.sentences } }),
  splitSentences: (text, options = {}) => helpers.splitSentences(text, { abbreviations, ...options }),
});

/** The stages of a story that has no parts of its own (TALE_STAGES.de). */
export const STAGES = taleStagesFor("de");
/** Units cited by the stage of the story they fall in: five equal runs, Anfang to Schluss. */
export const byStage = (units) => units.map((unit, i) => ({ ...unit, section: STAGES[Math.floor((i * STAGES.length) / units.length)] }));

// ── Der Untertan ─────────────────────────────────────────────────────────────────────────────────────────────────

const ID = "der-untertan";
const TITLE = "Der Untertan";
export const GUTENBERG = 38126;
export const SHA256 = "439a4290e6a563772eab2de59e0253eab1e73e0ecb1c0fcab4c27757a10e2c98";

/** The chapters' headings as the print sets them, and their labels. */
const NUMERALS = ["I", "II", "III", "IV", "V", "VI"];
export const LABELS = NUMERALS.map((numeral, i) => String(i + 1));

/** Abbreviations the sentence rules must not end a sentence after: the firms' "& Cie." and "Co.". */
export const ABBREVIATIONS = new Set(["cie", "co"]);

/**
 * Errata, [as transcribed, as printed, how many times], each read on the scan (see the header): a word the
 * transcription misreads and a comma it leaves out (p. 266).
 */
export const ERRATA = [["Flecken aus grauen Hügeln und darüber", "Flecken auf grauen Hügeln, und darüber"]];

/**
 * The print's dash, which the transcription keys as an en dash: the long dash of the print (—), but between two
 * figures; and the apostrophe, which it already keys curved.
 */
const untertanTypography = (text) => text.replace(/(?<!\d)–(?!\d)/g, "—");

/** The novel as sections [{ label, scenes }] (readTranscription). */
export const readUntertan = (text) =>
  readTranscription(text, {
    what: ID,
    start: "I.",
    end: "BEMERKUNGEN ZUR TEXTGESTALT",
    headings: NUMERALS.map((numeral, i) => ({ lines: [`${numeral}.`], label: LABELS[i] })),
    sceneGap: 3,
    marks: "_",
    errata: ERRATA,
    typography: untertanTypography,
  });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Loyal Subject (Man of Straw)",
  language: "de",
  author: "Heinrich Mann",
  category: "novels",
  yearLabel: "1918",
  description:
    "Diederich Heßling, Sohn eines Papierfabrikanten in der Kleinstadt Netzig, buckelt nach oben und tritt nach unten, kommt als Korpsstudent, Fabrikherr und lauter Kaisertreuer durch Intrigen und eine reiche Heirat in der Stadt zur Macht und weiht im Gewitter das Denkmal Kaiser Wilhelms des Großen ein.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = novelUnits(readUntertan(text), withAbbreviations(helpers, ABBREVIATIONS), ID);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
