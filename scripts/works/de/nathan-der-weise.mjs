// Nathan der Weise, Gotthold Ephraim Lessing (1729–1781): the dramatic poem of the Jew of Jerusalem, the Sultan
// Saladin and the young Templar, with the parable of the three rings at its heart, printed in 1779.
//
// Source: the Deutsches Textarchiv's transcription lessing_nathan_1779, keyed twice by non-native speakers, read with
// scripts/works/de/_dta.mjs from its core corpus's Belletristik ZIP of 10 February 2026, which that helper pins by
// SHA-256; the TEI file's own digest is pinned here too (TEI_SHA256). The printing is the first edition: "Nathan der
// Weise. Ein Dramatisches Gedicht, in fünf Aufzügen", Berlin, Christian Friedrich Voß und Sohn, 1779, in Fraktur
// (Herzog August Bibliothek Wolfenbüttel, Lo 4559, its second impression). Edition: the first edition is Lessing's
// final text, the only one printed in his lifetime; the play has no editor. Licence: the DTA's XML is CC BY-SA 4.0 and
// the text itself is in the public domain (Lessing died in 1781), so the DTA is credited (`credit`).
//
// Spelling: as printed, the typography normalised by _dta.mjs (ſ becomes s, a word broken at a line's end is joined),
// the one m the print sets with a stroke over it for a doubled m written out ("kommt"), and the hyphen of
// four "Al-Hafi" the transcription keys with blanks round it closed up. The print's
// spelling stays ("seyn", "itzt", "Mährchen"). Fraktur prints I and J with one capital letter, which the transcription
// keys as J before a consonant ("Jch", "Jhr", "Jbrahim"): that J is the keying, not the spelling, and becomes I, as
// German writes it before a consonant (frakturI, scripts/works/de/_fraktur-i.mjs).
//
// Quotation marks (QUOTES): the print repeats a quotation's opening mark at the start of every line it runs over (Al-
// Hafi giving Saladin's words, I, 3), which the DTA's reader drops (`lineQuotes: "drop"`), and closes one quotation with
// a low mark and one with a high one; as German prints them now, and as the cards pair them, both close with “.
//
// Corrections: the keyers were not native speakers, and their transcription confuses letters Fraktur sets alike (n and
// u: "branne", "Brnder", "nengier’gem"; f and long s: "Hasi" for Al-Hafi, "silzig", "felbst"). It was collated word by
// word with Gutenberg's text of the play (#9186, a modernised reading, used only to find the places to look at), and
// every place where the two differ otherwise than in spelling, and every word of the play no other text of the DTA's
// core corpus has, was read on the DTA's own page images: ERRATA puts right the 56 misreadings found, and three slips
// of the print itself where a letter turned, wrong or doubled leaves no word or no sense ("auf Tren / Und Glauben",
// "ihr nehmt / Sie Sache völlig wie sie liegt", "Sitttah"), each change made as often as it says and nowhere else.
// STRUCTURE puts right two places where the transcription keys a line of speech as part of a stage direction ("Fast
// so unerweislich, als" in the parable, III, 7; Saladin's "Sie sind doch etwa nicht schon da?", V, 7), and LINES joins
// the one verse line the print breaks for want of room ("Sich" / "untern Palmen", I, 2). Speaker headings:
// SPEAKER_FIXES.
//
// Scope: the five acts, from Daja's "Er ist es! Nathan! — Gott sey ewig Dank," to the last scene's close. Left out: the
// title page with its motto from Gellius ("Introite, nam et heic Dii sunt!"), the list of characters and the line on
// where the play takes place, the running heads and catchwords. As in the English plays and most Spanish ones of the
// catalog, the stage directions go: those set between speeches, those set in a speech, and the scene lines under the
// headings ("Scene: Flur in Nathans Hause.").
//
// Speakers: in capitals, as the cards read them, and as the print names them ("Nathan." → NATHAN, "Tempelherr." →
// TEMPELHERR, "Der Tempelherr." once → DER TEMPELHERR; the Derwisch is "Derwisch." in his first scene and "Al-Hafi."
// after it), the "und" between two who speak together in lower case (SALADIN und SITTAH). Two headings misspell a
// name ("Atl-Hafi.", "Patriatch."): SPEAKER_FIXES. Two speeches the print gives no heading: Nathan's monologue in III, 6
// and the Templar's in V, 3, whose direction names who is alone (MONOLOGUES), and the "Nur hier herein!" with which
// someone opens the door to the Templar in III, 2, as its direction says ("dem Jemand von aussen die Thüre öfnet, mit
// den Worten:"), headed JEMAND, the direction's word.
//
// Passages: the play is in blank verse, and each line keeps its line, the half lines of a verse shared between two
// speakers too. groupPlayLines (scripts/lib/chunker.mjs, bound to German) groups the lines of a scene, two to six of a
// speech or a short exchange of several, each speech opening with its speaker's name, and keeps going to the end of
// the speaker's sentence, for up to 18 lines and about 640 characters (LONG_SENTENCES), still within a card. Nothing
// is left out.
//
// Sections: one for each scene, labelled with the act and the scene as the print heads them, in its spelling: "Erster
// Aufzug, Erster Auftritt" to "Fünfter Aufzug, Letzter Auftritt". The print heads two scenes of the third act
// "Siebender Auftritt", the parable and the Templar's monologue after it; that one and the two after it are labelled as
// their places in the act require ("Achter", "Neunter", "Zehnter Auftritt"), as later editions number them, so that
// no two sections share a label.

