// Los pazos de Ulloa, Emilia Pardo Bazán (Barcelona, Daniel Cortezo, 1886, in two volumes; signed "París, Marzo de
// 1886").
//
// Source: Project Gutenberg #18005 (https://www.gutenberg.org/ebooks/18005, released 16 March 2006, produced by Chuck
// Greif and La Biblioteca Virtual Miguel de Cervantes), the file fetchText caches as .cache/gutenberg/18005.txt, pinned
// by its SHA-256 (gutenbergText in _gutenberg.mjs). It names no printing; it keeps the two volumes' headings ("Tomo I"
// before chapter I, "Tomo II" before chapter XII) and the author's closing line. The transcription modernised the
// accents (fue, a); the spelling is otherwise the printing's (costrución, trempano), and so are the Galician words
// and the single quotation marks of the tale the nurse tells the child in chapter XXVIII ('Heme de comer mañana…').
//
// Cleaning: the title and the author's name before the first volume go. Typography only: the transcriber's
// _underscores_ for italics go, and his "--" is the dash the print set (—). One letter the transcription supplied in
// brackets in chapter XXII, "u[r]ces" (the Galician urces, heather), keeps the letter and loses the brackets, as the
// misprints the transcription mended silently are kept mended. The closing "París, Marzo de 1886." is the author's,
// and stays, on a line of its own as on the page.
//
// Sections: the two volumes and the thirty chapters, numbered through both, as the print heads them: the volume as
// printed and the chapter's bare numeral in Arabic digits ("Tomo I · 1", "Tomo II · 12"). Chapter VI is headed "VI."
// where the others are "-VII-".
//
// Grouping: groupCut (_long-sentences.mjs) per chapter, which groups as groupProse does after cutting each sentence
// longer than a card at its clauses, after a comma where no ; or : will do; a fragment too short for a passage of its
// own joins a neighbour (groupProse's `fragments`). Nothing of the novel is left out: the module throws if anything
// would be, and checks that every letter of each chapter arrives.

import { keepMarks } from "../../lib/chunker.mjs";
import { romanToInt } from "../../lib/parsers.mjs";
import { gutenbergText } from "./_gutenberg.mjs";
import { groupCut } from "./_long-sentences.mjs";

const ID = "los-pazos-de-ulloa";
const GUTENBERG = 18005;
const SHA256 = "c42f30054c6389bcbb4a3a77de391571837f882ab198d77735551da726150450";
const TITLE = "Los pazos de Ulloa";

/** The lines before the first volume: the title and the author. */
const TITLE_PAGE = ["Los pazos de Ulloa", "Emilia Pardo Bazán"];
/** A volume's heading, and the chapter it opens with. */
const VOLUMES = [
  ["Tomo I", 1],
  ["Tomo II", 12],
];
/** A chapter's heading: its roman numeral between hyphens ("-XII-"), or once with a full stop ("VI."). */
const CHAPTER = /^(?:-([IVXL]+)-|([IVXL]+)\.)$/;
/** The author's closing line. */
const SIGNED = "París, Marzo de 1886.";

/**
 * U+2063 INVISIBLE SEPARATOR, before a line the print sets on a line of its own: grouping joins it to the text before
 * it with a space, and the two become a line break.
 */
const LINE = "\u2063";

/** The transcriber's typography as the print's: no _underscores_ for italics, and the dash for his "--". */
const typography = (text) => text.replaceAll("_", "").replaceAll("--", "—").replace("u[r]ces", "urces");

/** A run of the body's lines as paragraphs: the lines between two blank lines, joined with spaces. */
function paragraphsOf(lines) {
  const out = [];
  let block = [];
  for (const line of [...lines, ""]) {
    // The novel quotes no verse and sets nothing apart: an indented line would be something this reading misses.
    if (/^\s+\S/.test(line)) throw new Error(`${ID}: an indented line "${line}"`);
    if (line.trim()) block.push(line.trim());
    else if (block.length) {
      out.push(typography(block.join(" ")));
      block = [];
    }
  }
  return out;
}

/** The novel as [section, paragraphs] in reading order. */
export function sectionsOf(body) {
  const lines = body.split("\n");
  if (lines.slice(0, 3).join("|") !== `${TITLE_PAGE[0]}||${TITLE_PAGE[1]}`) throw new Error(`${ID}: unexpected title page`);
  const sections = [];
  let volume = null;
  let current = null;
  for (const [i, line] of lines.entries()) {
    const heading = VOLUMES.find(([name]) => name === line);
    const chapter = CHAPTER.exec(line);
    if (heading) {
      volume = heading;
      current = null;
    } else if (chapter) {
      // Numbered through both volumes, each opening with the chapter it names.
      const number = romanToInt(chapter[1] ?? chapter[2]);
      if (number !== sections.length + 1 || (current === null && number !== volume?.[1])) throw new Error(`${ID}: chapter ${number} at line ${i}`);
      current = [`${volume[0]} · ${number}`, []];
      sections.push(current);
    } else if (current) current[1].push(line);
    else if (line.trim() && i > 2) throw new Error(`${ID}: text outside a chapter at line ${i}: "${line}"`);
  }
  if (sections.length !== 30) throw new Error(`${ID}: ${sections.length} chapters`);
  const out = sections.map(([label, chapterLines]) => [label, paragraphsOf(chapterLines)]);
  // The author's closing line, on a line of its own.
  const last = out.at(-1)[1];
  if (last.at(-1) !== SIGNED) throw new Error(`${ID}: the novel does not close with "${SIGNED}"`);
  last[last.length - 1] = `${LINE}${SIGNED}`;
  return out;
}

/** A text's letters and figures alone. */
const wordsOf = (text) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * One chapter's paragraphs as passages: each sentence longer than a card cut at its clauses and each fragment joined to
 * a neighbour; throws if groupProse would still leave anything out, or if a letter goes missing.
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
  if (wordsOf(units.map((unit) => unit.text).join(" ")) !== wordsOf(paragraphs.join(" "))) throw new Error(`${ID}: the passages of ${section} lose or change its text`);
  return units;
}

export default {
  id: ID,
  title: "Los pazos de Ulloa",
  englishTitle: "The House of Ulloa",
  language: "es",
  author: "Emilia Pardo Bazán",
  category: "novels",
  yearLabel: "1886",
  description: "Desde la llegada del capellán Julián a los Pazos hasta su vuelta, diez años después, ante el nicho de Nucha, la ruina de la casa de Ulloa y de su señor.",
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
