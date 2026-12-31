// Le Bourgeois gentilhomme, Molière (1622–1673): the comédie-ballet in five acts and in prose, played for the king at
// Chambord on 14 October 1670, then at the Palais-Royal, and printed in 1671, with its songs, the Turkish ceremony and
// the Ballet des Nations that closes it.
//
// Printing: Œuvres complètes de Molière, edited by Charles Louandre (1812–1882), Paris, Charpentier, [1910], tome III,
// pp. 237–337 of the scan (printed pp. 227–327). Louandre follows the original editions and keeps the spelling of the
// seventeenth century as he prints it ("étoit", "connoître", "ame", "grace", "parceque"), with the accents of his type,
// which often leaves out a circumflex ("plait", "maitre", "déja", "Ote") and sets none on a capital A ("LE MAÎTRE A
// DANSER").
//
// Scan and pins: the University of Toronto's copy, scanned by archive.org (uvrescompltesd03moliuoft, the item's PDF,
// SHA-256 8d524e25…), read with Surya OCR by scripts/ocr/ocr.py (job "le-bourgeois-gentilhomme" of
// scripts/ocr/queue.json) and corrected by scripts/ocr/correct.mjs against the witnesses of the same printing (see
// "French" in scripts/ocr/README.md). The corrected text and its page index are vendored as
// scripts/sources/le-bourgeois-gentilhomme/louandre-1910-ocr.zip, read with ocrSources and pinned by its SHA-256
// (SHA256 below). This module also holds the reader of the plays of this tome (applyErrata, printedLine, verseLines,
// louandreScenes, louandreUnits), which Les Fourberies de Scapin and Les Femmes savantes import.
//
// Witnesses: archive.org's own OCR of the same scan (uvrescompltesd03moliuoft_djvu.txt, SHA-256 90538cd2…), and the
// fr.wikisource transcription of this printing ("Le Bourgeois gentilhomme/Édition Louandre, 1910", its five acts at
// revisions 12341744–12341753, read together under SHA-256 5ce22a5a…), which was not used as the text: it modernises
// the print's spelling and accents ("était", "âme", "À") and its punctuation. correct.mjs cut Louandre's notes Surya
// ran into the text (at the foot of 17 pages), took what the witnesses settle (441 places: letters OCR confuses, a stop
// read for a comma where both witnesses read the comma) and listed the rest, 2,172 places, with 18 note calls.
//
// What was settled: the 926 listed places inside the speeches (the others fall in the directions, the headings and the
// cast lines, which are left out) were each read on the page images, and what the print has there is put in by ERRATA
// (each found exactly once, or the build throws), generated in the text's order from those readings: 811 of them differ
// from Surya's reading. Most are Surya's misreadings, Louandre's note calls it read as figures or marks, and commas and
// stops it lost or doubled. The print's own forms stay where the witnesses read otherwise: its spelling and accents
// ("plait", "connoitre", "parceque", "desirs", "graces"), "en en haut", "Ah! ah!". Where the page image cannot tell a
// circumflex from a grave accent (the scan shows "bêtes" and "être" with what looks like a grave), the word keeps its
// circumflex ("intérêt", "honnête", "mêler", as archive.org's OCR of the full scan reads them). Read beyond the listed
// places, and put right at the end of ERRATA (116, each read on the page): the dancing master's "La, la, la" of the
// menuet (p. 248) and Monsieur Jourdain's "R, R, RA" (p. 259), which ocr.py took for repeated lines and dropped; a line
// of Monsieur Jourdain's Surya read as nothing (p. 241, "Tenez ma robe.") and a note it ran into a speech (p. 239); the
// faded lines of pp. 259, 264–265, 271, 274, 284–285 and 297, read on the scan (the garçon tailleur's speeches, "Hé
// bien! ne m'est-ce", "qu'il fallût faire ses preuves de noblesse"); a speaker Surya misnamed in the lovers' quarrel of
// the third act (p. 291); Louandre's note calls (19 more); the speakers' names run into their speech or misread
// ("MONSIEUR JOURDAIN . à", "AUTRU HOWETE BU BEG MIL."); the cast lines the print wraps onto a second line; the scene
// headings Surya misread ("SCÈNE H.", "ECÈNE", "SCÈNE XXL"); the parentheses of directions Surya read as other marks;
// paragraphs a page break or a line end split, joined again, and speeches Surya ran together, parted; two specks; and
// the stop the print drops at the end of a speech before a scene heading, put back as the transcription reads it ("la
// voilà.", "tout à l'heure.", "ma colère.", "Oui."), as two more inside speeches ("dire. J'ai", "gentilhomme. (");
// and, found by a later reading, the print's "collége" (twice on p. 270), which every reading gave as "collège", as
// this tome keeps "siége" and "piéges", and a circumflex Surya read as an acute ("mélez-vous", p. 326).
//
// Left out: the editor's apparatus (Louandre's Notice, his notes and their calls); the headings (their labels instead)
// and the lines that close an act ("FIN DU PREMIER ACTE."); as in the other plays of the catalog, the stage directions,
// those set apart in italics (the ballets' descriptions, `stages`), those in parentheses in a speech, and those after a
// speaker's name ("NICOLE, à part."); and the three scenes that are nothing but a ballet (`silent`: the cooks' at the
// end of the third act, the Turks' entry and their dance in the fourth). The scenes and the entries of the Ballet des
// Nations are the sections ("Acte premier, scène I", "Première entrée"); a monologue the print heads with no name takes
// the one its cast line gives (`sole`), and the Sixième entrée, the description that closes the ballet and the two
// lines all the stage sings, is a passage with no speaker, as the words before the Prologue of Le Malade imaginaire
// are. Spoken parentheses stay (`asides`). The songs and the ceremony keep the print's lines.
//
// Caution: the words are the OCR's as corrected and settled on the scans, but the text has not been proofread against
// the scan as a whole, so a few may still be wrong, which the reader is told (`caution: "ocr"`). Measured on the page
// images, word by word, on passages of the built book drawn at random and located through the page index: twenty
// passages (757 words) kept no fault, every word, accent and mark as the print has it (where the scan wears a stop or a
// letter away, the print's reading was taken as the transcription supplies it); four more runs (about 590 words) kept
// the two "collège" of p. 270, put right since: 2 in about 1,350 words, about 1.5 in 1,000.

import { fileURLToPath } from "node:url";
import { PLAY_DEFAULTS } from "../../lib/chunker.mjs";
import { endsComplete } from "../../lib/corpus-rules.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { scaled } from "../../lib/languages.mjs";
import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { ocrSources } from "../../lib/sources/ocr.mjs";
import { ROMAN } from "./le-malade-imaginaire.mjs";

const ID = "le-bourgeois-gentilhomme";
const TITLE = "Le Bourgeois gentilhomme";
const SOURCE = fileURLToPath(new URL("../../sources/le-bourgeois-gentilhomme/louandre-1910-ocr.zip", import.meta.url));
export const SHA256 = "9c817658e96934b1c7be58ba0c174b5d93242aa955a7cb7a8d7f9be97faa9bda";

// ── Louandre's Molière read from the scans of tome III ──────────────────────────────────────────────────────────

/** Each [as read, as printed] of `errata` put right in turn, each found exactly once in the text as it then stands. */
export function applyErrata(text, errata, what) {
  let out = text;
  for (const [from, to] of errata) {
    const found = out.split(from).length - 1;
    if (found !== 1) throw new Error(`${what}: erratum ${JSON.stringify(from)} found ${found} times`);
    out = out.replace(from, () => to);
  }
  return out;
}

