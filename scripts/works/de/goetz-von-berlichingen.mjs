// Götz von Berlichingen mit der eisernen Hand, Johann Wolfgang von Goethe (1749–1832): the play as Goethe first printed
// it himself, without a publisher's name or place, in 1773.
//
// Source: the Deutsches Textarchiv's goethe_goetz_1773 (copy: HAB, Lo 2078), double-keyed from that print, read from
// the DTA's core-corpus Belletristik ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256. The
// DTA's XML is CC BY-SA 4.0, credited (`credit`); the text itself is in the public domain. Edition: the 1773 print is
// the famous one, the Sturm und Drang play with Götz's answer to the Emperor's captain uncut ("er kann mich im Arsch
// lecken"), which Goethe's own revision of 1787 and the editions after it print with a dash. Gutenberg's #2321 gives a
// modern edition of the later text and is not used.
//
// Cleaning: _dta.mjs applies the German works' spelling rule (ſ becomes s, the small e over a vowel ä, ö or ü, a word
// broken at a line's end joined); the print's spelling and punctuation stay ("Jaxthaussen", "Bischoff", "Kayser", the
// song's "Hḿ! Hḿ!"), and so do the three groups of letters the DTA supplies where its copy is damaged. Fraktur prints I
// and J with one capital letter, which the transcription keys as J before a consonant ("Jch", "Jm Spessart"): that J
// is the keying, not the spelling, and becomes I, in the text and the scene headings alike, as German writes it before
// a consonant (frakturI, scripts/works/de/_fraktur-i.mjs).
// ERRATA mends the rest, each read on the page images where noted: four words the DTA keys otherwise than the print
// sets them (the ü of "mir Unwürdigen", p. 56, which the print marks faintly; "wenns ja geschah", p. 72; the comma of
// "leise weg,", p. 9, keyed as a hyphen; the long s of "unser Herr Gott", p. 93, keyed as an f); six words with an n
// or u turned ("zu trageu", p. 14, and "die Wiese uud", p. 9, as the print sets them; "Essen uud trinken", "uus",
// "halteu", "nnd"); a stage direction it keys as words of Lerse's speech ("(hebt ein Fenster aus …)", p. 134), marked
// as a direction; and a line of Götz's speech the DTA keys as a new speech with his name over it, "Götz. Haben doch
// lange nicht beysammen gesessen" (p. 32): it ends his sentence ("Denkt, ihr seyd wieder einmal beym Götz."), and is
// read so. Words were looked for by the letters Fraktur sets alike (n and u, h and b, f and long s, a vowel with and
// without its small e), against the DTA's other texts of the time; the print's own forms stay ("bedent", "Pobel",
// "Häufgen", "blaf").
//
// Left out: the title page, and the stage directions, as in the other plays of the catalog: the place over each scene
// (its label instead), the cast line under it ("Metzler, Sievers (Bauern am Tische,) …"), the entrances and exits
// between speeches ("Bruder Martin (kommt.)", "Belagerung.") and the directions in a speech ("(leise.)",
// "(schmeist das Fenster zu.)"). The print names no list of characters.
//
// Speakers: each speech opens with its speaker's name in capitals as printed over it ("Götz." → GÖTZ, "Braut Vater."
// → BRAUT VATER, "Erster Knecht." → ERSTER KNECHT; Maria is "Marie." over some of her speeches, as in the dialogue,
// and keeps it), but for the two names the print shortens ("Weisling.", "Olear.") and its slips over a few speeches
// ("Adelheit.", "Ziegeunerin"), which take the name it gives the character everywhere else (NAMES). The speeches'
// who ids are not used: the DTA gives one id to two characters in places (Weislingen and a woman, "Weib.").
//
// Passages: the play is prose, each speech one paragraph of the print or several, which groupPlayLines (scripts/lib/
// chunker.mjs, bound to German) cuts at its sentences and clauses into pieces about a line of the source long
// (PLAY_LINE_MAX, as the English plays' prose) and groups as it groups a scene's lines, each speech opening with its
// speaker's name; a passage keeps going to the end of the speaker's sentence. The songs (Liebetraut's "Mit Pfeilen
// und Bogen", Georg's "Es fing ein Knab ein Vögelein") keep a line for each line of verse. Nothing is left out.
//
// Sections: one for each scene, labelled with the act as the print heads it and the place it sets over the scene,
// without its final full stop: "Erster Act, Schwarzenberg in Franken. Herberge" to "Fünfter Act, Gärtgen am Thurn".
// The print numbers no scenes; its places are its scene headings (SCENES), and a place an act sets over several scenes
// is numbered among them in Roman figures, as editions cite Faust's two "Studierzimmer" scenes, so that each label is
// its scene's alone: "Dritter Act, Jaxthaussen I" to "Dritter Act, Jaxthaussen VI". The heading "Vierter Act." is
// keyed as a stage direction inside the last speech of the third act, and is read as the act's heading.

