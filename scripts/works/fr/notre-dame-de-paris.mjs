// Notre-Dame de Paris, Victor Hugo (Paris, Gosselin, 1831; the final text, with the three chapters first printed in
// 1832).
//
// Source: Project Gutenberg #70891 (tome 1, released 1 June 2023) and #71445 (tome 2, released 19 August 2023), both proofread by
// Claudine Corbasson and Distributed Proofreaders, the files fetchText caches as .cache/gutenberg/70891.txt and
// 71445.txt, each pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). Their title pages name
// the printing: Œuvres complètes de Victor Hugo, Roman III–IV, "Édition définitive d'après les manuscrits originaux",
// Édition Hetzel-Quantin, Librairie A. Houssiaux, illustrated after François Flameng; the printer's line closing tome 2
// dates the printing 1927 (Montrouge). The text is the Hetzel-Quantin "ne varietur" edition of the 1880s, the last Hugo
// oversaw, so the closest to his final text: it has the Préface of February 1831, Hugo's "Note ajoutée à l'édition
// définitive (1832)" and the three chapters first printed in 1832 (Impopularité, Abbas beati Martini, Ceci tuera
// cela). An earlier printing of the same edition is on archive.org (uvrescompltesd20hugo and uvrescompltesd21hugo,
// University of Ottawa), the scan the erratum below was checked on.
//
// Left out: the transcriber's "Au lecteur", the title pages, the [Illustration] lines with their captions, the tables
// of contents, Hugo's footnotes (the corpus keeps no footnotes, the author's own included: the note on "gothique", the
// references, the note of the fifth edition on the Tuileries, with the verse and the date set inside them) with their
// anchors, and the "NOTES" closing tome 2, the editors' notes on the manuscript (its dates and its variant titles),
// which are not Hugo's text.
//
// Cleaning, typography only: the transcriber's _underscores_ for italics go; his "--" is the dash the print sets (—);
// French spacing is set on every paragraph and line as it is read (frenchSpacing in scripts/lib/french-spacing.mjs:
// U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a dash, U+00A0 after one that opens a
// line or follows punctuation), in place of the transcription's unspaced marks and of the dashes it runs together with
// the words on either side. The rows of dots that part the crowd's remarks at the amende honorable (livre huitième,
// chapitre VI), each set under the remark before it, part scenes: no passage runs across one, the passage after it
// opens after a hard break (`breakBefore`), which no merge crosses (reviewable in scripts/lib/review.mjs), and the rows
// go. One erratum (ERRATA): the word carved in the tower, which the preface prints in Greek capitals and the
// transcription types with Latin letters among them and without the accent and the full stop the print sets (checked on
// the scan); its uses in tome 2 end on a Latin H, set as the Greek Η the print has.
//
// Lines set apart: the verse quoted in the text (the mystery's lines, the Spanish romance, la Esmeralda's songs, the
// students' refrain), the inscriptions on the walls and the dates under the preface and the note are indented in the
// transcription; each of their lines is kept on a line of its own, and the prose after them starts a line again. The
// accounts read out to Louis XI (livre dixième, chapitre V) are indented too, as the print sets them apart in small
// type, but they are prose the transcription wraps (a line of 60 characters or more): each is a paragraph on a line of
// its own.
//
// Sections: the preface, the 1832 note, and the fifty-nine chapters of the eleven books, cited as French cites them,
// "Livre premier, chapitre I". The headings are checked against each volume's table of contents.
//
// Grouping: groupCut (scripts/lib/sources/long-sentences.mjs) per scene, which groups as groupProse does after cutting
// each sentence longer than a card at its clauses, after a comma where no ; or : will do; a fragment too short for a
// passage of its own joins a neighbour. Nothing of the novel is left out: the module throws if anything would be.
// Each passage is then read back against the text, character by character (readBack), which proves that nothing is
// lost, repeated or changed, and gives it the text's own whitespace: the line breaks of the lines set apart and before
// the prose after them, which grouping joins with spaces, and the no-break spaces French sets. The only characters a
// passage may add are the guillemets grouping sets where it cuts a quotation, with their narrow no-break space,
// recorded as its `opens` and `closes`.
//
// Quotations: the print opens each paragraph of a quotation that runs over several, and each line of one set apart,
// with « again, in the old way (the psalm in livre neuvième, chapitre I; the note Jacques Charmolue reads). Such a «
// carries the quotation on with the guillemet de suite instead (»), as French sets it now and as the corpus reads it,
// so that grouping neither closes the quotation before it nor counts a second one open (carryQuotations; REOPENED
// counts them).

