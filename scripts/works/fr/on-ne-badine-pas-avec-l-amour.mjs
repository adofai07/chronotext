// On ne badine pas avec l'amour, Alfred de Musset (1810–1857): the comédie in three acts, published in the Revue des
// Deux Mondes on 1 July 1834 and in the second series of Un spectacle dans un fauteuil the same year, the year given
// (`yearLabel`); first played at the Comédie-Française in 1861.
//
// Source: Project Gutenberg #20246, "Œuvres complètes de Alfred de Musset — Tome 3" (released 2 January 2007, prepared
// by Pierre Lacaze, Suzanne Lybarger, Wilelmina Maillière and Distributed Proofreaders from Gallica's page images of
// the print), read from Gutenberg's mirror: the ebook's HTML (pg20246-images.html, cached as
// .cache/web/fr/gutenberg/pg20246-images.html) and its plain-text file (the build's .cache/gutenberg/20246.txt), each
// pinned by its SHA-256 (loadEbook below). The text is the HTML's: its markup tells a speaker's heading, a stage
// direction and a speech apart, and it keeps the print's œ, which the plain text writes "oe" ("coeur", "LE CHOEUR").
// The plain text is read against it word by word (checkAgainstText), œ and oe taken as one, and the two agree throughout.
//
// Edition: the title page reads "Œuvres complètes de Alfred de Musset, édition ornée de 28 gravures d'après les dessins
// de Bida … tome troisième, Comédies I, Paris, Édition Charpentier, L. Hébert, libraire, 1888": the collected edition
// Musset's brother Paul prepared after the poet's death, which prints the text of Comédies et proverbes (1853), the
// last Musset saw through the press, with the passages the Comédie-Française cut for the stage set between square
// brackets and the stage version's changes given after the play ("Additions et variantes"). Measured against the
// print before it was trusted: Gallica, the only host of the 1888 scan, refuses scripts, so pp. 285, 301, 337 and 355
// (about 600 words of the play) were read on the Internet Archive's scan of the same edition's 1866 printing
// (1866oeuvrescom03muss), set page for page alike. The ebook's words and punctuation agree with it throughout; it
// differs only where the 1888 printing sets the type otherwise: the capitals carry their accents (Ô, À, MAÎTRE, where
// the 1866 printing has O, A, MAITRE) and "très" takes no hyphen ("Très bien", where the 1866 printing has
// "Très-bien"), the spelling the Académie adopted in 1878. Those are left as the ebook has them.
//
// Cleaning: the square brackets go and the words between them stay: they are the edition's mark for what the stage
// version left out, not Musset's, and the text inside them is the text he published. The variants' note numbers go
// with the notes. Typography only beyond that: the italics' markup goes, and French spacing is set on each paragraph as
// it is read (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F before ; ! ? and a closing », and after «,
// U+00A0 before :, a space on each side of a dash), in place of the ebook's unspaced marks.
//
// Left out: the volume's other plays and its prefatory matter; the play's title lines ("Comédie en trois actes",
// "Publiée en 1834, représentée en 1861"), the list of characters with the actors who created the roles, the
// illustration and its caption; the "Fin de l'acte" lines and the closing "FIN DE ON NE BADINE PAS AVEC L'AMOUR."; the
// "Additions et variantes" of the stage version, which follow the play; and, as in the other plays of the catalog,
// the stage directions: each scene's setting ("Une place devant le château."), the lines that say who enters, the
// directions set as paragraphs of their own ("Il sort."), and those after a speaker's name ("MAÎTRE BLAZIUS, saluant.").
// The speeches have no directions inside them.
//
// Speakers: in capitals, as the print heads them: LE CHŒUR, MAÎTRE BLAZIUS, DAME PLUCHE, LE BARON, MAÎTRE BRIDAINE,
// PERDICAN, CAMILLE, ROSETTE, LE PAYSAN. A heading is the centred line before a speech; a centred line that a speech
// does not follow (a setting, the names of those on stage, "Entrent …") is a direction. Where a speech goes on after a
// direction set between its paragraphs (the baron's "Brisons là … Vous voilà, bonne dame Pluche?"), it stays one
// speech, the paragraph after the direction on a line of its own.
//
// Sections: one for each scene, cited as French cites a play, "Acte I, scène 1" to "Acte III, scène 8", with the
// print's numbering (five scenes in each of the first two acts, eight in the third). Musset numbers a new scene
// only where the place changes, as the edition's note to the reader says.
//
// Passages: the play is prose. Each paragraph of a speech is cut at its sentences and clauses into pieces about a line
// of the source long (PLAY_LINE_MAX, as the English plays' prose), which groupPlayLines (scripts/lib/chunker.mjs, bound
// to French) groups two to six to a passage, or a short exchange of several speeches, each speech opening with its
// speaker's name; a passage keeps going to the end of the speaker's sentence. A passage that carries on the speech the
// one before it ends with names its speaker again and records what a merge needs to join the two (speechSeams,
// scripts/lib/repeats.mjs). Nothing is left out.
//
// The reader of the play's speeches into units (sceneUnits) is exported for l-ile-des-esclaves.mjs.

