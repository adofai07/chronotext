// La Regenta, Leopoldo Alas «Clarín» (Barcelona, Daniel Cortezo, 1884–1885, in two volumes).
//
// Source: Project Gutenberg #17073 (https://www.gutenberg.org/ebooks/17073, released 16 November 2005, produced by
// Chuck Greif), the file fetchText caches as .cache/gutenberg/17073.txt, pinned by its SHA-256 (gutenbergText in
// _gutenberg.mjs). Its title page names the printing: Librería de Fernando Fé, Madrid, 1900, the novel's third,
// with a prologue by Benito Pérez Galdós dated "Madrid, enero de 1901". Both volumes are there: chapters I–XV,
// "FIN DE LA PRIMERA PARTE", the title page again and "TOMO II", chapters XVI–XXX, "FIN DE LA NOVELA". The
// transcription modernised the accents (fue, a); the spelling is otherwise the printing's (obscuro, Octubre).
//
// Cleaning: the two title pages (title, "por", the author, the bookseller, the year) and Galdós's prologue, which is
// not the novel, go, and so do the two closing lines "FIN DE LA PRIMERA PARTE" and "FIN DE LA NOVELA", the print's
// furniture. Typography only: the transcriber's _underscores_ for italics go, and his "--" is the dash the print set
// (—), run together as the print runs them, the "—»" of the lines of dialogue a character recalls included (the chorus
// of chapter XX: —»¿Qué gato?—»¿O la gata?), which the Spanish rules read as lines of a quotation carried on. The rows
// of asterisks that divide the scenes of chapter XXVII (Ana's diary at El Vivero) and of chapter XXX go, and no passage
// runs across one. The transcription left three blank lines in the middle of a sentence, each before a word in italics
// ("pasó por el patio al / _Parque_"), and a space before a full stop ("Como tú y yo .--Justo"); both go (STRAY_BREAK,
// ERRATA).
//
// Verse and lines set apart: the transcription indents the songs, the verses the characters quote (Villegas, Zorrilla's
// Don Juan Tenorio, the Latin of Martial and Horace) and the two letters Ana and the Magistral exchange. A run of
// indented lines with a line long enough to be wrapped prose is a letter, a paragraph as any other; a shorter run is
// verse, each line on a line of its own, and so is a letter's signature ("ANA DE OZORES DE QUINTANAR»."); verses set
// one after another make one paragraph, and the prose after a verse starts a line again, as on the page.
//
// Sections: the two volumes and the thirty chapters, numbered through both, as the print heads them: the volume as
// printed and the chapter's bare numeral in Arabic digits ("Tomo I · 1", "Tomo II · 16"; the second title page sets
// its volume in capitals, "TOMO II").
//
// Grouping: groupCut (_long-sentences.mjs) per scene, which groups as groupProse does after cutting each sentence
// longer than a card at its clauses, after a comma where no ; or : will do; a fragment too short for a passage of its
// own joins a neighbour (groupProse's `fragments`). One sentence its clause cutter cannot cut, the Magistral's imagined
// confession in chapter XI, is cut here first (CUTS). Nothing of the novel is left out: the module throws if anything
// would be, and checks that every letter of each chapter arrives.

import { keepMarks, quoteDepthAfter } from "../../lib/chunker.mjs";
import { romanToInt } from "../../lib/parsers.mjs";
import { byScene } from "../../lib/scenes.mjs";
import { gutenbergText } from "./_gutenberg.mjs";
import { groupCut } from "./_long-sentences.mjs";

const ID = "la-regenta";
const GUTENBERG = 17073;
const SHA256 = "29cd4c40b2a89cf643f7b3f3a53f8bbef1e67b9be204333bcb9a4dd50b61e86f";
const TITLE = "La Regenta";

/** The title page, set before each volume, line by line. */
const TITLE_PAGE = ["La Regenta", "por", "Leopoldo Alas «Clarín»", "Librería de Fernando Fé, Madrid", "1900."];
/** Each volume's heading as printed, the chapter it opens with, and its label. */
const VOLUMES = [
  ["Tomo I", 1, "Tomo I"],
  ["TOMO II", 16, "Tomo II"],
];
/** A chapter's heading: its roman numeral between double hyphens ("--XVI--"). */
const CHAPTER = /^--([IVXL]+)--$/;
/** The prologue's heading and its last line, Galdós's signature and date. */
const PROLOGUE = ["Prólogo", "B. Pérez Galdós Madrid, enero de 1901."];
/** The lines that close the first volume and the novel. */
const ENDS = ["FIN DE LA PRIMERA PARTE", "FIN DE LA NOVELA"];
/**
 * Sentences longer than a card that groupCut cannot cut, each as [the words a piece ends with, the words the next opens
 * with]: a dash opens the speech they quote in the middle of the sentence (the Magistral's imagined confession in
 * chapter XI: "le hubiera dicho allí mismo:—¡Calle usted, señora! yo no soy digno…"), and its clause cutter reads every
 * clause after a dash that opens no line as inside an incise. The cut goes where it would cut such a sentence, after a
 * semicolon, and the piece after it reopens the quotation it is in, as groupCut's pieces do.
 */
