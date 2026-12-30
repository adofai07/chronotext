// Fables, Jean de La Fontaine: the twelve books of fables in verse, the first six published in 1668 (Fables choisies
// mises en vers), the next five in 1678–1679 and the twelfth in 1694.
//
// Source: Project Gutenberg #56327 (released 7 January 2018, updated 23 October 2024, produced by Claudine Corbasson
// and the Online Distributed Proofreading Team from page images of the Internet Archive's Canadian Libraries), the file
// fetchText caches as .cache/gutenberg/56327.txt, pinned by its SHA-256 (gutenbergText in
// scripts/lib/sources/gutenberg.mjs). Its title page reads "Fables de La Fontaine, illustrations par Grandville, Paris,
// Garnier frères, 1868". Edition: a complete printing of the final text in its seventeenth-century spelling (étoit,
// connoître, paîrai, sacrilége), proofread over several rounds; the transcribers mended a few misprints and list them
// at the end of the file. Marty-Laveaux's edition (1863) follows the first editions more closely, but its transcription
// on fr.wikisource is proofread once only.
//
// What is taken, all La Fontaine's own: the prose epistle to the Dauphin that opens the 1668 volume ("Monseigneur, S'il
// y a quelque chose d'ingénieux…", with its closing and signature), the Préface, La Vie d'Ésope le Phrygien, the verse
// dedication to the Dauphin, and the twelve books: each fable with the lines the print sets under its title (a
// dedication, "A M. D. M."; "Imitation de Théocrite"), the épilogues of books VI and XI, the Avertissement and the
// verses to Madame de Montespan that open book VII, the epistle to the Duke of Burgundy that opens book XII, and the
// verses to the Duke between its fourth and fifth fables, which the print does not number. The front matter of 1668
// opens the first book, as the Avertissement opens the seventh and the epistle the twelfth. Left out: the transcribers'
// note and their list of corrections, the title pages, Grandville's pictures and their captions ("[Illustration: …]"),
// the lines that close each book ("FIN DU LIVRE PREMIER."), the 83 footnotes, with their calls in the text ("poli[1]"),
// whether the 1868 editor's glosses ("Poli pour luisant…") or La Fontaine's own notes ("Note de La Fontaine"), as
// footnotes go in every work, the "Épitaphe de La Fontaine composée par lui-même" the volume adds after the twelfth
// book, which is not one of the Fables, and the "Table des fables".
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—), in the replies of a dialogue in verse ("Que faisiez-vous au temps chaud ? / Dit-elle à cette emprunteuse. —")
// and elsewhere; French spacing is set on every line and paragraph as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation). The print sets the first word of the epistle, the
// Préface, the Vie d'Ésope and the verses to the Duke of Burgundy in capitals ("S'IL y a", "PRINCE, l'unique objet"), a
// typographic opening, which is set as a word opening a sentence (OPENINGS). It quotes a speech of several lines of
// verse in the old way, reopening each line with « (the oracle's inscription in "Les deux Aventuriers et le Talisman",
// Alcimadure's epitaph): those marks become the » that carries a quotation on (the guillemet de suite), as French sets
// it now (REOPENED counts them). The indentation of the shorter lines of the vers libres goes: each line keeps a line
// of its own. One slip of the transcription's layout is put right (ERRATA): two blank lines inside a sentence of "La
// Tête et la Queue du Serpent" (VII, 17), where the lines run on.
//
// Books and sections: the twelve books as the print closes them ("Livre premier" … "Livre douzième"), and in each its
// pieces: a fable cited by its numeral and its title, which the print sets in capitals and its "Table des fables" in
// the case readers know ("I. La Cigale et la Fourmi", "XVIII. Le Renard et la Cigogne"); the other pieces by their
// headings ("Préface", "La Vie d'Ésope le Phrygien", "Épilogue", "Avertissement", "A Madame de Montespan"), the two
// prose epistles as "Épître à Monseigneur le Dauphin" and "Épître à Monseigneur le duc de Bourgogne", since a verse
// dedication to the Dauphin and a fable addressed to the Duke follow each.
//
// Grouping: groupBlocks (scripts/lib/sources/prose-verse.mjs) per piece, the verse as blocks of lines (a blank line in
// the print, between a fable and its moral or between two stanzas, parts two blocks, "\n\n"; the lines under a fable's
// title are a block of their own, "\n" before the verse), the prose as paragraphs (the epistles' salutation, closing
// and signature on lines of their own, and the half-line of Horace in the Préface set as verse). It groups with
// groupCut, as groupProse does, a sentence longer than a card cut at the end of a line of verse, or at its clauses in
// prose; no sentence ends inside a line of verse, so a passage ends only where a line does, and a short fable is one
// passage; where grouping leaves the lines under a fable's title a passage of their own ("Imitation de Théocrite / A
// MADAME DE LA MÉSANGÈRE."), they open the passage after them. Each passage is read back against the blocks, character
// by character, which proves that nothing is lost, repeated or changed, and gets the line breaks back; units carry
// `joinBefore` where a passage starts a line or a stanza. Nothing of the fables is left out: the module throws if
// anything would be.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { scaled } from "../../lib/languages.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { groupBlocks, proseBlock, verseBlock } from "../../lib/sources/prose-verse.mjs";

