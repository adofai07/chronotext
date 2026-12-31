// Niebla (nivola), Miguel de Unamuno (Renacimiento, Madrid–Buenos Aires, 1914): Project Gutenberg #49836.
//
// Source: the Gutenberg file of 31 August 2015 (https://www.gutenberg.org/ebooks/49836), transcribed by Roberto
// Marabini, Ramon Pajares Box and Distributed Proofreaders from the 1914 Renacimiento printing, read with
// scripts/works/es/_gutenberg.mjs and pinned by the SHA-256 of the file as fetchText returns it (SHA256 below).
// The transcribers modernised the spelling but kept Unamuno's j for g (acojida, recojido) and his fué, corrected
// obvious misprints, and supplied one line missing from p. 268 from another edition; that is the text taken here.
// Unamuno died in 1936.
//
// The whole novel is kept: the Prólogo (signed by Víctor Goti, one of its characters), Unamuno's Post-prólogo, the
// 33 chapters and the closing Oración fúnebre por modo de epílogo, Orfeo's lament over his master.
//
// Cleaning:
// - Left out: the transcribers' note, the title pages, the half-title "NIEBLA" before chapter I and the index the
//   transcribers added at the end ("Se ha añadido al final del libro un Índice del que carece el original impreso").
//   Also the one footnote, Unamuno's "Historia que he contado en mi novela Amor y Pedagogía." after Don Avito tells
//   his son's story (XIII), with its call [1]: a passage is running text, and a note has no place in it.
// - Typography only: italics lose their underscores, and the signatures the transcription sets in capitals for the
//   print's small capitals are set in upper and lower case (SMALL_CAPS: "VÍCTOR GOTI." → "Víctor Goti."). The
//   one scene break (the asterisks in XXV, before the author's own aside) ends a passage.
// - Lines set apart keep a line of their own (LINE, restored after grouping): the verse the text quotes (Leopardi's
//   "ch’io eterno mi credea", Augusto's two hendecasyllables, the poem he writes while Eugenia plays), indented
//   four spaces and more, keeps its lines; the letters, telegram and signatures, indented two spaces, keep each of
//   their paragraphs on a line of its own (Augusto's letter to Eugenia, hers to him, his telegram to Unamuno); and
//   the paragraph after either starts a new line.
//
// Sections: "Prólogo", "Post-prólogo", the chapters by their numbers in Arabic digits ("1" to "33"), as the other
// languages cite a bare chapter number, and "Oración fúnebre por modo de epílogo", the closing heading's two lines
// as one.
//
// Grouping: each section, scene by scene, with groupCut (scripts/works/es/_long-sentences.mjs), which cuts a
// sentence longer than a card at its clauses; a fragment too short for a card of its own joins the passage before
// it (`fragments: "before"`), and the module throws if anything is still left out.

import { cleanInline } from "../../lib/gutenberg.mjs";
import { byScene } from "../../lib/scenes.mjs";
import { gutenbergText } from "./_gutenberg.mjs";
import { groupCut } from "./_long-sentences.mjs";

const ID = 49836;
const SHA256 = "b566d1ba8905f09e323b6e3e008372726d036aee0bb5d21aee2bba02b5ec4b4f";
const TITLE = "Niebla";

/**
 * Marks a line break until the passages are made (U+2063 INVISIBLE SEPARATOR, which is not whitespace): at the end
 * of each line of verse but the last, so that no sentence ends there, and at the start of a line set apart.
 */
export const LINE = "\u2063";
/** A scene break. */
const BREAK = Symbol("break");

/** The headings in order, as the text sets them (one line each, the last on two), with their section labels. */
const HEADINGS = [
  [["PRÓLOGO"], "Prólogo"],
  [["POST-PRÓLOGO"], "Post-prólogo"],
  ...["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI", "XXVII", "XXVIII", "XXIX", "XXX", "XXXI", "XXXII", "XXXIII"].map((numeral, i) => [[numeral], String(i + 1)]),
  [["ORACIÓN FÚNEBRE", "POR MODO DE EPÍLOGO"], "Oración fúnebre por modo de epílogo"],
];
/** The signatures the transcription sets in capitals for the print's small capitals. */
const SMALL_CAPS = [
  ["VÍCTOR GOTI.", "Víctor Goti."],
  ["M. DE U.", "M. de U."],
  ["AUGUSTO PÉREZ.»", "Augusto Pérez.»"],
];
/** Unamuno's footnote in XIII (its call [1] goes with cleanInline). */
const FOOTNOTE = "[1] Historia que he contado en mi novela _Amor y Pedagogía_.";

