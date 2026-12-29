// Emilia Galotti, Gotthold Ephraim Lessing (1729–1781): the bürgerliches Trauerspiel of the Prince of Guastalla,
// first played in Braunschweig on 13 March 1772 and printed the same spring.
//
// Source: the Deutsches Textarchiv's transcription lessing_emilia_1772, keyed twice by non-native speakers, read with
// scripts/works/de/_dta.mjs from its core corpus's Belletristik ZIP of 10 February 2026, which that helper pins by
// SHA-256; the TEI file's own digest is pinned here too (TEI_SHA256). The printing is the first edition: "Emilia
// Galotti. Ein Trauerspiel in fünf Aufzügen", Berlin, Christian Friedrich Voß, 1772, in Fraktur (Herzog August
// Bibliothek Wolfenbüttel, Lo 4528, the third impression of the first edition). Edition: the first edition is
// Lessing's final text, the one he saw through the press; the play has no editor. Licence: the DTA's XML is CC BY-SA
// 4.0 and the text itself is in the public domain (Lessing died in 1781), so the DTA is credited (`credit`).
//
// Spelling: as printed, the typography normalised by _dta.mjs (ſ becomes s, a word broken at a line's end is joined).
// The print's spelling stays ("Gemahlinn", "itzt", "seyn"). Fraktur prints I and J with one capital letter, which the
// transcription keys as J before a consonant ("Jch", "Jhr"): that J is the keying, not the spelling, and becomes I, as
// German writes it before a consonant (frakturI, scripts/works/de/_fraktur-i.mjs).
//
// Corrections: the keyers were not native speakers, and their transcription confuses letters Fraktur sets alike (f and
// long s: "Bittschristen", "dürsen", "vergefsen"; n and u: "ranhen", "Kräukungen"; B and V: "Vetheuerungen"). It was
// collated word by word and mark by mark with de.wikisource's transcription of another copy of the edition (revision
// 4424325, its 152 page transcriptions validated), and every word where the two differ was read on the DTA's own page
// images, and so was every mark where the DTA's could be a misreading (an apostrophe or a dash, the mark that ends a
// speech). Most differences are not misreadings: the other copy is another impression, set again with its own spelling
// and marks ("Geschäffte" for "Geschäfte", "gewärtig" for "gegenwärtig"), and there the DTA's page decides. ERRATA puts
// right the rest, each change made as often as it says and nowhere else: 33 misreadings, two specks on the page keyed
// as a mark ("mich| mit"), the figure dash keyed for two of the print's dashes, and twelve slips of the DTA's copy
// itself that the other impression prints right (a word that makes no sense there, "er war mit Genugthuung schuldig";
// a letter dropped or turned, "Verführunn"; a stray or missing mark; a name spelt once otherwise, "Grinaldi",
// "Sabinetta"). Two speaker headings misspell a name ("Marinilli.", "Amilia."): SPEAKER_FIXES.
//
// Scope: the five acts, from the Prince's "Klagen, nichts als Klagen!" to his "Jst es, zum Unglücke so mancher, nicht
// genug, daß Fürsten Menschen sind: müssen sich auch noch Teufel in ihren Freund verstellen?". Left out: the title page,
// the list of characters, the act headings' scene lines ("Die Scene, ein Kabinett des Prinzen."), the running heads
// and catchwords, and "Ende des Trauerspiels.". As in the English plays and most Spanish ones of the catalog, the stage
// directions go: those set between speeches and those set in a speech in parentheses ("Emilia? (indem er noch eine
// von den Bittschriften aufschlägt …) Eine Emilia?" → "Emilia? Eine Emilia?"). The dialogue's own words stay whole.
//
// Speakers: in capitals, as the cards read them, and as the print names them ("Der Prinz." → DER PRINZ, "Marinelli."
// → MARINELLI); ß becomes SS. The print shortens one name with a full stop, which the cards cannot take inside a name:
// "Der Kammerd." is written out as the list of characters and the first heading name him (DER KAMMERDIENER), and the
// one "Odoardo. Gal." as ODOARDO GALOTTI. Eight scenes open with a speech the print gives no speaker's heading, since
// the direction above it names who speaks, alone (the Prince in I, 1, 3, 5 and 7, Claudia in II, 5, Odoardo in V, 2,
// 4 and 6): MONOLOGUES names them, and BY_ID the one the DTA marks with the speaker's id.
//
// Passages: the play is prose. Each speech is one paragraph of the print, which groupPlayLines (scripts/lib/
// chunker.mjs, bound to German) cuts at its sentences and clauses into pieces about a line of the source long
// (PLAY_LINE_MAX, as the English plays' prose) and groups as it groups the lines of a scene, two to six of them or a
// short exchange of several speeches, each speech opening with its speaker's name; a passage keeps going to the end of
// the speaker's sentence. Nothing is left out.
//
// Sections: one for each scene, labelled with the act and the scene as the print heads them, in its spelling:
// "Erster Aufzug, Erster Auftritt" to "Fünfter Aufzug, Achter Auftritt".

