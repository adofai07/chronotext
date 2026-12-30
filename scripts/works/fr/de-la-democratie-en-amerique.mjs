// De la démocratie en Amérique, Alexis de Tocqueville (Paris, Charles Gosselin: the first part in two volumes, 1835;
// the second in two more, 1840), in the twelfth edition of 1848, "revue, corrigée et augmentée d'un Avertissement et
// d'un Examen comparatif de la Démocratie aux États-Unis et en Suisse".
//
// Source: Project Gutenberg #30513, #30514, #30515 and #30516, "De la Démocratie en Amérique, tome premier … quatrième"
// (released 21 November 2009, updated 24 October 2024, tome IV 23 January 2014, produced by Mireille Harmelin,
// Christine P. Travers and the Online Distributed Proofreading Team from the Bibliothèque nationale de France's images), the files fetchText
// caches as .cache/gutenberg/<id>.txt, each pinned by its SHA-256 (TOMES; gutenbergText in
// scripts/lib/sources/gutenberg.mjs), with each ebook's HTML, pinned too, for the œ the .txt writes as "oe". The title
// pages read "Douzième édition, revue, corrigée … Paris, Pagnerre, éditeur … 1848" (tomes I and II, the first part)
// and "Cinquième édition" (tomes III and IV, the second part, whose fifth edition belongs to the same set of 1848).
// Edition: the last Tocqueville revised that is available proofread; it adds his Avertissement of 1848 and his report
// to the Académie des sciences morales et politiques on Cherbuliez's De la démocratie en Suisse (the "Examen
// comparatif", printed as the appendix of tome IV). The thirteenth edition (1850) is said to be his last revision, but
// what it changes is not known and no proofread text of it was found.
//
// What is taken: the Avertissement of the tenth edition (1848), the Introduction, the eight chapters of tome I, the
// pages that open tome II and its ten chapters with the Conclusion, the Avertissement of the second part (1840), its
// four parts (21, 20, 26 and 8 chapters) and the appendix, all Tocqueville's. Left out: the title pages and
// half-titles; each chapter's and each section's heading (the chapter's becomes its section; a section's heading
// marks a hard break) and the summary Tocqueville sets under it ("Utilité de connaître le point de départ des peuples
// … -- …", a list of the topics in the manner of a contents page); his footnotes, with their calls, and his notes at
// the end of each tome, with their calls ("(A)"), as the catalog leaves out notes, the author's own among them; the
// appendix of tome I that reprints the Constitution of the United States and that of the State of New York in French
// (documents, not his text); the tables of contents; and the transcribers' notes and the marks they add to navigate
// the notes ("[TN-A]").
//
// Cleaning, typography only: the transcription's _underscores_ for italics go, and its "--" is the dash the print sets
// (—); œ is restored from the ebooks' HTML, word by word, where the .txt spells a word with "oe" that the HTML spells
// with œ (restoreLigatures: "mœurs", "cœur", "œuvre"); French spacing is set on every paragraph and line as it is read
// (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on
// each side of a dash). The passages the print sets in small type (a newspaper's article, Madame de Sévigné's letter,
// the decrees and speeches Tocqueville quotes) are prose, each paragraph a paragraph; their dates and attributions are
// lines of their own (each tome's `quoted`). A paragraph that reopens with « a quotation the one before leaves open carries it on
// with the guillemet de suite instead (REOPENED).
//
// Sections: "Tome I, avertissement de la dixième édition", "Tome I, introduction", "Tome I, chapitre I" … "Tome II"
// (the pages before its first chapter, which the print sets under no heading of their own), "Tome II, chapitre I" …
// "Tome II, conclusion", "Tome III, avertissement", "Tome III, première partie, chapitre I" … "Tome IV, quatrième
// partie, chapitre VIII", "Tome IV, appendice": the print's tomes, parts and chapters, as French cites them. The print
// divides most chapters into sections under headings of their own (in tome I with a row of asterisks before them):
// no passage runs across one, and the passage after it opens after a hard break (`breakBefore`), which no merge
// crosses (reviewable in scripts/lib/review.mjs).
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per chapter and per section of it, which groups with
// groupCut (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card
// at its clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a
// neighbour. Nothing of the work is left out: the module throws if anything would be, and each passage is read back
// against the text, character by character, which proves that nothing is lost, repeated or changed. The only
// characters a passage may add are the guillemets grouping sets where it cuts a quotation, with their narrow no-break
// space, recorded as its `opens` and `closes`.
//
// The reader of these transcriptions (readTocqueville, restoreLigatures) is exported for l-ancien-regime-et-la-revolution,
// whose file is laid out alike.