import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { frakturIScene } from "./_fraktur-i.mjs";
import { dtaTei, sections, teiDocument } from "./_dta.mjs";

const DTA = { zip: "kernBelletristik", dirName: "goethe_goetz_1773" };
/** The TEI file's SHA-256, pinned besides the ZIP's. */
const TEI_SHA256 = "d4f3091181c696ac9b2554cd7f4bc80952de4049553b1aa01b5f98efd5106c63";
/**
 * [the XML as it has them, as the print reads], each found once (see the header): the DTA's keying slips, the n and u
 * turned in the print or in the keying, a stage direction keyed as words, and the "Götz." that ends a line of Götz's
 * speech, which the DTA keys as the heading of a speech of his own. ſ is the DTA's long s, and U+0364 its small e
 * over a vowel.
 */
export const ERRATA = [
  ["mir Unwurdigen", "mir Unwürdigen"],
  ["ja geſchab,", "ja geſchah,"],
  ["leiſe weg-<lb/>", "leiſe weg,<lb/>"],
  ["un-<lb/>\nfer Herr", "un-<lb/>\nſer Herr"],
  ["zu trageu.", "zu tragen."],
  ["Wieſe uud<lb/>", "Wieſe und<lb/>"],
  ["Eſſen uud trinken", "Eſſen und trinken"],
  ["freuet’ uus auch", "freuet’ uns auch"],
  ["la\u0364nger halteu<lb/>", "la\u0364nger halten<lb/>"],
  ["andern, nnd<lb/>", "andern, und<lb/>"],
  // A stage direction the DTA keys as words of Lerse's speech (p. 134), marked as the others are.
  ["greifen. (hebt ein Fenſter aus und ſchla\u0364gt die Schei-<lb/>\nben ein) Alle", "greifen. <stage>(hebt ein Fenſter aus und ſchla\u0364gt die Schei-<lb/>\nben ein)</stage> Alle"],
  ['beym</p></sp><lb/>\n<sp who="#GOETZ"><speaker><hi rendition="#fr">Go\u0364tz.</hi></speaker> <p>Haben doch', "beym<lb/>\nGo\u0364tz. Haben doch"],
];
/** The acts as the print heads them. */
const ACTS = ["Erster Act", "Zweyter Act", "Dritter Act", "Vierter Act", "Fünfter Act"];
/** Each act's scenes: the places the print sets over them, in order, without their final full stop. */
const SCENES = [
  ["Schwarzenberg in Franken. Herberge", "Herberge im Wald", "Jaxthaussen. Götzens Burg", "Jm Bischöflichen Pallast zu Bamberg. Der Speißesaal", "Jaxthausen"],
  ["Bamberg. Ein Saal", "Jaxthausen", "Bamberg. Zimmer der Adelheid", "Jm Spessart", "Bamberg", "Adelheidens Zimmer", "Vorzimmer", "Jm Spessart", "Bamberg", "Herberge. Bauern Hochzeit. Musik und Tanz draussen"],
  [
    "Augsburg. Ein Garten", "Jaxthaussen", "Lager der Reichsexekution", "Jaxthaussen", "Bamberg. Adelheidens Zimmer", "Jaxthaussen", "Wald an einem Morast", "Lager",
    "Jaxthaussen", "Lager", "Gebürg und Wald", "Haide auf der einen Seite eine Höhe, auf der andern Wald", "Eine Höhe mit einem Wartthurn", "Lager", "Jaxthaussen", "Lager",
    "Jaxthaussen", "Küche", "Saal", "Saal", "Schloßhof", "Saal",
  ],
  ["Wirthshaus zu Heilbronn", "Rathhaus", "Ein groser Saal auf dem Rathhaus", "Adelheidens Schloß", "Jaxthaussen"],
  [
    "Bauernkrieg. Tumult in einem Dorf und Plünderung", "Feld, man sieht in der Ferne zwey Dörfer brennen und ein Kloster", "Berg und Thal. Eine Mühle in der Tiefe",
    "Jaxthaussen", "Bey einem Dorf", "Nacht, im wilden Wald. Zigeunerlager", "Hauptmanns Zelt", "Adelheidens Schlafzimmer", "Heilbronn vorm Thurn", "Weislingens Schloß",
    "Jn einem finstern engen Gewölb", "Hof einer Herberge", "Heilbronn im Thurn", "Gärtgen am Thurn",
  ],
];
/** The names printed over a speech that the print shortens or misspells, and the name it gives the character elsewhere. */
const NAMES = {
  Weisling: "WEISLINGEN",
  Olear: "OLEARIUS",
  Adelheit: "ADELHEID",
  "Erste Ziegeunerin": "ERSTE ZIGEUNERINN",
  "Zweyte Ziegeunerin": "ZWEYTE ZIGEUNERINN",
  "Zweyte Ziegeunerinn": "ZWEYTE ZIGEUNERINN",
};
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
/** U+E030 and U+E031 (private use): where a stage direction set in a speech's paragraph opens and closes, while it is read. */
const STAGE_OPEN = "\uE030";
const STAGE_CLOSE = "\uE031";

