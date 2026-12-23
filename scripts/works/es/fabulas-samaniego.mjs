// Fábulas, Félix María de Samaniego (1745–1801): the Fábulas en verso castellano para el uso del Real Seminario
// Vascongado, whose first five books appeared in Valencia in 1781 and the last four in Madrid in 1784.
//
// Source: Project Gutenberg #55206 (released 26 July 2017), pinned by the SHA-256 of the file as the build's fetchText
// returns it and read with scripts/works/es/_gutenberg.mjs. The printing is Miguel de Toro Gómez's school edition,
// "Fábulas de Samaniego. Novísima edición ilustrada con notas gramaticales, literarias, etc.", Paris, Librería Armand
// Colin, 1902, in its own spelling (fué, vió, á), transcribed by Distributed Proofreaders.
//
// Scope: the 157 fables of the nine books (20, 20, 15, 25, 25, 12, 12, 9 and 19 fables), from "El Asno y el Cochino"
// to "El Elefante, el Toro, el Asno y los demás animales", which the module counts book by book. Left out, as the
// editor's: his list of abbreviations, his introduction and life of Samaniego, his 483 notes (glosses, grammar,
// sources) and their calls in the verse ("Lo allana y facilita[9]"), the appendix of the same fables by other Golden
// Age poets, his vocabulary of names, the index, the list of maps, the publisher's catalogue and the pictures
// ("[imagen]"). Samaniego's own prose before the fables goes too, as the fables are the work: his "Prólogo del
// autor", on the fable and his metres, and the "Advertencia" naming Gay as the source of books VI to VIII.
//
// Kept: each fable's verse, the moral with it, and the dedications some fables open with, a line over the verse in
// capitals as the print sets them ("Á LOS CABALLEROS ALUMNOS DEL REAL SEMINARIO PATRIÓTICO VASCONGADO", "Á DON
// TOMÁS DE IRIARTE", "EL AUTOR Á SUS VERSOS", "Á ELISA"). The italics of the morals and of what a creature says lose
// their marks, and Distributed Proofreaders' -- is set as the dash it stands for ("--Doña Hormiga" → "—Doña
// Hormiga"). Three speeches the transcription opens with « and never closes are closed where they end (ERRATA: the
// stag's lament in "El Ciervo en la fuente", the farmer's reply in "El Labrador y la Providencia", the thief's words in
// "El Ladrón"). The print sets a fable's paragraphs apart by indenting their first lines, and only now and then by a
// blank line besides, so a fable's lines run on as one block: each keeps its line, with no blank line between them.
//
// Passages: groupVerses (scripts/lib/chunker.mjs, bound to Spanish) groups each fable's sentences, a sentence being
// the lines up to one that ends it, a few lines to a passage, and keeps going to the end of a sentence; a short fable
// is one passage, and a passage of a line or two that groupVerses leaves on its own (a closing moral) joins a
// neighbour (joinShort). A speech quoted in «» may run over several sentences, and where a passage cuts one it is
// closed and reopened (balanceAngles). Nothing is left out.
//
// Books and sections: the nine books as the print heads them ("Libro primero" to "Libro nono"), and in each its fables,
// labelled with their number in Arabic digits and their title, as the other Spanish works label a numbered piece with
// a title of its own ("FÁBULA PRIMERA" / "El Asno y el Cochino" → "1. El Asno y el Cochino"); the first of book VI,
// which the print also heads "PRÓLOGO", is "Prólogo. 1. El Pastor y el Filósofo".

import { endsSentence } from "../../lib/chunker.mjs";
import { scaled } from "../../lib/languages.mjs";
import { gutenbergText } from "./_gutenberg.mjs";

const GUTENBERG = 55206;
const SHA256 = "d8f4531bec5b34ddda39307392ddaefae758c72f1de1ce11561ae2be81ac91a2";

