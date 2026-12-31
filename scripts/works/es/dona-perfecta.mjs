// Doña Perfecta, Benito Pérez Galdós (Madrid, 1876).
//
// Source: Project Gutenberg #15725 (https://www.gutenberg.org/ebooks/15725, released 28 April 2005, produced by Stan
// Goodman, Miranda van de Heijning, Renald Levesque and the Online Distributed Proofreading Team), the file fetchText
// caches as .cache/gutenberg/15725.txt, pinned by its SHA-256 (gutenbergText in _gutenberg.mjs). It transcribes A. R.
// Marsh's school edition (Boston, Ginn and Company, a new impression of about 1914 of the edition of 1897), which, as
// its preface says, prints the novel exactly as the eighth Madrid edition does (1896), save for printer's errors, with
// the accents of the Academy's dictionary of its day (fué, vió, dió; a, not á). This printing does not have the
// "Madrid, abril de 1876" that closes the novel in other editions, so the book ends on the last words of chapter
// XXXIII.
//
// Scope: chapters I to XXXIII, from "Cuando el tren mixto descendente número 65" to "las personas que parecen buenas y
// no lo son.". Left out: Marsh's apparatus, all of it in English and none of it Galdós's (the title page, the preface,
// the introduction, and the notes and the vocabulary after the novel, from "NOTES"), and the title line "DOÑA
// PERFECTA" over chapter I. Galdós's one footnote, on Orbajosa in chapter II ("Ya se ha dicho que todos los nombres
// locales son imaginarios."), goes with its call, as the catalog leaves out footnotes.
//
// Cleaning: the transcription reproduces the page, and what is the page's and not the text's goes:
//   - the line numbers at the start of every fifth line of a page ("[5]", "[10]" …; 1,343 of them);
//   - the page numbers, 2 to 227, checked to run in order: in the right margin, after a single space where the line
//     was too full for the margin ("singulares 23 / velos de lenguaje"), or on a line of their own, which ends a
//     paragraph (page 8 ends before "—Esta tierra es muy mala");
//   - the two words a full line pushed onto the next line at the right margin, in brackets, which go back at the end of
//     their line ("del tranquilo / [aislamiento,]");
//   - the slips in ERRATA: a stray bracket or line number at a line's end, a hyphen for a space, and the capitals of
//     chapter IV's first word ("EL señor Penitenciario"), where every other chapter opens as a sentence does.
// Typography only: the transcriber's =signs= and _underscores_ around bold and italics go, his "--" is the dash the
// print set (—), and his straight quotation marks are the print's curly ones (“ ”): a mark opens at the start of a
// paragraph or after a space, a dash or a parenthesis, and closes elsewhere, and Pepe's first letter in chapter
// XXVIII reopens its quotation on each paragraph, as the print does. The print's own marks stay: its four points
// ("nacionalidad...."), "1.°" and "1° de Junio".
//
// Sections: the chapters, each by its number in Arabic digits and its title as printed ("1. Villahorrenda!...
// cinco minutos!...", "28. De Pepe Rey a D. Juan Rey"); chapter XXXII is headed "FINAL" and, under it, "De D. Cayetano
// Polentinos a un su amigo de Madrid" ("32. Final. De D. Cayetano…"), and chapter XXXIII has no title ("33"). The
// dates the letters of chapters XXVIII and XXXII are headed with ("Orbajosa 12 de Abril.") and Pepe's signature
// ("“PEPE.”") stay on lines of their own, as on the page, and the letter after a date starts a line again.
//
// Grouping: groupCut (_long-sentences.mjs) per chapter, which groups as groupProse does after cutting each sentence
// longer than a card at its clauses, after a comma where no ; or : will do; a fragment too short for a passage of its
// own joins a neighbour (groupProse's `fragments`). Nothing of the novel is left out: the module throws if anything
// would be, and checks that every letter of each chapter arrives.

import { keepMarks } from "../../lib/chunker.mjs";
import { romanToInt } from "../../lib/parsers.mjs";
import { gutenbergText } from "./_gutenberg.mjs";
import { groupCut } from "./_long-sentences.mjs";