/** A paragraph of speech without the directions set in it and the blanks they leave. */
const spoken = (text) =>
  text
    .replace(new RegExp(`${STAGE_OPEN}[^${STAGE_CLOSE}]*${STAGE_CLOSE}`, "g"), " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

/** A speaker's name as each speech opens with it (see the header). */
function speakerName(printed) {
  const name = printed.replace(/[.,]$/, "").trim();
  return NAMES[name] ?? name.toUpperCase();
}

/** The play's scenes from the TEI: [{ label, speeches: [{ speaker, lines }] }], a prose paragraph one line. */
export function playScenes(xml) {
  pinned(xml, TEI_SHA256, `goetz-von-berlichingen: ${DTA.dirName}`);
  for (const [wrong, right] of ERRATA) {
    if (xml.split(wrong).length !== 2) throw new Error(`goetz-von-berlichingen: "${wrong}" is not in the TEI exactly once`);
    xml = xml.replace(wrong, right);
  }
  const doc = teiDocument(xml, { inlineStage: (text) => `${STAGE_OPEN}${text}${STAGE_CLOSE}` });
  if (doc.stats.strayHyphens !== 0) throw new Error(`goetz-von-berlichingen: ${doc.stats.strayHyphens} broken words left unjoined`);
  const scenes = [];
  let act = -1;
  let scene = null;
  /** A stage direction: an act's heading, the next scene's place, or a direction left out. */
  const direction = (text) => {
    const words = text.replace(/\.$/, "");
    if (words === ACTS[act + 1]) {
      act++;
      return;
    }
    const place = SCENES[act]?.[scenes.filter((s) => s.act === act).length];
    if (words === place) scenes.push((scene = { act, label: `${ACTS[act]}, ${place}`, speeches: [] }));
  };
  for (const section of sections(doc.body)) {
    const [head] = section.path;
    if (head) direction(head);
    for (const block of section.blocks) {
      if (block.kind === "stage") {
        direction(block.text);
        continue;
      }
      if (block.kind !== "sp") throw new Error(`goetz-von-berlichingen: a ${block.kind} outside a speech in ${scene?.label ?? head}`);
      let speech = null;
      for (const part of block.parts) {
        if (part.kind === "stage") {
          // A direction after a speech's words is set inside it: a place it names opens the next scene.
          const before = scene;
          direction(part.text);
          if (scene !== before) speech = null;
          continue;
        }
        const lines = part.kind === "lg" ? part.lines.map(spoken) : [spoken(part.text)];
        if (!lines.some(Boolean)) continue;
        if (!scene) throw new Error(`goetz-von-berlichingen: speech before the first scene: "${lines[0]}"`);
        if (!speech) scene.speeches.push((speech = { speaker: speakerName(block.speaker), lines: [] }));
        speech.lines.push(...lines.filter(Boolean));
      }
    }
  }
  for (const [i, places] of SCENES.entries()) {
    const found = scenes.filter((s) => s.act === i).length;
    if (found !== places.length) throw new Error(`goetz-von-berlichingen: ${ACTS[i]} has ${found} scenes, not ${places.length}`);
  }
  for (const s of scenes) if (!s.speeches.length) throw new Error(`goetz-von-berlichingen: ${s.label} has no speech`);
  // A place an act sets over several scenes is numbered among them, so that each scene's label is its own.
  for (const s of scenes) {
    const alike = scenes.filter((other) => other.label === s.label);
    if (alike.length > 1) s.numbered = `${s.label} ${ROMAN[alike.indexOf(s)]}`;
  }
  for (const s of scenes) if (s.numbered) s.label = s.numbered;
  return scenes;
}

export default {
  id: "goetz-von-berlichingen",
  title: "Götz von Berlichingen mit der eisernen Hand",
  englishTitle: "Götz von Berlichingen with the Iron Hand",
  language: "de",
  author: "Johann Wolfgang von Goethe",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1773",
  description: "Von den Bauern in der Herberge zu Schwarzenberg bis zum Tod des Ritters im Gärtchen am Turm, das Schauspiel in seiner ersten, ungemilderten Fassung und seinen fünf Akten.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DTA.dirName}` },
  // Lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: "Götz von Berlichingen mit der eisernen Hand",
      load: () => dtaTei(DTA.zip, DTA.dirName),
      units: (xml, { groupPlayLines }) =>
        playScenes(xml).map((scene) => frakturIScene(scene)).flatMap((scene) => {
          const passages = groupPlayLines(scene.speeches, { proseWidth: PLAY_LINE_MAX });
          const seams = speechSeams(passages, scene.speeches, { what: `goetz-von-berlichingen: ${scene.label}` });
          return passages.map((passage, i) => ({ section: scene.label, text: passage, ...seams[i] }));
        }),
    },
  ],
};
