// El sí de las niñas, Leandro Fernández de Moratín (1760–1828), first played in Madrid in January 1806.
//
// Source: Project Gutenberg #50027 (released 21 September 2015), pinned by the SHA-256 of the file as the build's
// fetchText returns it and read with scripts/works/es/_gutenberg.mjs. The printing is "El sí de las niñas. Comedia
// en tres actos", Barcelona, Librería Mayol (hoy Viuda Bartumeus), 1875, transcribed by Distributed Proofreaders from
// HathiTrust's scans. Its transcriber kept the old spelling (muger, esponer, sereis), made each word's spelling the
// one the print uses most, paired the ¡ ! and ¿ ? and set the ellipses as three points; that is the text here.
//
// Scope: the three acts, from Don Diego's "¿No han venido todavía?" to his "Hijos, bendita sea la de Dios.". Left
// out: the transcriber's note and the index the transcription adds, the title page with the epigraph it takes from
// Act III, the list of characters and the setting (a posada in Alcalá de Henares, from seven in the evening to five
// in the morning), the printer's line and "FIN.". As in the English plays of the catalog, the stage directions go:
// those set as paragraphs of their own, the cast line under each scene heading (and Act II's "TEATRO OSCURO."), and
// those set in a speech in parentheses and italics ("Rita (Apartándose de la ventana vuelve despues.) amiga" → "Rita
// amiga"). The parentheses of the dialogue itself, which are not in italics ("(Dios le haya coronado de gloria)"),
// stay, and so does the letter Don Diego reads out in Act III, in its «».
//
// Speakers: the print abbreviates them (D. DIE., D.ª FCA., CALAM.); each passage names them as the list of
// characters does, in capitals: DON DIEGO, DON CARLOS, DOÑA FRANCISCA, DOÑA IRENE, RITA, SIMON, CALAMOCHA. A
// paragraph with no speaker after a direction (Doña Francisca at the window in Act III, Scene II: "Yo soy...") goes on
// with the speech before it.
//
// Passages: the play is prose, so each speech is one paragraph of the print, which groupPlayLines (scripts/lib/
// chunker.mjs, bound to Spanish) cuts at its sentences and clauses into pieces about a line of the source long
// (PLAY_LINE_MAX, as the English plays' prose) and groups as it groups the lines of a scene, each speech opening
// with its speaker's name ("DON DIEGO. ¿No han venido todavía?\nSIMON. No Señor."). A passage keeps going to the
// end of the speaker's sentence; nothing is left out. A passage that carries on the speech the one before it ends
// with names its speaker again; it records that name, what parted the two (a space inside a paragraph, a line break
// between two) and the marks the cut added (speechSeams, scripts/lib/repeats.mjs), so that a merge of the two reads as
// one speech.
//
// Sections: one for each scene, labelled with the act as the print names it and the scene's number as it prints it:
// "Acto primero, escena I" to "Acto tercero, escena XIII".

import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { gutenbergText } from "./_gutenberg.mjs";

const GUTENBERG = 50027;
const SHA256 = "df2c51a0c90d5885df56c213ab6dfc7cd0319e74eb111760c2829c8a6a276987";

/** The speakers as the print abbreviates them, and as its list of characters names them. */
const SPEAKERS = {
  "D. DIE.": "DON DIEGO",
  "D. CAR.": "DON CARLOS",
  "D.ª FCA.": "DOÑA FRANCISCA",
  "D.ª IRE.": "DOÑA IRENE",
  "RITA.": "RITA",
  "SIMON.": "SIMON",
  "CALAM.": "CALAMOCHA",
};
const SPEECH = new RegExp(`^(${Object.keys(SPEAKERS).map((k) => k.replace(/[.]/g, "\\.")).join("|")})\\s+`);
const ACT = /^ACTO (PRIMERO|SEGUNDO|TERCERO)\.$/;
const SCENE = /^ESCENA ([IVXL]+)\.$/;
/** A stage direction in parentheses and italics, which may run over lines. */
const DIRECTION = /\(_[^)]*_\)/g;
/** A cast line under a scene heading: names in capitals, with any direction in it taken out ("SIMON, DOÑA IRENE."). */
const CAST = /^[A-ZÁÉÍÓÚÑ.ª ,]+$/;
/** The scenes of each act in the print: nine in Act I, sixteen in Act II, thirteen in Act III. */
const SCENES = { primero: 9, segundo: 16, tercero: 13 };

