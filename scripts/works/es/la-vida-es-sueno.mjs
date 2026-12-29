// La vida es sueño, Pedro Calderón de la Barca (1600–1681), first printed in the Primera parte de comedias de don
// Pedro Calderón de la Barca (Madrid, 1636).
//
// Source: Spanish Wikisource, the three jornadas "La vida es sueño/I", "/II" and "/III" at pinned revisions (JORNADAS),
// rendered by MediaWiki and read with scripts/works/es/_wikisource.mjs (cached as .cache/web/es/ws/parse-<revid>.json).
// Each page is transcluded from the proofread pages of the scan "La vida es sueño.djvu", a printing of Insel-Verlag,
// Leipzig (printed by Otto Spamer; the year is not printed), which keeps the old spelling (fué, dispertar, prision,
// accion). The digest of each page's paragraphs is pinned, so that a proofreader's later change to a scan page fails
// the build instead of changing the book. The play's main page holds only the title page, the list of characters and
// a note on Calderón by the publisher, and is not read.
//
// Scope: the three jornadas, from Rosaura's "Hipogrifo violento" to Segismundo's "Perdón, pues de pechos nobles es
// tan propio el perdonarlas.". Left out: the page title, the jornada and scene headings, and the stage directions, as
// in the English plays of the catalog: the settings, the cast line under each scene heading, the directions in
// italics or in parentheses inside a line ("Porque no sepas que sé (Asela.)", "CLOT. (Dentro.)", "(Vase.)") and the
// few the print sets as a line of their own outside italics ("Prisión del Príncipe en la torre."; DIRECTION_LINES).
// A parenthesis is a direction when it is in italics, or ends in a full stop with neither ¡ nor ¿ in it; the
// parentheses of the dialogue ("(Mejor diré funesta boca)", "(¡Ay de mí!)") stay. An aside keeps its parentheses
// and loses the print's "Ap." ("(Ap. ¡Oh si supiera quién es!)" → "(¡Oh si supiera quién es!)"), and an "(Ap.)" or
// "(Ap. á su ama.)" before one goes. The words the print sets in italics inside a line ("en el filósofo leo /
// Nicomédes") and the song Clarín threatens to sing ("Clarin que rompe el albor / No suena mejor.") lose only their
// italics.
//
// Cleaning: the transcription keeps many of the scan's misreadings, and only those that no printing could have are
// mended: a brace for the parenthesis that opens a direction ("{Suenan dentro cadenas.)"), "!" for the ¡ that opens a
// cry ("(!Ay de mí!)"), the space after ¿ or ¡ ("¿ Quién eres?"), an apostrophe before a line's first word ("'Tanto
// sonoro instrumento"), the typographic ligature ﬂ, a stray "ti" on a line of its own, and the slips in ERRATA ("Que
// Dios le ha, dado á. un cristal", "Si no soy ]o que parezco", and the bracket that closes Clotaldo's aside "(Este es
// Clarín … pasó á Polonia mi afrenta.]", so that its parenthesis pairs). The full stops where the verse wants a comma
// ("Que el que me dan las leyes del destino. / Ciega y desesperada") cannot be told from the print's own without the
// scan, and stay. A line the transcription wraps opens in lower case, where every line of the print opens with a
// capital, and runs on after the line before ("Guardas desta torre, que entrar / aquí nos dejasteis" → one line); a
// word the scan breaks with a hyphen at the end of the line before is whole again ("fingimien- / tos," →
// "fingimientos,").
// Caution: the jornadas' scan pages are all marked proofread ("Corregido", djvu pp. 9–80, in December 2026), but the
// misreadings they keep show they were not read against the print, and this module has not read them so either: the
// reader is told (`caution: "unproofread"`).
//
// Speakers: the print abbreviates them (ROS., CLAR., SEGIS.); each speech opens with the name the list of characters
// gives, in capitals: ROSAURA, CLARIN, SEGISMUNDO, CLOTALDO, BASILIO, ASTOLFO, ESTRELLA; the soldiers and servants as
// the print names them, its "1°" set as the ordinal "1º" ("SOLDADO 1º", "CRIADO 2º"), and TOD. as TODOS.
//
// Passages: the play is in verse, and each line keeps its line (the romances, which the print sets two octosyllables
// to a line, keep its long lines). groupPlayLines (scripts/lib/chunker.mjs, bound to Spanish) groups the lines of a
// scene, two to six of a speech or a short exchange of several, each speech opening with its speaker's name, and
// keeps going to the end of the speaker's sentence. The speeches quoted in «» run over several lines, and where a
// passage cuts one, groupPlayLines closes it and reopens it after the next passage's first speaker's name, as it does
// with “”. Nothing is left out. A passage that carries on the speech the one before it ends with names its speaker
// again; it records that name, what parted the two and the marks the cut added (speechSeams, scripts/lib/repeats.mjs),
// so that a merge of the two reads as one speech.
//
// Sections: one for each scene, labelled with the jornada as the print names it and the scene's number in Roman
// figures, as most of its headings print it ("ESCENA PRIMERA" → "escena I"): "Jornada primera, escena I" to
// "Jornada tercera, escena XIV".

