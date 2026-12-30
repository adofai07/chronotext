// Les Travailleurs de la mer, Victor Hugo (Paris, Lacroix, Verboeckhoven et Cie, 1866; the final text, with
// "L'Archipel de la Manche").
//
// Source: Project Gutenberg #79493 (tome 1, released 1 September 2026, updated 27 September 2026) and #79659 (tome 2,
// released 27 September 2026), both proofread by Claudine Corbasson and Distributed Proofreaders, the files fetchText
// caches as .cache/gutenberg/79493.txt and 79659.txt, each pinned by its SHA-256 (gutenbergText in
// scripts/lib/sources/gutenberg.mjs). Their title pages name the printing: Œuvres complètes de Victor Hugo, Roman X–XI,
// "Édition définitive d'après les manuscrits originaux", "édition ne varietur", Édition Hetzel-Quantin, illustrated
// after François Flameng; the printer's line closing tome 1 dates the printing 1926 (Montrouge). The text is the
// Hetzel-Quantin final edition, the last Hugo oversaw, so the closest to his final text. It keeps "L'Archipel de la
// Manche", the essay Hugo wrote for the novel in 1866 and first printed in this edition, before the first part, as the
// edition places it.
//
// Left out: the transcriber's "Au lecteur", the title pages and the half-title before the first part, the
// [Illustration] lines with their captions, the tables of contents, Hugo's footnotes (the corpus keeps no footnotes,
// the author's own included: the glosses of Guernsey words, the Spanish the smugglers speak at Plainmont, which the
// text gives in French) with their anchors, and the "NOTES" closing tome 2, the editors' notes on the manuscript (its
// dates, a passage struck out and variant titles), which are not Hugo's text.
//
// Cleaning, typography only: the transcriber's _underscores_ for italics go; his "--" is the dash the print sets (—);
// French spacing is set on every paragraph and line as it is read (frenchSpacing in scripts/lib/french-spacing.mjs:
// U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a dash, U+00A0 after one that opens a
// line or follows punctuation), in place of the transcription's unspaced marks and of the dashes it runs together with
// the words on either side.
//
// Lines set apart: the verse quoted in the text (the Roman de Rou, the Guernsey songs, the huguenot hymn, the street
// song of Saint-Malo), the dedication's initials and the date under the preface are indented in the transcription;
// each of their lines is kept on a line of its own, and the prose after them starts a line again. Rantaine's letter
// (troisième partie, livre premier, chapitre I) and Lethierry's note (livre deuxième, chapitre II) are indented too, as
// the print sets them apart in small type: their lines are a letter's (the date, the salutation, the signature) or
// prose the transcription wraps (a line of 60 characters or more), each paragraph on a line of its own. The title of
// première partie, livre quatrième, chapitre IV is a couplet "d'une comédie inédite", set as the heading it is.
//
// Sections: the dedication and the preface (unheaded in the text; the table of contents calls them "Dédicace" and
// "Préface"), the twenty-two chapters of L'Archipel de la Manche, and the chapters of the three parts' books, cited as
// French cites them: "L'Archipel de la Manche, chapitre I", "Première partie, livre premier, chapitre I". The headings
// are checked against each volume's table of contents.
//
// Grouping: groupCut (scripts/lib/sources/long-sentences.mjs) per chapter, which groups as groupProse does after
// cutting each sentence longer than a card at its clauses, after a comma where no ; or : will do; a fragment too short
// for a passage of its own joins a neighbour. Nothing of the novel is left out: the module throws if anything would
// be. Each passage is then read back against the text, character by character (readBack), which proves that nothing
// is lost, repeated or changed, and gives it the text's own whitespace: the line breaks of the lines set apart and
// before the prose after them, which grouping joins with spaces, and the no-break spaces French sets. The only
// characters a passage may add are the guillemets grouping sets where it cuts a quotation, with their narrow no-break
// space, recorded as its `opens` and `closes`.
//
// Quotations: the print opens each paragraph of a quotation that runs over several, and each line of one set apart,
// with « again, in the old way (Rantaine's letter; the note on the two consultations). Such a « carries the quotation
// on with the guillemet de suite instead (»), as French sets it now and as the corpus reads it, so that grouping neither
// closes the quotation before it nor counts a second one open (carryQuotations; REOPENED counts them).

import { romanToInt } from "../../lib/parsers.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { groupCut } from "../../lib/sources/long-sentences.mjs";

const ID = "les-travailleurs-de-la-mer";
const TITLE = "Les Travailleurs de la mer";

/** The two volumes: the Gutenberg file, its pin, the line the text opens with and the line it ends before. */
const VOLUMES = [
  { gutenberg: 79493, sha256: "3b3dcac09c7e697650e9cfa7fbd7a10f1b511d091db05f5d0a9be6e9151813b6", start: "Je dédie ce livre au rocher d'hospitalité et de liberté, à ce coin de", end: "TABLE" },
  { gutenberg: 79659, sha256: "008bc607e74ae7cc900a9a371bf14984f420dbf2701104f61be0e600cbd2ca53", start: "DEUXIÈME PARTIE", end: "NOTES" },
];

