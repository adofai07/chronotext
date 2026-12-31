// Facundo: Civilización y barbarie: Domingo Faustino Sarmiento's life of the caudillo Juan Facundo Quiroga, written in
// exile in Chile and first published as a serial in El Progreso of Santiago and as a book in 1845 (Civilización i
// barbarie: Vida de Juan Facundo Quiroga), the land and its people read as the ground of Argentina's struggle between
// the cities and the pampa, and of Rosas' rule.
//
// Source: Project Gutenberg #33267, read with gutenbergText (scripts/works/es/_gutenberg.mjs), which checks the file's
// SHA-256 (SHA256) and strips Gutenberg's header and licence. The printing is the Biblioteca Argentina's, no. 12,
// directed by Ricardo Rojas (Buenos Aires, Librería «La Facultad» de Juan Roldán, 1921), whose text follows the Obras
// completas, that is the first edition's with the spelling Sarmiento later accepted (its accents: fué, dió), which
// stays as it is. It is complete: the three parts, fifteen chapters, and the Apéndice Rojas assembled from the earlier
// editions, Quiroga's proclamations with Sarmiento's introduction to them and Sarmiento's own pages on the book: the
// letter to Callandrelli (1881), the Advertencia (1845), the "On ne tue point les idées" that opened the first edition,
// the Introducción of 1845 ("¡Sombra terrible de Facundo…!") and the carta-prólogo to Valentín Alsina of 1851. They are
// kept in the order the printing gives them, so the Introducción comes in the Apéndice, not before the first chapter.
//
// Left out, as not the work (scripts/works/README.md: only the work itself): the portrait and its caption, the title
// page, Rojas' biography, bibliography and iconography of Sarmiento, his Noticia preliminar and its notes (1–16), his
// Introducción al Apéndice ("Hemos dividido este Apéndice en dos partes…", signed R. R.), the headings of the Apéndice's
// parts (which its sections name), the chapter headings (which the sections name, below), the index, and the
// transcriber's note.
//
// Notes: the 25 notes on the text (17–41) are collected at the end of the file and called by number. Kept, each as a
// paragraph of its own after the paragraph that calls it, are the thirteen that are Sarmiento's and read as his text
// (KEPT_NOTES): his first-hand additions and corrections ("Después de escrito lo que precede, he recibido de persona
// fidedigna…"), the comparison of the gauchos with the Arabs, the decree from the San Juan register, the frontier after
// Rosas' southern expedition. Left out, with their calls: the bare references (the sources of quotations and
// epigraphs: "Life of Napoleon Buonaparte; tomo II, cap. I.", "ECHEVERRÍA, La Cautiva.", "Histoire de Venise…"), the
// glosses of a word or name ("Frase vulgar tomada del modo de lavar…", "El doctor don Manuel Ignacio Castro Barros,
// canónigo…"), the cross-reference to his Educación popular with the editor's reference added to it, and the two
// editors' notes (40, signed "El Editor de las OBRAS COMPLETAS", and 41). The editor's tag on six of the kept notes
// ("(Nota de la edición de 1851.)") goes too.
//
// Typography and layout, as the decisions for the Spanish works have it: the Distributed Proofreaders' double hyphens
// become dashes, Gutenberg's _italics_ and =bold= lose their marks, and the transcriber's "[** Symbol: pointing
// finger]", the printer's pointing hand before Quiroga's "Temblad", goes. The lines a page sets apart keep their lines
// (LINE, a line break once the passages are grouped): the two poems quoted in Part One ("Gira en vano, reconcentra…",
// "De las entrañas de América…"), the attribution under each epigraph ("HEAD.", "SHAKESPEARE."), the headings,
// salutations, signatures and datelines of the proclamations and letters, and Sarmiento's table of the provinces in
// 1822 ("REPÚBLICA ARGENTINA / REGIÓN DE LOS ANDES / …"), whose brace grouping Entre Ríos, Santa Fe and Córdoba under
// López becomes one line, "Entre Ríos. Santa Fe. Córdoba.—López.", as Buenos Aires and Rosas are set. The epigraphs,
// set as narrow blocks, are prose, and their lines join with spaces; so do the lines of Lavalle's letter. The text
// after an epigraph opens a line under its attribution, and a poem a line after the words that introduce it, as do
// the anagram's word and the words Sarmiento wrote on the wall at Zonda ("On ne tue point les idées."). Córdoba's
// anagram is a figure, the word CLAMOR set over the names read down from its letters (Concha, Liniers, Allende,
// Moreno, Orellana, Rodríguez), which a line of text cannot hold: only its word, CLAMOR, is kept.
//
// Sections: the chapters as the book's index titles them, "Parte primera · 1. Aspecto físico de la República
// Argentina y caracteres, hábitos e ideas que engendra" (CHAPTERS; the heading over each chapter is checked against
// it), as fortunata-y-jacinta labels its chapters; the Apéndice's documents by its parts as the index names them and
// their numbers, "Apéndice · Documentos de Quiroga · 2", "Apéndice · Documentos del autor sobre el «Facundo» · 4".
//
// Grouping: groupCut (scripts/works/es/_long-sentences.mjs) per section, which cuts each sentence longer than a card
// at its clauses, and at a comma where no ; or : will do, then groups as groupProse does. Nothing may be left out: a
// passage groupProse would drop stops the build, and every word is checked to arrive.