import { romanToInt } from "../../lib/parsers.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { groupCut } from "../../lib/sources/long-sentences.mjs";

const ID = "notre-dame-de-paris";
const TITLE = "Notre-Dame de Paris";

/** The two volumes: the Gutenberg file, its pin, the heading the text opens with and the line the text ends before. */
const VOLUMES = [
  { gutenberg: 70891, sha256: "7c493cb73d1c94e215e0b9468d56d0d7869a977644520042ea75908d3c89a515", start: "PRÉFACE", end: "TABLE", books: 6 },
  { gutenberg: 71445, sha256: "d5c1da5f4371812451438251a13b3c64b5a1754b8184bc8ca47a5488341cd19d", start: "LIVRE SEPTIÈME", end: "NOTES", books: 5 },
];

/** The books' ordinals as printed, in order. */
const ORDINALS = ["PREMIER", "DEUXIÈME", "TROISIÈME", "QUATRIÈME", "CINQUIÈME", "SIXIÈME", "SEPTIÈME", "HUITIÈME", "NEUVIÈME", "DIXIÈME", "ONZIÈME"];
/** The chapters of each book, in order (checked against the tables of contents too). */
const CHAPTERS = [6, 7, 2, 6, 2, 5, 8, 6, 6, 7, 4];

/** The headings of the two pieces before the novel, and their labels. */
const FRONT = [
  { heading: ["PRÉFACE"], label: "Préface", table: "PRÉFACE." },
  { heading: ["NOTE", "AJOUTÉE A L'ÉDITION DÉFINITIVE (1832)"], label: "Note ajoutée à l'édition définitive (1832)", table: "NOTE DE L'ÉDITION DÉFINITIVE (1832)." },
];

/**
 * Where a chapter's title as headed is not its title in the table of contents (folded), [heading, table]: the poet a
 * heading names under the title.
 */
const TITLE_VARIANTS = [["LA CREATURA BELLA BIANCO VESTITA (DANTE)", "La creatura bella bianco vestita."]];

/**
 * [the text as the transcription has it, as it is read, how many times]: the word carved in the tower, in the preface
 * as the print sets it (ἈΝΆΓΚΗ., checked on the scan: archive.org uvrescompltesd20hugo, page n14), and the Latin H
 * that ends it in tome 2 (the heading, the table and the text), as the Greek Η the print has.
 */
const ERRATA = [
  ["  'ΑNAΓKH", "  ἈΝΆΓΚΗ.", 1],
  ["ἈΝΆΓΚH", "ἈΝΆΓΚΗ", 4],
];

/** U+001F UNIT SEPARATOR, where two paragraphs meet in the text the passages are read back against. */
const SEAM = "\u001F";
/**
 * An indented block with a line at least this long is prose the print sets apart in small type (the accounts read out
 * to Louis XI in livre dixième, chapitre V), wrapped by the transcription, not lines.
 */
const WRAPPED = 60;
/**
 * U+02BF MODIFIER LETTER LEFT HALF RING, put after the space of a guillemet de suite that the print sets before the dots
 * of words left out (the psalm the priests chant in livre huitième, chapitre VI: "» ... Salvum me fac") while the text
 * is grouped: groupCut knows a guillemet de suite by the word or opening mark after it (continuesAngle in
 * scripts/lib/chunker.mjs), and would read this one as closing the quotation. Taken out again after grouping.
 */
const SUITE = "\u02BF";
/** A paragraph of its own where a row of dots parts two scenes. */
const BREAK = Symbol("break");
/** A row of dots, the divider. */
const DOTS = /^(?:\. ){8,}\.$/;
/** A footnote's anchor in the text ("[5]"), and a footnote's opening. */
const ANCHOR = /\[(\d+)\]/g;
const NOTE = /^\s*\[(\d+)\]/;

