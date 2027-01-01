// La Puce à l'oreille, Georges Feydeau (1862–1921): the comedy in three acts, first played at the Théâtre des
// Nouveautés on 2 March 1907 and first printed by the Librairie théâtrale in 1909 (the Library of Congress's copy,
// catalogued that year: "Paris, Librairie théatrale, 1909", 276 pages; the play was entered for copyright there in
// 1909, as the title page read here says), then in 1910, the printing read here (280 pages), the one the BnF's
// catalogue holds. Its year is the first printing's: "1909".
//
// Printing: Georges Feydeau, La Puce à l'oreille, pièce en trois actes, avec la mise en scène complète et conforme à
// la représentation, Paris, Librairie théâtrale, 1910, the three acts with the plans of the stage (pp. 1–280).
//
// Scan: the University of Toronto's copy, scanned by archive.org (lapuceloreille00feyduoft, the item's PDF, SHA-256
// 86b8ac7770e3b4c4b38f3551b43c534cd49b1c72a869301788df37eb456fd8c9), PDF pages 9–288, read with Surya 2.5 by
// scripts/ocr/ocr.py (job la-puce-a-l-oreille in scripts/ocr/queue.json) and corrected by the French rules of
// scripts/ocr/correct.mjs. The corrected text and its page index are vendored as
// scripts/sources/la-puce-a-l-oreille/theatrale-1910-ocr.zip, read with ocrSources (scripts/lib/sources/ocr.mjs) and
// pinned by its SHA-256 (SHA256 below).
//
// Witnesses of the same printing that the correction lined Surya's reading up with: archive.org's OCR of the same scan
// (lapuceloreille00feyduoft_djvu.txt, SHA-256 2631ae19f37c9656fd748528583cf4881ef096f086be1c507d5288d2f59d8e5e) and the
// fr.wikisource transcription of this printing ("La Puce à l'oreille/Acte I", "/Acte II", "/Acte III" at revisions
// 13577731, 13577734 and 13577737; the witness text made of them has SHA-256
// ffd79f66f3855977fa942d6e6f8e19997d8899f5407dc6c60a1446ad0ca6a392). The transcription was left out of the catalog for
// departing from its print (about 20 in 1,000 words), so it decides nothing alone. The notes the correction cut are
// Feydeau's own, on the staging (the quick changes of Chandebise and Poche, the middle door: pp. 188, 190, 195, 203,
// 247 and 273), which the book leaves out with the other directions. Of the 4,981 places in its 45,169 words where a
// witness read otherwise than Surya, the rules took 119, kept 3,878 and left 984 to be read on the page images; the 639
// of them that fall in the speeches and the speakers' names were read on the scan (the rest fall in the plans, the
// settings and the directions, which the book leaves out), and what the print has is in ERRATA: words Surya misread
// ("souiner", "Ouit", "Moi-rous", "Hlistangua", "flûtet", "mistousse", "anoien", "presez" for the print's "fouiner",
// "Oui", "Moi-vous", "Histangua", "flûte!", "mistoufle", "ancien", "pressez"), accents it misread ("rève", "prète",
// "gène", "honnète", "reconnaitre", "trainer" where the print sets "rêve", "prête", "gêne", "honnête", "reconnaître",
// "traîner"), words a line's end broke that Surya left broken ("trouve-ras", "meil-leure", "fem-mes", "au-torisse"),
// the speakers' names it misread ("CHÂNDEBISE", "RAYMONDÈ", "GAMILLE", "LUGIENNE", "HOMÈNIDÈS") or ran into a speech or
// a direction, and the specks, rules and stamps of the scan it read as marks ("Histangua ! | Oui", "rêve [madame",
// "[...]", "■"). Where the print has what Surya read (its "hien", "Chandébissse", "souposs", "Ourriner", "Mossieu",
// "!..," and "!.,.", and the "!." of "ma femme!. »" and "c'est bon!.", pp. 143 and 210), nothing is changed. The ERRATA
// also hold what the module found outside that list: three parentheses the print leaves open (pp. 29, 200 and 229),
// closed where the direction ends; the calls of Feydeau's notes after a speaker's name ("OLYMPE,* qui a paru",
// "CHANDEBISE ', venant"), which go with the direction; "FERRAILON" (p. 138), the print's slip for FERRAILLON, set as
// the speaker's name; and the first line of p. 267, whose upper half the scan cuts off, read as the transcription reads
// it where the lower half agrees ("ne m' trompe pas! c'est la livrée de Poche!..."). Each erratum is found exactly
// once, on its page, or the build throws.
//
// Measured after the errata, against the page images: eight runs of four passages drawn at random from the book as cut
// (passages 120–123, 154–157, 178–181, 296–299, 390–393, 689–692, 695–698 and 756–759; 1,196 words), each found through
// the page index on its pages (PDF pp. 50–51, 60–62, 68, 113–114, 143–144, 249–252 and 272–274) and read there word by
// word and mark by mark: 2 faults, a line of Olympe's given to Eugénie (her name, "OLYMPE,* qui a paru", not read as
// one) and a space before the points in "Chandebise ...", both put right; about 1.7 in 1,000, against the bar of about
// 2. The reading also found the gloss "(Qui ça ?)" that the print sets in the type of the speech (SPEC.glosses), and the
// guillemets of the dictated letter (Act I, scene V), which the print opens in one speech and closes in another.
//
// The structure (feydeauLines, feydeauScenes): the print sets each speaker's name in small capitals over the speech,
// with any direction after it in small type, the directions of a scene as paragraphs of small type, and short ones in
// parentheses inside a speech; Surya reads them in one type. So a speech is the unit after a speaker's name and the
// units after it that read as speech (a !, a ?, points of suspension, a pronoun of the first or second person) until
// the next name, and the module lists the few units the rule reads wrongly (SPEC.spoken, SPEC.directed). Read against
// the transcription, which marks its directions, the speeches so found hold its speech word for word, but for the
// words the print has and it lacks or changes, and each speech is the speaker the transcription gives it.
//
// Cleaning, by rule: the lines of Rugby's song kept as lines (SPEC.verse), where a speech's lines are otherwise joined;
// the print's apostrophe set as ’; the numbers of the places on the stage ("ÉTIENNE (2)") taken out of the names; a
// direction in parentheses inside a speech taken out with the stop the print may set after it where the speech before
// it has already ended its sentence ("ça! (Même jeu pour la baronne). Tenez" in Un fil à la patte: "ça ! Tenez"; this
// print sets the stop inside, "(On sonne.)"); a speech whose guillemets do not pair closed at its end or opened at its
// start, so that grouping does not carry the quotation on into the speeches after it (six, the dictated letter's);
// French spacing on every line (frenchSpacing in scripts/lib/french-spacing.mjs). The print's spelling, its accents and
// the speech of its foreigners stay as they are (Homénidès' "yo souis", "Chandébisse", Rugby's English, Lucienne's
// Spanish).
//
// Left out, as in the other plays of the catalog: the plans of the stage and the settings of the acts, the act and
// scene headings (their labels instead), the cast line under each scene's heading, the stage directions (after a
// speaker's name, as paragraphs of their own, in parentheses inside a speech), Feydeau's notes on the staging, and
// the lines that close an act and the play ("Rideau.", "FIN").
//
// Speakers: in capitals, as the print names them; two or more speaking together joined as the print joins them
// ("RAYMONDE et TOURNEL", "FERRAILLON, OLYMPE"); a voice off as the print names it ("VOIX DE CHANDEBISE").
//
// Sections: one for each scene, labelled with the act and the scene as the print heads them: "Acte premier, scène
// première" to "Acte troisième, scène XVII" (thirteen, sixteen and sixteen scenes; the print numbers the third act's
// I to IX, then XI to XVII, and its labels follow it).
//
// Passages: groupPlayLines (scripts/lib/chunker.mjs, bound to French) groups each scene's speeches, a paragraph of
// prose cut at its sentences and clauses into pieces about a line of the print long (PLAY_LINE_MAX), each passage
// opening with its speaker's name; a passage that carries on the speech the one before it ends with names its speaker
// again and records what a merge needs to join the two (speechSeams, scripts/lib/repeats.mjs), as ocrPlayUnits in
// le-jeu-de-l-amour-et-du-hasard.mjs does. Nothing is left out.
//
// Caution: the words are the OCR's as corrected and settled on the scans, not a proofread text (`caution: "ocr"`).
//
// The reader of Feydeau's prints (feydeauLines, feydeauScenes, feydeauUnits) is exported for un-fil-a-la-patte.

