// Martín Fierro, José Hernández (1834–1886): El gaucho Martín Fierro (Buenos Aires, Imprenta de La Pampa, 1872) and
// La vuelta de Martín Fierro (Buenos Aires, Librería del Plata, 1879), the gaucho's song in sextains, as two books.
// Its year gives both, "1872 / 1879", as don-quijote gives its two parts': each was printed on its own.
//
// Source: Project Gutenberg #14765 (El gaucho Martín Fierro, released 23 January 2005) and #15066 (La vuelta de
// Martín Fierro, released 15 February 2005), each pinned by the SHA-256 of the file as the build's fetchText returns
// it and read with scripts/works/es/_gutenberg.mjs. Both are La Biblioteca Digital Argentina's texts of the first
// printings, formatted by Mariano Cecowski Palacio, in Hernández's gaucho spelling (naides, ansí, dende, juerza); the
// ida sets the accents as they are written today (fue, dio), and the vuelta keeps some of its printing's (tambien,
// ningun).
//
// Scope: El gaucho Martín Fierro's thirteen cantos, from "Aquí me pongo a cantar / Al compás de la vigüela" to "MALES
// QUE CONOCEN TODOS, / PERO QUE NAIDES CONTÓ.", and La vuelta's thirty-three, from "Atención pido al silencio / y
// silencio a la atención" to "no es para mal de ninguno / sino para bien de todos.". Left out: the title pages,
// Hernández's prose around the poem (his letter to José Zoilo Miguens before the ida, and "Cuatro palabras de
// conversación con los lectores" before the vuelta, on its printing, its illustrations and the press), the vuelta's
// "FIN", and the numbers the transcription sets over each stanza (1 to 395 in the ida, 396 to 1193 in the vuelta),
// which the module checks against the order they run in, so that no stanza is missing or repeated: the transcription
// sets the ida's stanzas 362 and 363 after 358, before 359 to 361, an order kept here, and numbers the vuelta's 638 as
// 538. The titles the transcription gives the ida's cantos after their numbers ("I - Cantor y Gaucho.") are not in its
// first printing, which numbers them, and are left out with the numbers.
//
// Kept: the headings the vuelta sets over a stanza, which name who sings it: "MARTÍN FIERRO" at its start and through
// the payada, "EL MORENO", "EL HIJO MAYOR DE MARTÍN FIERRO" with "LA PENITENCIARIA", "EL HIJO SEGUNDO DE MARTÍN
// FIERRO", "PICARDÍA", and "A OTRO" over each of the Comendante's reproaches as he sends the men to the frontier in
// Picardía's tale, each a line over the stanza it heads. Typography: the transcription's hyphen standing for a dash is
// set as the dash ("-se entiende, de puro vicio-" → "—se entiende, de puro vicio—"), but not inside a word, where
// Hernández spells a word out syllable by syllable ("va-ca-yendo gente al baile", "po-r-rudo") or writes a cry
// ("Ioká-ioká"); "!" for the ¡ that opens a cry is set as ¡ ("!Negra linda!" → "¡Negra linda!"); and where the
// transcription opens a stanza in lower case ("tuve en mi pago en un tiempo"), it opens with a capital, as the printing
// opens every stanza and every line. One word the transcription drops is put back (`errata` in BOOKS): the "Hermanos"
// of "y que los tratan de Hermanos / cuando se van por su gusto" (the ida's stanza 375), which the editions read and
// the print sets apart, and without which the line falls three syllables short of its eight.
//
// Passages: each stanza keeps its lines ("\n") and stanzas are set apart as the print sets them ("\n\n"; the work's
// joiner too, so that where the boundary review joins two passages their stanzas stay apart). groupVerses
// (scripts/lib/chunker.mjs, bound to Spanish) groups the stanzas of a canto: a passage is a stanza, or two or three
// where a sentence runs on from one to the next or a stanza is short, and keeps going to the end of a sentence. Four of
// the vuelta's cantos (XI, XX, XXIX, XXXI) are wholly or partly in romance, a run of 30 to 150 lines the transcription
// numbers as one stanza (ROMANCE): its lines are grouped by sentences, a passage of them running on line by line. A
// speech in "" that a passage cuts is closed and reopened (balanceStraight). No passage runs over the rows of asterisks
// with which the print breaks the vuelta's cantos IX (once) and XII (twice). Nothing is left out.
//
// Sections: the cantos, numbered as the print numbers them, in Arabic figures as bare numbers are labelled in the
// other languages: "1" to "13" in El gaucho Martín Fierro, "1" to "33" in La vuelta de Martín Fierro.

