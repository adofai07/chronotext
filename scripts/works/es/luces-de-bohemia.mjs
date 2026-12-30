// Luces de bohemia, Ramón del Valle-Inclán (1866–1936), the esperpento in the fifteen scenes of its book version
// (Opera omnia XIX, Madrid, Renacimiento, 1924), which adds scenes II, VI and XI to the twelve the weekly España
// serialised in 1920. Its year is the serial's and the book's, "1920 / 1924", as la-celestina gives the Comedia's and
// the Tragicomedia's, since the text is the book's.
//
// Source: Project Gutenberg #68745 (released 14 August 2022), pinned by the SHA-256 of the file as the build's
// fetchText returns it and read with scripts/works/es/_gutenberg.mjs. The transcriber (from the Biblioteca Digital
// Hispánica's scans of the 1924 printing, whose colophon dates it 30 June 1924 at the Imprenta Cervantina) corrected
// the printer's errors, modernised the spelling to the Real Academia's rules of 2010, and took out some dashes inside
// paragraphs and some commas between a subject and its verb, as the modern editions do; that is the text here.
//
// Scope: "La acción en un Madrid absurdo, brillante y hambriento.", then the fifteen scenes, from "Hora crepuscular."
// to the drunkard's "¡Cráneo previlegiado!". Left out: the transcriber's note, the series title, the Dramatis
// personæ, the colophon and the index the transcription adds. One slip is fixed: a speaker's heading run onto the end
// of the speech before it ("Podemos suicidarnos colectivamente. MADAMA COLLET"), where every other heading has a line
// of its own.
//
// Stage directions: Valle-Inclán's acotaciones are the esperpento's narrative prose, set in italics as paragraphs of
// their own between the speeches ("Hora crepuscular. Un guardillón con ventano angosto, lleno de sol…"), and they
// place a passage in its scene as nothing else does, so unlike the English plays this one keeps them, each on a line
// of its own and without a speaker's name. The play has no directions inside a speech. Italics elsewhere (the
// titles of newspapers and books, a Latin tag) lose their marks. Each scene opens with an acotación whose first
// words, the scene's place, the print sets in small capitals and the transcription in capitals ("HORA CREPUSCULAR.",
// "ZAGUÁN EN EL MINISTERIO DE LA GOBERNACIÓN."); in capitals before a full stop the card would read them as a
// speaker's name, so they are set in sentence case as the transcription's ÍNDICE sets the places, which keeps the
// capitals of a name ("Hora crepuscular.", "Zaguán en el Ministerio de la Gobernación.", "Un patio en el cementerio
// del Este."). Where the place runs on past the ÍNDICE's words ("RINCONADA EN COSTANILLA, Y UNA IGLESIA BARROCA POR
// FONDO."), the rest of it is set in lower case.
//
// Passages: a speech is prose but for the lines of verse Max and Rubén recite, which the print sets in from the
// margin and which keep their lines. groupPlayLines (scripts/lib/chunker.mjs, bound to Spanish) cuts the prose at its
// sentences and clauses into pieces about a line of the source long (PLAY_LINE_MAX, as the English plays' prose) and
// groups the lines of a scene, each speech opening with its speaker's name in capitals as the print sets it ("MAX.
// Vuelve a leerme la carta del Buey Apis."); an acotación is grouped as a speech whose speaker is DIRECTION, which
// names nobody and is taken out of the passage again. A passage keeps going to the end of the speaker's sentence;
// nothing is left out. A passage that carries on the speech the one before it ends with names its speaker again; it
// records that name, what parted the two (a space inside a paragraph, a line break between two) and the marks the cut
// added (speechSeams, scripts/lib/repeats.mjs), so that a merge of the two reads as one speech. One that carries on an
// acotación names nobody once DIRECTION is taken out, and records only what parted the two.
//
// Sections: the scenes as the print heads them, "Escena primera" to "Escena decimocuarta" and "Escena última".

import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { gutenbergText } from "./_gutenberg.mjs";

const GUTENBERG = 68745;
const SHA256 = "f3c2b080fe4d700147ae58503d8aab87717175bb8078249aa9ed0b47835dc5ed";