const CUTS = [["y de hiel con los que han mordido;", "el señuelo es de azúcar,"]];

/** [the text as the transcription has it, as it is read]: a space before a full stop that no print sets. */
const ERRATA = [["--Como tú y yo .--Justo.", "--Como tú y yo.--Justo."]];

/**
 * The blank lines the transcription set in the middle of a sentence, before a word in italics ("al / _Parque_"), each a
 * paragraph break no print has: a line that ends on a letter, a blank line, and a line that opens with an underscore.
 */
const STRAY_BREAK = /(\p{L})\n\n(?=_\p{L})/gu;
const STRAY_BREAKS = 3;

/**
 * U+2063 INVISIBLE SEPARATOR, before a line the print sets on a line of its own: grouping joins it to the text before
 * it with a space, and the two become a line break.
 */
const LINE = "\u2063";
/** U+2062 INVISIBLE TIMES, a paragraph of its own where a row of asterisks divides two scenes. */
const BREAK = "\u2062";
/** A row of asterisks, the divider. */
const DIVIDER = /^\*(?:\s+\*)+$/;
/** An indented line at least this long is a line of prose the transcriber wrapped, not a verse. */
const WRAPPED = 60;

/** The transcriber's typography as the print's: no _underscores_ for italics, and the dash for his "--". */
const typography = (text) => text.replaceAll("_", "").replaceAll("--", "—");

/**
 * A run of the body's lines as paragraphs: the lines between two blank lines, joined with spaces. A run of indented
 * lines too short to be wrapped prose is verse: each of its lines starts a line (LINE), and so does the paragraph after
 * it; a verse right after another goes on the same paragraph. A row of asterisks is BREAK.
 */
