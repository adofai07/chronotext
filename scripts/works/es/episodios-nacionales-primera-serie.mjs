// Episodios Nacionales, Primera Serie, Benito Pérez Galdós (1873–1875): the ten novels of Gabriel Araceli's war, from
// Trafalgar (1805) to the battle of the Arapiles (1812), each a book.
//
// Sources: ten Project Gutenberg files, each the file fetchText caches as .cache/gutenberg/<id>.txt, pinned by its
// SHA-256 (gutenbergText in _gutenberg.mjs; BOOKS below):
//   Trafalgar #16961 (Chuck Greif, 2005): the "Edición ilustrada por Enrique y Arturo Mélida", La Guirnalda, 1882;
//   La corte de Carlos IV #67155 (Ramón Pajares Box and Distributed Proofreaders, 2022): the fourth edition, Imprenta y
//     litografía de La Guirnalda, Madrid, 1886;
//   El 19 de marzo y el 2 de mayo #67189 (the same, 2022): Perlado, Páez y Compañía, Madrid, 1907 (44.000);
//   Bailén #14311 (Miranda van de Heijning and Distributed Proofreaders, 2004): the printing is not named;
//   Napoleón en Chamartín #67360 (Pajares Box and DP, 2022): Librería de los Sucesores de Hernando, 1907 (43.º millar);
//   Zaragoza #49433 (Giovanni Fini, Josep Cols Canals and DP, 2015): the seventh edition, "esmeradamente corregida",
//     Obras de Pérez Galdós, Madrid, 1901;
//   Gerona #67415 (Pajares Box and DP, 2022): Librería de los Sucesores de Hernando, 1908 (41.000);
//   Cádiz #21906 (Chuck Greif, 2007): the printing is not named;
//   Juan Martín el Empecinado #67705 (Pajares Box and DP, 2022): Librería de los Sucesores de Hernando, 1908 (41.000);
//   La batalla de los Arapiles #67817 (Pajares Box and DP, 2022): Perlado, Páez y Compañía, 1907 (37.000).
// Each is complete, closing with its last line, its "FIN" and the date Galdós wrote it.
//
// Spelling: each book is kept as its transcription has it, and they differ. The six transcribed by Ramón Pajares Box
// (La corte, El 19 de marzo, Napoleón, Gerona, el Empecinado, los Arapiles) were respelled to the Real Academia's rules
// of 2010 (solo, este, aquel without the accents the prints gave them), and in the first four of them the quotation
// marks of dialogue were turned into dashes, as their transcriber's notes say; Trafalgar and Cádiz have the accents of
// before 2010 (fue, sólo, éste) with no note saying so; Bailén keeps the accents of its printing (fué, a unaccented),
// and Zaragoza the 1901 printing's (á, ó, é, fué, vió), as its transcriber's note says. The names the prints hide
// behind asterisks stay ("la señora Marquesa de ***").
//
// Cleaning: everything before each novel's first chapter goes: the transcribers' notes, the publishers' notices and
// title pages, the list of Galdós's works in La corte, the [Ilustración] of a title page, and the title set again over
// chapter I. So does everything after its "FIN": the publisher's list of translations after Bailén, the table of
// contents Zaragoza's transcriber made and its four notes, Trafalgar's closing credit to the illustrators. The date
// Galdós wrote each novel, which the prints set just before or just after the FIN, closes the book's last chapter, on a
// line of its own. The footnotes go with their calls, as footnotes do in every work: the prints' notes on streets,
// words and sources (Zaragoza four, El 19 de marzo three, Bailén three under a heading of their own, Napoleón three,
// Gerona five, La corte two), and in Trafalgar the e-text editor's four on letters he mended (whose mending stays, as
// the misprints the transcribers mended silently do) and the author's three. Trafalgar's list of the two fleets in line
// of battle, a figure the transcription draws in characters ("les pongo aquí una lista de nuestros navíos… era así:"),
// is a figure and goes, and no passage runs across the place where it stood. Typography only: the transcribers'
// _underscores_ (and Cádiz's <i> tags) for italics go, and their "--" is the dash the print set (—); Zaragoza's
// transcription sets the dash itself. The transcription of Trafalgar left a blank line in a sentence before a word in
// italics ("El / _Trinidad_ 140 cañones"), and that of Zaragoza an upright ! for an inverted one ("!Ya! ¡Háblame á mí
// de caridad") and an inverted one for an upright one ("¡Lo que tengo¡"); all three are mended. The verses the
// characters quote and sing (the comedies Gabriel's mistress plays in La corte, the coplas of the Madrid crowd in
// Napoleón) keep their lines, and so does a letter's signature; verses set one after another make one paragraph, and
// the prose after a verse starts a line again, as on the page. Rows of asterisks divide a few scenes, and no passage
// runs across one.
//
// Sections: the chapters, numbered I to XLIII as the prints head them, in Arabic digits ("12"). Gerona opens with
// Gabriel's own words before the "Relación de Andresillo Marijuán" that its chapters tell, under the novel's title as
// the print sets it over them: that opening is cited by the title ("Gerona"), and the chapters by the heading over them
// (set on three lines in capitals, "RELACIÓN / DE / ANDRESILLO MARIJUÁN") and their numbers ("Relación de Andresillo
// Marijuán · 3").
//
// Grouping: groupCut (_long-sentences.mjs) per scene, which groups as groupProse does after cutting each sentence
// longer than a card at its clauses, after a comma where no ; or : will do; a fragment too short for a passage of its
// own joins a neighbour (groupProse's `fragments`). Nothing of the novels is left out: the module throws if anything
// would be, and checks that every letter of each chapter arrives. Where a speech in «» quotes another in “” and a
// passage ends inside both (Candiola's tale in Zaragoza, the sermon of the priest of Botorrita in el Empecinado),
// groupProse closes and reopens only the «», and four passages leave a “” unpaired.

