// Fuenteovejuna, Lope de Vega (1562–1635), first printed in the Dozena parte de las comedias de Lope de Vega Carpio
// (Madrid, 1619).
//
// Source: Project Gutenberg #60198 (released 30 August 2019), pinned by the SHA-256 of the file as the build's
// fetchText returns it and read with scripts/works/es/_gutenberg.mjs. The printing is "Fuente Ovejuna. Comedia.
// Edición revisada por Américo Castro", Colección Universal 5–6, Madrid, Talleres Calpe, 1919, which follows the
// text of the Parte XII and keeps its spelling (agora, recebilde, fué), transcribed by Distributed Proofreaders from
// the Internet Archive's scans.
//
// Scope: the three acts, from the Comendador's "¿Sabe el maestre que estoy / en la villa?" to Frondoso's "Y aquí,
// discreto senado, / FUENTE OVEJUNA da fin." (the transcription sets the print's small capitals as capitals). Left
// out: the transcriber's notes and the index of the transcription, the series' title pages, Castro's introductory
// note (in italics before the play), the list of characters, the act headings and "FIN". Castro's apparatus goes too:
//   - his 48 footnotes (glosses, the original's readings, the lines he finds missing) and their calls ("Seguro[1]");
//   - his bracketed emendations ("Los paréntesis cuadrados [] indican que se añade algo"): the words and letters
//     he added go ("Esto [al] llamaros imito" → "Esto llamaros imito", "la espa[l]da" → "la espada", "JUAN [ROJO]"
//     → "JUAN", "[ESTEBAN], ALCALDE" → "ALCALDE"), and where his brackets replace a word the Parte XII has, his
//     note gives that word and it comes back ("¿es [mentira][14] el rigor", note "El original, materia", → "¿es
//     materia el rigor"; "[FRONDOSO][36]", note "El original, Mengo", → "MENGO"): EMENDATIONS lists each. The
//     corrections he made without brackets ("pretende", note "El original, pretenden") are the printing's text and
//     stay;
//   - the points he sets where a line is missing ("...", note "Falta un verso"), and his "(?)" after a doubtful
//     reading ("con naranjada las saca (?),").
// As in the English plays of the catalog, the stage directions go: those set as paragraphs of their own, in
// parentheses or brackets, and those after a line or a speaker's name ("(Vase.)", "JUAN (Dentro.)").
//
// Speakers: each speech opens with its speaker's name in capitals, as the print sets it on a line of its own
// ("COMENDADOR. ¿Sabe el maestre que estoy"); the print's "REGIDOR 1.°" is set with the ordinal sign as its other
// headings have it ("REGIDOR 1.º"). The two songs the villagers greet the Comendador with in Act I follow
// "(Cantan.)" with no heading, after the direction that brings the musicians on: they are the MÚSICOS', as the songs
// with a heading are in Acts II and III.
//
// Passages: the play is in verse, and each line keeps its line. groupPlayLines (scripts/lib/chunker.mjs, bound to
// Spanish) groups the lines of an act, two to six of a speech or a short exchange of several, each speech opening
// with its speaker's name, and keeps going to the end of the speaker's sentence. This print opens every line that
// does not start a sentence in lower case ("¿Sabe el maestre que estoy / en la villa?"), and in Spanish
// groupPlayLines keeps such a line on a line of its own, as it does every line. The songs and coplas quoted in «» run
// over several lines, and where a passage cuts one, groupPlayLines closes it and reopens it after the next passage's
// first speaker's name, as it does with “”. Nothing is left out. A passage that carries on the speech the one before
// it ends with names its speaker again; it records that name, what parted the two and the marks the cut added
// (speechSeams, scripts/lib/repeats.mjs), so that a merge of the two reads as one speech.
//
// Sections: the acts, "Acto primero", "Acto segundo" and "Acto tercero"; the play has no scenes.

import { speechSeams } from "../../lib/repeats.mjs";
import { gutenbergText } from "./_gutenberg.mjs";

const GUTENBERG = 60198;
const SHA256 = "ef00be27398a86e90f93f2f06172f893d7c2820eb649322def5dba682787e354";

const ACT = /^\s*ACTO (PRIMERO|SEGUNDO|TERCERO)\b/;
/** A footnote: a paragraph opening with its number in brackets at the margin. */
const NOTE = /^\[\d+\] /;
/** Castro's bracketed emendations (see the header): [as the print has them, as they are without them], each found as often as given. */
const EMENDATIONS = [
  ["Esto [al] llamaros imito,", "Esto llamaros imito,", 1],
  ["porque ¿es [mentira][14] el rigor", "porque ¿es materia el rigor", 1],
  ["Pues ¿la espa[l]da ha de volver", "Pues ¿la espada ha de volver", 1],
  ["Ellos en [el] sembrar nos ponen tasa:", "Ellos en sembrar nos ponen tasa:", 1],
  ["  [ESTEBAN] ALCALDE\n", "  ALCALDE\n", 1],
  ["[al][28] lado de un delincuente", "a un lado de un delincuente", 1],
  ["las o[t]ras[32], no hay quien las crea.", "las obras, no hay quien las crea.", 1],
  ["que no quiere[s][33] escuchar", "que no quieren escuchar", 1],
  ["  [CIMBRANOS], SOLDADO\n", "  SOLDADO\n", 3],
  ["[a] esposo y padres honrados;", "esposo y padres honrados;", 1],
  ["  [ESTEBAN], ALCALDE\n", "  ALCALDE\n", 5],
  ["Ya [a] los Católicos Reyes,", "Ya los Católicos Reyes,", 1],
  ["  [FRONDOSO][36]\n", "  MENGO\n", 1],
  ["  JUAN [ROJO]\n", "  JUAN\n", 6],
  ["¿Lo[s] que mujeres son en las venganzas,", "¿Lo que mujeres son en las venganzas,", 1],
  ["Que [beba][48], que éste es mejor.", "Que lea, que éste es mejor.", 1],
  // The points that mark a missing line, or the missing start of one, and the mark of a doubtful reading.
  ["\n  ...[21]\n", "\n", 1],
  ["\n  ...[27].\n", "\n", 1],
  ["\n  ...[34]\n", "\n", 1],
  ["  Tu nombre, padre, eternizo[45].\n  ...\n", "  Tu nombre, padre, eternizo[45].\n", 1],
  ["...Ya va[46].", "Ya va[46].", 1],
  ["con naranjada las saca (?),", "con naranjada las saca,", 1],
];
/** A speaker's heading once its directions are out: a line of capitals ("ALCALDE ESTEBAN", "REGIDOR 1.º"). */
const HEADING = /^[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ ]*(?: \d\.º)?$/;
/** A direction after a line or a speaker's name, in parentheses or brackets ("(_Vase._)", "[_Dentro._]"). */
const INLINE_DIRECTION = /\s*(?:\(_[^)]*_\)|\[_[^\]]*\.?\])/g;
/** Who sings the songs that follow "(Cantan.)" with no heading (see the header). */
const SINGERS = "MÚSICOS";