import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { frakturIScene } from "./_fraktur-i.mjs";
import { dtaTei, sections, teiDocument } from "./_dta.mjs";

const ID = "emilia-galotti";
const DIR_NAME = "lessing_emilia_1772";
const TEI_SHA256 = "0ec813989f636a4bc478c3d823089c122f0c230d4cef642f7391000e02977c6d";
/** The scenes of each act in the print. */
const SCENES = { "Erster Aufzug": 8, "Zweyter Aufzug": 11, "Dritter Aufzug": 8, "Vierter Aufzug": 8, "Fünfter Aufzug": 8 };
/** The monologues the print sets with no speaker's heading, by scene: who speaks them. */
const MONOLOGUES = {
  "Erster Aufzug, Erster Auftritt": "Der Prinz",
  "Erster Aufzug, Dritter Auftritt": "Der Prinz",
  "Erster Aufzug, Fünfter Auftritt": "Der Prinz",
  "Zweyter Aufzug, Fünfter Auftritt": "Claudia",
  "Fünfter Aufzug, Zweyter Auftritt": "Odoardo",
  "Fünfter Aufzug, Vierter Auftritt": "Odoardo",
  "Fünfter Aufzug, Sechster Auftritt": "Odoardo",
};
/** The one speech headed by the DTA's speaker id alone (I, 7, the Prince alone after "Der Prinz." as its direction). */
const BY_ID = { GON: "Der Prinz" };
/**
 * Speaker headings the print shortens or misspells, by the DTA's speaker id and the heading as printed (without its
 * final stop), each with how many times it occurs.
 */
export const SPEAKER_FIXES = {
  "KAM|Der Kammerd": ["Der Kammerdiener", 5],
  "MAR|Marinilli": ["Marinelli", 1],
  "AMI|Amilia": ["Emilia", 1],
  "ODO|Odoardo. Gal": ["Odoardo Galotti", 1],
};
/** The end of the play, set as a direction of its own after the last speech. */
const END = "Ende des Trauerspiels.";

/**
 * What the transcription misreads, and the print's own slips (see the header): [as transcribed, as printed or put
 * right, how often], applied to the speeches' text, each found exactly as often as given.
 */
export const ERRATA = [
  // The keyers' misreadings: f read as long s and the reverse, n and u, B and V, c and e, and the like.
  ["Bittschristen", "Bittschriften", 1],
  ["Läuser", "Läufer", 1],
  ["Glücksceligkeiten", "Glückseeligkeiten", 1],
  ["ihren Piatz", "ihren Platz", 1],
  ["verhölen dürsen", "verhölen dürfen", 1],
  ["Wie wenn lich sie", "Wie wenn ich sie", 1],
  ["diefen würdigen", "diesen würdigen", 1],
  ["der Liebe zu wissen?", "der Liebe zuwissen?", 1],
  ["der ranhen Tugend", "der rauhen Tugend", 1],
  ["seiner Wuthätt’ ich", "seiner Wut hätt’ ich", 1],
  ["läch erlich", "lächerlich", 1],
  ["bederten Thränen", "bedeuten Thränen", 1],
  ["Hererey", "Hexerey", 1],
  ["Vetheuerungen", "Betheuerungen", 1],
  ["zu Hülse;", "zu Hülfe;", 1],
  ["Himmels willon", "Himmels willen", 1],
  ["Richt doch, Prinz", "Nicht doch, Prinz", 1],
  ["nachplanderndes", "nachplauderndes", 1],
  ["zu haltengeschwind,", "zu halten: geschwind,", 1],
  ["Gräsinn, — Gräfinn", "Gräfinn, — Gräfinn", 1],
  ["am wenigften", "am wenigsten", 1],
  ["des guädigen Prinzen", "des gnädigen Prinzen", 1],
  ["darüber vergefsen", "darüber vergessen", 1],
  ["Jhter ersten", "Jhrer ersten", 1],
  ["den wollüftigen Arm", "den wollüstigen Arm", 1],
  ["Aber, sieb da!", "Aber, sieh da!", 1],
  ["Kräukungen", "Kränkungen", 1],
  ["so gar lauffodern", "so gar auffodern", 1],
  ["den Nichter aufzufodern", "den Richter aufzufodern", 1],
  ["nicht trog tzen?", "nicht trotzen?", 1],
  ["Warum zanderten", "Warum zauderten", 1],
  ["Freund verstollen?", "Freund verstellen?", 1],
  ["was hab— ich gethan", "was hab’ ich gethan", 1],
  // A speck on the page keyed as a mark.
  ["mich| mit", "mich mit", 1],
  ["was |eigentlich", "was eigentlich", 1],
  // The figure dash the keyers set for two of the print's dashes, as the print's other dashes are keyed.
  ["Galot ‒ ‒ Bruneschi", "Galot — — Bruneschi", 1],
  ["erklären, ‒ für", "erklären, — für", 1],
  // The print's own slips, where the other impression prints the right word or mark: a word that makes no sense
  // there, a letter dropped or turned, a mark dropped or added, and a name misspelt once (Sabionetta is named six
  // times, Grimaldi spelt so in the other impression).
  ["er war mit Genugthuung", "er war mir Genugthuung", 1],
  ["meiner redlichen Verurtheilung", "meiner endlichen Verurtheilung", 1],
  ["bekleidet mit keiner Verwünschung", "begleitet mit keiner Verwünschung", 1],
  ["für heute ein wenig zu Nutze", "für heute so wenig zu Nutze", 1],
  ["Schmerz und Muth?", "Schmerz und Wuth?", 1],
  ["Eurer Durlaucht", "Eurer Durchlaucht", 1],
  ["Wahrhlich!", "Wahrlich!", 1],
  ["Verführunn ist", "Verführung ist", 1],
  ["Jhre Lüge; und ich gehe", "Jhre Lüge; und ich gehe.", 1],
  ["Unser. Prinz?", "Unser Prinz?", 1],
  ["Kanzler Grinaldi", "Kanzler Grimaldi", 1],
  ["aus Sabinetta", "aus Sabionetta", 1],
];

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

