// El libro de los enxiemplos del conde Lucanor et de Patronio (El conde Lucanor), don Juan Manuel, finished at
// Salmerón on 12 June 1335, as its last lines say ("Era de mil et CCC et LXX et tres años"), and first printed at
// Seville by Argote de Molina in 1575. Its year is written as the English works write a medieval work's, by when it was
// written, "c. 1335", rather than by a printing 240 years later.
//
// Source: Project Gutenberg #65738 (https://www.gutenberg.org/ebooks/65738, released 1 July 2021, produced by Ramón
// Pajares Box and the Distributed Proofreaders), the file fetchText caches as .cache/gutenberg/65738.txt, pinned by
// its SHA-256 (gutenbergText in _gutenberg.mjs). The printing is the Biblioteca Calleja's (segunda serie, Madrid,
// Saturnino Calleja, 1920), with a prologue and notes by F. J. Sánchez Cantón; the transcription kept its spelling
// as printed ("respetada, sin normalización de variantes": fablar, homne, et, fué).
//
// Only Juan Manuel's book: the transcriber's note, the Calleja title pages, Sánchez Cantón's prologue and
// bibliography go, and the text starts at the book's own heading, "EL LIBRO DE LOS ENXIEMPLOS DEL CONDE LUCANOR ET DE
// PATRONIO"; it ends at "FIN", after which the editor's "NOTA FINAL", vocabulary and index go too. His notes go
// (the 56 in the book, numbered 7 to 62, each set after the paragraph that calls it, two spaces in), and so do their
// calls ("…cumple su deseo[7]."), and the four letters or words he added in square brackets: his emendations
// "viv[i]redes", "preguntó [a] aquellos" and "et [en] cualquier tiempo", which read as the text has them without him,
// and his gloss "engeñados [engañados]" (EDITOR). The title he supplied in brackets for exemplo LI ("[=Lo que
// contesció a un Rey cristiano…=]") goes with the other exemplos' titles (below).
//
// Typography only, beyond that: the transcription's "--" is the print's dash, of the dialogue ("--Señor conde
// Lucanor--dijo Patronio--bien sé yo…") and of the proverbs of the later parts, each set between two
// ("--El más complido de los homes es el que cognosce la verdat et la guarda--"), and is set as —; its tildes for
// letter-spaced type ("~Libros~") and underscores for italics go, the words staying. The single hyphens are the
// print's ("Jesu-Cristo").
//
// Verse: the couplets ("viessos") that close each exemplo, which the transcription indents, keep their lines on a
// card ("Non vos engañedes, nin creades que en donado / Face ningún homne por otro su daño de grado."), and the prose
// after them starts a line.
//
// Books and sections: the five parts of the book, as Juan Manuel counts them in its later prologues (fifty exemplos
// and more in the first, a hundred proverbs in the second, fifty in the third, thirty in the fourth, and a last
// treatise), which the printing divides as Goyri proposed. The first is unheaded in the text, so its book is named as
// the printing's index names it ("PRIMERA PARTE.--Exemplos"), "Primera parte"; the others as their headings name
// them ("SEGUNDA PARTE DEL LIBRO DEL CONDE LUCANOR ET DE PATRONIO" → "Segunda parte"). In the first part, the two
// pieces before the first exemplo, Juan Manuel's note on his books ("Este libro fizo don Johan…") and the prologue
// itself ("En el nombre de Dios: amen…"), are its "Prólogo", and each exemplo is cited by its number in Arabic digits
// ("Exemplo 1" … "Exemplo 51"): the headings spell the word four ways (ENXEMPLO, EJEMPLO, EXEMPLO, ENJEMPLO), and the
// index's "Exemplos" names them all. The exemplos' titles ("De lo que contesció a un Rey con un su privado.") and the
// rubrics under the later parts' headings ("Excusación de Patronio al Conde Lucanor.") are left out of the text, as
// headings are. Each later part is one section, cited by its book alone.
//
// Grouping: groupBlocks (_prose-verse.mjs), section by section, with groupCut (_long-sentences.mjs), which groups as
// groupProse does after cutting a sentence longer than a card at its clauses, after a comma where no ; or : will do; a
// fragment too short for a card of its own joins the passage before it (`fragments: "before"`), and the module throws
// if anything is left out.