import { decodeEntities } from "../../lib/html.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { BREAK, carriedSections, groupSection, typography } from "./madame-bovary.mjs";

const ID = "de-la-democratie-en-amerique";
const TITLE = "De la démocratie en Amérique";

// ── The reader ───────────────────────────────────────────────────────────────────────────────────────────────────

/** A chapter's or a book's number as the print gives it: "premier", or its Roman numeral. */
const chapterNumber = (word) => (/^premier$/i.test(word) ? "premier" : word.toUpperCase());
/** The transcription's row of asterisks. */
const ORNAMENT = /^\*(?:\s+\*){4}$/;
/** A block with no lower-case letter: a heading (the calls of notes it may carry aside). */
const isCaps = (lines) => !/\p{Ll}/u.test(lines.join(" ").replace(/\[(?:\d+|TN-[A-Z0-9]+)\]/g, ""));
/** The ordinal words of the parts, as the print heads them. */
const PARTS = { PREMIÈRE: "première partie", DEUXIÈME: "deuxième partie", TROISIÈME: "troisième partie", QUATRIÈME: "quatrième partie" };
/** The headings of the divisions above the chapters: a part ("PREMIÈRE PARTIE.") or a book ("LIVRE PREMIER", "LIVRE II"). */
const PART_HEADINGS = [
  [/^(PREMIÈRE|DEUXIÈME|TROISIÈME|QUATRIÈME) PARTIE\.?$/, (m) => PARTS[m[1]]],
  [/^LIVRE (PREMIER|[IVX]+)\.?$/, (m) => `livre ${chapterNumber(m[1])}`],
];

/**
 * `text` with each word the .txt spells with "oe" spelled as the ebook's HTML spells it, where the HTML has it with œ
 * and not with "oe"; throws unless `expected` words change, or where the HTML spells one word both ways, unless `both`
 * names it (a word in capitals in a heading, which the HTML sets both ways and the work leaves out): it stays as it is.
 */
export function restoreLigatures(text, html, { id, expected, what, both = [] }) {
  const words = new Set(decodeEntities(html.replace(/<[^>]+>/g, " ")).normalize("NFC").match(/\p{L}+/gu));
  let restored = 0;
  const out = text.replace(/\p{L}*[Oo][Ee]\p{L}*/gu, (word) => {
    const ligature = word.replace(/oe/g, "œ").replace(/Oe/g, "Œ").replace(/OE/g, "Œ");
    if (!words.has(ligature) || both.includes(word)) return word;
    if (words.has(word)) throw new Error(`${id}: the HTML of ${what} spells "${word}" both ways`);
    restored++;
    return ligature;
  });
  if (restored !== expected) throw new Error(`${id}: ${restored} words of ${what} take œ from the HTML, not ${expected}`);
  return out;
}

/** Applies [text, read, times] entries to `text`, each found exactly `times` times, or throws. */
export function applyEntries(text, entries, { id, what }) {
  let out = text;
  for (const [printed, read, times] of entries) {
    const found = out.split(printed).length - 1;
    if (found !== times) throw new Error(`${id}: "${printed.slice(0, 50)}" is in ${what} ${found} times, not ${times}`);
    out = out.replaceAll(printed, read);
  }
  return out;
}

/** The text as blocks of lines between blank lines: [{ at (1-based line), gap (blank lines before it), lines }]. */
function blocksOf(text) {
  const blocks = [];
  let block = null;
  let gap = 0;
  for (const [i, line] of text.split("\n").entries()) {
    if (line.trim() === "") {
      block = null;
      gap++;
    } else if (block) block.lines.push(line);
    else {
      blocks.push((block = { at: i + 1, gap, lines: [line] }));
      gap = 0;
    }
  }
  return blocks;
}
const trimmed = (block) => block.lines.map((line) => line.trim());
const indented = (block) => block.lines.every((line) => /^\s/.test(line));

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