import { fileURLToPath } from "node:url";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { ocrSources } from "../../lib/sources/ocr.mjs";
import { ROMAN, ocrPlayUnits, pageErrata } from "./le-jeu-de-l-amour-et-du-hasard.mjs";

// ── Feydeau's plays read from scans (shared with un-fil-a-la-patte) ────────────────────────────────────────────────

/** How deep in parentheses a text ends. */
const depth = (text) => {
  let d = 0;
  for (const ch of text) {
    if (ch === "(") d++;
    else if (ch === ")") d = Math.max(0, d - 1);
  }
  return d;
};

const tidy = (text) => text.replace(/\s+/g, " ").trim();

/**
 * A line given French spacing (frenchSpacing), once more where one pass leaves a space it would set otherwise: a mark
 * after a mark, as in "prairie; » les", gets its narrow space only on a second pass.
 */
const spaced = (line) => {
  let out = frenchSpacing(line);
  for (let k = 0; k < 3 && frenchSpacing(out) !== out; k++) out = frenchSpacing(out);
  return out;
};
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** A line or paragraph Feydeau's print sets as a stage direction rather than speech, by its words (see feydeauScenes). */
const SPOKEN = /[!?…]|\.\.|(?<![\p{L}\p{M}])(?:(?:je|tu|me|moi|toi|nous|vous|mon|ma|mes|ton|ta|tes|notre|votre|nos|vos)(?![\p{L}\p{M}])|[jtm]’)/iu;

