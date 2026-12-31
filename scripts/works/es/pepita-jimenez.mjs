// Pepita Jiménez, Juan Valera (Madrid, J. Noguera a cargo de M. Martínez, 1874).
//
// Source: Project Gutenberg #17223 (https://www.gutenberg.org/ebooks/17223, released 4 December 2005, produced by
// Chuck Greif), the file fetchText caches as .cache/gutenberg/17223.txt, pinned by its SHA-256 (gutenbergText in
// _gutenberg.mjs). Its title page names the first edition: J. Noguera a cargo de M. Martínez, Madrid, 1874. The
// transcription modernised the accents (fue, a, sólo); the spelling is otherwise the printing's (Vd., yerbas).
//
// Cleaning: the title page goes (the title, "Por", the author, the printer, the place and the year), so the book opens
// on the novel's own preamble ("El señor deán de la catedral de..."), which is Valera's fiction of the editor who found
// the papers, and part of the novel. Typography only: the transcriber's _underscores_ for italics go, and his "--" is
// the dash the print set (—). The rows of asterisks that divide the letters and the pieces of the second and third
// parts go too, as the section boundaries they are. The two verses Luis quotes in his first letter ("Que le dejó a su
// muerte / Sólo su honrosa espada por herencia,") and Lucretius's verses on the pedestal of the Venus that close the
// novel keep their lines, and the prose after the first starts a line again ("según dice el poeta"), as on the page.
//
// Sections, as the novel divides itself: the preamble, cited by the title, as a story with no parts is; the three
// parts by their headings ("Cartas de mi sobrino", "Paralipómenos", "Epílogo. Cartas de mi hermano"); in the first,
// each letter by the date it is headed with, its month in lower case as Spanish writes one today and as the other
// Spanish works date their entries (the print's "22 de Marzo" is "Cartas de mi sobrino · 22 de marzo"), the date line
// being that heading and not repeated in the text; in the other two, which have no headings below the part, the
// pieces the rows of asterisks set apart are numbered 1 to N ("Paralipómenos · 3"), the part's opening lines before the
// first row being the first.
//
// Grouping: groupCut (_long-sentences.mjs) per section, which groups as groupProse does after cutting each sentence
// longer than a card at its clauses, after a comma where no ; or : will do (the sentence of Pepita's on the great
// ladies of the court runs 900 characters with one ; near its end); a fragment too short for a passage of its own joins
// a neighbour (groupProse's `fragments`). Nothing of the novel is left out: the module throws if anything would be.

import { keepMarks } from "../../lib/chunker.mjs";
import { gutenbergText } from "./_gutenberg.mjs";
import { groupCut } from "./_long-sentences.mjs";

const ID = "pepita-jimenez";
const GUTENBERG = 17223;
const SHA256 = "5ac6722b1de675f7e7f9d64ed03dc5ed34565f46c86c769d6062cddf3c0ecdd4";
const TITLE = "Pepita Jiménez";

/** The title page, line by line, before the preamble. */
const TITLE_PAGE = ["Pepita Jiménez", "Por", "Juan Valera", "J. Noguera a cargo de M. Martínez", "Madrid, España", "1874"];
/** The three parts, each headed by its numeral ("-II-") and its title two lines below. */
export const PARTS = ["Cartas de mi sobrino", "Paralipómenos", "Epílogo. Cartas de mi hermano"];
/** The dates the first part's letters are headed with, in order, as printed (the labels lower-case the month). */
export const LETTERS = ["22 de Marzo", "28 de Marzo", "4 de Abril", "8 de Abril", "14 de Abril", "20 de Abril", "4 de Mayo", "7 de Mayo", "12 de Mayo", "19 de Mayo", "23 de Mayo", "30 de Mayo", "6 de Junio", "11 de Junio", "18 de Junio"];

/**
 * U+2063 INVISIBLE SEPARATOR, before a line the print sets on a line of its own: grouping joins it to the text before
 * it with a space, and the two become a line break.
 */
const LINE = "\u2063";
/** A row of asterisks, the divider. */
const DIVIDER = /^\*(?:\s+\*)+$/;
/** An indented line at least this long is a line of prose the transcriber wrapped, not a verse. */
const WRAPPED = 60;

/** The transcriber's typography as the print's: no _underscores_ for italics, and the dash for his "--". */
const typography = (text) => text.replaceAll("_", "").replaceAll("--", "—");

/**
 * A run of the body's lines as paragraphs: the lines between two blank lines, joined with spaces. A run of indented
 * lines too short to be wrapped prose is verse: each of its lines starts a line (LINE), and so does the paragraph after
 * it.
 */
function paragraphsOf(lines) {
  const out = [];
  let block = [];
  let afterVerse = false;
  const flush = () => {
    if (!block.length) return;
    const trimmed = block.map((line) => line.trim());
    if (trimmed.some((line) => DIVIDER.test(line))) throw new Error(`${ID}: a row of asterisks inside a section`);
    if (block.every((line) => /^ {2,}\S/.test(line)) && !(block.length > 1 && trimmed.some((line) => line.length >= WRAPPED))) {
      out.push(trimmed.map((line) => `${LINE}${typography(line)}`).join(" "));
      afterVerse = true;
    } else {
      out.push(`${afterVerse ? LINE : ""}${typography(trimmed.join(" "))}`);
      afterVerse = false;
    }
    block = [];
  };
  for (const line of lines) {
    if (line.trim() === "") flush();
    else block.push(line);
  }
  flush();
  return out;
}