/**
 * Lines set apart as runs, a new run at each line after the first that opens with «: a line of a letter or a note the
 * print sets apart, each opening the quotation again (carryQuotations), is a paragraph of its own.
 */
function linesRuns(lines) {
  const runs = [];
  for (const [i, line] of lines.entries()) {
    if (i === 0 || line.startsWith("«")) runs.push([line]);
    else runs.at(-1).push(line);
  }
  return runs;
}

/** The transcriber's typography as the print's: no _underscores_ for italics, and the dash for his "--". */
const typography = (text) => text.replaceAll("_", "").replaceAll("--", "—");

/** Folds a title for comparison: letters and figures only, lower case, without accents. */
const fold = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");

/** A volume's text as blocks of lines between blank lines: [{ at (1-based line), lines }]. */
function blocksOf(lines, from, to) {
  const blocks = [];
  let block = null;
  for (let i = from; i < to; i++) {
    if (lines[i].trim() === "") block = null;
    else if (block) block.lines.push(lines[i]);
    else blocks.push((block = { at: i + 1, lines: [lines[i]] }));
  }
  return blocks;
}

/**
 * A volume's table of contents: [{ book, chapters: [{ number, title }] }] and the entries before the first book, read
 * from the lines after its "TABLE" heading (an entry's title may run over two lines before its page number).
 */
function tableOf(lines, at) {
  const books = [];
  const front = [];
  let entry = null;
  for (const raw of lines.slice(at)) {
    const line = raw.trim();
    if (!line || /^(?:TABLE|DU TOME .*|NOTRE-DAME DE PARIS)$/.test(line)) continue;
    if (/^\d+--Imp\./.test(line)) break;
    const book = /^LIVRE (\S+)\.$/.exec(line);
    if (book) {
      books.push({ book: book[1], chapters: [] });
      continue;
    }
    const page = /^(.*?)\s{2,}\d+$/.exec(line);
    const text = page ? page[1] : line;
    const numbered = /^([IVXL]+)\.\s+(.*)$/.exec(text);
    if (numbered) entry = { number: romanToInt(numbered[1]), title: numbered[2] };
    else if (entry) entry.title += ` ${text}`;
    else entry = { number: null, title: text };
    if (page) {
      if (books.length && entry.number !== null) books.at(-1).chapters.push(entry);
      else front.push(entry.title);
      entry = null;
    }
  }
  return { books, front };
}

/**
 * The novel as [label, paragraphs] in reading order, each paragraph { text, before } (prose on one line, or lines set
 * apart joined by "\n", with French spacing set; `before`, what parts it from the paragraph before it: " ", or "\n"
 * for a paragraph that starts a line) or BREAK.
 */