const ID = "dona-perfecta";
const GUTENBERG = 15725;
const SHA256 = "876c07627e3cca60c43f838fe38644d525b44b425c55bebcf3e0b3a9d7b29ed3";
const TITLE = "Doña Perfecta";

/**
 * Each chapter's heading under its numeral, as printed: its title, in one or more paragraphs (bold, italic or plain
 * in the print), or none.
 */
export const HEADINGS = [
  ["Villahorrenda!... cinco minutos!..."],
  ["Un viaje por el corazón de España"],
  ["Pepe Rey"],
  ["La llegada del primo"],
  ["¿Habrá desavenencia?"],
  ["Donde se ve que puede surgir la desavenencia cuando menos se espera"],
  ["La desavenencia crece"],
  ["A toda prisa"],
  ["La desavenencia sigue creciendo y amenaza convertirse en discordia"],
  ["La existencia de la discordia es evidente"],
  ["La discordia crece"],
  ["Aquí fué Troya"],
  ["Un casus belli"],
  ["La discordia sigue creciendo"],
  ["Sigue creciendo, hasta que se declara la guerra"],
  ["Noche"],
  ["Luz a obscuras"],
  ["Tropa"],
  ["Combate terrible.—Estrategia"],
  ["Rumores.—Temores"],
  ["Desperta, ferro"],
  ["¡Desperta!"],
  ["Misterio"],
  ["La confesión"],
  ["Sucesos imprevistos.—Pasajero desconcierto"],
  ["María Remedios"],
  ["El tormento de un canónigo"],
  ["De Pepe Rey a D. Juan Rey"],
  ["De Pepe Rey a Rosarito Polentinos"],
  ["El ojeo"],
  ["Doña Perfecta"],
  ["FINAL", "De D. Cayetano Polentinos a un su amigo de Madrid"],
  [],
];
/** The pages the novel's page numbers run over: page 1, under the title, has none. */
const FIRST_PAGE = 2;
const LAST_PAGE = 227;
/** How many line numbers the transcription keeps, one at the start of every fifth line of a page. */
const LINE_NUMBERS = 1343;
/** The words a full line pushed onto the next one, set at its right margin in brackets: [line as it ends, the word]. */
const OVERFLOWS = [
  ["existentes y por existir. Pero él gustaba del tranquilo", "aislamiento,"],
  ["querido sobrino, a pesar de sus ideas extravagantes y", "antireligiosas..."],
];
/** [as the transcription has it, as the print must read], each found once in a line of the novel. */
const ERRATA = [
  ["en su seno algunas fibras enérgicas de aquellas que]", "en su seno algunas fibras enérgicas de aquellas que"],
  ["se ríen y aseguran que no puede haber otra guerra civil]", "se ríen y aseguran que no puede haber otra guerra civil"],
  ["ridicula manía de apropiarnos ideas extrañas, que pugnan]", "ridicula manía de apropiarnos ideas extrañas, que pugnan"],
  ["--No deja de ser exacta la comparación--dijo el[20]", "--No deja de ser exacta la comparación--dijo el"],
  ["remediar, y mirando a una persona como usted en trances 10", "remediar, y mirando a una persona como usted en trances"],
  ["el-meditabundo rostro.", "el meditabundo rostro."],
  // The capitals of a chapter's first word, which only chapter IV keeps.
  ["EL señor Penitenciario, cuando Rosarito se separó bruscamente", "El señor Penitenciario, cuando Rosarito se separó bruscamente"],
];
/** Galdós's footnote in chapter II, and its call. */
const NOTE = "[Nota 1: Ya se ha dicho que todos los nombres locales son imaginarios.]";
const NOTE_CALL = "La histórica ciudad de Orbajosa,[1] cuyo";
/** A date that heads a letter, on a line of its own ("Orbajosa 12 de Abril.", "Barcelona 1° de Junio."). */
const DATE = /^(?:\p{Lu}\p{Ll}+ )?\d+°? de \p{Lu}\p{Ll}+\.$/u;
/** The dates that head the letters of chapters XXVIII and XXXII. */
const DATES = 9;
/** Pepe's signature under his last letter to his father. */
const SIGNATURE = "“PEPE.”";

