// Der zerbrochne Krug, Heinrich von Kleist (1777–1811): the comedy of the village judge Adam, who must try the case of
// the broken jug he broke himself, first played in Weimar in 1808 and printed whole in 1811.
//
// Source: the Deutsches Textarchiv's transcription kleist_krug_1811, keyed twice by non-native speakers, read with
// scripts/works/de/_dta.mjs from its core corpus's Belletristik ZIP of 10 February 2026, which that helper pins by
// SHA-256; the TEI file's own digest is pinned here too (TEI_SHA256). The printing is the first edition: "Der
// zerbrochne Krug, ein Lustspiel, von Heinrich von Kleist", Berlin, Realschulbuchhandlung, 1811, in Fraktur (Zentral-
// und Landesbibliothek Berlin, ¤ C42 420). Edition: the only one Kleist published, his final text; the play has no
// editor. Licence: the DTA's XML is CC BY-SA 4.0 and the text itself is in the public domain (Kleist died in 1811),
// so the DTA is credited (`credit`).
//
// Spelling: as printed, the typography normalised by _dta.mjs (ſ becomes s, a word broken at a line's end is joined).
// The print's spelling and its apostrophes stay ("Gevatter", "ihr seit verrückt", "Glock eilf", "Schaafsgesicht").
//
// Corrections: the keyers were not native speakers. Their transcription was collated word by word with de.wikisource's
// (revision 4424319, its 148 page transcriptions validated), which was made from the dtv "Bibliothek der Erstausgaben"
// reprint of the 1811 text (München 1997), and every place where the two differ was read on the DTA's own page images.
// Most differences are the reprint's or Wikisource's (it writes "seid" for the print's "seit", "Vielleicht" for
// "Vieleicht"), and there the DTA's page decides. ERRATA puts right the rest, each change made as often as it says and
// nowhere else: two misreadings, and three slips of the print itself (a letter set apart from its word, "D as"; a
// wrong letter that leaves no sense, "Er kommt’ ihn"; the maid's name with a letter dropped, "Magarethe"). Speaker
// headings: SPEAKER_FIXES.
//
// Scope: the play, from Licht's "Ei, was zum Henker, sagt, Gevatter Adam!" to Frau Marthe's "Gut! Auf die Woche stell’
// ich dort mich ein.". Left out: the title page, the list of characters, the line on where the play takes place
// ("Scene: Die Gerichtsstube."), the running heads and catchwords, the print's "Ende.", and the "Variant" printed after
// the play: the longer version of the twelfth scene, which would repeat the plot out of order. As in the English plays
// and most Spanish ones of the catalog, the stage directions go: those set between speeches, those after a speaker's
// heading and those set in a line of verse ("Adam (sitzt und verbindet sich ein Bein)."); the one heading with nothing
// but a direction under it goes with it (the maids laying the table in the tenth scene).
//
// Speakers: in capitals, as the cards read them, and as the print heads the speeches ("Frau Marthe." → FRAU MARTHE,
// "Die beiden Mägde." → DIE BEIDEN MÄGDE); the print names the maids in two ways ("Erste Magd.", "Die erste Magd."),
// which stay. One heading misspells a name ("Frau Brigitre."): SPEAKER_FIXES.
//
// Passages: the play is in blank verse, and each line keeps its line, the half lines of a verse shared between two
// speakers too. Where a verse is too long for the page the print sets its end on the next line, flush right ("Zum
// Straucheln braucht’s doch nichts," / "als Füße."; "Gott’s, Himmel-Donner —" / "Schlag!"): those ends are joined to
// their line again (`turnovers`), the 27 that open in lower case by that rule, and the 16 that open with a capital as
// CAPITAL_TURNOVERS lists them, found where the reprint de.wikisource transcribes sets the two as one line, and read
// on the page images. groupPlayLines (scripts/lib/chunker.mjs, bound to German) groups the lines of a scene, two to
// six of a speech or a short exchange of several, each speech opening with its speaker's name, and keeps going to the
// end of the speaker's sentence, for up to 18 lines and about 640 characters (LONG_SENTENCES), still within a card.
// Nothing is left out.
//
// Sections: the scenes as the print heads them, "Erster Auftritt" to "Zwölfter Auftritt" and "Letzter Auftritt"; the
// play has no acts.

import { speechSeams } from "../../lib/repeats.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { dtaTei, sections, teiDocument } from "./_dta.mjs";

