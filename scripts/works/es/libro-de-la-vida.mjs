// Libro de la vida (The Book of Her Life): Teresa de Jesús' account of her life and her prayer, written at her
// confessors' bidding, from her childhood in Ávila, her entering the Carmelite convent of the Encarnación and her long
// sickness, through the four degrees of prayer she sets out as four ways of watering a garden, her visions and the
// doubts of her confessors, to the founding of the convent of San José at Ávila in 1562 and the graces of the years
// after, closing with a letter to the confessor she wrote it for (García de Toledo). She finished the first version in
// June 1562 and the one that survives, which she divided into its forty chapters, in 1565 (its yearLabel); it was first
// printed in 1588, edited by Fray Luis de León.
//
// Source: a scan of the Vida de Santa Teresa de Jesús, publicada por la Sociedad Foto-tipográfico-católica bajo la
// dirección del Dr. D. Vicente de la Fuente, conforme al original autógrafo que se conserva en el Real Monasterio de
// San Lorenzo del Escorial (Madrid, Imprenta de la Viuda é Hijo de D. E. Aguado, 1873), archive.org's
// vida-de-santa-teresa-1873 (marked public domain; its PDF, SHA-256
// 4b65853285e04ee6433143bdc9fde94f63c358c0f82b9233e41bbbe8937c9f29, is kept as
// .cache/ocr/dl/ia/vida-de-santa-teresa-1873.pdf). De la Fuente (died 1889) printed the autograph page by page, two
// pages of his transcription and then the two of the autograph's photograph they transcribe; he keeps Teresa's spelling
// where he can ("avia", "ansí", "sigun", "mijor"), marks the words of the Lord in «», and sets in italics the letters
// he supplies where the autograph is worn. scripts/ocr/ocr.py read the printed pages with Surya, leaving out the
// photographed ones (`--skip-unlettered 200`) and the footnotes, and scripts/ocr/correct.mjs corrected the text against
// archive.org's own OCR of the same scan (scripts/ocr/README.md). The corrected text is vendored as
// scripts/sources/libro-de-la-vida/fuente-1873-ocr.zip and read with ocrSources (scripts/works/es/_ocr.mjs), which
// checks the SHA-256 below; nothing is fetched. The work is complete: the printed pages 9 to 415 (PDF pages 11 to 827),
// every one read, from the prologue ("Quisiera yo que como… me han mandado") to the letter's close and its date
// ("Acabóse este libro en Junio, año de MDLXII.").
// Caution: the words are the OCR's as corrected, and the text has not been proofread against the scan as a whole, so
// a few may still be wrong, which the reader is told (`caution: "ocr"`).
//
// Left out, as not Teresa's (scripts/works/README.md: only the work itself): the title pages, the translation of a
// letter from Pius IX's secretary and de la Fuente's PRÓLOGO before the text, his footnotes, and after it Báñez's note
// on the date in the autograph's margin ("Esta fecha se entiende de la primera vez …"), his DICTAMEN, the TABLA DE
// MATERIAS and the publisher's notice; of the text's own furniture, the "Jhs." over the prologue, the first chapter and
// the closing letter (the monogram she heads them with), the cross after its last "Amen" (U+1F500 in the OCR), each
// chapter's heading and the summary under it in italics ("En que trata cómo comenzó el Señor á despertar esta alma…"),
// whose number is its section's label and whose summary, like the Quijote's chapter titles (don-quijote.mjs), stays out
// of the passages, and the printer's signature mark "a".
//
// What the OCR left that is not the print, taken out or set right as follows (each change checked to apply exactly as
// often as listed):
// - Footnotes that ran into the text, each splitting a sentence over a page ("(1) Debiera decir podian…", "Rectificóse
//   ya en la edicion de Rivadeneyra.", "Observarán los lectores que esta página tiene menor cantidad de lectura…"):
//   LEAKS, which join the sentence again.
// - The calls of de la Fuente's notes that Surya kept in the text, " (3)", with the space before them (CALLS).
// - Misreadings, each checked against archive.org's reading of the same page: y read as v alone ("tentadas v
//   desatinadas") and in "levere" and "ovóme", "va" for "ya" where the sentence asks for it (ERRATA), "vo" for "yo", g
//   for q ("guisiera", "gueria", "izguierdo"), O for Q ("Ouedó"), m read as in ("reinediar"), ¡ and ¿ read as i, j or a
//   ("jcómo", "apor qué"), accents and specks on the wrong letters ("núnca", "puêde", "yò", U+0660), a Cyrillic capital
//   U (U+0423) for y, a space lost ("eneste") and the heading "CAPITULO XVL" for XVI (WORDS, ERRATA); and, read on the
//   page images, the tilde lost from an ñ that opens a line ("el Se- / ñor" read as "Senor", ERRATA), which
//   scripts/ocr/correct.mjs leaves as Surya read it. A form both readings agree on is the print's and stays ("esla gran
//   gusto", "Atapad os"); so do the accents of the print, which archive.org's reading adds where the print has none
//   ("pareciame", "quitale").
// - Typography only: the dash read as one or two hyphens after a colon before the words of the Lord, a question or a
//   speech (":--«", ":-¿", ":-No hayas miedo") becomes one, and so does the "=" de la Fuente sets before words heard
//   ("estas palabras.=Ya no quiero"), and the hyphen read for the dash after "malo" that a note of de la Fuente's
//   describes ("es malo—¡O grandísimo mal!"); a middle dot read between two words ("el·infierno") is a space, and the
//   hyphen the print sets before a call ("fuera de aquí-(1),") goes with it.
// - Specks, and a reader's pencil stroke, read as a hyphen or an apostrophe between two words ("se ve-ausente", "gran'
//   inconveniente"), one of them the full stop that ends a line on page 199 ("á la pobre. Entiendan"): each looked at
//   on the page images and set right (ERRATA). The print's own hyphens and apostrophe stay ("verdad-cierto",
//   "con-tantos", "seais-bendito", "á' scuras").
// - Marks: a comma read as a full stop before a word in lower case, which scripts/ocr/correct.mjs sets right where
//   archive.org's reading has the comma, and by ERRATA where it does not (page 48), and a semicolon the print sets low
//   read as a comma (page 311), each read on the page images. The print's own full stops before a word in lower case
//   stay ("cuán engañados estaban. aunque", page 716), and so does the OCR's at the foot of page 755
//   ("yndignamente. y"), whose mark is too worn to tell from a comma.
//
// Book and sections: one book; the prologue ("Prólogo"), the forty chapters as she numbers them, each by its bare
// number in Arabic digits as the other Spanish works cite a numbered chapter ("1" to "40"), and the closing letter
// ("Epílogo"), as editions title it: she heads it only with "JHS."
//
// Grouping: groupCut (scripts/works/es/_long-sentences.mjs) per section, which cuts each sentence longer than a card at
// its clauses, and at a comma where no ; or : will do (her sentences run on through "y" and "que"), then groups as
// groupProse does; a fragment too short for a card of its own joins the passage before it. Nothing may be left out: a
// passage groupProse would drop stops the build, and every word is checked to arrive.