/**
 * U+2063 INVISIBLE SEPARATOR, before a line the print sets on a line of its own: grouping joins it to the text before
 * it with a space, and the two become a line break.
 */
const LINE = "\u2063";

/** Replaces the one occurrence of `from` in `text`, or throws. */
function once(text, from, to, what) {
  const at = text.indexOf(from);
  if (at < 0 || text.indexOf(from, at + 1) >= 0) throw new Error(`${ID}: ${what} "${from}" is not found exactly once`);
  return text.slice(0, at) + to + text.slice(at + from.length);
}

/**
 * The novel's lines, from chapter I to the notes, without what the page adds (see the header): the line numbers, the
 * page numbers (a page number on a line of its own is a blank line, as the paragraph it ends would have had), the
 * footnote and its call, and the errata mended; the words pushed onto the next line put back.
 */
export function novelLines(body) {
  const lines = body.split("\n");
  const titles = lines.flatMap((line, i) => (line.trim() === "DOÑA PERFECTA" && lines.slice(i + 1).find((next) => next.trim())?.trim() === "I" ? [i] : []));
  const notes = lines.flatMap((line, i) => (line.trim() === "NOTES" ? [i] : []));
  if (titles.length !== 1 || notes.length !== 1 || notes[0] < titles[0]) throw new Error(`${ID}: the novel is not found between its title and the notes`);
  let lastPage = FIRST_PAGE - 1;
  let numbered = 0;
  const out = [];
  const errata = new Map(ERRATA.map(([from]) => [from, 0]));
  for (const raw of lines.slice(titles[0] + 1, notes[0])) {
    let line = raw;
    const number = /^\[(\d+)\] */.exec(line);
    if (number) {
      if (Number(number[1]) % 5 !== 0) throw new Error(`${ID}: line number [${number[1]}] in "${raw}"`);
      numbered++;
      line = `     ${line.slice(number[0].length)}`;
    }
    // A page's number ends its last line, in the right margin, or after a single space where the line is too full
    // for the margin to show, or stands on a line of its own. Every page has one, in order, so a number after a single
    // space is a page's only where it is the next page's ("el 60 / estuvo a visitarla" is a year).
    const page = /^(.*?\S)?( +)(\d+)$/.exec(line);
    if (page && (page[2].length > 1 || Number(page[3]) === lastPage + 1)) {
      if (Number(page[3]) !== lastPage + 1) throw new Error(`${ID}: page number ${page[3]} after ${lastPage} in "${raw}"`);
      lastPage++;
      line = page[1] ?? "";
    }
    const overflow = /^ {30,}\[([^\]]+)\]$/.exec(line);
    if (overflow) {
      const at = out.findLastIndex((before) => before.trim());
      const expected = OVERFLOWS.find(([, word]) => word === overflow[1]);
      if (!expected || out[at].trim() !== expected[0]) throw new Error(`${ID}: "${overflow[1]}" at the margin after "${out[at]}"`);
      out[at] = `${out[at]} ${overflow[1]}`;
      continue;
    }
    for (const [from, to] of ERRATA) {
      if (line.includes(from)) {
        line = line.replace(from, to);
        errata.set(from, errata.get(from) + 1);
      }
    }
    out.push(line);
  }
  if (numbered !== LINE_NUMBERS) throw new Error(`${ID}: ${numbered} line numbers, not ${LINE_NUMBERS}`);
  if (lastPage !== LAST_PAGE) throw new Error(`${ID}: the page numbers end at ${lastPage}, not ${LAST_PAGE}`);
  for (const [from, count] of errata) if (count !== 1) throw new Error(`${ID}: erratum "${from}" found ${count} times`);
  let text = out.join("\n");
  text = once(text, `\n${NOTE}\n`, "\n", "the footnote");
  text = once(text, NOTE_CALL, NOTE_CALL.replace("[1]", ""), "the footnote's call");
  // What is left in brackets would be the transcription's, not the novel's.
  if (/[[\]=*]/.test(text.replace(/=[^=\n]+(?:\n[^=\n]+)?=/g, ""))) throw new Error(`${ID}: a mark of the transcription is left in the novel`);
  return text.split("\n");
}