/** The nine books as the print heads them, and how many fables each has. */
const BOOKS = [
  ["PRIMERO", 20],
  ["SEGUNDO", 20],
  ["TERCERO", 15],
  ["CUARTO", 25],
  ["QUINTO", 25],
  ["SEXTO", 12],
  ["SÉPTIMO", 12],
  ["OCTAVO", 9],
  ["NONO", 19],
];
const BOOK = /^LIBRO ([A-ZÉ]+)$/;
const FABLE = /^FÁBULA ([IVXL]+|PRIMERA)\.?$/;
/**
 * Three speeches the transcription opens with « and never closes: [as it has them, with the » that ends the speech],
 * each found once (see the header).
 */
const ERRATA = [
  ["    No haber gloria cumplida en este mundo!\n", "    No haber gloria cumplida en este mundo!»\n"],
  ["    Quedar desnarigado, pero vivo.\n", "    Quedar desnarigado, pero vivo.»\n"],
  ["    No volveré al colmenar.--\n", "    No volveré al colmenar.--»\n"],
];
/** A dedication over a fable's verse: a line of capitals ("Á DON TOMÁS DE IRIARTE"). */
const DEDICATION = /^[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ .,]*$/;

const romanToInt = (roman) =>
  [...roman].reduceRight((sum, ch, i, all) => {
    const value = { I: 1, V: 5, X: 10, L: 50 }[ch];
    return value < ({ I: 1, V: 5, X: 10, L: 50 }[all[i + 1]] ?? 0) ? sum - value : sum + value;
  }, 0);

