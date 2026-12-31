// Fortunata y Jacinta (dos historias de casadas), Benito Pérez Galdós (Madrid, 1886–1887, in four parts).
//
// Source: Project Gutenberg #17013 (https://www.gutenberg.org/ebooks/17013, released 5 November 2005, produced by
// Chuck Greif), the file fetchText caches as .cache/gutenberg/17013.txt, pinned by its SHA-256 (gutenbergText in
// _gutenberg.mjs). It names no printing. It is complete: the four parts, each closed by the author's date line
// ("Madrid.--Enero de 1886.", "Mayo de 1886", "Diciembre de 1886", "Junio de 1887") and "FIN DE LA … PARTE", the last
// by "FIN DE LA NOVELA". The transcription modernised the accents (fue, a); the spelling is otherwise the printing's.
//
// Cleaning: the title line and "por B. Pérez Galdós" before the first part go, and so do the lines that close each part
// ("FIN DE LA PRIMERA PARTE" … "FIN DE LA NOVELA") and the rows of asterisks after them, the print's furniture; each
// part's date line is the author's and stays, on a line of its own as on the page. Typography only: the transcriber's
// _underscores_ for italics go, and his "--" is the dash the print set (—). One heading keeps a stray tag of the
// transcription, "--ii<sc/>-" (the second section of chapter VII of the first part), and is read as the heading it
// is. The transcription left four blank lines in the middle of a sentence, each before a word in italics ("Ella no
// decía más que «¡Pobre / _Pituso_, pobre Juanín!»"); they go (STRAY_BREAK). One quotation mark the print lost is put
// back (ERRATA). The single quotation marks inside a speech ('Vale más ser mujer mala que máquina buena') are the
// print's and stay.
//
// Sections, as the novel divides itself: each chapter of a part has a title and is divided into numbered sections, and
// a section is cited by its part as printed, its chapter's bare numeral in Arabic digits with the chapter's title, and
// its own bare numeral in Arabic digits ("Parte primera · 1. Juanito Santa Cruz · 2"). The transcription sets the
// numerals between hyphens in a few ways ("-I-", "--III--", "---iii--", "-i--"), all read alike.
//
// Grouping: groupCut (_long-sentences.mjs) per section, which groups as groupProse does after cutting each sentence
// longer than a card at its clauses, after a comma where no ; or : will do; a fragment too short for a passage of its
// own joins a neighbour (groupProse's `fragments`). Nothing of the novel is left out: the module throws if anything
// would be, and checks that every letter of each section arrives. Where a speech in «» quotes another in «» and a
// passage ends inside both (Nicolás Rubín's sermon to Fortunata, in the second part's chapter IV), groupProse closes
// and reopens only one of them, and the two passages leave a «» unpaired.

import { keepMarks } from "../../lib/chunker.mjs";
import { romanToInt } from "../../lib/parsers.mjs";
import { gutenbergText } from "./_gutenberg.mjs";
import { groupCut } from "./_long-sentences.mjs";

const ID = "fortunata-y-jacinta";
const GUTENBERG = 17013;
const SHA256 = "60c1ea1caa197d644c523df25c83506c62e0768deba7dc23223e50c39c655874";
const TITLE = "Fortunata y Jacinta";

/** The lines before the first part: the title with its subtitle, and the author. */
const TITLE_PAGE = ["Fortunata y Jacinta: (dos historias de casadas)", "por B. Pérez Galdós"];
/** The four parts as headed, the line that closes each, and the chapters each has. */
export const PARTS = [
  ["Parte primera", "FIN DE LA PRIMERA PARTE", 11],
  ["Parte segunda", "FIN DE LA PARTE SEGUNDA", 7],
  ["Parte tercera", "FIN DE LA PARTE TERCERA", 7],
  ["Parte cuarta", "FIN DE LA NOVELA", 6],
];
/** A chapter's heading, its roman numeral in capitals between hyphens, and a section's, in lower case. */
const CHAPTER = /^-+([IVXL]+)-+$/;
const SECTION = /^-+([ivxl]+)-+$/;
/** [the heading as the transcription has it, as it is read]. */
const HEADINGS = [["--ii<sc/>-", "--ii--"]];
/** A part's closing date line: "Madrid.--Enero de 1886." */
const DATED = /^Madrid\.--[A-Z][a-z]+ de 188[67]\.$/;
/** A row of asterisks, the divider. */
const DIVIDER = /^\*(?:\s+\*)+$/;

/**
 * [the text as the transcription has it, as it is read]: the one quotation mark the print lost, in Villalonga's account
 * of the night of Pavía's coup (the first part, chapter XI): the general's two words, «Soldados son, are never closed,
 * and everything Villalonga tells after them would read as the general's speech.
 */
const ERRATA = [["«Soldados son--dijo en voz baja el general", "«Soldados son»--dijo en voz baja el general"]];

