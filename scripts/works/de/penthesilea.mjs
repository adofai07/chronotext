// Penthesilea, Heinrich von Kleist (1777–1811): "Penthesilea. Ein Trauerspiel", Tübingen: J. G. Cotta, 1808, the only
// complete printing in Kleist's lifetime and his final text; the Phöbus (Dresden, 1808, first number) had printed a
// fragment of it.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text "Penthesilea" (textgrid:r0n2.0),
// fetched once from TextGrid's public tgcrud endpoint and pinned by SHA-256 (scripts/works/de/_textgrid.mjs). Its
// header names the printing it was keyed from: Heinrich von Kleist, Werke und Briefe in vier Bänden, edited by
// Siegfried Streller with Peter Goldammer, Wolfgang Barthel, Anita Golz and Rudolf Loch, Band 2, Berlin and Weimar:
// Aufbau, 1978, the text of the 1808 print in modernised spelling, the print's own list of corrections
// ("Verbesserungen", p. 177) made. Edition: no proofread transcription of the 1808 print exists, and the 1978 edition
// prints the author's text and was published before 2002, so that its editors' right under § 70 UrhG has run out, which
// the German works may take (editionCheck); its markup is CC BY 3.0 DE, credited (`credit`), the text itself in the
// public domain.
//
// Measured against the scan: the 1808 print is set in roman type, and the MDZ's OCR of the Bayerische
// Staatsbibliothek's copy (bsb10861936) reads it well. The keyed text's speeches were collated word by word and mark by
// mark with Gutenberg's #6648 (Projekt Gutenberg-DE's transcription of the 1808 print in its spelling, a witness only),
// every place where the two differ read against the OCR, the spelling of 1808 folded away, and wherever the OCR did not
// settle it, on the MDZ's page images (about 200 places). The keyed text departs from the print in 84 places in about
// 21,500 words of speech, about 3.9 in 1,000, each put right: 80 errata (ERRATA): misread words ("Sich" for "Sieh"
// three times, "Sicht" for "Sieht", "Vergehens" for "Vergebens", "baut" for "beut", "Hetzen" for "Herzen", "Stumm" for
// "Sturm", "unsrigem", "klafternhoben", "Sei" for "Sie", "den" for "dem", "Was" for "Wes", "viel" for "vielen",
// "anvertraue" for "vertraue", "Frauen" for the verse's "Fraun"), two words the 1978 printing broke at a line's end,
// keyed with a blank, two lines run into one, and the print's commas, colons, semicolons, full stops and marks of
// question and exclamation keyed otherwise, added or dropped; three speaker headings set otherwise than the print
// (SPEAKERS); and a direction keyed as a line of Prothoe's speech (DROPPED). Ten pages drawn at random (pp. 6, 18, 36,
// 84, 92, 97, 118, 153, 158, 159; about 1,430 words) read word by word and mark by mark against the page images showed
// no other departure. Read as the 1978 edition gives them, and kept: its modern spelling ("Königin", "Greuel",
// "Grenzen", "töricht", "Sphinx", "Seit" for the print's "Seid" where it means "since", "möcht" for "mögt’", "Zeus" and
// "Athene" for "Zevs" and "Athenä"), the print's elisions without their apostrophe ("Und führ ein Heer"), "Oh!" for the
// print's "O!", the speaker headings it sets alike where the print varies them (ODYSSEUS where the print heads some of
// his speeches "Ulysses"), the quotation marks it sets around an inquit inside a quoted speech, the heading it supplies
// where the print leaves one out ("DIE ERSTE PRIESTERIN. Nun sieht sie wieder in die Welt hinaus —!", p. 159), and its
// emendations of the print's slips ("Diamantengürtels" for "Diametengürtels", "Argiverjüngling" for "Archiverjüngling",
// "bekränzt" for "begränzt", "Wo sie, in beider Heere Mitte nun," after the print's own correction).
//
// Cleaning: Directmedia's additions go (the "Entstanden …" note, its heading "Ein Lustspiel nach Molière", which
// belongs to another play, the page numbers). The edition's spelling and punctuation stay; its marks are set as the
// print sets them, »…« as „…“, the dash as the long dash, the apostrophe as the curved one (printedMarks in
// michael-kohlhaas.mjs).
//
// Left out: the title, the list of characters, the line on where the play takes place ("Szene: Schlachtfeld bei
// Troja"), which the keyed text leaves out too, and, as in the other plays of the catalog, the stage directions: those
// set between speeches, those after a speaker's heading and those set inside a speech.
//
// Speakers: in capitals, as the cards read them and as the keyed text heads the speeches ("PENTHESILEA", "DIE
// OBERPRIESTERIN", "DER ERSTE GRIECHE"), without the full stop after the name.
//
// Passages: the play is in blank verse, and each line keeps its line, the half lines of a verse shared between two
// speakers too. groupPlayLines (scripts/lib/chunker.mjs, bound to German) groups the lines of a scene, two to six of a
// speech or a short exchange of several, each speech opening with its speaker's name, and keeps going to the end of the
// speaker's sentence, for up to 18 lines and about 640 characters (LONG_SENTENCES), still within a card; the seams
// between speeches are recorded (speechSeams). Nothing is left out.
//
// Sections: the 24 scenes as the print heads them, "Erster Auftritt" to "Vierundzwanzigster Auftritt" ("Zehenter
// Auftritt", "Eilfter Auftritt", "Siebenzehnter Auftritt" as printed); the play has no acts.
//
// The play reader below (keyedPlay, playUnits) is shared with prinz-friedrich-von-homburg, keyed from the same edition.