/** The calls of notes a paragraph keeps: "[12]", "[A]", the transcribers' "[TN-A]", and the end notes' " (_A_)". */
const CALLS = /\[(?:\d+|[A-Z]|TN-[A-Z0-9]+)\]| ?\(_[A-Z]_\)/g;

/**
 * One tome of a Tocqueville transcription as sections [{ label, paragraphs }] in reading order, each paragraph
 * { text, kind, before } ("prose", or "lines" for a block whose lines stay lines) or BREAK. `spec`:
 *   - `volume`, the file's name for errors, and `prefix`, the tome's label ("Tome I") or "" for a work in one tome;
 *   - `ranges`: [[the heading lines a run of the text opens with, the heading lines it ends before]], in order;
 *   - `named`: Map(a heading's first line → the label of the section it opens: "introduction", or "" for the tome's own
 *     label), for the headings that are not chapters or parts;
 *   - `quoted`: Map(the first line of a block set in from the margin that is text → "prose" or "lines");
 *   - `untitled`: the label of a run that opens under no heading of its own (the pages before tome II's first chapter);
 *     the pages that open a part before its first chapter are cited by the part ("Tome IV, quatrième partie");
 *   - `notes`: how the footnotes are set: "bracketed" ("[Note 3: …]", over one block or more) or "numbered" ("[1] …",
 *     a paragraph of its own after the one with the call).
 * Headings: a run of blocks with no lower-case letter. "CHAPITRE PREMIER." or "CHAPITRE II." opens a chapter, cited
 * as "chapitre premier" or "chapitre II" under the part ("PREMIÈRE PARTIE." … whose title follows it) or the book
 * ("LIVRE PREMIER", "LIVRE II") and the tome; a heading `named` names
 * opens a section; any other heading inside a chapter heads a section of it, which opens after a hard break (BREAK),
 * as does the transcription's row of asterisks. The blocks set in from the margin right after a heading (a chapter's
 * title, the summary under a heading) go with it, and so does one after a row of asterisks. Footnotes go, and so do
 * the calls of notes. Every other block set in from the margin must be one `quoted` names, or the reader throws.
 */
