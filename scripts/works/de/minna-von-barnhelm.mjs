// Minna von Barnhelm, oder das Soldatenglück, Gotthold Ephraim Lessing (1729–1781): the comedy of the discharged Major
// von Tellheim and the Saxon heiress who follows him to Berlin at the end of the Seven Years' War, printed in 1767
// and first played in Hamburg that autumn.
//
// Source: the Deutsches Textarchiv's transcription lessing_minna_1767, keyed twice by non-native speakers, read with
// scripts/works/de/_dta.mjs from its core corpus's Belletristik ZIP of 10 February 2026, which that helper pins by
// SHA-256; the TEI file's own digest is pinned here too (TEI_SHA256). The printing is the first edition: "Minna von
// Barnhelm, oder das Soldatenglück. Ein Lustspiel in fünf Aufzügen", Berlin, Christian Friedrich Voß, 1767, in
// Fraktur (Herzog August Bibliothek Wolfenbüttel, Lo 4504). Edition: the first edition is the famous original, the
// text of the first performances; Lessing's later printings change it only in detail, and the play has no editor.
// Licence: the DTA's XML is CC BY-SA 4.0 and the text itself is in the public domain (Lessing died in 1781), so the
// DTA is credited (`credit`).
//
// Spelling: as printed, the typography normalised by _dta.mjs (ſ becomes s, a word broken at a line's end is joined).
// The print's spelling stays ("Wirth", "Schurcke", "seyn"), and so does the Chevalier de la Marliniere's French and his
// broken German, with the print's accents and its "&" ("Vous me connoissés", "& il n’y a point"). The Fraktur sign for
// "etc." under the King's letter stays as printed ("König ꝛc."). Fraktur prints I and J with one capital letter, which
// the transcription keys as J before a consonant ("Jch", "Jhr", Riccaut's "Jk bin"): that J is the keying, not the
// spelling, and becomes I, as German writes it before a consonant (frakturI, scripts/works/de/_fraktur-i.mjs).
//
// Quotation marks (QUOTES): the print opens and closes a quotation with the same low mark („Dato … angelangt„), sets a
// high one in the two bills read out in I, 8 (”Was ”der Herr Major mir schuldig …”), and repeats the opening mark at the
// start of every line a quotation runs over. As German prints them now, and as the cards pair them, a quotation
// opens with „ and closes with “: the repeated marks go (the DTA's reader drops the low ones, `lineQuotes: "drop"`, and
// QUOTES the high ones), each closing mark becomes “, and the three quotations the print leaves open at their end (the
// King's letter in V, 9, its salutation and its text, and the second bill) are closed after their last word.
//
// Corrections: the keyers were not native speakers, and their transcription confuses letters Fraktur and its Antiqua
// set alike ("etzen" for "setzen", "Wanse", "Sehen" for "Gehen", "auffi" for the Chevalier's "aussi"). It was collated
// word by word with Gutenberg's text of the play (#9187, a modernised reading of the 1767 text, used only to find the
// places to look at), and every place where the two differ otherwise than in spelling, and every word of the play no
// other text of the DTA's core corpus has, was read on the DTA's own page images. ERRATA puts right the fourteen
// misreadings found, two words broken at a line's end whose hyphen the print keeps in any case ("tout-à-fait"), and
// four slips of the print itself, a letter dropped or doubled that leaves no word ("Augenlick", "nachkommme"), each
// change made as often as it says and nowhere else; STRUCTURE puts right the one place where the transcription reads a
// name in a speech as a new speaker's heading. Speaker headings: SPEAKER_FIXES.
//
// Scope: the five acts, from Just's "Schurcke von einem Wirthe!" to Werner's "Ueber zehn Jahr ist Sie Frau
// Generalinn, oder Wittwe!". Left out: the title page, the list of characters and the line on where the play takes
// place, the running heads and catchwords, and "Ende der Minna von Barnhelm, oder des Soldatenglücks.". As in the
// English plays and most Spanish ones of the catalog, the stage directions go: those set between speeches and those
// set in a speech in parentheses ("er hohlt aus, und erwacht durch die Bewegung"). A heading with nothing but a
// direction under it (Franciska coming out of the Fräulein's room, III, 10) goes with it.
//
// Speakers: in capitals, as the cards read them, and as the print names them ("Das Fräulein." → DAS FRÄULEIN, "Der
// Wirth." → DER WIRTH). The print shortens Tellheim's name with a full stop, which the cards cannot take inside a name:
// "v. Tellheim." is written out as the cast list names him (VON TELLHEIM), and one heading misspells the Chevalier's
// name ("Riccant."). Three scenes are monologues the print gives no speaker's heading, since the direction above them
// names who is alone (Werner in III, 6, Tellheim in IV, 8 and V, 2): MONOLOGUES names them.
//
// Passages: the play is prose. Each speech is one paragraph of the print, which groupPlayLines (scripts/lib/
// chunker.mjs, bound to German) cuts at its sentences and clauses into pieces about a line of the source long
// (PLAY_LINE_MAX, as the English plays' prose) and groups as it groups the lines of a scene, two to six of them or a
// short exchange of several speeches, each speech opening with its speaker's name; a passage keeps going to the end of
// the speaker's sentence. Nothing is left out.
//
// Sections: one for each scene, labelled with the act and the scene as the print heads them, in its spelling:
// "Erster Aufzug, Erster Auftritt" to "Fünfter Aufzug, Funfzehnter Auftritt".

