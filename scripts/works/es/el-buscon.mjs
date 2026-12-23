// Historia de la vida del Buscón, llamado don Pablos, ejemplo de vagamundos y espejo de tacaños, Francisco de
// Quevedo (Zaragoza, Pedro Vergés, 1626).
//
// Source: Project Gutenberg #32315 (https://www.gutenberg.org/ebooks/32315, released 10 May 2010), the file fetchText
// caches as .cache/gutenberg/32315.txt, pinned by its SHA-256 (gutenbergText in _gutenberg.mjs). The file names no
// printing; its text is the 1626 one, in three books (Libro Primero, chapters I–VII; Libro Segundo, I–VI; Libro
// Tercero, I–X), with modern spelling and accents ("fue", not "fué"; "vagamundos" kept in the title). It is the
// whole of what Quevedo printed: the novel ends promising a second part ("como V. Md. verá en la segunda parte") that
// never appeared.
//
// Cleaning: the title lines and the rows of asterisks before each chapter and at the end go; each chapter's heading
// ("Libro Primero: Capítulo I: En que cuenta quién es el Buscón.") becomes its section label. Typography only: the
// transcription's hyphen is the print's dash, of the lines of dialogue and their incises ("-¿Cómo a mí sustentado?
// -dijo ella con grande cólera."), set as —, except in "Ecce-Homo", the one word it joins; where it wraps an incise
// onto a new line ("…gran parte de este puerto / -decía-, y hiciera…"), the line is joined with a space as any other.
//
// Verse and lines set apart: the transcription indents them, the villancico of the poet sacristán ("Pastores, ¿no es
// lindo chiste, / que es hoy el señor san Corpus Criste?"), the coplas Pablos writes for the blind, the title of the
// Premática del desengaño, the headings of the nun's letter and its answer ("CARTA", "RESPUESTA") in Libro Tercero.
// Each indented line keeps a line of its own on a card, and the prose after them starts a line again, as on the page.
//
// Sections: the three books, as the headings name them, in Spanish's capitals (the transcription's "Libro Primero" is
// "Libro primero", as Spanish writes a title), and in each its chapters by their bare numbers in Arabic digits, as the
// other Spanish works cite a numbered chapter, the chapter titles left out ("Libro primero · 1" … "Libro tercero ·
// 10").
//
// Grouping: groupBlocks (_prose-verse.mjs), chapter by chapter, with groupCut (_long-sentences.mjs), which groups as
// groupProse does after cutting a sentence longer than a card at its clauses, after a comma where no ; or : will do; a
// fragment too short for a card of its own joins the passage before it (`fragments: "before"`), and the module throws
// if anything is left out.

import { romanToInt } from "../../lib/parsers.mjs";
import { gutenbergText } from "./_gutenberg.mjs";
import { groupBlocks, proseBlock, verseBlock } from "./_prose-verse.mjs";

const ID = "el-buscon";
const GUTENBERG = 32315;
const SHA256 = "837881f437e0771af42379f7c92478f6f614869494fb00bfb5c4d5c60f21bd48";
const TITLE = "Historia de la vida del Buscón";

/** The title lines before the first row of asterisks. */
const TITLE_LINES = ["Historia de la vida del Buscón", "llamado don Pablos, ejemplo de vagamundos y espejo de tacaños", "de Francisco de Quevedo y Villegas"];
/** The books, as the headings print them, with their chapter counts. */
export const BOOKS = [
  ["Libro Primero", 7],
  ["Libro Segundo", 6],
  ["Libro Tercero", 10],
];
/** A chapter's heading: its book, its roman numeral and its title, on one or two lines. */
const HEADING = /^(Libro (?:Primero|Segundo|Tercero)): Capítulo ([IVX]+): \S/;
/** A row of asterisks, before each chapter and at the end. */
const ASTERISKS = /^\*(?: \*)+$/;

