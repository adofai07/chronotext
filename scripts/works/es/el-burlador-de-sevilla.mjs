// El burlador de Sevilla y convidado de piedra, Tirso de Molina, in the text printed in 1630.
//
// Source: Spanish Wikisource, "El burlador de Sevilla y convidado de piedra (1907)" at a pinned revision (REVID),
// rendered by MediaWiki and read with scripts/works/es/_wikisource.mjs (cached as .cache/web/es/ws/parse-1695192.json).
// The page is transcluded from the 33 proofread pages of the scan "Comedias de Tirso de Molina - Tomo II (1907).djvu"
// (pp. 681–713): Emilio Cotarelo's edition in the Nueva Biblioteca de Autores Españoles, vol. 9 (Madrid, Bailly-
// Baillière, 1907), which gives the text of 1630 with the variants of the edition of 1649 in its footnotes. The page's
// reader drops the footnotes, and so does the book: the variants are Cotarelo's apparatus, not the play. The digest of
// the page's paragraphs is pinned, so that a proofreader's later change to a scan page fails the build instead of
// changing the book. The edition keeps the accents of its day (fué, dió, á, ó).
//
// Scope: the three jornadas, from Isabela's "Duque Octavio, por aquí / podrás salir más seguro." to the King's "Y el
// sepulcro se traslade / en San Francisco en Madrid, / para memoria más grande.". Left out: the title page and the list
// of characters before them, the jornada and scene headings, and the stage directions, as in the English plays of the
// catalog: the line under each scene's heading that names who is on stage ("Don Pedro, Don Juan y La Guarda."), which
// the print sets in small capitals and italics, and every parenthesis with italics in it, 69 of them ("(Vase.)", "(Vase
// Isabela.)", "(Ap.)", Cotarelo's "(sic)"), one running over two lines. The 23 parentheses of the dialogue, which have
// none ("(Esto en prudencia consiste.)", "(que para admirarte nombro)"), stay, as do the words the print sets in
// italics inside a line ("Sí, que velha en portugués", "El Convidado de piedra."), which lose only their italics.
// Cotarelo's one addition in brackets goes, as the text of 1630 does not have it ("También podéis [á] Octavio
// prevenille", where his note gives the reading of 1649, "prevenirle"; ADDED).
//
// Speakers: each speech opens with its speaker's name in capitals, as the print heads it, its abbreviations written out
// ("D. Juan." DON JUAN, "Catalin." CATALINÓN, "D. Gonz." DON GONZALO, "Criad. 1.º" CRIADO 1.º): the print's names stay
// as they are, so Octavio speaks as DUQUE in Jornada primera, escena IX, where the print calls him so, the Marqués de
// la Mota as MOTA, and both kings as REY. A character alone on stage speaks with no heading after the line that names
// him ("Tisbea.", "Don Juan."), which is that heading. Three kinds of speech have only a direction for a heading: the
// songs after "(Cantan.)" are the MÚSICOS', as the print heads the serenade of Jornada segunda ("Músicos. (Cantan.)");
// the two cries "(Dentro.)" from offstage, whose speaker the print does not name, are DENTRO's, the print's own word,
// and the speech one breaks into goes on after it ("(Dentro.) ¡Que me ahogo!", in Tisbea's soliloquy); and "(Dice
// Tisbea dentro:)" is TISBEA's. The print's abridged refrain "«Lindo sale el sol, etc." does not close its quotation,
// and its passage closes it.
//
// Passages: the play is in verse, and each line keeps its line. groupPlayLines (scripts/lib/chunker.mjs, bound to
// Spanish) groups the lines of a scene, two to six of a speech or a short exchange of several, each speech opening with
// its speaker's name, and keeps going to the end of the speaker's sentence. It runs a line that opens in lower case
// onto the line before, as English prose wrapped in its lines would be, but this print opens every line that does not
// start a sentence in lower case ("Duque Octavio, por aquí / podrás salir más seguro."), so while the lines are grouped
// each such line opens with KEEP_LINE, which is taken out again (as fuenteovejuna.mjs does). The songs, letters and
// sayings quoted in «» run over several lines, and where a passage cuts one, it is closed and reopened (balanceAngles),
// as groupPlayLines does with “”. Nothing is left out. A passage that carries on the speech the one before it ends
// with names its speaker again; it records that name, the line break that parted the two and the marks the cut added
// (speechSeams, scripts/lib/repeats.mjs), so that a merge of the two reads as one speech.
//
// Sections: one for each scene, labelled with the jornada as the print names it and the scene's number in Roman figures
// ("ESCENA PRIMERA" → "escena I"): "Jornada primera, escena I" to "Jornada tercera, escena XXVI".