import { speechSeams } from "../../lib/repeats.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { frakturIScene } from "./_fraktur-i.mjs";
import { dtaTei, sections, teiDocument } from "./_dta.mjs";

const ID = "nathan-der-weise";
const DIR_NAME = "lessing_nathan_1779";
const TEI_SHA256 = "36abd0496c70554471e75fec244a2cd110f4803a422f9551c465f259c2533e08";
/** The play's title, the heading of the division that holds the cast list and the acts. */
const TITLE = "Nathan der Weise.";
/** The scenes of each act as the print heads them, in order. */
const SCENES = {
  "Erster Aufzug": ["Erster", "Zweyter", "Dritter", "Vierter", "Fünfter", "Sechster"],
  "Zweyter Aufzug": ["Erster", "Zweyter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebender", "Achter", "Neunter"],
  "Dritter Aufzug": ["Erster", "Zweyter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebender", "Siebender", "Achter", "Neunter"],
  "Vierter Aufzug": ["Erster", "Zweyter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebenter", "Achter"],
  "Fünfter Aufzug": ["Erster", "Zweyter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebender", "Letzter"],
};
/** The third act's last three scenes, misnumbered in the print, as their places require (see the header). */
const RENUMBERED = { "Dritter Aufzug": ["Erster", "Zweyter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebender", "Achter", "Neunter", "Zehnter"] };
/** The monologues the print sets with no speaker's heading, by scene: who speaks them. */
const MONOLOGUES = {
  "Dritter Aufzug, Sechster Auftritt": "Nathan",
  "Fünfter Aufzug, Dritter Auftritt": "Tempelherr",
};
/** The one speech with neither heading nor speaker id: "Nur hier herein!" (III, 2), said by "Jemand" at the door. */
const NO_HEADING = { line: "Nur hier herein!", speaker: "Jemand" };
/**
 * Speaker headings the print misspells, by the DTA's speaker id and the heading as printed (without its final stop
 * or comma), each with how many times it occurs.
 */
export const SPEAKER_FIXES = {
  "ALH|Atl-Hafi": ["Al-Hafi", 1],
  "PAT|Patriatch": ["Patriarch", 1],
};

/**
 * The DTA's reading of the print's layout, put right in the TEI file before it is read: [as keyed, as printed, how
 * often]. Two lines of speech are keyed inside the stage direction above them.
 */
export const STRUCTURE = [
  [
    "erwartet.)<lb/>\nFaſt ſo unerweislich, als</stage><lb/>\n<p>Uns itzt",
    "erwartet.)</stage><lb/>\n<p>Faſt ſo unerweislich, als<lb/>\nUns itzt",
    1,
  ],
  [
    "nahet ſich Sittah.)<lb/>\nSie ſind doch etwa nicht ſchon da?</hi></stage></sp>",
    "nahet ſich Sittah.)</hi></stage><lb/>\n<p>Sie ſind doch etwa nicht ſchon da?</p></sp>",
    1,
  ],
];