/**
 * The units of a Feydeau play's OCR text, errata applied: its paragraphs, and inside a paragraph its lines where a
 * line break parts two of them (a speaker's name and its speech, a speech and a direction), a line carrying on the one
 * before it (it opens in lower case, the line before ends without a mark, with a comma, a semicolon, a colon or a
 * hyphen, or a parenthesis is open) joined to it, but in a song (`verse`, each by its first words, named as often as it is met), whose
 * lines stay lines and are speech where they stand in one, as a paragraph that opens in lower case is to the paragraph before it (a page break cut it). The
 * print's apostrophe is set as ’, and a space after a ! or ? that Surya set against the next word (`runIn` of them).
 */
export function feydeauLines(text, { id, runIn = 0, verse = [] }) {
  let spaced = 0;
  const marked = text.replace(/'/g, "’").replace(/(?<=[!?])(?=\p{L})/gu, () => {
    spaced++;
    return " ";
  });
  if (spaced !== runIn) throw new Error(`${id}: ${spaced} marks set against the next word, not ${runIn}`);
  const units = [];
  // The lines of a song (`verse`, each song by its first words), which keep their lines, as units of their own.
  units.verse = new Set();
  const sung = new Map(verse.map((v) => [v, 0]));
  const join = (a, b) => (/\p{L}-$/u.test(a) ? a + b : `${a} ${b}`);
  for (const paragraph of marked.split(/\n{2,}/)) {
    let singing = false;
    paragraph
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .forEach((line, i) => {
        const song = verse.find((v) => line.startsWith(v));
        if (song) {
          sung.set(song, sung.get(song) + 1);
          singing = true;
        }
        const last = units.at(-1);
        const carries = last && (depth(last) > 0 || /^\p{Ll}/u.test(line) || (i > 0 && !singing && (/[\p{L},;:-]$/u.test(last) || /^[,.;:!?)]/u.test(line))));
        if (carries) units[units.length - 1] = join(last, line);
        else {
          units.push(line);
          if (singing) units.verse.add(units.length - 1);
        }
      });
  }
  // A song is named as many times as the print sets it.
  for (const [song, times] of sung) {
    const named = verse.filter((v) => v === song).length;
    if (times !== named) throw new Error(`${id}: the song "${song}" is met ${times} times, not ${named}`);
  }
  return units;
}

/**
 * A Feydeau play's scenes from its units (feydeauLines): [{ label, speeches: [{ speaker, lines }] }], each line
 * French-spaced, and what was left out (`left`).
 *
 * The print sets each speaker's name over the speech in small capitals, with any direction after it in small type
 * ("FINACHE, s'inclinant ironiquement."), the directions of the scene as paragraphs of their own in small type, and
 * short ones inside a speech in parentheses. Surya reads them all in one type. So: an act's heading ("ACTE PREMIER")
 * opens it, and what comes before its first scene (the plan of the stage, its setting) is left out; a scene's heading
 * ("SCÈNE II") opens a scene, and its cast after it (the unit after the heading, and the next where it ends with a comma) is left out, as are the units
 * before its first speaker's name (the setting of the scene); a speaker's name (`names`, alone or several joined by
 * "et" or a comma, each with the number of its place on the stage, "ÉTIENNE (2)", which goes) opens a speech, its direction going,
 * and the unit after it is speech. Any further unit before the next name is speech where it reads as one (SPOKEN: a !,
 * a ?, points of suspension, or a pronoun or possessive of the first or second person, outside its guillemets and its
 * parentheses), else a direction, but for `spoken` and `directed`, the units the rule reads wrongly, each named by its
 * opening words and met once. The directions in parentheses inside the speech go (`directions` of them), but for `glosses`, which the print sets in
 * the type of the speech, and so do the
 * lines that close an act ("Rideau.") and the play ("FIN").
 */