/**
 * A run of the body's lines cut at each row of asterisks: the runs between them, each of which must have text, but for
 * the first where the run opens with a row (`opensWithRow`), which must have none and is dropped.
 */
function piecesOf(lines, part, { opensWithRow = false } = {}) {
  const pieces = [[]];
  for (const line of lines) {
    if (DIVIDER.test(line.trim())) pieces.push([]);
    else pieces.at(-1).push(line);
  }
  const hasText = (piece) => piece.some((line) => line.trim());
  if (opensWithRow && hasText(pieces.shift())) throw new Error(`${ID}: text before the first row of asterisks in ${part}`);
  if (!pieces.every(hasText)) throw new Error(`${ID}: an empty piece in ${part}`);
  return pieces;
}

/** The novel as [section, paragraphs] in reading order. */
export function sectionsOf(body) {
  const lines = body.split("\n");
  // The title page: its lines, each followed by a blank line.
  const front = lines.slice(0, TITLE_PAGE.length * 2).filter((line) => line.trim());
  if (front.join("|") !== TITLE_PAGE.join("|")) throw new Error(`${ID}: unexpected title page ${front.join(" | ")}`);
  const heads = lines.flatMap((line, i) => (/^-[IV]+-$/.test(line) ? [i] : []));
  if (heads.length !== 3 || heads.some((at, i) => lines[at] !== `-${["I", "II", "III"][i]}-` || lines[at + 2] !== PARTS[i])) {
    throw new Error(`${ID}: unexpected parts at lines ${heads.join(", ")}`);
  }
  const part = (i) => lines.slice(heads[i] + 3, heads[i + 1] ?? lines.length);
  const sections = [[TITLE, paragraphsOf(lines.slice(TITLE_PAGE.length * 2, heads[0]))]];
  // The first part: a letter after each row of asterisks, headed by its date (in italics) on a line of its own.
  const letters = piecesOf(part(0), PARTS[0], { opensWithRow: true }).map((piece) => piece.slice(piece.findIndex((line) => line.trim())));
  if (letters.length !== LETTERS.length) throw new Error(`${ID}: ${letters.length} letters`);
  letters.forEach(([date, ...rest], i) => {
    if (date.trim() !== `_${LETTERS[i]}_.`) throw new Error(`${ID}: letter ${i + 1} is headed "${date.trim()}"`);
    sections.push([`${PARTS[0]} · ${LETTERS[i].toLowerCase()}`, paragraphsOf(rest)]);
  });
  // The other two: the pieces the rows of asterisks set apart, numbered 1 to N.
  for (const i of [1, 2]) piecesOf(part(i), PARTS[i]).forEach((piece, n) => sections.push([`${PARTS[i]} · ${n + 1}`, paragraphsOf(piece)]));
  return sections;
}

/**
 * One section's paragraphs as passages: each sentence longer than a card cut at its clauses and each fragment joined to
 * a neighbour; throws if groupProse would still leave anything out.
 */
function groupSection(paragraphs, helpers, section) {
  const onDrop = (text) => {
    throw new Error(`${ID}: "${text.slice(0, 80)}…" in ${section} would be left out`);
  };
  const units = groupCut(paragraphs, helpers, { quoteStyle: "angle", commas: true, fragments: "before", onDrop, marks: true }).map((passage) => {
    // A passage that opens on a line of its own starts it again where a merge joins it to the passage before.
    const opensLine = /^[«“]?\u2063/.test(passage.text);
    const text = passage.text.replace(/^([«“]?)\u2063/, "$1").replace(/ ?\u2063/g, "\n");
    return { section, text, ...(opensLine ? { joinBefore: "\n" } : {}), ...keepMarks(passage, text) };
  });
  // Every letter and figure of the section arrives, in order (the cuts add only quotation marks).
  if (wordsOf(units.map((unit) => unit.text).join(" ")) !== wordsOf(paragraphs.join(" "))) throw new Error(`${ID}: the passages of ${section} lose or change its text`);
  return units;
}

/** A text's letters and figures alone. */
const wordsOf = (text) => text.replace(/[^\p{L}\p{N}]/gu, "");

export default {
  id: ID,
  title: "Pepita Jiménez",
  englishTitle: "Pepita Jiménez",
  language: "es",
  author: "Juan Valera",
  category: "novels",
  yearLabel: "1874",
  description: "Desde las cartas del seminarista Luis de Vargas a su tío el deán hasta las de su padre en el epílogo, su amor por la joven viuda Pepita Jiménez.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (body, helpers) => {
        const units = sectionsOf(body).flatMap(([section, paragraphs]) => groupSection(paragraphs, helpers, section));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