/** The play's paragraphs, from the first act's heading up to "FIN.", their wrapped lines joined. */
function paragraphs(text) {
  const start = text.search(/^ACTO PRIMERO\.$/m);
  const end = text.search(/^FIN\.$/m);
  if (start < 0 || end < start) throw new Error("el-si-de-las-ninas: the first act or the end was not found");
  return text
    .slice(start, end)
    .split(/\n(?:[ \t]*\n)+/)
    .map((block) => block.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);
}

/** A speech's words without the directions set in it, its italics and the blanks they leave. */
const spoken = (text) =>
  text
    .replace(DIRECTION, " ")
    .replace(/_/g, "")
    .replace(/\s+([,.;:!?…»])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

/** The scenes in order: [{ label, speeches: [{ speaker, lines }] }], every speech a line per paragraph. */
export function parseScenes(text) {
  const scenes = [];
  let act = null;
  let scene = null;
  let speech = null;
  let castNext = false;
  for (const paragraph of paragraphs(text)) {
    const actMatch = ACT.exec(paragraph);
    const sceneMatch = SCENE.exec(paragraph);
    if (actMatch) {
      act = actMatch[1].toLowerCase();
      scene = speech = null;
      continue;
    }
    if (sceneMatch) {
      if (!act) throw new Error(`el-si-de-las-ninas: a scene before the first act`);
      scenes.push((scene = { act, label: `Acto ${act}, escena ${sceneMatch[1]}`, speeches: [] }));
      speech = null;
      castNext = true;
      continue;
    }
    if (!scene) throw new Error(`el-si-de-las-ninas: text before the first scene: "${paragraph.slice(0, 60)}"`);
    const words = spoken(paragraph);
    // The cast line under the heading, or Act II's "TEATRO OSCURO." in its place.
    if (castNext) {
      castNext = false;
      if (CAST.test(words)) continue;
    }
    // A direction set as a paragraph of its own.
    if (!/\p{L}/u.test(words)) continue;
    const m = SPEECH.exec(paragraph);
    if (m) {
      const line = spoken(paragraph.slice(m[0].length));
      speech = { speaker: SPEAKERS[m[1]], lines: [] };
      scene.speeches.push(speech);
      // A speech may open with a direction and go on in the next paragraph (Act III, Scene II).
      if (/\p{L}/u.test(line)) speech.lines.push(line);
    } else if (speech) {
      speech.lines.push(words);
    } else {
      throw new Error(`el-si-de-las-ninas: ${scene.label} has text before its first speaker: "${paragraph.slice(0, 60)}"`);
    }
  }
  for (const [act, count] of Object.entries(SCENES)) {
    const found = scenes.filter((s) => s.act === act).length;
    if (found !== count) throw new Error(`el-si-de-las-ninas: Acto ${act} has ${found} scenes, not ${count}`);
  }
  for (const s of scenes) {
    if (!s.speeches.length || s.speeches.some((sp) => !sp.lines.length)) throw new Error(`el-si-de-las-ninas: ${s.label} has a speech with no words`);
  }
  return scenes;
}

export default {
  id: "el-si-de-las-ninas",
  title: "El sí de las niñas",
  englishTitle: "The Maidens' Consent",
  language: "es",
  author: "Leandro Fernández de Moratín",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1806",
  description: "Desde la impaciencia de don Diego en la posada de Alcalá hasta su bendición a doña Francisca y don Carlos, la comedia entera en sus tres actos.",
  // Lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: "El sí de las niñas",
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, { groupPlayLines }) =>
        parseScenes(text).flatMap((scene) => {
          const passages = groupPlayLines(scene.speeches, { proseWidth: PLAY_LINE_MAX });
          const seams = speechSeams(passages, scene.speeches, { what: `el-si-de-las-ninas: ${scene.label}` });
          return passages.map((passage, i) => ({ section: scene.label, text: passage, ...seams[i] }));
        }),
    },
  ],
};