const ID = "fables-la-fontaine";
const GUTENBERG = 56327;
const SHA256 = "7b804017c17a3a7dd078a8c512e1862785f1cffcc49763565a01d0f65ce01ebd";

/** The twelve books, as the print's closing lines name them, and how many fables each has. */
export const BOOKS = [
  ["premier", 22],
  ["deuxième", 20],
  ["troisième", 18],
  ["quatrième", 22],
  ["cinquième", 21],
  ["sixième", 21],
  ["septième", 18],
  ["huitième", 27],
  ["neuvième", 19],
  ["dixième", 16],
  ["onzième", 9],
  ["douzième", 27],
];
export const bookTitle = (n) => `Livre ${BOOKS[n - 1][0]}`;

/**
 * The pieces that are not fables, in order: the heading lines that open each (over one or more blocks), its label, the
 * book it opens or closes (`at`: "front" before the book's first fable, "end" after its last), whether it is verse,
 * and how many heading lines are text (the salutation "MONSEIGNEUR," of an epistle).
 */
const PIECES = [
  { heading: ["MONSEIGNEUR,"], label: "Épître à Monseigneur le Dauphin", book: 1, keep: 1 },
  { heading: ["PRÉFACE"], label: "Préface", book: 1 },
  { heading: ["LA VIE D'ÉSOPE", "LE PHRYGIEN"], label: "La Vie d'Ésope le Phrygien", book: 1 },
  { heading: ["A MONSEIGNEUR LE DAUPHIN"], label: "A Monseigneur le Dauphin", book: 1, verse: true },
  { heading: ["ÉPILOGUE"], label: "Épilogue", book: 6, verse: true },
  { heading: ["AVERTISSEMENT"], label: "Avertissement", book: 7 },
  { heading: ["A", "MADAME DE MONTESPAN"], label: "A Madame de Montespan", book: 7, verse: true },
  { heading: ["ÉPILOGUE"], label: "Épilogue", book: 11, verse: true },
  { heading: ["A", "MONSEIGNEUR LE DUC DE BOURGOGNE", "MONSEIGNEUR,"], label: "Épître à Monseigneur le duc de Bourgogne", book: 12, keep: 1 },
  {
    heading: ["A", "MONSEIGNEUR LE DUC DE BOURGOGNE", "QUI AVOIT DEMANDÉ A M. DE LA FONTAINE UNE FABLE QUI FUT NOMMÉE", "LE CHAT ET LA SOURIS."],
    label: "A Monseigneur le duc de Bourgogne qui avoit demandé à M. de La Fontaine une fable qui fut nommée le Chat et la Souris",
    book: 12,
    verse: true,
  },
];
/**
 * The transcription's layout slips, [as transcribed, as read, times]: two blank lines inside a sentence of "La Tête et
 * la Queue du Serpent" (VII, 17), where the lines run on.
 */
const ERRATA = [["          Donnoit tantôt contre un marbre,\n\n\n          Contre un passant,", "          Donnoit tantôt contre un marbre,\n          Contre un passant,", 1]];
/** The lines under a fable's title that are not in capitals. */
const SUBTITLES = new Set(["Imitation de Théocrite"]);
/** The lines of the prose pieces set apart, each on a line of its own: the epistles' closings and signatures. */
const PROSE_LINES = new Set([
  "MONSEIGNEUR,",
  "Votre très-humble, très-obéissant et très-fidèle serviteur,",
  "Votre très-humble, très-obéissant et très fidèle serviteur,",
  "DE LA FONTAINE.",
]);
/** The words in capitals the print opens a piece with (see the header), each set as a word opening a sentence. */
const OPENINGS = ["S'IL", "L'INDULGENCE", "NOUS", "PRINCE"];
/** How many lines of verse reopen with « a quotation the line before leaves open (see the header). */
const REOPENED = 11;
/**
 * The fables' titles the "Table des fables" spells otherwise, by the title as printed over the fable: [printed, cited]
 * ("Le Charretier embourbé" in the table).
 */
