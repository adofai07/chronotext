// Egmont, Johann Wolfgang von Goethe (1749–1832): the Trauerspiel in five acts, first printed by Göschen, Leipzig, in
// 1788, as a separate edition and in the fifth volume of Goethe's Schriften, in the text the Hamburger Ausgabe prints.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text "Egmont" (textgrid:11g9w.0), fetched
// once from TextGrid's public tgcrud endpoint and pinned by SHA-256 (scripts/works/de/_textgrid.mjs). Its header names
// the printing it was keyed from: Goethes Werke, Hamburger Ausgabe in 14 Bänden, textkritisch durchgesehen und mit
// Anmerkungen versehen von Erich Trunz, Band 4, Hamburg: Christian Wegener, 1948 ff. (a mixed printing of 1959 and
// 1960), an edition of the author's text published before 2002, which the German works may take (editionCheck); its
// markup is CC BY 3.0 DE, credited (`credit`), the text itself in the public domain.
//
// Edition, and why: the play's old printings, those of 1788 and the Ausgabe letzter Hand (Band 8, Stuttgart und
// Tübingen: Cotta, 1827), are in Fraktur, and no proofread transcription of any of them exists, so the modern printing
// is the source. The Hamburger Ausgabe prints Goethe's words in the spelling of its day ("tun", "Tür", "Doktor"), and
// its text is not any one of the old printings: it reads with the 1788 printings against 1827 in places ("seines
// Herren Art", "Margrete", "Was werd ich nicht dir für diese Liebe schuldig"), and against all of them in others
// ("ungleich" for "unwürdig", "bis dahin" for "vielleicht", "der Gestirne einhüllend", "verlischt", "Abgrunds",
// "Vergangne", "Schafft uns das Buch!" for "Buch."). Such a reading is the edition's, and stays.
//
// Measurement: the keyed text was collated word by word, and mark by mark, with four other readings, used only to find
// the places where they differ: Gutenberg's #2146, a keying of a nineteenth-century printing of the play;
// archive.org's OCR of the two printings of 1788, the separate edition (10109256bsb) and the fifth volume of Goethe's
// Schriften (10924775bsb); and the MDZ's OCR of the Ausgabe letzter Hand (digitale-sammlungen.de bsb10713363). Where
// all of them read otherwise than the keyed text, and the keyed text's reading is a slip a keying makes, ERRATA puts it
// right, in the edition's spelling, 19 places in about 25,700 words (0.7 in 1,000): a letter misread or a "!" read as
// a "t" ("widert" for "wieder!", "höhren" for "höhern", "hüsten"); a stray letter or word set in ("in der s Schlacht",
// and twice the stray "so" Directmedia's keying of Goethe sets in elsewhere too); a word broken by a space ("Gelegen
// heit"); and a comma left out where the sentence needs one ("herüber hinüber", "sinkt diese Schale steigt jene") or
// set in where it parts a word from its noun ("Mit dieser, Hoffnung"). A comma the old printings set before "und" or
// a colon where they set a semicolon is the edition's punctuation, and stays. A page read whole against the page
// image of the 1788 separate edition after the errata (p. 56, BSB, digitale-sammlungen.de bsb00073577) showed no
// departure but the edition's spelling and its two "!".
//
// Cleaning (keyedTypography, wilhelm-meisters-wanderjahre.mjs): the keyed text's straight apostrophe as the curved
// one (’), and its dash, keyed as an en dash, as the long dash (—) the old printings set, as the German works set it.
// The edition's guillemets stay, as printed.
//
// Left out: the title, the list of characters, and the stage directions, as in the other plays of the catalog: the
// places and the characters set over the scenes (the places label the sections instead), the entrances and exits
// between speeches, the directions after a speaker's name ("BUYCK schießt.") and those the edition sets inside a speech
// in italics ("Leb wohl! Ab."), which the keyed text gives as italic words in the speech, and the long directions of
// the last scene (Freedom's apparition in Egmont's dream, the closing "Siegessymphonie").
//
// Speakers: each speech opens with its speaker's name in capitals as the edition heads it ("SOEST.", "REGENTIN.",
// "KLARE." in the first act and "KLÄRCHEN." after it, "ALLE."), its full stop the card's.
//
// Passages: the play is prose, with Klärchen's two songs in verse ("Die Trommel gerühret!", "Freudvoll / Und
// leidvoll"), whose lines are kept. groupPlayLines (scripts/lib/chunker.mjs, bound to German) cuts each paragraph of a
// speech at its sentences and clauses into pieces about a line of the source long (PLAY_LINE_MAX, as the English
// plays' prose) and groups them as it groups a scene's lines, each speech opening with its speaker's name; a passage
// keeps going to the end of the speaker's sentence. Each passage records its seam (speechSeams). Nothing is left out.
//
// Sections: one for each scene, labelled with the act as the edition heads it and the place it sets over the scene,
// without its final full stop: "Erster Aufzug, Armbrustschießen" to "Fünfter Aufzug, Gefängnis II". The edition numbers
// no scenes; the places are its scene headings (SCENES). The last scene has no heading: the stage direction after
// Klärchen's death changes the scene back to the prison ("Bald verwandelt sich der Schauplatz in das Gefängnis"), and
// the two prison scenes of the fifth act are numbered among themselves in Roman figures, as editions cite Faust's two
// "Studierzimmer" scenes, so that each label is its scene's alone.