import { keepMarks } from "../../lib/chunker.mjs";
import { romanToInt } from "../../lib/parsers.mjs";
import { gutenbergText } from "./_gutenberg.mjs";
import { groupCut } from "./_long-sentences.mjs";

const ID = "facundo";
const GUTENBERG = 33267;
const SHA256 = "a8bdb5df3a9e28179f1bdf434849061b64bc8927b2fca29977d1a60f02931fa8";
/** U+E000 (private use): a line break between lines a page sets apart, while the text is grouped. */
export const LINE = "\uE000";
/** U+E002 (private use): a space no sentence end may follow, while the text is grouped (the table's brace line). */
export const SPACE = "\uE002";

/** The fifteen chapters: [part, number, title as the index prints it, heading as the chapter prints it]. */
export const CHAPTERS = [
  ["Parte primera", 1, "Aspecto físico de la República Argentina y caracteres, hábitos e ideas que engendra", "ASPECTO FÍSICO DE LA REPÚBLICA ARGENTINA, Y CARACTERES, HÁBITOS E IDEAS QUE ENGENDRA"],
  ["Parte primera", 2, "Originalidad y caracteres argentinos.—El rastreador.—El baqueano.—El gaucho malo.—El cantor", "ORIGINALIDAD Y CARACTERES ARGENTINOS.—EL RASTREADOR.—EL BAQUEANO.—EL GAUCHO MALO.—EL CANTOR"],
  ["Parte primera", 3, "Asociación.—La pulpería", "ASOCIACIÓN.—LA PULPERÍA"],
  ["Parte primera", 4, "Revolución de 1810", "REVOLUCIÓN DE 1810"],
  ["Parte segunda", 1, "Infancia y juventud de Juan Facundo Quiroga", "INFANCIA Y JUVENTUD DE JUAN FACUNDO QUIROGA"],
  ["Parte segunda", 2, "La Rioja.—El comandante de campaña", "LA RIOJA.—EL COMANDANTE DE CAMPAÑA"],
  ["Parte segunda", 3, "Sociabilidad.—Córdoba.—Buenos Aires (1825)", "SOCIABILIDAD.—CÓRDOBA.—BUENOS AIRES."],
  ["Parte segunda", 4, "Ensayos.—Acciones del Tala y del Rincón", "ENSAYOS.—ACCIONES DEL TALA Y DEL RINCÓN"],
  ["Parte segunda", 5, "Guerra social.—La Tablada", "GUERRA SOCIAL.—LA TABLADA"],
  ["Parte segunda", 6, "Guerra social.—Oncativo", "GUERRA SOCIAL.—ONCATIVO."],
  ["Parte segunda", 7, "Guerra social.—Chacón", "GUERRA SOCIAL.—CHACÓN"],
  ["Parte segunda", 8, "Guerra social.—Ciudadela", "GUERRA SOCIAL.—CIUDADELA."],
  ["Parte segunda", 9, "Barranca-Yaco", "BARRANCA-YACO"],
  ["Parte tercera", 1, "Gobierno unitario", "GOBIERNO UNITARIO"],
  ["Parte tercera", 2, "Presente y porvenir", "PRESENTE Y PORVENIR"],
];
/** The Apéndice's two parts as the index names them, with the heading each opens with and how many documents it has. */
const APPENDIX = [
  { part: "PARTE PRIMERA", heading: "DOCUMENTOS DE JUAN FACUNDO QUIROGA", name: "Documentos de Quiroga", documents: 4 },
  { part: "PARTE SEGUNDA", heading: "DOCUMENTOS DEL AUTOR SOBRE EL «FACUNDO»", name: "Documentos del autor sobre el «Facundo»", documents: 5 },
];
/** Rojas' introduction to the Apéndice: its heading, its one paragraph's opening and its signature. */
const ROJAS_INTRODUCTION = ["INTRODUCCIÓN AL APÉNDICE", "Hemos dividido este Apéndice en dos partes", "R. R."];