/** The play's setting, the line before the first scene, which opens the first. */
const SETTING = "La acción en un Madrid absurdo, brillante y hambriento.";
const SCENE = /^ESCENA ([A-ZÁÉÍÓÚ]+)$/;
/** The scenes' ordinals as the print heads them. */
const SCENES = ["PRIMERA", "SEGUNDA", "TERCERA", "CUARTA", "QUINTA", "SEXTA", "SÉPTIMA", "OCTAVA", "NOVENA", "DÉCIMA", "UNDÉCIMA", "DUODÉCIMA", "DECIMOTERCIA", "DECIMOCUARTA", "ÚLTIMA"];
/** A speaker's heading: a paragraph of capitals alone ("MAX", "LA VOZ DE CLAUDINITA", "LECTURA DE DON LATINO"). */
const HEADING = /^[A-ZÁÉÍÓÚÑÜ][A-ZÁÉÍÓÚÑÜ ]*$/;
/**
 * U+E011 (private use): the speaker of an acotación while the scene is grouped, so that groupPlayLines sets it on a
 * line of its own; it names nobody, and goes again with the full stop and the space groupPlayLines puts after it.
 */
const DIRECTION = "\uE011";
/** The print's line of spaced dots for the unheard half of a telephone call (Escena octava). */
const PAUSE = /^(?:· )+·$/;
/** A scene's line in the transcription's ÍNDICE: its ordinal, its place in sentence case, and its page. */
const INDEX_LINE = /^ {2}ESCENA ([A-ZÁÉÍÓÚ]+)\. (.+?)\. +\d+$/gm;
/** [as the transcription has it, as the print sets it] (see the header). */
const ERRATA = [["Podemos suicidarnos colectivamente. MADAMA COLLET\n", "Podemos suicidarnos colectivamente.\n\nMADAMA COLLET\n"]];

/** The text from the setting line up to the colophon, with ERRATA applied. */
function body(text) {
  const start = text.indexOf(`\n${SETTING}\n`);
  const end = text.search(/^ {2}ACABOSE DE IMPRIMIR ESTE LIBRO$/m);
  if (start < 0 || end < start) throw new Error("luces-de-bohemia: the setting line or the colophon was not found");
  let out = text.slice(start + 1, end);
  for (const [wrong, right] of ERRATA) {
    if (out.split(wrong).length !== 2) throw new Error(`luces-de-bohemia: erratum "${wrong.trim()}" not found once`);
    out = out.replace(wrong, right);
  }
  return out;
}

/**
 * A paragraph's text: the lines of verse set in from the margin each a line, wrapped prose joined, italics unmarked
 * and Distributed Proofreaders' -- set as the dash it stands for. A line of spaced dots, where the print leaves out
 * what the voice at the other end of Dieguito's telephone says, stays as a line of its own.
 */
function paragraphLines(block) {
  const lines = block.split("\n");
  const verse = lines.every((line) => /^ {2,}\S/.test(line));
  const text = (verse ? lines.map((line) => line.trim()) : [lines.map((line) => line.trim()).join(" ")]).map((line) =>
    line.replace(/_/g, "").replace(/--/g, "—").replace(/\s+/g, " ").trim(),
  );
  if (text.some((line) => !/\p{L}/u.test(line) && !PAUSE.test(line))) throw new Error(`luces-de-bohemia: an empty line in "${block.slice(0, 60)}"`);
  return text;
}

/** The scenes' places, in order, as the ÍNDICE sets them ("Zaguán en el Ministerio de la Gobernación"). */
function places(text) {
  const at = text.lastIndexOf("\nÍNDICE\n");
  const lines = at < 0 ? [] : [...text.slice(at).matchAll(INDEX_LINE)];
  if (lines.map((line) => line[1]).join() !== SCENES.join()) throw new Error("luces-de-bohemia: the index does not list the fifteen scenes in order");
  return lines.map((line) => line[2]);
}

/**
 * A scene's opening acotación with its place, which the transcription sets in capitals, in sentence case as the
 * index sets it (see the header); the words in capitals after the place up to the full stop that closes it, which the
 * index leaves out ("RINCONADA EN COSTANILLA, Y UNA IGLESIA BARROCA POR FONDO."), in lower case.
 */
function placeInSentenceCase(line, place, label) {
  const head = line.slice(0, place.length);
  if (!/^\p{Lu}{2}/u.test(head) || head.toUpperCase() !== place.toUpperCase() || /\p{L}/u.test(line.charAt(place.length))) {
    throw new Error(`luces-de-bohemia: ${label} does not open with its place in capitals, "${place}": "${line.slice(0, 60)}"`);
  }
  return place + line.slice(place.length).replace(/^[^\p{Ll}.:]*(?=\. )/u, (caps) => caps.toLowerCase());
}

