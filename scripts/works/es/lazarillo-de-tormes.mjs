// La vida de Lazarillo de Tormes y de sus fortunas y adversidades, anónimo (Burgos, Juan de Junta, 1554).
//
// Source: Project Gutenberg #320 (https://www.gutenberg.org/ebooks/320, released 1 September 1995), the file
// fetchText caches as .cache/gutenberg/320.txt, pinned by its SHA-256 (gutenbergText in _gutenberg.mjs). Its heading
// names the text: "Autor desconocido / Edición de Burgos, 1554", with the passages the Alcalá edition of the same
// year added set in braces ("{Interpolaciones de la edición de Alcalá}"). The transcription modernised the accents;
// the spelling is otherwise the old one (ansí, mesmo, mochacho, hobiera).
//
// The Burgos text, as the heading says: the five Alcalá interpolations go, braces and all, and so does the last line,
// "[De lo que de aquí adelante me sucediere avisaré a vuestra merced.]", which the transcription sets in square
// brackets as not in the Burgos text. Each interpolation is cut by an exact replacement (INTERPOLATIONS), so that the
// sentence it was set into reads as Burgos prints it: three of them end the sentence they were added to, and its
// stop goes back after the Burgos words ("pasé también hartas fatigas.", "hablando en buen romance."); the episode
// of the false miracle in Tratado Quinto ("Acaeciónos en otro lugar…") takes its stop with it ("de mi amo. Y aunque
// mochacho…").
//
// Cleaning, beyond that: the heading lines go (title, "Autor desconocido", the edition, the note on the braces), and
// each tratado's heading and summary become its section label. Typography only: the transcription's hyphen is the
// dash of the dialogue's incises ("No comí -dije yo- mas…"), set as the print's dash (—), and its underscores for the
// italics of the buldero's Latin ("_directe_ ni _indirecte_") go, and so does the space it leaves before the mark that
// closes the blind man's denial ("…no es posible "", which would read as one opening); the straight double quotation
// marks of the speeches stay. The one the print leaves open, Lázaro's taunt to the blind man ("¿Cómo, y olistes la
// longaniza y no el poste? ¡Olé! ¡Olé! —le dije yo."), is closed at the end of its passage, as grouping closes any
// quotation a passage ends inside.
// Two paragraphs the transcription breaks inside a sentence ("…otros donaires que a mi / gusto no lo eran.", the blind
// man's "Partillo hemos desta manera: / tú picarás una vez…") are joined again: a paragraph that opens in lower case
// goes on with the one before it.
//
// Sections: "Prólogo" and the seven tratados, as the transcription heads them, in Spanish's capitals (its "Tratado
// Primero" is "Tratado primero", as Spanish writes a title): "Tratado primero" … "Tratado séptimo", without their
// summaries ("Cuenta Lázaro su vida, y cuyo hijo fue").
//
// Grouping: groupBlocks (_prose-verse.mjs), each section with groupCut (_long-sentences.mjs), which groups as
// groupProse does after cutting a sentence longer than a card at its clauses, after a comma where no ; or : will do
// (the blind man's jar, in Tratado Primero, falls in one sentence of 830 characters with a single semicolon near its
// start); a fragment too short for a card of its own joins the passage before it (`fragments: "before"`), and the
// module throws if anything is left out.

import { gutenbergText } from "./_gutenberg.mjs";
import { groupBlocks, proseBlock } from "./_prose-verse.mjs";

const ID = "lazarillo-de-tormes";
const GUTENBERG = 320;
const SHA256 = "0abbdbd87fa5abb4e570a34deae14a97c291a3229f079087f2fabf391be3cca7";
const TITLE = "La vida de Lazarillo de Tormes";

/** The heading lines before the prologue, as the transcription sets them. */
const HEADER = [
  "LA VIDA DE LAZARILLO DE TORMES Y DE SUS FORTUNAS Y ADVERSIDADES",
  "Autor desconocido",
  "Edición de Burgos, 1554.",
  "{Interpolaciones de la edición de Alcalá}",
];
/** The sections in order: the heading as printed, and the summary after it (none for the prologue). */
export const SECTIONS = [
  ["Prólogo", null],
  ["Tratado Primero", "Cuenta Lázaro su vida, y cuyo hijo fue"],
  ["Tratado Segundo", "Cómo Lázaro se asentó con un clérigo, y de las cosas que con él pasó"],
  ["Tratado Tercero", "Cómo Lázaro se asentó con un escudero, y de lo que le acaeció con él"],
  ["Tratado Cuarto", "Cómo Lázaro se asentó con un fraile de la Merced, y de lo que le acaeció con él"],
  ["Tratado Quinto", "Cómo Lázaro se asentó con un buldero, y de las cosas que con él pasó"],
  ["Tratado Sexto", "Cómo Lázaro se asentó con un capellán, y lo que con él pasó"],
  ["Tratado Séptimo", "Cómo Lázaro se asentó con un alguacil, y de lo que le acaeció con él"],
];
/** The section labels, in order: each heading as Spanish capitalises a title ("Tratado primero"). */
export const LABELS = SECTIONS.map(([heading]) => heading.replace(/ \p{Lu}/u, (initial) => initial.toLowerCase()));

/**
 * The five Alcalá interpolations, each as [where it starts, where it ends (inclusive), what stays in its place]: the
 * Burgos sentence's own stop where the interpolation carried it, else nothing. Each must occur once.
 */
