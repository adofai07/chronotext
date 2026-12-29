// Der gestiefelte Kater, Ludwig Tieck (1773–1853): the children's tale of the cat who makes his miller's son a king,
// played before an audience that keeps interrupting it, first printed in 1797 and revised for the second volume of
// Phantasus in 1812.
//
// Source: the Deutsches Textarchiv's transcription tieck_phantasus02_1812, keyed twice by native speakers, read with
// scripts/works/de/_dta.mjs from its core corpus's Belletristik ZIP of 10 February 2026, which that helper pins by
// SHA-256; the TEI file's own digest is pinned here too (TEI_SHA256). The printing is "Phantasus. Eine Sammlung von
// Mährchen, Erzählungen, Schauspielen und Novellen", vol. 2, Berlin, Realschulbuchhandlung, 1812, in Fraktur
// (Staatsbibliothek zu Berlin, Yw 4021-2<a> R), where the play stands between the evenings' talk of the Phantasus
// friends. Edition: the Phantasus text is Tieck's revision of the play of 1797, with its prologue, its two entr'actes
// and its epilogue, and the version it is known by. His last text, in the Schriften (vol. 5, 1828), has no clean
// transcription of its own (the one keyed text after the Schriften, Marianne Thalmann's of 1963, is a modern edition,
// and it lacks the scene that opens the third act here), so the 1812 text is the one used, as printed. Licence: the
// DTA's XML is CC BY-SA 4.0 and the text itself is in the public domain (Tieck died in 1853), so the DTA is credited
// (`credit`).
//
// Spelling: as printed, the typography normalised by _dta.mjs (ſ becomes s, a word broken at a line's end is joined).
// The print's spelling stays ("Hofnung", "melankolisch", "seyn"), and so do the dialects of its characters; the
// apostrophe, which this transcription keys as a straight mark, is set as the curved one the print has and the other
// German works of the catalog keep ("werd’ ich").
//
// Corrections: the keyers were native speakers, and their transcription is close to the print. It was collated word by
// word with TextGrid's text of the play (wdvq.0, Marianne Thalmann's edition of 1963 after the Schriften, a later
// version used only to find the places to look at), and the places where the two differ otherwise than in spelling or
// in Tieck's revisions, with every word of the play no other text of the DTA's core corpus has, were read on the DTA's
// page images: ERRATA puts right what they show, two misreadings ("den Grafen zu seyn" for "sehn") and one slip of the
// print itself that leaves no word ("Meitgeschöpfe"), each change made as often as it says and nowhere else.
//
// Scope: the play, from Fischer's "Aber ich bin doch in der That neugierig." in the prologue to the Dichter's "O du
// undankbares Jahrhundert!" at the end of the epilogue. Left out: the Phantasus talk before and after it (Theodor
// offering to read it, Clara and Auguste on what they heard), the subtitle ("Ein Kindermährchen in drei Akten, mit
// Zwischenspielen, einem Prologe und Epiloge"), the list of characters, the running heads and catchwords, the heading
// "Ballet und Gesang." in the second act and the "Völliger Schluß." after the epilogue. As in the English plays and
// most Spanish ones of the catalog, the stage directions go: those set between speeches, after a speaker's heading or
// in a speech, the scene lines ("Die Scene ist im Parterr …") among them; a heading with nothing but a direction under
// it goes with it ("Das Parterr (lacht)").
//
// Speakers: in capitals, as the cards read them, and as the print heads the speeches ("Hinze." → HINZE, "Der Dichter."
// → DER DICHTER, "Hinze der Kater." → HINZE DER KATER, "Man schreit:" → MAN SCHREIT); the print names some characters
// in two ways ("Dichter." and "Der Dichter."), which stay. SPEAKER_FIXES puts right the five headings that misspell a
// name the play spells otherwise everywhere else, the DTA's speaker ids confirming who speaks ("Hinz.", "Leutuer.", and
// "Böttcher." three times for Bötticher). In the epilogue the voices behind the curtain answer the audience under the
// heading "Hinter dem Vorhange.", which the transcription keys as a direction inside the audience's speech: it heads
// a speech of its own (HINTER DEM VORHANGE). Two speeches have no heading, the direction above them naming the
// speaker: the Wirth's monologue in III, 4 and the King's announcement that opens the epilogue (MONOLOGUES).
//
// Passages: the play is prose, with songs whose lines keep their lines. Each speech is one paragraph of the print,
// which groupPlayLines (scripts/lib/chunker.mjs, bound to German) cuts at its sentences and clauses into pieces about
// a line of the source long (PLAY_LINE_MAX, as the English plays' prose) and groups as it groups the lines of a scene,
// two to six of them or a short exchange of several speeches, each speech opening with its speaker's name; a passage
// keeps going to the end of the speaker's sentence, for up to about 640 characters (LONG_SENTENCES), still within a
// card, since the King's and Leander's periods run long. Nothing is left out.
//
// Sections: the parts of the play as the print heads them: "Prolog", the acts' scenes ("Erster Akt, Erste Scene"),
// the third act's first scene, which the print does not head ("Dritter Akt"), and "Epilog". The two entr'actes are
// both headed "Zwischenakt"; each is labelled with the act it follows ("Erster Akt, Zwischenakt", "Zweiter Akt,
// Zwischenakt"), so that no two sections share a label.