import { fileURLToPath } from "node:url";
import { romanToInt } from "../../lib/parsers.mjs";
import { groupCut } from "./_long-sentences.mjs";
import { ocrSources } from "./_ocr.mjs";

const ID = "libro-de-la-vida";
const TITLE = "Libro de la vida";
export const SOURCE = fileURLToPath(new URL("../../sources/libro-de-la-vida/fuente-1873-ocr.zip", import.meta.url));
export const SOURCE_SHA256 = "238b385c5939a81679f5f458da796edd49915581a523f10a0b68c9af2313f197";

/** Where the work begins, on PDF page 11, and how it ends, on page 827. */
const START = "Quisiera yo que como... me han mandado";
const END = "Acabóse este libro en Junio, año de MDLXII.";
/** What follows the end: Báñez's note in the autograph's margin. */
const AFTER = "Esta fecha se entiende de la primera vez";
/** The 40 chapters. */
export const CHAPTERS = 40;

/** Footnotes that ran into the text, each with the words around it: [read, print]. */
export const LEAKS = [
  ["amiga de buenos\n\n(1) Debiera decir podian, pero el original dice claramente podia.\n\nlibros:", "amiga de buenos libros:"],
  ["con la imaginacion,\n\nRectificóse ya en la edicion de Rivadeneyra.\n\nque la tengo", "con la imaginacion, que la tengo"],
  ["esperaban muerta\n\n(1) Confusion é incoherencia de ideas, próxima al delirio.\n\nrecibieron", "esperaban muerta recibieron"],
  ["con toda verdad,\n\n(2) Las palabras «no sé» están suplidas entre renglones.\n\ntrato ahora", "con toda verdad, trato ahora"],
  [
    "de manera\n\nObservarán los lectores que esta página tiene menor cantidad de lectura, por ser su letra mas gruesa que en otras.\n\nque si via",
    "de manera que si via",
  ],
  ["eso, eso debe\n\n(1) En las ediciones anteriores: «Plega al Señor me trayga.»\n\nser, sigun", "eso, eso debe ser, sigun"],
  ["que despues acá\n\nAquí se marcan las preguntas con rayas y comillas.\n\ntanta vanidad", "que despues acá tanta vanidad"],
];