/** A chapter's section label: its book, as Spanish capitalises a title, and its bare number ("Libro primero · 1"). */
export const chapterLabel = (book, number) => `${book.replace(/ \p{Lu}/u, (initial) => initial.toLowerCase())} · ${number}`;
/** The section labels, in order. */
export const LABELS = BOOKS.flatMap(([book, count]) => Array.from({ length: count }, (_, i) => chapterLabel(book, i + 1)));

/** The transcription's hyphen as the print's dash, but in "Ecce-Homo" (see the header). */
function dashes(text) {
  const words = text.match(/\p{L}-\p{L}/gu) ?? [];
  if (words.join() !== "e-H") throw new Error(`${ID}: expected one word with a hyphen (Ecce-Homo), found ${words.join(", ")}`);
  return text.replace(/-/g, (dash, at) => (text.slice(at - 4, at + 5) === "Ecce-Homo" ? dash : "—"));
}

/**
 * The chapters, [{ label, blocks }], from the Gutenberg text without its boilerplate: each blank-line block's lines
 * joined, its indented lines kept as lines of verse (see the header).
 */
export function chapters(text) {
  const lines = dashes(text).split("\n");
  const blocks = [];
  let block = [];
  for (const line of [...lines, ""]) {
    if (line.trim()) block.push(line);
    else if (block.length) blocks.push(block), (block = []);
  }
  const title = blocks.shift().map((line) => line.trim());
  if (JSON.stringify(title) !== JSON.stringify(TITLE_LINES)) throw new Error(`${ID}: the title lines are not where they were`);
  const out = [];
  let previousVerse = false;
  for (const lines of blocks) {
    const first = lines[0].trim();
    if (ASTERISKS.test(first) && lines.length === 1) continue;
    const heading = HEADING.exec(lines.join(" "));
    if (heading) {
      out.push({ label: chapterLabel(heading[1], romanToInt(heading[2])), blocks: [] });
      previousVerse = false;
      continue;
    }
    const chapter = out.at(-1);
    if (!chapter) throw new Error(`${ID}: text before the first chapter: "${first.slice(0, 60)}"`);
    // Runs of indented lines (verse, lines set apart) and of lines flush left (prose), in order.
    const runs = [];
    for (const line of lines) {
      const verse = /^\s{2,}\S/.test(line);
      if (runs.at(-1)?.verse !== verse) runs.push({ verse, lines: [] });
      runs.at(-1).lines.push(line.trim());
    }
    for (const run of runs) {
      if (run.verse) chapter.blocks.push(verseBlock(run.lines, previousVerse ? "\n\n" : "\n"));
      else chapter.blocks.push(proseBlock(run.lines.join(" "), previousVerse ? "\n" : " "));
      previousVerse = run.verse;
    }
  }
  if (JSON.stringify(out.map((c) => c.label)) !== JSON.stringify(LABELS)) throw new Error(`${ID}: unexpected chapters ${out.map((c) => c.label).join(", ")}`);
  for (const chapter of out) {
    // A chapter opens on its prose.
    if (!chapter.blocks.length || chapter.blocks[0].verse) throw new Error(`${ID}: ${chapter.label} does not open on prose`);
    chapter.blocks[0] = { ...chapter.blocks[0], before: " " };
  }
  return out;
}

/** The novel's units, chapter by chapter; throws if anything is left out. */
export function buildUnits(text, helpers) {
  const parsed = chapters(text);
  const quoteStyle = helpers.detectQuoteStyle(parsed.flatMap((c) => c.blocks.map((b) => b.text)).join(" "));
  return parsed.flatMap(({ label, blocks }) =>
    groupBlocks(blocks, helpers, { what: `${ID} ${label}`, quoteStyle, commas: true, fragments: "before" }).map((unit) => ({ section: label, ...unit })),
  );
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Swindler",
  language: "es",
  author: "Francisco de Quevedo",
  category: "novels",
  yearLabel: "1626",
  description: "Desde la niñez de Pablos en Segovia, hijo de un barbero ladrón y de una hechicera, hasta su huida a las Indias, la vida de un buscón.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = buildUnits(text, helpers);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