const INTERPOLATIONS = [
  // Tratado Primero: the cords of Escalona and the inn's horn, after the blind man's "…comía yo dos a dos y callabas."
  ['{, a lo cual yo no respondí. Yendo que íbamos ansí por', "le vi decir oración.}", ""],
  // Tratado Quinto: the false miracle of the bulas ("Acaeciónos en otro lugar…").
  [" {Acaeciónos en otro lugar, el cual no quiero nombrar por su honra,", "Y ansí lo hice hasta agora}.", ""],
  // Tratado Quinto, at its end.
  ["{, aunque me daba bien de comer a", "do iba a predicar.}", "."],
  // Tratado Séptimo: the hanging in Toledo that recalls the blind man's words at Escalona.
  ["{, en el cual oficio un día que ahorcábamos un", "que ahora estó.}", "."],
  // Tratado Séptimo: Lázaro's suspicions of his wife.
  ["{ aunque en este tiempo siempre he tenido alguna sospechuela y", "no le aprovecha}", ""],
];
/** The line the transcription sets in square brackets after the last sentence of the Burgos text. */
const NOT_BURGOS = "[De lo que de aquí adelante me sucediere avisaré a vuestra merced.]";

/** The Burgos text: the interpolations and the bracketed last line taken out (see the header). */
export function burgos(text) {
  for (const [from, to, stop] of INTERPOLATIONS) {
    const start = text.indexOf(from);
    const end = text.indexOf(to, start);
    if (start < 0 || end < 0 || text.indexOf(from, start + 1) >= 0) throw new Error(`${ID}: the interpolation "${from.slice(0, 40)}…" is not there once`);
    text = text.slice(0, start) + stop + text.slice(end + to.length);
  }
  if (/[{}]/.test(text.replace(HEADER[3], ""))) throw new Error(`${ID}: a brace is left after the interpolations`);
  if (text.split(NOT_BURGOS).length !== 2 || !text.trimEnd().endsWith(NOT_BURGOS)) throw new Error(`${ID}: the bracketed last line is not where it was`);
  return text.trimEnd().slice(0, -NOT_BURGOS.length).trimEnd();
}

/**
 * The transcription's typography as the print's (see the header): its hyphen is the dash of an incise (every one of
 * the 93 left in the Burgos text is, and none joins two words), and its underscores mark the two italic words.
 */
const typography = (text) => {
  const count = (text.match(/-/g) ?? []).length;
  if (count !== 93 || /\p{L}-\p{L}/u.test(text)) throw new Error(`${ID}: expected 93 hyphens, each a dash, found ${count}`);
  if ((text.match(/_/g) ?? []).length !== 4) throw new Error(`${ID}: expected the 4 underscores of "_directe_ ni _indirecte_"`);
  // The space the transcription leaves before the mark that closes the blind man's denial.
  const stray = "no es\nposible \"\n";
  if (text.split(stray).length !== 2) throw new Error(`${ID}: the space before the blind man's closing mark is not there once`);
  return text.replace(stray, "no es\nposible\"\n").replaceAll("-", "—").replaceAll("_", "");
};

/**
 * The sections, [{ label, paragraphs }], from the Gutenberg text without its boilerplate: the Burgos text, the
 * paragraphs between blank lines with their lines joined, a paragraph that opens in lower case joined to the one
 * before it.
 */
export function sections(text) {
  const blocks = typography(burgos(text))
    .split(/\n[ \t]*\n/)
    .map((block) => block.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);
  for (const line of HEADER) if (blocks.shift() !== line) throw new Error(`${ID}: the heading line "${line}" is not where it was`);
  const out = [];
  for (const block of blocks) {
    const at = SECTIONS.findIndex(([heading]) => heading === block);
    if (at >= 0) {
      if (at !== out.length) throw new Error(`${ID}: "${block}" is out of order`);
      out.push({ label: LABELS[at], paragraphs: [], summary: SECTIONS[at][1] });
      continue;
    }
    const section = out.at(-1);
    if (!section) throw new Error(`${ID}: text before the prologue: "${block.slice(0, 60)}"`);
    if (section.summary !== null) {
      if (block !== section.summary) throw new Error(`${ID}: ${section.label} does not open with its summary: "${block.slice(0, 60)}"`);
      section.summary = null;
    } else if (/^\p{Ll}/u.test(block) && section.paragraphs.length) section.paragraphs[section.paragraphs.length - 1] += ` ${block}`;
    else section.paragraphs.push(block);
  }
  if (out.length !== SECTIONS.length) throw new Error(`${ID}: ${out.length} sections, expected ${SECTIONS.length}`);
  return out.map(({ label, paragraphs }) => ({ label, paragraphs }));
}

/** The work's units, section by section; throws if anything is left out. */
export function buildUnits(text, helpers) {
  const parsed = sections(text);
  const quoteStyle = helpers.detectQuoteStyle(parsed.flatMap((s) => s.paragraphs).join(" "));
  return parsed.flatMap(({ label, paragraphs }) =>
    groupBlocks(
      paragraphs.map((paragraph) => proseBlock(paragraph)),
      helpers,
      { what: `${ID} ${label}`, quoteStyle, commas: true, fragments: "before" },
    ).map((unit) => ({ section: label, ...unit })),
  );
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Lazarillo de Tormes",
  language: "es",
  author: "Anónimo",
  category: "novels",
  yearLabel: "1554",
  description: "Desde el nacimiento de Lázaro en el río Tormes y su aprendizaje con el ciego hasta su boda en Toledo, ya pregonero, la vida de un mozo de muchos amos.",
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