/** The OCR's misreadings and the print's furniture, by their context: [read, print]. Each is in the text once. */
export const ERRATA = [
  // A speck read as an Arabic-Indic zero after a line break.
  ["tanta y\n\n\u0660 mas libertad", "tanta y mas libertad"],
  // The printer's signature mark at the foot of a page.
  ["en las relisiones.\n\n\u03B1.\n\n", "en las relisiones.\n\n"],
  ["CAPITULO XVL", "CAPÍTULO XVI."],
  // "va" read for "ya".
  ["Yo va me temia", "Yo ya me temia"],
  ["Porque va tengo espiriencia", "Porque ya tengo espiriencia"],
  ["y va le tiene de hombre", "y ya le tiene de hombre"],
  ["ha de estar va toda junta", "ha de estar ya toda junta"],
  ["v tiene va tan hecho", "v tiene ya tan hecho"],
  ["tan encerrado, V adonde va, como", "tan encerrado, y adonde ya, como"],
  // ¡ and ¿ read as letters.
  ["muy mal hecho: icomo si fuera", "muy mal hecho: ¡como si fuera"],
  ["de pensar, apor qué da", "de pensar, ¿por qué da"],
  ["Mas iqué de embarazos", "Mas ¡qué de embarazos"],
  ["por siempre, y jcómo se ha", "por siempre, y ¡cómo se ha"],
  ["y que itan poquitos ratos", "y que ¡tan poquitos ratos"],
  ["Mas jay, Dios mio", "Mas ¡ay, Dios mio"],
  ["diligencia: jel Señor me perdone", "diligencia: ¡el Señor me perdone"],
  ["que isi me muriese", "que ¡si me muriese"],
  ["Mas jen qué boberías", "Mas ¡en qué boberías"],
  // A speck read as a letter, and a Cyrillic capital U (U+0423) read for y.
  ["Pasado imi temor", "Pasado mi temor"],
  ["arrobamientos y visiones \u0423 otras", "arrobamientos y visiones y otras"],
  // A hyphen the print sets before a note's call, and the dash after "malo" that de la Fuente's note describes.
  ["fuera de aquí-, quiso", "fuera de aquí, quiso"],
  ["que es malo-¡O grandísimo mal!", "que es malo—¡O grandísimo mal!"],
  // The cross after the last "Amen", which the OCR read as a pictograph.
  ["Amen. \u{1F500} Acabóse", "Amen. Acabóse"],
  // Specks and a reader's pencil stroke read as a hyphen or an apostrophe, one of them where the print ends a sentence
  // at a line end ("á la pobre." on page 199); and a comma the print sets at the head of a line (page 328).
  ["no la ahogen á la pobre-Entiendan son enfermos", "no la ahogen á la pobre. Entiendan son enfermos"],
  ["porque se ve-ausente de su verdadero", "porque se ve ausente de su verdadero"],
  ["aquella aficion' grande que", "aquella aficion grande que"],
  ["hay otro gran'inconveniente", "hay otro gran inconveniente"],
  ["muy á su 'descanso;", "muy á su descanso;"],
  ["no habiendo llegado , entonces", "no habiendo llegado, entonces"],
  // The comma after a call read as a full stop (page 48), and a semicolon the print sets low as a comma (page 311).
  ["no las pudo sufrir mi sujeto. como diré", "no las pudo sufrir mi sujeto, como diré"],
  ["es suya la dotrina, lo malo", "es suya la dotrina; lo malo"],
  // The tilde of an ñ that opens a line, lost ("el Se- / ñor" on pages 431, 511 and 627).
  ["si despues el Senor me llevase", "si despues el Señor me llevase"],
  ["antes sacaria el Senor bien de el mal", "antes sacaria el Señor bien de el mal"],
  ["comenzó el Senor á tornarme", "comenzó el Señor á tornarme"],
];

