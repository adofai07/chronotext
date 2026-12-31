// Diario de a bordo (the Journal of the First Voyage): Cristóbal Colón's log of his first voyage to the Indies, from
// the bar of Saltés on 3 August 1492 to his return there on 15 March 1493, as it has come down to us: in the abstract
// fray Bartolomé de las Casas made of it, who tells the voyage day by day in the third person ("Navegó a su camino
// al Oeste") and copies the Admiral's own words where he quotes him, in «…». Its year is the voyage's, 1492–1493, as a
// journal is dated by its entries (the English mozart-letters by its letters'), not by its first printing, in Martín
// Fernández de Navarrete's Colección de los viajes y descubrimientos (1825).
//
// Source: Spanish Wikisource, "Diario de a bordo del primer viaje de Cristóbal Colón", pinned to revision 1647123
// (2026-04-07) and read as MediaWiki renders it (wsRendered and renderedText in scripts/works/es/_wikisource.mjs,
// cached as .cache/web/es/ws/parse-1647123.json); the paragraphs taken are pinned by their SHA-256 (TEXT_SHA256),
// so that a refreshed cache bringing a proofreader's later change fails loudly. The page is typed straight in, not
// transcluded from a scan, and labels itself the "Edición anónima española de 1892" (Relación del primer viaje de
// D. Cristóbal Colón para el descubrimiento de las Indias). Its spelling is modern (fue, not fué). It is complete:
// Las Casas' opening line, the prologue to the Catholic Monarchs, 191 dated entries from "Viernes, 3 de agosto" to
// "Viernes, 15 de marzo", and Las Casas' closing words ("Estas son finales palabras del Almirante…").
//
// Cleaning (each change is checked to apply exactly as many times as listed, so that a changed page fails loudly):
// - the page's "Referencias" section after the text goes: its one line names the Biblioteca Virtual Miguel de
//   Cervantes' "Relaciones y cartas de Cristóbal Colón", where the transcription came from, and is no part of the work;
// - five note calls of that edition, left in the text as bare numbers (21, 69, 76, 118 and 119: "a diez millas por
//   hora 21, que son dos leguas y media"), go with the notes they called, which the page does not carry (NOTE_CALLS);
//   where the call 118 took the place of the full stop before "Por manera que le parecía", the full stop comes back;
// - typography only, as the decisions for the Spanish works have it: the hyphens set as dashes ("«A Dios -dice- muchas
//   gracias»", 26 incises and one aside, 27 pairs) become the dashes they stand for ("—dice—"); the one quotation
//   typed in straight quotes (23 September: "Así que muy necesario me fue la mar alta…") takes the «» of all the
//   others; a space before a ; or a . goes ("era latina ;", "le pertenecía ."), and a sentence run into the one
//   before it with no space after the full stop gets one ("al Oeste.Tuvo", five times) (TYPOGRAPHY);
// - the » that closes the Admiral's words on 22 September, which the transcription lost ("«Mucho me fue necesario este
//   viento contrario, … para volver a España.» Por un pedazo de día no hubo hierba", the last sentence Las Casas'
//   again), is put back, and so is the full stop three entries lost at their end (15 and 21 September, 21 November:
//   "lejos de ellos cuatro o cinco leguas", "porque siempre andan cerca", "«otras muchas me tiene hecho y dicho»")
//   (ERRATA).
// Otherwise the text stays as the page has it, slips included ("por proa. que le estorbaba", "ni...esta isla", the full
// stops lost inside a paragraph in "estarían dos leguas Amañaron todas las velas" and "perros que no ladraban La
// tierra muy fértil", where no passage ends).
// Caution: the page was typed straight in, not proofread from a scan, and this module mends only what the list above
// says, leaving the page's other slips: the reader is told (`caution: "unproofread"`).
//
// Sections: the entries as the journal heads them ("Viernes, 3 de agosto", "Martes, 25 de diciembre, día de Navidad",
// "Martes, 1 de enero de 1493"), and "Prólogo" for Las Casas' opening line and the prologue to the Monarchs before
// the first. An entry too short to make a passage of its own ("Sábado, 4 de agosto": "Anduvieron al Sudoeste cuarta
// del Sur.") would be left out, so it joins the entry before it, under both headings ("Viernes, 3 de agosto – Sábado,
// 4 de agosto"; SHORT_ENTRY).
//
// Grouping: groupCut (scripts/works/es/_long-sentences.mjs) per section, which groups as groupProse does after
// cutting each sentence longer than a card at its clauses (Las Casas runs many on with ; and :). Nothing may be left
// out: a passage groupProse would drop stops the build, and every word of the text is checked to arrive.

