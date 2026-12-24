// Cartas, discursos y proclamas (Letters, Speeches and Proclamations): six texts of Simón Bolívar, one book each, in
// order of date: the Manifiesto de Cartagena (15 December 1812), the Decreto de guerra a muerte (Trujillo, 15 June
// 1813), the Carta de Jamaica (Kingston, 6 September 1815), the Discurso de Angostura (15 February 1819), the
// address to the constituent congress of Bolivia (Lima, 25 May 1826) and his last proclamation (Santa Marta, 10
// December 1830, a week before his death). Its years are the texts' own, 1812–1830, as a collection of documents is
// dated by its documents (the English us-founding-documents by theirs), though the Carta de Jamaica was first printed
// in Spanish only in 1833 (below).
//
// Source: Spanish Wikisource, a page for each text, pinned to a revision and read as MediaWiki renders it (wsRendered
// and renderedText in scripts/works/es/_wikisource.mjs, cached as .cache/web/es/ws/parse-<revid>.json); the paragraphs
// taken from each are pinned by their SHA-256 (DOCUMENTS), so that a refreshed cache bringing a later change fails
// loudly. The pages are typed straight in, with modern accents, except the proclamation's, which keeps the á of its
// printing (J. D. Monsalve, El ideal político del Libertador Simón Bolívar, the source its page names). The Discurso
// de Angostura is transcribed from Bolívar's manuscript (its page links a scan of it); the Carta de Jamaica is the
// page's second copy, "Copia 2/2: auténtica", from Lecuna's Cartas del Libertador after the first printing of the
// Spanish text in Yanes and Mendoza's Colección de documentos (Caracas, 1833), and not the first copy, which the page
// itself says has errors and omissions. The others name no printing. Each text is complete, to its signature, its
// dateline or its last words.
//
// Left out, as not part of the texts (scripts/works/README.md: only the work itself):
// - the title lines Wikisource sets over three of them ("Manifiesto de Cartagena / de Simón Bolívar", "Discurso
//   pronunciado por el Libertador Simón Bolívar ante el Congreso de Angostura el 15 de febrero de 1819…", "Discurso al
//   Congreso Constituyente de Bolivia de Simón Bolívar"), which each book's title replaces; the Carta de Jamaica keeps
//   the title it was printed under, "CONTESTACIÓN DE UN AMERICANO MERIDIONAL A UN CABALLERO DE ESTA ISLA", and the
//   decree and the proclamation the lines that open them as issued ("Simón Bolívar, Brigadier de la Unión…", "SIMON
//   BOLIVAR / Libertador presidente, etc., etc., etc.");
// - on the Carta de Jamaica's page, the first copy, and of the second its opening note ("Nota: En razón de tener la
//   anterior copia…"), its record of title, author, date and reference, and Lecuna's note after it ("Nota de Vicente
//   Lecuna: …"), which ends the page;
// - on the Discurso de Angostura's page, its "Enlaces externos" section (the link to the manuscript's scan).
//
// Typography only, as the decisions for the Spanish works have it (each change checked to apply exactly as often as
// listed): the hyphens typed for dashes become dashes ("-decían nuestros estadistas-" → "—decían nuestros
// estadistas—"; in the Bolivian address the old ".-" and ",-" too, and its "Vice-Presidente" keeps its hyphen), the
// straight quotes become curly ones, the texts' only quotation marks, and the Discurso de Angostura's spaced points
// (". . .?") close up. Slips of the pages stay ("fue, sin contradicción. la fatal adopción", "EL terremoto", "Señor.
// ¡dichoso el ciudadano", "no solo., por no padecer").
// Caution: the pages were typed straight in, not proofread from a scan, and this module, which changes typography
// only, leaves their slips: the reader is told (`caution: "unproofread"`).
//
// Lines: the lines a text sets apart at its head and foot (an address, a salutation, a dateline, a signature) keep
// their lines in the passage they open or close ("…libertad a todos. / Simón Bolívar / Cartagena de Indias, diciembre
// 15 de 1812."): they are joined to the paragraph after them, or at the end to the one before, with LINE, which no
// sentence end can follow, so that each stays with its text, and LINE becomes a line break once the passages are
// grouped.
//
// Sections: each text is one book and one section, labelled with its title, as a story with no parts is; the
// citation then shows the title once.
//
// Grouping: groupCut (scripts/works/es/_long-sentences.mjs) per text, which cuts each sentence longer than a card at
// its clauses, and at a comma where no ; or : will do, then groups as groupProse does. Nothing may be left out: a
// passage groupProse would drop stops the build, and every word is checked to arrive.

import { applyErrata } from "../ko/_ko-text.mjs";
import { groupCut } from "./_long-sentences.mjs";
import { pinned, renderedText, wsRendered } from "./_wikisource.mjs";

const ID = "bolivar";
/** U+E000 (private use): a line break between lines a text sets apart, while the text is grouped. */
export const LINE = "\uE000";