const TITLES = new Map([["LE CHARTIER EMBOURBÉ.", "Le Chartier embourbé"]]);

/** A line or paragraph as the print sets it: no note call or italics, the dash for "--", French spacing. */
const clean = (text) => frenchSpacing(text.replace(/\[\d+\]/g, "").replaceAll("_", "").replaceAll("--", "—").replace(/\s+/g, " ").trim());

/** A title folded for comparison: its letters alone, without accents, in capitals. */
const fold = (text) => text.normalize("NFD").replace(/[^\p{L}]/gu, "").toUpperCase();

/** The text's blocks: runs of lines between blank lines, each with the blank lines before it and its lines as printed. */
function blocksOf(text) {
  const blocks = [];
  let gap = 0;
  let block = null;
  for (const line of text.split("\n")) {
    if (line.trim() === "") {
      gap++;
      block = null;
    } else if (block) block.lines.push(line);
    else {
      blocks.push((block = { gap, lines: [line] }));
      gap = 0;
    }
  }
  return blocks;
}

/** The titles of the "Table des fables", by their folded letters. */
function tableTitles(text) {
  const at = text.indexOf("TABLE DES FABLES");
  const table = text.slice(at, text.indexOf("Liste des modifications", at));
  const titles = new Map();
  // An entry may run over two lines, its page number after the last. Two titles name two fables each ("Le Loup et le
  // Renard", "Le Soleil et les Grenouilles"); the last entry is the epitaph.
  let entries = 0;
  for (const entry of table.split(/\n\s*\n/)) {
    const found = /^ {2}(\S[^]*?\.)\s+\d+$/.exec(entry.trimEnd());
    if (!found) continue;
    entries++;
    titles.set(fold(found[1]), found[1].replace(/\s+/g, " ").replace(/\.$/, ""));
  }
  if (entries !== 241 || titles.size !== 239) throw new Error(`${ID}: the table of fables lists ${entries} entries, ${titles.size} titles`);
  return titles;
}

/**
 * The work as sections [{ book, label, blocks }] in reading order, each block { text, verse, before } (groupBlocks'),
 * from the Gutenberg text without its boilerplate.
 */