import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { dtaTei, sections, teiDocument } from "./_dta.mjs";

const ID = "der-gestiefelte-kater";
const DIR_NAME = "tieck_phantasus02_1812";
const TEI_SHA256 = "def95b1dd8f04ce443008e667720b3448f183e6e2adbb730bc233e0208a1302d";
/** The heading of the play's division in the volume, and the heading after its epilogue, where the frame resumes. */
const TITLE = "Der gestiefelte Kater.";
const AFTER = "Völliger Schluß.";
/** The sections in order (see the header). */
export const SECTIONS = [
  "Prolog",
  ...["Erste", "Zweite", "Dritte"].map((n) => `Erster Akt, ${n} Scene`),
  "Erster Akt, Zwischenakt",
  ...["Erste", "Zweite", "Dritte", "Vierte"].map((n) => `Zweiter Akt, ${n} Scene`),
  "Zweiter Akt, Zwischenakt",
  "Dritter Akt",
  ...["Erste", "Zweite", "Dritte", "Vierte", "Fünfte", "Sechste", "Siebente"].map((n) => `Dritter Akt, ${n} Scene`),
  "Epilog",
];
/** A heading inside a scene that is no part of the play's citation: the ballet that ends the second act. */
const INNER_HEADINGS = new Set(["Ballet und Gesang."]);
/** The speeches the print sets with no speaker's heading, by section: who speaks them, as the direction above names him. */
const MONOLOGUES = { "Dritter Akt, Vierte Scene": "Wirth", Epilog: "König" };
/** The direction inside a speech that heads the next words, as the print sets it (see the header). */
const VOICES = { stage: "Hinter dem Vorhange.", speaker: "Hinter dem Vorhange" };
/**
 * Speaker headings the print misspells, by the DTA's speaker id and the heading as printed (without its final mark),
 * each with how many times it occurs.
 */
export const SPEAKER_FIXES = {
  "HINZE|Hinz": ["Hinze", 1],
  "LEU|Leutuer": ["Leutner", 1],
  "BOET|Böttcher": ["Bötticher", 3],
};

/**
 * What the transcription misreads (see the header): [as transcribed, as printed, how often], applied to each speech's
 * lines joined by "\n", each found exactly as often as given.
 */
export const ERRATA = [
  // The keyers' misreadings.
  ["Nenn’ ich die Hölle mir?", "Nenn’ ich die Hölle mit?", 1],
  ["den Grafen zu seyn.", "den Grafen zu sehn.", 1],
  // A slip of the print itself: a letter that leaves no word.
  ["seiner Meitgeschöpfe", "seiner Mitgeschöpfe", 1],
];

/** How far a passage may run on to finish its speaker's sentence (610 characters before German's scaling). */
const LONG_SENTENCES = { sentenceMax: 610, sentenceMaxLines: 18 };

/** The TEI file, pinned. */
export async function loadTei() {
  return pinned(await dtaTei("kernBelletristik", DIR_NAME), TEI_SHA256, `${ID}: ${DIR_NAME}`);
}

/** A speaker's heading as the cards read it: in capitals (ß as SS). */
export const speakerName = (printed) => printed.toUpperCase();

/**
 * A paragraph of speech with its directions taken out: no blank before a mark, none doubled, none at the ends, and the
 * straight apostrophe the transcription keys set as the print's ’ (see the header).
 */