import { speechSeams } from "../../lib/repeats.mjs";
import { sections } from "./_dta.mjs";
import { editionCheck, textgridData, textgridDocument } from "./_textgrid.mjs";
import { EDITION_YEAR, printedMarks } from "./michael-kohlhaas.mjs";

const ID = "penthesilea";

// ── Shared: Kleist's plays keyed from the Aufbau edition of 1978 ──────────────────────────────────────────────────

/** How far a passage may run on to finish its speaker's sentence (610 characters before German's scaling). */
export const LONG_SENTENCES = { sentenceMax: 610, sentenceMaxLines: 18 };

/** A speaker's heading as the cards read it: in capitals, without the full stop or comma after the name. */
export const speakerName = (heading) => heading.replace(/\s+/g, " ").trim().replace(/[.,]$/, "").toUpperCase();

/**
 * A play's scenes as keyed, [{ label, speeches: [{ speaker, lines }] }], the stage directions left out, and its other
 * runs (the dedication, the cast list) as `front`. Options:
 *   - `labels`: the scenes' labels in order, each the keyed heading ("Erster Auftritt") or, for a play in acts, the
 *     act's label and the heading joined ("Erster Akt, Erster Auftritt"); `heading(label)` gives the heading a label
 *     must be read under;
 *   - `dropped`: the texts of paragraphs the keyed text sets inside a speech that are directions (a scene's setting
 *     keyed in the speech before it), each found once;
 *   - `splits`: { [paragraph]: speaker }, a paragraph inside a speech that is the heading and direction of the next
 *     speaker's speech, which the keyed text runs on in the speech before it, each found once.
 * The printing is checked to be the 1978 edition, and every speech to have a heading. A heading with nothing but a
 * direction under it (Penthesilea shuddering, the bow falling from her hand) goes with its direction, and is listed in
 * `silent` ("scene: speaker"), for the module to check.
 */