export function readTocqueville(text, { id, volume, prefix, ranges, named, quoted = new Map(), untitled = null, notes = "bracketed", spacing = frenchSpacing }) {
  const blocks = blocksOf(text);
  const sections = [];
  const seen = new Set();
  let b = 0;
  const label = (rest) => {
    const text = [prefix, rest].filter(Boolean).join(", ");
    return text.charAt(0).toUpperCase() + text.slice(1);
  };
  for (const [open, close] of ranges) {
    let start = -1;
    for (let at = b; at < blocks.length && start < 0; at++) if (headingAt(blocks, at, open)) start = at;
    if (start < 0) throw new Error(`${id}: "${open.join(" | ")}" is not found in ${volume}`);
    let part = null;
    let current = null;
    let skipIndented = false;
    let inNote = false;
    let pendingBreak = false;
    const newSection = (name) => {
      current = { label: name, paragraphs: [] };
      sections.push(current);
      pendingBreak = false;
    };
    for (b = start; b < blocks.length; b++) {
      if (headingAt(blocks, b, close)) break;
      const block = blocks[b];
      const lines = trimmed(block);
      const where = `line ${block.at} of ${volume}`;
      // Footnotes.
      if (inNote || (notes === "bracketed" && /^\[Note [\dA-Z]+:/.test(lines[0])) || (notes === "numbered" && /^\[\d+\] /.test(lines[0]))) {
        if (notes === "bracketed") {
          const joined = lines.join(" ");
          const depth = (joined.match(/\[/g) ?? []).length - (joined.match(/\]/g) ?? []).length;
          inNote = inNote ? depth >= 0 && !/\]$/.test(joined) : depth > 0;
        }
        continue;
      }
      if (lines.length === 1 && ORNAMENT.test(lines[0])) {
        if (current?.paragraphs.length) pendingBreak = true;
        skipIndented = true;
        continue;
      }
      if (isCaps(lines)) {
        // A run of heading blocks.
        const first = lines[0].replace(CALLS, "");
        const chapter = /^CHAPITRE (PREMIER|[IVXL]+)\.?$/i.exec(first);
        const partHead = PART_HEADINGS.map(([re, name]) => re.exec(first) && name(re.exec(first))).find(Boolean);
        if (chapter) newSection(label([part, `chapitre ${chapterNumber(chapter[1])}`].filter(Boolean).join(", ")));
        else if (partHead) {
          part = partHead;
          current = null;
        } else if (named.has(first)) {
          newSection(label(named.get(first)));
          seen.add(first);
        } else if (/^(?:DE|DE LA|LA DÉMOCRATIE|DÉMOCRATIE|EN AMÉRIQUE\.?|DE LA DÉMOCRATIE EN AMÉRIQUE\.?|L'ANCIEN RÉGIME|ET|LA RÉVOLUTION)$/.test(first)) {
          // A half-title.
        } else if (current?.paragraphs.length) pendingBreak = true;
        else if (!current) {
          // A part's title, after its heading; or the title of a chapter, after its number.
        }
        skipIndented = true;
        continue;
      }
      if (skipIndented && indented(block) && !quoted.has(lines[0])) continue;
      skipIndented = false;
      if (!current) {
        // The pages that open a part before its first chapter (tome IV's fourth part), or a tome under no heading.
        if (part) newSection(label(part));
        else if (untitled === null) throw new Error(`${id}: text outside a section at ${where}: "${lines[0]}"`);
        else newSection(label(untitled));
      }
      let kind = "prose";
      if (indented(block)) {
        kind = quoted.get(lines[0]);
        if (!kind) throw new Error(`${id}: a block set in from the margin at ${where}: "${lines.join(" | ").slice(0, 100)}"`);
        seen.add(lines[0]);
      } else if (block.lines.some((line) => /^\s/.test(line))) throw new Error(`${id}: a block partly set in at ${where}: "${lines[0]}"`);
      const clean = (line) => spacing(typography(line.replace(CALLS, "")).replace(/\s+/g, " ").trim());
      const paragraph = kind === "lines" ? { text: lines.map(clean).join("\n"), kind } : { text: clean(lines.join(" ")), kind };
      if (!paragraph.text) throw new Error(`${id}: an empty paragraph at ${where}`);
      if (/\[|\]/.test(paragraph.text)) throw new Error(`${id}: a bracket left at ${where}: "${paragraph.text.slice(0, 80)}"`);
      if (pendingBreak) {
        current.paragraphs.push(BREAK);
        pendingBreak = false;
      }
      const previous = current.paragraphs.findLast((p) => p !== BREAK);
      paragraph.before = kind === "prose" ? (previous && previous.kind !== "prose" ? "\n" : " ") : "\n";
      current.paragraphs.push(paragraph);
    }
    if (b >= blocks.length) throw new Error(`${id}: "${close.join(" | ")}" is not found in ${volume}`);
  }
  for (const key of quoted.keys()) if (!seen.has(key) && !named.has(key)) throw new Error(`${id}: the block "${key}" is not found in ${volume}`);
  for (const section of sections) {
    if (!section.paragraphs.length) throw new Error(`${id}: the section "${section.label}" of ${volume} is empty`);
    if (section.paragraphs.at(-1) === BREAK) section.paragraphs.pop();
  }
  return sections;
}

// ── De la démocratie en Amérique ─────────────────────────────────────────────────────────────────────────────────

/** The four tomes: the Gutenberg file and its HTML, the runs of text taken, and what each sets apart. */
export const TOMES = [
  {
    gutenberg: 30513,
    sha256: "fafebe4f69bc8e7abc6ed95bd10c2257bd26a307b2c1071056187ef76154aeaa",
    html: "e18e2af2eb4475d3d88555971d38308568aaab0e2e26deadb9a704d1659f3ffc",
    ligatures: 98,
    prefix: "Tome I",
    ranges: [[["AVERTISSEMENT"], ["NOTES."]]],
    named: new Map([
      ["AVERTISSEMENT", "avertissement de la dixième édition"],
      ["INTRODUCTION.", "introduction"],
    ]),
  },
  {
    gutenberg: 30514,
    sha256: "20e46d72bc398f1c903449908a35a691e0d32763234bc75b2376cd21dbe33ee9",
    html: "54202d9af7752d5f9d8696f2c6006898d4f58acb2c246e15443aaff229ec9a89",
    ligatures: 167,
    both: ["MOEURS"],
    prefix: "Tome II",
    ranges: [[["DE LA", "DÉMOCRATIE", "EN AMÉRIQUE."], ["NOTES."]]],
    named: new Map([["CONCLUSION.", "conclusion"]]),
    untitled: "",
    // The article of the Vincennes Gazette Tocqueville translates, and its source.
    quoted: new Map([
      ["«Dans toute cette affaire, le langage tenu par Jackson (le", "prose"],
      ["(_Vincenne's Gazette._)", "lines"],
    ]),
  },
  {
    gutenberg: 30515,
    sha256: "907fae605306da87cbdc58c9699f718a92fa63b75512378443107cc3ed279c5f",
    html: "0fc87d12933f7cd07a9310ab855f739698ec80886cb7cfec5b92ad230f53e7cf",
    ligatures: 85,
    prefix: "Tome III",
    ranges: [[["AVERTISSEMENT."], ["FIN DU TOME TROISIÈME."]]],
    named: new Map([["AVERTISSEMENT.", "avertissement"]]),
  },
  {
    gutenberg: 30516,
    sha256: "824726eb1a6cc84b79cdfafb923dd4525ca385f77c7530ce78616825deb2daeb",
    html: "d647be17e935b97954180e7499c4ef14e2f52bb010e38cb78a3cfc8c90077929",
    ligatures: 160,
    both: ["MOEURS"],
    prefix: "Tome IV",
    ranges: [
      [["TROISIÈME PARTIE."], ["FIN DU TOME QUATRIÈME."]],
      [["APPENDICE"], ["TABLE"]],
    ],
    named: new Map([["APPENDICE", "appendice"]]),
    // The date of Madame de Sévigné's letter, and the signature under the appendix.
    quoted: new Map([
      ["Aux Rochers, 3 octobre 1675.", "lines"],
      ["A. DE TOCQUEVILLE,", "lines"],
    ]),
  },
];

/** Paragraphs that reopen with « a quotation the one before leaves open. */
const REOPENED = 4;

const htmlName = (tome) => `fr/gutenberg/pg${tome.gutenberg}-images.html`;
const htmlUrl = (tome) => `https://gutenberg.pglaf.org/cache/epub/${tome.gutenberg}/pg${tome.gutenberg}-images.html`;

/** The four tomes' texts and HTML, each checked against its pin. */
async function loadTomes(helpers) {
  return Promise.all(
    TOMES.map(async (tome) => ({
      text: await gutenbergText(helpers, tome.gutenberg, tome.sha256),
      html: pinned(await helpers.fetchWeb(htmlUrl(tome), htmlName(tome)), tome.html, `${ID}: the HTML of Gutenberg #${tome.gutenberg}`),
    })),
  );
}

/** The work as [label, paragraphs] in reading order, from the four tomes' texts and HTML. */
export function sectionsOf(files) {
  const sections = TOMES.flatMap((tome, t) => {
    const volume = `Gutenberg #${tome.gutenberg}`;
    const text = restoreLigatures(files[t].text.replace(/\r\n?/g, "\n"), files[t].html, { id: ID, expected: tome.ligatures, what: volume, both: tome.both });
    return readTocqueville(text, { id: ID, volume, ...tome });
  });
  return carriedSections(sections, { id: ID, reopened: REOPENED }).map(({ label, paragraphs }) => [label, paragraphs]);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Democracy in America",
  language: "fr",
  author: "Alexis de Tocqueville",
  category: "history-documents",
  yearLabel: "1835–1840",
  description:
    "De la commune de la Nouvelle-Angleterre à la constitution fédérale, de la tyrannie de la majorité au sort des Indiens et des Noirs, Tocqueville étudie la démocratie américaine et ce que l'égalité fait aux idées, aux mœurs et au pouvoir.",
  books: [
    {
      title: TITLE,
      load: loadTomes,
      units: (files, helpers) => {
        const units = sectionsOf(files).flatMap(([section, paragraphs]) => groupSection(paragraphs, helpers, { id: ID, section }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