const ID = "der-zerbrochne-krug";
const DIR_NAME = "kleist_krug_1811";
const TEI_SHA256 = "127fcdabe2f220a4c4de8e685999a9ae45ada1f68a2f58e20607a0e283cf08b4";
/** The scenes as the print heads them, in order. */
export const SCENES = ["Erster", "Zweiter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebenter", "Achter", "Neunter", "Zehnter", "Eilfter", "Zwölfter", "Letzter"].map((n) => `${n} Auftritt`);
/** The heading of the alternative twelfth scene printed after the play, which is left out. */
const VARIANT = "Variant.";
/** The print's end mark, the last paragraph of the last speech. */
const END = "Ende.";
/** How many verse ends opening in lower case the print sets on a line of their own (see the header). */
const TURNOVERS = 27;
/**
 * The verse ends the print sets on a line of their own that open with a capital, which no rule can tell from a new
 * line of verse: [the end of the line before, the line set apart], each read on the page images, where the end sits
 * flush right under its line, and each a line of its own in the reprint de.wikisource transcribes.
 */
export const CAPITAL_TURNOVERS = [
  ["Es ist kein Grund, warum ein", "Richter,"],
  ["Fort! schaff mir die", "Perücke!"],
  ["Ei, Herr Gott! Kam der", "Schmidt schon?"],
  ["Viel Spreu! Viel", "Spreu!"],
  ["mit den Parthei’n, Herr Richter", "Adam,"],
  ["Ist’s nicht ein Krug, Frau", "Marthe?"],
  ["wenns’ beliebt, Frau Marthe Rull!", "Zur Sache!"],
  ["Zum Schluß jetzt. Was geschah dem", "Krug?"],
  ["Das ist nicht klar, Herr", "Richter."],
  ["sprich jetzt, Jungfer", "Evchen!"],
  ["war’s der Lebrecht nicht, mein", "Herzchen?"],
  ["Wenn’s Lebrecht nicht, zum", "Henker —"],
  ["— Hier. — Der", "Schlüssel."],
  ["gleich erscheinen. Schafft den", "Wein."],
  ["Gott’s, Himmel-Donner —", "Schlag!"],
  ["Und Ratz! Und Ratz! Noch", "Eins."],
];
/**
 * Speaker headings the print misspells, by the DTA's speaker id and the heading as printed (without its final stop),
 * each with how many times it occurs.
 */
export const SPEAKER_FIXES = { "BRI|Frau Brigitre": ["Frau Brigitte", 1] };

/**
 * What the transcription misreads (see the header): [as transcribed, as printed, how often], applied to each speech's
 * lines joined by "\n", each found exactly as often as given.
 */
export const ERRATA = [
  // The keyers' misreadings.
  ["einzuleiten weißt,", "einzuleiten wißt,", 1],
  ["ein armer Sünder, dazustehen —", "ein armer Sünder, dazustehn —", 1],
  // The print's own slips: a letter set apart from its word, a wrong letter that leaves no sense ("Er kommt’ ihn mit
  // zwei solchen Hieben / Erschlagen"), and the maid's name with a letter dropped, as the play names her elsewhere.
  ["D as sag’ ich auch.", "Das sag’ ich auch.", 1],
  ["Er kommt’ ihn mit zwei", "Er konnt’ ihn mit zwei", 1],
  ["— Magarethe!", "— Margrethe!", 1],
];

/** How far a passage may run on to finish its speaker's sentence (610 characters before German's scaling). */
const LONG_SENTENCES = { sentenceMax: 610, sentenceMaxLines: 18 };

/** The TEI file, pinned. */
export async function loadTei() {
  return pinned(await dtaTei("kernBelletristik", DIR_NAME), TEI_SHA256, `${ID}: ${DIR_NAME}`);
}

/** A speaker's heading as the cards read it: in capitals (ß as SS). */
export const speakerName = (printed) => printed.toUpperCase();

/** A paragraph's lines of verse: the blank a direction leaves, and before a mark, gone. */
const verseLines = (text) =>
  text
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").replace(/ (?=[,.;:!?])/g, "").trim())
    .filter(Boolean);

/**
 * Joins to the line before each verse end the print sets on a line of its own: one that opens in lower case, and those
 * of CAPITAL_TURNOVERS (counted by `count.lower` and `count.capital`).
 */