/**
 * The transcriber's typography as the print's: no =signs= or _underscores_ around bold and italics, and the dash
 * for his "--".
 */
const typography = (text) => text.replace(/[=_]/g, "").replaceAll("--", "—");

/**
 * A chapter's paragraphs with the straight quotation marks curly: one opens at the start of a paragraph or after a
 * space, a dash or a parenthesis, and closes elsewhere. They must pair in each paragraph, but where a paragraph leaves
 * a quotation open and the next reopens it, as a letter's paragraphs do.
 */
function curlyQuotes(paragraphs, section) {
  const curled = paragraphs.map((paragraph) => paragraph.replace(/"/g, (_, at) => (at === 0 || /[\s—(]/.test(paragraph[at - 1]) ? "“" : "”")));
  curled.forEach((paragraph, i) => {
    const marks = paragraph.replace(/[^“”]/g, "");
    const open = /^(?:“”)*“$/.test(marks);
    if (!/^(?:“”)*$/.test(marks) && !(open && curled[i + 1]?.startsWith("“"))) throw new Error(`${ID}: unpaired quotation marks in ${section}: "${paragraph.slice(0, 80)}…"`);
  });
  return curled;
}

/** A chapter's lines as paragraphs: the lines between two blank lines, joined with spaces. */
function paragraphsOf(lines) {
  const out = [];
  let block = [];
  for (const line of [...lines, ""]) {
    if (line.trim()) block.push(line.trim());
    else if (block.length) {
      out.push(typography(block.join(" ")));
      block = [];
    }
  }
  return out;
}

/** A chapter's label: its number, and its title as printed, a heading in capitals as a title is written. */
const labelOf = (number, heading) =>
  [String(number), ...heading.map((part) => (part === part.toUpperCase() ? part[0] + part.slice(1).toLowerCase() : part))].join(". ");

/** The novel as [section, paragraphs] in reading order. */
export function sectionsOf(body) {
  const chapters = [];
  for (const line of novelLines(body)) {
    const numeral = /^ {10,}([IVXL]+)\.?$/.exec(line);
    if (numeral) {
      const number = romanToInt(numeral[1]);
      if (number !== chapters.length + 1) throw new Error(`${ID}: chapter ${numeral[1]} after ${chapters.length}`);
      chapters.push([]);
    } else if (chapters.length) chapters.at(-1).push(line);
    else if (line.trim()) throw new Error(`${ID}: text before chapter I: "${line}"`);
  }
  if (chapters.length !== HEADINGS.length) throw new Error(`${ID}: ${chapters.length} chapters`);
  let dates = 0;
  const sections = chapters.map((lines, i) => {
    const heading = HEADINGS[i];
    const section = labelOf(i + 1, heading);
    const paragraphs = paragraphsOf(lines);
    const found = paragraphs.slice(0, heading.length);
    if (found.join("|") !== heading.join("|")) throw new Error(`${ID}: chapter ${i + 1} is headed "${found.join(" | ")}"`);
    const text = curlyQuotes(paragraphs.slice(heading.length), section);
    if (!text.length) throw new Error(`${ID}: chapter ${i + 1} has no text`);
    // A letter's date and Pepe's signature on lines of their own, and the letter after a date on a new line.
    const marked = text.map((paragraph, j) => {
      const date = DATE.test(paragraph);
      if (date) dates++;
      return date || paragraph === SIGNATURE || DATE.test(text[j - 1] ?? "") ? `${LINE}${paragraph}` : paragraph;
    });
    return [section, marked];
  });
  if (dates !== DATES) throw new Error(`${ID}: ${dates} dated letters, not ${DATES}`);
  return sections;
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
  const units = groupCut(paragraphs, helpers, { quoteStyle: "curly", commas: true, fragments: "before", onDrop, marks: true }).map((passage) => {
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
  title: "Doña Perfecta",
  englishTitle: "Doña Perfecta",
  language: "es",
  author: "Benito Pérez Galdós",
  category: "novels",
  yearLabel: "1876",
  description: "Desde la llegada de Pepe Rey a Villahorrenda hasta las cartas que cuentan su muerte, la guerra que le hacen su tía y Orbajosa por casarse con Rosarito.",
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