/**
 * The blank lines the transcription set in the middle of a sentence, before a word in italics ("«¡Pobre / _Pituso_,
 * pobre Juanín!»"), each a paragraph break no print has: a line that ends on a letter, a blank line, and a line that
 * opens with an underscore.
 */
const STRAY_BREAK = /(\p{L})\n\n(?=_\p{L})/gu;
const STRAY_BREAKS = 4;

/**
 * U+2063 INVISIBLE SEPARATOR, before a line the print sets on a line of its own: grouping joins it to the text before
 * it with a space, and the two become a line break.
 */
const LINE = "\u2063";

/** The transcriber's typography as the print's: no _underscores_ for italics, and the dash for his "--". */
const typography = (text) => text.replaceAll("_", "").replaceAll("--", "—");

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
  let text = body;
  for (const [printed, read] of ERRATA) {
    if (text.split(printed).length !== 2) throw new Error(`${ID}: "${printed}" is not in one place`);
    text = text.replace(printed, read);
  }
  const breaks = text.match(STRAY_BREAK)?.length ?? 0;
  if (breaks !== STRAY_BREAKS) throw new Error(`${ID}: ${breaks} blank lines before a word in italics, not ${STRAY_BREAKS}`);
  const lines = text.replace(STRAY_BREAK, "$1\n").split("\n").map((line) => HEADINGS.find(([printed]) => printed === line)?.[1] ?? line);
  if (lines.slice(0, 3).join("|") !== `${TITLE_PAGE[0]}||${TITLE_PAGE[1]}`) throw new Error(`${ID}: unexpected title page`);
  const sections = [];
  let part = -1;
  let chapter = null;
  let current = null;
  for (let i = 3; i < lines.length; i++) {
    const line = lines[i];
    const ends = part >= 0 && line === PARTS[part][1];
    if (PARTS[part + 1]?.[0] === line) {
      part++;
      chapter = null;
      current = null;
    } else if (ends) {
      // The part closes: its date line is its last paragraph, and only a row of asterisks follows before the next.
      if (chapter?.number !== PARTS[part][2]) throw new Error(`${ID}: ${PARTS[part][0]} closes after chapter ${chapter?.number}`);
      const next = lines.findIndex((l, at) => at > i && (PARTS[part + 1]?.[0] === l || at === lines.length - 1));
      if (lines.slice(i + 1, next).some((l) => l.trim() && !DIVIDER.test(l.trim()))) throw new Error(`${ID}: text after "${line}"`);
      current = null;
      i = next - 1;
      if (part === PARTS.length - 1) break;
    } else if (CHAPTER.test(line.trim())) {
      const number = romanToInt(CHAPTER.exec(line.trim())[1]);
      if (number !== (chapter?.number ?? 0) + 1) throw new Error(`${ID}: ${PARTS[part][0]}, chapter ${number} at line ${i}`);
      // The title, on the lines up to the next blank one.
      const from = lines.findIndex((l, at) => at > i && l.trim());
      const to = lines.findIndex((l, at) => at > from && !l.trim());
      chapter = { number, title: typography(lines.slice(from, to).map((l) => l.trim()).join(" ")), sections: 0 };
      current = null;
      i = to - 1;
    } else if (SECTION.test(line.trim())) {
      const number = romanToInt(SECTION.exec(line.trim())[1].toUpperCase());
      if (!chapter || number !== chapter.sections + 1) throw new Error(`${ID}: section ${number} at line ${i}`);
      chapter.sections = number;
      current = [`${PARTS[part][0]} · ${chapter.number}. ${chapter.title} · ${number}`, []];
      sections.push(current);
    } else if (current) current[1].push(line);
    else if (line.trim()) throw new Error(`${ID}: text outside a section at line ${i}: "${line}"`);
  }
  if (part !== PARTS.length - 1) throw new Error(`${ID}: the novel does not close`);
  return sections.map(([label, sectionLines]) => {
    const paragraphs = paragraphsOf(sectionLines);
    // A part's last section closes with the author's date line, on a line of its own.
    const last = paragraphs.length - 1;
    if (/^Madrid\./.test(paragraphs[last])) {
      if (!DATED.test(sectionLines.filter((l) => l.trim()).at(-1))) throw new Error(`${ID}: an unexpected date line "${paragraphs[last]}"`);
      paragraphs[last] = `${LINE}${paragraphs[last]}`;
    }
    return [label, paragraphs];
  });
}

/** A text's letters and figures alone. */
const wordsOf = (text) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * One section's paragraphs as passages: each sentence longer than a card cut at its clauses and each fragment joined
 * to a neighbour; throws if groupProse would still leave anything out, or if a letter goes missing.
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
  title: "Fortunata y Jacinta",
  englishTitle: "Fortunata and Jacinta",
  language: "es",
  author: "Benito Pérez Galdós",
  category: "novels",
  yearLabel: "1886–1887",
  description: "Desde las primeras noticias de Juanito Santa Cruz hasta Maxi Rubín camino de Leganés, las dos historias de casadas en el Madrid de la Restauración.",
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