/** The section labels, in order. */
export const LABELS = HEADINGS.map(([, label]) => label);
/** The longest verse kept as one paragraph; a longer poem is cut at the end of a line that ends a sentence. */
const VERSE_MAX = 600;

/**
 * A poem's lines as one or more paragraphs of verse, each line but the last ending with LINE and each paragraph
 * starting with it. A poem longer than VERSE_MAX is cut at the ends of lines that end a sentence or a clause, into
 * pieces as even as those allow.
 */
function verseParagraphs(lines) {
  const render = (run) => LINE + run.join(`${LINE} `);
  const pieces = [];
  let run = [];
  const total = lines.join(" ").length;
  const goal = total / Math.ceil(total / VERSE_MAX);
  lines.forEach((line, i) => {
    run.push(line);
    const rest = lines.slice(i + 1).join(" ").length;
    if (rest > 0 && run.join(" ").length >= goal * 0.8 && /[.!?;:][»”’)]*$/.test(line) && rest + run.join(" ").length > VERSE_MAX) {
      pieces.push(render(run));
      run = [];
    }
  });
  if (run.length) pieces.push(render(run));
  if (pieces.some((piece) => piece.length > VERSE_MAX + 100)) throw new Error(`niebla: a poem has no line end to cut it at: ${lines[0]}`);
  return pieces;
}

/**
 * The novel's sections, [{ label, paragraphs, seams }], from the Gutenberg text without its boilerplate. Each
 * paragraph is a string or BREAK; a letter or a telegram, whose paragraphs the print sets indented with one opening
 * and one closing quotation mark, is one paragraph, so that groupProse reads its quotation as one, and `seams` lists
 * where its paragraphs meet ([the end of one, the start of the next]), for restoreSeams. Throws when the text is not
 * laid out as checked.
 */
export function sections(text) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const end = lines.indexOf("ÍNDICE");
  if (end < 0 || lines.indexOf("ÍNDICE", end + 1) >= 0) throw new Error("niebla: the transcribers' index is not where it was");
  // Each heading on lines of its own, after the one before it.
  let from = 0;
  const starts = HEADINGS.map(([heading]) => {
    const at = lines.findIndex((line, i) => i >= from && lines[i - 1] === "" && heading.every((part, k) => lines[i + 2 * k] === part && lines[i + 2 * k + 1] === ""));
    if (at < 0 || at >= end) throw new Error(`niebla: heading ${heading.join(" / ")} not found`);
    from = at + 2 * heading.length - 1;
    return [at, from + 1];
  });
  let footnotes = 0;
  const found = HEADINGS.map(([, label], h) => {
    let body = lines.slice(starts[h][1], starts[h + 1]?.[0] ?? end);
    // The half-title before chapter I.
    if (label === "Post-prólogo") {
      const half = body.lastIndexOf("NIEBLA");
      if (half < 0) throw new Error("niebla: the half-title before chapter I is missing");
      body = body.slice(0, half);
    }
    const blocks = body.join("\n").split(/\n[ \t]*\n/).map((block) => block.split("\n").filter((line) => line.trim())).filter((block) => block.length);
    const paragraphs = [];
    const seams = [];
    /** The paragraphs of the letter being read (indented two spaces), joined once it ends. */
    let letter = [];
    let setApart = false;
    const endLetter = () => {
      if (!letter.length) return;
      // A seam is the last word of one paragraph and the first of the next, which no passage boundary splits (the
      // section checks that each is found once in its text).
      for (let i = 1; i < letter.length; i++) seams.push([/\S+$/.exec(letter[i - 1])[0], /^\S+/.exec(letter[i])[0]]);
      paragraphs.push(LINE + letter.join(" "));
      letter = [];
      setApart = true;
    };
    for (const block of blocks) {
      if (block.length === 1 && block[0].trim() === FOOTNOTE) {
        footnotes++;
        continue;
      }
      const indent = Math.min(...block.map((line) => /^ */.exec(line)[0].length));
      if (indent === 2) {
        // A letter's paragraph, a telegram's line or a signature.
        let paragraph = cleanInline(block.join(" "));
        for (const [caps, set] of SMALL_CAPS) if (paragraph === caps) paragraph = set;
        letter.push(paragraph);
        continue;
      }
      endLetter();
      if (block.length === 1 && /^\s*(\*\s*){3,}$/.test(block[0])) {
        paragraphs.push(BREAK);
        setApart = false;
      } else if (indent >= 4) {
        // Verse keeps its lines.
        paragraphs.push(...verseParagraphs(block.map((line) => cleanInline(line))));
        setApart = true;
      } else {
        paragraphs.push((setApart ? LINE : "") + cleanInline(block.join(" ")));
        setApart = false;
      }
    }
    endLetter();
    const whole = paragraphs.filter((p) => p !== BREAK).join(" ");
    for (const [tail, head] of seams) if (whole.split(`${tail} ${head}`).length !== 2) throw new Error(`niebla: the seam "${tail} ${head}" is not unique in ${label}`);
    return { label, paragraphs, seams };
  });
  if (footnotes !== 1) throw new Error(`niebla: expected Unamuno's one footnote, found ${footnotes}`);
  const all = found.flatMap((s) => s.paragraphs).filter((p) => p !== BREAK);
  if (all.some((p) => /\[|\]|_|--|[A-ZÁÉÍÓÚÑ]{2,}[ .]+[A-ZÁÉÍÓÚÑ]{2,}/.test(p))) throw new Error("niebla: markup or capitals left in the text");
  return found;
}