/** The notes kept: Sarmiento's own, that read as his text (see the header). */
export const KEPT_NOTES = [18, 19, 22, 25, 26, 27, 28, 29, 30, 31, 34, 35, 36];
/** The notes left out: references (17, 20, 21, 37–39), glosses (23, 32, 33), a cross-reference (24), the editors' (40, 41). */
export const DROPPED_NOTES = [17, 20, 21, 23, 24, 32, 33, 37, 38, 39, 40, 41];

/** Lines set apart that open what follows them (headings, salutations), by their text once cleaned. */
const HEAD_LINES = [
  "PROCLAMA",
  "EL GENERAL QUIROGA",
  "A LOS HABITANTES DE LAS PROVINCIAS INTERIORES DE LA REPÚBLICA ARGENTINA",
  "EL GENERAL DE LA DIVISIÓN DE LOS ANDES A TODOS LOS HABITANTES DE LAS PROVINCIAS DE CUYO",
  "CARTA AL PROFESOR DON MATÍAS CALLANDRELLI, AUTOR DE UN DICCIONARIO ETIMOLÓGICO DE LA LENGUA CASTELLANA",
  "Mi estimado señor:",
  "JUAN FACUNDO QUIROGA",
  "ADVERTENCIA DEL AUTOR",
  "INTRODUCCIÓN A LA EDICIÓN DE 1845",
  "CARTA-PRÓLOGO DE LA EDICIÓN DE 1851",
  "Señor don Valentín Alsina:",
];
/** Lines set apart that close what comes before them (signatures, datelines, the attributions of epigraphs). */
const TAIL_LINES = [
  "D. F. SARMIENTO.",
  "Buenos Aires, agosto 12 de 1881.",
  "1845",
  "DOMINGO F. SARMIENTO.",
  "Yungay, 7 de abril de 1851.",
  "FORTOUL.",
  // Sarmiento's own rendering of Fortoul's line, set under it.
  "A los hombres se les degüella; a las ideas, no.",
];
/** The lines of TAIL_LINES that close an epigraph (the others close a letter): the text goes on under them. */
const EPIGRAPH_LINES = ["FORTOUL.", "A los hombres se les degüella; a las ideas, no."];
/** An epigraph's attribution, a block of its own under it: a name in capitals, and the work in italics. */
const ATTRIBUTION = /^[A-ZÁÉÍÓÚÜÑ'´.,\- ]+(?: _[^_]+_\.?)?$/;
/** The poems quoted as verse, by their first line: their lines stay apart, and the first opens a line after the text. */
const VERSE = ["«Gira en vano, reconcentra", "«De las entrañas de América"];
/** The words Sarmiento wrote on the wall at Zonda, a line of their own after the sentence that introduces them. */
const INSCRIPTION = "On ne tue point les idées.";
/** The anagram's first line and the word it is kept as. */
const ANAGRAM = ["=C  L  A  M  O  R=", "CLAMOR"];
/** The table of the provinces: its heading, and its brace, set as one line. */
const TABLE = "REPÚBLICA ARGENTINA";
const BRACE = [/^Entre Ríos\. +\}\nSanta Fe\. +\} López\.\nCórdoba\. +\}$/, ["Entre Ríos.", "Santa Fe.", "Córdoba.—López."].join(SPACE)];

