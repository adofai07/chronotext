// Naufragios (Shipwrecks): Álvar Núñez Cabeza de Vaca's account of Pánfilo de Narváez's expedition to Florida, which
// sailed from Sanlúcar in 1527 and was lost there, and of the eight years in which he and three other survivors made
// their way on foot across the north of New Spain to the Spaniards in Sinaloa, first printed at Zamora in 1542 and
// again at Valladolid in 1555, with the Comentarios of his government of the Río de la Plata.
//
// Source: Project Gutenberg #11071, "Naufragios de Alvar Núñez Cabeza de Vaca", read with gutenbergText
// (scripts/works/es/_gutenberg.mjs), which checks the file's SHA-256 (SHA256) and strips Gutenberg's header and
// licence. The printing is the reprint in Andrés González de Barcia's Historiadores primitivos de las Indias
// occidentales, tomo I (Madrid, 1749), in its own spelling (quando, dixo, muger, i for y, vn for un, the grave accents
// of its à and partiò), which stays as it is. The file opens with chapter I: the proem to Charles V that the 1555
// printing sets before it is not in it. It is complete, chapters I to XXXVIII, to the names of the four survivors.
//
// The file holds the text twice (its transcriber's note says so): first as the 1749 printing was read, every long s
// typed as an f ("fe verà", "iluftrados", "Chriftianos"), then again with each of those f made an s, which is what the
// print's ſ is. The second copy is taken; the first is checked to be the long-s reading of the same text (LONG_S).
// Left out, as not the work (scripts/works/README.md: only the work itself): the transcriber's notes, Barcia's title
// page and his list of the three tomes' contents, the title page of the Naufragios ("NAVFRAGIOS / DE ALVAR NUÑEZ /
// CABEZA DE VACA; / Y / RELACION DE LA JORNADA…"), and the heading of Barcia's TABLA after the text, which the
// transcriber did not include. Gutenberg's _italics_ lose their underscores and keep their words. The printer's line
// after the author's signature at the end of chapter XXXVII ("Estaba firmado de su nombre, i con el Escudo de sus
// Armas, la Relacion donde este se sacò.") is the printing's and stays. Nothing else is changed.
//
// Sections: the chapters, by their number and their title as printed ("1. En que cuenta quando partiò el Armada, i los
// Oficiales, i Gente, que iba en ella", "3. Como llegamos à la Florida"), as fortunata-y-jacinta labels its chapters.
//
// Grouping: groupCut (scripts/works/es/_long-sentences.mjs) per chapter, which cuts each sentence longer than a card at
// its clauses (the print runs its periods on with : and ;), and at a comma where no ; or : will do, then groups as
// groupProse does. Nothing may be left out: a passage groupProse would drop stops the build, and every word is checked
// to arrive.

import { romanToInt } from "../../lib/parsers.mjs";
import { gutenbergText } from "./_gutenberg.mjs";
import { groupCut } from "./_long-sentences.mjs";

const ID = "naufragios";
const GUTENBERG = 11071;
const SHA256 = "cf07439358c96d5072cfde968451dc1d47d70747e494dbf69626783ac59b03f5";
/** The chapters in all. */
export const CHAPTERS = 38;
/** The transcriber's note that opens the second copy, the one with each long s read as an s. */
const SECOND_COPY = "[Nota del Transcriptor: Las irregularidades en puntuación, acentuación y";
/** Words the first copy prints with the long s read as an f, and the second with an s, as a check that the two differ only so. */
const LONG_S = [
  ["Chriftianos", "Christianos"],
  ["fiempre", "siempre"],
  ["Nueftro Señor", "Nuestro Señor"],
];
/** A chapter heading, in italics: "_CAPITULO I. En que cuenta…_" or "_CAP. II. Como…_", over one or two lines. */
const HEADING = /^_CAP(?:ITULO|\.) ([IVXL]+)\. ([^_]+)_$/;

/**
 * The chapters of the second copy, [{ label, paragraphs }], from the text without Gutenberg's boilerplate; throws when
 * the file is not laid out as checked (two copies, the first the long-s reading, CHAPTERS chapters in order, the TABLA
 * after the last).
 */
export function parseNaufragios(text) {
  const at = text.indexOf(SECOND_COPY);
  if (at < 0) throw new Error(`${ID}: no second copy`);
  const [first, second] = [text.slice(0, at), text.slice(at)];
  for (const [f, s] of LONG_S) {
    if (!first.includes(f) || first.includes(s) || !second.includes(s) || second.includes(f)) throw new Error(`${ID}: the copies do not read ${f} and ${s}`);
  }
  const start = second.indexOf("_CAPITULO I.");
  const end = second.lastIndexOf("\nTABLA\n");
  if (start < 0 || end < start) throw new Error(`${ID}: the second copy's text not found`);
  const blocks = second
    .slice(start, end)
    .split(/\n\s*\n/)
    .map((block) => block.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);
  const chapters = [];
  for (const block of blocks) {
    const heading = HEADING.exec(block);
    if (heading) {
      const number = romanToInt(heading[1]);
      if (number !== chapters.length + 1) throw new Error(`${ID}: chapter ${heading[1]} after ${chapters.length}`);
      chapters.push({ label: `${number}. ${heading[2].replace(/\.$/, "")}`, paragraphs: [] });
      continue;
    }
    if (!chapters.length) throw new Error(`${ID}: text before chapter I: ${block.slice(0, 60)}`);
    // Gutenberg's _italics_: the words stay.
    const paragraph = block.replace(/_([^_]+)_/g, "$1");
    if (/[_[\]{}<>]/.test(paragraph)) throw new Error(`${ID}: markup left in chapter ${chapters.length}: ${paragraph.slice(0, 60)}`);
    chapters.at(-1).paragraphs.push(paragraph);
  }
  if (chapters.length !== CHAPTERS) throw new Error(`${ID}: ${chapters.length} chapters, expected ${CHAPTERS}`);
  if (chapters.some((c) => !c.paragraphs.length)) throw new Error(`${ID}: a chapter with no text`);
  return chapters;
}

/** The text without blanks, to compare coverage. */
const bare = (text) => text.replace(/\s+/g, "");

/** Each chapter grouped with groupCut, nothing left out: [{ section, text }]. */
export function naufragiosUnits(chapters, helpers) {
  return chapters.flatMap(({ label, paragraphs }) => {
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
  title: "Naufragios",
  englishTitle: "Shipwrecks",
  language: "es",
  author: "Álvar Núñez Cabeza de Vaca",
  category: "history-documents",
  yearLabel: "1542",
  description:
    "Desde la salida de la armada de Narváez en 1527 hasta la vuelta a España, el naufragio en la Florida y ocho años a pie hasta la Nueva España.",
  books: [
    {
      title: "Naufragios",
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => naufragiosUnits(parseNaufragios(text), helpers),
    },
  ],
};