/** How many note calls " (3)" the text keeps. */
const CALLS = 45;

/** Words misread, given archive.org's reading of the same page, and how many times each is in the text. */
export const WORDS = [
  ["v", "y", 5],
  ["vo", "yo", 2],
  ["guisiera", "quisiera", 1],
  ["gueria", "queria", 1],
  ["izguierdo", "izquierdo", 1],
  ["reinediar", "remediar", 1],
  ["levere", "leyere", 1],
  ["Ouedó", "Quedó", 1],
  ["Ouedé", "Quedé", 1],
  ["lamaba", "llamaba", 1],
  ["iamás", "jamás", 1],
  ["ovóme", "oyóme", 1],
  ["núnca", "nunca", 1],
  ["començe", "comencé", 1],
  ["parecé", "parece", 1],
  ["puêde", "puede", 1],
  ["yò", "yo", 1],
  ["eneste", "en este", 1],
];

/** Typography, as [pattern, replacement, count]. */
const TYPOGRAPHY = [
  [/:--?(?=[«¿¡\p{Lu}])/gu, ":—", 15],
  [/\.=(?=\p{Lu})/gu, ".—", 1],
  [/·/g, " ", 1],
];

/** A chapter's heading, as the OCR reads it. */
const HEADING = /^CAP[IÍ]TULO (PRIMERO|[XVIL]+)\.$/;
/** The monogram over the prologue, the first chapter and the closing letter. */
const MONOGRAM = /^J[Hh][Ss]\.$/;

/** `count` exact occurrences of `from` in `text` replaced with `to`; throws when there are not exactly that many. */
function replaceExactly(text, from, to, count = 1) {
  const found = text.split(from).length - 1;
  if (found !== count) throw new Error(`${ID}: "${from.slice(0, 50)}" found ${found} times, not ${count}`);
  return text.split(from).join(to);
}

/** The text of the work, from its first words to its date, cleaned as the header says. */
export function workText([source, ...rest]) {
  if (rest.length) throw new Error(`${ID}: one source expected, not ${rest.length + 1}`);
  const { text } = source;
  const start = text.indexOf(START);
  const end = text.indexOf(END);
  if (start < 0 || end < start || text.indexOf(START, start + 1) >= 0) throw new Error(`${ID}: the text's start or end not found`);
  if (!text.slice(end + END.length).trimStart().startsWith(AFTER)) throw new Error(`${ID}: Báñez's note not found after the end`);
  let body = text.slice(start, end + END.length);
  for (const [from, to] of [...LEAKS, ...ERRATA]) body = replaceExactly(body, from, to);
  const calls = (body.match(/ \(\d\)/g) ?? []).length;
  if (calls !== CALLS) throw new Error(`${ID}: ${calls} note calls, not ${CALLS}`);
  body = body.replace(/ \(\d\)/g, "");
  for (const [from, to, count] of WORDS) {
    // A letter alone is a word only where no full stop makes it an initial ("V. M.").
    const edge = from.length === 1 ? "\\p{L}\\p{N}." : "\\p{L}\\p{N}";
    const re = new RegExp(`(?<![${edge}])${from}(?![${edge}])`, "gu");
    const found = (body.match(re) ?? []).length;
    if (found !== count) throw new Error(`${ID}: "${from}" found ${found} times, not ${count}`);
    body = body.replace(re, to);
  }
  for (const [pattern, to, count] of TYPOGRAPHY) {
    const found = (body.match(pattern) ?? []).length;
    if (found !== count) throw new Error(`${ID}: ${pattern} found ${found} times, not ${count}`);
    body = body.replace(pattern, to);
  }
  return body;
}