const tidy = (text) =>
  text
    .replace(/'/g, "’")
    .replace(/\s+/g, " ")
    .replace(/ (?=[,.;:!?])/g, "")
    .trim();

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

/** A speech's parts as lines: each paragraph of prose a line, each line of a song a line, the directions gone. */
const partLines = (parts) => parts.flatMap((part) => (part.kind === "p" ? [tidy(part.text)] : part.kind === "lg" ? part.lines.map(tidy) : [])).filter(Boolean);

/**
 * The play: [{ label, speeches: [{ speaker, lines }] }], one for each section, the directions gone. Throws on anything
 * it does not expect, and unless every fix is used as often as it says.
 */
export function parsePlay(xml) {
  const doc = teiDocument(xml, { inlineStage: () => "" });
  const fixes = new Map();
  const scenes = [];
  let state = null;
  let previous = [];
  let voices = 0;
  for (const section of sections(doc.body)) {
    const at = section.path.indexOf(TITLE);
    if (at < 0) {
      if (state) break;
      continue;
    }
    const path = section.path.slice(at + 1);
    if (path.includes(AFTER)) break;
    // The subtitle and the list of characters, under the title alone.
    if (!state) {
      if (path.length || section.blocks.some((b) => b.kind !== "cast" && b.kind !== "p")) throw new Error(`${ID}: the play does not open on its title`);
      state = { act: null, scene: null };
      previous = path;
      continue;
    }
    // The headings this run opens, after those it shares with the run before (the DTA nests the acts unevenly).
    let shared = 0;
    while (shared < path.length && path[shared] === previous[shared]) shared++;
    const opened = path.slice(shared);
    previous = path;
    let label = scenes.at(-1)?.label;
    for (const heading of opened) {
      if (INNER_HEADINGS.has(heading)) continue;
      const name = heading.replace(/\.$/, "");
      if (/^(Prolog|Epilog|\S+ Akt)$/.test(name)) state = { act: name, scene: null };
      else if (/^(\S+ Scene|Zwischenakt)$/.test(name)) state = { ...state, scene: name };
      else throw new Error(`${ID}: a heading "${heading}"`);
      label = state.scene ? `${state.act}, ${state.scene}` : state.act;
    }
    if (scenes.at(-1)?.label !== label) {
      if (label !== SECTIONS[scenes.length]) throw new Error(`${ID}: the section "${label}" where "${SECTIONS[scenes.length]}" was expected`);
      scenes.push({ label, speeches: [] });
    }
    const scene = scenes.at(-1);
    for (const block of section.blocks) {
      if (block.kind === "stage") continue;
      if (block.kind === "p") {
        if (!MONOLOGUES[label]) throw new Error(`${ID}: ${label} has a paragraph with no speaker: "${block.text.slice(0, 60)}"`);
        scene.speeches.push({ speaker: speakerName(MONOLOGUES[label]), lines: [tidy(block.text)] });
        continue;
      }
      if (block.kind !== "sp") throw new Error(`${ID}: ${label} has a ${block.kind} block`);
      const printed = block.speaker?.replace(/[.,:]$/, "");
      if (!printed || block.who.length !== 1) throw new Error(`${ID}: a speech with no heading or several ids in ${label}`);
      const key = `${block.who[0]}|${printed}`;
      if (SPEAKER_FIXES[key]) fixes.set(key, (fixes.get(key) ?? 0) + 1);
      const speaker = speakerName(SPEAKER_FIXES[key]?.[0] ?? printed);
      const split = block.parts.findIndex((part) => part.kind === "stage" && part.text === VOICES.stage);
      const own = split < 0 ? block.parts : block.parts.slice(0, split);
      const lines = partLines(own);
      // A heading with only a direction under it ("Das Parterr (lacht)").
      if (lines.length) scene.speeches.push({ speaker, lines });
      if (split >= 0) {
        voices++;
        scene.speeches.push({ speaker: speakerName(VOICES.speaker), lines: partLines(block.parts.slice(split + 1)) });
      }
    }
  }
  if (scenes.length !== SECTIONS.length) throw new Error(`${ID}: ${scenes.length} sections, not ${SECTIONS.length}`);
  if (voices !== 1) throw new Error(`${ID}: "${VOICES.stage}" heads ${voices} speeches, not 1`);
  for (const [key, [, times]] of Object.entries(SPEAKER_FIXES)) {
    if ((fixes.get(key) ?? 0) !== times) throw new Error(`${ID}: the heading ${key} occurs ${fixes.get(key) ?? 0} times, not ${times}`);
  }
  for (const scene of scenes) if (!scene.speeches.length || scene.speeches.some((s) => !s.lines.length)) throw new Error(`${ID}: ${scene.label} has a speech with no words`);
  const speeches = scenes.flatMap((scene) => scene.speeches);
  const fixed = replaceAll(speeches.map((speech) => speech.lines.join("\n")), ERRATA, "erratum");
  speeches.forEach((speech, i) => (speech.lines = fixed[i].split("\n")));
  return scenes;
}

export default {
  id: ID,
  title: "Der gestiefelte Kater",
  englishTitle: "Puss in Boots",
  language: "de",
  author: "Ludwig Tieck",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1812",
  description: "Vom Parterre, das ein Kindermärchen auf seinem Theater nicht dulden will, bis zum Dichter, der dem undankbaren Jahrhundert die Bühne überlässt, das Märchenspiel mit Prolog, Zwischenakten und Epilog.",
  // Lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DIR_NAME}` },
  books: [
    {
      title: "Der gestiefelte Kater",
      load: () => loadTei(),
      units: (xml, { groupPlayLines }) =>
        parsePlay(xml).flatMap((scene) => {
          const passages = groupPlayLines(scene.speeches, { proseWidth: PLAY_LINE_MAX, ...LONG_SENTENCES });
          const seams = speechSeams(passages, scene.speeches, { what: `${ID}: ${scene.label}` });
          return passages.map((text, i) => ({ section: scene.label, text: text, ...seams[i] }));
        }),
    },
  ],
};