import { groupCut } from "./_long-sentences.mjs";
import { pinned, renderedText, wsRendered } from "./_wikisource.mjs";
import { applyErrata } from "../ko/_ko-text.mjs";

const ID = "diario-de-a-bordo";
const PAGE = "Diario de a bordo del primer viaje de Cristóbal Colón";
const REVID = 1647123;
/** The SHA-256 of the paragraphs taken (everything before the "Referencias" heading), as renderedText gives them. */
const TEXT_SHA256 = "416d42ff725501c9e0a2a77d71b01ff918f5a44c679e50f21cd3d396daaf2a3a";

/** An entry's heading: the weekday and the date, the year where the journal gives it, or the feast. */
export const HEADING = /^(Lunes|Martes|Miércoles|Jueves|Viernes|Sábado|Domingo), \d{1,2} de (enero|febrero|marzo|agosto|septiembre|octubre|noviembre|diciembre)(?: de 1493|, día de Navidad)?$/;
/** The dated entries in all, from 3 August 1492 to 15 March 1493. */
export const ENTRIES = 191;

/** The edition's note calls, each [text with the call, text without it]. */
const NOTE_CALLS = [
  ["por hora 21, que son", "por hora, que son"],
  ["por menudo 69, porque", "por menudo, porque"],
  ["de pie de gavilano 76 y por", "de pie de gavilano y por"],
  ["que lo adobe 118 Por manera", "que lo adobe. Por manera"],
  ["sino en... 119 grados", "sino en... grados"],
];

/** Lost marks, each [from, to] once. */
const ERRATA = [
  ["para volver a España. Por un pedazo", "para volver a España.» Por un pedazo"],
  ["cuatro o cinco leguas\n", "cuatro o cinco leguas.\n"],
  ["porque siempre andan cerca\n", "porque siempre andan cerca.\n"],
  ["me tiene hecho y dicho»\n", "me tiene hecho y dicho».\n"],
];

/** Typography: [pattern, replacement, how many times it must match]. */
const TYPOGRAPHY = [
  // The Admiral's incises, set off with hyphens: " -dice él- " → " —dice él— " (and before a comma: "-dice él-,").
  [/ -([a-záéíóúñ][^-«»]*?)-(?=[ ,])/g, " —$1—", 27],
  [/: "(Así que muy necesario[^"]*)"/g, ": «$1»", 1],
  [/ ([;.])(?= )/g, "$1", 2],
  [/(\p{Ll})\.(\p{Lu})/gu, "$1. $2", 5],
];

/** Applies one [pattern, replacement, count] to the whole text, checking the count. */
function retype(text, [pattern, replacement, count]) {
  const found = (text.match(pattern) ?? []).length;
  if (found !== count) throw new Error(`${ID}: ${pattern} matches ${found} time(s), expected ${count}`);
  return text.replace(pattern, replacement);
}

/**
 * The journal as sections: [{ label, paragraphs }], "Prólogo" first and then one per entry, cleaned. Takes the
 * page's paragraphs and headings (renderedText) and checks its shape: the "Referencias" heading after the text, the
 * entries' headings in order of the voyage, ENTRIES of them, the first and last.
 */