/** Inline typography: the double hyphens, italics and bold, the transcriber's pointing hand. */
const inline = (text) =>
  text
    .replace(/--/g, "—")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/=([^=]+)=/g, "$1")
    .replace(/\[\*\* Symbol: pointing finger\] /g, "");

/**
 * The notes collected after FOOTNOTES:, as a Map of number → paragraphs (each cleaned as the text is), the editor's tag
 * on a note ("(Nota de la edición de 1851.)") left out.
 */
export function parseNotes(text) {
  const notes = new Map();
  for (const block of text.split(/\n\s*\n/)) {
    const lines = block.replace(/^\n+|\n+$/g, "");
    if (!lines.trim()) continue;
    const m = /^\[(\d+)\] ([\s\S]*)$/.exec(lines);
    const paragraph = inline((m ? m[2] : lines).replace(/\s*\n\s*/g, " ").trim());
    if (m) notes.set(Number(m[1]), [paragraph]);
    else if (notes.size) notes.get([...notes.keys()].at(-1)).push(paragraph);
  }
  for (const [n, paragraphs] of notes) {
    const last = paragraphs.length - 1;
    paragraphs[last] = paragraphs[last].replace(/\s*(?:—)?\(Nota de la edición de \d{4}\.\)$/, "");
  }
  return notes;
}

/**
 * The work as sections, [{ label, paragraphs }], from the text without Gutenberg's boilerplate: the chapters, then the
 * Apéndice's documents, with the kept notes after the paragraphs that call them and the lines set apart joined with
 * LINE. Throws when the file is not laid out as checked.
 */
