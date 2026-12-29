// Iphigenie auf Tauris, Johann Wolfgang von Goethe (1749–1832): the verse play, first printed by Göschen, Leipzig,
// in 1787.
//
// Source: the Deutsches Textarchiv's goethe_iphigenie_1787 (copy: BBAW, Goethe 384), double-keyed from that first
// printing, read from the DTA's core-corpus Belletristik ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins
// by SHA-256. The DTA's XML is CC BY-SA 4.0, credited (`credit`); the text itself is in the public domain. Edition: the
// 1787 verse version, the famous text and, but for detail, Goethe's last: the prose versions of 1779–81 were drafts.
// Gutenberg's #2054 gives an unnamed later edition and is not used for the text.
//
// Cleaning: _dta.mjs applies the German works' spelling rule (ſ becomes s, a word broken at a line's end joined, the
// print's spelling and punctuation kept: "Göttinn", "seyn", "Nahmen"), and takes the DTA's correction of the one
// misprint it marks ("Heldensöhue" → "Heldenlöhne"). ERRATA mends the rest, each read on the 1787 page images and
// on the Ausgabe letzter Hand's Band 9 (1827, MDZ bsb10713364, by eye and through its search): the three characters
// the DTA leaves out as damaged in its copy, "auf." (p. 27), the apostrophe of the elided dative "Schmetterling’"
// (p. 39, a raised mark after the word in both prints, the e of "Schmetterlinge" left out as in "dem König’", "vom
// Tod’") and "gegönnt." (p. 42); two words the DTA keys with a long s where the print has an f ("fieberhafter",
// p. 51; "Herkunft", p. 58); and two misprints of the 1787 print that the 1827 one sets right, "in unsret Macht"
// (p. 88, "unsrer") and "der Görtinn" (p. 132, the print's "Göttinn" everywhere else). Words were looked for by
// letters Fraktur sets alike (f and long s, n and u, r and t), against the DTA's other texts of the time.
// The print wraps a verse line too long for its measure, setting the rest on the next line indented, which the DTA
// keys as a line of its own: the rest is joined to its line again, by rule where it opens in lower case (every line of
// the play opens with a capital) and by the list of the rest (WRAPPED), found by aligning the lines with an
// independent edition (#2054) and checked by their metre, each one pentameter with the line before.
//
// Left out: the title page, the list of characters and the setting ("Hain vor Dianens Tempel"), the scene headings
// and the stage directions, as in the other plays of the catalog: the cast line under each heading ("Iphigenie.
// Arkas."), the directions after a speaker's name ("allein.") and those set in a speech.
//
// Speakers: the print names them in full ("Iphigenie.", "Thoas."); each speech opens with its speaker's name in
// capitals, taken from the speech's who (SPEAKERS) and checked against the name printed, once misprinted "Thoes.".
//
// Passages: the play is in blank verse, and each line keeps its line, a line shared between two speakers on each
// speaker's own (the Parzenlied's short lines too). groupPlayLines (scripts/lib/chunker.mjs, bound to German) groups
// the lines of a scene, two to six of a speech or a short exchange of several, each speech opening with its speaker's
// name, and keeps going to the end of the speaker's sentence, as far as a card for Goethe's long periods
// (LONG_SENTENCES); a quotation it cuts („Bringst du die Schwester …“) is closed and reopened after the next passage's
// first speaker's name. Nothing is left out.
//
// Sections: one for each scene, labelled with the act and scene as the print heads them: "Erster Aufzug, Erster
// Auftritt" to "Fünfter Aufzug, Sechster Auftritt".

import { speechSeams } from "../../lib/repeats.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { dtaTei, sections, teiDocument } from "./_dta.mjs";

const DTA = { zip: "kernBelletristik", dirName: "goethe_iphigenie_1787" };
/** The TEI file's SHA-256, pinned besides the ZIP's. */
const TEI_SHA256 = "6f7ac848e18753aaf26ef31f4da341661c73c1687b73d4a2ecbf0263d6f47d9f";
/**
 * The characters the DTA leaves out as damaged, its two keying slips and the print's two misprints, [the XML as it has
 * them, as the print reads] (see the header), each found once.
 */