export function keyedPlay(tei, { what, labels, heading = (label) => label, dropped = [], splits = {} }) {
  const doc = textgridDocument(tei, { lineBreaks: "keep", inlineStage: () => "" });
  const check = editionCheck(doc.edition);
  if (!check.passes || doc.edition.year !== EDITION_YEAR || !doc.edition.title.includes("Werke und Briefe in vier Bänden")) {
    throw new Error(`${what}: the keyed text's printing is ${JSON.stringify(doc.edition)}`);
  }
  const used = { dropped: dropped.map(() => 0), splits: Object.fromEntries(Object.keys(splits).map((key) => [key, 0])) };
  const front = [];
  const scenes = [];
  const silent = [];
  for (const run of sections(doc.body)) {
    if (!run.path.length || !/Auftritt$/.test(run.path[0])) {
      if (scenes.length) throw new Error(`${what}: a run headed "${run.path.join(" / ")}" after the first scene`);
      front.push(run);
      continue;
    }
    const label = labels[scenes.length];
    if (run.path.length !== 1 || run.path[0] !== heading(label)) throw new Error(`${what}: the scene headed "${run.path.join(" / ")}", not ${label}`);
    const scene = { label, speeches: [] };
    scenes.push(scene);
    for (const block of run.blocks) {
      if (block.kind === "stage") continue;
      if (block.kind !== "sp") throw new Error(`${what}: ${label} has a ${block.kind} block`);
      if (!block.speaker) throw new Error(`${what}: a speech with no heading in ${label}`);
      let speech = { speaker: speakerName(block.speaker), lines: [] };
      scene.speeches.push(speech);
      for (const part of block.parts) {
        if (part.kind === "stage") continue;
        const lines = part.kind === "lg" ? part.lines : part.kind === "p" ? [part.text] : null;
        if (!lines) throw new Error(`${what}: a ${part.kind} part in a speech of ${label}`);
        for (const raw of lines) {
          const line = raw.replace(/\s+/g, " ").trim();
          if (!line) continue;
          const k = dropped.indexOf(line);
          if (k >= 0) {
            used.dropped[k] += 1;
            continue;
          }
          if (line in splits) {
            used.splits[line] += 1;
            speech = { speaker: splits[line], lines: [] };
            scene.speeches.push(speech);
            continue;
          }
          speech.lines.push(line);
        }
      }
    }
    const spoken = scene.speeches.filter((speech) => speech.lines.length);
    silent.push(...scene.speeches.filter((speech) => !speech.lines.length).map((speech) => `${label}: ${speech.speaker}`));
    scene.speeches = spoken;
  }
  if (scenes.length !== labels.length) throw new Error(`${what}: ${scenes.length} scenes, not ${labels.length}`);
  used.dropped.forEach((n, i) => {
    if (n !== 1) throw new Error(`${what}: the direction "${dropped[i]}" found ${n} times, not once`);
  });
  for (const [line, n] of Object.entries(used.splits)) if (n !== 1) throw new Error(`${what}: the heading "${line}" found ${n} times, not once`);
  return { front, scenes, silent };
}

/**
 * The scenes' lines with their marks set as the print sets them (printedMarks, as often as `expected` says) and the
 * errata made. Each erratum is [as keyed with the print's marks, as printed] or [as keyed, as printed, { speaker }],
 * the last made only in that speaker's speeches and, with `whole: true`, only where it is the speech's whole text;
 * each is applied to a speech's lines joined by "\n" (so that one may join or part lines) and must be made exactly
 * once. `speakers`: [as keyed, the opening of the speech's first line, as printed], a heading the keyed text sets
 * otherwise than the print, each found once.
 */
export function printedScenes(scenes, { what, errata, expected, speakers = [] }) {
  const counts = {};
  const made = errata.map(() => 0);
  const fixed = speakers.map(() => 0);
  const out = scenes.map((scene) => ({
    ...scene,
    speeches: scene.speeches.map((speech) => {
      let text = speech.lines.map((line) => printedMarks(line, counts)).join("\n");
      errata.forEach(([from, to, only = {}], i) => {
        if (only.speaker && only.speaker !== speech.speaker) return;
        if (only.whole) {
          if (text === from) (text = to), (made[i] += 1);
          return;
        }
        const n = text.split(from).length - 1;
        if (n) (made[i] += n), (text = text.replaceAll(from, to));
      });
      const k = speakers.findIndex(([keyed, opening]) => keyed === speech.speaker && text.startsWith(opening));
      if (k >= 0) fixed[k] += 1;
      const lines = text.split("\n");
      if (lines.some((line) => !line.trim())) throw new Error(`${what}: an erratum left an empty line in ${scene.label}`);
      return { speaker: k >= 0 ? speakers[k][2] : speech.speaker, lines };
    }),
  }));
  made.forEach((n, i) => {
    if (n !== 1) throw new Error(`${what}: the erratum "${errata[i][0]}" was made ${n} times, not once`);
  });
  fixed.forEach((n, i) => {
    if (n !== 1) throw new Error(`${what}: the heading ${speakers[i][0]} over "${speakers[i][1]}" found ${n} times, not once`);
  });
  const keys = [...new Set([...Object.keys(counts), ...Object.keys(expected)])];
  if (keys.some((key) => (counts[key] ?? 0) !== (expected[key] ?? 0))) throw new Error(`${what}: the marks set were ${JSON.stringify(counts)}, not ${JSON.stringify(expected)}`);
  return out;
}

