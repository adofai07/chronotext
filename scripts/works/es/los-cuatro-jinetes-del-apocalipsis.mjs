// Los cuatro jinetes del Apocalipsis, Vicente Blasco Ibáñez (Prometeo, Valencia, 1916): Project Gutenberg #24536.
//
// Source: the Gutenberg file of 6 February 2008 (https://www.gutenberg.org/ebooks/24536), transcribed by Chuck Greif
// and Distributed Proofreaders Europe from a Prometeo printing (Germanías, 53, Valencia; "84.000", "Copyright 1919,
// by V. Blasco Ibáñez"), read with scripts/works/es/_gutenberg.mjs and pinned by the SHA-256 of the file as fetchText
// returns it (SHA256 below). The transcribers kept the print's spelling ("La ortografía del original fue
// conservada"): the accented preposition á and conjunction ó, fué, dió. Blasco Ibáñez died in 1928.
//
// The whole novel is kept: its three parts of five chapters each, to the last chapter's end.
//
// Cleaning:
// - Left out: the transcribers' note, the title page, the index at the head of the book, and what follows the
//   last chapter, its "FIN" and the line dating the writing ("París.--Noviembre 1915. Febrero 1916."), which is not
//   the novel's text, as the Japanese stories leave out their closing dates.
// - Typography only: the transcription's -- is a dash (—), and italics lose their underscores.
// - The two French songs the crowds sing in the first days of the war (Primera parte, V; Segunda parte, I), set
//   indented, keep their lines (LINE, restored after grouping), and the paragraph after each starts a new line.
//
// Sections: each chapter by its part and its number in Arabic digits, with the title the book gives it, the two
// levels joined by " · " as the English works join them ("Primera parte · 1. En el jardín de la Capilla
// Expiatoria"): the numbers start again in each part.
//
// Grouping: each chapter with groupCut (scripts/works/es/_long-sentences.mjs), which cuts a sentence longer than a
// card at its clauses; a fragment too short for a card of its own joins the passage before it (`fragments:
// "before"`), and the module throws if anything is still left out.

import { cleanInline } from "../../lib/gutenberg.mjs";
import { gutenbergText } from "./_gutenberg.mjs";
import { groupCut } from "./_long-sentences.mjs";

const ID = 24536;
const SHA256 = "db2e7fc7f506a5e6fc1d7f924ee7a57c877c9f4d43650c0fdc51da4fd9d63ead";
const TITLE = "Los cuatro jinetes del Apocalipsis";

/**
 * Marks a line break until the passages are made (U+2063 INVISIBLE SEPARATOR, which is not whitespace): at the end
 * of each line of verse but the last, so that no sentence ends there, and at the start of a line set apart.
 */
export const LINE = "\u2063";

/** The three parts as the text heads them, with the titles of their chapters. */
export const PARTS = [
  [
    "Primera parte",
    ["En el jardín de la Capilla Expiatoria", "El centauro Madariaga", "La familia Desnoyers", "El primo de Berlín", "Donde aparecen los cuatro jinetes"],
  ],
  ["Segunda parte", ["Las envidias de don Marcelo", "Vida nueva", "La retirada", "Junto á la gruta sagrada", "La invasión"]],
  ["Tercera parte", ["Después del Marne", "En el estudio", "La guerra", "No hay quien le mate", "Campos de muerte"]],
];
const NUMERALS = ["I", "II", "III", "IV", "V"];

/** The section label of a chapter: its part, its number and its title ("Primera parte · 1. En el jardín…"). */
export const chapterLabel = (part, number, title) => `${part} · ${number}. ${title}`;

/**
 * The novel's chapters, [{ label, paragraphs }], from the Gutenberg text without its boilerplate. Throws when the
 * text is not laid out as checked.
 */