import { romanToInt } from "../../lib/parsers.mjs";
import { gutenbergText } from "./_gutenberg.mjs";
import { groupBlocks, proseBlock, verseBlock } from "./_prose-verse.mjs";

const ID = "el-conde-lucanor";
const GUTENBERG = 65738;
const SHA256 = "1128366056892bf896b8bad75cec7ab072f19fad807844adde4d9577657b9f6c";

/** The book's own heading, where Juan Manuel's text starts, and the line it ends with. */
const START = "EL LIBRO DE LOS ENXIEMPLOS DEL CONDE LUCANOR ET DE PATRONIO";
const END = "FIN";
/** The parts, as books: the first named by the printing's index, the others by their headings. */
export const BOOKS = ["Primera parte", "Segunda parte", "Tercera parte", "Cuarta parte", "Quinta parte"];
/** A later part's heading. */
const PART = /^(SEGUNDA|TERCERA|CUARTA|QUINTA) PARTE DEL LIBRO DEL CONDE LUCANOR ET DE PATRONIO$/;
/** The rubric under each later part's heading (the fifth has none). */
const RUBRICS = {
  "Segunda parte": "Razonamiento que face don Juan por amor de don Jaime, Señor de Xérica.",
  "Tercera parte": "Excusación de Patronio al Conde Lucanor.",
  "Cuarta parte": "Razonamiento de Patronio al Conde Lucanor.",
};
/** An exemplo's heading, in any of the four spellings. */
const EXEMPLO = /^(?:ENXEMPLO|EJEMPLO|EXEMPLO|ENJEMPLO) ([IVXL]+)$/;
/** How many exemplos the first part has. */
const EXEMPLOS = 51;
/** The editor's bracketed additions, and what the text reads without them; each occurs once. */
const EDITOR = [
  ["viv[i]redes", "vivredes"],
  ["preguntó [a] aquellos", "preguntó aquellos"],
  ["et [en] cualquier", "et cualquier"],
  ["engeñados [engañados]", "engeñados"],
];
/** The notes the book has, by number. */
const NOTES = { first: 7, last: 62 };

/** An exemplo's section label. */
export const exemploLabel = (number) => `Exemplo ${number}`;
/** The section labels of each book, in order. */
export const SECTIONS = [
  ["Primera parte", ["Prólogo", ...Array.from({ length: EXEMPLOS }, (_, i) => exemploLabel(i + 1))]],
  ...BOOKS.slice(1).map((book) => [book, [book]]),
];

/** The book's text between its heading and "FIN", without the editor's notes, their calls and his brackets. */
export function bookText(text) {
  const start = text.indexOf(`\n${START}\n`);
  const end = text.lastIndexOf(`\n${END}\n`);
  if (start < 0 || end < start || text.indexOf(`\n${START}\n`, start + 1) >= 0) throw new Error(`${ID}: the book's heading or its "FIN" is not where it was`);
  const blocks = text.slice(start + START.length + 2, end).split(/\n[ \t]*\n/);
  // A note: a block set two spaces in (verse is set four or six).
  const isNote = (block) => /^ {2}\S/.test(block.split("\n").find((line) => line.trim()) ?? "");
  const notes = blocks.filter(isNote).flatMap((block) => [.../^ {2}\[(\d+)\]/.exec(block)?.slice(1) ?? []]).map(Number);
  let body = blocks.filter((block) => !isNote(block)).join("\n\n");
  const calls = [...body.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1]));
  const expected = Array.from({ length: NOTES.last - NOTES.first + 1 }, (_, i) => NOTES.first + i);
  if (JSON.stringify(notes) !== JSON.stringify(expected) || JSON.stringify(calls) !== JSON.stringify(expected)) {
    throw new Error(`${ID}: expected notes and calls ${NOTES.first}–${NOTES.last}, found ${notes.length} notes and ${calls.length} calls`);
  }
  body = body.replace(/\[\d+\]/g, "");
  for (const [marked, plain] of EDITOR) {
    if (body.split(marked).length !== 2) throw new Error(`${ID}: "${marked}" is not there once`);
    body = body.replace(marked, plain);
  }
  return body;
}