/** A play's units: each scene's speeches grouped by groupPlayLines, the seams between speeches recorded. */
export function playUnits(scenes, { groupPlayLines }, what) {
  return scenes.flatMap((scene) => {
    const passages = groupPlayLines(scene.speeches, LONG_SENTENCES);
    const seams = speechSeams(passages, scene.speeches, { what: `${what}: ${scene.label}` });
    return passages.map((text, i) => ({ section: scene.label, text, ...seams[i] }));
  });
}

// ── Penthesilea ───────────────────────────────────────────────────────────────────────────────────────────────────

/** The keyed text in the TextGrid Repository, and the SHA-256 of its TEI as served. */
export const TEXTGRID = { uri: "textgrid:r0n2.0", sha256: "95d6ea10bb749c6d45a090fc6c8c5412e568a5b958811d08710dc33f170a9ecd" };

/** The 24 scenes, as the print heads them. */
export const SCENES = [
  "Erster", "Zweiter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebenter", "Achter", "Neunter", "Zehenter", "Eilfter",
  "Zwölfter", "Dreizehnter", "Vierzehnter", "Fünfzehnter", "Sechzehnter", "Siebenzehnter", "Achtzehnter", "Neunzehnter",
  "Zwanzigster", "Einundzwanzigster", "Zweiundzwanzigster", "Dreiundzwanzigster", "Vierundzwanzigster",
].map((n) => `${n} Auftritt`);

/** A direction the keyed text sets as a line of Prothoe's speech (p. 161): it goes with the other directions. */
export const DROPPED = ["Drauf, indem sie sich ihr nähert, mit einer immer von Tränen unterbrochenen Stimme."];
/** Speaker headings the keyed text sets otherwise than the print: [as keyed, the speech's opening, as printed]. */
export const SPEAKERS = [
  ["EINE AMAZONE", "Ihr Götter! Rettet! Schützet vor dem Frechen", "DIE AMAZONE"], // p. 76
  ["DIE ERSTE PRIESTERIN UND AMAZONEN", "Ihr hochgepriesnen Götter!", "DIE PRIESTERINNEN UND AMAZONEN"], // p. 149
  ["DIE ZWEITE", "Wie sie vom Blut ihn säubert!", "DIE ERSTE"], // p. 158
];
/**
 * The headings with nothing but a direction under them, which go with it ("scene: speaker"): Odysseus entering, the
 * herald and the Amazons who come and go, and Penthesilea's mute actions in the last scene.
 */
export const SILENT = [
  "Siebenter Auftritt: DIE AMAZONE",
  "Neunter Auftritt: PENTHESILEA",
  "Vierzehnter Auftritt: PENTHESILEA",
  "Achtzehnter Auftritt: DIE AMAZONEN",
  "Einundzwanzigster Auftritt: ODYSSEUS",
  "Einundzwanzigster Auftritt: DER HEROLD",
  ...Array(7).fill("Vierundzwanzigster Auftritt: PENTHESILEA"),
];
/** The keyed text's marks set as the print sets them (printedMarks), as often as the speeches have each. */
const EXPECTED = { quotes: 10, dashes: 449, apostrophes: 290 };

/**
 * Errata, [as keyed (with the print's marks), as the 1808 print has it, times?], each read on the page images of the
 * scan; page numbers are the print's.
 */