function paragraphsOf(lines) {
  const out = [];
  let block = [];
  /** Whether the last paragraph is verse. */
  let afterVerse = false;
  const flush = () => {
    if (!block.length) return;
    const trimmed = block.map((line) => line.trim());
    const indented = block.every((line) => /^ {2,}\S/.test(line));
    if (!indented && block.some((line) => /^\s/.test(line))) throw new Error(`${ID}: a paragraph partly indented, "${trimmed[0]}"`);
    if (indented && trimmed.length === 1 && DIVIDER.test(trimmed[0])) {
      out.push(BREAK);
      afterVerse = false;
    } else if (indented && !(block.length > 1 && trimmed.some((line) => line.length >= WRAPPED))) {
      // A verse right after another (a stanza, the next speech of a scene quoted from a play) goes on the same
      // paragraph, on the next line, so that groupProse keeps the two together where they fit.
      const lines = trimmed.map((line) => `${LINE}${typography(line)}`).join(" ");
      if (afterVerse) out[out.length - 1] += ` ${lines}`;
      else out.push(lines);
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

/** The lines from `at` on, after the title page there (its lines each followed by a blank line), which it checks. */
function afterTitlePage(lines, at) {
  const page = lines.slice(at, at + TITLE_PAGE.length * 2).filter((line) => line.trim());
  if (page.join("|") !== TITLE_PAGE.join("|")) throw new Error(`${ID}: unexpected title page at line ${at}: ${page.join(" | ")}`);
  return at + TITLE_PAGE.length * 2;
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
  const lines = text.replace(STRAY_BREAK, "$1\n").split("\n");
  // Galdós's prologue, after the first title page, up to his signature.
  const prologue = afterTitlePage(lines, 0) + lines.slice(afterTitlePage(lines, 0)).findIndex((line) => line.trim());
  const signed = lines.indexOf(PROLOGUE[1]);
  if (lines[prologue] !== PROLOGUE[0] || signed < prologue) throw new Error(`${ID}: the prologue is not where it was`);
  const sections = [];
  let volume = null;
  let current = null;
  for (let i = signed + 1; i < lines.length; i++) {
    const line = lines[i];
    const heading = VOLUMES.find(([printed]) => printed === line);
    const chapter = CHAPTER.exec(line);
    if (line === ENDS[0]) {
      // The first volume closes, and the second opens with the title page again.
      current = null;
      i = afterTitlePage(lines, i + 1 + lines.slice(i + 1).findIndex((l) => l.trim())) - 1;
    } else if (line === ENDS[1]) {
      if (lines.slice(i + 1).some((l) => l.trim())) throw new Error(`${ID}: text after "${ENDS[1]}"`);
      break;
    } else if (heading) {
      volume = heading;
      current = null;
    } else if (chapter) {
      // Numbered through both volumes, each opening with the chapter it names.
      const number = romanToInt(chapter[1]);
      if (number !== sections.length + 1 || (current === null && number !== volume?.[1])) throw new Error(`${ID}: chapter ${number} at line ${i}`);
      current = [`${volume[2]} · ${number}`, []];
      sections.push(current);
    } else if (current) current[1].push(line);
    else if (line.trim()) throw new Error(`${ID}: text outside a chapter at line ${i}: "${line}"`);
  }
  if (sections.length !== 30) throw new Error(`${ID}: ${sections.length} chapters`);
  const out = sections.map(([label, chapterLines]) => [label, paragraphsOf(chapterLines)]);
  for (const [end, start] of CUTS) cutParagraph(out, end, start);
  return out;
}

/**
 * Cuts the one paragraph of `sections` where `end` and `start` meet into two, between them; the second opens with «
 * where the first leaves a quotation open, so that groupProse closes it at the end of the one and reopens it in the
 * other, as at any cut inside a quotation.
 */
function cutParagraph(sections, end, start) {
  const seam = `${end} ${start}`;
  const found = sections.flatMap(([, paragraphs]) => paragraphs.flatMap((paragraph, i) => (paragraph.includes(seam) ? [[paragraphs, i]] : [])));
  if (found.length !== 1 || found[0][0][found[0][1]].split(seam).length !== 2) throw new Error(`${ID}: "${seam}" is not in one place`);
  const [[paragraphs, i]] = found;
  const cut = paragraphs[i].indexOf(seam) + end.length;
  const [first, rest] = [paragraphs[i].slice(0, cut), paragraphs[i].slice(cut + 1)];
  paragraphs.splice(i, 1, first, `${quoteDepthAfter(first, "angle") > 0 ? "«" : ""}${rest}`);
}

/** A text's letters and figures alone. */
const wordsOf = (text) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * One chapter's paragraphs as passages, scene by scene (no passage runs across a BREAK, and the first of each scene
 * after the first opens after a hard break, byScene): each sentence longer than a card cut at its clauses and each
 * fragment joined to a neighbour; throws if groupProse would still leave anything out, or if a letter goes missing.
 */
function groupSection(paragraphs, helpers, section) {
  const scenes = [[]];
  for (const paragraph of paragraphs) {
    if (paragraph === BREAK) scenes.push([]);
    else scenes.at(-1).push(paragraph);
  }
  if (scenes.some((scene) => !scene.length)) throw new Error(`${ID}: an empty scene in ${section}`);
  const onDrop = (text) => {
    throw new Error(`${ID}: "${text.slice(0, 80)}…" in ${section} would be left out`);
  };
  const units = byScene(scenes, (scene) => groupCut(scene, helpers, { quoteStyle: "angle", commas: true, fragments: "before", onDrop, marks: true })).map(
    ({ text: passage, breakBefore, ...marks }) => {
      // A passage that opens on a line of its own starts it again where a merge joins it to the passage before.
      const opensLine = /^[«“]?\u2063/.test(passage);
      const text = passage.replace(/^([«“]?)\u2063/, "$1").replace(/ ?\u2063/g, "\n");
      return { section, text, ...(opensLine ? { joinBefore: "\n" } : {}), ...(breakBefore ? { breakBefore } : {}), ...keepMarks(marks, text) };
    },
  );
  const text = paragraphs.filter((paragraph) => paragraph !== BREAK).join(" ");
  if (wordsOf(units.map((unit) => unit.text).join(" ")) !== wordsOf(text)) throw new Error(`${ID}: the passages of ${section} lose or change its text`);
  return units;
}

export default {
  id: ID,
  title: "La Regenta",
  englishTitle: "La Regenta",
  language: "es",
  author: "Leopoldo Alas «Clarín»",
  category: "novels",
  yearLabel: "1884–1885",
  description: "Desde la siesta de la heroica ciudad de Vetusta hasta el beso de Celedonio en la catedral, la historia de Ana Ozores entre el Magistral y Álvaro Mesía.",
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