export function sectionsOf(volumes) {
  const sections = [];
  let book = -1;
  for (const [v, raw] of volumes.entries()) {
    const volume = VOLUMES[v];
    let text = raw.replace(/\r\n?/g, "\n");
    for (const [printed, read, times] of ERRATA) {
      const found = text.split(printed).length - 1;
      if (found && found !== times) throw new Error(`${ID}: "${printed}" ${found} times, not ${times}`);
      text = text.replaceAll(printed, read);
    }
    const lines = text.split("\n");
    const start = lines.indexOf(volume.start);
    const end = lines.indexOf(volume.end, start);
    if (start < 0 || end < 0) throw new Error(`${ID}: tome ${v + 1} has no "${volume.start}" or "${volume.end}"`);
    // Before the text: the transcriber's note, the title pages and an illustration; nothing in lower case but these.
    const front = lines.slice(0, start).filter((line) => /\p{Ll}/u.test(line) && !/Illustration|peintre|sculpteur|del\.|^\s*(?:Au lecteur|Cette version|originale\.|La ponctuation)/.test(line));
    if (front.length) throw new Error(`${ID}: text before "${volume.start}" in tome ${v + 1}: "${front[0]}"`);
    const tableAt = lines.findIndex((line, i) => i > start && line.trim() === "TABLE");
    const table = tableOf(lines, tableAt + 1);
    if (table.books.length !== volume.books) throw new Error(`${ID}: tome ${v + 1}'s table lists ${table.books.length} books`);

    const blocks = blocksOf(lines, start, end);
    const notes = new Set();
    const anchors = new Set();
    let current = null;
    let chapter = null;
    for (let b = 0; b < blocks.length; b++) {
      let { at, lines: blockLines } = blocks[b];
      const first = blockLines[0].trim();
      const indented = blockLines.every((line) => /^\s/.test(line));
      if (first.startsWith("[Illustration")) {
        // Its caption may run over several blocks, to the closing bracket.
        while (!blocks[b].lines.at(-1).trim().endsWith("]")) b++;
        continue;
      }
      const note = NOTE.exec(blockLines[0]);
      if (note) {
        // A footnote, with the indented blocks that go on with it (a verse, a date).
        notes.add(note[1]);
        while (blocks[b + 1]?.lines.every((line) => /^\s/.test(line)) && !NOTE.test(blocks[b + 1].lines[0])) b++;
        continue;
      }
      const heading = !indented && blockLines.length === 1 ? first : null;
      const frontPiece = FRONT.find((piece) => piece.heading[0] === heading && piece.heading.slice(1).every((line, k) => blocks[b + 1 + k]?.lines.join(" ").trim() === line));
      const livre = heading && /^LIVRE (\S+)$/.exec(heading);
      if (frontPiece) {
        if (v !== 0 || book !== -1) throw new Error(`${ID}: "${heading}" at line ${at} of tome ${v + 1}`);
        b += frontPiece.heading.length - 1;
        sections.push((current = { label: frontPiece.label, paragraphs: [] }));
        continue;
      }
      if (livre) {
        book += 1;
        if (livre[1] !== ORDINALS[book]) throw new Error(`${ID}: "${heading}" at line ${at} of tome ${v + 1}, not book ${book + 1}`);
        chapter = 0;
        current = null;
        continue;
      }
      if (heading && /^[IVXL]+$/.test(heading)) {
        const number = romanToInt(heading);
        if (number !== chapter + 1) throw new Error(`${ID}: chapter ${heading} at line ${at} of tome ${v + 1}`);
        chapter = number;
        // The title: the blocks in capitals after the numeral, past any illustration.
        const title = [];
        while (blocks[b + 1]) {
          const next = blocks[b + 1].lines;
          if (next[0].trim().startsWith("[Illustration")) {
            b++;
            while (!blocks[b].lines.at(-1).trim().endsWith("]")) b++;
            continue;
          }
          if (next.some((line) => /^\s/.test(line)) || /\p{Ll}/u.test(next.join(" "))) break;
          title.push(next.map((line) => line.trim()).join(" "));
          b++;
        }
        const headed = title.join(" ");
        const listed = table.books[book - (v === 0 ? 0 : VOLUMES[0].books)]?.chapters[number - 1];
        const variant = TITLE_VARIANTS.find(([h]) => h === headed);
        if (!listed || fold(variant ? variant[1] : headed) !== fold(listed.title)) throw new Error(`${ID}: chapter "${headed}" at line ${at} of tome ${v + 1} is not "${listed?.title}" in the table`);
        const ordinal = ORDINALS[book].toLowerCase();
        sections.push((current = { label: `Livre ${ordinal}, chapitre ${heading}`, paragraphs: [] }));
        continue;
      }
      if (!current) throw new Error(`${ID}: text outside a chapter at line ${at} of tome ${v + 1}: "${first}"`);
      // A row of dots closes the paragraph it is set under, and parts it from the next scene.
      const dots = DOTS.test(blockLines.at(-1).trim());
      if (dots) blockLines = blockLines.slice(0, -1);
      if (blockLines.some((line) => DOTS.test(line.trim()))) throw new Error(`${ID}: a row of dots inside a paragraph at line ${at} of tome ${v + 1}`);
      for (const m of blockLines.join(" ").matchAll(ANCHOR)) anchors.add(m[1]);
      const clean = blockLines.map((line) => typography(line.replace(ANCHOR, "")).trim());
      if (indented && clean.some((line) => line.length >= WRAPPED)) {
        // A document read out in the text, set apart in small type: prose, wrapped, on a line of its own.
        current.paragraphs.push({ text: frenchSpacing(clean.join(" ")), before: "\n" });
        current.afterLines = true;
      } else if (indented) {
        // Lines set apart: each on a line of its own. A line that opens a quotation again (a letter's lines, each
        // opening with «) starts a paragraph, so that grouping closes the quotation before it.
        for (const run of linesRuns(clean)) current.paragraphs.push({ text: run.map(frenchSpacing).join("\n"), before: "\n" });
        current.afterLines = true;
      } else if (blockLines.some((line) => /^\s/.test(line))) {
        throw new Error(`${ID}: a paragraph partly indented at line ${at} of tome ${v + 1}`);
      } else {
        // The prose after lines set apart starts a line again.
        current.paragraphs.push({ text: frenchSpacing(clean.join(" ")), before: current.afterLines ? "\n" : " " });
        current.afterLines = false;
      }
      if (dots) {
        current.paragraphs.push(BREAK);
        current.afterLines = false;
      }
    }
    if ([...anchors].sort().join() !== [...notes].sort().join()) throw new Error(`${ID}: tome ${v + 1}'s footnote anchors (${[...anchors]}) and notes (${[...notes]}) differ`);
    if (v === 0 && table.front.join("|") !== FRONT.map((piece) => piece.table).join("|")) throw new Error(`${ID}: tome 1's table opens with ${table.front.join(" | ")}`);
    if (book + 1 !== (v === 0 ? VOLUMES[0].books : VOLUMES[0].books + VOLUMES[1].books)) throw new Error(`${ID}: tome ${v + 1} ends in book ${book + 1}`);
  }
  const counts = ORDINALS.map((ordinal) => sections.filter(({ label }) => label.startsWith(`Livre ${ordinal.toLowerCase()},`)).length);
  if (counts.join() !== CHAPTERS.join()) throw new Error(`${ID}: chapters per book ${counts.join()}`);
  if (sections.some(({ paragraphs }) => !paragraphs.some((p) => p !== BREAK))) throw new Error(`${ID}: an empty section`);
  const stats = { reopened: 0 };
  const carried = sections.map(({ label, paragraphs }) => [label, carryQuotations(paragraphs, stats)]);
  if (stats.reopened !== REOPENED) throw new Error(`${ID}: ${stats.reopened} paragraphs and lines reopen a quotation with «, not ${REOPENED}`);
  return carried;
}