export function sectionsOf(raw) {
  const text = raw.replace(/\r\n?/g, "\n");
  const titles = tableTitles(text);
  const start = text.indexOf("[Illustration: A Monseigneur Le Dauphin]");
  const end = text.indexOf("ÉPITAPHE DE LA FONTAINE");
  if (start < 0 || end < start) throw new Error(`${ID}: the epistle to the Dauphin or the epitaph is not found`);
  let body = text.slice(start, end);
  for (const [printed, read, times] of ERRATA) {
    const found = body.split(printed).length - 1;
    if (found !== times) throw new Error(`${ID}: the erratum "${printed.trim()}" is found ${found} times, not ${times}`);
    body = body.replaceAll(printed, read);
  }
  // The footnotes: each a block opening with its number, and La Fontaine's own marked "(Note de La Fontaine.)".
  const calls = [...body.matchAll(/(?<=\S)\[(\d+)\]/g)].map((m) => m[1]);
  const notes = [];
  const blocks = [];
  for (const block of blocksOf(body)) {
    const first = block.lines[0].trim();
    const note = /^\[(\d+)\] /.exec(first);
    if (note) notes.push(note[1]);
    else if (/^\(_Note (?:de La Fontaine|des Éditeurs)\._\)$/.test(first)) continue;
    else {
      // Grandville's pictures go; "[Illustration: LIVRE n.]" opens a book.
      const lines = block.lines.filter((line) => !/^\s*\[Illustration(?:: (?!LIVRE)[^\]]*)?\]\s*$/.test(line));
      if (lines.some((line) => /\[Illustration(?!: LIVRE \d+\.\])/.test(line))) throw new Error(`${ID}: a picture inside a block: "${lines[0]}"`);
      if (lines.length) blocks.push({ ...block, lines });
    }
  }
  if (notes.join() !== calls.join() || notes.length !== 83) throw new Error(`${ID}: ${notes.length} notes for ${calls.length} calls`);

  const sections = [];
  let book = 0;
  let piece = 0;
  let fables = 0;
  let current = null;
  const trimmed = (b) => blocks[b].lines.map((line) => line.trim());
  /** How many blocks from `b` hold exactly the lines `heading` (0 when they do not). */
  const headingAt = (b, heading) => {
    let n = 0;
    let k = 0;
    while (n < heading.length && blocks[b + k]) {
      const lines = trimmed(b + k);
      if (lines.some((line, i) => line !== heading[n + i])) return 0;
      n += lines.length;
      k++;
    }
    return n === heading.length ? k : 0;
  };
  for (let b = 0; b < blocks.length; ) {
    const lines = trimmed(b);
    const bookHeading = /^\[Illustration: LIVRE (\d+)\.\]$/.exec(lines[0]);
    const closing = /^FIN DU LIVRE ([A-ZÈÉ]+)\.$/.exec(lines[0]);
    const next = PIECES[piece];
    const pieceAt = next && (next.book === book || (next.book === 1 && book === 0)) ? headingAt(b, next.heading) : 0;
    if (bookHeading) {
      if (lines.length !== 1 || Number(bookHeading[1]) !== book + 1) throw new Error(`${ID}: "${lines[0]}" after book ${book}`);
      if (book && fables !== BOOKS[book - 1][1]) throw new Error(`${ID}: ${bookTitle(book)} has ${fables} fables`);
      book++;
      fables = 0;
      current = null;
      b++;
    } else if (closing) {
      if (closing[1] !== BOOKS[book - 1][0].toUpperCase()) throw new Error(`${ID}: "${lines[0]}" closes ${bookTitle(book)}`);
      current = null;
      b++;
    } else if (pieceAt) {
      current = { book: bookTitle(next.book), label: next.label, verse: Boolean(next.verse), blocks: [] };
      sections.push(current);
      piece++;
      // An epistle's salutation is its first line of text: the block that holds it is read again as text.
      b += next.keep ? pieceAt - 1 : pieceAt;
      if (next.keep) blocks[b] = { ...blocks[b], lines: blocks[b].lines.slice(-next.keep) };
    } else if (lines.length === 1 && /^[IVXL]+$/.test(lines[0]) && book > 0) {
      // A fable: its numeral, its title in capitals over one or two lines, then the lines set under the title, in
      // capitals (a dedication) or named in SUBTITLES, before the verse.
      fables++;
      if (romanToInt(lines[0]) !== fables) throw new Error(`${ID}: fable ${lines[0]} of ${bookTitle(book)} where ${fables} was expected`);
      const title = trimmed(b + 1).join(" ").replace(/\[\d+\]/g, "");
      const cited = TITLES.get(title) ?? titles.get(fold(title));
      if (!cited) throw new Error(`${ID}: "${title}" is not in the table of fables`);
      current = { book: bookTitle(book), label: `${lines[0]}. ${cited}`, verse: true, blocks: [] };
      sections.push(current);
      b += 2;
      const under = [];
      while (blocks[b] && trimmed(b).every((line) => SUBTITLES.has(line) || !/\p{Ll}/u.test(line))) under.push(...trimmed(b++));
      if (under.length) current.blocks.push(verseBlock(under.map(clean), "\n"));
      current.under = under.length > 0;
    } else if (!current) {
      throw new Error(`${ID}: text outside a piece in ${bookTitle(book || 1)}: "${lines[0]}"`);
    } else {
      // A block of the piece: verse lines (a stanza after another, "\n\n"), or a paragraph of prose (flush left), a
      // line set apart (an epistle's salutation, closing and signature) or Horace's lines in the Préface.
      if (current.verse) {
        if (blocks[b].lines.some((line) => !/^\s/.test(line))) throw new Error(`${ID}: a line of ${current.label} set flush left: "${lines[0]}"`);
        // The first stanza starts a line under the lines set under the title; a stanza after another is set apart.
        const first = current.blocks.length === (current.under ? 1 : 0);
        current.blocks.push(verseBlock(lines.map(clean), first ? "\n" : "\n\n"));
      } else if (lines.every((line) => PROSE_LINES.has(line)) || blocks[b].lines.every((line) => /^\s/.test(line))) {
        current.blocks.push(verseBlock(lines.map(clean), "\n"));
      } else {
        if (blocks[b].lines.some((line) => /^\s/.test(line))) throw new Error(`${ID}: a block partly indented in ${current.label}: "${lines[0]}"`);
        const previous = current.blocks.at(-1);
        current.blocks.push(proseBlock(clean(lines.join(" ")), previous && previous.verse ? "\n" : " "));
      }
      b++;
    }
  }
  if (piece !== PIECES.length) throw new Error(`${ID}: ${piece} of the ${PIECES.length} pieces besides the fables found`);
  if (book !== 12 || fables !== BOOKS[11][1]) throw new Error(`${ID}: ${book} books, the last with ${fables} fables`);
  // The first block of a section opens no line.
  for (const section of sections) {
    if (!section.blocks.length) throw new Error(`${ID}: ${section.book}, ${section.label} is empty`);
    section.blocks[0] = { ...section.blocks[0], before: " " };
  }
  return openings(carryQuotations(sections));
}