import { decodeEntities } from "../../lib/html.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { GUTENBERG_MIRROR, gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { pinned } from "../../lib/sources/pin.mjs";

// ── Shared: a scene's speeches as units ───────────────────────────────────────────────────────────────────────────

/**
 * A scene's speeches ([{ speaker, lines }], each line a paragraph of prose or a line of verse, French-spaced) as units
 * { section, text, ...seam }: grouped with groupPlayLines, a paragraph cut at its sentences into pieces about a line of
 * the source long (PLAY_LINE_MAX), each passage with what it keeps for a later merge (speechSeams).
 */
export function sceneUnits({ label, speeches }, { groupPlayLines }, what) {
  if (!speeches.length || speeches.some((speech) => !speech.lines.length || speech.lines.some((line) => !line.trim()))) {
    throw new Error(`${what}: ${label} has a speech with nothing in it`);
  }
  const passages = groupPlayLines(speeches, { proseWidth: PLAY_LINE_MAX });
  const seams = speechSeams(passages, speeches, { what: `${what}: ${label}` });
  return passages.map((text, i) => ({ section: label, text, ...seams[i] }));
}

/** Roman numerals as the prints number acts and scenes, and their values. */
export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];

// ── On ne badine pas avec l'amour ────────────────────────────────────────────────────────────────────────────────

const ID = "on-ne-badine-pas-avec-l-amour";
const TITLE = "On ne badine pas avec l'amour";
const GUTENBERG = 20246;
export const SHA256 = "1ca8a900050df61b06d4138a3320fd225971bd738773b5ad97d96ed18cd2bb5e";
export const HTML_SHA256 = "e47774c4d62da946784dcd8ced952b1d633b2a72541818ed9daef01e4ee5776d";
const HTML_URL = `${GUTENBERG_MIRROR}/cache/epub/${GUTENBERG}/pg${GUTENBERG}-images.html`;
const HTML_NAME = `fr/gutenberg/pg${GUTENBERG}-images.html`;