export function sections(text) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  // The book ends with the last chapter: "FIN", then the date of writing.
  const end = lines.lastIndexOf("FIN");
  if (end < 0 || lines.slice(end + 1).filter((line) => line.trim()).join() !== "París.--Noviembre 1915. Febrero 1916.") {
    throw new Error("los-cuatro-jinetes-del-apocalipsis: the novel no longer ends as checked");
  }
  // The index at the head lists the same headings; the text starts after it.
  let from = lines.findIndex((line, i) => line === "PRIMERA PARTE" && i > lines.indexOf("ÍNDICE") && lines.slice(i + 1, i + 4).includes("I"));
  const headed = (line, i) => lines[i - 1] === "" && lines[i + 1] === "";
  const chapters = [];
  for (const [part, titles] of PARTS) {
    const at = lines.findIndex((line, i) => i >= from && line === part.toUpperCase() && headed(line, i));
    if (at < 0) throw new Error(`los-cuatro-jinetes-del-apocalipsis: ${part} not found`);
    from = at + 1;
    titles.forEach((title, n) => {
      const numeral = lines.findIndex((line, i) => i >= from && line === NUMERALS[n] && headed(line, i));
      const heading = lines.findIndex((line, i) => i > numeral && line.trim());
      if (numeral < 0 || lines[heading] !== title) throw new Error(`los-cuatro-jinetes-del-apocalipsis: ${part} ${NUMERALS[n]} (${title}) not found`);
      chapters.push({ label: chapterLabel(part, n + 1, title), start: heading + 1, heading: numeral });
      from = heading + 1;
    });
  }
  return chapters.map(({ label, start }, c) => {
    // A part's heading closes the chapter before it.
    let stop = chapters[c + 1]?.heading ?? end;
    const partHeading = lines.findIndex((line, i) => i >= start && i < stop && /^(SEGUNDA|TERCERA) PARTE$/.test(line));
    if (partHeading >= 0) stop = partHeading;
    const blocks = lines.slice(start, stop).join("\n").split(/\n[ \t]*\n/).map((block) => block.split("\n").filter((line) => line.trim())).filter((block) => block.length);
    const paragraphs = [];
    let setApart = false;
    for (const block of blocks) {
      if (block.every((line) => /^ {4,}\S/.test(line))) {
        // A song keeps its lines.
        paragraphs.push(LINE + block.map((line) => cleanInline(line)).join(`${LINE} `));
        setApart = true;
      } else {
        if (block.some((line) => /^\s/.test(line))) throw new Error(`los-cuatro-jinetes-del-apocalipsis: an indented block in ${label}: ${block[0]}`);
        paragraphs.push((setApart ? LINE : "") + cleanInline(block.join(" ")));
        setApart = false;
      }
    }
    if (paragraphs.some((p) => /[[\]_*#]|--/.test(p))) throw new Error(`los-cuatro-jinetes-del-apocalipsis: markup left in ${label}`);
    return { label, paragraphs };
  });
}

/** A passage's line marks as line breaks (a quotation mark groupProse put before a mark stays in front). */
export const restoreLines = (text) =>
  text
    .replace(new RegExp(`^([«“"‘]*)${LINE} ?`), "$1")
    .replace(new RegExp(` ?([«“"‘]*)${LINE} ?`, "g"), "\n$1")
    .trim();

/** The novel's units, chapter by chapter; throws if any text is left out. */
export function buildUnits(text, helpers) {
  const parsed = sections(text);
  const quoteStyle = helpers.detectQuoteStyle(parsed.flatMap((s) => s.paragraphs).join(" "));
  const dropped = [];
  const units = parsed.flatMap(({ label, paragraphs }) =>
    helpers
      .renderUnits(groupCut(paragraphs, helpers, { quoteStyle, fragments: "before", onDrop: (t) => dropped.push(t) }), restoreLines)
      .map((unit) => ({ section: label, ...unit })),
  );
  if (dropped.length) throw new Error(`los-cuatro-jinetes-del-apocalipsis: ${dropped.length} passage(s) left out, e.g. ${dropped[0].slice(0, 60)}`);
  return units;
}

export default {
  id: "los-cuatro-jinetes-del-apocalipsis",
  title: TITLE,
  englishTitle: "The Four Horsemen of the Apocalypse",
  language: "es",
  author: "Vicente Blasco Ibáñez",
  category: "novels",
  yearLabel: "1916",
  description: "Desde la cita de Julio Desnoyers en la Capilla Expiatoria hasta su tumba en los campos del Marne, la Gran Guerra vista por una familia franco-argentina.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, ID, SHA256),
      units: (text, helpers) => {
        const units = buildUnits(text, helpers);
        console.log(`los-cuatro-jinetes-del-apocalipsis: ${units.length} passages`);
        return units;
      },
    },
  ],
};