import { speechSeams } from "../../lib/repeats.mjs";
import { BREAK, pinned, renderedText, wsRendered } from "./_wikisource.mjs";

const ID = "el-burlador-de-sevilla";
/** The page at its pinned revision, and the digest of its paragraphs as rendered. */
const REVID = 1695192;
const PAGE = "El burlador de Sevilla y convidado de piedra (1907)";
const SHA256 = "295ab20d1a1fb004fbe8a399d398f53e4bd964c85ab87246b16639b697537c7c";
/** The jornadas as the print heads them, and how many scenes each has. */
const JORNADAS = [
  ["JORNADA PRIMERA", 19],
  ["JORNADA SEGUNDA", 22],
  ["JORNADA TERCERA", 26],
];
const SCENE = /^ESCENA ([IVXL]+|PRIMERA)$/;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI"];
/**
 * Where the rendered page sets small capitals and italics, while it is read: marks the play does not use (playLines
 * checks), so that the paragraphs keep where each opens and closes.
 */
const CAPS = ["{", "}"];
const ITALIC = ["‹", "›"];
/**
 * The speakers' headings as the print sets them (in small capitals, with the full stop), and the names they stand
 * for.
 */
export const SPEAKERS = {
  "D. Juan.": "DON JUAN",
  "Don Juan.": "DON JUAN",
  "Catalin.": "CATALINÓN",
  "Mota.": "MOTA",
  "Rey.": "REY",
  "Octavio.": "OCTAVIO",
  "Duque.": "DUQUE",
  "D. Gonz.": "DON GONZALO",
  "Don Gonzalo.": "DON GONZALO",
  "D. Pedr.": "DON PEDRO",
  "D. Dieg.": "DON DIEGO",
  "Don Diego.": "DON DIEGO",
  "Isabela.": "ISABELA",
  "Tisbea.": "TISBEA",
  "Aminta.": "AMINTA",
  "Batricio.": "BATRICIO",
  "Gaseno.": "GASENO",
  "Ripio.": "RIPIO",
  "Fabio.": "FABIO",
  "Belisa.": "BELISA",
  "Coridón.": "CORIDÓN",
  "Corid.": "CORIDÓN",
  "Anfriso.": "ANFRISO",
  "Ana.": "ANA",
  "Mujer.": "MUJER",
  "Criado.": "CRIADO",
  "Criad. 1.º": "CRIADO 1.º",
  "Criad. 2.º": "CRIADO 2.º",
  "Criad 2.º": "CRIADO 2.º",
  "Músicos.": "MÚSICOS",
  "Músico.": "MÚSICO",
};
/**
 * The directions that stand for a speaker's heading (see the header), once the italics of a parenthesis are inside it:
 * [the direction, who speaks, whether the speech it breaks into goes on after the cry].
 */
const VOICES = [
  ["(‹Cantan.›)", "MÚSICOS", false],
  ["(‹Cantan:›)", "MÚSICOS", false],
  ["(‹Cantan dentro.›)", "MÚSICOS", false],
  ["(‹Dentro.›)", "DENTRO", true],
  ["(‹Dice› Tisbea ‹dentro:›)", "TISBEA", false],
];
/** Cotarelo's one addition in brackets, which the text of 1630 does not have: [as he prints it, without it]. */
const ADDED = [["También podéis [á] Octavio prevenille.", "También podéis Octavio prevenille."]];
/** How often each direction of VOICES stands in the play. */
const VOICE_COUNT = 13;
/** A direction of VOICES while the lines are read: "{=NAME}". */
const voiceMark = (speaker) => `${CAPS[0]}=${speaker}${CAPS[1]}`;
/**
 * U+E012 (private use), set before a line that opens in lower case while the lines are grouped, so that
 * groupPlayLines keeps it on a line of its own (see the header); taken out of every passage again.
 */
const KEEP_LINE = "\uE012";

/** A rendered page with its small capitals and italics marked (see CAPS and ITALIC). */
const markFaces = (html) =>
  html
    .replace(/<span style="font-variant: small-caps;">([^<]*)<\/span>/g, `${CAPS[0]}$1${CAPS[1]}`)
    .replace(/<i(?:\s[^>]*)?>/g, ITALIC[0])
    .replace(/<\/i>/g, ITALIC[1]);