/** The acts as the print heads them, and how many scenes each has. */
export const ACTS = [
  ["ACTE PREMIER", "I", 5],
  ["ACTE DEUXIÈME", "II", 5],
  ["ACTE TROISIÈME", "III", 8],
];
/** A scene's heading: "SCÈNE PREMIÈRE", "SCÈNE II" (the print sets a full stop after one of them). */
const SCENE = /^SCÈNE (PREMIÈRE|[IVX]+)\.?$/;
/** The speakers, as the print heads them. */
export const SPEAKERS = ["LE CHŒUR", "MAÎTRE BLAZIUS", "DAME PLUCHE", "LE BARON", "MAÎTRE BRIDAINE", "PERDICAN", "CAMILLE", "ROSETTE", "LE PAYSAN"];
/** Where the play's text starts and ends in the HTML: its title, then its first act, and its closing line. */
const TITLE_LINE = "<h2>ON NE BADINE PAS";
const START = "<h2>ACTE PREMIER</h2>";
const END = "FIN DE ON NE BADINE PAS AVEC L'AMOUR.";
/** The edition's square brackets (the passages the stage version cut), counted: one of them is never closed. */
export const BRACKETS = { open: 92, close: 91 };
/**
 * The signature of Camille's letter, which Perdican reads out in the third act: the print opens the letter with a «
 * and sets the signature on a line of its own between « and », the first in the old way of opening each paragraph of
 * a quotation again; it becomes the » that carries a quotation on (the guillemet de suite), as French sets it now and
 * as the corpus reads it.
 */
export const SIGNATURE = ["«Camille.»", "»Camille.»"];
/** The note numbers of the stage version's variants, each linked from the text, every one cut. */
export const NOTES = 18;

/** The ebook as { text, html }: the plain text (gutenbergText) and the HTML, each checked against its pin. */
export async function loadEbook(helpers) {
  const text = await gutenbergText(helpers, GUTENBERG, SHA256);
  const html = pinned(await helpers.fetchWeb(HTML_URL, HTML_NAME), HTML_SHA256, `${ID}: the HTML of Gutenberg #${GUTENBERG}`);
  return { text, html };
}

/**
 * A block's text: the page numbers and the variants' note numbers out (counted in `stats.notes`), every tag taken
 * away with its words kept, entities decoded, the brackets out (counted in `stats.brackets`), the blanks collapsed,
 * NFC.
 */
function blockText(inner, stats) {
  const text = decodeEntities(
    inner
      .replace(/<span class="pagenum">(?:<a [^>]*>)?P\. \d+(?:<\/a>)?<\/span>/g, "")
      .replace(/<a id="bad\d+"><\/a><a href="#n\d+_PAGE_\d+" class="pginternal">\d+<\/a>/g, () => {
        stats.notes += 1;
        return "";
      })
      .replace(/<br\s*\/?>/g, " ")
      .replace(/<\/?(?:i|b|span(?: class="smcap"| style="margin-left: 14em;")?)>/g, ""),
  );
  if (/[<>]/.test(text)) throw new Error(`${ID}: markup left in "${text.slice(0, 80)}"`);
  for (const mark of text) {
    if (mark === "[") stats.brackets.open += 1;
    else if (mark === "]") stats.brackets.close += 1;
  }
  return text
    .replace(/[[\]]/g, "")
    .replace(/\s+/g, " ")
    .replace(/ ([.,;:!?])/g, "$1")
    .trim()
    .normalize("NFC");
}

/** The play's blocks in order: { kind: "act" | "scene" | "center" | "direction" | "speech", text }. */
function playBlocks(html, stats) {
  const title = html.indexOf(TITLE_LINE);
  const start = html.indexOf(START, title);
  const end = html.indexOf(END);
  if (title < 0 || html.indexOf(TITLE_LINE, title + 1) >= 0 || start < 0 || end < start || html.indexOf(END, end + 1) >= 0) throw new Error(`${ID}: the play's title, first act or closing line was not found once`);
  const slice = html.slice(start, html.lastIndexOf("<p", end));
  const blocks = [];
  let at = 0;
  for (const m of slice.matchAll(/<(h2|h3)>([\s\S]*?)<\/\1>|<p(?: class="(center|didascalie)")?>([\s\S]*?)<\/p>|<hr style="width: 25%;">/g)) {
    const between = slice.slice(at, m.index).replace(/<span class="pagenum">(?:<a [^>]*>)?P\. \d+(?:<\/a>)?<\/span>/g, "");
    if (between.trim()) throw new Error(`${ID}: text outside a block: "${between.trim().slice(0, 80)}"`);
    at = m.index + m[0].length;
    if (m[0].startsWith("<hr")) continue;
    if (m[1] === "h2") blocks.push({ kind: "act", text: blockText(m[2], stats) });
    else if (m[1] === "h3") blocks.push({ kind: "scene", text: blockText(m[2], stats) });
    else {
      const text = blockText(m[4], stats);
      if (!text) continue;
      blocks.push({ kind: m[3] === "center" ? "center" : m[3] === "didascalie" ? "direction" : "speech", text });
    }
  }
  if (slice.slice(at).replace(/<span class="pagenum">(?:<a [^>]*>)?P\. \d+(?:<\/a>)?<\/span>/g, "").trim()) throw new Error(`${ID}: text after the last block`);
  return blocks;
}