export function parseFacundo(text) {
  const start = text.indexOf("\nPARTE PRIMERA\n", text.indexOf("\nRICARDO ROJAS.\n"));
  const end = text.lastIndexOf("\nINDICE\n");
  const notesAt = text.indexOf("\nFOOTNOTES:\n");
  if (start < 0 || end < start || notesAt < end) throw new Error(`${ID}: the text, its index or its notes not found`);
  const notes = parseNotes(text.slice(notesAt + "\nFOOTNOTES:\n".length));
  if (notes.size !== 41) throw new Error(`${ID}: ${notes.size} notes, expected 41`);
  const blocks = text
    .slice(start, end)
    .split(/\n[ \t]*\n/)
    .map((block) => block.replace(/^\n+|\s+$/g, ""))
    .filter((block) => block.trim());

  const sections = [];
  const called = new Set();
  const usedHeads = new Set();
  const usedTails = new Set();
  let part = null;
  let appendix = null; // the Apéndice's part being read, once in the Apéndice
  let pending = []; // lines set apart that open the next paragraph
  let joinNext = null; // what joins the next paragraph to the one before it, where it does not start a paragraph
  const section = () => sections.at(-1);
  /** Adds `text` to the end of the section's last paragraph, after `separator`. */
  const attach = (separator, text) => {
    const paragraphs = section().paragraphs;
    if (!paragraphs.length) throw new Error(`${ID}: ${section().label}: nothing to attach "${text.slice(0, 40)}" to`);
    paragraphs[paragraphs.length - 1] += `${separator}${text}`;
  };
  const push = (paragraph) => {
    if (!section()) throw new Error(`${ID}: text before the first chapter: ${paragraph.slice(0, 60)}`);
    const text = [...pending, paragraph].join(LINE);
    pending = [];
    if (joinNext) attach(joinNext, text);
    else section().paragraphs.push(text);
    joinNext = null;
  };

  for (let i = 0; i < blocks.length; i++) {
    const raw = blocks[i];
    const indented = /^ /.test(raw);
    const lines = raw.split("\n").map((line) => line.trim());
    const flat = inline(lines.join(" "));

    if (!indented && /^PARTE (PRIMERA|SEGUNDA|TERCERA)$/.test(raw) && !appendix) {
      part = raw === "PARTE PRIMERA" ? "Parte primera" : raw === "PARTE SEGUNDA" ? "Parte segunda" : "Parte tercera";
      continue;
    }
    if (!indented && /^CAPÍTULO (PRIMERO|[IVX]+\.?)$/.test(raw)) {
      const number = /PRIMERO/.test(raw) ? 1 : romanToInt(raw.replace(/^CAPÍTULO |\.$/g, ""));
      const chapter = CHAPTERS[sections.length];
      if (!chapter || chapter[0] !== part || chapter[1] !== number) throw new Error(`${ID}: ${part} ${raw} out of order`);
      const heading = inline(blocks[++i].split("\n").map((l) => l.trim()).join(" "));
      if (heading !== chapter[3]) throw new Error(`${ID}: ${part} ${number} is headed "${heading}", expected "${chapter[3]}"`);
      sections.push({ label: `${chapter[0]} · ${chapter[1]}. ${chapter[2]}`, paragraphs: [] });
      continue;
    }
    if (!indented && raw === "APÉNDICE") {
      if (sections.length !== CHAPTERS.length) throw new Error(`${ID}: the Apéndice after ${sections.length} chapters`);
      const [heading, opening, signature] = ROJAS_INTRODUCTION;
      if (blocks[i + 1] !== heading || !inline(blocks[i + 2].replace(/\s*\n\s*/g, " ")).startsWith(opening) || blocks[i + 3] !== signature) throw new Error(`${ID}: Rojas' introduction to the Apéndice not as checked`);
      i += 3;
      appendix = { index: -1, document: 0 };
      continue;
    }
    if (appendix && !indented && APPENDIX[appendix.index + 1]?.part === raw) {
      const next = APPENDIX[++appendix.index];
      if (blocks[++i] !== next.heading) throw new Error(`${ID}: the Apéndice's ${raw} is not headed "${next.heading}"`);
      appendix.document = 0;
      continue;
    }
    if (appendix && !indented && /^[IVX]+$/.test(raw)) {
      const number = romanToInt(raw);
      if (number !== appendix.document + 1) throw new Error(`${ID}: document ${raw} after ${appendix.document}`);
      appendix.document = number;
      sections.push({ label: `Apéndice · ${APPENDIX[appendix.index].name} · ${number}`, paragraphs: [] });
      continue;
    }

    // Calls of the notes: each kept note follows its paragraph; every other call goes.
    const calls = [...flat.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1]));
    const paragraph = flat.replace(/\[(\d+)\]/g, "");
    for (const n of calls) {
      if (called.has(n) || !(KEPT_NOTES.includes(n) || DROPPED_NOTES.includes(n))) throw new Error(`${ID}: note ${n} called twice, or not listed`);
      called.add(n);
    }

    if (indented && lines[0] === ANAGRAM[0]) {
      // The anagram's columns, the next block, go with it; its word is a line of its own between the sentences around it.
      if (!/^\s+o {2}i {2}l {2}o {2}r {2}o\n/.test(blocks[i + 1])) throw new Error(`${ID}: the anagram's columns not found`);
      i++;
      attach("\n", ANAGRAM[1]);
      joinNext = "\n";
    } else if (!indented && raw === TABLE) {
      // The table runs over the indented blocks after its heading.
      const rows = [TABLE];
      while (/^ /.test(blocks[i + 1] ?? "")) {
        const block = blocks[++i].split("\n").map((l) => l.trim()).join("\n");
        if (BRACE[0].test(block)) rows.push(BRACE[1]);
        else rows.push(...block.split("\n").map(inline));
      }
      push(rows.join(LINE));
    } else if (indented && VERSE.includes(lines[0])) {
      // A real line break before the poem, at which a sentence too long for a card may be cut after the colon.
      attach("\n", lines.map(inline).join(LINE).replace(/\[\d+\]/g, ""));
    } else if (!indented && paragraph === INSCRIPTION) {
      attach("\n", paragraph);
    } else if (TAIL_LINES.includes(paragraph) || (indented && lines.length === 1 && ATTRIBUTION.test(lines[0]))) {
      // An epigraph's attribution, or a signature or dateline: it closes the paragraph before it. The text after an
      // epigraph opens a line of its own under it.
      const epigraph = !TAIL_LINES.includes(paragraph) || EPIGRAPH_LINES.includes(paragraph);
      if (TAIL_LINES.includes(paragraph)) usedTails.add(paragraph);
      attach(LINE, paragraph);
      joinNext = epigraph ? LINE : null;
    } else if (HEAD_LINES.includes(paragraph)) {
      usedHeads.add(paragraph);
      pending.push(paragraph);
    } else {
      push(paragraph);
    }
    for (const n of calls) if (KEPT_NOTES.includes(n)) for (const note of notes.get(n)) push(note);
  }
  if (pending.length) throw new Error(`${ID}: lines set apart with nothing after them: ${pending.join(" | ")}`);
  const unusedHeads = HEAD_LINES.filter((line) => !usedHeads.has(line));
  const unusedTails = TAIL_LINES.filter((line) => !usedTails.has(line));
  if (unusedHeads.length || unusedTails.length) throw new Error(`${ID}: lines set apart not found: ${[...unusedHeads, ...unusedTails].join(" | ")}`);
  const uncalled = [...KEPT_NOTES, ...DROPPED_NOTES].filter((n) => !called.has(n));
  if (uncalled.length) throw new Error(`${ID}: notes never called: ${uncalled.join(", ")}`);
  if (appendix?.index !== APPENDIX.length - 1 || appendix.document !== APPENDIX.at(-1).documents) throw new Error(`${ID}: the Apéndice's documents not as checked`);
  if (sections.length !== CHAPTERS.length + APPENDIX.reduce((n, p) => n + p.documents, 0)) throw new Error(`${ID}: ${sections.length} sections`);
  for (const { label, paragraphs } of sections) {
    if (!paragraphs.length) throw new Error(`${ID}: ${label} has no text`);
    const left = paragraphs.find((p) => /[_=[\]{}<>]|--/.test(p));
    if (left) throw new Error(`${ID}: ${label}: markup left in "${left.slice(0, 60)}"`);
  }
  return sections;
}