/**
 * The six texts in order of date: the book's title; the Wikisource page and its pinned revision; the paragraphs taken
 * (`from`, and `to` or the heading the text stops at), their SHA-256, and what must come before them (`skip`, checked
 * paragraph by paragraph); the lines the text sets apart (`lines`, by their exact text); the typographic changes
 * (`typography`: [from, to, count]) and how many pairs of straight quotes it has (`quotes`).
 */
export const DOCUMENTS = [
  {
    title: "Manifiesto de Cartagena",
    page: "Manifiesto de Cartagena",
    revid: 645725,
    skip: ["Manifiesto de Cartagena\nde Simón Bolívar"],
    sha256: "6bd3cb1a623f4f77aa3b438bc57f1b941c6066a7c8e9fb0736df7905ed171b05",
    first: "Libertar a la Nueva Granada de la suerte de Venezuela",
    lines: ["Simón Bolívar", "Cartagena de Indias, diciembre 15 de 1812."],
    typography: [
      ["-decían nuestros estadistas-", "—decían nuestros estadistas—"],
      ["-decían los congresantes ambiciosos de dominar en sus distritos-", "—decían los congresantes ambiciosos de dominar en sus distritos—"],
    ],
    quotes: 2,
  },
  {
    title: "Decreto de guerra a muerte",
    page: "Decreto de guerra a muerte",
    revid: 13134,
    skip: [],
    sha256: "984423286aead0d5da8a8268660c5510c46fa5f5efbe10d4350ff261d3e133d7",
    first: "Simón Bolívar, Brigadier de la Unión",
    lines: [
      "Simón Bolívar, Brigadier de la Unión, General en Jefe del Ejército del Norte, Libertador de Venezuela.",
      "A sus conciudadanos Venezolanos:",
      "Cuartel General de Trujillo, 15 de junio de 1813.",
      "Simón Bolívar",
    ],
    typography: [],
    quotes: 0,
  },
  {
    title: "Carta de Jamaica",
    page: "Carta de Jamaica",
    revid: 1135125,
    from: "Copia 2/2: auténtica",
    to: "Nota de Vicente Lecuna:",
    skip: [
      "Nota: En razón de tener la anterior copia: errores, omisiones y faltas; se agrega y se copia la siguiente, que es auténtica.",
      /^Título: Carta de Jamaica\nAutor: Bolívar, Simón\nFecha: Kingston, 6 de septiembre de 1815\nReferencia: /,
    ],
    sha256: "72507b03a418ff60e7f3c50b5855ca54e22ea68ff29c183b05079ddbfe25b749",
    first: "CONTESTACIÓN DE UN AMERICANO MERIDIONAL A UN CABALLERO DE ESTA ISLA",
    lines: ["CONTESTACIÓN DE UN AMERICANO MERIDIONAL A UN CABALLERO DE ESTA ISLA", "Kingston, 6 de septiembre de 1815.", "Soy de Vd. &. &. &."],
    typography: [],
    quotes: 7,
  },
  {
    title: "Discurso de Angostura",
    page: "Discurso de Simón Bolívar ante el Congreso de Angostura",
    revid: 1042965,
    to: "Enlaces externos",
    skip: ["Discurso pronunciado por el Libertador Simón Bolívar ante el Congreso de Angostura el 15 de febrero de 1819, día de su instalación."],
    sha256: "bd15e32fa4c167b793bd6c40633978597162c66c4cc405526cc003ce84e172d9",
    first: "Señor. ¡dichoso el ciudadano",
    lines: [],
    typography: [["leyes. . .?", "leyes...?"]],
    quotes: 1,
  },
  {
    title: "Discurso en Bolivia",
    page: "Discurso en Bolivia",
    revid: 833855,
    skip: ["Discurso al Congreso Constituyente de Bolivia de Simón Bolívar"],
    sha256: "a77edc3d20616d2bbcabe29f4742b8095dc969237cf2055fb022e326a28c64a9",
    first: "¡Legisladores! Al ofreceros el Proyecto de Constitución para Bolivia",
    lines: ["Lima, 25 de mayo de 1826."],
    typography: [
      ["al pueblo.- su duración", "al pueblo.— su duración"],
      ["recompensa nacional -el mando supremo.", "recompensa nacional —el mando supremo."],
      ["cosas propias -de las cosas de los individuos-.", "cosas propias —de las cosas de los individuos—."],
      ["la ley de las leyes -la igualdad:", "la ley de las leyes —la igualdad:"],
      ["fundadores! -Y el mío!!!", "fundadores! —Y el mío!!!"],
      ["de los antiguos,- ¡El Padre", "de los antiguos,— ¡El Padre"],
    ],
    quotes: 0,
  },
  {
    title: "Última proclama",
    page: "Última proclama del Libertador Simón Bolívar",
    revid: 1630320,
    skip: [],
    sha256: "31175b49c4b918ac9925170d57881b34eef68fcfa7c0c557d5d8601fd6161c09",
    first: "SIMON BOLIVAR",
    lines: ["SIMON BOLIVAR", "Libertador presidente, etc., etc., etc.", "¡Colombianos!", "Hacienda de San Pedro, en Santa Marta, á 10 de Diciembre de 1830—20.", "Simón Bolívar."],
    typography: [],
    quotes: 0,
  },
];

