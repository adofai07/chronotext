// Der Golem, Gustav Meyrink (1868–1932): the novel as Kurt Wolff printed it in the first volume of Meyrink's Gesammelte
// Werke, Leipzig: Kurt Wolff, about 1917 ("Einhundertzwanzigstes bis einhundertfünfzigstes Tausend", "Copyright Kurt
// Wolff Verlag, Leipzig, 1915", printed by G. Kreysing). The novel ran as a serial in Die weißen Blätter (1913–1914)
// before Kurt Wolff published it as a book in 1915; the Gesammelte Werke reprint that book's text, set again in the
// same Fraktur, and the book is the text readers know.
//
// Source: Project Gutenberg #51476 (released 16 March 2016, updated 23 October 2024), produced by Peter Becker, Jens
// Sadowski and the Online Distributed Proofreading Team from the University of Toronto's scan of that volume
// (archive.org gesammeltewerke01meyruoft), read from the file the build's fetchText caches as
// .cache/gutenberg/51476.txt (from the mirror gutenberg.pglaf.org) and pinned by its SHA-256 (SHA256; gutenbergText in
// scripts/lib/sources/gutenberg.mjs). Edition: the only proofread transcription of a printing of the book; the 1915
// first printing is a scan alone (archive.org bub_gb_X1UTAAAAQAAJ), and the Gesammelte Werke give its text. The
// transcription mends 19 misprints, which it lists by page with other printings as witnesses ("hilfslose",
// "Schaffraneck", "Intelliganz", "Klavierseiten", "Glasstäbe", "Rabbinen", "Altstätter", "verdächig" …): those
// corrections are taken, as errata are. It keeps the print's "linke Seite" on the first page, which later printings
// changed to "rechte Seite"; so does the book.
//
// Typography: the transcriptions of the Distributed Proofreaders set a Fraktur print's quotation marks „…“ as »…« and
// its single marks ‚…‘ as >…< (or ›…‹), as their German guidelines then asked. The print's own marks are „…“ and ‚…‘,
// read on the scan (pp. 1, 46 and others), so they are set back: » is „, « is “, > is ‚ and < is ‘ (printMarks).
// Gutenberg's "--" is the print's dash (—), the straight apostrophe the curved one (’), and the underscores the
// transcription sets around letter-spaced words and the carets around words in Antiqua go. The print's spelling and
// punctuation stay ("Kravatte", "Majteresse", "Silhubettenschneider", "Kwáßnitschka").
//
// Left out: the title pages, the table of chapters, the printer's line at the end ("Gedruckt in der Buchdruckerei G.
// Kreysing in Leipzig") and the transcription's notes ("Anmerkungen zur Transkription", with its list of corrections).
// The novel has no notes, preface or apparatus, and nothing of its text is left out.
//
// Sections: the twenty chapters, as the print heads them, a word each ("Schlaf", "Tag", "I", "Prag" … "Schluß"). The
// print parts the scenes inside a chapter with a row of dashes across the page, which the transcription keys as a row
// of "--" (103 of them, some doubled, some at a chapter's end): each is a scene break, and the passage after it opens
// after a hard break (`breakBefore`, 86 times), which no merge crosses. A row of dashes the print sets under the
// inscription "CHABRAT ZEREH AUR BOCHER", as the letters turn into ones Pernath cannot read, is part of the text, and
// stays as a line of dashes. The songs and verses, the inscriptions, signs and cards Pernath reads, the poster, a
// dateline, and the salutations and signatures of the letters are set on lines of their own, as printed; the letters'
// paragraphs, set in small type, are prose.
//
// Quotations: the print carries a speech or a letter on over several paragraphs without opening it again, so a passage
// that holds only such paragraphs has no marks, as printed, and one that cuts a speech closes or opens it with the
// marks a cut adds (`closes`, `opens`). Six blocks' marks are not tracked while the scene is grouped and stay as
// printed (UNTRACKED): the two street songs Prokop and Vrieslander sing in "Punsch", which open each line with „ and
// break off unclosed, as old prints quote a song line by line; the psalm verse Hillel quotes inside his speech in
// "Wach"; and the signatures that close three letters whose paragraphs the print never opens (Angelina's, Charousek's,
// the court's decree). The five passages that hold the songs and the signatures are the only ones whose marks are
// unpaired.
//
// Passages: each chapter grouped scene by scene with printUnits below (groupBlocks, which cuts a sentence longer than a
// card at its clauses, after a comma where no ; or : will do, joins a fragment too short for a passage to a neighbour,
// closes and reopens a quotation a passage cuts, a ‚…‘ or a „…“ inside one too, and reads every passage back against
// the text, so that nothing is left out).
//
// The reader of these Gutenberg transcriptions (readPrint, printMarks, straightSingles, printUnits, applyErrata and
// blocksOf) is shared with die-biene-maja-und-ihre-abenteuer, orientzyklus, zum-ewigen-frieden and das-nibelungenlied.