/**
 * How many paragraphs, and lines set apart, open with « a quotation the one before leaves open, as the print opens
 * each of them; each carries it on with the guillemet de suite instead (carryQuotations).
 */
const REOPENED = 6;

/**
 * A section's paragraphs with their quotations as the corpus reads them: a paragraph, or a line of lines set apart, that
 * opens with « a quotation still open carries it on with the guillemet de suite instead (counted in `stats.reopened`).
 * The print's own slips stay as they are: a » it sets with no « before it (Cercidas's answer, livre dixième, chapitre
 * I) closes nothing.
 */
function carryQuotations(paragraphs, stats) {
  let depth = 0;
  return paragraphs.map((paragraph) => {
    if (paragraph === BREAK) {
      depth = 0;
      return paragraph;
    }
    const text = paragraph.text
      .split("\n")
      .map((line) => {
        let out = line;
        if (depth > 0 && out.startsWith("«\u202F")) {
          stats.reopened++;
          out = `»${out.slice(1)}`;
        }
        for (const [k, ch] of [...out].entries()) {
          if (ch === "«") depth++;
          else if (ch === "»" && !(k === 0 && depth > 0)) depth = Math.max(0, depth - 1);
        }
        return out;
      })
      .join("\n");
    return { ...paragraph, text };
  });
}

/**
 * The passages of one scene read back against its paragraphs, character by character, whitespace aside: every
 * character of the text must arrive, in order, once, or it throws. Each passage gets the text's own whitespace between
 * its characters (a paragraph's `before` where two meet, and inside a paragraph its own spaces and line breaks), and
 * the whitespace before it as `joinBefore` where that is not a space. The only characters a passage may add are the
 * guillemets grouping sets where it cuts a quotation: a « at its start and a » at its end, given the narrow no-break
 * space French sets inside them and recorded as `opens` and `closes`.
 */