/**
 * The play's lines, from its paragraphs as rendered with their faces marked: a parenthesis whose italics open or close
 * outside it ("‹(Vanse y sale› …)›") holds them inside, a full stop after small capitals goes inside them ("Don
 * Juan}." "Mota}{.}"), the directions of VOICES become their speakers' marks, Cotarelo's addition goes (ADDED), and
 * every other parenthesis with italics in it goes, with a full stop after it, over a line break where it runs over two.
 */
export function playLines(paragraphs) {
  let text = paragraphs.join("\n");
  text = text.replaceAll("‹(", "(‹").replaceAll(")›", "›)").replaceAll(")}", "})").replaceAll("}{.}", ".}").replaceAll("}.", ".}");
  let voices = 0;
  for (const [direction, speaker] of VOICES) {
    voices += text.split(direction).length - 1;
    text = text.replaceAll(direction, voiceMark(speaker));
  }
  if (voices !== VOICE_COUNT) throw new Error(`${ID}: ${voices} directions that head a speech, not ${VOICE_COUNT}`);
  for (const [added, without] of ADDED) {
    if (text.split(added).length !== 2) throw new Error(`${ID}: "${added}" is not found exactly once`);
    text = text.replace(added, without);
  }
  if (/[[\]]/.test(text)) throw new Error(`${ID}: a bracket is left in the play`);
  // A full stop after a direction is the direction's where the line before it has its own mark, or nothing.
  text = text.replace(/([ \t]*)\((?=[^()]*‹)[^()]*\)(\.?)/g, (_, space, stop, at) => (stop && !/(?:^|\n|[.!?,;:»])$/.test(text.slice(0, at)) ? stop : ""));
  return text.split("\n").map((line) => line.trim());
}

/** A line that names who is on stage and does nothing else: small capitals and italics, joined by "y" and marks. */
const namesCast = (line) => line.replace(/\{[^{}]*\}|‹[^‹›]*›/g, "").replace(/\by\b/g, "").replace(/[\s.,;:—–-]/g, "") === "";

/** A line that ends a sentence. */
const endsSentence = (line) => /[.!?][»”)]*$/.test(line);

/** The play's scenes from its rendered page: [{ label, speeches: [{ speaker, lines }] }]. */
export function playScenes(html) {
  const plain = pinned(renderedText(html).paragraphs, SHA256, `${ID}: ${PAGE}`);
  const marks = [...CAPS, ...ITALIC];
  if (plain.some((paragraph) => marks.some((mark) => paragraph.includes(mark)))) throw new Error(`${ID}: the play uses a mark kept for its faces`);
  const { paragraphs, missingPages } = renderedText(markFaces(html));
  if (missingPages.length) throw new Error(`${ID}: the page lacks ${missingPages.join(", ")}`);
  const scenes = [];
  let jornada = -1;
  let scene = null;
  let speech = null;
  // Whether the lines read are still the scene's cast, under its heading.
  let cast = false;
  const open = (speaker, resume) => {
    if (speech && !speech.lines.length) {
      if (speech.speaker !== speaker) throw new Error(`${ID}: ${scene.label}: ${speech.speaker} speaks no line before ${speaker}`);
      scene.speeches.pop();
    }
    speech = { speaker, lines: [], resume };
    scene.speeches.push(speech);
  };
  for (const line of playLines(paragraphs)) {
    if (!line || line === BREAK) continue;
    if (JORNADAS[jornada + 1]?.[0] === line) {
      jornada++;
      scene = null;
      continue;
    }
    if (jornada < 0) continue;
    const heading = SCENE.exec(line);
    if (heading) {
      const number = heading[1] === "PRIMERA" ? "I" : heading[1];
      const act = JORNADAS[jornada][0].replace(/^JORNADA (\w+)$/, (_, n) => `Jornada ${n.toLowerCase()}`);
      const count = scenes.filter((s) => s.jornada === jornada).length;
      if (number !== ROMAN[count]) throw new Error(`${ID}: ${act} has scene ${number} after ${count}`);
      scenes.push((scene = { jornada, label: `${act}, escena ${number}`, speeches: [] }));
      speech = null;
      cast = true;
      continue;
    }
    if (!scene) throw new Error(`${ID}: a line before the first scene of a jornada: "${line}"`);
    // A heading on a line of its own, or the line that names a character alone on stage, who speaks next.
    const alone = /^\{([^{}=]+)\}$/.exec(line);
    if (alone && SPEAKERS[alone[1]]) {
      open(SPEAKERS[alone[1]]);
      cast = false;
      continue;
    }
    if (cast && namesCast(line)) continue;
    cast = false;
    let rest = line;
    const label = /^\{([^{}=]+)\}\s*/.exec(rest);
    if (label) {
      if (!SPEAKERS[label[1]]) throw new Error(`${ID}: ${scene.label}: an unknown speaker "${label[1]}"`);
      open(SPEAKERS[label[1]]);
      // "Músicos. (Cantan.)": the heading names the singers already.
      rest = rest.slice(label[0].length).replace(/^\{=[^{}]+\}\s*/, "");
    }
    const voice = /^\{=([^{}]+)\}\s*/.exec(rest);
    if (voice) {
      const resumes = VOICES.find(([, speaker]) => speaker === voice[1])[2];
      open(voice[1], resumes ? speech?.speaker : undefined);
      rest = rest.slice(voice[0].length);
    }
    if (!rest) continue;
    if (!speech) throw new Error(`${ID}: ${scene.label}: a line with no speaker: "${rest}"`);
    // The speech a cry from offstage broke into goes on once the cry is over.
    if (!label && speech.lines.length && speech.resume && endsSentence(speech.lines.at(-1))) open(speech.resume);
    const words = rest.replace(/[‹›]/g, "");
    if (/[{}]/.test(words)) throw new Error(`${ID}: ${scene.label}: a mark left in "${rest}"`);
    speech.lines.push(words);
  }
  JORNADAS.forEach(([name, count], i) => {
    const found = scenes.filter((s) => s.jornada === i).length;
    if (found !== count) throw new Error(`${ID}: ${name} has ${found} scenes, not ${count}`);
  });
  for (const s of scenes) {
    if (!s.speeches.length || s.speeches.some((sp) => !sp.lines.length)) throw new Error(`${ID}: ${s.label} has a speech with no lines`);
  }
  return scenes.map(({ label, speeches }) => ({ label, speeches: speeches.map(({ speaker, lines }) => ({ speaker, lines })) }));
}