export function turnovers(lines, count) {
  const out = [];
  for (const line of lines) {
    const previous = out.at(-1);
    const capital = previous !== undefined && CAPITAL_TURNOVERS.some(([end, next]) => previous.endsWith(end) && line === next);
    if (previous !== undefined && (capital || /^\p{Ll}/u.test(line))) {
      out[out.length - 1] += ` ${line}`;
      count[capital ? "capital" : "lower"]++;
    } else out.push(line);
  }
  return out;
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

/**
 * The play: [{ label, speeches: [{ speaker, lines }] }], one for each scene, every line of verse a line, the
 * directions and the Variant gone. Throws on anything it does not expect, and unless every fix is used as often as it
 * says.
 */
export function parsePlay(xml) {
  const doc = teiDocument(xml, { lineBreaks: "keep", inlineStage: () => "", lineQuotes: "drop" });
  const fixes = new Map();
  const count = { lower: 0, capital: 0 };
  const scenes = [];
  let skipped = 0;
  let ended = false;
  for (const section of sections(doc.body)) {
    const path = section.path.map((head) => head.replace(/\.$/, ""));
    if (section.path[0] === VARIANT) continue;
    // The line on where the play takes place, before the first scene.
    if (!path.length) {
      if (section.blocks.some((b) => b.kind !== "stage")) throw new Error(`${ID}: text before the first scene`);
      continue;
    }
    if (path.length !== 1 || path[0] !== SCENES[scenes.length]) throw new Error(`${ID}: a section headed "${section.path.join(" / ")}"`);
    const scene = { label: path[0], speeches: [] };
    scenes.push(scene);
    for (const block of section.blocks) {
      if (block.kind === "stage") continue;
      if (block.kind !== "sp") throw new Error(`${ID}: ${scene.label} has a ${block.kind} block`);
      if (ended) throw new Error(`${ID}: a speech after "${END}"`);
      let parts = block.parts.filter((p) => p.kind === "p");
      if (block.parts.some((p) => p.kind === "lg")) throw new Error(`${ID}: a stanza in a speech of ${scene.label}`);
      if (parts.at(-1)?.text === END) {
        if (scene.label !== SCENES.at(-1)) throw new Error(`${ID}: "${END}" in ${scene.label}`);
        parts = parts.slice(0, -1);
        ended = true;
      }
      const lines = turnovers(parts.flatMap((p) => verseLines(p.text)), count);
      // A heading with only a direction under it (the maids laying the table in the tenth scene).
      if (!lines.length) {
        skipped++;
        continue;
      }
      const printed = block.speaker?.replace(/[.,]$/, "");
      if (!printed || block.who.length !== 1) throw new Error(`${ID}: a speech with no heading or several ids in ${scene.label}`);
      const key = `${block.who[0]}|${printed}`;
      if (SPEAKER_FIXES[key]) fixes.set(key, (fixes.get(key) ?? 0) + 1);
      scene.speeches.push({ speaker: speakerName(SPEAKER_FIXES[key]?.[0] ?? printed), lines });
    }
    if (!scene.speeches.length) throw new Error(`${ID}: ${scene.label} has no speech`);
  }
  if (scenes.length !== SCENES.length) throw new Error(`${ID}: ${scenes.length} scenes, not ${SCENES.length}`);
  if (!ended) throw new Error(`${ID}: "${END}" was not found`);
  if (skipped !== 1) throw new Error(`${ID}: ${skipped} headings with no words under them, not 1`);
  if (count.lower !== TURNOVERS) throw new Error(`${ID}: ${count.lower} verse ends in lower case set on a line of their own, not ${TURNOVERS}`);
  if (count.capital !== CAPITAL_TURNOVERS.length) throw new Error(`${ID}: ${count.capital} of the capital turnovers joined, not ${CAPITAL_TURNOVERS.length}`);
  for (const [key, [, times]] of Object.entries(SPEAKER_FIXES)) {
    if ((fixes.get(key) ?? 0) !== times) throw new Error(`${ID}: the heading ${key} occurs ${fixes.get(key) ?? 0} times, not ${times}`);
  }
  const speeches = scenes.flatMap((scene) => scene.speeches);
  const fixed = replaceAll(speeches.map((speech) => speech.lines.join("\n")), ERRATA, "erratum");
  speeches.forEach((speech, i) => (speech.lines = fixed[i].split("\n")));
  return scenes;
}

export default {
  id: ID,
  title: "Der zerbrochne Krug",
  englishTitle: "The Broken Jug",
  language: "de",
  author: "Heinrich von Kleist",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1811",
  description: "Vom Dorfrichter Adam, der sich am Morgen die Wunden verbindet, über den Prozess um den Krug, den er selbst zerbrochen hat, bis zu Frau Marthes Entschluss, vor das Gericht in Utrecht zu gehen, das Lustspiel in seinen dreizehn Auftritten.",
  // Lines of verse stay on their own lines when passages are joined.
  joiner: "\n",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DIR_NAME}` },
  books: [
    {
      title: "Der zerbrochne Krug",
      load: () => loadTei(),
      units: (xml, { groupPlayLines }) =>
        parsePlay(xml).flatMap((scene) => {
          const passages = groupPlayLines(scene.speeches, LONG_SENTENCES);
          const seams = speechSeams(passages, scene.speeches, { what: `${ID}: ${scene.label}` });
          return passages.map((text, i) => ({ section: scene.label, text: text, ...seams[i] }));
        }),
    },
  ],
};
