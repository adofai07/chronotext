// La vorágine, José Eustasio Rivera (Bogotá, 1924): from Spanish Wikisource.
//
// Source: Spanish Wikisource, "La vorágine", one page per part, each pinned to a revision (PAGES) and read as
// MediaWiki renders it (wsRenderedPages in scripts/works/es/_wikisource.mjs, cached as
// .cache/web/es/ws/parse-<revid>.json); the module pins the SHA-256 of the paragraphs it reads (PARAGRAPHS_SHA256),
// so that a refreshed cache bringing a later edit fails loudly. The pages carry no scan and name no printing; their
// text is in modern accentuation (fue, dio). Rivera died in 1928.
//
// The whole novel is kept: Rivera's letter to the Minister presenting Arturo Cova's manuscripts (the Prólogo, part
// of the fiction), the fragment of Cova's letter set before the first part, the three parts, and the Epílogo, the
// Consul's last cable ("¡Los devoró la selva!").
//
// Left out: the index page, and the Vocabulario after the Epílogo. It is Rivera's own (the Prólogo says he
// underlined the provincialisms of most character, and the glossary explains them), so it belongs to the book, but
// it is a word list, 194 entries of a word and its gloss ("Bongo, lanchón de madera."), some typed twice by the
// transcription, and not running text that could be told apart by where it falls; nothing of it is read. The
// fragment's caption, "(Fragmento de la carta de Arturo Cova)", heads it as a title would, and is its section's
// label rather than a line of its text.
//
// Cleaning, typography only (ERRATA, each checked to occur as often as listed):
// - The transcription nests quotations as the print does, «» outside, “” inside them, ‘’ inside those, and a
//   paragraph that carries a quotation on opens with ». In 17 places an inner quotation opens with “ and closes
//   with » (“rumbero», “El Pantero», “Lu»…); its closing mark is ”, or, where no quotation is open around it, both
//   marks are «» (QUOTE_FIXES). Four paragraphs of Clemente Silva's story carry it on with ” for », and the
//   anecdote Estévanez tells in the third part opens its quoted dialogue with “ for «.
// - The transcription modernised Fué to fue, and where the word opens a sentence it lost its capital three times
//   ("la madrina. fue un error"): it is Fue again.
// - The letter that opens the book keeps its salutation, its closing and its signature on lines of their own, and so
//   do the lines of the Consul's cable in the Epílogo, Barrera's signature to his letter to Cova, and the songs the
//   transcription sets one line to a paragraph (SONGS: the copla sung outside Franco's house, the tonada to the
//   tiple and its refrain in the first part, the Pipa's llorao in the second), each kept as one block of lines; the
//   text after them starts a new line (LINE, restored after grouping).
//
// Sections: "Prólogo"; "Fragmento de la carta de Arturo Cova"; each part's runs between the print's ornaments,
// numbered in each part, as the Japanese works number parts the print sets apart without a heading ("Primera parte
// · 12"): a part is the length of a short novel and the ornaments are its only divisions; and "Epílogo".
//
// Grouping: each run with groupCut (scripts/works/es/_long-sentences.mjs), which cuts a sentence longer than a card
// at its clauses; a fragment too short for a card of its own joins the passage before it (`fragments: "before"`),
// and the module throws if anything is still left out.

import { groupCut } from "./_long-sentences.mjs";
import { BREAK, pinned, renderedText, wsRenderedPages } from "./_wikisource.mjs";

const TITLE = "La vorágine";
/** The SHA-256 of the pages' paragraphs as read, [[title, paragraphs], …] (textSha256 in scripts/works/es/_pin.mjs). */
const PARAGRAPHS_SHA256 = "944f0df0358468518ac1ed51d09fc367c746f86515870ffd6de0bcf5accce436";

/** Marks a line break until the passages are made (U+2063 INVISIBLE SEPARATOR): at the start of a line set apart. */
export const LINE = "\u2063";

/** The pages kept, in order: [section label, page title, pinned revid]. A part's label is numbered by its runs. */
export const PAGES = [
  ["Prólogo", "La vorágine/Prólogo", 1642066],
  ["Fragmento de la carta de Arturo Cova", "La vorágine/***", 1642067],
  ["Primera parte", "La vorágine/Primera parte", 1642068],
  ["Segunda parte", "La vorágine/Segunda parte", 1642069],
  ["Tercera parte", "La vorágine/Tercera parte", 1642070],
  ["Epílogo", "La vorágine/Epílogo", 1642071],
];
/** The number of runs between ornaments in each part. */
export const RUNS = { "Primera parte": 39, "Segunda parte": 38, "Tercera parte": 46 };
const CAPTION = "(Fragmento de la carta de Arturo Cova)";