import { speechSeams } from "../../lib/repeats.mjs";
import { BREAK, pinned, renderedText, wsRenderedPages } from "./_wikisource.mjs";

/** The jornadas: their pages at pinned revisions, the digests of their paragraphs as rendered, and their scenes. */
const JORNADAS = [
  { revid: 1643271, title: "La vida es sueño/I", sha256: "835527cd3cc5a436a02e1173266199ba6ec02207e5e77be8bde933d8784401ba", heading: "JORNADA PRIMERA", scenes: 8 },
  { revid: 1643272, title: "La vida es sueño/II", sha256: "cea75d76a2119989ab448343ca49f95333ad9fc388aefa92917c88db8ee8cede", heading: "JORNADA SEGUNDA", scenes: 19 },
  { revid: 1643273, title: "La vida es sueño/III", sha256: "d9362716046e8ae2d9cbe7d8093e13491f973fcc88ac11bef7db7b90a397d0b2", heading: "JORNADA TERCERA", scenes: 14 },
];
/** U+E021 and U+E022 (private use): where the rendered page opens and closes italics, while a page is read. */
const ITALIC = "\uE021";
const ROMAN = "\uE022";
const SCENE = /^ESCENA ([IVXL]+|PRIMERA)$/i;
/** The speakers as the print abbreviates them, and as its list of characters names them. */
const SPEAKERS = { ROS: "ROSAURA", CLAR: "CLARIN", SEGIS: "SEGISMUNDO", CLOT: "CLOTALDO", BAS: "BASILIO", AST: "ASTOLFO", ESTR: "ESTRELLA", TOD: "TODOS", SOLD: "SOLDADO" };
/** A speech's opening: an abbreviated name (the full stop is sometimes missing), a full one, or a numbered one. */
const SPEECH = new RegExp(
  `^(?:(${Object.keys(SPEAKERS).join("|")})\\.?\\s|(TODOS LOS SOLDADOS|TODOS|VOCES DE UNOS|VOCES DE OTROS|VOCES|UN SOLDADO|SOLDADOS|UN CRIADO)\\.\\s|(SOLDADO|CRIADO) ([12])[°º*]\\.?\\s)`,
);
/** Directions the print sets as lines of their own outside italics, and a stray line of the transcription. */
const DIRECTION_LINES = new Set(["Prisión del Príncipe en la torre.", "Criados.", "ti"]);
/**
 * The scenes of one character alone, whose speech opens with no heading: the cast line under the scene's heading
 * names its speaker ("Rosaura.").
 */