/** The scenes in order: [{ label, speeches: [{ speaker, lines }] }], an acotación a speech of DIRECTION's. */
export function parseScenes(text) {
  const placeOf = places(text);
  const scenes = [];
  let scene = { label: null, speeches: [] };
  const opening = scene.speeches;
  let speech = null;
  // The place of the scene last headed, until its opening acotación has been read.
  let place = null;
  for (const block of body(text).split(/\n(?:[ \t]*\n)+/).filter((b) => b.trim())) {
    const trimmed = block.trim();
    const sceneMatch = SCENE.exec(trimmed);
    if (sceneMatch) {
      const ordinal = sceneMatch[1];
      if (ordinal !== SCENES[scenes.length]) throw new Error(`luces-de-bohemia: scene ${scenes.length + 1} is headed "${trimmed}"`);
      if (place) throw new Error(`luces-de-bohemia: ${scene.label} has no acotación to open it`);
      const speeches = scenes.length === 0 ? opening : [];
      place = placeOf[scenes.length];
      scenes.push((scene = { label: `Escena ${ordinal.toLowerCase()}`, speeches }));
      speech = null;
      continue;
    }
    if (HEADING.test(trimmed)) {
      if (place) throw new Error(`luces-de-bohemia: ${scene.label} opens with a speech, not with its place`);
      speech = { speaker: trimmed, lines: [] };
      scene.speeches.push(speech);
      continue;
    }
    // An acotación: a paragraph in italics, or the setting line before the first scene.
    if ((trimmed.startsWith("_") && trimmed.endsWith("_")) || trimmed === SETTING) {
      const lines = paragraphLines(trimmed);
      if (place) {
        lines[0] = placeInSentenceCase(lines[0], place, scene.label);
        place = null;
      }
      scene.speeches.push({ speaker: DIRECTION, lines });
      speech = null;
      continue;
    }
    if (!speech) throw new Error(`luces-de-bohemia: ${scene.label ?? "the opening"} has words with no speaker: "${trimmed.slice(0, 60)}"`);
    speech.lines.push(...paragraphLines(block));
  }
  if (place) throw new Error(`luces-de-bohemia: ${scene.label} has no acotación to open it`);
  if (scenes.length !== SCENES.length) throw new Error(`luces-de-bohemia: ${scenes.length} scenes, not ${SCENES.length}`);
  for (const s of scenes) {
    if (s.speeches.some((sp) => !sp.lines.length)) throw new Error(`luces-de-bohemia: ${s.label} has a speaker with no words`);
  }
  return scenes;
}

/** A grouped passage without the name of DIRECTION, the speaker of the acotaciones. */
function withoutDirection(passage) {
  const text = passage.replaceAll(`${DIRECTION}. `, "");
  if (text.includes(DIRECTION)) throw new Error(`luces-de-bohemia: a direction mark is left in "${text.slice(0, 60)}"`);
  return text;
}

/**
 * What a passage keeps for a later merge (speechSeams), as it reads once DIRECTION's name is taken out: the speaker's
 * name a passage that carries on a speech repeats, which one that carries on an acotación no longer has, what parted
 * the two, and the marks the cut added.
 */
function seamWithoutDirection({ speaker, ...seam }) {
  if (`${seam.opens ?? ""}${seam.closes ?? ""}`.includes(DIRECTION)) throw new Error(`luces-de-bohemia: a direction mark in a seam: ${JSON.stringify(seam)}`);
  return { ...seam, ...(speaker && speaker !== `${DIRECTION}. ` ? { speaker } : {}) };
}

/** A scene's units: its passages without DIRECTION's name, each with its seam. */
function sceneUnits(scene, groupPlayLines) {
  const passages = groupPlayLines(scene.speeches, { proseWidth: PLAY_LINE_MAX });
  const seams = speechSeams(passages, scene.speeches, { what: `luces-de-bohemia: ${scene.label}` });
  return passages.map((passage, i) => ({ section: scene.label, text: withoutDirection(passage), ...seamWithoutDirection(seams[i]) }));
}

export default {
  id: "luces-de-bohemia",
  title: "Luces de bohemia",
  englishTitle: "Bohemian Lights",
  language: "es",
  author: "Ramón del Valle-Inclán",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1920 / 1924",
  description: "Desde la buhardilla de Max Estrella, poeta ciego, hasta la taberna de Pica Lagartos tras su muerte, el esperpento entero en sus quince escenas.",
  // Lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: "Luces de bohemia",
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, { groupPlayLines }) => parseScenes(text).flatMap((scene) => sceneUnits(scene, groupPlayLines)),
    },
  ],
};