/** Applies ERRATA to every line of the scenes, each as often as it says; throws otherwise. */
function applyErrata(scenes) {
  for (const [wrong, right, times] of ERRATA) {
    let found = 0;
    for (const scene of scenes) {
      for (const speech of scene.speeches) {
        speech.lines = speech.lines.map((line) => {
          const parts = line.split(wrong);
          found += parts.length - 1;
          return parts.join(right);
        });
      }
    }
    if (found !== times) throw new Error(`${ID}: the erratum "${wrong}" is found ${found} times, not ${times}`);
  }
  return scenes;
}

/**
 * The play: [{ label, speeches: [{ speaker, lines }] }], one for each scene, every speech a line per paragraph of the
 * print, the directions gone. Throws on anything it does not expect, and unless every fix of SPEAKER_FIXES and every
 * erratum is used as often as it says.
 */
export function parsePlay(xml) {
  const doc = teiDocument(xml, { inlineStage: () => "" });
  const fixes = new Map();
  const scenes = [];
  let ended = false;
  for (const section of sections(doc.body)) {
    const [act, scene] = section.path.map((head) => head.replace(/\.$/, ""));
    if (!(act in SCENES)) throw new Error(`${ID}: a section headed "${section.path.join(" / ")}"`);
    // The act's heading run holds only its scene line.
    if (scene === undefined) {
      if (section.blocks.some((b) => b.kind !== "stage")) throw new Error(`${ID}: ${act} has text before its first scene`);
      continue;
    }
    if (!/Auftritt$/.test(scene) || section.path.length !== 2) throw new Error(`${ID}: a section headed "${section.path.join(" / ")}"`);
    const label = `${act}, ${scene}`;
    const current = { act, label, speeches: [] };
    scenes.push(current);
    for (const block of section.blocks) {
      if (ended) throw new Error(`${ID}: text after "${END}"`);
      if (block.kind === "stage") {
        if (block.text === END) ended = true;
        continue;
      }
      if (block.kind === "p") {
        if (!MONOLOGUES[label]) throw new Error(`${ID}: ${label} has a paragraph with no speaker: "${block.text.slice(0, 60)}"`);
        current.speeches.push({ speaker: speakerName(MONOLOGUES[label]), lines: [tidy(block.text)] });
        continue;
      }
      if (block.kind !== "sp") throw new Error(`${ID}: ${label} has a ${block.kind} block`);
      if (block.who.length !== 1) throw new Error(`${ID}: a speech with ${block.who.length} speaker ids in ${label}`);
      const printed = block.speaker?.replace(/[.,]$/, "") ?? null;
      const key = `${block.who[0]}|${printed}`;
      if (SPEAKER_FIXES[key]) fixes.set(key, (fixes.get(key) ?? 0) + 1);
      const name = SPEAKER_FIXES[key]?.[0] ?? printed ?? BY_ID[block.who[0]];
      if (!name) throw new Error(`${ID}: a speech with no speaker in ${label}`);
      const lines = block.parts.filter((p) => p.kind === "p").map((p) => tidy(p.text)).filter(Boolean);
      if (block.parts.some((p) => p.kind === "lg")) throw new Error(`${ID}: verse in a speech of ${label}`);
      // A heading with a direction and no words (III, 10 opens so in other plays; here none should).
      if (!lines.length) throw new Error(`${ID}: a speech with no words in ${label}`);
      current.speeches.push({ speaker: speakerName(name), lines });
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
  return applyErrata(scenes);
}

export default {
  id: ID,
  title: "Emilia Galotti",
  englishTitle: "Emilia Galotti",
  language: "de",
  author: "Gotthold Ephraim Lessing",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1772",
  description: "Von den Bittschriften auf dem Arbeitstisch des Prinzen bis zu Emilias Tod von der Hand ihres Vaters, das Trauerspiel in seinen fünf Aufzügen.",
  // Lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DIR_NAME}` },
  books: [
    {
      title: "Emilia Galotti",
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