import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { frakturIScene } from "./_fraktur-i.mjs";
import { dtaTei, sections, teiDocument } from "./_dta.mjs";

const ID = "minna-von-barnhelm";
const DIR_NAME = "lessing_minna_1767";
const TEI_SHA256 = "2d1f26c7ebb253b1f90320fcfeb9e49b61ab2b7b3e5ca8b3cd0da14cd54764b4";
/** The scenes of each act in the print. */
const SCENES = { "Erster Aufzug": 12, "Zweyter Aufzug": 9, "Dritter Aufzug": 12, "Vierter Aufzug": 8, "Fünfter Aufzug": 15 };
/** The monologues the print sets with no speaker's heading, by scene: who speaks them. */
const MONOLOGUES = {
  "Dritter Aufzug, Sechster Auftritt": "Werner",
  "Vierter Aufzug, Achter Auftritt": "von Tellheim",
  "Fünfter Aufzug, Zweyter Auftritt": "von Tellheim",
};
/**
 * Speaker headings the print shortens or misspells, by the DTA's speaker id and the heading as printed (without its
 * final stop), each with how many times it occurs.
 */
export const SPEAKER_FIXES = {
  "TEL|v. Tellheim": ["von Tellheim", 261],
  "TEL|v Tellheim": ["von Tellheim", 1],
  "RIC|Riccant": ["Riccaut", 1],
};
/** The end of the play, set as a paragraph of its own after the last speech. */
const END = "Ende der Minna von Barnhelm, oder des Soldatenglücks.";

/**
 * The quotation marks as the print sets them, after the DTA's reader has dropped the low marks it repeats at a line's
 * start, and as they are set here (see the header): [as printed, as set, how often].
 */
export const QUOTES = [
  // The first bill, Just's (I, 8): the high marks repeated at each line's start, one of them inside a word broken at
  // the line's end ("Klei-" / "”nigkeiten"), and the opening and closing ones.
  ["”Was ”der Herr Major", "„Was der Herr Major", 1],
  ["einen ”halben Monat", "einen halben Monat", 1],
  ["6 Thaler, ”macht", "6 Thaler, macht", 1],
  ["an Klei-”nigkeiten", "an Kleinigkeiten", 1],
  ["Summa ”Summarum, 22 Thaler 7 Gr. 9 Pf.”", "Summa Summarum, 22 Thaler 7 Gr. 9 Pf.“", 1],
  // The second, Werner's, which the print leaves open: two low marks repeated where the DTA's reader keeps them.
  ["”Was „dem Herrn Major ich schuldig: An den Feldscheer „für mich", "„Was dem Herrn Major ich schuldig: An den Feldscheer für mich", 1],
  ["16 gr. 3 Pf. — Kerl", "16 gr. 3 Pf.“ — Kerl", 1],
  // The low marks that close a quotation.
  ["von Spanien angelangt„", "von Spanien angelangt“", 1],
  ["„von Barnhelm„", "„von Barnhelm“", 1],
  ["„Gütern aus Sachsen.„", "„Gütern aus Sachsen.“", 1],
  ["zwey Bedienten„", "zwey Bedienten“", 1],
  ["bin ich nun glücklich?„", "bin ich nun glücklich?“", 3],
  ["wer jammert dich nun?„", "wer jammert dich nun?“", 1],
  ["auf den Verdienst„", "auf den Verdienst“", 1],
  ["für Geld zu haben wären!„", "für Geld zu haben wären!“", 1],
  ["auf die breite Platz?„", "auf die breite Platz?“", 1],
  // The King's letter, its salutation and its text, which the print leaves open.
  ["„Mein lieber Major von Tellheim!", "„Mein lieber Major von Tellheim!“", 1],
  ["wohlaffektionirter König ꝛc.", "wohlaffektionirter König ꝛc.“", 1],
];

