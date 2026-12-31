// Historia verdadera de la conquista de la Nueva España (The True History of the Conquest of New Spain): Bernal Díaz
// del Castillo's account of the conquest of Mexico, from his leaving Castile in 1514 and the voyages to Yucatán of
// Hernández de Córdoba and Grijalva, through Cortés' march on Tenochtitlan, its fall and the expedition to Honduras,
// to his own old age in Guatemala, where he finished it in 1568. It was first printed at Madrid in 1632.
//
// Source: Project Gutenberg #64945, #64946 and #64947, the three volumes of the Madrid printing of 1862 (tomo I) and
// 1863 (tomos II and III), Imprenta de Tejado ("Verdadera historia de los sucesos de la conquista de la Nueva-España"),
// read with gutenbergText (scripts/works/es/_gutenberg.mjs), which checks each file's SHA-256 (VOLUMES) and strips
// Gutenberg's header and licence. The work is complete: chapters I to CXI, CXII to CLXVII and CLXVIII to CCXII, 212
// in all, the last ending with the 119 battles he fought in.
//
// The transcription (its note says so) keeps the 1862 spelling (á, fué, segun, dellos) with each word's variants
// normalised to its most frequent form, follows the 1853 Biblioteca de Autores Españoles (Vedia) where the print is
// doubtful, accents capitals and tells mas from más, aun from aún and que from qué; and, "para facilitar la lectura",
// turns most of the print's full stops into paragraph breaks and sets speech heard in public as lines of dialogue. That
// is the text taken: its words are the print's, and its paragraphs the transcriber's.
//
// Left out, as not the work (scripts/works/README.md: only the work itself): the transcriber's note, the title pages,
// the PRÓLOGO before chapter I of tomo I, which is the 1862 editor's ("Cuatro palabras nada más sobre el autor de este
// libro…", after the BAE's biographical note) and not Bernal Díaz's, the heading over each volume's text ("CONQUISTA
// DE LA NUEVA-ESPAÑA POR BERNAL DIAZ DEL CASTILLO"), each volume's closing line ("FIN DEL TOMO PRIMERO.", "FIN DE LA
// CONQUISTA DE NUEVA-ESPAÑA.") and its ÍNDICE. Each chapter's heading, its number and the summary in capitals under
// it ("EN QUÉ TIEMPO SALÍ DE CASTILLA, Y LO QUE ME ACAECIÓ."), is the section's label, by its number alone (below).
// Gutenberg's _italics_ lose their marks; the letters set in from the margin (Cortés' to the captives on Cozumel, the
// Fama's answer in chapter CCX) are prose, and their lines join; the romances quoted as verse ("Cata Francia,
// Montesinos…", "En Tacuba está Cortés…", "Mira Nero, de Tarpeya…") keep their lines (LINE, a line break once the
// passages are grouped) and open a line after the words that introduce them.
//
// Book and sections: one book, since the work is one, as la-regenta and los-pazos-de-ulloa are one book in their
// printings' two volumes (books are for the works of a collection or a series); each chapter by the printing's volume,
// "Tomo I" to "Tomo III", and its bare number in Arabic digits, as the other Spanish works cite a numbered chapter, the
// numbers running on from one volume to the next ("Tomo I · 1" to "Tomo I · 111", "Tomo II · 112" to "Tomo II · 167",
// "Tomo III · 168" to "Tomo III · 212"). Their summaries, which run to several lines in capitals, would make labels
// longer than a citation.
//
// Grouping: groupCut (scripts/works/es/_long-sentences.mjs) per chapter, which cuts each sentence longer than a card at
// its clauses, and at a comma where no ; or : will do, then groups as groupProse does. Bernal Díaz runs his periods on
// and on with ; and "y", so that, so grouped, the median passage runs to 428 characters: within the corpus tests'
// limit (462, src/data/books.test.ts), though over check-book's stricter one (396). The passages are not cut again
// to bring it down, because a cut inside one opens the next passage mid-sentence nearly every time: most of his
// clauses open with "y" or "é", so that cutting each passage over 450 characters once more, at the ; or : nearest
// its middle, gave a median of 311 but opened 2,951 of 6,176 passages (47.8%) in lower case, against 1,633 of 4,816
// (33.9%) as groupCut leaves them. Nothing may be left out: a passage groupProse would drop stops the build, and
// every word is checked to arrive.

import { keepMarks } from "../../lib/chunker.mjs";
import { romanToInt } from "../../lib/parsers.mjs";
import { gutenbergText } from "./_gutenberg.mjs";
import { groupCut } from "./_long-sentences.mjs";

const ID = "historia-verdadera-de-la-conquista";
const TITLE = "Historia verdadera de la conquista de la Nueva España";
/** U+E000 (private use): a line break between the lines of a verse, while the text is grouped. */
export const LINE = "\uE000";

/**
 * The three volumes: the title their chapters are cited under, the Gutenberg file and its SHA-256, the chapters, and
 * the closing line.
 */
export const VOLUMES = [
  { title: "Tomo I", id: 64945, sha256: "cd6615144b3cefebde30d3e0aee97c35510e0f0cd2f58485e6ab4e5d641d9328", first: 1, last: 111, end: "FIN DEL TOMO PRIMERO." },
  { title: "Tomo II", id: 64946, sha256: "d2ac994e0cbbd58ab04871a15275d267b0cb59d934f525d15ccb3304a984e0b8", first: 112, last: 167, end: "FIN DEL TOMO SEGUNDO." },
  { title: "Tomo III", id: 64947, sha256: "b1213cc2c576a6591309ee4b63f949ec289a14e1a10909a0cdd09d27ede8c300", first: 168, last: 212, end: "FIN DE LA CONQUISTA DE NUEVA-ESPAÑA." },
];
/** The 1862 editor's prologue, before chapter I of tomo I: how it opens. */
const EDITOR_PROLOGUE = "PRÓLOGO.\n\n\nCuatro palabras nada más sobre el autor de este libro";
/** A chapter's heading: "CAPÍTULO PRIMERO." or "CAPÍTULO CXII.". */
const HEADING = /^CAPÍTULO (PRIMERO|[CLXVI]+)\.$/;