/**
 * The speaker a centred line heads a speech for: the name as printed, after any "Entre" before it and without the
 * direction after it or its full stop (null for a line that names no single speaker).
 */
function headingSpeaker(text) {
  const bare = text.replace(/^Entre(?:nt)? /, "");
  const name = /^(\p{Lu}[\p{Lu} ]*\p{Lu})(?:\.|, .+\.)$/u.exec(bare)?.[1];
  return name && SPEAKERS.includes(name) ? name : null;
}

/**
 * The play as scenes: [{ label, speeches: [{ speaker, lines }] }], each paragraph French-spaced, with `left` counting
 * what was left out. Throws on anything it does not expect, so that a changed file is read on purpose.
 */
export function readPlay(html) {
  const stats = { notes: 0, brackets: { open: 0, close: 0 } };
  const blocks = playBlocks(html, stats);
  const scenes = [];
  const left = { directions: 0, headings: 0 };
  let act = -1;
  let scene = null;
  let speech = null;
  const counts = ACTS.map(() => 0);
  let signatures = 0;
  blocks.forEach((block, i) => {
    if (block.kind === "act") {
      act = ACTS.findIndex(([heading]) => heading === block.text);
      if (act < 0 || counts[act] !== 0 || (act > 0 && counts[act - 1] === 0)) throw new Error(`${ID}: "${block.text}" out of order`);
      scene = speech = null;
      return;
    }
    if (block.kind === "scene") {
      const m = SCENE.exec(block.text);
      if (!m || act < 0) throw new Error(`${ID}: a scene heading "${block.text}"`);
      counts[act] += 1;
      if ((m[1] === "PREMIÈRE" ? "I" : m[1]) !== ROMAN[counts[act] - 1]) throw new Error(`${ID}: ${ACTS[act][0]}, ${block.text} out of order`);
      scenes.push((scene = { label: `Acte ${ACTS[act][1]}, scène ${counts[act]}`, speeches: [] }));
      speech = null;
      return;
    }
    if (!scene) throw new Error(`${ID}: "${block.text.slice(0, 60)}" before the first scene`);
    if (block.kind === "direction") {
      left.directions += 1;
      return;
    }
    if (block.kind === "center") {
      // A heading if a speech follows it; else a setting, a cast line or "FIN DE L'ACTE".
      if (blocks[i + 1]?.kind !== "speech") {
        left.headings += 1;
        speech = null;
        return;
      }
      const speaker = headingSpeaker(block.text);
      if (!speaker) throw new Error(`${ID}: a speech after "${block.text}", which names no speaker`);
      scene.speeches.push((speech = { speaker, lines: [] }));
      return;
    }
    if (!speech) throw new Error(`${ID}: ${scene.label} has words with no speaker: "${block.text.slice(0, 60)}"`);
    if (block.text === SIGNATURE[0]) signatures += 1;
    speech.lines.push(frenchSpacing(block.text === SIGNATURE[0] ? SIGNATURE[1] : block.text));
  });
  counts.forEach((count, i) => {
    if (count !== ACTS[i][2]) throw new Error(`${ID}: ${ACTS[i][0]} has ${count} scenes, not ${ACTS[i][2]}`);
  });
  if (signatures !== 1) throw new Error(`${ID}: Camille's signature is found ${signatures} times`);
  if (stats.notes !== NOTES) throw new Error(`${ID}: ${stats.notes} note numbers, not ${NOTES}`);
  if (stats.brackets.open !== BRACKETS.open || stats.brackets.close !== BRACKETS.close) throw new Error(`${ID}: brackets ${JSON.stringify(stats.brackets)}`);
  return { scenes, left };
}