/** Verse lines the print breaks for want of room, joined again: [as broken, as one line, how often]. */
export const LINES = [["Sich\nuntern Palmen", "Sich untern Palmen", 1]];

/**
 * The quotation marks as the print sets them, after the DTA's reader has dropped those it repeats at a line's start,
 * and as they are set here (see the header): [as printed, as set, how often].
 */
export const QUOTES = [
  ["seine sanfte Stimme selbst!”", "seine sanfte Stimme selbst!“", 1],
  ["Steh auf!„", "Steh auf!“", 1],
];

/**
 * What the transcription misreads, and the print's own slips (see the header): [as transcribed, as printed or put
 * right, how often], applied to the lines of the speeches, each found exactly as often as given.
 */
export const ERRATA = [
  // The m with a stroke over it the print sets for "mm", and the hyphen of four "Al - Hafi" keyed with blanks.
  ["kom\u0303t Jhr wahrlich", "kommt Jhr wahrlich", 1],
  ["Al - Hafi", "Al-Hafi", 4],
  // The keyers' misreadings: n and u, f and long s, c and e, b and h, r and t, l and i, a dash for an apostrophe.
  ["Das branne.", "Das brannte.", 1],
  ["Das hab— ich nicht", "Das hab’ ich nicht", 1],
  ["Eure Gùte", "Eure Güte", 1],
  ["Das wit Jhr besser", "Das wißt Jhr besser", 1],
  ["Die in Damaseus", "Die in Damascus", 1],
  ["Sudtilitäten gan;", "Subtilitäten ganz", 1],
  ["nicht zu ähueln", "nicht zu ähneln", 1],
  ["mit nengier’gem Blick", "mit neugier’gem Blick", 1],
  ["Des kleinern Schaües", "Des kleinern Schatzes", 1],
  ["Al-Hasi", "Al-Hafi", 3],
  ["Ursach silzig", "Ursach filzig", 1],
  ["gierig Ang’ errieth", "gierig Aug’ errieth", 1],
  ["wer nur felbst was", "wer nur selbst was", 1],
  ["gar so schercklich", "gar so schrecklich", 1],
  ["Ein Jugenmädchen", "Ein Judenmädchen", 1],
  ["Aberglauben wirzt", "Aberglauben würzt", 1],
  ["Richards Brnder", "Richards Bruder", 1],
  ["allzuhäusig", "allzuhäufig", 1],
  ["der Zug an ibm?", "der Zug an ihm?", 1],
  ["Mir von ibm?", "Mir von ihm?", 1],
  ["ein Feuster", "ein Fenster", 1],
  ["Ser Sultan will", "Der Sultan will", 1],
  ["Von Stausfen?", "Von Stauffen?", 1],
  ["des Zähle us werth", "des Zählens werth", 1],
  ["Dem Klosier", "Dem Kloster", 1],
  ["so zu kräuken", "so zu kränken", 1],
  ["Schon auszusinden", "Schon auszufinden", 1],
  ["mit Saustmuth", "mit Sanftmuth", 1],
  ["wo er siel.", "wo er fiel.", 1],
  ["Uud von da", "Und von da", 1],
  ["So zu verlenken", "So zu verrenken", 1],
  ["fragt der Pfasse", "fragt der Pfaffe", 1],
  ["es fey\nEin Mädchen", "es sey\nEin Mädchen", 1],
  ["mit vielem Beysall", "mit vielem Beyfall", 1],
  ["das Leben scheuke", "das Leben schenke", 1],
  ["erst zu veruehmen", "erst zu vernehmen", 1],
  ["Dir zauken", "Dir zanken", 1],
  ["Vrauch es nur", "Brauch es nur", 1],
  ["eines solchen Manues", "eines solchen Mannes", 1],
  ["So sich doch einem Alten", "So sieh doch einem Alten", 1],
  ["Schweinefieisch", "Schweinefleisch", 1],
  ["Trcibt mich", "Treibt mich", 1],
  ["Nur schone Nathaus!", "Nur schone Nathans!", 1],
  ["Aufs Jndenthum", "Aufs Judenthum", 1],
  ["Kind erschtack", "Kind erschrack", 1],
  ["Anch ihm nichts", "Auch ihm nichts", 1],
  ["der sie zengte", "der sie zeugte", 1],
  ["Er ficherlich", "Er sicherlich", 1],
  ["meinen Eigeusinn", "meinen Eigensinn", 1],
  ["Der Tochter gauzes", "Der Tochter ganzes", 1],
  ["denn lan", "denn lau", 1],
  ["Unglück! — Nathau!", "Unglück! — Nathan!", 1],
  ["sey gesprächicher!", "sey gesprächiger!", 1],
  ["ich schandere", "ich schaudere", 1],
  // The print's own slips: a letter turned, wrong or doubled that leaves no word, or no sense.
  ["allein auf Tren", "allein auf Treu", 1],
  ["ihr nehmt\nSie Sache", "ihr nehmt\nDie Sache", 1],
  ["Sitttah", "Sittah", 1],
];