const ERRATA = [
  ["ängſtlich auf<gap unit=\"chars\" quantity=\"1\"/>", "ängſtlich auf."],
  ["bunten Schmetterling<gap unit=\"chars\" quantity=\"1\"/>", "bunten Schmetterling’"],
  ["letzte Luſt gegönn<gap unit=\"chars\" quantity=\"1\"/>.", "letzte Luſt gegönnt."],
  ["Ein ſieberhafter", "Ein fieberhafter"],
  ["deine Herkunſt", "deine Herkunft"],
  ["in unſret Macht", "in unſrer Macht"],
  ["der Görtinn", "der Göttinn"],
];
/** The speakers by the ids the speeches give (who), as each speech names them. */
const SPEAKERS = { IPH: "IPHIGENIE", THO: "THOAS", ORE: "OREST", PYL: "PYLADES", ARK: "ARKAS" };
/** The one name the print misspells over a speech (Act I, Scene III). */
const MISPRINTED = { Thoes: "THOAS" };
/** The scenes of each act. */
const ACTS = [["Erster Aufzug", 4], ["Zweyter Aufzug", 2], ["Dritter Aufzug", 3], ["Vierter Aufzug", 5], ["Fünfter Aufzug", 6]];
/**
 * The verse lines the print wraps whose rest opens with a capital, [the line as the DTA keys it, the rest it keys as
 * the next line] (see the header). The rests that open in lower case are joined by rule.
 */
const WRAPPED = [
  ["Das nennst du unnütz? wenn von deinem", "Wesen"],
  ["Wer vor dir steht, und welch verwünschtes", "Haupt"],
  ["Sich durch Verrath und Mord das schönste", "Weib,"],
  ["Sie bringt den Wünschen des Gemahls zwey", "Söhne,"],
  ["Er nach den Kindern fragt, den Tritt, die", "Stimme"],
  ["Der Gräuel! Sage nun, durch welch ein", "Wunder"],
  ["Es spricht kein Gott; es spricht dein eignes", "Herz."],
  ["Entzog die Göttinn mich nicht selbst dem", "Priester?"],
  ["Ihr war mein Dienst willkommner, als mein", "Tod."],
  ["Gab uns das Wort: im Heiligthum der", "Schwester"],
  ["Schon ist ein Schritt gethan. Von unsern", "Wächtern"],
  ["Noch kaum gedachte Glück nicht, wie den", "Schatten"],
  ["Du birgst ihn nicht vorm Blick der immer", "Wachen,"],
  ["Durch Rauch und Qualm seh’ ich den matten", "Schein"],
  ["Die Mutter fiel! — Tritt auf, unwill’ger", "Geist!"],
  ["Gezwungen. Weine nicht! Du hast nicht", "Schuld."],
  ["Fühlst du den Arm des Freundes und der", "Schwester,"],
  ["Kommt! Es bedarf hier schnellen Rath und", "Schluß."],
  ["Im Tempel wohl verwahrt. So schaff’ uns", "Luft,"],
  ["Entsühnst den Fluch und schmückest neu die", "Deinen"],
  ["Denn langsam reift, verschlossen in dem", "Busen,"],
  ["Das Recht des Schwerts euch rauben und mit", "Blute"],
  ["Der Wahrheit und der Menschlichkeit, die", "Atreus,"],
  ["Der Menge nicht, und deckt den Weg zum", "Schiffe"],
  ["Der Göttinn Wohnung nicht durch Wuth und", "Mord."],
  ["Die Himmlischen, den Muth und Arm, das", "Glück"],
  ["Vom Schwerte! Denkt an mich und mein", "Geschick."],
  ["„Bringst du die Schwester, die an Tauris", "Ufer"],
  ["Der Göttinn Rath. Gleich einem heil’gen", "Bilde,"],
];
/**
 * groupPlayLines' allowance for a sentence that runs on past a passage's size: Goethe's periods run over a dozen
 * lines, and a passage keeps going to a sentence's end within a card (683 characters once scaled for German).
 */
const LONG_SENTENCES = { sentenceMax: 620, sentenceMaxLines: 18 };
/** U+E030 and U+E031 (private use): where a stage direction set in a line of speech opens and closes, while it is read. */
const STAGE_OPEN = "\uE030";
const STAGE_CLOSE = "\uE031";

/** The TEI, pinned, with ERRATA applied, each found once. */
export function mendedTei(xml) {
  pinned(xml, TEI_SHA256, `iphigenie-auf-tauris: ${DTA.dirName}`);
  for (const [wrong, right] of ERRATA) {
    if (xml.split(wrong).length !== 2) throw new Error(`iphigenie-auf-tauris: "${wrong}" is not in the TEI exactly once`);
    xml = xml.replace(wrong, right);
  }
  return xml;
}