/**
 * A scene's passages with the «» of a quotation they cut paired: groupPlayLines balances only “”, and the songs,
 * letters and sayings quoted in «» run over several lines. A passage that opens inside a quotation reopens it after its
 * speaker's name, and one that ends inside closes it, as groupPlayLines does with “” (and la-vida-es-sueno.mjs and
 * fuenteovejuna.mjs with their own).
 */
export function balanceAngles(passages) {
  let depth = 0;
  return passages.map((passage) => {
    let text = depth > 0 ? passage.replace(/^(.*?\. )/, `$1${"«".repeat(depth)}`) : passage;
    for (const [mark] of passage.matchAll(/[«»]/g)) depth = Math.max(0, depth + (mark === "«" ? 1 : -1));
    if (depth > 0) text += "»".repeat(depth);
    return text;
  });
}

/** groupPlayLines on a scene's speeches, every line kept on its own line (see KEEP_LINE) and every «» paired. */
function groupScene(speeches, groupPlayLines) {
  const marked = speeches.map((s) => ({ ...s, lines: s.lines.map((line) => (/^[a-z]/.test(line) ? `${KEEP_LINE}${line}` : line)) }));
  return balanceAngles(groupPlayLines(marked).map((passage) => passage.replaceAll(KEEP_LINE, "")));
}

/** A scene's units, each with what it keeps for a later merge (speechSeams), read against the speeches as printed. */
function sceneUnits(scene, groupPlayLines) {
  const passages = groupScene(scene.speeches, groupPlayLines);
  const seams = speechSeams(passages, scene.speeches, { what: `${ID}: ${scene.label}` });
  return passages.map((passage, i) => ({ section: scene.label, text: passage, ...seams[i] }));
}

export default {
  id: ID,
  title: "El burlador de Sevilla y convidado de piedra",
  englishTitle: "The Trickster of Seville and the Stone Guest",
  language: "es",
  author: "Tirso de Molina",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1630",
  description: "Desde la burla de don Juan a la duquesa Isabela en Nápoles hasta la cena con la estatua del comendador, la comedia entera en sus tres jornadas.",
  // Lines of verse stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: "El burlador de Sevilla y convidado de piedra",
      load: (helpers) => wsRendered(helpers, REVID, { title: PAGE }),
      units: (page, { groupPlayLines }) => playScenes(page.html).flatMap((scene) => sceneUnits(scene, groupPlayLines)),
    },
  ],
};