export const ERRATA = [
  // Misread words.
  ["Sicht sie in unsre Schar", "Sieht sie in unsre Schar"], // p. 5
  ["Der, in den Goldzaum beißend", "Der, in dem Goldzaum beißend"], // p. 10
  ["Vergehens jetzt, in der er Meister ist", "Vergebens jetzt, in der er Meister ist"], // p. 13
  ["Um seine Kniee wimmelnd", "Um seine Knie wimmelnd"], // p. 26
  ["Sich, bei den Göttern des Olymps", "Sieh, bei den Göttern des Olymps"], // p. 38
  ["Die Stirn baut er, der Übermüt’ge", "Die Stirn beut er, der Übermüt’ge"], // p. 40
  ["Sei aus der Hauptstadt mir verbannt", "Sie aus der Hauptstadt mir verbannt"], // p. 42
  ["Oder Zypressen für die unsrigem.", "Oder Zypressen für die unsrigen."], // p. 44
  ["Sich, dieser Arm, er schwingt", "Sieh, dieser Arm, er schwingt"], // p. 47
  ["nach so viel Mühen,", "nach so vielen Mühen,"], // p. 71
  ["— Sich diese Jungfraun, welche dich", "— Sieh diese Jungfraun, welche dich"], // p. 89
  ["Von ganzem Hetzen.", "Von ganzem Herzen."], // p. 101
  ["Was bewegt dich so? Was fehlt dir?", "Was bewegt dich so? Wes fehlt dir?"], // p. 103
  ["Die Frauen, die den Bogen spannen würden", "Die Fraun, die den Bogen spannen würden"], // p. 112
  ["Dem klafternhoben Felsenriff", "Dem klafternhohen Felsenriff"], // p. 133
  ["was ich dir anvertraue;", "was ich dir vertraue;"], // p. 139
  ["steht im Stumm,", "steht im Sturm,"], // p. 176
  // Words the 1978 printing broke at a line's end, keyed with a blank.
  ["Wenn sich mein Fuß ihm naht, zurücke spiegelt?", "Wenn sich mein Fuß ihm naht, zurückespiegelt?"], // p. 34
  ["Laß für der ew’ge Mitternacht", "Laß fürder ew’ge Mitternacht"], // p. 172
  // The print's marks, keyed otherwise, added or dropped.
  ["Aus Ilium mit einer Schar gezogen,", "Aus Ilium mit einer Schar gezogen;"], // p. 4
  ["Als gält es, übern Hellespont hinaus", "Als gält es übern Hellespont hinaus"], // p. 4
  ["rieseln soll, das Wasser,\n", "rieseln soll, das Wasser\n"], // p. 8
  ["was sie uns will, ergründen?", "was sie uns will ergründen?"], // p. 8
  ["sonderbaren Wut zu schließen.\n", "sonderbaren Wut zu schließen,\n"], // p. 9
  ["der Thetis rollt!", "der Thetis rollt."], // p. 10
  ["wenn’s dir beliebt,\n", "wenn’s dir beliebt\n"], // p. 11
  ["ein verworrener, von Jungfraun,\n", "ein verworrener, von Jungfraun\n"], // p. 23
  ["im atemlosen Busen halt!", "im atemlosen Busen: halt!"], // p. 25
  ["sie abgekühlt! so wasche", "sie abgekühlt, so wasche"], // p. 29
  ["aller Fürstinnen befragen. So wird —", "aller Fürstinnen befragen,\nSo wird —"], // p. 38, two lines in the print
  ["es ist nur einer,\n", "es ist nur einer\n"], // p. 40
  ["in deiner Raserei, verlieren.", "in deiner Raserei verlieren."], // p. 41
  ["Nicht, von der Pracht, der doppelten", "Nicht von der Pracht, der doppelten"], // p. 45
  ["Die sich Alcest, mit hohen Büschen, fällte.", "Die sich Alcest mit hohen Büschen fällte."], // p. 48
  ["zu erringen übrigbleibt.", "zu erringen übrigbleibt?"], // p. 53
  ["Der Chrysolith wirft solche", "Der Chrysolith, wirft solche"], // p. 54
  ["auf einen Augenblick\nTraf ich", "auf einen Augenblick,\nTraf ich"], // p. 56
  ["mit Bändern höhnend,\n", "mit Bändern höhnend\n"], // p. 57
  ["mit zerrißner Brust,\n", "mit zerrißner Brust\n"], // p. 59
  ["Wie?", "Wie!", { speaker: "PROTHOE", whole: true }], // p. 71, after "Die Luft zerteilte —!"
  ["dieses Werk —", "dieses Werk —?"], // p. 75
  ["Hier, meine wackeren Ätolier", "Hier meine wackeren Ätolier"], // p. 82
  ["Wollt ihr stehn! —", "Wollt ihr stehn? —"], // p. 82
  ["der Berge Duft, ihr niemand nahn", "der Berge Duft ihr niemand nahn"], // p. 86
  ["Versprichst du mir: —", "Versprichst du mir? —"], // p. 88
  ["naht er mir?\n", "naht er mir,\n"], // p. 90
  ["jagt mich plötzlich jetzt\n", "jagt mich plötzlich jetzt,\n"], // p. 91
  ["auf meinen Nacken setzen!", "auf meinen Nacken setzen."], // p. 92
  ["Wie sonst? Ist’s nicht", "Wie sonst? Ist’s nicht?"], // p. 93
  ["ein Fest jetzt, göttlicher, als der", "ein Fest jetzt göttlicher, als der"], // p. 95
  ["Du siehst, es heilt schon.", "Du siehst es heilt schon."], // p. 101
  ["Ich sagte, still!", "Ich sagte still!"], // p. 102
  ["Namen schwinden\n", "Namen schwinden;\n"], // p. 104
  ["von wannen, ein Gesetz", "von wannen ein Gesetz"], // p. 109
  ["Und, voll der Schande Maß", "Und voll der Schande Maß"], // p. 110
  ["Von schwachen Fraun, beengt", "Von schwachen Fraun beengt"], // p. 112
  ["Leicht wie von Männern", "Leicht, wie von Männern"], // p. 112
  ["— Deiner Schöne\n", "— Deiner Schöne.\n"], // p. 114
  ["Wie faß ich es\n", "Wie faß ich es,\n"], // p. 117
  ["mich auserkor. Denn die!\n", "mich auserkor. Denn die\n"], // p. 118
  ["stolz und froh, wie ich“ —", "stolz und froh, wie ich —“"], // p. 119
  ["So ist es, Königin!", "So ist es Königin!"], // p. 124
  ["die wir fällten, —", "die wir fällten? —"], // p. 131
  ["hat meine Hand bekränzt.", "hat meine Hand bekränzt?"], // p. 134
  ["dich brauch ich! Auf, Leäne!", "dich brauch ich! Auf Leäne!"], // p. 137
  ["auf, Sphinx,", "auf Sphinx,"], // p. 137
  ["Eilt ihr nach, ihr Frauen", "Eilt ihr nach, ihr Frauen!"], // p. 139
  ["Ich will dir sagen, Freund.", "Ich will dir sagen, Freund:"], // p. 140
  ["Frei bin ich dann;", "Frei bin ich dann,"], // p. 141
  ["binden — hört, ihr Griechen!", "binden — hört ihr Griechen!"], // p. 146
  ["Achilleus stürzt\n", "Achilleus stürzt!\n"], // p. 148
  ["hetz, Leäne!.", "hetz, Leäne!"], // p. 152
  ["ihr Fraun, wohlan, so redet", "ihr Fraun, wohlan so redet"], // p. 153
  ["Ob sie uns folgen will? Sie schweigt.", "Ob sie uns folgen will? Sie schweigt,"], // p. 154
  ["und folgt der Leiche\n", "und folgt der Leiche,\n"], // p. 154
  ["Viel, auch, viel littest du", "Viel, auch viel littest du"], // p. 161
  ["Wohl, denk ich — nicht?", "Wohl denk ich — nicht?"], // p. 165
  ["nicht, nicht\nIch bin es, deine Prothoe", "nicht, nicht.\nIch bin es, deine Prothoe"], // p. 165
  ["was hier mit mir geschehn,\n", "was hier mit mir geschehn\n"], // p. 166
  ["Wart, gleich!", "Wart gleich!"], // p. 175
];