import { endsSentence } from "../../lib/chunker.mjs";
import { byScene } from "../../lib/scenes.mjs";
import { gutenbergText } from "./_gutenberg.mjs";

/** The two books: their Gutenberg files, where the poem starts, how a canto is headed, and their stanzas. */
export const BOOKS = [
  {
    title: "El gaucho Martín Fierro",
    gutenberg: 14765,
    sha256: "5c5e06392f16923b673787c9d2befec093daadf7d0c1e72329543af54d24df26",
    start: /^I - Cantor y Gaucho\.$/m,
    end: null,
    canto: /^([IVXL]+)(?: - |\. ).+$/,
    cantos: 13,
    stanzas: [1, 395],
    // The transcription sets stanzas 362 and 363 after 358, before 359 to 361; its order is kept.
    moved: { after: 358, numbers: [362, 363] },
    // [as the transcription has it, as the print reads], each found once (see the header).
    errata: [["y que los tratan de\ncuando se van por su gusto.", "y que los tratan de Hermanos\ncuando se van por su gusto."]],
  },
  {
    title: "La vuelta de Martín Fierro",
    gutenberg: 15066,
    sha256: "9f28e02fd61ef9587239302ec25dd01c19bffe0b0145a29b8787fd45f9485f03",
    start: /^I\n\nMARTÍN FIERRO$/m,
    end: /^FIN$/m,
    canto: /^([IVXL]+)$/,
    cantos: 33,
    stanzas: [396, 1193],
    // The stanza after 637 is numbered 538, for 638.
    misnumbered: { after: 637, printed: 538 },
  },
];
/** A heading the vuelta sets over a stanza: a line of capitals ("MARTÍN FIERRO", "A OTRO"). */
const HEADING = /^[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ ]*$/;
/**
 * The most lines a stanza has (a sextain or a décima, with the headings over it); a stanza with more is a run of verse in
 * romance, which the print numbers as one stanza: the vuelta's stanzas 655, 855, 1038 and 1143, of 30 to 150 lines.
 */
const ROMANCE = 12;
/** A row of asterisks, where the print breaks a canto. */
const BREAK = /^\*(?:\s+\*)+$/;
/** The stanza's number, on a line of its own over it. */
const NUMBER = /^\d+$/;

const romanToInt = (roman) => [...roman].reduceRight((sum, ch, i, all) => {
  const value = { I: 1, V: 5, X: 10, L: 50 }[ch];
  return value < ({ I: 1, V: 5, X: 10, L: 50 }[all[i + 1]] ?? 0) ? sum - value : sum + value;
}, 0);