/**
 * What the transcription misreads (see the header): [as transcribed, as printed, how often], applied to the speeches'
 * text, each found exactly as often as given.
 */
export const ERRATA = [
  // The keyers' misreadings: long s dropped or read as f, f as long s, G as S, b as d, n and i, c and e, and the like.
  ["vermaledeyte Haus etzen.", "vermaledeyte Haus setzen.", 1],
  ["unerzogene Wanse", "unerzogene Waise", 1],
  ["Sehen Sie nur geschwind", "Gehen Sie nur geschwind", 1],
  ["ein Brieschen", "ein Briefchen", 1],
  ["auch nichts geden,", "auch nichts geben,", 1],
  ["Herr Wach, meister?", "Herr Wachmeister?", 1],
  ["sont auffi les miens", "sont aussi les miens", 1],
  ["que je voidrois", "que je voudrois", 1],
  ["sous ses doits, ctre sûr", "sous ses doits, être sûr", 1],
  ["man kenn sir hier", "man kenn sik hier", 1],
  ["Spotren Sie", "Spotten Sie", 1],
  ["— Franeiska, nicht wahr?", "— Franciska, nicht wahr?", 1],
  ["Aber nunda mich", "Aber nun, da mich", 1],
  ["als du kaunst", "als du kannst", 1],
  // A word broken at a line's end that the print hyphenates in any case.
  ["un honnethomme", "un honnet-homme", 1],
  ["resolvir, toutà-fait", "resolvir, tout-à-fait", 1],
  // The print's own slips: a letter dropped or doubled that leaves no word.
  ["den Augenlick nicht", "den Augenblick nicht", 1],
  ["so häßichen Streiches", "so häßlichen Streiches", 1],
  ["ihm nachkommme.", "ihm nachkomme.", 1],
  ["kennen zu lernnen.", "kennen zu lernen.", 1],
];

/**
 * The DTA's reading of the print's layout, put right in the TEI file before it is read: [as keyed, as printed, how
 * often]. In I, 2 Just's "Herr" ends a line and "Wirth." opens the next, which the transcription keys as a new speech
 * of the Wirth's.
 */
export const STRUCTURE = [
  [
    "<p>Mache Er Sich keine Mu\u0364he, Herr</p> </sp><lb/>\n<sp who=\"#WIR\"><speaker><hi rendition=\"#fr\">Wirth.</hi></speaker> <p>Der Tropfen ſoll",
    "<p>Mache Er Sich keine Mu\u0364he, Herr<lb/>\nWirth. Der Tropfen ſoll",
    1,
  ],
];

/** Applies STRUCTURE to the TEI file, each as often as it says; throws otherwise. */
export function fixStructure(xml) {
  for (const [from, to, times] of STRUCTURE) {
    const found = xml.split(from).length - 1;
    if (found !== times) throw new Error(`${ID}: the layout fix "${from.slice(0, 50)}" is found ${found} times, not ${times}`);
    xml = xml.split(from).join(to);
  }
  return xml;
}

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

/** A paragraph of speech with its directions taken out: no blank before a mark, none doubled, none at the ends. */
const tidy = (text) =>
  text
    .replace(/\s+/g, " ")
    .replace(/ (?=[,.;:!?])/g, "")
    .trim();

/** Applies a list of [from, to, times] to every line of the scenes, each as often as it says; throws otherwise. */
function replaceAll(scenes, list, what) {
  for (const [from, to, times] of list) {
    let found = 0;
    for (const scene of scenes) {
      for (const speech of scene.speeches) {
        speech.lines = speech.lines.map((line) => {
          const parts = line.split(from);
          found += parts.length - 1;
          return parts.join(to);
        });
      }
    }
    if (found !== times) throw new Error(`${ID}: the ${what} "${from}" is found ${found} times, not ${times}`);
  }
  return scenes;
}