/** Whether a paragraph is what `expected` names: its exact text, or a match of a pattern. */
const is = (paragraph, expected) => (typeof expected === "string" ? paragraph === expected : expected.test(paragraph));

/**
 * One text's paragraphs as the page renders them ({ paragraphs, headings } from renderedText), checked and cleaned:
 * the paragraphs from `from` (a heading, or the start) to `to` (a heading or a paragraph, or the end), with `skip`
 * checked and left out, pinned by their SHA-256, then the typographic changes and the straight quotes made curly.
 */
export function documentParagraphs({ paragraphs, headings }, doc) {
  const at = (name) => {
    const heading = headings.find((h) => h.title === name);
    if (heading) return heading.index;
    const index = paragraphs.indexOf(name);
    if (index < 0) throw new Error(`${ID}: ${doc.title}: no heading or paragraph "${name}"`);
    return index;
  };
  const start = doc.from ? at(doc.from) : 0;
  const end = doc.to ? at(doc.to) : paragraphs.length;
  const taken = paragraphs.slice(start, end);
  doc.skip.forEach((expected, i) => {
    if (typeof taken[i] !== "string" || !is(taken[i], expected)) throw new Error(`${ID}: ${doc.title}: expected ${expected} before the text, found "${String(taken[i]).slice(0, 60)}"`);
  });
  const body = taken.slice(doc.skip.length);
  if (body.some((p) => typeof p !== "string")) throw new Error(`${ID}: ${doc.title}: a scene break in the text`);
  pinned(body, doc.sha256, `${ID}: ${doc.title}, revision ${doc.revid}`);
  if (!body[0].startsWith(doc.first)) throw new Error(`${ID}: ${doc.title}: the text no longer opens "${doc.first}"`);
  let text = applyErrata(body.join("\n"), doc.typography, `${ID}: ${doc.title}`);
  const pairs = text.split("\n").reduce((n, p) => {
    const marks = (p.match(/"/g) ?? []).length;
    if (marks % 2) throw new Error(`${ID}: ${doc.title}: an unpaired straight quote in "${p.slice(0, 60)}"`);
    return n + marks / 2;
  }, 0);
  if (pairs !== doc.quotes) throw new Error(`${ID}: ${doc.title}: ${pairs} pairs of straight quotes, expected ${doc.quotes}`);
  text = text.replace(/"([^"\n]*)"/g, "“$1”");
  if (/(^|[^\p{L}])-|-([^\p{L}]|$)/u.test(text)) throw new Error(`${ID}: ${doc.title}: a hyphen standing for a dash is left`);
  return text.split("\n");
}

/**
 * The paragraphs with the lines a text sets apart (`lines`, each by its exact text, each found at least once) joined to their
 * text with LINE: a run of lines to the paragraph after it, or at the end to the paragraph before.
 */
export function setLines(paragraphs, lines, title) {
  const wanted = new Set(lines);
  const missing = lines.filter((line) => !paragraphs.includes(line));
  if (missing.length) throw new Error(`${ID}: ${title}: lines not found as paragraphs: ${missing.join(" | ")}`);
  const out = [];
  let run = [];
  for (const paragraph of paragraphs) {
    if (wanted.has(paragraph)) run.push(paragraph);
    else {
      out.push([...run, paragraph].join(LINE));
      run = [];
    }
  }
  if (run.length) out[out.length - 1] = [out.at(-1), ...run].join(LINE);
  return out;
}

/** The text without blanks, line marks and the quotation marks a cut may add, to compare coverage. */
const bare = (text) => text.replace(/[“”\s\uE000]+/g, "");

/** One text's passages, all in one section named by its title: nothing left out, LINE turned into line breaks. */
export function documentUnits(paragraphs, doc, helpers) {
  const passages = groupCut(paragraphs, helpers, {
    commas: true,
    fragments: "before",
    onDrop: (text) => {
      throw new Error(`${ID}: ${doc.title}: a passage would be left out: ${text.slice(0, 80)}…`);
    },
  });
  if (bare(passages.join("")) !== bare(paragraphs.join(""))) throw new Error(`${ID}: ${doc.title}: the passages do not hold the text`);
  return passages.map((text) => ({ section: doc.title, text: text.replaceAll(LINE, "\n") }));
}

export default {
  id: ID,
  title: "Cartas, discursos y proclamas",
  englishTitle: "Letters, Speeches and Proclamations",
  language: "es",
  author: "Simón Bolívar",
  category: "history-documents",
  yearLabel: "1812–1830",
  description:
    "Desde el Manifiesto de Cartagena de 1812 hasta su última proclama de 1830, seis textos del Libertador, con la Carta de Jamaica y el Discurso de Angostura.",
  caution: "unproofread",
  books: DOCUMENTS.map((doc) => ({
    title: doc.title,
    load: (helpers) => wsRendered(helpers, doc.revid, { title: doc.page }),
    units: ({ html }, helpers) => documentUnits(setLines(documentParagraphs(renderedText(html), doc), doc.lines, doc.title), doc, helpers),
  })),
};