/** A line of the poem with the typography the header describes. */
const verseLine = (line) =>
  line
    .trim()
    .replace(/(?<=\p{L})-(?=\p{L})/gu, "\uE013")
    .replace(/-/g, "—")
    .replace(/\uE013/g, "-")
    .replace(/decía-y apunto/, "decía—y apunto")
    .replace(/(^|[\s(—])!(?=\p{L})/gu, "$1¡");

/** The stanza numbers of a book in the order its transcription sets them (see BOOKS). */
function stanzaOrder({ stanzas: [first, last], moved }) {
  const numbers = Array.from({ length: last - first + 1 }, (_, i) => first + i).filter((n) => !moved?.numbers.includes(n));
  if (moved) numbers.splice(numbers.indexOf(moved.after) + 1, 0, ...moved.numbers);
  return numbers;
}

/**
 * One book's cantos: [{ label, runs: [[{ number, text }]] }], the stanzas of each run between the canto's breaks, the
 * headings over a stanza its first lines.
 */
export function parseCantos(text, book) {
  const start = text.search(book.start);
  const end = book.end ? text.search(book.end) : text.length;
  if (start < 0 || end < start) throw new Error(`martin-fierro: the start or the end of ${book.title} was not found`);
  const order = stanzaOrder(book);
  let body = text.slice(start, end);
  for (const [wrong, right] of book.errata ?? []) {
    if (body.split(wrong).length !== 2) throw new Error(`martin-fierro: ${book.title}: erratum "${wrong}" not found once`);
    body = body.replace(wrong, right);
  }
  const cantos = [];
  let headings = [];
  let read = 0;
  // A stanza's number is sometimes set apart from it by a blank line: it waits for the stanza.
  let number = null;
  for (const block of body.split(/\n(?:[ \t]*\n)+/)) {
    const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
    if (!lines.length) continue;
    if (lines.length === 1 && NUMBER.test(lines[0])) {
      if (number) throw new Error(`martin-fierro: ${book.title}: stanza ${number} has no lines`);
      number = lines[0];
      continue;
    }
    if (number) {
      lines.unshift(number);
      number = null;
    }
    const cantoMatch = lines.length === 1 ? book.canto.exec(lines[0]) : null;
    if (cantoMatch) {
      const number = romanToInt(cantoMatch[1]);
      if (number !== cantos.length + 1) throw new Error(`martin-fierro: ${book.title}: canto ${cantoMatch[1]} after ${cantos.length}`);
      cantos.push({ label: String(number), runs: [[]] });
      continue;
    }
    // A row of asterisks, where the print breaks a canto: no passage runs over it.
    if (lines.length === 1 && BREAK.test(lines[0])) {
      if (!cantos.length) throw new Error(`martin-fierro: ${book.title}: a break before the first canto`);
      cantos.at(-1).runs.push([]);
      continue;
    }
    // Headings on lines of their own, or over the stanza's number in its block.
    while (lines.length && HEADING.test(lines[0])) headings.push(lines.shift());
    if (!lines.length) continue;
    if (!NUMBER.test(lines[0])) throw new Error(`martin-fierro: ${book.title}: a stanza without its number: "${lines[0]}"`);
    if (!cantos.length) throw new Error(`martin-fierro: ${book.title}: stanza ${lines[0]} before the first canto`);
    // Some stanzas follow the one before with no blank line between them: each starts at its number.
    const stanzas = [];
    for (const line of lines) {
      if (NUMBER.test(line)) stanzas.push({ number: Number(line), lines: [] });
      else stanzas.at(-1).lines.push(verseLine(line));
    }
    for (const stanza of stanzas) {
      const { lines: verse } = stanza;
      const n = book.misnumbered && stanza.number === book.misnumbered.printed && order[read - 1] === book.misnumbered.after ? book.misnumbered.after + 1 : stanza.number;
      if (n !== order[read]) throw new Error(`martin-fierro: ${book.title}: stanza ${n} where ${order[read]} was expected`);
      read++;
      if (verse.length < 4 || verse.some((line) => !/\p{L}/u.test(line))) throw new Error(`martin-fierro: ${book.title}: stanza ${n} is "${verse.join(" / ")}"`);
      // The print opens every stanza with a capital, as it does every line; the transcription sometimes does not.
      verse[0] = verse[0].replace(/^([¡¿"(—]*)(\p{Ll})/u, (_, marks, letter) => `${marks}${letter.toUpperCase()}`);
      cantos.at(-1).runs.at(-1).push({ number: n, text: [...headings, ...verse].join("\n") });
      headings = [];
    }
  }
  if (headings.length) throw new Error(`martin-fierro: ${book.title}: headings with no stanza after them: ${headings.join(", ")}`);
  if (cantos.length !== book.cantos) throw new Error(`martin-fierro: ${book.title} has ${cantos.length} cantos, not ${book.cantos}`);
  if (read !== order.length) throw new Error(`martin-fierro: ${book.title} has ${read} stanzas, not ${order.length}`);
  if (cantos.some((canto) => canto.runs.some((run) => !run.length))) throw new Error(`martin-fierro: ${book.title} has a canto or a break with no stanzas`);
  return cantos;
}

/**
 * The sentences of a stanza in romance, a canto's run of lines numbered as one stanza: its lines up to each that ends
 * a sentence, as verses for groupVerses, numbered by their first line.
 */
function romanceSentences(stanza) {
  const sentences = [];
  let lines = [];
  stanza.text.split("\n").forEach((line, i) => {
    lines.push(line);
    if (endsSentence(line, "es") && !HEADING.test(line)) {
      sentences.push({ verse: i + 1, text: lines.join("\n") });
      lines = [];
    }
  });
  if (lines.length) sentences.push({ verse: stanza.text.split("\n").length, text: lines.join("\n") });
  return sentences;
}

/**
 * A run of a canto's stanzas as units: the stanzas grouped by groupVerses, set apart in a passage as the print sets
 * them; a stanza in romance (ROMANCE) grouped by its sentences, its lines running on, so that where two of its passages
 * are joined, they join on a line ("\n", their `joinBefore`), as their lines do.
 */
function runUnits(run, groupVerses) {
  const units = [];
  let stanzas = [];
  const flush = () => {
    units.push(...groupVerses(stanzas.map(({ number, text }) => ({ verse: number, text })), { joiner: "\n\n" }).map(({ text }) => ({ text })));
    stanzas = [];
  };
  for (const stanza of run) {
    if (stanza.text.split("\n").length <= ROMANCE) {
      stanzas.push(stanza);
      continue;
    }
    if (stanzas.length) flush();
    units.push(...groupVerses(romanceSentences(stanza), { joiner: "\n" }).map(({ text }, i) => ({ text, ...(i ? { joinBefore: "\n" } : {}) })));
  }
  if (stanzas.length) flush();
  const texts = balanceStraight(units.map((unit) => unit.text));
  return units.map((unit, i) => ({ ...unit, text: texts[i] }));
}

/**
 * A run's passages with the straight quotation marks of a speech they cut paired: the transcription sets speech in "",
 * and a speech may run from one stanza into the next ("me dijo: "No, mi saber / … / no triunfará esa mujer. // …").
 * A passage that opens inside a speech reopens it, and one that ends inside closes it, as groupProse does with a
 * quotation it cuts. The marks of a run alternate, opening and closing.
 */
export function balanceStraight(passages) {
  let open = false;
  return passages.map((passage) => {
    let text = open ? `"${passage}` : passage;
    if ((passage.match(/"/g) ?? []).length % 2) open = !open;
    if (open) text += '"';
    return text;
  });
}

export default {
  id: "martin-fierro",
  title: "Martín Fierro",
  englishTitle: "The Gaucho Martín Fierro",
  language: "es",
  author: "José Hernández",
  category: "plays-epics",
  yearLabel: "1872 / 1879",
  description: "Desde «Aquí me pongo a cantar» hasta los consejos a sus hijos y el adiós del cantor, El gaucho Martín Fierro y La vuelta de Martín Fierro enteros.",
  // Stanzas stay apart when passages are joined.
  joiner: "\n\n",
  books: BOOKS.map((book) => ({
    title: book.title,
    load: (helpers) => gutenbergText(helpers, book.gutenberg, book.sha256),
    // Run by run: the first passage after a canto's row of asterisks opens after a hard break (byScene).
    units: (text, { groupVerses }) => parseCantos(text, book).flatMap((canto) => byScene(canto.runs, (run) => runUnits(run, groupVerses)).map((unit) => ({ section: canto.label, ...unit }))),
  })),
};