/**
 * The play: [{ label, speeches: [{ speaker, lines }] }], one for each scene, every speech a line per paragraph of the
 * print, the directions gone. Throws on anything it does not expect, and unless every fix of SPEAKER_FIXES, QUOTES and
 * ERRATA is used as often as it says.
 */
export function parsePlay(xml) {
  const doc = teiDocument(fixStructure(xml), { inlineStage: () => "", lineQuotes: "drop" });
  const fixes = new Map();
  const scenes = [];
  let ended = false;
  for (const section of sections(doc.body)) {
    const [act, scene] = section.path.map((head) => head.replace(/\.$/, ""));
    if (!(act in SCENES) || !/Auftritt$/.test(scene ?? "") || section.path.length !== 2) throw new Error(`${ID}: a section headed "${section.path.join(" / ")}"`);
    const label = `${act}, ${scene}`;
    const current = { act, label, speeches: [] };
    scenes.push(current);
    for (const block of section.blocks) {
      if (ended) throw new Error(`${ID}: text after "${END}"`);
      if (block.kind === "stage") continue;
      if (block.kind === "p") {
        if (block.text === END) {
          ended = true;
          continue;
        }
        if (!MONOLOGUES[label]) throw new Error(`${ID}: ${label} has a paragraph with no speaker: "${block.text.slice(0, 60)}"`);
        current.speeches.push({ speaker: speakerName(MONOLOGUES[label]), lines: [tidy(block.text)] });
        continue;
      }
      if (block.kind !== "sp") throw new Error(`${ID}: ${label} has a ${block.kind} block`);
      if (block.who.length !== 1) throw new Error(`${ID}: a speech with ${block.who.length} speaker ids in ${label}`);
      if (block.parts.some((p) => p.kind === "lg")) throw new Error(`${ID}: verse in a speech of ${label}`);
      const lines = block.parts.filter((p) => p.kind === "p").map((p) => tidy(p.text)).filter(Boolean);
      // A heading with only a direction under it (III, 10).
      if (!lines.length) continue;
      const printed = block.speaker?.replace(/[.,]$/, "");
      if (!printed) throw new Error(`${ID}: a speech with no speaker in ${label}`);
      const key = `${block.who[0]}|${printed}`;
      if (SPEAKER_FIXES[key]) fixes.set(key, (fixes.get(key) ?? 0) + 1);
      current.speeches.push({ speaker: speakerName(SPEAKER_FIXES[key]?.[0] ?? printed), lines });
    }
  }
  for (const [key, [, times]] of Object.entries(SPEAKER_FIXES)) {
    if ((fixes.get(key) ?? 0) !== times) throw new Error(`${ID}: the heading ${key} occurs ${fixes.get(key) ?? 0} times, not ${times}`);
  }
  for (const [act, count] of Object.entries(SCENES)) {
    const found = scenes.filter((s) => s.act === act).length;
    if (found !== count) throw new Error(`${ID}: ${act} has ${found} scenes, not ${count}`);
  }
  for (const label of Object.keys(MONOLOGUES)) {
    if (!scenes.find((s) => s.label === label)?.speeches.length) throw new Error(`${ID}: the monologue of ${label} is missing`);
  }
  if (!ended) throw new Error(`${ID}: "${END}" was not found`);
  if (scenes.some((s) => !s.speeches.length)) throw new Error(`${ID}: a scene with no speech`);
  return replaceAll(replaceAll(scenes, QUOTES, "quotation mark"), ERRATA, "erratum");
}

export default {
  id: ID,
  title: "Minna von Barnhelm",
  englishTitle: "Minna von Barnhelm",
  language: "de",
  author: "Gotthold Ephraim Lessing",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1767",
  description: "Von Justs Traum vom Wirt, der seinen Herrn aus dem Zimmer gesetzt hat, bis zu Werners Verlobung mit Franciska, das Lustspiel vom Soldatenglück in seinen fünf Aufzügen.",
  // Lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DIR_NAME}` },
  books: [
    {
      title: "Minna von Barnhelm",
      load: () => loadTei(),
      units: (xml, { groupPlayLines }) =>
        parsePlay(xml).map((scene) => frakturIScene(scene)).flatMap((scene) => {
          const passages = groupPlayLines(scene.speeches, { proseWidth: PLAY_LINE_MAX });
          const seams = speechSeams(passages, scene.speeches, { what: `${ID}: ${scene.label}` });
          return passages.map((text, i) => ({ section: scene.label, text: text, ...seams[i] }));
        }),
    },
  ],
};