/** A passage's line marks as line breaks (a quotation mark groupProse put before a mark stays in front). */
export const restoreLines = (text) =>
  text
    .replace(new RegExp(`^([«“"‘]*)${LINE} ?`), "$1")
    .replace(new RegExp(` ?([«“"‘]*)${LINE} ?`, "g"), "\n$1")
    .trim();

/** A passage with a line break where two paragraphs of a letter meet in it (`seams`, from sections). */
export const restoreSeams = (text, seams) => seams.reduce((t, [tail, head]) => t.replace(`${tail} ${head}`, `${tail}\n${head}`), text);

/** The paragraphs of a section split at its scene breaks. */
const scenes = (paragraphs) =>
  paragraphs.reduce((runs, p) => (p === BREAK ? runs.push([]) : runs.at(-1).push(p), runs), [[]]).filter((run) => run.length);

/**
 * The novel's units, section by section and scene by scene, the first passage of each scene after the first opening
 * after a hard break (byScene); throws if any text is left out.
 */
export function buildUnits(text, helpers) {
  const parsed = sections(text);
  const quoteStyle = helpers.detectQuoteStyle(parsed.flatMap((s) => s.paragraphs).filter((p) => p !== BREAK).join(" "));
  const dropped = [];
  const units = parsed.flatMap(({ label, paragraphs, seams }) =>
    byScene(scenes(paragraphs), (scene) =>
      helpers
        .renderUnits(groupCut(scene, helpers, { quoteStyle, fragments: "before", onDrop: (t) => dropped.push(t), marks: true }), (t) => restoreLines(restoreSeams(t, seams)))
        .map((unit) => ({ section: label, ...unit })),
    ),
  );
  if (dropped.length) throw new Error(`niebla: ${dropped.length} passage(s) left out, e.g. ${dropped[0].slice(0, 60)}`);
  return units;
}

export default {
  id: "niebla",
  title: TITLE,
  englishTitle: "Mist",
  language: "es",
  author: "Miguel de Unamuno",
  category: "novels",
  yearLabel: "1914",
  description: "Desde el prólogo de Víctor Goti hasta la oración fúnebre del perro Orfeo, la nivola de Augusto Pérez, el personaje que se rebela contra su autor.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, ID, SHA256),
      units: (text, helpers) => {
        const units = buildUnits(text, helpers);
        console.log(`niebla: ${units.length} passages`);
        return units;
      },
    },
  ],
};