/** The play's text from the first act's heading up to "FIN", with Castro's emendations taken out. */
function body(text) {
  const start = text.search(/^ACTO PRIMERO$/m);
  const end = text.search(/^FIN$/m);
  if (start < 0 || end < start) throw new Error("fuenteovejuna: the first act or the end was not found");
  let out = text.slice(start, end);
  for (const [print, plain, times] of EMENDATIONS) {
    const found = out.split(print).length - 1;
    if (found !== times) throw new Error(`fuenteovejuna: "${print.trim()}" found ${found} times, not ${times}`);
    out = out.replaceAll(print, plain);
  }
  return out;
}

/**
 * A line of verse as the passage shows it: no note call, direction or italics, the print's indent gone, and
 * Distributed Proofreaders' -- set as the dash it stands for.
 */
const verseLine = (line) =>
  line
    .replace(/\[\d+\]/g, "")
    .replace(INLINE_DIRECTION, "")
    .replace(/_/g, "")
    .replace(/--/g, "—")
    .replace(/\s+([,.;:!?…»])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

/** The acts in order: [{ label, speeches: [{ speaker, lines }] }]. */
export function parseActs(text) {
  const acts = [];
  let act = null;
  let speech = null;
  let singing = false;
  for (const block of body(text).split(/\n(?:[ \t]*\n)+/).filter((b) => b.trim())) {
    const actMatch = ACT.exec(block);
    if (actMatch) {
      const label = `Acto ${actMatch[1].toLowerCase()}`;
      // The print heads each act twice, on its title page and over its text.
      if (act?.label !== label) acts.push((act = { label, speeches: [] }));
      speech = null;
      continue;
    }
    if (NOTE.test(block)) continue;
    const trimmed = block.trim();
    // A direction set as a paragraph of its own, in parentheses or (Castro's) in brackets.
    if (/^[([]/.test(trimmed)) {
      if (!/[)\]]\.?$/.test(trimmed)) throw new Error(`fuenteovejuna: a direction runs on: "${trimmed.slice(0, 60)}"`);
      singing = /Cantan/.test(trimmed);
      continue;
    }
    if (!act) throw new Error(`fuenteovejuna: text before the first act: "${trimmed.slice(0, 60)}"`);
    const lines = block.split("\n");
    const heading = verseLine(lines[0]).replace(/°/g, "º");
    if (/^ {2}\S/.test(lines[0]) && HEADING.test(heading)) {
      speech = { speaker: heading, lines: [] };
      act.speeches.push(speech);
      lines.shift();
      singing = false;
      if (!lines.length) continue;
    } else if (singing) {
      speech = { speaker: SINGERS, lines: [] };
      act.speeches.push(speech);
      singing = false;
    }
    if (!speech) throw new Error(`fuenteovejuna: ${act.label} has lines with no speaker: "${trimmed.slice(0, 60)}"`);
    for (const line of lines.map(verseLine)) {
      if (!/\p{L}/u.test(line)) throw new Error(`fuenteovejuna: an empty line in "${trimmed.slice(0, 60)}"`);
      speech.lines.push(line);
    }
  }
  if (acts.length !== 3) throw new Error(`fuenteovejuna: ${acts.length} acts, not 3`);
  for (const a of acts) {
    if (a.speeches.some((s) => !s.lines.length)) throw new Error(`fuenteovejuna: ${a.label} has a speaker with no lines`);
  }
  const left = acts.flatMap((a) => a.speeches.flatMap((s) => [s.speaker, ...s.lines])).find((line) => /[[\]_]|\(_/.test(line));
  if (left) throw new Error(`fuenteovejuna: a mark of the edition is left in "${left}"`);
  return acts;
}

export default {
  id: "fuenteovejuna",
  title: "Fuenteovejuna",
  englishTitle: "Fuenteovejuna",
  language: "es",
  author: "Lope de Vega",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1619",
  description: "Desde la llegada del Comendador a la villa hasta el perdón de los Reyes Católicos a todo el pueblo, la comedia entera en sus tres actos.",
  // Lines of verse stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: "Fuenteovejuna",
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, { groupPlayLines }) =>
        parseActs(text).flatMap((act) => {
          const passages = groupPlayLines(act.speeches);
          const seams = speechSeams(passages, act.speeches, { what: `fuenteovejuna: ${act.label}` });
          return passages.map((passage, i) => ({ section: act.label, text: passage, ...seams[i] }));
        }),
    },
  ],
};