/** Letters and figures only, in lower case, œ as oe: what the plain text and the reading are compared by (the plain text sets the print's small capitals as capitals). */
const wordsOf = (text) => text.normalize("NFC").toLowerCase().replace(/œ/g, "oe").match(/[\p{L}\p{N}]+/gu) ?? [];

/**
 * Throws unless the speeches read from the HTML have the words of the plain text's speeches, in order: the plain text
 * read without the module's reader, from the first act to the closing line, without its headings, cast and setting
 * lines (set apart or in italics), its directions (indented six spaces), its speakers' headings, the notes' anchors and
 * the brackets.
 */
export function checkAgainstText(scenes, text) {
  const body = text.replace(/\r\n?/g, "\n");
  const from = body.indexOf("\nACTE PREMIER\n", body.indexOf("\nON NE BADINE PAS\n"));
  const to = body.indexOf(`\n${END}\n`);
  if (from < 0 || to < from) throw new Error(`${ID}: the plain text's play was not found`);
  const kept = body
    .slice(from, to)
    .split(/\n[ \t]*\n/)
    // The transcribers' marks for a centred block, "/f" and "f/".
    .map((block) => block.replace(/\[\d+\]/g, "").trim().replace(/^\[\/f\s*/, "[").replace(/\s*f\/$/, ""))
    .filter((block) => block && !/^(ACTE |SCÈNE |FIN DE L'ACTE)/.test(block))
    // A block in italics alone (a direction or a setting), or a line of who enters ("_Entrent_ LE BARON, …").
    .filter((block) => !/^\[? *_[^_]*_\.?\]?$/.test(block) && !/^\[? *_Entrent?_\]? [^_]*$/.test(block))
    .filter((block) => !/^\[?(?:LE CHOEUR, PERDICAN|LE BARON ET CAMILLE)\.\]?$/.test(block))
    .filter((block) => !new RegExp(`^\\[?(?:_Entre_\\]? )?(?:${SPEAKERS.map((s) => s.replace("Œ", "OE")).join("|")})(?:\\.|, _[^_]*_\\.)\\]?$`).test(block));
  const theirs = wordsOf(kept.join("\n"));
  const ours = wordsOf(scenes.flatMap(({ speeches }) => speeches.flatMap(({ lines }) => lines)).join("\n"));
  for (let i = 0; i < Math.max(ours.length, theirs.length); i++) {
    if (ours[i] !== theirs[i]) throw new Error(`${ID}: the reading has "${ours.slice(Math.max(0, i - 6), i + 6).join(" ")}" where the plain text has "${theirs.slice(Math.max(0, i - 6), i + 6).join(" ")}"`);
  }
}

/** The work's units: the scenes, each grouped on its own. */
export function badineUnits({ text, html }, helpers) {
  const { scenes } = readPlay(html);
  checkAgainstText(scenes, text);
  return scenes.flatMap((scene) => sceneUnits(scene, helpers, ID));
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "No Trifling with Love",
  language: "fr",
  author: "Alfred de Musset",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1834",
  description:
    "Perdican et sa cousine Camille, sortie du couvent, s'aiment sans vouloir se l'avouer, et le jeu d'orgueil où Perdican courtise la paysanne Rosette pour piquer Camille finit par la mort de Rosette, la comédie en trois actes de Musset.",
  // Lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: TITLE,
      load: (helpers) => loadEbook(helpers),
      units: (ebook, helpers) => badineUnits(ebook, helpers),
    },
  ],
};