export default {
  id: ID,
  title: "Penthesilea",
  englishTitle: "Penthesilea",
  language: "de",
  author: "Heinrich von Kleist",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1808",
  description:
    "Die Amazonenkönigin Penthesilea, die vor Troja den Achilles nur besiegt lieben darf, wird von ihm im Kampf niedergeworfen und in dem Glauben gelassen, sie habe gesiegt, und als er sie zum Schein zum Zweikampf fordert, zerfleischt sie ihn mit ihren Hunden und stirbt an seiner Leiche, das Trauerspiel in seinen vierundzwanzig Auftritten.",
  // Lines of verse stay on their own lines when passages are joined.
  joiner: "\n",
  credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:r0n2.0" },
  books: [
    {
      title: "Penthesilea",
      load: () => textgridData(TEXTGRID.uri, { sha256: TEXTGRID.sha256 }),
      units: (tei, helpers) => {
        const { scenes, silent } = keyedPlay(tei, { what: ID, labels: SCENES, dropped: DROPPED });
        if (JSON.stringify(silent) !== JSON.stringify(SILENT)) throw new Error(`${ID}: the headings with no line under them are ${JSON.stringify(silent)}`);
        const units = playUnits(printedScenes(scenes, { what: ID, errata: ERRATA, expected: EXPECTED, speakers: SPEAKERS }), helpers, ID);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