/** A line of speech without the directions set in it and the blanks they leave. */
const spoken = (line) =>
  line
    .replace(new RegExp(`${STAGE_OPEN}[^${STAGE_CLOSE}]*${STAGE_CLOSE}`, "g"), " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

/**
 * One speech's verse lines, in order, each wrapped line whole again: a line that opens in lower case runs on after
 * the one before, and so does the rest of a line WRAPPED names (`used` counts each).
 */
function speechLines(parts, used) {
  const lines = [];
  for (const part of parts) {
    if (part.kind === "stage") continue;
    const raw = part.kind === "lg" ? part.lines : part.text.split("\n");
    for (const line of raw.map(spoken).filter(Boolean)) {
      const before = lines.at(-1);
      const wrap = before === undefined ? -1 : WRAPPED.findIndex(([first, rest]) => first === before && rest === line);
      if (wrap >= 0) used[wrap]++;
      if (before !== undefined && (wrap >= 0 || /^\p{Ll}/u.test(line))) lines[lines.length - 1] = `${before} ${line}`;
      else lines.push(line);
    }
  }
  return lines;
}

/** The play's scenes from the TEI: [{ label, speeches: [{ speaker, lines }] }]. */
export function playScenes(xml) {
  const doc = teiDocument(mendedTei(xml), { lineBreaks: "keep", inlineStage: (text) => `${STAGE_OPEN}${text}${STAGE_CLOSE}` });
  if (doc.stats.gaps !== 0) throw new Error(`iphigenie-auf-tauris: ${doc.stats.gaps} gaps left in the TEI`);
  if (doc.stats.strayHyphens !== 0) throw new Error(`iphigenie-auf-tauris: ${doc.stats.strayHyphens} broken words left unjoined`);
  const used = WRAPPED.map(() => 0);
  const scenes = [];
  for (const section of sections(doc.body)) {
    // The title, the list of characters and the setting stand before the first act.
    if (section.path.length < 3) continue;
    const [, act, scene] = section.path.map((heading) => heading.replace(/\.$/, ""));
    const speeches = [];
    for (const block of section.blocks) {
      // A cast line, set between speeches as a stage direction.
      if (block.kind === "stage") continue;
      if (block.kind !== "sp") throw new Error(`iphigenie-auf-tauris: ${act}, ${scene} has a ${block.kind} outside a speech`);
      const [who] = block.who;
      const speaker = SPEAKERS[who];
      if (!speaker || block.who.length !== 1) throw new Error(`iphigenie-auf-tauris: an unknown speaker ${block.who.join(" ")}`);
      const printed = block.speaker.replace(/[.,]$/, "");
      if ((MISPRINTED[printed] ?? printed.toUpperCase()) !== speaker) throw new Error(`iphigenie-auf-tauris: "${block.speaker}" printed for ${speaker}`);
      const lines = speechLines(block.parts, used);
      if (!lines.length) throw new Error(`iphigenie-auf-tauris: ${act}, ${scene} has a speech of ${speaker} with no lines`);
      speeches.push({ speaker, lines });
    }
    scenes.push({ label: `${act}, ${scene}`, speeches });
  }
  const labels = scenes.map((scene) => scene.label.replace(/, .*$/, ""));
  for (const [act, count] of ACTS) {
    const found = labels.filter((label) => label === act).length;
    if (found !== count) throw new Error(`iphigenie-auf-tauris: ${act} has ${found} scenes, not ${count}`);
  }
  const unused = WRAPPED.filter((_, i) => used[i] !== 1);
  if (unused.length) throw new Error(`iphigenie-auf-tauris: wrapped lines not found once: ${unused.map(([first]) => first).join(" | ")}`);
  return scenes;
}

export default {
  id: "iphigenie-auf-tauris",
  title: "Iphigenie auf Tauris",
  englishTitle: "Iphigenia in Tauris",
  language: "de",
  author: "Johann Wolfgang von Goethe",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1787",
  description: "Von Iphigenies Klage im Hain vor Dianas Tempel bis zu Thoas’ „Lebt wohl!“, das Schauspiel von der Priesterin, die ihren Bruder Orest mit der Wahrheit statt mit List rettet, in seinen fünf Aufzügen.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DTA.dirName}` },
  // Lines of verse stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: "Iphigenie auf Tauris",
      load: () => dtaTei(DTA.zip, DTA.dirName),
      units: (xml, { groupPlayLines }) =>
        playScenes(xml).flatMap((scene) => {
          const passages = groupPlayLines(scene.speeches, LONG_SENTENCES);
          const seams = speechSeams(passages, scene.speeches, { what: `iphigenie-auf-tauris: ${scene.label}` });
          return passages.map((passage, i) => ({ section: scene.label, text: passage, ...seams[i] }));
        }),
    },
  ],
};