/** The ordinals of the parts and books as printed, and as a label writes them. */
const PARTS = ["PREMIÈRE", "DEUXIÈME", "TROISIÈME"];
const ORDINALS = ["PREMIER", "DEUXIÈME", "TROISIÈME", "QUATRIÈME", "CINQUIÈME", "SIXIÈME", "SEPTIÈME"];
/** The parts' titles as headed. */
const PART_TITLES = ["SIEUR CLUBIN", "GILLIATT LE MALIN", "DÉRUCHETTE"];
/**
 * The chapters of L'Archipel de la Manche, and of each book of each part, in order (checked against the tables of
 * contents too).
 */
const ARCHIPEL = 22;
const CHAPTERS = [
  [8, 4, 13, 7, 9, 7, 3],
  [13, 11, 6, 7],
  [2, 2, 5],
];
/** The essay's heading and the half-title before the first part. */
const ARCHIPEL_HEADING = "L'ARCHIPEL DE LA MANCHE";
const HALF_TITLE = "LES TRAVAILLEURS DE LA MER";
/** The preface's first words: the dedication, which opens the text, ends before it. */
const PREFACE_START = "La religion, la société, la nature;";

/**
 * The chapter whose title is a couplet set as a heading, indented as verse: [part, book, chapter] (1-based), and the
 * blocks of its title.
 */
const VERSE_TITLE = { at: [1, 4, 4], blocks: 2 };

/**
 * U+001F UNIT SEPARATOR, where two paragraphs meet in the text the passages are read back against.
 */
const SEAM = "\u001F";
/**
 * An indented block with a line at least this long is prose the print sets apart in small type (Rantaine's letter,
 * Lethierry's note), wrapped by the transcription, not lines.
 */