import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { parseXml, sections } from "./_dta.mjs";
import { editionCheck, textgridData, textgridDocument } from "./_textgrid.mjs";
import { errataFor } from "./die-elixiere-des-teufels.mjs";
import { checkCounts, keyedTypography } from "./wilhelm-meisters-wanderjahre.mjs";

const ID = "egmont";

/** The keyed text in the TextGrid Repository, and the SHA-256 of its TEI as served. */
export const TEXTGRID = { uri: "textgrid:11g9w.0", sha256: "d9db935f85825ef28a2c699951109d5cc83a384f2d6e29e18c0f6eb1846c1c51" };

/** The acts as the edition heads them. */
export const ACTS = ["Erster Aufzug", "Zweiter Aufzug", "Dritter Aufzug", "Vierter Aufzug", "Fünfter Aufzug"];
/**
 * Each act's scenes: the place the edition sets over each, without its final full stop, and the label it gives the
 * section (the two prison scenes of the fifth act numbered). The last opens on a direction (`opens`), not a heading.
 */
export const SCENES = [
  [{ place: "Armbrustschießen" }, { place: "Palast der Regentin" }, { place: "Bürgerhaus" }],
  [{ place: "Platz in Brüssel" }, { place: "Egmonts Wohnung" }],
  [{ place: "Palast der Regentin" }, { place: "Klärchens Wohnung" }],
  [{ place: "Straße" }, { place: "Der Culenburgische Palast. Wohnung des Herzogs von Alba" }],
  [
    { place: "Straße. Dämmerung" },
    { place: "Gefängnis", label: "Gefängnis I" },
    { place: "Klärchens Haus" },
    { opens: "Bald verwandelt sich der Schauplatz in das Gefängnis.", label: "Gefängnis II" },
  ],
];

/**
 * Errata, [as keyed, as printed, how many times (1 if not given)], where the 1788 printings (the separate edition and
 * the fifth volume of Goethe's Schriften), the Ausgabe letzter Hand of 1827 and the nineteenth-century keying all read
 * otherwise than the keyed text and its reading is a slip (see the header), in the edition's spelling.
 */