import { keepMarks } from "../../lib/chunker.mjs";
import { romanToInt } from "../../lib/parsers.mjs";
import { byScene } from "../../lib/scenes.mjs";
import { gutenbergText } from "./_gutenberg.mjs";
import { groupCut } from "./_long-sentences.mjs";

const ID = "episodios-nacionales-primera-serie";

/**
 * The ten novels in order. `heading`: a chapter's heading; `chapters`: how many; `frontEnds`: the last line before the
 * first chapter (or before Gerona's opening), the end of what goes before it; `end`: the novel's FIN line; `dated`: the
 * date Galdós wrote it, set just before or after the FIN; `trailer`: the first line of what follows the FIN and goes;
 * `notes`: the footnotes (each called in the text as "[1]" or "[*]"), set after the paragraph that calls them, or after
 * the FIN (`notesAtEnd`), or each under a heading of its own (`noteHeadings`); `strayBreaks`: the blank lines the
 * transcription set in a sentence before a word in italics; `errata`: [the transcription's text, the text used];
 * `figure`: the figure drawn in characters, between two "+-----+" lines; `opening` and `part`: Gerona's title over its
 * opening, and the heading over its chapters, line by line, with the label it gives them.
 */
export const BOOKS = [
  {
    title: "Trafalgar",
    gutenberg: 16961,
    sha256: "38ae0f5fd7578d63b81bf873b561387802dc429cb1655db7446d5d3763cec71e",
    heading: /^-([IVXL]+)-$/,
    chapters: 17,
    frontEnds: "1882",
    end: "FIN DE TRAFALGAR",
    dated: "Madrid, enero-febrero 1873.",
    trailer: "Benito Pérez Galdós; edición ilustrada por Enrique y Arturo Mélida",
    notes: 7,
    strayBreaks: 1,
    figure: true,
  },
  {
    title: "La corte de Carlos IV",
    gutenberg: 67155,
    sha256: "23d76be86efe724e5092c9cdbc427d8e6ce988fb9659125243bdd98337ddf652",
    chapters: 28,
    frontEnds: "LA CORTE DE CARLOS IV",
    end: "FIN DE LA CORTE DE CARLOS IV",
    dated: "Madrid.--abril-mayo de 1873",
    notes: 2,
  },
  {
    title: "El 19 de marzo y el 2 de mayo",
    gutenberg: 67189,
    sha256: "dd3d9dec1ff96d08565105b152d7130ec5f12cdfc66d0bd47deb607e28604977",
    chapters: 34,
    frontEnds: "EL 19 DE MARZO Y EL 2 DE MAYO",
    end: "FIN DE «EL 19 DE MARZO Y EL 2 DE MAYO»",
    dated: "Madrid, julio de 1873.",
    notes: 3,
  },
  {
    title: "Bailén",
    gutenberg: 14311,
    sha256: "6d72b494d14a104c41cdcc53d2c488862b3524a20c0ed0ee5509f8220522da2e",
    chapters: 34,
    frontEnds: "B. PEREZ GALDOS",
    end: "FIN DE «BAILÉN»",
    dated: "Octubre-noviembre de 1878.",
    trailer: "TRADUCCIONES DE DIVERSAS OBRAS",
    notes: 3,
    noteHeadings: true,
  },
  {
    title: "Napoleón en Chamartín",
    gutenberg: 67360,
    sha256: "5337ee6119b43e2acd27be983db078e7ba2077a8c57e63e18a0edbb81fe38e13",
    chapters: 30,
    frontEnds: "NAPOLEÓN EN CHAMARTÍN",
    end: "FIN DE «NAPOLEÓN EN CHAMARTÍN»",
    dated: "Enero de 1874.",
    notes: 3,
  },
  {
    title: "Zaragoza",
    gutenberg: 49433,
    sha256: "86bae3a7ae5d0f433d4c15a0d29ffd11c67e28abb4f43cb16eff0e9f17c15e23",
    chapters: 31,
    frontEnds: "ZARAGOZA",
    end: "FIN DE ZARAGOZA",
    dated: "Marzo-Abril de 1874.",
    trailer: "ÍNDICE",
    notes: 4,
    notesAtEnd: true,
    errata: [
      ["holgazanes. !Ya! ¡Háblame", "holgazanes. ¡Ya! ¡Háblame"],
      ["—¡Lo que tengo¡ ¿Qué hora es?", "—¡Lo que tengo! ¿Qué hora es?"],
    ],
  },
  {
    title: "Gerona",
    gutenberg: 67415,
    sha256: "24a68666da8f2aacce40adeeb5ef4c5826aa8448418f9701d1ec057696a1258f",
    chapters: 28,
    frontEnds: "1908",
    opening: "GERONA",
    part: { lines: ["RELACIÓN", "DE", "ANDRESILLO MARIJUÁN"], label: "Relación de Andresillo Marijuán" },
    end: "FIN DE «GERONA»",
    dated: "Junio de 1874.",
    notes: 5,
  },
  {
    title: "Cádiz",
    gutenberg: 21906,
    sha256: "efad68eeec8f6e1d467dff5aa0a915a53d7f63e4de5569dcf81d2c82265e4510",
    chapters: 35,
    frontEnds: "1878",
    end: "FIN",
    dated: "Septiembre-Octubre, 1874.",
    notes: 0,
  },
  {
    title: "Juan Martín el Empecinado",
    gutenberg: 67705,
    sha256: "14f8a04885287be4de43370142832b6d61d279efebaae18a1c8e35e4e817cb0b",
    chapters: 30,
    frontEnds: "JUAN MARTÍN EL EMPECINADO",
    end: "FIN DE «JUAN MARTÍN EL EMPECINADO»",
    dated: "Diciembre de 1874.",
    notes: 0,
  },
  {
    title: "La batalla de los Arapiles",
    gutenberg: 67817,
    sha256: "4fc30ee0725428d8b5ed2f71d307a8907c72a49522ea02f266c406ce4723cdb9",
    chapters: 43,
    frontEnds: "LA BATALLA DE LOS ARAPILES",
    end: "FIN DE «LA BATALLA DE LOS ARAPILES»",
    dated: "Febrero-marzo de 1875.",
    notes: 0,
  },
];