/**
 * How far a passage may run on to finish its speaker's sentence: Lessing's periods run over twelve lines of verse and
 * more (the parable's), so a passage keeps going for up to 18 lines and about 640 characters (610 before German's
 * scaling), still within a card, before it is cut at a clause.
 */
const LONG_SENTENCES = { sentenceMax: 610, sentenceMaxLines: 18 };

/** The TEI file, pinned. */
export async function loadTei() {
  return pinned(await dtaTei("kernBelletristik", DIR_NAME), TEI_SHA256, `${ID}: ${DIR_NAME}`);
}

/** A speaker's heading as the cards read it: in capitals (ß as SS), an "und" between two names in lower case. */
export const speakerName = (printed) =>
  printed
    .split(/ (und) /)
    .map((part, i) => (i % 2 ? part : part.toUpperCase()))
    .join(" ");

/** Applies STRUCTURE to the TEI file, each as often as it says; throws otherwise. */
export function fixStructure(xml) {
  for (const [from, to, times] of STRUCTURE) {
    const found = xml.split(from).length - 1;
    if (found !== times) throw new Error(`${ID}: the layout fix "${from.slice(0, 50)}" is found ${found} times, not ${times}`);
    xml = xml.split(from).join(to);
  }
  return xml;
}

/** Replaces each [from, to, times] of `list` in `texts`, each as often as it says; throws otherwise. */
function replaceAll(texts, list, what) {
  for (const [from, to, times] of list) {
    let found = 0;
    texts = texts.map((text) => {
      const parts = text.split(from);
      found += parts.length - 1;
      return parts.join(to);
    });
    if (found !== times) throw new Error(`${ID}: the ${what} "${from}" is found ${found} times, not ${times}`);
  }
  return texts;
}

/** A paragraph's lines of verse: the blank a direction leaves, and before a mark, gone. */
const verseLines = (text) =>
  text
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").replace(/ (?=[,.;:!?])/g, "").trim())
    .filter(Boolean);

/**
 * The play: [{ label, speeches: [{ speaker, lines }] }], one for each scene, every line of verse a line, the
 * directions gone. Throws on anything it does not expect, and unless every fix is used as often as it says.
 */