export const ERRATA = [
  // Letters misread, or a letter or word the keying sets in.
  ["Bliebst du in der s Schlacht", "Bliebst du in der Schlacht"],
  ["und fühlt nicht, daß er schon tot ist", "und fühlt nicht, daß der schon tot ist"],
  ["und so ich glaube, wenn du ihm", "und ich glaube, wenn du ihm"],
  ["Zum ersten Mal so mit schwerem Herzen", "Zum ersten Mal mit schwerem Herzen"],
  ["ginge frei und ledig hin und widert lebte", "ginge frei und ledig hin und wieder! lebte"],
  ["Freunde, höhren Mut!", "Freunde, höhern Mut!"],
  ["Ist ein Faßnachtsspiel gleich Hochverrat?", "Ist ein Fastnachtsspiel gleich Hochverrat?"],
  ["Ich höre schleichen, hüsten", "Ich höre schleichen, husten"],
  // A word broken by a space.
  ["Laß dich über reden!", "Laß dich überreden!"],
  ["ich kann Euern Augen nicht aus weichen", "ich kann Euern Augen nicht ausweichen"],
  ["von zwei-, drei- hundert Jahren", "von zwei-, dreihundert Jahren"],
  ["bei jeder Gelegen heit?", "bei jeder Gelegenheit?"],
  // A comma the keying leaves out where the sentence needs it, or sets in where it parts a word from its noun.
  ["rick rack! herüber hinüber!", "rick rack! herüber, hinüber!"],
  ["auf den Tisch legend hier waren wir", "auf den Tisch legend, hier waren wir"],
  ["Mit dieser, Hoffnung entfern ich", "Mit dieser Hoffnung entfern ich"],
  ["Ehrlichkeit macht unbesonnen auch wohl trotzig", "Ehrlichkeit macht unbesonnen, auch wohl trotzig"],
  ["etwas zu viel dort etwas zu wenig", "etwas zu viel, dort etwas zu wenig"],
  ["sinkt diese Schale steigt jene", "sinkt diese Schale, steigt jene"],
  ["sie nicht zerstreut nicht unglücklich werden", "sie nicht zerstreut, nicht unglücklich werden"],
];

/** How often keyedTypography (wilhelm-meisters-wanderjahre.mjs) sets each mark in the speeches (see the header). */
export const TYPOGRAPHY = { apostrophes: 163, dashes: 206 };

/** U+E030 and U+E031 (private use): where a stage direction set in a speech opens and closes, while it is read. */
const STAGE_OPEN = "\uE030";
const STAGE_CLOSE = "\uE031";