const SOLE_SPEAKERS = {
  "Jornada segunda, escena XIII": "ROSAURA",
  "Jornada segunda, escena XIX": "SEGISMUNDO",
  "Jornada tercera, escena I": "CLARIN",
};
/** The song in italics Clarín threatens to sing (Jornada II, Escena II), which is his speech. */
const SUNG = new Set(["Clarin que rompe el albor", "No suena mejor."]);
/** [as the transcription has it, as the print must read], each found once (see the header). */
const ERRATA = [
  ["Que Dios le ha, dado á. un cristal,", "Que Dios le ha dado á un cristal,"],
  ["A un pez, á un bruto y á, un ave?", "A un pez, á un bruto y á un ave?"],
  ["¡Escucha, aguarda, detente!? Qué confuso laberinto", "¡Escucha, aguarda, detente! ¿Qué confuso laberinto"],
  ["Que á mí nada me da pena»", "Que á mí nada me da pena,"],
  ["Si no soy ]o que parezco", "Si no soy lo que parezco"],
  // The aside Clotaldo opens with "(Ap. Este es Clarín", which the scan closes with a bracket.
  ["pasó á Polonia mi afrenta.]", "pasó á Polonia mi afrenta.)"],
];

/** A rendered page with its italics marked, so that the paragraphs keep where they open and close. */
const markItalics = (html) => html.replace(/<i(?:\s[^>]*)?>/g, ITALIC).replace(/<\/i>/g, ROMAN);

/**
 * A page's lines without its directions (see the header): the paragraphs as one text, a blank line between two, with
 * the directions in italics taken out (a parenthesis opened in italics runs to its closing mark, over lines and
 * paragraphs: "(Cógele en los brazos … volviendo á salir / inmediatamente.)"), the italic lines of settings and casts
 * taken out, and the italics left inside a line of verse unmarked.
 */
function pageLines(paragraphs) {
  let text = paragraphs.join("\n\n").replace(/\{(?=[^{}()\n]*\))/g, "(");
  text = text.replace(new RegExp(`\\(\\s*${ITALIC}[^)]*\\)`, "g"), "");
  text = text.replace(new RegExp(`${ITALIC}\\s*\\([^)]*\\)`, "g"), "");
  text = text.replace(new RegExp(`${ITALIC}([^${ROMAN}]*)${ROMAN}`, "g"), (span, words, at) => {
    const before = text.slice(text.lastIndexOf("\n", at - 1) + 1, at);
    const after = text.slice(at + span.length).split("\n")[0];
    const wholeLines = !/\S/.test(before.replace(/[\uE021\uE022]/g, "")) && !/\S/.test(after.replace(/[\uE021\uE022]/g, ""));
    return SUNG.has(words.trim()) || !wholeLines ? words : "";
  });
  return text.replace(/[\uE021\uE022]/g, "").split("\n");
}

/** A parenthesis in a line of verse as the passage shows it: a direction goes, an aside loses its "Ap." (see the header). */
function parenthesis(match, inside) {
  if (/^Ap\.?\s*(?:(?:á|al)\s[^)]*)?$/.test(inside)) return "";
  if (/^Ap\.\s+(?=[¡¿!\p{Lu}])/u.test(inside)) return `(${inside.replace(/^Ap\.\s+/, "")})`;
  if (/^\p{Lu}/u.test(inside) && /\.$/.test(inside) && !/[¡¿!?]/.test(inside)) return "";
  return match;
}