/** Paragraph-level fixes of the transcription's quotation marks: [page label, wrong, right, times]. */
const ERRATA = [
  ["Segunda parte", "”De allí en adelante, el lente", "»De allí en adelante, el lente", 1],
  ["Segunda parte", "”Oigame este consejo:", "»Oigame este consejo:", 1],
  ["Segunda parte", "”Al instalarnos para partir,", "»Al instalarnos para partir,", 1],
  ["Tercera parte", "”Y cuando salieron, le pregunté", "»Y cuando salieron, le pregunté", 1],
  ["Tercera parte", "“—Yo soy Zárraga —dijo uno.", "«—Yo soy Zárraga —dijo uno.", 1],
  // The transcription's modernising of Fué to fue lost the capital where the word opens a sentence.
  ["Primera parte", "ólo esperábamos la madrina. fue un error", "ólo esperábamos la madrina. Fue un error", 1],
  ["Segunda parte", "hacia el Putumayo. fue en Sibundoy", "hacia el Putumayo. Fue en Sibundoy", 1],
  ["Segunda parte", "temeroso de hallar a mi hijo. fue la primera vez", "temeroso de hallar a mi hijo. Fue la primera vez", 1],
];
/**
 * The songs, which the transcription sets one line to a paragraph: [page label, first line, lines]. Each becomes one
 * paragraph that keeps its lines (LINE), and the paragraph after it starts a new line.
 */
const SONGS = [
  ["Primera parte", "Corazón no seas caballo;", 4],
  ["Primera parte", "Pobrecita palomita,", 4],
  ["Primera parte", "Aquí va la sangrecita", 2],
  ["Segunda parte", "El domingo la vi en misa,", 9],
];
/** Lines set apart: Barrera's signature to his letter to Cova, on a line of its own, and the narrative after it. */
const APART = [["Primera parte", "Barrera»"]];
/** An inner quotation opened with “ and closed with » (see the header). */
const MISMATCHED = /“([^”»“«]{1,40})»/g;
/** How many there are. */
const QUOTE_FIXES = 17;

/**
 * The paragraphs with the one at `at` starting a line of its own (LINE), unless it is a scene break, the end, or a
 * paragraph that carries a quotation on with », which the mark would hide from groupProse's quotation tracking.
 */
const setApart = (paragraphs, at) =>
  at >= paragraphs.length || paragraphs[at] === BREAK || /^[»\u2063]/.test(paragraphs[at]) ? paragraphs : paragraphs.map((p, k) => (k === at ? LINE + p : p));

/** True when a «» quotation is open at `at` in `paragraph`: it opens with », or a « before `at` is not yet closed. */
function insideAngles(paragraph, at) {
  let depth = paragraph.startsWith("»") ? 1 : 0;
  for (const mark of paragraph.slice(paragraph.startsWith("»") ? 1 : 0, at).match(/[«»]/g) ?? []) depth += mark === "«" ? 1 : -1;
  return depth > 0;
}

/**
 * The novel's sections, [{ label, paragraphs }], from the rendered pages (as wsRenderedPages returns them, in the
 * order of PAGES). Throws when a page is not laid out as checked.
 */