/** A line of speech without the directions set in it and the blanks they leave. */
const spoken = (text) =>
  text
    .replace(new RegExp(`${STAGE_OPEN}[^${STAGE_CLOSE}]*${STAGE_CLOSE}`, "g"), " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

/**
 * The TEI as a tree, the directions the edition sets in italics inside a speech made stage directions: the keyed text
 * gives them as italic words of the speech (<hi rend="italic"> inside <p> or <l>), where its other directions are
 * <stage>. No speech of the play sets a word of its own in italics.
 */
export function directionsMarked(tei) {
  const tree = parseXml(tei);
  const walk = (node, inSpeech, inStage) => {
    for (const child of node.children) {
      if (typeof child === "string") continue;
      if (child.name === "hi" && child.attrs.rend === "italic" && inSpeech && !inStage) child.name = "stage";
      walk(child, inSpeech || child.name === "sp", inStage || child.name === "stage");
    }
  };
  walk(tree, false, false);
  return tree;
}

/** A speaker's name as each speech opens with it: the edition's, without its full stop. */
const speakerName = (printed) => printed.replace(/[.\s]+$/, "").trim().toUpperCase();

/** The play's scenes from the TEI: [{ label, speeches: [{ speaker, lines }] }], a paragraph or a line of verse one line. */
export function playScenes(tei) {
  const doc = textgridDocument(directionsMarked(tei), { inlineStage: (text) => `${STAGE_OPEN}${text}${STAGE_CLOSE}` });
  const check = editionCheck(doc.edition);
  if (!check.passes || !/Hamburger Ausgabe/.test(doc.edition.title)) throw new Error(`${ID}: the keyed text's printing is ${JSON.stringify(doc.edition)}`);
  const errata = errataFor(ERRATA, ID);
  const counts = {};
  const read = (text) => keyedTypography(errata.apply(spoken(text)), counts);
  const scenes = [];
  let act = -1;
  let scene = null;
  /** A stage direction: the next scene's place (or the direction that opens it), or a direction left out. */
  const direction = (text) => {
    const next = SCENES[act]?.[scenes.filter((s) => s.act === act).length];
    if (!next) return;
    const opens = next.opens ? text.includes(next.opens) : text.replace(/\.$/, "") === next.place;
    if (opens) scenes.push((scene = { act, label: `${ACTS[act]}, ${next.label ?? next.place}`, speeches: [] }));
  };
  for (const section of sections(doc.body)) {
    const [head] = section.path;
    const k = ACTS.indexOf(head);
    if (k < 0) {
      if (section.blocks.some((block) => block.kind !== "cast")) throw new Error(`${ID}: text outside the acts under "${section.path.join(" | ")}"`);
      continue;
    }
    if (k !== act) {
      if (k !== act + 1) throw new Error(`${ID}: ${head} after ${ACTS[act]}`);
      act = k;
      scene = null;
    }
    for (const block of section.blocks) {
      if (block.kind === "stage") {
        direction(block.text);
        continue;
      }
      if (block.kind !== "sp") throw new Error(`${ID}: a ${block.kind} block in ${scene?.label ?? head}`);
      let speech = null;
      for (const part of block.parts) {
        if (part.kind === "stage") {
          // A direction after a speech's words is set inside it: a place it names opens the next scene.
          const before = scene;
          direction(part.text);
          if (scene !== before) speech = null;
          continue;
        }
        const lines = (part.kind === "lg" ? part.lines : [part.text]).map(read).filter(Boolean);
        if (!lines.length) continue;
        if (!scene) throw new Error(`${ID}: a speech before the first scene of ${head}: "${lines[0]}"`);
        if (!speech) scene.speeches.push((speech = { speaker: speakerName(block.speaker), lines: [] }));
        speech.lines.push(...lines);
      }
    }
  }
  errata.check();
  checkCounts(counts, TYPOGRAPHY, ID);
  SCENES.forEach((places, i) => {
    const found = scenes.filter((s) => s.act === i).length;
    if (found !== places.length) throw new Error(`${ID}: ${ACTS[i]} has ${found} scenes, not ${places.length}`);
  });
  for (const s of scenes) if (!s.speeches.length) throw new Error(`${ID}: ${s.label} has no speech`);
  for (const s of scenes) for (const speech of s.speeches) {
    if (!/^\p{Lu}[\p{Lu} ]*$/u.test(speech.speaker)) throw new Error(`${ID}: a speaker "${speech.speaker}" in ${s.label}`);
    for (const line of speech.lines) if (/[\uE000-\uF8FF'[\]]/.test(line)) throw new Error(`${ID}: a line with a mark left in ${s.label}: "${line}"`);
  }
  return scenes;
}

export default {
  id: ID,
  title: "Egmont",
  englishTitle: "Egmont",
  language: "de",
  author: "Johann Wolfgang von Goethe",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1788",
  description: "Vom Armbrustschießen der Brüsseler Bürger bis zu Egmonts Gang aus dem Gefängnis zum Schafott, das Trauerspiel vom Grafen, der Albas Kommen nicht fürchtet, und von Klärchen, in seinen fünf Aufzügen.",
  credit: { text: "TextGrid Repository", url: `https://textgridrep.org/${TEXTGRID.uri}` },
  // Lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: "Egmont",
      load: () => textgridData(TEXTGRID.uri, { sha256: TEXTGRID.sha256 }),
      units: (tei, { groupPlayLines }) =>
        playScenes(tei).flatMap((scene) => {
          const passages = groupPlayLines(scene.speeches, { proseWidth: PLAY_LINE_MAX });
          const seams = speechSeams(passages, scene.speeches, { what: `${ID}: ${scene.label}` });
          return passages.map((passage, i) => ({ section: scene.label, text: passage, ...seams[i] }));
        }),
    },
  ],
};