/** The text without blanks, line marks and the quotation marks a cut may add, to compare coverage. */
const bare = (text) => text.replace(/[«»“”\s\uE000\uE002]+/g, "");

/**
 * Each section grouped with groupCut, nothing left out, LINE turned into line breaks: [{ section, text, opens?,
 * closes? }], with the marks a cut added (keepMarks).
 */
export function facundoUnits(sections, helpers) {
  return sections.flatMap(({ label, paragraphs }) => {
    const passages = groupCut(paragraphs, helpers, {
      commas: true,
      fragments: "before",
      onDrop: (text) => {
        throw new Error(`${ID}: ${label}: a passage would be left out: ${text.slice(0, 80)}…`);
      },
      marks: true,
    });
    if (bare(passages.map((passage) => passage.text).join("")) !== bare(paragraphs.join(""))) throw new Error(`${ID}: ${label}: the passages do not hold the text`);
    return passages.map((passage) => {
      const text = passage.text.replaceAll(LINE, "\n").replaceAll(SPACE, " ");
      return { section: label, text, ...keepMarks(passage, text) };
    });
  });
}

export default {
  id: ID,
  title: "Facundo: Civilización y barbarie",
  englishTitle: "Facundo: Civilization and Barbarism",
  language: "es",
  author: "Domingo Faustino Sarmiento",
  category: "history-documents",
  yearLabel: "1845",
  description:
    "Desde la pampa, el rastreador y el gaucho malo hasta Rosas y los documentos del apéndice, la vida de Facundo Quiroga como cifra de civilización y barbarie.",
  books: [
    {
      title: "Facundo",
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => facundoUnits(parseFacundo(text), helpers),
    },
  ],
};