/** The transcription's typography as the print's (see the header). */
function typography(text) {
  if ((text.match(/~/g) ?? []).length % 2 || (text.match(/_/g) ?? []).length % 2) throw new Error(`${ID}: unpaired ~ or _`);
  return text.replaceAll("--", "—").replaceAll("~", "").replaceAll("_", "");
}

/**
 * The sections, [{ book, label, blocks }]: each blank-line block of the body with its lines joined, its lines set four
 * or more spaces in kept as verse, the exemplos' titles and the later parts' rubrics left out.
 */
export function sections(text) {
  const blocks = typography(bookText(text))
    .split(/\n[ \t]*\n/)
    .filter((block) => block.trim());
  const out = [{ book: BOOKS[0], label: "Prólogo", blocks: [] }];
  let skip = null; // the title or rubric expected next
  let previousVerse = false;
  for (const block of blocks) {
    const first = block.trim();
    const exemplo = EXEMPLO.exec(first);
    const part = PART.exec(first);
    if (exemplo || part) {
      const book = part ? `${part[1][0]}${part[1].slice(1).toLowerCase()} parte` : BOOKS[0];
      const label = part ? book : exemploLabel(romanToInt(exemplo[1]));
      out.push({ book, label, blocks: [] });
      skip = part ? (RUBRICS[book] ?? false) : true;
      previousVerse = false;
      continue;
    }
    if (skip) {
      // An exemplo's title (any text, on one or two lines), or the rubric a later part has.
      const title = first.replace(/\s*\n\s*/g, " ");
      if (skip !== true && title !== skip) throw new Error(`${ID}: ${out.at(-1).label} does not open with its rubric: "${title.slice(0, 60)}"`);
      if (skip === true && (title.length > 160 || !/[.=\]]$/.test(title))) throw new Error(`${ID}: ${out.at(-1).label} has no title: "${title.slice(0, 60)}"`);
      skip = null;
      continue;
    }
    skip = null;
    const section = out.at(-1);
    // Runs of lines set four or more spaces in (verse) and of lines flush left (prose), in order.
    const runs = [];
    for (const line of block.split("\n").filter((l) => l.trim())) {
      const verse = /^ {4,}\S/.test(line);
      if (runs.at(-1)?.verse !== verse) runs.push({ verse, lines: [] });
      runs.at(-1).lines.push(line.trim());
    }
    for (const run of runs) {
      const before = section.blocks.length === 0 ? " " : run.verse ? (previousVerse ? "\n\n" : "\n") : previousVerse ? "\n" : " ";
      section.blocks.push(run.verse ? verseBlock(run.lines, before) : proseBlock(run.lines.join(" "), before));
      previousVerse = run.verse;
    }
  }
  const found = out.map(({ book, label }) => [book, label]);
  const expected = SECTIONS.flatMap(([book, labels]) => labels.map((label) => [book, label]));
  if (JSON.stringify(found) !== JSON.stringify(expected)) throw new Error(`${ID}: unexpected sections ${found.map((f) => f.join(" · ")).join(", ").slice(0, 200)}`);
  if (out.some((section) => !section.blocks.length)) throw new Error(`${ID}: an empty section`);
  return out;
}

/** The book's units, section by section; throws if anything is left out. */
export function buildUnits(text, helpers) {
  const parsed = sections(text);
  const quoteStyle = helpers.detectQuoteStyle(parsed.flatMap((s) => s.blocks.map((b) => b.text)).join(" "));
  return parsed.flatMap(({ book, label, blocks }) =>
    groupBlocks(blocks, helpers, { what: `${ID} ${book} · ${label}`, quoteStyle, commas: true, fragments: "before" }).map((unit) => ({ book, section: label, ...unit })),
  );
}

export default {
  id: ID,
  title: "El conde Lucanor",
  englishTitle: "Count Lucanor",
  language: "es",
  author: "Don Juan Manuel",
  category: "series-canons",
  yearLabel: "c. 1335",
  description: "Desde el exemplo del rey que probó a su privado hasta el tratado de la quinta parte, los cuentos y proverbios con que Patronio aconseja al conde Lucanor.",
  books: [
    {
      title: BOOKS[0],
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = buildUnits(text, helpers);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