/**
 * The work's sections, [{ label, paragraphs }]: the prologue, the forty chapters without their headings and summaries,
 * and the closing letter; throws when the text is not laid out as checked (the chapters numbered 1 to 40 in order, each
 * with its summary, the monogram before the first chapter and the closing letter).
 */
export function parseVida(body) {
  const blocks = body.split(/\n{2,}/).map((block) => block.trim()).filter(Boolean);
  const sections = [{ label: "Prólogo", paragraphs: [] }];
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (MONOGRAM.test(block)) {
      // Before the first chapter, and before the closing letter, which follows the last chapter.
      const next = blocks[i + 1] ?? "";
      if (sections.length === CHAPTERS + 1 && !HEADING.test(next)) sections.push({ label: "Epílogo", paragraphs: [] });
      else if (!(sections.length === 1 && HEADING.test(next))) throw new Error(`${ID}: a monogram out of place before "${next.slice(0, 40)}"`);
      continue;
    }
    const heading = HEADING.exec(block);
    if (heading) {
      const number = heading[1] === "PRIMERO" ? 1 : romanToInt(heading[1]);
      if (number !== sections.length) throw new Error(`${ID}: chapter ${heading[1]} where ${sections.length} was expected`);
      sections.push({ label: String(number), paragraphs: [] });
      // The summary under the heading, which ends with a full stop (chapter XI's runs over a page break after a colon).
      do i++;
      while (i < blocks.length && !/\.$/.test(blocks[i]));
      continue;
    }
    if (/\n/.test(block) || /[\u0660\u03B1\u{1F500}=·]|\(\d\)/u.test(block)) throw new Error(`${ID}: left in "${block.slice(0, 60)}…"`);
    sections.at(-1).paragraphs.push(block);
  }
  if (sections.length !== CHAPTERS + 2 || sections.at(-1).label !== "Epílogo") throw new Error(`${ID}: ${sections.length} sections, not ${CHAPTERS + 2}`);
  if (sections.some((s) => !s.paragraphs.length)) throw new Error(`${ID}: a section with no text`);
  return sections;
}

/** The text without blanks and the quotation marks a cut may add, to compare coverage. */
const bare = (text) => text.replace(/[«»\s]+/g, "");

/** Each section grouped with groupCut, nothing left out: [{ section, text }]. */
export function vidaUnits(sections, helpers) {
  return sections.flatMap(({ label, paragraphs }) => {
    const passages = groupCut(paragraphs, helpers, {
      commas: true,
      fragments: "before",
      onDrop: (text) => {
        throw new Error(`${ID}: ${label}: a passage would be left out: ${text.slice(0, 80)}…`);
      },
    });
    if (bare(passages.join("")) !== bare(paragraphs.join(""))) throw new Error(`${ID}: ${label}: the passages do not hold the text`);
    return passages.map((text) => ({ section: label, text }));
  });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Book of Her Life",
  language: "es",
  author: "Santa Teresa de Jesús",
  category: "memoirs-letters",
  yearLabel: "1565",
  description:
    "Desde su niñez en Ávila y su entrada en la Encarnación hasta la fundación de San José, su vida y sus grados de oración contados por ella misma a sus confesores.",
  caution: "ocr",
  books: [
    {
      title: TITLE,
      load: () => ocrSources(SOURCE, SOURCE_SHA256),
      units: (sources, helpers) => vidaUnits(parseVida(workText(sources)), helpers),
    },
  ],
};