export function feydeauScenes(units, spec) {
  const { id, acts, sceneLabel, scenes: counts, names, spoken = [], directed = [], directions, skipped = {}, quotes = 0, glosses = [] } = spec;
  const NAME = `(?:${[...names]
    .sort((a, b) => b.length - a.length)
    .map(escape)
    .join("|")})`;
  const NAMES = new RegExp(
    `^(?<who>${NAME}(?: ?\\(\\d+\\))?(?:(?: (?:et|ET) |, )${NAME}(?: ?\\(\\d+\\))?)*)(?<direction>(?: ?[,.]? ?[\\p{Ll}(—]| ?,? id\\.| ?, \\d)[^]*?)?\\s*[.:]?$`,
    "u",
  );
  const SCENE = /^SC[ÈE]NE (?<number>PREMIÈRE|[IVX]+)\.?$/;
  const left = { front: [], headings: [], cast: [], directions: [], ends: [] };
  const scenes = [];
  const used = new Map([...spoken, ...directed].map((s) => [s, 0]));
  const listed = (unit, list) => list.filter((s) => unit.startsWith(s));
  let act = -1;
  let number = 0;
  let scene = null;
  let speech = null;
  let state = "front";
  let parenthesized = 0;
  let balanced = 0;
  for (const [u, unit] of units.entries()) {
    const actAt = acts.findIndex(([heading]) => heading === unit);
    if (actAt >= 0) {
      if (actAt === act) {
        left.front.push(unit);
        continue;
      }
      if (actAt !== act + 1) throw new Error(`${id}: "${unit}" after act ${act + 1}`);
      act = actAt;
      number = 0;
      scene = null;
      state = "front";
      left.headings.push(unit);
      continue;
    }
    if (state === "front" && !SCENE.test(unit)) {
      left.front.push(unit);
      continue;
    }
    const s = SCENE.exec(unit);
    if (s) {
      number += 1;
      // A number the print skips (`skipped`, by act): its scenes are labelled as it numbers them.
      while ((skipped[act] ?? []).includes(ROMAN[number - 1])) number += 1;
      const label = sceneLabel(acts[act][1], number);
      if (s.groups.number !== (number === 1 ? "PREMIÈRE" : ROMAN[number - 1])) throw new Error(`${id}: ${label} is headed "${unit}"`);
      scenes.push((scene = { label, speeches: [] }));
      speech = null;
      state = "cast";
      left.headings.push(unit);
      continue;
    }
    // The cast, carried on to the next unit where it ends with a comma.
    if (state === "cast") {
      left.cast.push(unit);
      if (!/,$/.test(unit)) state = "setting";
      continue;
    }
    // The numbers of the places on the stage go before a name is read, wherever the print sets them ("MARCELINE. (2)").
    const n = NAMES.exec(unit.replace(/ ?\(\d+\)/g, ""));
    if (n && !listed(unit, spoken).length) {
      const speaker = n.groups.who;
      speech = { speaker, lines: [] };
      scene.speeches.push(speech);
      if (n.groups.direction) left.directions.push(n.groups.direction);
      state = "first";
      continue;
    }
    // A direction after a name that the print carries on to a line of its own after a dash ("— Très en sourdine.").
    if (state === "first" && /^— /.test(unit)) {
      left.directions.push(unit);
      continue;
    }
    if (/^(?:Rideau|RIDEAU)\.?$|^FIN$/.test(unit)) {
      left.ends.push(unit);
      state = "setting";
      speech = null;
      continue;
    }
    const isSpoken = listed(unit, spoken);
    const isDirected = listed(unit, directed);
    for (const k of [...isSpoken, ...isDirected]) used.set(k, used.get(k) + 1);
    if (isSpoken.length && isDirected.length) throw new Error(`${id}: "${unit.slice(0, 40)}" is listed both ways`);
    // A direction listed as one, also where the rule would take it for the speech its name opens.
    if (isDirected.length) {
      left.directions.push(unit);
      continue;
    }
    const bare = unit.replace(/\([^()]*\)/g, "").replace(/«[^«»]*»/g, "");
    const speaks = state === "first" || (state === "speech" && (isSpoken.length || units.verse?.has(u) || SPOKEN.test(bare)));
    if (isSpoken.length && state !== "speech") throw new Error(`${id}: "${unit.slice(0, 40)}" is listed as spoken outside a speech`);
    if (!speaks) {
      left.directions.push(unit);
      continue;
    }
    speech.lines.push(unit);
    state = "speech";
  }
  for (const [k, times] of used) if (times !== 1) throw new Error(`${id}: the unit "${k}" is met ${times} times, not once`);
  // The directions in parentheses inside the speeches, and the speeches left with nothing but a direction.
  for (const sc of scenes) {
    for (const sp of sc.speeches) {
      // Innermost first: a direction may hold the numbers of the places on the stage, "(se rapprochant (2) de Lucienne (1).)".
      // One at a time, from the left, so that each sees the text the ones before it left. The stop the print sets after
      // a direction ("ça! (Même jeu pour la baronne). Tenez", "Oui? (Chantant avec transport).") goes with it where the
      // speech before it has ended its sentence (a stop, a !, a ?, points), and stays where the speech has not.
      const unparenthesized = (line) => {
        let out = line;
        for (let changed = true; changed;) {
          changed = false;
          const direction = / ?\(([^()]*)\)(\.(?!\.))?/g;
          for (let m; (m = direction.exec(out));) {
            if (glosses.includes(m[1])) continue;
            parenthesized++;
            left.directions.push(m[1]);
            const head = out.slice(0, m.index);
            const stop = m[2] && !/[.!?…][\s\u00A0\u202F]*$/u.test(head) ? m[2] : "";
            out = head + stop + out.slice(m.index + m[0].length);
            changed = true;
            break;
          }
        }
        return tidy(out);
      };
      sp.lines = sp.lines.map(unparenthesized).filter(Boolean);
      for (const line of sp.lines)
        if (/[()]/.test(line.replace(/\(([^()]*)\)/g, (all, inner) => (glosses.includes(inner) ? "" : all))))
          throw new Error(`${id}: a parenthesis left in "${line.slice(0, 60)}"`);
    }
    sc.speeches = sc.speeches.filter((sp) => sp.lines.length);
    if (!sc.speeches.length) throw new Error(`${id}: ${sc.label} has no speech`);
    // A speech whose guillemets do not pair (a letter dictated over several speeches, which the print opens in one and
    // closes in another) is closed at its end or opened at its start, so that grouping does not carry the quotation
    // on into the speeches after it (`quotes` of them).
    for (const sp of sc.speeches) {
      const all = sp.lines.join("\n");
      const open = (all.match(/«/g) ?? []).length - (all.match(/»/g) ?? []).length;
      if (open > 0) sp.lines[sp.lines.length - 1] += " »".repeat(open);
      if (open < 0) sp.lines[0] = "« ".repeat(-open) + sp.lines[0];
      if (open) balanced++;
    }
    // A closing guillemet after a comma, semicolon or colon is set against it while the speeches are grouped, so that
    // grouping, which cuts a long line after such a mark, does not leave it opening a line, where it would read as a
    // guillemet de suite and carry the quotation on ("dans la prairie; » les « Te souviens-tu? »"); feydeauUnits sets
    // its space again.
    for (const sp of sc.speeches) sp.lines = sp.lines.map((line) => spaced(line).replace(/([,;:])\s+»/gu, "$1»"));
  }
  for (const gloss of glosses) {
    const times = scenes
      .flatMap((sc) => sc.speeches.flatMap((sp) => sp.lines))
      .filter((line) => line.replace(/[\u00A0\u202F]/g, " ").includes(`(${gloss})`)).length;
    if (times !== 1) throw new Error(`${id}: the gloss "${gloss}" is kept ${times} times, not once`);
  }
  if (balanced !== quotes) throw new Error(`${id}: ${balanced} speeches with their guillemets balanced, not ${quotes}`);
  if (parenthesized !== directions) throw new Error(`${id}: ${parenthesized} directions in parentheses, not ${directions}`);
  const perAct = acts.map((_, i) => scenes.filter((sc) => sc.label.startsWith(`${acts[i][1]},`)).length);
  if (JSON.stringify(perAct) !== JSON.stringify(counts)) throw new Error(`${id}: ${perAct.join(", ")} scenes, not ${counts.join(", ")}`);
  return { scenes, left };
}