import { curlyUnpaired } from "../../lib/corpus-rules.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { groupBlocks, proseBlock, verseBlock } from "../../lib/sources/prose-verse.mjs";

// ── Shared: German Fraktur prints transcribed for Project Gutenberg ─────────────────────────────────────────────────

/** A text's lines as blocks between blank lines: [{ at (1-based line), gap (blank lines before it), lines }]. */
export function blocksOf(lines) {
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

/**
 * Replacements made in a text before it is read, [as transcribed, as read, how many times (1 if not given)]; throws
 * unless each is found exactly that many times, so that a changed file is read again before its errata are. A space in
 * what is transcribed matches any run of whitespace, a line's end among them, since a transcription wraps its
 * paragraphs at about 70 characters; the replacement is joined with spaces.
 */
export function applyErrata(text, errata, what) {
  let out = text;
  for (const [from, to, times = 1] of errata) {
    const pattern = new RegExp(from.split(/ +/).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+"), "g");
    const found = (out.match(pattern) ?? []).length;
    if (found !== times) throw new Error(`${what}: "${from}" is in the text ${found} times, not ${times}`);
    out = out.replace(pattern, () => to);
  }
  return out;
}

/**
 * The words German speech shortens with an apostrophe before them ('s Herz, 'n Ofen, 'ne Frau, 'mal, 'was, 'nauf), which a
 * straight mark before a word does not open a quotation with.
 */
const ELIDED = /^(?:s|n|ne|nen|nem|ner|m|em|r|mal|was|nauf|naus|nein|nüber|nunter|raus|rein|rauf|rum|runter|rüber)(?![\p{L}])/u;

/**
 * A transcription's straight single marks ('), which stand both for the apostrophe and for the print's single
 * quotation marks ‚…‘ (see the header), told apart in one paragraph or line: a mark before a letter or figure at a
 * word's start (after a space, an opening mark or a dash) opens a quotation (‚), but before a word speech shortens
 * (ELIDED); while one is open, a mark that no letter follows closes it (‘); any other is the apostrophe (’). Throws
 * where a quotation opens inside another or is left open, so that a text that defeats the rule is settled by errata.
 */
export function straightSingles(text, what = "straightSingles") {
  let open = false;
  const out = text.replace(/'/g, (mark, i) => {
    const [before, after] = [text[i - 1] ?? "", text.slice(i + 1)];
    if ((before === "" || /[\s„»“(\[—–]/.test(before)) && /^[\p{L}\p{N}]/u.test(after) && !ELIDED.test(after)) {
      if (open) throw new Error(`${what}: a single quotation inside another at "${text.slice(Math.max(0, i - 40), i + 40)}"`);
      open = true;
      return "‚";
    }
    if (open && !/^\p{L}/u.test(after)) {
      open = false;
      return "‘";
    }
    return "’";
  });
  if (open) throw new Error(`${what}: a single quotation left open in "${text.slice(0, 80)}"`);
  return out;
}

/**
 * The quotation marks of a Fraktur print as the print sets them, from a transcription that keys „…“ as »…« and the
 * single ‚…‘ as >…<, ›…‹ or '…' (see the header); and Gutenberg's "--" as the dash, the straight apostrophe as the
 * curved one. `singles` are the marks the transcription keys the single quotation marks with: pairs ("><", "›‹"),
 * "'" for straight marks told from the apostrophe by straightSingles, or "" for none.
 */
export function printMarks(text, { singles = "><" } = {}) {
  let out = singles.includes("'") ? straightSingles(text) : text;
  out = out.replaceAll("--", "—").replaceAll("»", "„").replaceAll("«", "“").replace(/'/g, "’");
  for (const [open, close] of singles.replace("'", "").match(/../g) ?? []) out = out.replaceAll(open, "‚").replaceAll(close, "‘");
  return out;
}

/** A block's lines, trimmed. */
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

/** The index of the one block whose first line, trimmed, is `line`; throws unless there is exactly one. */
function blockOpening(blocks, line, what) {
  const found = blocks.flatMap((block, i) => (block.lines[0].trim() === line ? [i] : []));
  if (found.length !== 1) throw new Error(`${what}: ${found.length} blocks open with "${line}", not one`);
  return found[0];
}

/** The longest line of an indented block read as verse without being named (`kinds`). */
const SHORT_LINE = 60;

/**
 * A work's text in a Gutenberg transcription of a Fraktur print (paragraphs between blank lines, flush left; verse,
 * letters, inscriptions and notes indented or centred; headings on lines of their own), as sections [{ label, scenes }],
 * each scene a list of blocks for groupBlocks (scripts/lib/sources/prose-verse.mjs): a paragraph a block of running
 * prose; lines set apart (verse, an inscription, a letter's salutation or signature) a block of its lines; and what
 * parts a block from the one before it, a space between two paragraphs, a line break before or after lines set apart,
 * a blank line between two stanzas. `spec`:
 *   what        the work's id, for errors;
 *   start, end  the first line (trimmed) of the block the work opens with, and of the block after its last;
 *   headings    [{ lines, label }], in order: the trimmed lines of each heading, over one or more blocks, and the
 *               section it opens; without any, the whole text is one section labelled `label`;
 *   sceneBreak  a RegExp for the one line of a block that parts two scenes;
 *   notes       a RegExp for the first line of a footnote's block (indented, after the paragraph that calls it), which
 *               goes with the indented blocks after it that `continues(firstLine)` says carry it on;
 *   anchors     a RegExp (g) for the note calls in the text, which go;
 *   marks       the characters the transcription sets around letter-spaced, Antiqua or bold words, which go (each
 *               must be paired in its block);
 *   errata      [as transcribed, as read, times], made in the work's text (from `start` to `end`) before it is read;
 *   kinds       Map(first line, trimmed → "prose" | "lines" | "verse" | "drop") for the blocks read otherwise than
 *               by their setting: a block flush left is a paragraph, and an indented one of short lines (none longer
 *               than SHORT_LINE) is verse, but any other must be named; "prose" reads an indented block as a paragraph
 *               (a letter set in small type), "lines" as lines set apart (a dateline, a signature), each on a line of
 *               its own, "verse" as a stanza, which a blank line parts from a stanza before it, and "drop" leaves the
 *               block out (a printer's line);
 *   typography  (text) → text, for each paragraph and line once the marks are gone.
 * A scene break at a section's start or end, or after another, parts nothing. Throws on what it cannot read.
 */
export function readPrint(text, spec) {
  const { what, start, end, headings = [], label, sceneBreak, notes, continues = () => false, anchors, marks = "", errata = [], kinds = new Map(), typography = printMarks } = spec;
  const all = blocksOf(text.replace(/\r\n?/g, "\n").split("\n"));
  const first = all[blockOpening(all, start, what)].at - 1;
  const last = all[blockOpening(all, end, what)].at - 1;
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const blocks = blocksOf(applyErrata(lines.slice(first, last).join("\n"), errata, what).split("\n")).map((block) => ({ ...block, at: block.at + first }));
  const sections = headings.length ? [] : [{ label, scenes: [[]] }];
  const used = new Set();
  let next = 0;
  let previous = null;
  let inNote = false;
  const clean = (line) => {
    let out = anchors ? line.replace(anchors, "") : line;
    for (const mark of marks) out = out.replaceAll(mark, "");
    return typography(out).replace(/\s+/g, " ").trim();
  };
  for (let b = 0; b < blocks.length; b++) {
    const block = blocks[b];
    const lines = trimmed(block);
    const where = `${what}: line ${block.at}`;
    const heading = headings[next];
    const span = heading ? headingAt(blocks, b, heading.lines) : 0;
    if (span) {
      sections.push({ label: heading.label, scenes: [[]] });
      next += 1;
      previous = null;
      inNote = false;
      b += span - 1;
      continue;
    }
    if (!sections.length) throw new Error(`${where}: text before the first heading: "${lines[0]}"`);
    const scenes = sections.at(-1).scenes;
    if (sceneBreak && lines.length === 1 && sceneBreak.test(lines[0])) {
      if (scenes.at(-1).length) scenes.push([]);
      previous = null;
      inNote = false;
      continue;
    }
    const indented = block.lines.every((line) => /^\s/.test(line));
    if (notes && indented && (notes.test(lines[0]) || (inNote && continues(lines[0])))) {
      inNote = true;
      continue;
    }
    inNote = false;
    for (const mark of marks) {
      if (lines.join(" ").split(mark).length % 2 === 0) throw new Error(`${where}: an unpaired ${mark} in "${lines.join(" ").slice(0, 60)}"`);
    }
    if (!indented && block.lines.some((line) => /^\s/.test(line))) throw new Error(`${where}: a block partly indented: "${lines[0]}"`);
    const named = kinds.get(lines[0]);
    if (named) used.add(lines[0]);
    const kind = named ?? (!indented ? "prose" : lines.every((line) => line.length <= SHORT_LINE) ? "verse" : null);
    if (!kind) throw new Error(`${where}: an indented block of long lines, not named: "${lines[0]}"`);
    if (kind === "drop") continue;
    const scene = scenes.at(-1);
    if (kind === "lines" || kind === "verse") {
      scene.push(verseBlock(lines.map(clean), previous === "verse" && kind === "verse" ? "\n\n" : "\n"));
      previous = kind;
    } else if (kind === "prose") {
      scene.push(proseBlock(clean(lines.join(" ")), previous === "lines" || previous === "verse" ? "\n" : " "));
      previous = "prose";
    } else throw new Error(`${where}: a block of kind "${kind}"`);
  }
  if (next !== headings.length) throw new Error(`${what}: heading ${JSON.stringify(headings[next].lines)} not found`);
  for (const line of kinds.keys()) if (!used.has(line)) throw new Error(`${what}: no block opens with "${line}"`);
  return sections.map((section) => ({ ...section, scenes: section.scenes.filter((scene) => scene.length) }));
}

/**
 * The marks a quotation inside another is set in while a scene is grouped (printUnits): a „…“ inside an open „…“ in
 * the reversed guillemets »…«, and a ‚…‘ in the white corner marks 『』, inner styles groupBlocks closes and reopens
 * where a passage cuts one (no German text has either); a ‚…‘ inside another ‚…‘ in the corner marks 「」.
 */
const INNER = { "„": "»", "“": "«", "‚": "『", "‘": "』" };
const INNER_SINGLE = { "‚": "「", "‘": "」" };
const ADDED = { "»": "„", "«": "“", "『": "‚", "』": "‘", "「": "‚", "」": "‘" };
const ENCODED = /[»«『』「」]/g;
/**
 * Private-use stand-ins for the marks of a block whose quotations are not tracked (printUnits' `untracked`), clear of
 * the one long-sentences.mjs uses (U+E001).
 */
const SHIELD = { "„": "\uE0F0", "“": "\uE0F1", "‚": "\uE0F2", "‘": "\uE0F3" };
const SHIELD_BACK = Object.fromEntries(Object.entries(SHIELD).map(([mark, code]) => [code, mark]));

/**
 * Sections (readPrint's) as units { section, text, joinBefore?, opens?, closes?, breakBefore? }: each scene grouped
 * with groupBlocks (scripts/lib/sources/prose-verse.mjs), which cuts a sentence longer than a card at its clauses
 * (after a comma where no ; or : will do), joins a fragment too short for a passage to a neighbour, closes and reopens
 * a quotation a passage cuts and reads every passage back against the text; the first unit of each scene after the
 * first opens after a hard break (`breakBefore`), which no merge crosses. While a scene is grouped, a quotation inside
 * another and the single marks of a quotation in ‚…‘ are set in INNER's marks (a paragraph opens outside any
 * quotation; a closing “ with none open closes one the paragraph carries on, and stays), and after grouping each is
 * set back: the print's in their places, the ones a cut added as „ “ ‚ ‘. The marks of a block holding one of
 * `untracked` (snippets, each found once) are not tracked and stay as printed: a song the print quotes line by line
 * and never closes. Every other passage keeps its „ and “ paired (curlyUnpaired) and its ‚ and ‘.
 */
export function printUnits(sections, helpers, what, { untracked = [] } = {}) {
  const found = untracked.map(() => 0);
  const units = sections.flatMap(({ label, scenes }) =>
    scenes.flatMap((scene, k) => {
      const where = `${what}: ${label}`;
      const marks = [];
      const blocks = scene.map((block) => {
        if (/[»«『』「」\uE000-\uF8FF]/.test(block.text)) throw new Error(`${where}: a text with » « 『 』 「 」 or a private-use mark: "${block.text.slice(0, 60)}"`);
        const shielded = untracked.findIndex((snippet) => block.text.includes(snippet));
        if (shielded >= 0) {
          found[shielded] += 1;
          return { ...block, text: block.text.replace(/[„“‚‘]/g, (mark) => SHIELD[mark]) };
        }
        let depth = 0;
        let singleDepth = 0;
        const inner = (mark, encoded = INNER[mark]) => (marks.push([mark, encoded]), encoded);
        const text = block.text.replace(/[„“‚‘]/g, (mark) => {
          if (mark === "‚") return inner(mark, ++singleDepth >= 2 ? INNER_SINGLE[mark] : INNER[mark]);
          if (mark === "‘") return inner(mark, singleDepth-- >= 2 ? INNER_SINGLE[mark] : INNER[mark]);
          if (mark === "„") return ++depth >= 2 ? inner(mark) : mark;
          if (depth === 0) return mark;
          return depth-- >= 2 ? inner(mark) : mark;
        });
        return { ...block, text };
      });
      const grouped = groupBlocks(blocks, helpers, { what: where, quoteStyle: "low", inner: ["reversed", "whiteCorner", "corner"], commas: true, fragments: "before" });
      let n = 0;
      const out = grouped.map((unit, i) => {
        const [opens, closes] = [unit.opens ?? "", unit.closes ?? ""];
        const body = unit.text.slice(opens.length, unit.text.length - closes.length).replace(ENCODED, (mark) => {
          if (marks[n]?.[1] !== mark) throw new Error(`${where}: an inner quotation mark out of place: "${unit.text.slice(0, 60)}"`);
          return marks[n++][0];
        });
        const [opened, closed] = [opens.replace(ENCODED, (mark) => ADDED[mark]), closes.replace(ENCODED, (mark) => ADDED[mark])];
        const shielded = /[\uE0F0-\uE0F3]/.test(body);
        const text = opened + body.replace(/[\uE0F0-\uE0F3]/g, (code) => SHIELD_BACK[code]) + closed;
        if (!shielded && (curlyUnpaired(text, "de") || (text.match(/‚/g) ?? []).length !== (text.match(/‘/g) ?? []).length)) {
          throw new Error(`${where}: a passage with its quotation marks unpaired: "${text.slice(0, 80)}"`);
        }
        return { section: label, ...unit, text, ...(opens ? { opens: opened } : {}), ...(closes ? { closes: closed } : {}), ...(k > 0 && i === 0 ? { breakBefore: true } : {}) };
      });
      if (n !== marks.length) throw new Error(`${where}: ${marks.length - n} inner quotation marks not set back`);
      return out;
    }),
  );
  found.forEach((count, i) => {
    if (count !== 1) throw new Error(`${what}: the untracked block "${untracked[i]}" found ${count} times, not once`);
  });
  return units;
}

// ── Der Golem ─────────────────────────────────────────────────────────────────────────────────────────────────────

const ID = "der-golem";
const TITLE = "Der Golem";
export const GUTENBERG = 51476;
export const SHA256 = "65a4d46263110f4646a4c20ae81d86fcac24dfc0da58688d7bb32b5b22514fdc";

/** The chapters, as the print heads them. */
export const LABELS = ["Schlaf", "Tag", "I", "Prag", "Punsch", "Nacht", "Wach", "Schnee", "Spuk", "Licht", "Not", "Angst", "Trieb", "Weib", "List", "Qual", "Mai", "Mond", "Frei", "Schluß"];

/** The print's row of dashes across the page, which parts two scenes. */
const SCENE_BREAK = /^(?:-- ){13}--$/;

/** The blocks read otherwise than by their setting (readPrint's `kinds`). */
const KINDS = new Map([
  // The paragraphs of the letter in "Schnee" and of the servant's message in "Schluß", set in small type.
  ["Ich schreibe Ihnen diesen Brief in fliegender Eile und höchster", "prose"],
  ["Sagen Sie keiner Menschenseele, daß ich Ihnen geschrieben habe.", "prose"],
  ["Ihr ehrliches gutes Gesicht hat mir -- »neulich« -- (Sie werden", "prose"],
  ["Ich flehe Sie an, kommen Sie heute, abends um 5 Uhr, in die", "prose"],
  ["»Herr Athanasius Pernath läßt verbindlichst danken und bittet,", "prose"],
  ["Ihren Hut, soll ich ausrichten, habe er nicht aufgesetzt, da ihm", "prose"],
  ["Er wolle nur hoffen, daß der seinige Ihnen keine Kopfschmerzen", "prose"],
  // The dateline of the court's decree in "Mond", set on a line of its own.
  ["Prag im Juli", "lines"],
  // The printer's line at the end of the volume.
  ["Gedruckt in der Buchdruckerei", "drop"],
]);

/** The blocks whose quotation marks are not tracked while their scene is grouped (see the header). */
export const UNTRACKED = [
  "„An Bein-del von Ei-sen",
  "„Und stok-en sich Aufzug",
  "„Da sprach ich in mir selbst",
  "Eine Ihnen bekannte Dame.“",
  "Innocenz Charousek.“",
  "Dr. Freiherr von Leisetreter.“",
];

/** The novel as sections [{ label, scenes }] (readPrint). */
export const readGolem = (text) =>
  readPrint(text, {
    what: ID,
    start: "Schlaf",
    end: "Anmerkungen zur Transkription",
    headings: LABELS.map((label) => ({ lines: [label], label })),
    sceneBreak: SCENE_BREAK,
    marks: "_^",
    kinds: KINDS,
  });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Golem",
  language: "de",
  author: "Gustav Meyrink",
  category: "novels",
  yearLabel: "1915",
  description:
    "Unter dem vertauschten Hut eines Fremden träumt der Erzähler das Leben des Gemmenschneiders Athanasius Pernath im Prager Ghetto, dem der Golem begegnet, der Hillels Tochter Mirjam liebt, in die Rache des Studenten Charousek an dem Trödler Wassertrum gerät und unschuldig des Mordes angeklagt wird.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => printUnits(readGolem(text), helpers, ID, { untracked: UNTRACKED }),
    },
  ],
};