/** A chapter's heading in all but Trafalgar: its roman numeral alone on its line. */
const CHAPTER = /^\s*([IVXL]+)\s*$/;
/** A footnote's call ("[1]", "[*]", "[**]"), and the paragraph that holds one ("[1] Hoy de Bailén.", "[Nota 3: …]"). */
const CALL = /\[(?:\d+|\*{1,2})\]/g;
const NOTE = /^(?:\[(?:\d+|\*{1,2})\] |\[Nota \d+:)/;
/** The heading Bailén's transcription sets over each footnote. */
const NOTE_HEADING = "#Nota a pie de página:#";
/** The blank lines a transcription set in a sentence before a word in italics: a letter, a blank line, an underscore. */
const STRAY_BREAK = /(\p{L})\n\n(?=_\p{L})/gu;
/** A row of asterisks, the divider, and the lines that open and close Trafalgar's figure. */
const DIVIDER = /^\*(?:\s+\*)+$/;
const FIGURE_EDGE = /^\s*\+-+\+\s*$/;

/**
 * U+2063 INVISIBLE SEPARATOR, before a line the print sets on a line of its own: grouping joins it to the text before
 * it with a space, and the two become a line break.
 */
const LINE = "\u2063";
/** U+2062 INVISIBLE TIMES, a paragraph of its own where a row of asterisks divides two scenes. */
const BREAK = "\u2062";
/** An indented line at least this long is a line of prose the transcriber wrapped, not a verse. */
const WRAPPED = 60;

/** The transcribers' typography as the print's: no <i> tags or _underscores_ for italics, the dash for their "--". */
const typography = (text) => text.replace(/<\/?i>/g, "").replaceAll("_", "").replaceAll("--", "—");

/**
 * A run of a novel's lines as paragraphs: the lines between two blank lines, joined with spaces. A run of indented
 * lines too short to be wrapped prose is verse: each of its lines starts a line (LINE), and so does the paragraph after
 * it; a verse right after another goes on the same paragraph. A row of asterisks is BREAK. A footnote, and the heading
 * Bailén sets over one, goes, counted in `notes`.
 */
function paragraphsOf(lines, notes, where) {
  const out = [];
  let block = [];
  /** Whether the last paragraph is verse. */
  let afterVerse = false;
  const flush = () => {
    if (!block.length) return;
    if (NOTE.test(block[0].trim())) {
      notes.paragraphs++;
      block = [];
      return;
    }
    // The calls of the footnotes go with them.
    notes.calls += block.join("\n").match(CALL)?.length ?? 0;
    const trimmed = block.map((line) => line.replace(CALL, "").trim());
    const indented = block.every((line) => /^ {2,}\S/.test(line));
    if (trimmed.length === 1 && trimmed[0] === NOTE_HEADING) notes.headings++;
    else if (!indented && block.some((line) => /^\s/.test(line))) throw new Error(`${ID}: a paragraph partly indented in ${where}, "${trimmed[0]}"`);
    else if ((indented && trimmed.length === 1 && DIVIDER.test(trimmed[0])) || (trimmed.length === 1 && trimmed[0] === BREAK)) {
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

/** The text of one novel's file as [section, paragraphs] in reading order, cleaned as the header says. */
export function sectionsOf(book, body) {
  const where = book.title;
  let text = body;
  for (const [printed, read] of book.errata ?? []) {
    if (text.split(printed).length !== 2) throw new Error(`${ID}: "${printed}" is not in one place in ${where}`);
    text = text.replace(printed, read);
  }
  const breaks = text.match(STRAY_BREAK)?.length ?? 0;
  if (breaks !== (book.strayBreaks ?? 0)) throw new Error(`${ID}: ${breaks} blank lines before a word in italics in ${where}`);
  let lines = text.replace(STRAY_BREAK, "$1\n").split("\n");
  if (book.figure) {
    const edges = lines.flatMap((line, i) => (FIGURE_EDGE.test(line) ? [i] : []));
    if (edges.length !== 2) throw new Error(`${ID}: the figure in ${where} has ${edges.length} edges`);
    // No passage runs across the place where it stood: the sentence that leads into it ends one.
    lines = [...lines.slice(0, edges[0]), "", BREAK, "", ...lines.slice(edges[1] + 1)];
  }
  const heading = book.heading ?? CHAPTER;
  const first = lines.findIndex((line) => heading.exec(line)?.[1] === "I");
  // What goes before the first chapter: the front matter, up to its last line; Gerona's opening and the heading over
  // its chapters stay.
  const opening = book.opening ? lines.findLastIndex((line, i) => i < first && line === book.opening) : first;
  const frontEnd = lines.findLastIndex((line, i) => i < opening && line.trim());
  if (lines[frontEnd].trim() !== book.frontEnds) throw new Error(`${ID}: the front matter of ${where} ends with "${lines[frontEnd].trim()}"`);
  // The FIN line, with the date beside it, and what follows.
  const end = lines.findLastIndex((line) => line.trim() === book.end);
  const near = (from, step) => {
    let i = from + step;
    while (lines[i] !== undefined && !lines[i].trim()) i += step;
    return i;
  };
  const [before, after] = [near(end, -1), near(end, 1)];
  const dated = [before, after].find((i) => lines[i]?.trim() === book.dated);
  if (dated === undefined) throw new Error(`${ID}: "${book.dated}" is not beside the FIN of ${where}`);
  const trailing = lines.slice(end + 1).filter((line, i) => line.trim() && end + 1 + i !== dated);
  if (book.trailer ? trailing[0]?.trim() !== book.trailer : trailing.length) throw new Error(`${ID}: unexpected text after the FIN of ${where}: "${trailing[0]}"`);
  const story = lines.slice(opening, end).map((line, i) => (opening + i === dated ? "" : line));

  // Chapters, and Gerona's opening before them.
  const sections = [];
  const notes = { calls: 0, paragraphs: 0, headings: 0 };
  let current = book.opening ? [book.title, []] : null;
  if (current) sections.push(current);
  for (const [i, line] of story.entries()) {
    const chapter = heading.exec(line);
    // Gerona's title, over its opening.
    if (book.opening && i === 0) continue;
    if (chapter) {
      const number = romanToInt(chapter[1]);
      if (number !== sections.filter(([label]) => label !== book.title).length + 1) throw new Error(`${ID}: chapter ${number} of ${where}`);
      current = [book.part ? `${book.part.label} · ${number}` : String(number), []];
      sections.push(current);
    } else if (book.part && current?.[0] === book.title && line.trim() === book.part.lines[0]) {
      // The heading over the chapters, set on lines of its own ("RELACIÓN / DE / ANDRESILLO MARIJUÁN"), goes.
      const set = story.slice(i, i + book.part.lines.length).map((l) => l.trim());
      if (set.join("|") !== book.part.lines.join("|")) throw new Error(`${ID}: the heading over the chapters of ${where} is "${set.join(" ")}"`);
      story.fill("", i, i + set.length);
    } else if (current) current[1].push(line);
    else if (line.trim()) throw new Error(`${ID}: text before the first chapter of ${where}: "${line}"`);
  }
  if (sections.filter(([label]) => label !== book.title).length !== book.chapters) throw new Error(`${ID}: ${where} has ${sections.length} sections`);
  const out = sections.map(([label, sectionLines]) => [label, paragraphsOf(sectionLines, notes, `${where} ${label}`)]);
  const expected = { calls: book.notes, paragraphs: book.notesAtEnd ? 0 : book.notes, headings: book.noteHeadings ? book.notes : 0 };
  if (JSON.stringify(notes) !== JSON.stringify(expected)) throw new Error(`${ID}: ${where} has ${JSON.stringify(notes)} footnotes, not ${JSON.stringify(expected)}`);
  // The date Galdós wrote the novel, on a line of its own after its last paragraph.
  out.at(-1)[1].push(`${LINE}${typography(book.dated)}`);
  return out;
}

/** A text's letters and figures alone. */
const wordsOf = (text) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * One chapter's paragraphs as passages, scene by scene (no passage runs across a BREAK, and the first of each scene
 * after the first opens after a hard break, byScene): each sentence longer than a card cut at its clauses and each
 * fragment joined to a neighbour; throws if groupProse would still leave anything out, or if a letter goes missing.
 */
function groupSection(paragraphs, helpers, book, section) {
  const scenes = [[]];
  for (const paragraph of paragraphs) {
    if (paragraph === BREAK) scenes.push([]);
    else scenes.at(-1).push(paragraph);
  }
  if (scenes.some((scene) => !scene.length)) throw new Error(`${ID}: an empty scene in ${book} ${section}`);
  const onDrop = (text) => {
    throw new Error(`${ID}: "${text.slice(0, 80)}…" in ${book} ${section} would be left out`);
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
  if (wordsOf(units.map((unit) => unit.text).join(" ")) !== wordsOf(text)) throw new Error(`${ID}: the passages of ${book} ${section} lose or change its text`);
  return units;
}

export default {
  id: ID,
  title: "Episodios Nacionales, Primera Serie",
  englishTitle: "National Episodes, First Series",
  language: "es",
  author: "Benito Pérez Galdós",
  category: "series-canons",
  yearLabel: "1873–1875",
  description: "Desde la niñez de Gabriel Araceli en Cádiz y Trafalgar hasta la batalla de los Arapiles, los diez primeros Episodios Nacionales, la guerra de 1805 a 1812.",
  books: BOOKS.map((book) => ({
    title: book.title,
    load: (helpers) => gutenbergText(helpers, book.gutenberg, book.sha256),
    units: (body, helpers) => {
      const units = sectionsOf(book, body).flatMap(([section, paragraphs]) => groupSection(paragraphs, helpers, book.title, section));
      console.log(`${ID}: ${book.title}, ${units.length} passages`);
      return units;
    },
  })),
};