/**
 * A play's units (ocrPlayUnits), each passage's lines given French spacing again where grouping parted a line at a
 * clause and joined its pieces with a plain space ("prairie ;" / "» les": the narrow space before a closing guillemet
 * that follows a mark); the marks grouping added (`opens`, `closes`) stay where they are.
 */
export function feydeauUnits(scenes, helpers, id) {
  return ocrPlayUnits(scenes, helpers, id).map((unit) => {
    const text = unit.text.split("\n").map(spaced).join("\n");
    if (text === unit.text) return unit;
    if ((unit.opens && !text.startsWith(unit.opens)) || (unit.closes && !text.endsWith(unit.closes)))
      throw new Error(`${id}: respacing moved a mark grouping added`);
    return { ...unit, text };
  });
}

// ── La Puce à l'oreille ──────────────────────────────────────────────────────────────────────────────────────────

const ID = "la-puce-a-l-oreille";
const SOURCE = fileURLToPath(new URL(`../../sources/${ID}/theatrale-1910-ocr.zip`, import.meta.url));
export const SHA256 = "daa7583c893e2fb82f759bfd2ba8ba61796e57f3a42b8f729a0b0d99bb277516";

/** The speakers, as the print names them. */
export const SPEAKERS = [
  "VOIX DE CHANDEBISE",
  "VOIX D’HOMÉNIDÈS",
  "VOIX D’HISTANGUA",
  "VOIX DE HISTANGUA",
  "VOIX DE FERRAILLON",
  "VOIX DE RAYMONDE",
  "VOIX DE LUCIENNE",
  "VOIX DE CAMILLE",
  "VOIX D’ÉTIENNE",
  "VOIX DE RUGBY",
  "TOUS LES DEUX",
  "LES DEUX FEMMES",
  "TOUS DEUX",
  "TOUS TROIS",
  "TOUS",
  "RAYMONDE",
  "CHANDEBISE",
  "FINACHE",
  "TOURNEL",
  "LUCIENNE",
  "FERRAILLON",
  "ÉTIENNE",
  "POCHE",
  "CAMILLE",
  "HOMÉNIDÈS",
  "HISTANGUA",
  "OLYMPE",
  "EUGÉNIE",
  "ANTOINETTE",
  "RUGBY",
  "BAPTISTIN",
];