function readBack(passages, paragraphs, section, { first = true } = {}) {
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
    const chars = [...passage];
    const last = chars.findLastIndex((ch) => !/\s/.test(ch));
    for (const [k, ch] of chars.entries()) {
      if (/\s/.test(ch)) continue;
      const found = gap();
      // A guillemet de suite opens a paragraph or a line, whose text follows it in the same passage: a » that ends a
      // passage before one is the one grouping closed the quotation with.
      const suite = ch === "»" && source[found.next] === "»" && (found.met > 0 || source[found.next - 1] === "\n");
      // Grouping closes a quotation where a passage ends inside it, and may then join a fragment to the passage after
      // all (a short line of a letter): the » it closed with goes, since the next paragraph carries the quotation on.
      if (suite && started && k < last && chars.slice(k + 1).find((c) => !/\s/.test(c)) === "»") continue;
      if (source[found.next] === ch && !(suite && k === last && started)) {
        if (closes) throw new Error(`${ID}: a » added inside a passage of ${section}: "${passage.slice(0, 80)}…"`);
        if (started) text += found.space;
        else if (p > 0) joinBefore = found.space;
        text += ch;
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
        throw new Error(`${ID}: a passage of ${section} does not follow the text at "${passage.slice(Math.max(0, k - 30), k + 10)}" (the text goes on "${source.slice(found.next, found.next + 30)}")`);
      }
    }
    if (!started) throw new Error(`${ID}: a passage of ${section} holds none of the text: "${passage}"`);
    return { text, ...(joinBefore !== " " ? { joinBefore } : {}), ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
  });
  const rest = source.slice(s).replace(/[\s\u001F]/g, "");
  if (rest) throw new Error(`${ID}: the passages of ${section} leave out "${rest.slice(0, 60)}…"`);
  return units;
}

/**
 * One section's paragraphs as units, scene by scene (no passage runs across a BREAK): each sentence longer than a card
 * cut at its clauses and each fragment joined to a neighbour; throws if anything would be left out, and reads the
 * passages back against the text.
 */
function groupSection(paragraphs, helpers, section) {
  const scenes = [[]];
  for (const paragraph of paragraphs) {
    if (paragraph === BREAK) scenes.push([]);
    else scenes.at(-1).push(paragraph);
  }
  if (scenes.some((scene) => !scene.length)) throw new Error(`${ID}: an empty scene in ${section}`);
  const onDrop = (text) => {
    throw new Error(`${ID}: "${text.slice(0, 80)}…" in ${section} would be left out`);
  };
  return scenes.flatMap((scene, k) => {
    // A guillemet de suite before the dots of words left out is marked as one (SUITE) while the scene is grouped.
    const passages = groupCut(
      scene.map(({ text }) => text.replace(/(^|\n)»([\u00A0\u202F])(?=[.…])/g, `$1»$2${SUITE}`)),
      helpers,
      { quoteStyle: "frenchAngle", commas: true, fragments: "before", onDrop },
    ).map((passage) => passage.replaceAll(SUITE, ""));
    // The first passage of a scene after a break opens after a hard break, which no merge crosses.
    return readBack(passages, scene, section, { first: k === 0 }).map((unit, i) => ({ section, ...unit, ...(k > 0 && i === 0 ? { breakBefore: true } : {}) }));
  });
}

export default {
  id: ID,
  title: "Notre-Dame de Paris",
  englishTitle: "The Hunchback of Notre-Dame",
  language: "fr",
  author: "Victor Hugo",
  category: "novels",
  yearLabel: "1831",
  description: "Du jour des Rois de 1482 au gibet de Montfaucon, la Esmeralda entre Claude Frollo, Phœbus et Quasimodo, le sonneur bossu de Notre-Dame.",
  books: [
    {
      title: TITLE,
      load: (helpers) => Promise.all(VOLUMES.map(({ gutenberg, sha256 }) => gutenbergText(helpers, gutenberg, sha256))),
      units: (volumes, helpers) => {
        const units = sectionsOf(volumes).flatMap(([section, paragraphs]) => groupSection(paragraphs, helpers, section));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