/** A line of verse cleaned as the header says, its directions out. */
const verseLine = (line) =>
  line
    .replace(/\(!/g, "(¡")
    .replace(/^!(?=\p{Lu})/u, "¡")
    .replace(/([¿¡])\s+/g, "$1")
    .replace(/^'(?=\p{Lu})/u, "")
    .replace(/ﬂ/g, "fl")
    .replace(/\(([^()]*)\)/g, parenthesis)
    .replace(/\(Ap\.\s+(?=[¡¿\p{Lu}])/u, "(")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

/** One jornada's scenes: [{ label, speeches: [{ speaker, lines }] }]. */
export function parseJornada(paragraphs, { heading, scenes: count }) {
  const act = heading.replace(/^JORNADA (\w+)$/, (_, n) => `Jornada ${n.toLowerCase()}`);
  let text = pageLines(paragraphs).join("\n");
  for (const [wrong, right] of ERRATA) {
    if (text.includes(wrong)) {
      if (text.split(wrong).length !== 2) throw new Error(`la-vida-es-sueno: erratum "${wrong}" found more than once`);
      text = text.replace(wrong, right);
    }
  }
  const scenes = [];
  let scene = null;
  let speech = null;
  let started = false;
  for (const raw of text.split("\n")) {
    const trimmed = raw.trim();
    if (!trimmed || trimmed === BREAK || DIRECTION_LINES.has(trimmed)) continue;
    if (trimmed === heading) {
      started = true;
      continue;
    }
    if (!started) continue;
    const sceneMatch = SCENE.exec(trimmed);
    if (sceneMatch) {
      const number = /^primera$/i.test(sceneMatch[1]) ? "I" : sceneMatch[1].toUpperCase();
      scenes.push((scene = { label: `${act}, escena ${number}`, speeches: [] }));
      speech = null;
      continue;
    }
    if (!scene) throw new Error(`la-vida-es-sueno: ${act} has text before its first scene: "${trimmed}"`);
    const m = SPEECH.exec(trimmed);
    let words = trimmed;
    if (m) {
      const speaker = m[1] ? SPEAKERS[m[1]] : m[2] ?? `${m[3]} ${m[4]}º`;
      speech = { speaker, lines: [] };
      scene.speeches.push(speech);
      words = trimmed.slice(m[0].length);
    }
    const line = verseLine(words);
    if (!/\p{L}/u.test(line)) continue;
    if (!speech && SOLE_SPEAKERS[scene.label]) {
      speech = { speaker: SOLE_SPEAKERS[scene.label], lines: [] };
      scene.speeches.push(speech);
    }
    if (!speech) throw new Error(`la-vida-es-sueno: ${scene.label} has a line with no speaker: "${line}"`);
    // A line the transcription wrapped runs on after the line before, and a word the scan broke at the end of that
    // line with a hyphen is whole again ("fingimien-" and "tos," → "fingimientos,").
    if (/^\p{Ll}/u.test(line) && speech.lines.length) {
      const last = speech.lines.length - 1;
      const before = speech.lines[last];
      speech.lines[last] = /\p{L}-$/u.test(before) ? `${before.slice(0, -1)}${line}` : `${before} ${line}`;
    } else speech.lines.push(line);
  }
  if (scenes.length !== count) throw new Error(`la-vida-es-sueno: ${act} has ${scenes.length} scenes, not ${count}`);
  for (const s of scenes) {
    if (!s.speeches.length || s.speeches.some((sp) => !sp.lines.length)) throw new Error(`la-vida-es-sueno: ${s.label} has a speech with no lines`);
  }
  return scenes;
}

/**
 * The play's scenes from the three jornadas' pages as wsRenderedPages gives them ([{ html }], in order), each page
 * checked against the digest of its paragraphs and for scan pages nobody has typed.
 */
export function playScenes(pages) {
  if (pages.length !== JORNADAS.length) throw new Error(`la-vida-es-sueno: ${pages.length} pages, not ${JORNADAS.length}`);
  return pages.flatMap((page, i) => {
    const jornada = JORNADAS[i];
    pinned(renderedText(page.html).paragraphs, jornada.sha256, `la-vida-es-sueno: ${jornada.title}`);
    const { paragraphs, missingPages } = renderedText(markItalics(page.html));
    if (missingPages.length) throw new Error(`la-vida-es-sueno: ${jornada.title} lacks ${missingPages.join(", ")}`);
    return parseJornada(paragraphs, jornada);
  });
}

export default {
  id: "la-vida-es-sueno",
  title: "La vida es sueño",
  englishTitle: "Life Is a Dream",
  language: "es",
  author: "Pedro Calderón de la Barca",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1636",
  description: "Desde Rosaura perdida en los montes de Polonia hasta el perdón del príncipe que aprendió en sueños, la comedia entera en sus tres jornadas.",
  caution: "unproofread",
  // Lines of verse stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: "La vida es sueño",
      load: (helpers) => wsRenderedPages(helpers, JORNADAS.map(({ revid, title }) => [revid, title])),
      units: (pages, { groupPlayLines }) =>
        playScenes(pages).flatMap((scene) => {
          const passages = groupPlayLines(scene.speeches);
          const seams = speechSeams(passages, scene.speeches, { what: `la-vida-es-sueno: ${scene.label}` });
          return passages.map((passage, i) => ({ section: scene.label, text: passage, ...seams[i] }));
        }),
    },
  ],
};