const WRAPPED = 60;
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
 * A volume's table of contents, read from the lines after its "TABLE" heading: the entries before the first group
 * (Dédicace, Préface) and each group of chapters, L'Archipel de la Manche or a book, as [{ group, chapters: [{ number,
 * title }] }] (an entry's title may run over two lines before its page number; a chapter may have none).
 */
function tableOf(lines, at) {
  const groups = [];
  const front = [];
  let entry = null;
  for (const raw of lines.slice(at)) {
    const line = raw.trim();
    if (!line || /^(?:TABLE|DU|PREMIER TOME|TOME DEUXIÈME|Pages\.)$/.test(line)) continue;
    if (/^\d+--Imp\./.test(line)) break;
    if (line === ARCHIPEL_HEADING || /^LIVRE \S+$/.test(line)) {
      groups.push({ group: line, chapters: [] });
      continue;
    }
    const page = /^(.*?)\s{2,}\d+$/.exec(line);
    const text = page ? page[1] : line;
    const numbered = /^([IVXL]+)\.(?:\s+(.*))?$/.exec(text);
    if (numbered) entry = { number: romanToInt(numbered[1]), title: numbered[2] ?? "" };
    else if (entry) entry.title += ` ${text}`;
    else if (page) entry = { number: null, title: text };
    // A line in capitals with no page number is a part's or a book's heading or title.
    else continue;
    if (page) {
      if (groups.length && entry.number !== null) groups.at(-1).chapters.push(entry);
      else front.push(entry.title);
      entry = null;
    }
  }
  return { groups, front };
}

/** True when a block is a heading's title: one or more lines in capitals, not indented. */
const isTitle = (lines) => lines.every((line) => !/^\s/.test(line)) && !/\p{Ll}/u.test(lines.join(" "));

/**
 * The novel as [label, paragraphs] in reading order, each paragraph { text, before } (prose on one line, or lines set
 * apart joined by "\n", with French spacing set; `before`, what parts it from the paragraph before it: " ", or "\n"
 * for a paragraph that starts a line).
 */
export function sectionsOf(volumes) {
  const sections = [];
  let part = 0;
  let book = 0;
  let archipel = false;
  let chapter = 0;
  /** Each chapter as [part, book, chapter], L'Archipel's with part 0. */
  const seen = [];
  for (const [v, raw] of volumes.entries()) {
    const volume = VOLUMES[v];
    const lines = raw.replace(/\r\n?/g, "\n").split("\n");
    const start = lines.indexOf(volume.start);
    const end = lines.findIndex((line, i) => i > start && line.trim() === volume.end);
    if (start < 0 || end < 0) throw new Error(`${ID}: tome ${v + 1} has no "${volume.start}" or "${volume.end}"`);
    // Before the text: the transcriber's note, the title pages and an illustration; nothing in lower case but these.
    const front = lines.slice(0, start).filter((line) => /\p{Ll}/u.test(line) && !/Illustration|^\s*(?:Au lecteur|Cette version|originale\.|La ponctuation)/.test(line));
    if (front.length) throw new Error(`${ID}: text before "${volume.start}" in tome ${v + 1}: "${front[0]}"`);
    const tableAt = lines.findIndex((line, i) => i > start && line.trim() === "TABLE");
    const table = tableOf(lines, tableAt + 1);
    let group = -1;

    const blocks = blocksOf(lines, start, end);
    const notes = new Set();
    const anchors = new Set();
    let current = null;
    if (v === 0) sections.push((current = { label: "Dédicace", paragraphs: [] }));
    for (let b = 0; b < blocks.length; b++) {
      const { at, lines: blockLines } = blocks[b];
      const first = blockLines[0].trim();
      const indented = blockLines.every((line) => /^\s/.test(line));
      const where = `line ${at} of tome ${v + 1}`;
      if (first.startsWith("[Illustration")) {
        // Its caption may run over several blocks, to the closing bracket.
        while (!blocks[b].lines.at(-1).trim().endsWith("]")) b++;
        continue;
      }
      const note = NOTE.exec(blockLines[0]);
      if (note) {
        // A footnote, with the indented blocks that go on with it (the Spanish dialogue at Plainmont).
        notes.add(note[1]);
        while (blocks[b + 1]?.lines.every((line) => /^\s/.test(line)) && !NOTE.test(blocks[b + 1].lines[0])) b++;
        continue;
      }
      const heading = !indented && blockLines.length === 1 ? first : null;
      if (v === 0 && sections.length === 1 && blockLines.join(" ").startsWith(PREFACE_START)) {
        sections.push((current = { label: "Préface", paragraphs: [] }));
      } else if (heading === ARCHIPEL_HEADING) {
        if (v !== 0 || sections.length !== 2) throw new Error(`${ID}: "${heading}" at ${where}`);
        archipel = true;
        group += 1;
        chapter = 0;
        current = null;
        continue;
      } else if (heading === HALF_TITLE) {
        current = null;
        continue;
      } else if (heading && /^(\S+) PARTIE$/.test(heading)) {
        const ordinal = /^(\S+) PARTIE$/.exec(heading)[1];
        if (ordinal !== PARTS[part] || blocks[b + 1]?.lines.join(" ").trim() !== PART_TITLES[part]) throw new Error(`${ID}: "${heading}" at ${where}`);
        part += 1;
        book = 0;
        archipel = false;
        current = null;
        b += 1;
        continue;
      } else if (heading && /^LIVRE (\S+)$/.test(heading)) {
        const ordinal = /^LIVRE (\S+)$/.exec(heading)[1];
        if (ordinal !== ORDINALS[book] || !part) throw new Error(`${ID}: "${heading}" at ${where}, not book ${book + 1}`);
        book += 1;
        group += 1;
        if (table.groups[group]?.group !== heading) throw new Error(`${ID}: "${heading}" at ${where} is not "${table.groups[group]?.group}" in the table`);
        // The book's title: the blocks in capitals after it, before its first chapter's numeral.
        while (blocks[b + 1] && isTitle(blocks[b + 1].lines) && !/^[IVXL]+$/.test(blocks[b + 1].lines.join(" ").trim())) b++;
        chapter = 0;
        current = null;
        continue;
      } else if (heading && /^[IVXL]+$/.test(heading)) {
        const number = romanToInt(heading);
        if (number !== chapter + 1 || (!archipel && !book)) throw new Error(`${ID}: chapter ${heading} at ${where}`);
        chapter = number;
        // The title: the blocks in capitals after the numeral, past any illustration; one chapter has a couplet.
        const title = [];
        const verse = VERSE_TITLE.at.join() === [part, book, chapter].join();
        for (let k = 0; blocks[b + 1]; k++) {
          const next = blocks[b + 1].lines;
          if (next[0].trim().startsWith("[Illustration")) {
            b++;
            while (!blocks[b].lines.at(-1).trim().endsWith("]")) b++;
            continue;
          }
          if (verse ? k >= VERSE_TITLE.blocks : !isTitle(next)) break;
          title.push(next.map((line) => line.trim()).join(" "));
          b++;
        }
        const headed = title.join(" ");
        const listed = table.groups[group]?.chapters[number - 1];
        const fromTable = verse ? listed?.title.replace(/\.$/, "") : listed?.title;
        if (!listed || fold(verse ? headed.replace(/\(.*\)$/, "") : headed) !== fold(fromTable)) throw new Error(`${ID}: chapter "${headed}" at ${where} is not "${listed?.title}" in the table`);
        seen.push([archipel ? 0 : part, archipel ? 0 : book, chapter]);
        const label = archipel
          ? `L'Archipel de la Manche, chapitre ${heading}`
          : `${PARTS[part - 1][0]}${PARTS[part - 1].slice(1).toLowerCase()} partie, livre ${ORDINALS[book - 1].toLowerCase()}, chapitre ${heading}`;
        sections.push((current = { label, paragraphs: [] }));
        continue;
      }
      if (!current) throw new Error(`${ID}: text outside a chapter at ${where}: "${first}"`);
      for (const m of blockLines.join(" ").matchAll(ANCHOR)) anchors.add(m[1]);
      const clean = blockLines.map((line) => typography(line.replace(ANCHOR, "")).trim());
      if (indented && clean.some((line) => line.length >= WRAPPED)) {
        // A paragraph of a letter set apart in small type: prose, wrapped, on a line of its own.
        current.paragraphs.push({ text: frenchSpacing(clean.join(" ")), before: "\n" });
        current.afterLines = true;
      } else if (indented) {
        // Lines set apart: each on a line of its own. A line that opens a quotation again (a letter's lines, each
        // opening with «) starts a paragraph, which carries the quotation on (carryQuotations).
        for (const run of linesRuns(clean)) current.paragraphs.push({ text: run.map(frenchSpacing).join("\n"), before: "\n" });
        current.afterLines = true;
      } else if (blockLines.some((line) => /^\s/.test(line))) {
        throw new Error(`${ID}: a paragraph partly indented at ${where}`);
      } else {
        // The prose after lines set apart starts a line again.
        current.paragraphs.push({ text: frenchSpacing(clean.join(" ")), before: current.afterLines ? "\n" : " " });
        current.afterLines = false;
      }
    }
    if ([...anchors].sort().join() !== [...notes].sort().join()) throw new Error(`${ID}: tome ${v + 1}'s footnote anchors (${[...anchors]}) and notes (${[...notes]}) differ`);
    if (v === 0 && table.front.join("|") !== "DÉDICACE.|PRÉFACE.") throw new Error(`${ID}: tome 1's table opens with ${table.front.join(" | ")}`);
    if (group !== table.groups.length - 1) throw new Error(`${ID}: tome ${v + 1} has ${group + 1} groups of chapters, its table ${table.groups.length}`);
  }
  // Every chapter, in order.
  const expected = [
    ...Array.from({ length: ARCHIPEL }, (_, c) => [0, 0, c + 1]),
    ...CHAPTERS.flatMap((books, p) => books.flatMap((n, k) => Array.from({ length: n }, (_, c) => [p + 1, k + 1, c + 1]))),
  ];
  if (seen.map(String).join("|") !== expected.map(String).join("|")) throw new Error(`${ID}: the chapters are not those expected`);
  if (sections.some(({ paragraphs }) => !paragraphs.length)) throw new Error(`${ID}: an empty section`);
  const stats = { reopened: 0 };
  const carried = sections.map(({ label, paragraphs }) => [label, carryQuotations(paragraphs, stats)]);
  if (stats.reopened !== REOPENED) throw new Error(`${ID}: ${stats.reopened} paragraphs and lines reopen a quotation with «, not ${REOPENED}`);
  return carried;
}

/**
 * How many paragraphs, and lines set apart, open with « a quotation the one before leaves open, as the print opens
 * each of them; each carries it on with the guillemet de suite instead (carryQuotations).
 */
const REOPENED = 17;

/**
 * A chapter's paragraphs with their quotations as the corpus reads them: a paragraph, or a line of lines set apart, that
 * opens with « a quotation still open carries it on with the guillemet de suite instead (counted in `stats.reopened`).
 * A » the print sets with no « before it closes nothing.
 */
function carryQuotations(paragraphs, stats) {
  let depth = 0;
  return paragraphs.map((paragraph) => {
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
 * One section's paragraphs as units: each sentence longer than a card cut at its clauses and each fragment joined to a
 * neighbour; throws if anything would be left out, and reads the passages back against the text.
 */
function groupSection(paragraphs, helpers, section) {
  const onDrop = (text) => {
    throw new Error(`${ID}: "${text.slice(0, 80)}…" in ${section} would be left out`);
  };
  const passages = groupCut(
    paragraphs.map(({ text }) => text),
    helpers,
    { quoteStyle: "frenchAngle", commas: true, fragments: "before", onDrop },
  );
  return readBack(passages, paragraphs, section).map((unit) => ({ section, ...unit }));
}

export default {
  id: ID,
  title: "Les Travailleurs de la mer",
  englishTitle: "The Toilers of the Sea",
  language: "fr",
  author: "Victor Hugo",
  category: "novels",
  yearLabel: "1866",
  description: "De l'archipel de la Manche au rocher des Douvres, Gilliatt arrache à la mer la machine de la Durande pour gagner la main de Déruchette.",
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