export function sections(pages) {
  if (pages.length !== PAGES.length) throw new Error(`la-voragine: expected ${PAGES.length} pages, got ${pages.length}`);
  const read = pages.map((page, i) => {
    const { paragraphs, missingPages, headings } = renderedText(page.html);
    if (missingPages.length || headings.length) throw new Error(`la-voragine: ${PAGES[i][1]} is not laid out as checked`);
    return [page.title, paragraphs];
  });
  pinned(read, PARAGRAPHS_SHA256, "la-voragine: the Wikisource pages");
  let quoteFixes = 0;
  const found = read.flatMap(([, source], i) => {
    const label = PAGES[i][0];
    let paragraphs = source.map((paragraph) =>
      paragraph.replace(MISMATCHED, (match, inner, at) => {
        quoteFixes++;
        return insideAngles(paragraph, at) ? `“${inner}”` : `«${inner}»`;
      }),
    );
    for (const [page, wrong, right, times] of ERRATA.filter(([page]) => page === label)) {
      const hits = paragraphs.filter((p) => p.includes(wrong)).length;
      if (hits !== times) throw new Error(`la-voragine: "${wrong}" occurs ${hits} times in ${page}, not ${times}`);
      paragraphs = paragraphs.map((p) => p.replace(wrong, right));
    }
    if (label === "Fragmento de la carta de Arturo Cova") {
      if (paragraphs.length !== 2 || paragraphs[1] !== CAPTION) throw new Error("la-voragine: the fragment of Cova's letter is not laid out as checked");
      return [{ label, paragraphs: paragraphs.slice(0, 1) }];
    }
    if (label === "Prólogo") {
      // The salutation, the closing ("Soy de S. S. muy atento servidor,") and the signature on lines of their own.
      if (paragraphs[0] !== "Señor Ministro:" || paragraphs.at(-2) !== "Soy de S. S. muy atento servidor," || paragraphs.at(-1) !== "José Eustasio Rivera.") {
        throw new Error("la-voragine: the Prólogo is not laid out as checked");
      }
      return [{ label, paragraphs: paragraphs.map((p, k) => (k === 1 || k >= paragraphs.length - 2 ? LINE + p : p)) }];
    }
    if (label === "Epílogo") {
      // The Consul's cable, a line to each of its sentences.
      if (!paragraphs[0].endsWith("dice textualmente:") || paragraphs.length !== 4) throw new Error("la-voragine: the Epílogo is not laid out as checked");
      return [{ label, paragraphs: paragraphs.map((p, k) => (k ? LINE + p : p)) }];
    }
    // A part: its songs and its signature on lines of their own, then its runs between ornaments, numbered.
    for (const [, first, count] of SONGS.filter(([page]) => page === label)) {
      const at = paragraphs.indexOf(first);
      if (at < 0 || paragraphs.indexOf(first, at + 1) >= 0) throw new Error(`la-voragine: the song "${first}" is not where it was`);
      const lines = paragraphs.slice(at, at + count);
      if (lines.some((line) => line.length > 60 || line === BREAK)) throw new Error(`la-voragine: the song "${first}" has no ${count} lines`);
      paragraphs = [...paragraphs.slice(0, at), LINE + lines.join(`${LINE} `), ...paragraphs.slice(at + count)];
      paragraphs = setApart(paragraphs, at + 1);
    }
    for (const [, line] of APART.filter(([page]) => page === label)) {
      const at = paragraphs.indexOf(line);
      if (at < 0) throw new Error(`la-voragine: "${line}" is not where it was`);
      paragraphs = setApart(setApart(paragraphs, at), at + 1);
    }
    const runs = paragraphs.reduce((list, p) => (p === BREAK ? list.push([]) : list.at(-1).push(p), list), [[]]);
    if (runs.length !== RUNS[label] || runs.some((run) => !run.length)) throw new Error(`la-voragine: ${label} has ${runs.length} runs, not ${RUNS[label]}`);
    return runs.map((run, k) => ({ label: `${label} · ${k + 1}`, paragraphs: run }));
  });
  if (quoteFixes !== QUOTE_FIXES) throw new Error(`la-voragine: expected ${QUOTE_FIXES} mismatched quotation marks, found ${quoteFixes}`);
  if (found.some(({ paragraphs }) => paragraphs.some((p) => /[[\]{}<>_#=|*]|\u001E/.test(p)))) throw new Error("la-voragine: markup left in the text");
  return found;
}

/** A passage's line marks as line breaks (a quotation mark groupProse put before a mark stays in front). */
export const restoreLines = (text) =>
  text
    .replace(new RegExp(`^([«“"‘]*)${LINE} ?`), "$1")
    .replace(new RegExp(` ?([«“"‘]*)${LINE} ?`, "g"), "\n$1")
    .trim();

/** The novel's units, run by run; throws if any text is left out. */
export function buildUnits(pages, helpers) {
  const parsed = sections(pages);
  const quoteStyle = helpers.detectQuoteStyle(parsed.flatMap((s) => s.paragraphs).join(" "));
  const dropped = [];
  const units = parsed.flatMap(({ label, paragraphs }) =>
    helpers
      .renderUnits(groupCut(paragraphs, helpers, { quoteStyle, fragments: "before", onDrop: (t) => dropped.push(t), marks: true }), restoreLines)
      .map((unit) => ({ section: label, ...unit })),
  );
  if (dropped.length) throw new Error(`la-voragine: ${dropped.length} passage(s) left out, e.g. ${dropped[0].slice(0, 60)}`);
  return units;
}

export default {
  id: "la-voragine",
  title: TITLE,
  englishTitle: "The Vortex",
  language: "es",
  author: "José Eustasio Rivera",
  category: "novels",
  yearLabel: "1924",
  description: "Desde la fuga de Arturo Cova con Alicia por los llanos de Casanare hasta el último cable del cónsul, la selva y las caucherías que devoran a los hombres.",
  books: [
    {
      title: TITLE,
      load: (helpers) => wsRenderedPages(helpers, PAGES.map(([, title, revid]) => [revid, title])),
      units: (pages, helpers) => {
        const units = buildUnits(pages, helpers);
        console.log(`la-voragine: ${units.length} passages`);
        return units;
      },
    },
  ],
};