/** The words in capitals the print opens a piece with, set as words that open a sentence (see OPENINGS). */
function openings(sections) {
  const found = [];
  for (const section of sections) {
    for (const [i, block] of section.blocks.entries()) {
      const word = /^([A-ZÀ-ÖØ-Þ][A-ZÀ-ÖØ-Þ']+)(?=[ ,])/.exec(block.text);
      // Not a line all in capitals (a fable's dedication, "POUR M. LE DUC DE LA ROCHEFOUCAULD."), nor one set apart.
      if (!word || i > 1 || !/\p{Ll}/u.test(block.text) || PROSE_LINES.has(block.text.split("\n")[0])) continue;
      found.push(word[1]);
      section.blocks[i] = { ...block, text: word[1][0] + word[1].slice(1).toLowerCase() + block.text.slice(word[1].length) };
    }
  }
  if (found.join("|") !== OPENINGS.join("|")) throw new Error(`${ID}: the pieces open with the capitals ${found.join(", ")}`);
  return sections;
}

/**
 * The sections with a line of verse that reopens with « a quotation the line before leaves open carried on with the
 * guillemet de suite instead; throws unless REOPENED lines do, and unless every quotation closes within its section.
 */
function carryQuotations(sections) {
  let reopened = 0;
  for (const section of sections) {
    let depth = 0;
    section.blocks = section.blocks.map((block) => {
      const lines = block.text.split("\n").map((line) => {
        let out = line;
        if (depth > 0 && line.startsWith("«\u202F")) {
          reopened++;
          out = `»${line.slice(1)}`;
        }
        for (const [k, ch] of [...out].entries()) {
          if (ch === "«") depth++;
          else if (ch === "»" && !(k === 0 && depth > 0)) depth--;
          if (depth < 0) throw new Error(`${ID}: ${section.label}: a closing mark with none open: "${line}"`);
        }
        return out;
      });
      return { ...block, text: lines.join("\n") };
    });
    if (depth !== 0) throw new Error(`${ID}: ${section.book}, ${section.label} ends inside a quotation`);
  }
  if (reopened !== REOPENED) throw new Error(`${ID}: ${reopened} lines reopen a quotation, not ${REOPENED}`);
  return sections;
}

const romanToInt = (roman) =>
  [...roman].reduceRight((sum, ch, i, all) => {
    const value = { I: 1, V: 5, X: 10, L: 50 }[ch];
    return value < ({ I: 1, V: 5, X: 10, L: 50 }[all[i + 1]] ?? 0) ? sum - value : sum + value;
  }, 0);

/** One section's units: groupBlocks', with the book and section. */
function groupPiece({ book, label, blocks, under }, helpers) {
  const units = groupBlocks(blocks, helpers, { what: `${ID}: ${book}, ${label}`, quoteStyle: "frenchAngle", commas: true, fragments: "before" });
  for (const unit of units) if (unit.opens || unit.closes) throw new Error(`${ID}: a passage of ${book}, ${label} cuts a quotation: "${unit.text.slice(0, 60)}…"`);
  // The lines under a fable's title, where grouping leaves them a passage of their own, open the passage after them.
  if (under && units[0].text === blocks[0].text && units.length > 1) {
    const [first, second] = units;
    const { joinBefore = " ", ...rest } = second;
    if (first.text.length + joinBefore.length + second.text.length > scaled(650, "fr")) throw new Error(`${ID}: the lines under the title of ${book}, ${label} fit no passage`);
    units.splice(0, 2, { ...rest, text: `${first.text}${joinBefore}${second.text}` });
  }
  return units.map((unit) => ({ book, section: label, ...unit }));
}

export default {
  id: ID,
  title: "Fables",
  englishTitle: "Fables",
  language: "fr",
  author: "Jean de La Fontaine",
  category: "fairy-tales-kids",
  yearLabel: "1668–1694",
  description: "De La Cigale et la Fourmi au Juge arbitre, l'Hospitalier et le Solitaire, les douze livres de fables en vers où La Fontaine fait parler les bêtes, après Ésope et Pilpay, pour instruire les hommes.",
  books: [
    {
      title: bookTitle(1),
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = sectionsOf(text).flatMap((section) => groupPiece(section, helpers));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