export function parseJournal({ paragraphs, headings }) {
  const references = headings.find((h) => h.title === "Referencias");
  if (headings.length !== 1 || !references) throw new Error(`${ID}: expected one heading, "Referencias": ${headings.map((h) => h.title).join(", ")}`);
  const body = paragraphs.slice(0, references.index);
  if (body.some((p) => typeof p !== "string")) throw new Error(`${ID}: a scene break in the text`);
  pinned(body, TEXT_SHA256, `${ID}: the text of revision ${REVID}`);
  // Cleaned as one text, so that each change is counted across the whole journal.
  let text = body.join("\n");
  text = applyErrata(text, [...NOTE_CALLS, ...ERRATA], `${ID}`);
  text = TYPOGRAPHY.reduce(retype, text);
  if (/\d+ [A-Z]|[a-z] \d{2,3}[ ,]/.test(text.replace(/\d+ de [a-z]+|año (de )?\d+|\d+ grados|\d+ días/g, ""))) throw new Error(`${ID}: a note call is left`);

  const sections = [{ label: "Prólogo", paragraphs: [] }];
  for (const paragraph of text.split("\n")) {
    if (HEADING.test(paragraph)) sections.push({ label: paragraph, paragraphs: [] });
    else sections.at(-1).paragraphs.push(paragraph);
  }
  if (sections.length !== ENTRIES + 1) throw new Error(`${ID}: ${sections.length - 1} entries, expected ${ENTRIES}`);
  if (sections[1].label !== "Viernes, 3 de agosto" || sections.at(-1).label !== "Viernes, 15 de marzo") throw new Error(`${ID}: the entries run from "${sections[1].label}" to "${sections.at(-1).label}"`);
  if (sections.some((s) => s.paragraphs.length === 0)) throw new Error(`${ID}: an entry with no text`);
  return sections;
}

/** The longest an entry may be and still be too short to stand as a passage of its own: groupProse's minKeep. */
const SHORT_ENTRY = 44;

/** The sections, with each entry too short to stand alone joined to the one before it, under both headings. */
export function joinShort(sections) {
  const out = [];
  for (const section of sections) {
    if (out.length > 1 && section.paragraphs.join(" ").length < SHORT_ENTRY) {
      const before = out.at(-1);
      out[out.length - 1] = { label: `${before.label} – ${section.label}`, paragraphs: [`${before.paragraphs.pop()} ${section.paragraphs.join(" ")}`] };
      out.at(-1).paragraphs.unshift(...before.paragraphs);
    } else out.push({ ...section, paragraphs: [...section.paragraphs] });
  }
  return out;
}

/** The text with blanks collapsed and the marks a cut may add or move («» and the space), to compare coverage. */
const bare = (text) => text.replace(/[«»\s]+/g, "");

/** Every section grouped with groupCut, nothing left out: [{ section, text, opens?, closes? }], with the marks a cut added. */
export function journalUnits(sections, helpers) {
  const units = sections.flatMap(({ label, paragraphs }) => {
    const passages = groupCut(paragraphs, helpers, {
      commas: true,
      fragments: "before",
      onDrop: (text) => {
        throw new Error(`${ID}: ${label}: a passage would be left out: ${text.slice(0, 80)}…`);
      },
      marks: true,
    });
    if (bare(passages.map((passage) => passage.text).join("")) !== bare(paragraphs.join(""))) throw new Error(`${ID}: ${label}: the passages do not hold the text`);
    return passages.map((passage) => ({ section: label, ...passage }));
  });
  return units;
}

export default {
  id: ID,
  title: "Diario de a bordo",
  englishTitle: "The Journal of Christopher Columbus",
  language: "es",
  author: "Cristóbal Colón",
  category: "memoirs-letters",
  yearLabel: "1492–1493",
  description:
    "Desde el prólogo a los Reyes Católicos hasta la vuelta a Saltés el 15 de marzo de 1493, el diario del primer viaje de Colón en el extracto de Las Casas.",
  caution: "unproofread",
  books: [
    {
      title: "Diario de a bordo",
      load: (helpers) => wsRendered(helpers, REVID, { title: PAGE }),
      units: ({ html }, helpers) => journalUnits(joinShort(parseJournal(renderedText(html))), helpers),
    },
  ],
};