export function parsePlay(xml) {
  const doc = teiDocument(fixStructure(xml), { lineBreaks: "keep", inlineStage: () => "", lineQuotes: "drop" });
  const fixes = new Map();
  const counts = {};
  const scenes = [];
  for (const section of sections(doc.body)) {
    const [title, act, scene] = section.path.map((head) => head.replace(/\.$/, ""));
    if (`${title}.` !== TITLE) throw new Error(`${ID}: a section headed "${section.path.join(" / ")}"`);
    // The cast list, under the title alone.
    if (act === undefined) {
      if (section.blocks.some((b) => b.kind !== "cast")) throw new Error(`${ID}: text before the first act`);
      continue;
    }
    const printed = SCENES[act]?.[counts[act] ?? 0];
    if (section.path.length !== 3 || `${printed} Auftritt` !== scene) {
      // The DTA starts a new run where a scene's speeches resume after a nested division; it continues the scene.
      if (scenes.at(-1)?.act === act && scenes.at(-1)?.printed === scene) {
        scenes.at(-1).blocks.push(...section.blocks);
        continue;
      }
      throw new Error(`${ID}: a section headed "${section.path.join(" / ")}"`);
    }
    const number = (RENUMBERED[act] ?? SCENES[act])[counts[act] ?? 0];
    counts[act] = (counts[act] ?? 0) + 1;
    scenes.push({ act, printed: scene, label: `${act}, ${number} Auftritt`, blocks: [...section.blocks] });
  }
  for (const [act, list] of Object.entries(SCENES)) {
    if ((counts[act] ?? 0) !== list.length) throw new Error(`${ID}: ${act} has ${counts[act] ?? 0} scenes, not ${list.length}`);
  }
  let noHeading = 0;
  const parsed = scenes.map(({ act, label, blocks }) => {
    const speeches = [];
    for (const block of blocks) {
      if (block.kind === "stage") continue;
      if (block.kind === "p") {
        if (!MONOLOGUES[label]) throw new Error(`${ID}: ${label} has a paragraph with no speaker: "${block.text.slice(0, 60)}"`);
        speeches.push({ speaker: speakerName(MONOLOGUES[label]), lines: verseLines(block.text) });
        continue;
      }
      if (block.kind !== "sp") throw new Error(`${ID}: ${label} has a ${block.kind} block`);
      if (block.parts.some((p) => p.kind === "lg")) throw new Error(`${ID}: a stanza in a speech of ${label}`);
      const lines = block.parts.filter((p) => p.kind === "p").flatMap((p) => verseLines(p.text));
      if (!lines.length) throw new Error(`${ID}: a speech with no words in ${label}`);
      if (!block.speaker && !block.who.length && lines.join(" ") === NO_HEADING.line) {
        noHeading++;
        speeches.push({ speaker: speakerName(NO_HEADING.speaker), lines });
        continue;
      }
      if (block.who.length !== 1 || !block.speaker) throw new Error(`${ID}: a speech with no heading or several ids in ${label}`);
      const heading = block.speaker.replace(/[.,]$/, "");
      const key = `${block.who[0]}|${heading}`;
      if (SPEAKER_FIXES[key]) fixes.set(key, (fixes.get(key) ?? 0) + 1);
      speeches.push({ speaker: speakerName(SPEAKER_FIXES[key]?.[0] ?? heading), lines });
    }
    if (!speeches.length) throw new Error(`${ID}: ${label} has no speech`);
    return { act, label, speeches };
  });
  if (noHeading !== 1) throw new Error(`${ID}: "${NO_HEADING.line}" found ${noHeading} times without a heading, not once`);
  for (const [key, [, times]] of Object.entries(SPEAKER_FIXES)) {
    if ((fixes.get(key) ?? 0) !== times) throw new Error(`${ID}: the heading ${key} occurs ${fixes.get(key) ?? 0} times, not ${times}`);
  }
  for (const label of Object.keys(MONOLOGUES)) {
    if (!parsed.find((s) => s.label === label)) throw new Error(`${ID}: the monologue of ${label} is missing`);
  }
  // The fixes apply to each speech's lines joined, so that LINES can join two of them; a line never holds a "\n".
  const speeches = parsed.flatMap((scene) => scene.speeches);
  let joined = speeches.map((speech) => speech.lines.join("\n"));
  joined = replaceAll(joined, LINES, "broken line");
  joined = replaceAll(joined, QUOTES, "quotation mark");
  joined = replaceAll(joined, ERRATA, "erratum");
  speeches.forEach((speech, i) => (speech.lines = joined[i].split("\n")));
  return parsed;
}

export default {
  id: ID,
  title: "Nathan der Weise",
  englishTitle: "Nathan the Wise",
  language: "de",
  author: "Gotthold Ephraim Lessing",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1779",
  description: "Von Nathans Heimkehr nach dem Brand seines Hauses über die Ringparabel bis zur Umarmung der wiedergefundenen Geschwister, das dramatische Gedicht in seinen fünf Aufzügen.",
  // Lines of verse stay on their own lines when passages are joined.
  joiner: "\n",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DIR_NAME}` },
  books: [
    {
      title: "Nathan der Weise",
      load: () => loadTei(),
      units: (xml, { groupPlayLines }) =>
        parsePlay(xml).map((scene) => frakturIScene(scene)).flatMap((scene) => {
          const passages = groupPlayLines(scene.speeches, LONG_SENTENCES);
          const seams = speechSeams(passages, scene.speeches, { what: `${ID}: ${scene.label}` });
          return passages.map((text, i) => ({ section: scene.label, text: text, ...seams[i] }));
        }),
    },
  ],
};