/** A line of the print as the passage shows it: no note call or italics, -- set as a dash, the indent gone. */
const clean = (line) =>
  line
    .replace(/\[\d+\]/g, "")
    .replace(/_/g, "")
    .replace(/--/g, "—")
    .replace(/\s+([,.;:!?»])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

/** The fables in order: [{ book, label, dedication, lines }], `dedication` null for a fable with none. */
export function parseFables(text) {
  const start = text.search(/^LIBRO PRIMERO$/m);
  const end = text.search(/^APÉNDICE$/m);
  if (start < 0 || end < start) throw new Error("fabulas-samaniego: the first book or the appendix was not found");
  const fables = [];
  let book = null;
  let fable = null;
  // Book VI opens with a fable the print heads "PRÓLOGO" as well.
  let prologue = false;
  const finish = () => {
    if (!fable) return;
    const lines = fable.raw.map((line) => line.trim()).filter((line) => line && line !== "[imagen]");
    const title = clean(lines.shift() ?? "").replace(/\.$/, "");
    if (!title || !/\p{Ll}/u.test(title)) throw new Error(`fabulas-samaniego: ${fable.book}, fábula ${fable.number} has no title`);
    const dedication = [];
    while (lines.length && DEDICATION.test(lines[0])) dedication.push(lines.shift());
    const verse = lines.map(clean);
    if (verse.length < 4 || verse.some((line) => !/\p{L}/u.test(line))) throw new Error(`fabulas-samaniego: "${title}" has ${verse.length} lines`);
    if (verse.some((line) => /[[\]_]/.test(line))) throw new Error(`fabulas-samaniego: a mark of the edition is left in "${title}"`);
    fables.push({ book: fable.book, label: `${fable.prologue ? "Prólogo. " : ""}${fable.number}. ${title}`, dedication: dedication.join(" ") || null, lines: verse });
    fable = null;
  };
  let body = text.slice(start, end);
  for (const [wrong, right] of ERRATA) {
    if (body.split(wrong).length !== 2) throw new Error(`fabulas-samaniego: erratum "${wrong.trim()}" not found once`);
    body = body.replace(wrong, right);
  }
  for (const line of body.split("\n")) {
    const bookMatch = BOOK.exec(line.trim());
    const fableMatch = FABLE.exec(line.trim());
    if (bookMatch) {
      finish();
      const at = BOOKS.findIndex(([name]) => name === bookMatch[1]);
      if (at !== new Set(fables.map((f) => f.book)).size) throw new Error(`fabulas-samaniego: "${line.trim()}" out of order`);
      book = `Libro ${bookMatch[1].toLowerCase()}`;
    } else if (fableMatch) {
      finish();
      if (!book) throw new Error("fabulas-samaniego: a fable before the first book");
      const roman = fableMatch[1] === "PRIMERA" ? "I" : fableMatch[1];
      const number = romanToInt(roman);
      const expected = fables.filter((f) => f.book === book).length + 1;
      if (number !== expected) throw new Error(`fabulas-samaniego: ${book}: fábula ${roman} where ${expected} was expected`);
      fable = { book, number, prologue, raw: [] };
      prologue = false;
    } else if (line.trim() === "PRÓLOGO") {
      finish();
      prologue = true;
    } else if (fable) {
      fable.raw.push(line);
    } else if (line.trim() && line.trim() !== "[imagen]") {
      throw new Error(`fabulas-samaniego: text outside a fable: "${line.trim()}"`);
    }
  }
  finish();
  BOOKS.forEach(([name, count]) => {
    const found = fables.filter((f) => f.book === `Libro ${name.toLowerCase()}`).length;
    if (found !== count) throw new Error(`fabulas-samaniego: Libro ${name.toLowerCase()} has ${found} fables, not ${count}`);
  });
  return fables;
}

/**
 * A fable's sentences, as verses for groupVerses: its lines up to each that ends a sentence, numbered by their first,
 * its dedication a line over the first.
 */
function sentences({ dedication, lines }) {
  const out = [];
  let run = dedication ? [dedication] : [];
  lines.forEach((line, i) => {
    run.push(line);
    if (endsSentence(line, "es") || i === lines.length - 1) {
      out.push({ verse: out.length + 1, text: run.join("\n") });
      run = [];
    }
  });
  return out;
}

/** A passage shorter than this joins a neighbour: a moral of one line, an aside (60 characters, scaled for Spanish). */
const SHORT = scaled(60, "es");
/** The longest a passage may grow by such a join: groupVerses' longest for a sentence (520, scaled). */
const JOINED_MAX = scaled(520, "es");

/**
 * A fable's passages with each shorter than SHORT joined to the one before it, or to the one after it where it comes
 * first or the one before has no room, as long as the two fit in JOINED_MAX: groupVerses keeps a closing moral of a
 * line on its own when the passage before is already full ("También hay para pícaros engaño.").
 */
function joinShort(passages) {
  const out = [];
  for (const passage of passages) {
    const last = out.at(-1);
    if (last !== undefined && (passage.length < SHORT || last.length < SHORT) && last.length + 1 + passage.length <= JOINED_MAX) out[out.length - 1] = `${last}\n${passage}`;
    else out.push(passage);
  }
  return out;
}

/**
 * A fable's passages with the «» of a quotation they cut paired: a passage that opens inside a quotation reopens it,
 * and one that ends inside closes it, as groupProse does with a quotation it cuts.
 */
export function balanceAngles(passages) {
  let depth = 0;
  return passages.map((passage) => {
    let text = "«".repeat(depth) + passage;
    for (const [mark] of passage.matchAll(/[«»]/g)) depth = Math.max(0, depth + (mark === "«" ? 1 : -1));
    text += "»".repeat(depth);
    return text;
  });
}

export default {
  id: "fabulas-samaniego",
  title: "Fábulas",
  englishTitle: "Fables",
  language: "es",
  author: "Félix María de Samaniego",
  category: "fairy-tales-kids",
  yearLabel: "1781–1784",
  description: "Desde la dedicatoria a los alumnos del Seminario Vascongado hasta la fábula del Elefante y los demás animales, las 157 fábulas de sus nueve libros.",
  // Lines of verse stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: "Libro primero",
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, { groupVerses }) =>
        parseFables(text).flatMap((fable) =>
          balanceAngles(joinShort(groupVerses(sentences(fable), { joiner: "\n" }).map((group) => group.text))).map((passage) => ({ book: fable.book, section: fable.label, text: passage })),
        ),
    },
  ],
};