/**
 * One volume's chapters, [{ number, label, paragraphs }], from its text without Gutenberg's boilerplate, each labelled
 * by the volume and its number ("Tomo II · 112"); throws when the file is not laid out as checked (its chapters
 * numbered `first` to `last` in order, each with its summary, the closing line `end` after the last).
 */
export function parseVolume(text, { title, first, last, end }) {
  const opening = first === 1 ? "CAPÍTULO PRIMERO." : `CAPÍTULO ${["CXII", "CLXVIII"][[112, 168].indexOf(first)]}.`;
  const start = text.indexOf(`\n${opening}\n`);
  const stop = text.indexOf(`\n${end}\n`);
  if (start < 0 || stop < start) throw new Error(`${ID}: ${title}: its text not found`);
  if (first === 1 && !text.slice(0, start).includes(EDITOR_PROLOGUE)) throw new Error(`${ID}: ${title}: the editor's prologue not found before chapter I`);
  const blocks = text
    .slice(start + 1, stop)
    .split(/\n[ \t]*\n/)
    .map((block) => block.replace(/^\n+|\s+$/g, ""))
    .filter((block) => block.trim());
  const chapters = [];
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const heading = HEADING.exec(block);
    if (heading) {
      const number = heading[1] === "PRIMERO" ? 1 : romanToInt(heading[1]);
      const expected = chapters.length ? chapters.at(-1).number + 1 : first;
      if (number !== expected) throw new Error(`${ID}: ${title}: chapter ${heading[1]} where ${expected} was expected`);
      // The summary under the heading, in capitals over one or more lines (CLXVI's has one slip, "El PARIENTE").
      const summary = blocks[++i];
      if (!summary || (summary.replace(/_[^_]*_/g, "").match(/\p{Ll}/gu) ?? []).length > 1) throw new Error(`${ID}: chapter ${number}: no summary in capitals under its heading`);
      chapters.push({ number, label: `${title} · ${number}`, paragraphs: [] });
      continue;
    }
    if (!chapters.length) throw new Error(`${ID}: ${title}: text before the first chapter`);
    const lines = block.split("\n");
    const paragraphs = chapters.at(-1).paragraphs;
    if (/^ {4,}\S/.test(lines[0])) {
      // A verse quoted from a romance: its lines stay apart, on a line after the words that introduce it.
      if (!paragraphs.length) throw new Error(`${ID}: ${chapters.at(-1).label}: a verse with no text before it`);
      paragraphs[paragraphs.length - 1] += `\n${lines.map((line) => line.trim()).join(LINE)}`;
      continue;
    }
    const paragraph = lines
      .map((line) => line.trim())
      .join(" ")
      .replace(/_([^_]+)_/g, "$1");
    if (/[_=*[\]{}<>]|--/.test(paragraph)) throw new Error(`${ID}: ${chapters.at(-1).label}: markup left in "${paragraph.slice(0, 60)}"`);
    paragraphs.push(paragraph);
  }
  if (!chapters.length || chapters.at(-1).number !== last) throw new Error(`${ID}: ${title}: its chapters end at ${chapters.at(-1)?.number}, not ${last}`);
  if (chapters.some((c) => !c.paragraphs.length)) throw new Error(`${ID}: ${title}: a chapter with no text`);
  return chapters;
}

/** The text without blanks, line marks and the quotation marks a cut may add, to compare coverage. */
const bare = (text) => text.replace(/[«»\s\uE000]+/g, "");

/** Each chapter of a volume grouped with groupCut, nothing left out: [{ section, text, opens?, closes? }], with the marks a cut added (keepMarks). */
export function volumeUnits(chapters, helpers) {
  return chapters.flatMap(({ label, paragraphs }) => {
    const passages = groupCut(paragraphs, helpers, {
      commas: true,
      fragments: "before",
      onDrop: (text) => {
        throw new Error(`${ID}: ${label}: a passage would be left out: ${text.slice(0, 80)}…`);
      },
      marks: true,
    });
    if (bare(passages.map((passage) => passage.text).join("")) !== bare(paragraphs.join(""))) throw new Error(`${ID}: ${label}: the passages do not hold the text`);
    return passages.map((passage) => {
      const text = passage.text.replaceAll(LINE, "\n");
      return { section: label, text, ...keepMarks(passage, text) };
    });
  });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The True History of the Conquest of New Spain",
  language: "es",
  author: "Bernal Díaz del Castillo",
  category: "history-documents",
  yearLabel: "1632",
  description:
    "Desde su salida de Castilla en 1514 hasta su vejez en Guatemala, la conquista de México contada por uno de los soldados de Cortés.",
  books: [
    {
      title: TITLE,
      // The three volumes' files, in order.
      load: async (helpers) => {
        const texts = [];
        for (const volume of VOLUMES) texts.push(await gutenbergText(helpers, volume.id, volume.sha256));
        return texts;
      },
      units: (texts, helpers) => VOLUMES.flatMap((volume, v) => volumeUnits(parseVolume(texts[v], volume), helpers)),
    },
  ],
};