/** A speech's line as the corpus sets it: no space before a stop or a comma, "…" for three stops or more, ’ for ', French spacing. */
export function printedLine(line) {
  return frenchSpacing(
    line
      .replace(/\s+/g, " ")
      .replace(/ (?=[.,])/g, "")
      .replace(/\.{3,}/g, "…")
      .replace(/'/g, "’")
      .trim(),
  );
}

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** U+E056 (private use): a space inside a line of verse, kept while a line is parted (verseLines). */
const KEPT = "\uE056";

/**
 * A line of a play in verse as the print's lines: Surya runs the lines of a block together, and every line of the
 * verse opens with a capital, so the line is parted before each word that opens with one, but where `verse.runOn`
 * (the words before and after, each [phrase, times]) names a capital inside a line: a name ("mon Dieu", "pour
 * Clitandre") or a sentence the line goes on with ("tout. Je"). A line that opens with a guillemet is a letter read out
 * in prose, and is not parted.
 */
export function verseLines(line, verse, meet = () => {}) {
  if (line.startsWith("«")) return [line];
  let kept = line;
  for (const entry of verse.runOn) {
    const [phrase] = entry;
    const cut = [...phrase.matchAll(/ (?=\p{Lu})/gu)].at(-1)?.index ?? -1;
    if (cut < 0) throw new Error(`a run-on phrase with no capital after a space: "${phrase}"`);
    // The phrase as whole words, wherever the line has it.
    kept = kept.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escape(phrase)}(?![\\p{L}\\p{N}])`, "gu"), () => {
      meet(entry);
      return `${phrase.slice(0, cut)}${KEPT}${phrase.slice(cut + 1)}`;
    });
  }
  return kept.split(/ (?=\p{Lu})/u).map((part) => part.replaceAll(KEPT, " "));
}

/**
 * The scenes of a play of Louandre's tome III from the corrected text (errata applied): [{ label, speeches: [{
 * speaker, lines }] }], or [{ label, verse }] for lines no one speaks, and what was left out (`left`).
 *
 * The text is read in blocks (between blank lines) and lines, as Surya set them and the errata mended them:
 * - a block that opens with a part's heading (`parts`: { heading, label, scenes }, in order; a part with no scene
 *   headings is one section) opens the part; one that opens with "SCÈNE" and a Roman number opens the part's next
 *   scene, its cast list (the rest of the block) left out, and the number must be the scene's own;
 * - a line of `headings` (the print's other headings: "DIALOGUE EN MUSIQUE.") that opens a block is left out, and so
 *   is a direction set apart, which the print sets in italics: a block that opens with one of `stages` (its first
 *   words as read) or is all between parentheses, up to the first speaker's name in it; each of `headings` and
 *   `stages` as many times as it says;
 * - a line that is a speaker's name (`names`: each form Surya read it in, its canonical form), alone or with a
 *   direction after a comma ("NICOLE, à part."), opens a speech, the direction left out;
 * - every other line is a line of the speech it follows: a paragraph of prose, which the errata leave on one line, or
 *   a line of verse. Words no one speaks in a section of `unspoken` are kept as lines of verse with no speaker, a
 *   scene whose first speech the print heads with no name takes the one `sole` gives it, and a scene of `silent`,
 *   which holds nothing but a direction (a ballet's entry), gives no section.
 * The directions the print sets between parentheses in a speech go, wherever its lines break, but the words between
 * parentheses that are spoken (`asides`, by their first words, each as many times as it says). In a play in verse
 * (`verse`), each line is parted into the print's lines (verseLines).
 */
export function louandreScenes(text, spec) {
  const { id, parts, names, headings = [], stages = [], asides = [], unspoken = [], silent = [], sole = {}, front = 0, verse = null } = spec;
  const met = new Map();
  const meet = (entry) => met.set(entry, (met.get(entry) ?? 0) + 1);
  const left = { front: [], headings: [], stages: [], names: [] };
  const forms = Object.keys(names).sort((a, b) => b.length - a.length);
  const nameLine = new RegExp(`^(${forms.map(escape).join("|")})(?:[\\s.,:;-]*$|\\s*,\\s*(.+)$|\\s*\\.\\s*$)`, "u");
  const scenes = [];
  let part = null;
  let partIndex = -1;
  let scene = null;
  let speech = null;
  const open = (label) => {
    scenes.push((scene = unspoken.includes(label) ? { label, verse: [] } : { label, speeches: [], raw: [] }));
    speech = null;
  };
  const blocks = text.split(/\n{2,}/).map((b) => b.split("\n").map((l) => l.trim()).filter(Boolean)).filter((b) => b.length);
  blocks.forEach((lines, b) => {
    if (b < front) {
      left.front.push(lines.join("\n"));
      return;
    }
    const first = lines[0];
    const next = parts[partIndex + 1];
    if (next && first === next.heading) {
      if (lines.length > 1) throw new Error(`${id}: words after the heading "${first}"`);
      partIndex += 1;
      part = { ...next, seen: 0 };
      scene = null;
      speech = null;
      if (!part.scenes) open(part.label);
      return;
    }
    const scenic = /^SC[ÈÉE]NE ([IVXL]+)\b/.exec(first);
    if (scenic) {
      if (!part || !part.scenes) throw new Error(`${id}: a scene outside an act: "${first}"`);
      part.seen += 1;
      if (scenic[1] !== ROMAN[part.seen - 1] || part.seen > part.scenes) throw new Error(`${id}: ${part.label} heads its scene ${ROMAN[part.seen - 1]} "${first}"`);
      left.headings.push(lines.join(" "));
      open(`${part.label}, scène ${scenic[1]}`);
      return;
    }
    const heading = headings.find(([line]) => line === first);
    const stage = stages.find(([opening]) => lines.join(" ").startsWith(opening));
    let rest = lines;
    if (heading) {
      meet(heading);
      left.headings.push(first);
      rest = lines.slice(1);
    } else if (stage || /^\([^()]*\)$/.test(lines.join(" "))) {
      // A direction set apart runs to the block's end, or to the first speaker's name in it.
      if (stage) meet(stage);
      let end = lines.findIndex((line, k) => k > 0 && nameLine.test(line));
      if (end < 0) end = lines.length;
      left.stages.push(lines.slice(0, end).join(" "));
      rest = lines.slice(end);
    }
    if (!rest.length) return;
    if (!scene) throw new Error(`${id}: text before any scene: "${rest[0]}"`);
    for (const line of rest) {
      const named = nameLine.exec(line);
      if (named) {
        if (scene.verse) throw new Error(`${id}: ${scene.label} names a speaker: "${line}"`);
        left.names.push(named[1]);
        if (named[2]) left.stages.push(named[2]);
        scene.speeches.push((speech = { speaker: names[named[1]], raw: [] }));
        continue;
      }
      if (scene.verse) {
        scene.verse.push(line);
        continue;
      }
      if (!speech && sole[scene.label]) scene.speeches.push((speech = { speaker: sole[scene.label], raw: [] }));
      if (!speech) throw new Error(`${id}: ${scene.label} has words before any speaker: "${line}"`);
      speech.raw.push(line);
    }
  });
  if (partIndex !== parts.length - 1) throw new Error(`${id}: ${partIndex + 1} of ${parts.length} parts`);
  for (const s of scenes) {
    if (s.verse) {
      if (!s.verse.length) throw new Error(`${id}: ${s.label} is empty`);
      s.verse = s.verse.map(printedLine);
      continue;
    }
    for (const sp of s.speeches) {
      // The directions between parentheses, wherever the lines break, and nothing else in parentheses.
      const said = sp.raw.join("\n").replace(/\s*\(([^()]*)\)/g, (all, direction) => {
        const aside = asides.find(([opening]) => direction.startsWith(opening));
        if (aside) return meet(aside), all;
        left.stages.push(direction.replace(/\s+/g, " "));
        return all.startsWith("\n") ? "\n" : "";
      });
      if (/[[\]]/.test(said) || /[()]/.test(said.replace(/\(([^()]*)\)/g, ""))) throw new Error(`${id}: ${s.label}, ${sp.speaker}: a parenthesis left in "${said.slice(0, 80)}"`);
      sp.lines = said
        .split("\n")
        .flatMap((line) => (verse ? verseLines(line, verse, meet) : [line]))
        .map(printedLine)
        .filter(Boolean);
      delete sp.raw;
      if (!sp.lines.length) throw new Error(`${id}: ${s.label}, ${sp.speaker} says nothing`);
    }
    if (!s.speeches.length !== silent.includes(s.label)) throw new Error(`${id}: ${s.label} has ${s.speeches.length} speeches`);
    delete s.raw;
  }
  for (const list of [headings, stages, asides, verse?.runOn ?? []]) for (const entry of list) if ((met.get(entry) ?? 0) !== entry[1]) throw new Error(`${id}: "${entry[0]}" is met ${met.get(entry) ?? 0} times, not ${entry[1]}`);
  return { scenes: scenes.filter((s) => !silent.includes(s.label)), left };
}

/** The longest passage two passages joined at a speech the print leaves unfinished may make (louandreUnits). */
const JOINED_MAX = scaled(PLAY_DEFAULTS.sentenceMax, "fr");

/**
 * The play's units: each scene's speeches grouped as playUnits groups them (le-malade-imaginaire.mjs), with the seams
 * speechSeams records; lines no one speaks, one passage. Where a passage ends on a speech the print leaves
 * unfinished, a reading broken in on or a speaker cut short, and the next passage opens a speech, the two are one
 * passage while it is no longer than JOINED_MAX, so that few passages end inside a sentence.
 */
export function louandreUnits(scenes, helpers, { id }) {
  return scenes.flatMap((scene) => {
    if (scene.verse) return [{ section: scene.label, text: scene.verse.join("\n") }];
    const what = `${id}: ${scene.label}`;
    const cut = helpers.groupPlayLines(scene.speeches, { proseWidth: PLAY_LINE_MAX });
    const seams = speechSeams(cut, scene.speeches, { what });
    const passages = [];
    cut.forEach((text, i) => {
      const last = passages.at(-1);
      const unfinished = last !== undefined && !endsComplete(last.trim(), "fr") && !seams[i].speaker && !seams[i].opens && !seams[i - 1].closes;
      if (unfinished && last.length + 1 + text.length <= JOINED_MAX) passages[passages.length - 1] = `${last}\n${text}`;
      else passages.push(text);
    });
    const joined = speechSeams(passages, scene.speeches, { what });
    return passages.map((text, i) => ({ section: scene.label, text, ...joined[i] }));
  });
}

// ── Le Bourgeois gentilhomme ─────────────────────────────────────────────────────────────────────────────────────

/** The acts, as the print heads them, and the entries of the ballet the play ends with. */
const PARTS = [
  { heading: "ACTE PREMIER.", label: "Acte premier", scenes: 2 },
  { heading: "ACTE SECOND.", label: "Acte second", scenes: 9 },
  { heading: "ACTE TROISIÈME.", label: "Acte troisième", scenes: 21 },
  { heading: "ACTE QUATRIÈME.", label: "Acte quatrième", scenes: 13 },
  { heading: "ACTE CINQUIÈME.", label: "Acte cinquième", scenes: 7 },
  { heading: "PREMIÈRE ENTRÉE.", label: "Première entrée", scenes: 0 },
  { heading: "TROISIÈME ENTRÉE.", label: "Troisième entrée", scenes: 0 },
  { heading: "QUATRIÈME ENTRÉE.", label: "Quatrième entrée", scenes: 0 },
  { heading: "CINQUIÈME ENTRÉE.", label: "Cinquième entrée", scenes: 0 },
  { heading: "SIXIÈME ENTRÉE.", label: "Sixième entrée", scenes: 0 },
];

export const SPEC = {
  id: ID,
  parts: PARTS,
  // The print's other headings, and the lines that close the acts.
  headings: [
    ["DIALOGUE EN MUSIQUE.", 1],
    ["ENTRÉE DE BALLET.", 1],
    ["ENTREE DE BALLET.", 1],
    ["PREMIÈRE ENTRÉE DE BALLET.", 2],
    ["DEUXIÈME ENTRÉE DE BALLET.", 2],
    ["TROISIÈME ENTREE DE BALLET.", 1],
    ["QUATRIÈME ENTRÉE DE BALLET.", 1],
    ["CINQUIÈME ENTRÉE DE BALLET.", 1],
    ["CÉRÉMONIE TURQUE.", 1],
    ["DIALOGUE DES GENS", 1],
    ["QUI EN MUSIQUE DEMANDENT DES LIVRES.", 1],
    ["DEUXIÈME ENTREE.", 1],
    ["ITALIENS.", 1],
    ["FRANÇOIS.", 1],
    ["PREMIER MENNEY", 1],
    ["DEUXIÈME MENUET.", 1],
    ["FIN DU PREMIER ACTE.", 1],
    ["FIN DU TROISIÈME ACTE.", 1],
    ["FIN DU QUATRIÈME ACTE.", 1],
  ],
  stages: [
    ["L'ouverture se fait", 1],
    ["UNE MUSICIENNE ET", 1],
    ["Les gratres gargons", 1],
    ["Eux cuisiniers, qui", 1],
    ["LE MUPHII, DERVIS,", 1],
    ["Le completi revient", 1],
    ["Les deux autres", 1],
    ["Pendant cette seconde", 1],
    ["Les Turcs dansants mettent", 1],
    ["Jourdain au son", 1],
    ["Les Turcs dansants donnent en", 1],
    ["Les Turcs dansants donnent à", 1],
    ["Le muphti commence", 1],
    ["Un homme vient", 1],
    ["Les trois importuns", 1],
    ["UNE MUSICIENNE ITALIENNE", 1],
    ["Après les dialogues", 1],
    ["DEUX MUSICIENS POITEVINS", 1],
    ["Six autres François", 1],
    ["Six Turcs entrent", 1],
    ["Alors les Turcs", 1],
    ["L's quatre gargous", 1],
    ["Après l'air que", 1],
  ],
  unspoken: ["Sixième entrée"],
  // The scenes that are nothing but a ballet: the cooks' at the end of the third act, the Turks' entry and dance in the ceremony.
  silent: ["Acte troisième, scène XXI", "Acte quatrième, scène IX", "Acte quatrième, scène XII"],
  // The monologues, whose speeches the print heads with no name: the scene's cast line names the speaker.
  sole: {
    "Acte troisième, scène XV": "MONSIEUR JOURDAIN",
    "Acte quatrième, scène IV": "MONSIEUR JOURDAIN",
    "Acte quatrième, scène VII": "COVIELLE",
    // The first menuet, which the print sets under its heading with no name, after the two Poitevins' entry.
    "Cinquième entrée": "UN MUSICIEN POITEVIN",
    // The Italian woman's air, which the direction before it gives her.
    "Quatrième entrée": "UNE MUSICIENNE ITALIENNE",
  },
  get names() {
    return NAMES;
  },
};

/** Each speaker's name as the print sets it, and every form Surya read it in: { form: name }. */
const forms = (name, ...misread) => Object.fromEntries([name, ...misread].map((form) => [form, name]));
export const NAMES = {
  ...forms("AUTRE FEMME DU BEL AIR"),
  ...forms("AUTRE GASCON", "ACTRE GASCON"),
  ...forms("AUTRE MUSICIEN"),
  ...forms("CLÉONTE", "CI ÉONTIL", "CLEONTE", "CLUONTE", "CLÉONIE", "GLÉONTE"),
  ...forms("COVIELLE", "COLUMN", "CONTELLE", "COVERNAL", "COVIDELE", "COVIERED", "COVILLE", "COVILLLE"),
  ...forms("DEUX ESPAGNOLS", "DIUX ESPAGNOLS"),
  ...forms("DORANTE", "BORSNER", "DEBLINEE", "DOBANTE", "DOLATEL", "DOLLINEL", "MORANTE"),
  ...forms("DORIMÈNE", "DOBIMENE", "DOBINENE", "DOBINÈNE", "DOREMENE", "DORIMENE", "DORIMINE", "DORIMÉNE", "DORIMÊNE", "DORIVÊNE"),
  ...forms("ESPAGNOL"),
  ...forms("FEMME DU BEL AIR"),
  ...forms("GARÇON TAILLEUR"),
  ...forms("GASCON"),
  ...forms("HOMME DU BEL AIR"),
  ...forms("HOMMES ET FEMMES DU BEL AIR"),
  ...forms("L’ÉLÈVE", "L'ÉLÈVE"),
  ...forms("LA MUSICIENNE", "LA MUSICIENTEL"),
  ...forms("LAQUAIS"),
  ...forms("LE LAQUAIS"),
  ...forms("LE MAÎTRE A DANSER", "IT MAÎTRE A DANSER", "LC MAÎTRE A DANSER", "LE MAITRE A DANSER", "LE MAITTE A DANSER", "LE MATTRE A DANSER", "LE MAÎTEE A DANSER", "LE MAÎTRE À DANSER", "LE MUITRE A BANSER"),
  ...forms("LE MAÎTRE D’ARMES", "E. MAÎTRE D'ARMES", "LE MAITRE D'ARMES", "LE MAÎTRE D'ARMES", "LE MAÎTRE D'ARVES"),
  ...forms("LE MAÎTRE DE MUSIQUE", "III MAÎTRE DE MUSIQUE", "LE MAITRE DE MUSIQUE", "LE MATTRE DE MUSIQUE", "LE MAÎTRE DE MESIQUE", "LE MAÎTRE DE MUSICIE", "LU MAÎTRE DE MESIOUE", "UT MAIRIE DE MUSIQUE"),
  ...forms("LE MAÎTRE DE PHILOSOPHIE", "AT VAITER DE PHILOTOPPIA", "LE MAIGRE DE PHILOSOPHIE", "LE MAITEL DE PHILOSOPHIE", "LE MAITRE DE PHILOSOPHIE", "LE MARTRE DE PUILOSOPHIE", "LE MATTRE DE PHILOSOPHIE", "LE MAÎTLE DE PUBLOSOPHIE", "LE MAÎTRE BE PHILOSOPHIE", "LE MAÎTRE DE PHUOSOPHIE", "LE MAÎTRE DE PUILOSOPHIE"),
  ...forms("LE MAÎTRE TAILLEUR", "II WOULD THILEBY", "LE MAIT E PARLEUM", "LE MAITRE TAILLEUR", "LE MALERE EVELLER", "LE MAVURE TAILLEUR", "LE MAÎTRE TAILLEER", "LE MAÎTRE TAILLEUM", "LE MAÎTRE TAILLIUD", "LE MAÎTUE TAILLEUR"),
  ...forms("LE MUPHTI", "AE MUPHIL", "LE MEPHIL", "LE MUPHEL", "LE MUPHIL", "LE MUPHITI", "LE MUPRIE", "LE MUPRIL", "LE MURHITL"),
  ...forms("LE MUSICIEN ITALIEN", "LE MUSICHAN TRADERS"),
  ...forms("LE SUISSE"),
  ...forms("LES TURCS", "LES TERCS", "LES TURGS"),
  ...forms("LUCILE", "LICILE", "LUCIAF", "LUCILU", "LUCIUE", "LUCIUR", "LUGGET"),
  ...forms("MADAME JOURDAIN", "MADAME JOERDAIN", "MADAME JOINDAIN", "MADAME JOURDAIM", "MADAME JOURDALY", "MADAMI JOULDAIN", "MADAMI JOURDAIN", "MADAMII JOURDAIN", "MADANE JOURDAIN", "MADIME JOURDAIN", "MADINE JOULDAIN", "MADOUT JOURDAIN", "MICHAEL JOURDAIN", "MIDOME JOURDAIN", "Marri Jethren"),
  ...forms("MONSIEUR JOURDAIN", "MONJIEUR JUURDAIN", "MONLILLE JOURDAIN", "MONSHEER JOURDAIN", "MONSHELR JOURDAIN", "MONSHER JOURDAIN", "MONSHER TO HENDEN", "MONSHEUR JOURDAIN", "MONSHIEL FOURDAIN", "MONSHIEL JOURDAIN", "MONSHIR JOURDAIN", "MONSHUR JOERDAIN", "MONSHUR JOURDAIN", "MONSIDUR JOURDAIN", "MONSIEER JOURDAIN", "MONSIELE", "MONSIELR GURBAIN", "MONSIELR JOURDAIN", "MONSIER JOURDAIN", "MONSIEUR JOERDAIN", "MONSIEUR JOORDAIN", "MONSIEUR JOUDDAIN", "MONSIEUR JOUEDAIN", "MONSIEUR JOUGDAIN", "MONSIEUR JOURDALY", "MONSIEUR JOURDAYN", "MONSIEUR JOUUDAIN", "MONSIEUR ZOURDAIN", "MONSIFER JOURDAIN", "MONSIFUL OURDAIN", "MONSIL B JO SDAIN", "MONSILL B. JOERDAÍN", "MONSILLE JOSEPHAIN", "MONSILLE JOURDAIN", "MONSILLR JOURDAIN", "MONSILUE JUURDAIN", "MONSILUR JOURDAIN", "MONSINUR FURNDAIN", "MONSITUR JOURDAIN", "MONSIÈUR JOURDAIN", "MONSTELB JOURDAIN", "MONSTELR JOURDAIN", "MONSTER JOUEDAN", "MONSTER JOURDAIN", "MONSTEUR JOURDAIN", "MONSTLUR JOURDAIN", "MOSSOWE JOURDAIN", "MOTSHIER JOURDAIN", "Marsole Jarobas", "Monsier Joinbur", "NSIEUR JOURDAIN"),
  ...forms("MUSICIEN", "MISSISSA"),
  ...forms("MUSICIENNE", "MUSICIESTIE"),
  ...forms("NICOLE", "MACOLE", "MICOLD", "NECCLE", "NECOLE", "NICOLD"),
  ...forms("PREMIER ET SECOND MUSICIEN ENSEMBLE", "PRIMIER ET SECOND MUSICIEN ENSEMBLE"),
  ...forms("PREMIER LAQUAIS"),
  ...forms("PREMIER MUSICIEN"),
  ...forms("SECOND ET TROISIÈME MUSICIEN ENSEMBLE"),
  ...forms("SECOND LAQUAIS"),
  ...forms("SECOND MUSICIEN", "SECOND MUSICIES"),
  ...forms("TOUS", "TOHS"),
  ...forms("TOUS DEUX", "TOUS DEUM", "TOUS DEUN"),
  ...forms("TOUS DEUX ENSEMBLE"),
  ...forms("TOUS TROIS ENSEMBLE"),
  ...forms("TROIS ESPAGNOLS"),
  ...forms("TROIS MUSICIENS ESPAGNOLS", "TROIS MUSICIENS ESPAGNOES"),
  ...forms("UN AUTRE HOMME DU BEL AIR"),
  ...forms("UN ESPAGNOL", "UN ESPACEOU"),
  ...forms("VIEILLE BOURGEOISE BABILLARDE", "VIETLE BOURGEOISE BABILLANDS"),
  ...forms("VIEUX BOURGEOIS BABILLARD"),
};

/** [as read, as printed], put right in turn (applyErrata). */
export const ERRATA = [
  ["éveillé\n\n", "éveillé.\n\n"],
  ["ressemiliar", "ressemblât"],
  ["connúi", "connût"],
  ["stuprie", "stupide"],
  ["approbatlous", "approbations"],
  ["réguler", "régaler"],
  ["qu'an", "qu'on"],
  ["fait, d", "fait, c"],
  ["à men", "à mon"],
  [".\n\nFen ", ".\n\nJ'en "],
  ["y i rien", "y a rien"],
  ["logardes", "louanges"],
  ["fouer", "louer"],
  ["boargeois", "bourgeois"],
  ["Viscoz", "voyez"],
  ["trop sar", "trop sur"],
  ["intérèt", "intérêt"],
  ["qu'un honnéte homme", "qu'un honnête homme"],
  [" MESIO, E.\n\n", " MUSIQUE.\n\n"],
  [" I len ", " bien "],
  ["l argent", "l'argent"],
  ["il cut", "il eût"],
  ["bon gout", "bon goût"],
  ["cas, al", "cas, il"],
  ["monde: « t", "monde ; et"],
  ["mires", "autres"],
  ["louerent", "loueront"],
  ["prologue su", "prologue ou"],
  [" JO RDAIN.\n\n", " JOURDAIN.\n\n"],
  ["vous at", "vous ai"],
  [" atten lie; ", " attendre ; "],
  [" faihabiller ", " fais habiller "],
  ["iamais", "jamais"],
  [" M SIQUE.\n", " MUSIQUE.\n"],
  ["nour", "pour"],
  ["vous paie tous", "vous prie tous"],
  ["pieds usqu", "pieds jusqu"],
  ["sela", "cela"],
  ["galant\n", "galant.\n"],
  ["L'antre", "L'autre"],
  ["temps,\n\n", "temps.\n\n"],
  ["sais\n\n", "sais.\n\n"],
  [" mouten de lans.\n\n", " mouton dedans.\n\n"],
  ["DANSER.\nDa", "DANSER.\nDu"],
  ["Ah!\n\n", "Ah !\n\n(\n\n"],
  ["croyois Jeannoton", "croyois Jeanneton"],
  ["croYois Jeannoton", "croYois Jeanneton"],
  ["Plus I uce gain", "Plus douce qu'un"],
  ["menten", "mouton"],
  ["BANSER.\nIl", "BANSER.\nEt"],
  [".\n.... sana croir ", ".\n\nC'est sans avoir "],
  ["apprendie", "apprendre"],
  [" aus mble\n\n", " ensemble.\n\n"],
  [".\n\nMON-HUR ", ".\n\nMONSIEUR "],
  ["acrété", "arrêté"],
  [", mon sieur, ", ", monsieur, "],
  ["est la tout", "est là tout"],
  ["que is", "que la"],
  ["affaire1", "affaire"],
  ["JOURDAIN.\nDui, on", "JOURDAIN.\nOui, on"],
  ["lanse", "danse"],
  ["partout\n\n", "partout.\n\n"],
  [".\n\ni ", ". "],
  ["liberte\n\n", "liberté.\n\n"],
  ["deals", "désirs"],
  ["loi .\n", "loi,\n"],
  ["mortabe", "mortelle"],
  ["cœux", "cœur"],
  ["manguera", "manquera"],
  ["Quaire", "Quatre"],
  ["mèlée", "mêlée"],
  [" g dant ", " galant "],
  ["chez sor", "chez soi"],
  [".\nPen ", ".\n\nJ'en "],
  ["harte", "haute"],
  [" pa se ", " basse "],
  ["marine1", "marine"],
  ["Dorinible", "Dorimène"],
  ["refiendrai", "retiendrai"],
  ["un Deu. ", "un peu. ( "],
  [", Cametre ", ". (Au maître "],
  ["vetta", "veux"],
  ["voylez", "voyiez"],
  ["revenence. Voire", "révérence. Votre"],
  ["Juand", "Quand"],
  ["Jeux", "deux"],
  ["touchez ", "touchez-"],
  ["est - ir", "est sûr"],
  ["nous au... - nous", "nous autres nous"],
  ["science no", "science des"],
  ["métier\n\n", "métier.\n\n"],
  ["danser.\n\nÉtes", "danser.\n\nÊtes"],
  ["fierce", "tierce"],
  ["demonscrative", "démonstrative"],
  ["doux, your", "doux, vous"],
  ["Doucement\n\n", "Doucement.\n\n"],
  ["parler\n\n", "parler.\n\n"],
  ["JOURDAIN.\n\nHola", "JOURDAIN.\n\nHolà"],
  ["propus", "propos"],
  [" za tre ", " mettre "],
  ["Ile", "Hé"],
  ["soite", "sorte"],
  [" col re? ", " colère ? "],
  ["siccles", "siècles"],
  ["belitre", "belître"],
  ["Informes", "Infames"],
  ["traitres", "traîtres"],
  ["JOURDAIN.\n\nCh! battez", "JOURDAIN.\n\nOh! battez"],
  ["bien fen", "bien fou"],
  ["donnés\n\n", "donnés.\n\n"],
  [" e nire ", " contre "],
  ["saure", "satire"],
  ["Juyénal", "Juvénal"],
  ["sentingent", "sentiment"],
  ["doctring", "doctrina"],
  [" mort's ", " mortis "],
  ["Expliquez ", "Expliquez-"],
  [" commen cements ", " commencements "],
  ["vous plait-il", "vous plaît-il"],
  ["JOURDAIN.\nOu'est", "JOURDAIN.\nQu'est"],
  ["operations", "opérations"],
  ["Cui", "Qui"],
  ["sont elles", "sont-elles"],
  [" conséque ce, ", " conséquence, "],
  ["Perbara", "Barbara"],
  ["Davii", "Darii"],
  [", Baralinton 1.\n\nMONSHIUR OURDAIN.\n\n", ", Baralipton.\n\nMONSIEUR JOURDAIN.\n\n"],
  ["logique-tà", "logique-là"],
  ["Omi", "Oui"],
  ["felicité", "félicité"],
  ["mettre er", "mettre en"],
  ["soùl", "soûl"],
  ["caseigne", "enseigne"],
  [" ladessus fai ", " là-dessus j'ai "],
  ["vovelles2", "voyelles"],
  ["voix le", "voix E"],
  ["màchoires", "mâchoires"],
  [".\n\nMONSIE, B. ", ".\n\nMONSIEUR "],
  ["E. I", "E, I, I"],
  ["machoires", "mâchoires"],
  ["bas : 0", "bas : O"],
  ["levres", "lèvres"],
  ["cariosités", "curiosités"],
  ["sonre", "écrire"],
  [" sercrimer, que ", " s'exprimer, que "],
  ["monsieur Tout", "monsieur. Tout"],
  ["point proce", "point prose"],
  [" fon ", " l'on "],
  ["que cela!\n\nLE MAÎTRE", "que cela?\n\nLE MAÎTRE"],
  ["apportez-mo: ", "apportez-moi "],
  ["thes", "mes"],
  ["partoufles", "pantoufles"],
  ["Oui, monsieur\n\nMONSIEUR JOUGDAIN.\n\nfar", "Oui, monsieur.\n\nMONSIEUR JOUGDAIN.\n\nPar"],
  ["prove", "prose"],
  ["done", "donc"],
  ["dails", "dans"],
  ["beaux yeur", "beaux yeux"],
  ["souffrez muit", "souffrez nuit"],
  [" marqu'se, ", " marquise, "],
  ["vos beaur wear", "vos beaux yeux"],
  [" 1 llet, ", " billet, "],
  ["comme à fan. De", "comme il faut. Je"],
  ["comme sous", "comme vous"],
  ["exez", "avez"],
  ["Lette", "Belle"],
  ["vos beaur yeur", "vos beaux yeux"],
  [" me ee ", " mourir "],
  [" n'acquire, vos ", " marquise, vos "],
  ["Vos your", "Vos yeux"],
  [" marqui e, ", " marquise, "],
  ["beaver", "beaux"],
  ["year", "yeux"],
  ["me fant", "me font"],
  ["veus", "yeux"],
  ["mousir", "mourir"],
  [" : Delle in orquise, ", " : Belle marquise, "],
  ["Capendant", "Cependant"],
  ["n'ni", "n'ai"],
  ["etudic,", "étudié,"],
  [" jizi fall wia ", " j'ai fait cela "],
  ["tout en promer", "tout du premier"],
  ["mon cour, et", "mon cœur, et"],
  [" . -", " vous "],
  ["bonne !- ure", "bonne heure"],
  ["manquirre", "manquerai"],
  ["arrivé!\n\n", "arrivé ?\n\n"],
  ["ce traitre", "ce traître"],
  ["ailois", "allois"],
  ["metire", "mettre"],
  ["vous\n\nLE", "vous.\n\nLE"],
  [".\n\nMONSIET R. ", ".\n\nMONSIEUR "],
  ["ai ea", "ai eu"],
  ["Luit", "fait"],
  ["FOURDAIN.\nde", "FOURDAIN.\nJe"],
  ["moi\nII", "moi.\nII"],
  ["cela-\n\n", "cela.\n\n"],
  [" habiserieux ", " habit sérieux "],
  ["ZOURDAIN.\n\nOn", "ZOURDAIN.\n\nQu"],
  ["ceci! ", "ceci ? "],
  [" MAÎGRE TAILLE'R.\n\n", " MAÎTRE TAILLEUR.\n\n"],
  ["persoanes", "personnes"],
  ["en ez", "en en"],
  ["bin", "bas"],
  ["Oui, monsieur\n\nMONSIEUR JOURDAIN", "Oui, monsieur.\n\nMONSIEUR JOURDAIN"],
  [" !?\n\n", " ?\n\n"],
  ["pourpoint, & ", "pourpoint, est "],
  [" c name ", " comme "],
  ["voui", "voulu"],
  ["!!\n\n", "\n"],
  ["lover", "lever"],
  ["mien-\n\n", "mien.\n\n"],
  ["Afendez", "Attendez"],
  [". Fai ameno ", ". J'ai amené "],
  ["des gen- ", "des gens "],
  ["calonce", "cadence"],
  ["céremonie", "cérémonie"],
  [". Itolo: outrez, v. us ", ". Holà ! entrez, vous "],
  [" - + parquest.\n\n", " ses garçons.\n\n"],
  ["Mettez est", "Mettez cet"],
  ["habit a", "habit à"],
  ["gracens guelque", "garçons quelque"],
  ["gentilhomme (", "gentilhomme. ("],
  ["nous your", "nous vous"],
  ["; Mon-morar ", " ; Monseigneur "],
  ["de Voire", "de Votre"],
  ["aliez", "allez"],
  ["Grandeur! Bas", "Grandeur ! ( Bas"],
  [" mei.\n\nLAGUATS\nOci monsione\n\n", " moi.\n\nLAQUAIS.\nOui, monsieur.\n\n"],
  ["ordres. No", "ordres. Ne"],
  ["acugez", "bougez"],
  ["la voila", "la voilà"],
  ["Platt", "Plaît"],
  [" !-\n\n", ".\n\n"],
  [".\n$i, ", ".\nHi, "],
  [".\nBi, ", ".\nHi, "],
  [".\n\nMONSI: UR ", ".\n\nMONSIEUR "],
  [", b,\n", ", hi,\n"],
  ["je l'appliquerai", "je t'appliquerai"],
  ["jamais donne", "jamais donné"],
  ["nettoies..\n\n", "nettoies...\n\n"],
  ["hi,\n\n", "hi.\n\n"],
  [" nom elle ", " nouvelle "],
  ["est Jone", "est donc"],
  [" avervous ", " avez-vous "],
  ["monde\n\n", "monde.\n\n"],
  ["trouve incommode", "trouve incommodé"],
  ["bier", "bien"],
  [" sea I attements ", " ses battements "],
  ["piol", "pied"],
  ["pour que", "pour quand"],
  ["envis", "envie"],
  ["JUURDAIN.\n\nis", "JUURDAIN.\n\nJe"],
  ["songeral", "songerai"],
  ["encore oui", "encore ouï"],
  ["dire : madame", "dire, madame"],
  [".\n\nMONSIE R JEURDAIN.\n\n", ".\n\nMONSIEUR JOURDAIN.\n\n"],
  ["Plut", "Plût"],
  ["Oai", "Oui"],
  ["faite\n\n", "faite.\n\n"],
  [" part, z toutes ", " parlez toutes "],
  ["ignorance. ", "ignorance. ("],
  ["?\n\nMADONIA JOHN DAIN.\n\n", "?\n\nMADAME JOURDAIN.\n\n"],
  ["cela. de", "cela. Je"],
  ["paroles blen", "paroles bien"],
  ["sensces", "sensées"],
  [" de per ", " dis-je. "],
  ["Joinbur.\n\nHe", "Joinbur.\n\nHé"],
  ["'l non, ", " ! non, "],
  ["tone", "tous"],
  ["est proce", "est prose"],
  ["dis II\n\n", "dis U.\n\n"],
  ["quand fu", "quand tu"],
  ["Çamon i ", "Çamon "],
  ["suis mon", "suis moi"],
  ["means", "même"],
  ["confus\n\n", "confus.\n\n"],
  [" miest-", " m'est-"],
  ["ce pos", "ce pas"],
  ["Estudur", "honneur"],
  ["préfer", "prêter"],
  [" flargraf a", " l'argent à"],
  ["homone", "homme"],
  ["combition", "condition"],
  ["luit?", "là?"],
  [" ta'u ;- I'r ", " m'appelle "],
  ["son chir", "son cher"],
  ["ami!\n\n", "ami ?\n\n"],
  [" en servit d'unué, ", " on seroit étonné, "],
  ["Paste", "Baste"],
  ["ne pois", "ne puis"],
  ["excliques", "expliquer"],
  [" ei je tui ", " si je lui "],
  ["replica blen", "rendra bien"],
  [".\n\nMATATIC J URDAIN\n", ".\n\nMADAME JOURDAIN.\n"],
  ["cela\n\n", "cela.\n\n"],
  ["?\n\nMAD MIE TOURD HY\n", "?\n\nMADAME JOURDAIN.\n"],
  ["Charle", "Ouais"],
  ["JOURDAIN\n\nDi", "JOURDAIN\n\nEt"],
  ["careste.\n\n", "caresses\n"],
  ["enjoler", "enjôler"],
  ["compannt", "emprunt"],
  ["diné grand", "diné quand"],
  [".\n\nMONSEWER TO LDAIN.\n", ".\n\nMONSIEUR JOURDAIN.\n"],
  ["Joactain", "Jourdain"],
  ["peills", "petits"],
  ["vollà", "voilà"],
  ["-t-effe?\n\nMADAMU OURDAIN.\n", "-t-elle?\n\nMADAME JOURDAIN.\n"],
  [" found an l ", " Jourdain ! "],
  ["get", "cet"],
  ["démange\n\n", "démange.\n\n"],
  ["hapatieuce", "impatience"],
  ["estime! ", "estime le "],
  [" cu mebre ", " chambre "],
  ["dois\n\n", "dois.\n\n"],
  ["je rous", "je vous"],
  ["saver", "savez"],
  ["monsieur\n\nDORANTE", "monsieur.\n\nDORANTE"],
  ["bien\n", "bien.\n"],
  ["m'arez", "m'avez"],
  ["prété", "prêté"],
  ["mémoire ", "mémoire. "],
  ["hunt", "huit"],
  ["Insternent", "Justement"],
  ["auit", "huit"],
  [".\n\nMODISCE B. ", ".\n\nMONSIEUR "],
  ["mille sent", "mille sept"],
  ["quantante", "quarante"],
  ["deniers is", "deniers à"],
  ["voice", "votre"],
  ["Tout celu", "Tout cela"],
  ["que celu fait", "que cela fait"],
  ["Samme", "Somme"],
  ["quieze", "quinze"],
  [". Metter en ore ", ". Mettez encore "],
  ["cela for : ", "cela fera "],
  ["jostement", "justement"],
  ["Cele", "Cela"],
  ["?\n\nMONSIE'R ", " ?\n\nMONSIEUR "],
  [" mexicus I endair\n", " monsieur Jourdain.\n"],
  ["vous\n\nBORSNER", "vous.\n\nBORSNER"],
  ["cele", "cela"],
  ["ailieurs.", "ailleurs."],
  ["ruiné\n\n", "ruiné.\n\n"],
  ["emparrasse.", "embarrasse."],
  [" monsieur Fourda z.\n", " monsieur Jourdain.\n"],
  [".\n\nMONSILUB JULIDAIN a ", ".\n\nMONSIEUR JOURDAIN, "],
  ["fairez", "tairez"],
  ["préteroient", "prêteroient"],
  ["comms", "comme"],
  [" tor! 😝 ", " tort si "],
  ["à guelque", "à quelque"],
  ["auty:\n\n", "autre.\n\n"],
  [" JO. ... AIN.\n\n", " JOURDAIN.\n\n"],
  [" J urdain.\n\n", " Jourdain.\n\n"],
  ["est pa enfiée", "est pas enflée"],
  ["baliet", "ballet"],
  ["la comedie", "la comédie"],
  ["roi!\n\nMADAME", "roi ?\n\nMADAME"],
  ["à yous", "à vous"],
  ["salle\n\n", "salle.\n\n"],
  ["donner\n\n", "donner.\n\n"],
  ["cause\n\n", "cause.\n\n"],
  ["guitter", "quitter"],
  ["grand cour", "grand cœur"],
  ["fites", "fîtes"],
  [" moimême ", " moi-même "],
  ["cœur Les", "cœur. Les"],
  ["cœuv", "cœur"],
  ["ira diner", "ira dîner"],
  ["cù", "où"],
  ["dinée\n\n", "dînée.\n\n"],
  ["impertmente", "impertinente"],
  [" pricrois ", " je crois "],
  ["parient", "parlent"],
  ["BOYEZ\n\n", "soyez.\n\n"],
  ["se put", "se pût"],
  ["ma parti", "ma part"],
  ["dis je", "dis-je"],
  ["infidele", "infidèle"],
  ["-n ce an ", "-moi un "],
  ["Ton pouvre", "Ton pauvre"],
  [".\n\nKT OLE, ", ".\n\nNICOLE, "],
  [" maîtresse1.\n\n", " maîtresse.\n\n"],
  [".\n\nCL'ONTE.\n\n", ".\n\nCLÉONTE.\n\n"],
  ["fidete", "fidèle"],
  ["passionne", "passionné"],
  ["amaats", "amants"],
  ["C'esi", "C'est"],
  ["doubt", "deux"],
  ["CLÉONTE\n\nde", "CLÉONTE\n\nJe"],
  [" tendro se ", " tendresse "],
  ["maginer", "imaginer"],
  ["je a sime", "je n'aime"],
  ["n'al", "n'ai"],
  ["solus, tros", "soins, tous"],
  [" de les, ", " désirs, "],
  ["ma bile", "ma joie"],
  ["ne part que", "ne parle que"],
  ["que car", "que par"],
  ["mon com vit", "mon cœur vit"],
  ["annitée", "amitié"],
  ["reconquence", "récompense"],
  ["von,", "voir,"],
  ["lasard", "hasard"],
  ["mon cour, à", "mon cœur, à"],
  ["transportá", "transporté"],
  [" raviss ment ", " ravissement "],
  ["infldèle", "infidèle"],
  [" repra la . ", " regards, "],
  [" pas le brus piement, ", " passe brusquement, "],
  ["via", "vie"],
  ["elle mi m", "elle ne m"],
  ["que\n\n", "que vous.\n\n"],
  ["vœur", "vœux"],
  [" hemme, ji -, ", " hommages, "],
  ["paits", "puits"],
  ["broche a", "broche à"],
  ["est por", "est une"],
  ["prands", "grands"],
  ["châtmones\n\n", "châtiments.\n\n"],
  ["ÉONTIL.\nNo", "ÉONTIL.\nNe"],
  ["flavise", "t'avise"],
  [" pequal\n\n", " pour elle.\n\n"],
  ["viene", "viens"],
  ["excuser la Con", "excuser l'action"],
  ["infidélé", "infidèle"],
  ["dictions", "discours"],
  [" an en reront ", " ne serviront "],
  [" peutêtre ", " peut-être "],
  ["sentiments\n\n", "sentiments.\n\n"],
  ["le mai que", "le mal que"],
  ["pimpesouée1", "pimpesouée"],
  ["yeuz", "yeux"],
  ["faille", "taille"],
  ["grande\n\n", "grande.\n\n"],
  ["et blen", "et bien"],
  [" par ler ", " parler "],
  ["délicas", "délicat"],
  [" to it ", " tout "],
  [" ш.\n\nje veux ", " je veux "],
  ["la hair, & ", "la haïr, à "],
  ["pleine l'attraits", "pleine d'attraits"],
  ["scandalisce", "scandalisée"],
  ["?\n\nJUNEAU DE\n", "?\n\nLUCILE.\n"],
  ["LUCILE.\nÉtes", "LUCILE.\nÊtes"],
  ["rencombre", "rencontre"],
  ["a trouble", "a troublé"],
  ["viere", "votre"],
  ["Notic", "Notre"],
  [" pres la ", " prendre "],
  [" colores.\n\nCOVILLEE, & CI-\n", " chèvre.\n\nCOVIELLE, à Cléonte.\n"],
  [".\n\nLUCILII.\n\nWest-", ".\n\nLUCILE.\n\nN'est-"],
  ["Japit", "dépit"],
  ["abord\n\n", "abord.\n\n"],
  ["passer i", "passer si"],
  ["Écoutez\n\n", "Écoutez.\n\n"],
  [".\n\nCovielle!\nNICOLE.\nPoint.\nCOVIELLE.\n", ".\n\nNICOLE.\nCovielle!\nCOVIELLE.\nPoint.\nLUCILE.\n"],
  [".\nCLÉONER\n\nNICOLE.\n", ".\nNICOLE.\n"],
  [", l'enreure ", ", demeurez "],
  [".\n\nLi CHLE, ", ".\n\nLUCILE, "],
  ["histoire\n", "histoire.\n"],
  [".\nCI ÉONTE.\n", ".\n\nCLÉONTE..\n"],
  ["grace1", "grace!"],
  ["!\n\nNon.\nLUCILE.\n\nCOVIDLED.\n", "!\n\nLUCILE.\nNon.\n\nCOVIELLE.\n"],
  ["Point\n\n", "Point.\n\n"],
  ["CLÉONTE.\nAn", "CLÉONTE.\nAu"],
  ["pas,\n\nCOVIELLE", "pas.\n\nCOVIELLE"],
  ["Na", "Non"],
  ["rien.\n\nGuéris", "rien.\n\nCOVIELLE.\nGuéris"],
  [".\n\nCOVIELLE.\n\nWICOLE.\n", ".\n\nNICOLE.\n"],
  ["me plait pas", "me plaît pas"],
  ["arrêtant.\nHA", "arrêtant.\nHé"],
  ["Plaft", "Plaît"],
  ["voulez\n\n", "voulez.\n\n"],
  ["surs", "suis"],
  ["vous voila", "vous voilà"],
  ["tout a propos", "tout à propos"],
  ["mariage,\n\n", "mariage.\n\n"],
  ["CLUONTE\n\nAlt", "CLUONTE\n\nAh"],
  [".\n\nMon-leur, ", ".\n\nMonsieur, "],
  ["ai voule", "ai voulu"],
  ["medde", "médite"],
  ["hongeur", "honneur"],
  ["des pens", "des gens"],
  [" le aucoup; ", " beaucoup ; "],
  ["aucua", "aucun"],
  ["preadre", "prendre"],
  ["làchefé", "lâcheté"],
  ["décobé", "dérobé"],
  ["ce un'on", "ce qu'on"],
  ["n'étes point", "n'êtes pont"],
  ["feinme", "femme"],
  ["mangué", "manqué"],
  ["elle, un honnéte homme", "elle, un honnête homme"],
  ["me vint", "me vînt"],
  ["moi\n\n", "moi.\n\n"],
  ["duchesse 1.\n\n", "duchesse.\n\n"],
  [".) Suivezmai, ", ".) Suivez-moi, "],
  ["scrupale", "scrupule"],
  ["hommo", "homme"],
  [" vous coûto t-a ", " vous coûtoit-il "],
  [" accommo en a sea", " accommoder à ses"],
  ["CLÉONTE.\n\nTo a", "CLÉONTE.\n\nTu as"],
  ["ruson", "raison"],
  ["modese", "noblesse"],
  ["mondoca", "monsieur"],
  ["accessor.", "Jourdain."],
  ["COVIELLE.\n\nL'une", "COVIELLE.\n\nD'une"],
  ["pource", "pensée"],
  ["haronie", "homme"],
  ["cous", "vous"],
  ["filler", "faire"],
  ["effether", "obtenir"],
  ["full", "fait"],
  [" unascara le ", " mascarade "],
  ["qui vent k", "qui vient le"],
  ["du mounte", "du monde"],
  ["bauni : ", "bourle "],
  ["que pe veux", "que je veux"],
  ["cels", "cela"],
  ["scat", "sent"],
  ["un sec", "un peu"],
  ["sa comedie", "sa comédie"],
  ["avec lar", "avec lui"],
  ["n's", "n'y"],
  ["faranc", "façons"],
  ["et I' ", "et il "],
  ["mounted a", "homme à"],
  ["journ", "jouer"],
  ["son role a", "son rôle à"],
  ["aiximent", "aisément"],
  [" Pai ", ". J'ai "],
  ["vodà", "voilà"],
  ["cevient", "revient"],
  [" sei gneurs ", " seigneurs "],
  ["mieune", "mienne"],
  ["opiniatreté", "opiniâtreté"],
  ["vous plait. Les", "vous plaît. Les"],
  [" au jourd'", " aujourd'"],
  ["inquietent", "inquiètent"],
  ["point rue", "point que"],
  ["m'ave: forcée", "m'avez forcée"],
  ["those", "chose"],
  ["monsteur", "monsieur"],
  [" as'sez ", " assez "],
  ["me hire", "me faire"],
  ["présence : ", "présence ; "],
  ["mérite omme", "mérite comme"],
  ["bien... n", "bien... m"],
  ["digne.. ", "digne... "],
  ["les ands", "les grands"],
  ["escit", "esprit"],
  [". on me ", ", comme "],
  ["DOBINÈNE\nl", "DOBINÈNE\nJ"],
  ["mériter celle", "mériter cette"],
  ["ici\n\n", "ici.\n\n"],
  ["fait\n\n", "fait.\n\n"],
  ["diene", "digne"],
  ["étoit mèlé", "étoit mêlé"],
  [" tom ber ", " tomber "],
  ["boire\n\n", "boire.\n\n"],
  ["prétons", "prêtons"],
  ["dire1", "dire"],
  ["heureux\n\n", "heureux.\n\n"],
  [".\nSas. ", ".\nSus, "],
  [".\nVeis z. ", ".\nVersez, "],
  ["tout a fait", "tout à fait"],
  ["plus bea\n\nDOBINENE", "plus beau.\n\nDOBINENE"],
  ["\n\nJone Jain?\n\n", "\n\nJourdain ?\n\n"],
  ["ravit\n\n", "ravit.\n\n"],
  ["vois bi qu", "vois bien qu"],
  ["envoyer diner", "envoyer dîner"],
  ["ainsi ue", "ainsi que"],
  ["vous eur", "vous leur"],
  ["hola", "holà"],
  [".\n\n. ", ". "],
  ["7011S", "vous"],
  ["pero\n\n", "pere.\n\n"],
  ["honnète", "honnête"],
  ["gentilhemme", "gentilhomme"],
  [" 🕬 ", " été "],
  ["faisait", "faisoit"],
  ["est cu", "est qu"],
  ["il était", "il étoit"],
  ["officiera", "officieux"],
  ["comme a se", "comme il se"],
  [" comoi soit ", " connoissoit "],
  ["fort blen", "fort bien"],
  ["affoit", "alloit"],
  ["cotés", "côtés"],
  ["domnoit", "donnoit"],
  ["aiois", "amis"],
  ["comeilre", "connoitre"],
  ["rendiez os", "rendiez ce"],
  ["témolgnage", "témoignage"],
  ["père était", "père étoit"],
  ["gentilhamme", "gentilhomme"],
  ["là\n\nCOVIELLE", "là.\n\nCOVIELLE"],
  [" de puis ", " depuis "],
  ["est\n\n", "est ici?\n\n"],
  [" Jour dain, ", " Jourdain, "],
  ["sahers", "sahem"],
  ["amoureux l'elle?\n\nCOVIELLE.\nOui\n\nMONSIEUR JOURDAIN", "amoureux d'elle?\n\nCOVIELLE.\nOui.\n\nMONSIEUR JOURDAIN"],
  ["Aht", "Ah!"],
  ["ce ture", "ce turc"],
  ["konore", "honore"],
  ["remerciments", "remercîments"],
  ["prompt.\n", "prompt.\n\nCOVIELLE.\n"],
  ["retardement\n\n", "retardement.\n\n"],
  ["une opiniatre", "une opiniâtre"],
  [".\n\nCest-", ".\n\nC'est-"],
  ["là\n\nMONSIEUR", "là.\n\nMONSIEUR"],
  ["Oustin noc", "Oustin yoc"],
  ["catamaleani", "catamalequi"],
  ["portes", "sortes"],
  ["Cost", "Ossa"],
  ["biramen", "binamen"],
  [" prép der ", " préparer "],
  ["mariage\n\n", "mariage.\n\n"],
  ["JOURDAIN.\n\nnt", "JOURDAIN.\n\nTant"],
  ["ceans", "céans"],
  ["mérite blen", "mérite bien"],
  ["womment", "Comment"],
  [" devi ner ", " deviner "],
  ["stratigorae", "stratagème"],
  ["il no manquera", "il ne manquera"],
  ["poisque", "puisque"],
  ["mophti", "muphti"],
  ["invogue", "invoque"],
  ["levent", "lèvent"],
  [" :; ", " ; "],
  [" rekber 1; ", " eckber ; "],
  ["intendir:\n", "intendir ;\n"],
  ["TURCS.\nloc.\nAE", "TURCS.\nIoc.\nAE"],
  [".\nloc, ", ".\nIoc, "],
  [", ioc2.\n", ", ioc.\n"],
  ["TURCS.\nloc.\n\nLE", "TURCS.\nIoc.\n\nLE"],
  ["Poritana", "Puritana"],
  ["foc", "Ioc"],
  [".\nloc. ", ".\nIoc, "],
  [" chan, ara? ", " chamara ? "],
  [" champra 4?\n\n", " chamara ?\n\n"],
  ["Giourdina\n\n", "Giourdina.\n\n"],
  ["??\n\n", " ?\n\n"],
  [".\n#i Valla, ", ".\nHi Valla. "],
  ["Valla,\n\n", "Valla.\n\n"],
  ["TURCS.\n\nNo. no", "TURCS.\n\nNo, no"],
  [" »\n", ".\n"],
  ["furba?\nNo. no. no.\nNon", "furba?\nNo, no, no.\nNon"],
  ["forfanta?\nNo. no. no.\nCouar", "forfanta?\nNo, no, no.\nDonar"],
  [" 4\n\nCINOUIÈME ", ".\n\nCINQUIÈME "],
  ["MUPHTI.\n\nNon tener honta,\nOuesta star l'ultima", "MUPHTI.\n\nNon tener honta,\nQuesta star l'ultima"],
  ["TURCS.\n\nNon tener honta,\nOuesta star l'ultima", "TURCS.\n\nNon tener honta,\nQuesta star l'ultima"],
  ["momon? ", "momon "],
  ["Baladin! Étes", "Baladin! Êtes"],
  ["dignité den! ", "dignité dont "],
  ["20", "on"],
  ["JOURDAIN\nGu", "JOURDAIN\nQu"],
  ["Qa", "Qu"],
  ["empêches", "empêcher"],
  [".\n\nDORIMENE.\n\nPai ", ".\n\nDORIMÈNE.\n\nJ'ai "],
  ["apprèts", "apprêts"],
  [" 1.\n\nDOBANTE.\n\n", ".\n\nDORANTE.\n\n"],
  ["Affesse", "Altesse"],
  [" C.conte.) Hola", " Cléonte.) Holà"],
  ["trancois", "françois"],
  ["amis, e' l", "amis, et l"],
  ["Catalegui", "Catalequi"],
  ["filie", "fille"],
  [": (", ". ("],
  ["Alfons", "Allons"],
  ["me plait, d", "me plaît, d"],
  ["mèler", "mêler"],
  [" voulezvous ", " voulez-vous "],
  [".\"\n\n", ".\n\n"],
  ["père\n\n", "père.\n\n"],
  [" o up ", " coup "],
  ["mariage là sa", "mariage-là se"],
  ["Suoi", "Quoi"],
  ["guerellez", "querellez"],
  ["obéit\n\n", "obéit?\n\n"],
  ["JOURDAIN.\nDui; elle", "JOURDAIN.\nOui; elle"],
  ["paruculier", "particulier"],
  ["Econtez", "Écoutez"],
  ["12 mai", "il mal"],
  ["Jourdain.\n\nII", "Jourdain.\n\nIl"],
  ["vaisonnable", "raisonnable"],
  ["Turz", "Turc"],
  ["malame", "madame"],
  [" foicceatent, ", " fait content, "],
  ["perdlez. ", "perdiez "],
  ["hvi", "hui"],
  ["palousie", "jalousie"],
  ["que sous pourriez", "que vous pourriez"],
  [" aveir concuede ", " avoir conçue de "],
  ["vovons", "voyons"],
  ["disactissement", "divertissement"],
  ["vous ca", "vous en"],
  ["moarieur", "monsieur"],
  ["notre cole", "notre côté"],
  ["! Thomme ", " ! l'homme "],
  ["libers", "libres"],
  [".\nFai ", ".\nJ'ai "],
  ["poumente e", "poumon usé"],
  ["bovez", "boyez"],
  ["on put", "on pût"],
  [" 😁\n\n", "\n"],
  ["conncître", "connoître"],
  ["satisfart", "satisfait"],
  ["capitale", "capital"],
  ["animal.\nDe", "animal,\nDe"],
  ["brutal.\n", "brutal,\n"],
  ["mélasgo?\n", "mélange !\n"],
  ["damne\n", "damne.\n"],
  ["mie.\n", "mie,\n"],
  ["quatez", "quittez"],
  ["las\nhe", "las\nDe"],
  ["tross", "tracas"],
  ["Tout or", "Tout ce"],
  ["on ue", "on ne"],
  ["Halie", "Halle"],
  ["siz", "six"],
  ["plaît, à votre serviteur.\n\nDEUXIÈME", "plaît, à vôtre serviteur.\n\nDEUXIÈME"],
  ["soficito", "solicito"],
  ["adolezee", "adolezce"],
  ["padezco", "padexco"],
  ["dolor1", "dolor"],
  ["ESPAGNOES.\nly", "ESPAGNOES.\nAy"],
  ["fanto", "tanto"],
  ["Ouexarse", "Quexarse"],
  ["guien", "quien"],
  ["guerer", "querer"],
  ["Vava", "Vaya"],
  ["fuece", "fuoco"],
  ["è 'I", "è 'l"],
  [",\nE 'I ", ",\nE 'l "],
  ["fropp", "tropp"],
  ["noi seu", "noi sen"],
  ["Sà", "Sù"],
  ["gioventù;\n₽rduto", "gioventù ; Perduto"],
  ["pià", "più"],
  ["Milf ", "Mill'"],
  ["incatena", "ineatena"],
  ["Và", "Fa"],
  ["poiché", "poichè"],
  ["Climène", "Climéne"],
  ["deux.\n\nSi", "deux,\n\nSi"],
  ["Eire", "Être"],
  ["conume", "comme"],
  ["Tout ce + finit", "Tout cela finit"],
  ["en out", "en ont"],
  ["Arrêtez.\nLUCILA.\n", "Arrêtez.\nCLÉONTE.\n"],
  ["carêmeprenant 1.", "carême-prenant."],
  ["racquista più t.", "racquista più."],
  ["chante.]\n\nla, la; la, la, la, la, la; la, la, la, la, la. En cadence, s'il vous plaît. La, la, la, la, la. La jambe droite, la, la, la.\n\nla, la, la. Vos deux bras sont estroxiés. La, la, la, la, la.\n\ndaussez la tête.", "chante.)\n\nLa, la, la, la, la, la; la, la, la, la, la, la, la; la, la, la, la, la, la; la, la, la, la, la, la; la, la, la, la, la. En cadence, s'il vous plaît. La, la, la, la, la. La jambe droite, la, la, la. Ne remuez point tant les épaules. La, la, la, la, la, la, la, la, la, la. Vos deux bras sont estropiés. La, la, la, la, la. Haussez la tête."],
  ["mais . Magaler, récompensor, l'édommages.\n\nle trouve", "mais je trouve"],
  ["chambre.\n\ntrouvez-vous bien comme cela?", "chambre.\n\nTenez ma robe. (Au maître de musique et au maître à danser.) Me trouvez-vous bien comme cela?"],
  ["le chargen, 19 pages a\n\n", "le chargent de coups.)\n\n"],
  ["GARGON CARLETON\n\nMon gentallmmun . Jannez , a'd vent Aul., aux garçons quelque chose pour boire.\n\nGARÇON TAULEUR\nMon gentilhomme.", "GARÇON TAILLEUR.\n\nMon gentilhomme, donnez, s'il vous plaît, aux garçons quelque chose pour boire.\n\nMONSIEUR JOURDAIN.\n\nComment m'appelez-vous?\n\nGARÇON TAILLEUR.\nMon gentilhomme."],
  ["conduite ne\n\nPest guire.", "conduite ne l'est guère."],
  ["Mobility Joinbury.\n\nHi Hen l'ne m'est-ce", "MONSIEUR JOURDAIN.\n\nHé bien! ne m'est-ce"],
  ["et puis pefaire racins pear an seignen qui", "et puis-je faire moins pour un seigneur qui"],
  ["SCÈNE IV - DORANTE, MUNSIEUR JOURDAIN.\n\nMADAME JOURDAIN, MIGGE.\n\nDHULLL.\n\nMon cher ami monsieur Jourdain, comment yous porter vons?", "SCÈNE IV. - DORANTE, MONSIEUR JOURDAIN, MADAME JOURDAIN, NICOLE.\n\nDORANTE.\n\nMon cher ami monsieur Jourdain, comment vous portez-vous?"],
  ["je v prese palleelle,", "je ne pense qu'à elle,"],
  ["CERUP-L.\n\nNorm y i tu, tous", "CLÉONTE.\n\nNon, vois-tu, tous"],
  ["qu'il fallat à l'estre peuve-de noblesse", "qu'il fallût faire ses preuves de noblesse"],
  ["on pont hasander tout the : it n'y faut", "on peut hasarder toute chose; il n'y faut"],
  ["AUTRU HOWETE BU BEG MIL.", "UN AUTRE HOMME DU BEL AIR."],
  ["FINES DU BUL MR", "FEMME DU BEL AIR."],
  ["While it is by building\n", "AUTRE FEMME DU BEL AIR.\n"],
  ["HOMME DU DLE AIR.", "HOMME DU BEL AIR."],
  ["passions 2.\n\nACTE I. SCÈNE IL\n\nMONSIEUR JOURDAIN. Passe, passe.", "passions.\n\nMONSIEUR JOURDAIN.\nPasse, passe."],
  ["les conconnes.", "les consonnes."],
  ["Labee qu'il y a", "Est-ce qu'il y a"],
  ["travail 1.", "travail."],
  ["commencions 1?", "commencions?"],
  ["joli 2.", "joli."],
  ["l'orthographe 1.", "l'orthographe."],
  ["RA 1.", "RA."],
  ["carême-prenant 1 ", "carême-prenant "],
  ["collège 1!", "collége!"],
  ["au collège, vous", "au collége, vous"],
  ["mélez-vous de vos", "mêlez-vous de vos"],
  ["queumi 1.", "queumi."],
  ["malitorne 1 ", "malitorne "],
  ["rivière 2,", "rivière,"],
  ["chanter 3 ", "chanter "],
  ["mamamouchi 1,", "mamamouchi,"],
  ["TURQUE 1.", "TURQUE."],
  ["tazir 1.", "tazir."],
  ["da 4.", "da."],
  ["turbanta 1.", "turbanta."],
  ["écu 1.", "écu."],
  ["fantasia 1.", "fantasia."],
  ["MONSIEUR JOURDAIN.\n\nbile homine que vous êtes, et que j'ai perdu de temps!\n\nR, R, R, RA.", "MONSIEUR JOURDAIN.\n\nR. R, RA; R, R, R, R, R, RA. Cela est vrai. Ah! l'habile homme que vous êtes, et que j'ai perdu de temps! R, R, R, RA."],
  ["viendra.\n\nIl", "viendra. Il"],
  ["voir. LE", "voir.\n\nLE"],
  ["livrées? LE", "livrées?\n\nLE"],
  ["vert. Voici", "vert.\nVoici"],
  ["temps.\n\nAttendez", "temps. Attendez"],
  ["petits\ndictons", "petits dictons"],
  ["beaux\nmouvements", "beaux mouvements"],
  ["danse\npuisse", "danse puisse"],
  ["pantoufles,\n\net", "pantoufles, et"],
  ["aussi\n\nfait", "aussi fait"],
  ["voulu\nlever", "voulu lever"],
  ["Votre\n\nGrandeur", "Votre Grandeur"],
  ["hi,\nhi", "hi, hi"],
  ["et\n\nFA", "et FA"],
  ["jamais;\n\net", "jamais; et"],
  ["caresses;\n\nmais", "caresses; mais"],
  ["caresses\nqu", "caresses qu"],
  ["livres. MONSIEUR", "livres.\n\nMONSIEUR"],
  ["plumassier. MORANTE", "plumassier.\n\nMORANTE"],
  ["votre\n\ndépit", "votre dépit"],
  ["dire,\n\nCléonte", "dire, Cléonte"],
  ["souffrez...\n\nVoici", "souffrez... Voici"],
  ["monsieur\n\nJourdain", "monsieur Jourdain"],
  ["femmes. MONSIEUR", "femmes.\n\nMONSIEUR"],
  ["de\n\nvous", "de vous"],
  ["dos. Ouf", "dos.\nOuf"],
  ["homme :\n\nla", "homme : la"],
  ["bien,\nmoi", "bien, moi"],
  ["particulier,\nje", "particulier, je"],
  ["satisfaite.\n\nEnvoyons", "satisfaite. Envoyons"],
  ["la\nvoudra", "la voudra"],
  ["voir\nun", "voir un"],
  ["gioventù ; Perduto", "gioventù ;\nPerduto"],
  ["SCÈNE I. - MONSIEUR JOURDAIN, LE MAITRE DR\n\nMUSIQUE, LE MAITRE A DANSER!", "SCÈNE I. - MONSIEUR JOURDAIN, LE MAITRE DR\nMUSIQUE, LE MAITRE A DANSER!"],
  ["SCÈNE II. - MONSIEUR JOURDAIN, NICOLE, DEUX\n\nLAQUAIS.", "SCÈNE II. - MONSIEUR JOURDAIN, NICOLE, DEUX\nLAQUAIS."],
  ["SCÈNE III. - MADAME JOURDAIN, MONSIEUR JOURDAIN,\n\nNICOLE, DEUX LAGUAIS.", "SCÈNE III. - MADAME JOURDAIN, MONSIEUR JOURDAIN,\nNICOLE, DEUX LAGUAIS."],
  ["SCÈNE XIII. - MADAME JOURDAIN. LUCILE, CLÉONTE,\n\nNICOLE, COVIELLE.", "SCÈNE XIII. - MADAME JOURDAIN. LUCILE, CLÉONTE,\nNICOLE, COVIELLE."],
  ["SCÈNE XIX. - MONSIEUR JOURDAIN, DORIMÈNE,\n\nDORANTE.", "SCÈNE XIX. - MONSIEUR JOURDAIN, DORIMÈNE,\nDORANTE."],
  ["SCÈNE XX. - MONSIEUR JOURDAIN, DORIMÈNE.\n\nDORANTE, UN LAQUAIS.", "SCÈNE XX. - MONSIEUR JOURDAIN, DORIMÈNE.\nDORANTE, UN LAQUAIS."],
  ["SCÈNE I. - DORIMÈNE, MONSIEUR JOURDAIX,\n\nDORANTE, TROIS MUSICIENS, UN LAQUAIS", "SCÈNE I. - DORIMÈNE, MONSIEUR JOURDAIX,\nDORANTE, TROIS MUSICIENS, UN LAQUAIS"],
  ["SCÉNE H. - MADAME JOURDAIN, MONSIEUR JOURDAIN\n\nDORIMÈNE, DORANTE, MUSICIENS, LAQUAIS.", "SCÉNE H. - MADAME JOURDAIN, MONSIEUR JOURDAIN\nDORIMÈNE, DORANTE, MUSICIENS, LAQUAIS."],
  ["SCÈNE HI. - MONSIEUR JOURDAIN, DORIMÈNE,\n\nDORANTE.", "SCÈNE HI. - MONSIEUR JOURDAIN, DORIMÈNE,\nDORANTE."],
  ["SCÈNE VI - LUCILE, CLÉONTE, MONSIEUR JOURDAIN,\n\nDORIMÈNE, DORANTE, COVIELLE.", "SCÈNE VI - LUCILE, CLÉONTE, MONSIEUR JOURDAIN,\nDORIMÈNE, DORANTE, COVIELLE."],
  ["SCÈNE H. - MONSIEUR JOURDAIN, en robe", "SCÈNE II. - MONSIEUR JOURDAIN, en robe"],
  ["ACTE TROISIÈME\n\n* ENE I.", "ACTE TROISIÈME.\n\nSCÈNE I."],
  ["SCÈNE A. LUCILE", "SCÈNE X. - LUCILE"],
  ["SCÈNE NI MADANE", "SCÈNE XI. - MADANE"],
  ["SCÈNE AIL - CLÉONTE", "SCÈNE XII. - CLÉONTE"],
  ["SCÈNE XXL", "SCÈNE XXI."],
  ["SCÉNE H. - MADAME", "SCÈNE II. - MADAME"],
  ["ECÈNE XI.", "SCÈNE XI."],
  ["SCÈNE XIL - TURCS", "SCÈNE XII. - TURCS"],
  ["SCÈNE HI. - MONSIEUR JOURDAIN, DORIMÈNE,", "SCÈNE III. - MONSIEUR JOURDAIN, DORIMÈNE,"],
  ["CINOUIEME ENTRÉE.", "CINQUIÈME ENTRÉE."],
  ["DEUXIÈME MENUET. - TOUS DEUX ENSERGES.", "DEUXIÈME MENUET.\n\nTOUS DEUX ENSEMBLE."],
  ["Oui. Ah !\n\n(\n\nIl chantou\n", "Oui. Ah !\n(Il chante.)\n"],
  ["Je croYois Jeanneton\n\nPlu", "Je croyois Jeanneton\n\nPlu"],
  ["danser., Que dites-vous", "danser.) Que dites-vous"],
  ["trois révérencer.", "trois révérences.)"],
  ["danser., Je veux", "danser.) Je veux"],
  ["(A ma ban\n\nJourdain.)", "(A madame Jourdain.)"],
  ["point entendre. Ah! (A Cléorte", "point entendre.) Ah! (A Cléorte"],
  ["(Six Espagnols danser:", "(Six Espagnols dansent.)"],
  ["fait le premier récit dont volc' !\n\nparoles:\n", "fait le premier récit dont voici les paroles :\n\n"],
  ["COVIELLE. .\n", "COVIELLE.\n"],
  ["MONSIEUR JOURDAIN . à Dorimène", "MONSIEUR JOURDAIN, à Dorimène"],
  ["• Où allez-vous", "Où allez-vous"],
  ["^ La morale?", "La morale?"],
  ["la voilà\n\nSCÈNE II.", "la voilà.\n\nSCÈNE II."],
  ["tout à l'heure\n\nSCÈNE XVII", "tout à l'heure.\n\nSCÈNE XVII"],
  ["ma colère\n\nSCÈNE IV", "ma colère.\n\nSCÈNE IV"],
  ["COVIELLE.\nOui\n", "COVIELLE.\nOui.\n"],
];


/** The scenes of the play from the vendored text, the errata put right. */
export function sceneList(source) {
  return louandreScenes(applyErrata(source.text, ERRATA, ID), SPEC).scenes;
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Bourgeois Gentleman",
  language: "fr",
  author: "Molière",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1671",
  description:
    "Monsieur Jourdain, riche bourgeois qui veut devenir gentilhomme, prend des leçons de danse, d'armes et de philosophie, se laisse duper par le comte Dorante et finit fait mamamouchi pour marier sa fille au fils du Grand Turc.",
  caution: "ocr",
  // Lines of verse and of speeches stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: TITLE,
      load: () => ocrSources(SOURCE, SHA256)[0],
      units: (source, helpers) => louandreUnits(sceneList(source), helpers, { id: ID }),
    },
  ],
};