export const SPEC = {
  id: ID,
  acts: [
    ["ACTE PREMIER", "Acte premier"],
    ["ACTE DEUXIÈME", "Acte deuxième"],
    ["ACTE TROISIÈME", "Acte troisième"],
  ],
  sceneLabel: (act, n) => `${act}, scène ${n === 1 ? "première" : ROMAN[n - 1]}`,
  scenes: [13, 16, 16],
  // The print numbers the scenes of the third act I to IX, then XI to XVII.
  skipped: { 2: ["X"] },
  names: SPEAKERS,
  spoken: [],
  directed: ["On entend à peu près", "A chaque coup de pied", "Tout ce dialogue", "Se sentant acculée"],
  directions: 348,
  quotes: 6,
  // Rugby's song.
  verse: ["Tourning round the town,"],
  // What the print sets in parentheses in the type of the speech, a gloss rather than a direction.
  glosses: ["Qui ça ?"],
};

/** [page, as the vendored text has it, as the page prints it]: see the header. */
export const ERRATA = [
  [15, "sur place. ÉTIENNE (2)", "sur place.\n\nÉTIENNE (2)"],
  [16, "souiner", "fouiner"],
  [18, "Histangua ! | Oui", "Histangua ! Oui"],
  [21, "FINACHE'(3", "FINACHE (3"],
  [23, "rêve [madame", "rêve madame"],
  [25, "French ! Franzo-sisch.\n\nElle", "French ! Franzosisch.\n\nElle"],
  [27, "consonnes.\n\n[...]\n\nLUCIENNE", "consonnes.\n\nLUCIENNE"],
  [27, "LUCIENNE, 's'asseyant", "LUCIENNE, s'asseyant"],
  [28, "ouït... C", "oui!... C"],
  [28, "allez! l'n garçon", "allez! Un garçon"],
  [28, "Ah! ouï", "Ah! oui"],
  [29, "de Lucienne (1). Lucienne, si", "de Lucienne (1).) Lucienne, si"],
  [30, "la trouve-ras.\n\nElle", "la trouveras.\n\nElle"],
  [32, "dirais ouft... Ça", "dirais ouf!... Ça"],
  [36, "enfin... dame t par", "enfin... dame ! par"],
  [41, "ma meil-leure, amie", "ma meilleure, amie"],
  [43, "n'ya que", "n'y a que"],
  [48, "moue.\n\nOuit", "moue.\n\nOui"],
  [49, "ne rève", "ne rêve"],
  [50, "Vous demandez la", "Vous demanderez la"],
  [52, "LUCIENNE.\n\nÁh", "LUCIENNE.\n\nAh"],
  [54, "RAYMONDE,\n\nElles", "RAYMONDE.\n\nElles"],
  [56, "Quoi|?\n\nCAMILLE", "Quoi?\n\nCAMILLE"],
  [56, "sans y parvenir. Mon cousin", "sans y parvenir.\n\nMon cousin"],
  [58, "prie.:.\n\nFINACHE", "prie...\n\nFINACHE"],
  [60, "vous permet-tra de", "vous permettra de"],
  [60, "aporte", "apporte"],
  [73, "Moi-rous", "Moi-vous"],
  [75, "prète", "prête"],
  [75, "cînq", "cinq"],
  [76, "Un rève", "Un rêve"],
  [78, "a 'pris", "a pris"],
  [79, "des fem-\nmes qui", "des femmes qui"],
  [79, "D: plus", "De plus"],
  [79, "est em-\npoisonnée en", "est empoisonnée en"],
  [82, "RAYMONDÈ", "RAYMONDE"],
  [83, "diner", "dîner"],
  [84, "flûtet Oh", "flûte ! Oh"],
  [85, "scène,\nYo", "scène.\n\nYo"],
  [86, "chert", "cher"],
  [87, "Oht l'idiot", "Oh ! l'idiot"],
  [88, "Chandébissse, ch", "Chandébissse, eh"],
  [89, "assurancee", "assurance"],
  [90, "Hlistangua", "Histangua"],
  [91, "elle !\n\n[CHANDEBISE", "elle !\n\nCHANDEBISE"],
  [94, "CHÂNDEBISE", "CHANDEBISE"],
  [95, "pas su-rement votre", "pas sûrement votre"],
  [95, "arrangeé", "arrangé"],
  [99, "Comment.\n\n! HOMÉNIDÈS", "Comment.\n\nHOMÉNIDÈS"],
  [99, "individut", "individu"],
  [100, "vouss au-\ntorisse : ouvrez", "vouss autorisse : ouvrez"],
  [104, "tombe\nTournel", "tombe.\n\nTournel"],
  [113, "OLYMPE,* qui a paru", "OLYMPE, qui a paru"],
  [114, "timide.\n\nOni", "timide.\n\nOui"],
  [114, "mistousse", "mistoufle"],
  [118, "par l'éscalier du", "par l'escalier du"],
  [119, "ce bout on pour", "ce bouton pour"],
  [121, "honnète", "honnête"],
  [123, "FERRAILLON.1\n\nEt", "FERRAILLON.\n\nEt"],
  [124, "Nobodét Zut", "Nobodé ! Zut"],
  [126, "maitresse", "maîtresse"],
  [127, "anoien", "ancien"],
  [127, "major au 29° de ligne", "major au 29e de ligne"],
  [127, 'civil.\n\n"FERRAILLON', "civil.\n\nFERRAILLON"],
  [127, "Veuxtu voir", "Veux-tu voir"],
  [127, "le 3, là", "le 5, là"],
  [127, "Hélast", "Hélas"],
  [127, "Bah!, Va", "Bah! Va"],
  [129, "sergent au 29° de ligne", "sergent au 29e de ligne"],
  [136, "assurerai moimême... Veuillez", "assurerai moi-même... Veuillez"],
  [137, "laisser trainer", "laisser traîner"],
  [137, "l'an-glais, va", "l'anglais, va"],
  [138, "ne metrompe, vous", "ne me trompe, vous"],
  [138, "FERRAILON", "FERRAILLON"],
  [144, "pardont... Soyez", "pardon!... Soyez"],
  [144, "TOURNEL,\n\nCoucou", "TOURNEL.\n\nCoucou"],
  [146, "envoyé.\n\n.RAYMONDE", "envoyé.\n\nRAYMONDE"],
  [150, "Et Raymondde ?... Raymondde", "Et Raymonde ?... Raymonde"],
  [150, "Raymonde... Raymondde", "Raymonde... Raymonde"],
  [153, "gène", "gêne"],
  [153, "presez", "pressez"],
  [153, "j'suis", "j' suis"],
  [153, "pas trainer", "pas traîner"],
  [154, "TOURNEL, * allant vivement", "TOURNEL, allant vivement"],
  [156, "j'aiille porter", "j'aille porter"],
  [156, "aux pieds de Poche. Ah! tiens", "aux pieds de Poche.\n\nAh! tiens"],
  [160, "BAPTISTIN. *\n\nOh", "BAPTISTIN.\n\nOh"],
  [161, "il se-rait vrai", "il serait vrai"],
  [161, "pareille... Allons", "pareille!... Allons"],
  [161, "appelant.\n\n■ Poche", "appelant.\n\nPoche"],
  [161, "savoir!...\n\n■\n\nElle", "savoir!...\n\nElle"],
  [164, "Où cà", "Où ça"],
  [169, "que çi", "que ça"],
  [172, "droit.. I\n\nÉTIENNE.\n\nAllez", "droit.. !\n\nÉTIENNE.\n\nAllez"],
  [172, "tuerait '...\n\nEUGÉNIE", "tuerait!...\n\nEUGÉNIE"],
  [175, "dans ! l", "dans l"],
  [175, "air aujour-d'hui", "air aujourd'hui"],
  [176, "mademoisellet", "mademoiselle"],
  [176, "v'lant", "v'lan"],
  [178, "CHANDEBISE ', venant", "CHANDEBISE, venant"],
  [182, "étriangle", "étrangle"],
  [188, "CHANDEBISE ', montant sans", "CHANDEBISE, montant sans"],
  [189, "moutez", "montez"],
  [189, "Ah! là! là! pas", "Ah! là là! pas"],
  [190, "j'aiille jusqu", "j'aille jusqu"],
  [191, "pour çà", "pour ça"],
  [192, "foist", "fois"],
  [194, "àvez", "avez"],
  [194, "air\n\nEh", "air.\n\nEh"],
  [195, "CHANDEBISE *, détalant", "CHANDEBISE, détalant"],
  [195, "ivrôgne", "ivrogne"],
  [200, "l'occisse! CAMILLE, à", "l'occisse!\n\nCAMILLE, à"],
  [200, "son pantalon.\n\nHISTANGUA", "son pantalon.)\n\nHISTANGUA"],
  [207, "Oui, toil oui, toil", "Oui, toi ! oui, toi"],
  [208, "Aha ! C'a te la", "Aha ! Ça te la"],
  [212, "Ah ! Ouit... ouit je", "Ah ! Oui!... oui ! je"],
  [217, "fait : « Pochet Pochet » .\n\nRAYMONDE", "fait : « Poche ! Poche ! » .\n\nRAYMONDE"],
  [217, "ça : « Pochet Pochet »\n\nTOURNEL. s'asseyant", "ça : « Poche ! Poche ! »\n\nTOURNEL, s'asseyant"],
  [218, "RAYMONDE\n\nAh", "RAYMONDE.\n\nAh"],
  [219, "pas!.. Pourtant", "pas!.,. Pourtant"],
  [221, "madamet", "madame"],
  [221, "non ! C'a ne", "non ! Ça ne"],
  [225, "Chandelbise", "Chandebise"],
  [228, "Oh!\n\n. TOUS", "Oh!\n\nTOUS"],
  [228, "Fffuet... Un", "Fffue!... Un"],
  [229, "monsièur", "monsieur"],
  [229, "visage de Tournel.\n\nTOURNEL, incommodé", "visage de Tournel.)\n\nTOURNEL, incommodé"],
  [230, "FINACHE ', accourant", "FINACHE, accourant"],
  [231, "le. plutôt", "le, plutôt"],
  [232, "fait aval-r, pour", "fait avaler, pour"],
  [232, "Finache.) Ali", "Finache.) Ah"],
  [232, "à quise paiera", "à qui se paiera"],
  [234, "personnelité", "personnalité"],
  [236, "croyais!...\n\n? Il", "croyais!...\n\nIl"],
  [236, "individue", "individu"],
  [237, 'POCHE ".\n\nOui', "POCHE.\n\nOui"],
  [237, "Rien, mo'i ami", "Rien, mon ami"],
  [240, "eu fun", "eu un"],
  [240, "ces genslà?... Ils", "ces gens-là?... Ils"],
  [240, "favez", "avez"],
  [241, "POCHE\n\nQuoi", "POCHE.\n\nQuoi"],
  [245, "boire... Ca", "boire... Ça"],
  [246, "A merveille l... (Bas à", "A merveille !... (Bas à"],
  [247, "cocul ...\n\nÉTIENNE", "cocu!...\n\nÉTIENNE"],
  [247, "POCHE ', au", "POCHE, au"],
  [248, "ça' (En", "ça! (En"],
  [248, "des cho. es ! Ah", "des choses ! Ah"],
  [249, "cauchemar aujour-d'hui", "cauchemar aujourd'hui"],
  [249, "et Chandebise ... avec", "et Chandebise... avec"],
  [250, "l'ammonia-\nque pendant", "l'ammoniaque pendant"],
  [253, "mercit j", "merci ! j"],
  [253, "être sa-boulé!... mais ila pris", "être saboulé!... mais il a pris"],
  [257, ".\n\nl'tienne, lui", ".\n\nÉtienne, lui"],
  [258, "commencez à reconnaitre les", "commencez à reconnaître les"],
  [258, "êtes ?\n\nCHANDEBISE", "êtes!\n\nCHANDEBISE"],
  [258, "Comment, à reconnaitre les", "Comment, à reconnaître les"],
  [258, "pas reconnaitre", "pas reconnaître"],
  [260, "patron fout", "patron fou"],
  [260, "le cout", "le cou"],
  [261, "ÉTIENNE. M", "ÉTIENNE, id"],
  [263, "Chandebiset...\n\nCHANDEBISE", "Chandebise!...\n\nCHANDEBISE"],
  [264, "vous plait?\n\nVOIX", "vous plaît?\n\nVOIX"],
  [266, "la 'foliet", "la folie"],
  [266, "bruins", "bains"],
  [267, "m'crompe pour, c'est la luyee de roune.... et sa casquette! - Les", "m' trompe pas! c'est la livrée de Poche!... et sa casquette! (Les"],
  [267, "là!...!\n\nSCÈNE", "là...!\n\nSCÈNE"],
  [267, "Le fout! Le", "Le fou! Le"],
  [267, "CHANDEBISE.\n\n- Ah", "CHANDEBISE.\n\nAh"],
  [269, "vous dist", "vous dis"],
  [270, "aporté", "apporté"],
  [273, 'CHANDEBISE ", reconnaissant', "CHANDEBISE, reconnaissant"],
  [275, "HOMÈNIDÈS, arrivé", "HOMÉNIDÈS, arrivé"],
  [275, "le parfoume démafemme!... (Prenant", "le parfoume dé ma femme!... (Prenant"],
  [277, "lettre!...\n\nLUCIENNE", "lettre...!\n\nLUCIENNE"],
  [280, "LUGIENNE", "LUCIENNE"],
  [283, "Le fout!\n\nAffolé", "Le fou!\n\nAffolé"],
  [286, "vin.\n\nGAMILLE", "vin.\n\nCAMILLE"],
  [287, "Mais pare", "Mais parce"],
  [287, "Nout... pour", "Non!... pour"],
  [288, "puce, val", "puce, va"],
  [288, "Rideau.\n\nGAMILLE", "Rideau.\n\nCAMILLE"],
  [288, "bien moï", "bien moi"],
];

/** The scenes of the play from the vendored source. */
export function sceneList(source) {
  const units = feydeauLines(pageErrata(source, ERRATA, ID), { id: ID, runIn: 0, verse: SPEC.verse });
  return feydeauScenes(units, SPEC).scenes;
}

export default {
  id: ID,
  title: "La Puce à l'oreille",
  englishTitle: "A Flea in Her Ear",
  language: "fr",
  author: "Georges Feydeau",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1909",
  description:
    "Pour éprouver la fidélité de son mari Victor-Emmanuel Chandebise, Raymonde lui fait écrire par son amie Lucienne la lettre d'une inconnue qui lui donne rendez-vous à l'hôtel du Minet-Galant, où le valet Poche, son sosie, sème la confusion, la comédie en trois actes de Feydeau.",
  caution: "ocr",
  // The lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: "La Puce à l'oreille",
      load: () => ocrSources(SOURCE, SHA256)[0],
      units: (source, helpers) => feydeauUnits(sceneList(source), helpers, ID),
    },
  ],
};
