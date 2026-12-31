// L'École des femmes, Molière (1622–1673): the comedy in five acts, first played at the Palais-Royal on 26 December
// 1662 and printed in 1663, with Molière's dedication to Madame and his preface.
//
// Source: Project Gutenberg #43535, "Molière - Œuvres complètes, Tome 2" (released 22 August 2013, updated 23 October
// 2024), the file fetchText caches as .cache/gutenberg/43535.txt, pinned by its SHA-256 (gutenbergText in
// scripts/lib/sources/gutenberg.mjs). Claudine Corbasson and Distributed Proofreaders transcribed it from the Internet
// Archive's scan of the University of Toronto's copy (archive.org oeuvrescompl02moliuoft): Œuvres complètes de J.-B.
// Poquelin Molière, nouvelle édition par M. Philarète Chasles, tome deuxième, Paris, Calmann Lévy, 1888. Chasles
// (1798–1873) prints the text of the original editions in their spelling ("seroit", "connoître", "présens"). The
// transcribers kept the print's spelling and punctuation and list the misprints they mended at the end of the file;
// those in this play are taken ("secrète" made "secrètes" for the rhyme and the agreement, a "le" made "je" in
// "Aurois-je deviné, quand je l'ai vu petit", "deux" made "d'eux"). Measured against the scan before it was trusted:
// eight pages read word by word against the page images (pp. 112, 113, 116, 130, 150, 167, 170 and 185, about 1,800
// words) show no departure from the print but those mended misprints and the speaker headings the print misprints
// ("ALNOLPHE"); and the whole play, aligned word by word with the Internet Archive's OCR of the same scan, differs from
// it in its words only where the OCR misreads the print or the transcribers mended it. fr.wikisource's Louandre text of
// the play (1910) is not used: 58 of its 76 scan pages are not proofread.
//
// What is taken: the dedication "A MADAME" (Henriette d'Angleterre), with its salutation, its closing lines and
// Molière's signature as the print sets them, each on a line of its own; the preface; and the five acts, from
// Chrysalde's "Vous venez, dites-vous, pour lui donner la main?" to his "Et rendre grâce au ciel, qui fait tout pour
// le mieux.". Left out: Chasles's notice on the play with the title lines over it, his footnotes (the file's [106] to
// [154], with their anchors), the list of characters with its column of actors and the line on the setting, the "FIN
// DE L'ÉCOLE DES FEMMES" that closes the print, the transcribers' notes, and, as in the other plays of the catalog, the
// stage directions: those set as lines of their own ("Il frappe à sa porte."), the cast lines of the scene
// headings, and those after a speaker's name ("ARNOLPHE, à part.", "HORACE lit.").
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go; French spacing is set on every line and
// paragraph as it is read (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F before ; ! ? and a closing », and
// after «, U+00A0 before :). The print's small capitals are the transcription's capitals ("Mais, pour moi, MADAME, je
// vous avoue", the titles of the maxims Agnès reads), and its straight apostrophes stay. One erratum: the signature
// reads "J.-B.-P. MOLIÈRE." as on the scan (the transcription drops the second hyphen). The print marks with guillemets
// the lines its notes say were not spoken on the stage in Molière's day: the eight of Arnolphe's sermon in Act III
// ("«Vous enfiliez tout droit…" to "…cherche à faire curée;»") and the twenty of his monologue in Act IV ("»Et je serai
// la dupe…" to "…dans la même disgrâce!»"), each line after the first opening with », the second run with no « before
// it (UNSPOKEN). Those marks are the edition's apparatus, not quotations, and the notes that explain them go: so the
// 28 lines are given as Arnolphe speaks them, the marks taken out.
//
// Speakers: in capitals as the print heads them (ARNOLPHE, AGNÈS, HORACE, ALAIN, GEORGETTE, CHRYSALDE, ENRIQUE,
// ORONTE, LE NOTAIRE), "et" between the two who speak together (ALAIN et GEORGETTE), the direction after a name left
// out. An alexandrine shared by several speakers keeps each part on its speaker's line, without the indent the print
// gives the parts after the first. A speech that goes on after a stage direction ("Monsieur, nous nous por…." /
// "Dieu merci,") stays one speech.
//
// Passages: the play is in verse, each line on a line of its own. groupPlayLines (scripts/lib/chunker.mjs, bound to
// French) groups the lines of a scene, two to six of a speech or a short exchange of several, each speech opening with
// its speaker's name, and keeps going to the end of the speaker's sentence; a quotation it cuts is closed and reopened
// after the next passage's first speaker's name. Agnès's letter, which Horace reads in Act III, is the one passage of
// prose: a paragraph, cut at its sentences and clauses into pieces about a line of the source long (PLAY_LINE_MAX, as
// the English plays' prose). The title of the "Maximes du mariage" and the heading of each maxim, lines Agnès reads,
// end no sentence while the lines are grouped (HEADS), so that no passage ends on a heading. A passage that carries on
// the speech the one before it ends with names its speaker again; it records that name, what parted the two and the
// marks the cut added (speechSeams, scripts/lib/repeats.mjs), so that a merge of the two reads as one speech. The
// dedication and the preface are prose, grouped with groupBlocks (scripts/lib/sources/prose-verse.mjs), which keeps the
// dedication's lines set apart and reads every passage back against the text. Nothing is left out: the module throws
// if anything would be.
//
// Sections: "À Madame" (the dedication), "Préface", then one for each scene, cited as French cites a play, "Acte I,
// scène 1" to "Acte V, scène 10", with the print's numbering (seven scenes in Act I, six in Act II, five in Act III,
// nine in Act IV and ten in Act V).

import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { groupBlocks, proseBlock, verseBlock } from "../../lib/sources/prose-verse.mjs";

const ID = "l-ecole-des-femmes";
const TITLE = "L'École des femmes";
const GUTENBERG = 43535;
export const SHA256 = "d0bc0876c2127e733d090748e320fefdb60a8b2a710729c9f43ad6dea128bd49";

/** The headings the play's text runs between in the file: the dedication's, and the line that closes the print. */
const START = "A MADAME";
const END = "FIN DE L'ÉCOLE DES FEMMES";
/** The headings of the preface and of the list of characters, which ends the front matter. */
const PREFACE = "PRÉFACE";
const CAST = /^PERSONNAGES\s+ACTEURS$/;
/** The dedication and preface sections. */
export const DEDICATION = "À Madame";
export const PREFACE_LABEL = "Préface";
/** Chasles's footnotes in the play: their numbers in the file, every one of them cut with its anchor. */
const NOTES = { first: 107, last: 154 };
/** The acts as the print heads them, and how many scenes each has. */
const ACTS = [
  ["ACTE PREMIER", "I", 7],
  ["ACTE II", "II", 6],
  ["ACTE III", "III", 5],
  ["ACTE IV", "IV", 9],
  ["ACTE V", "V", 10],
];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
/** A scene heading, its cast line after the dash (which may run on to the next line). */
const SCENE = /^SCÈNE ([IVX]+)\.--/;
/** The speakers as the print heads them, and as each speech opens with them. */
const SPEAKERS = new Map([
  ["ALAIN ET GEORGETTE", "ALAIN et GEORGETTE"],
  ["LE NOTAIRE", "LE NOTAIRE"],
  ["ARNOLPHE", "ARNOLPHE"],
  ["AGNÈS", "AGNÈS"],
  ["HORACE", "HORACE"],
  ["ALAIN", "ALAIN"],
  ["GEORGETTE", "GEORGETTE"],
  ["CHRYSALDE", "CHRYSALDE"],
  ["ORONTE", "ORONTE"],
  ["ENRIQUE", "ENRIQUE"],
]);
/** A speaker's heading: the name, then its full stop, or a direction after a comma or a space ("HORACE lit."). */
const HEADING = new RegExp(`^(${[...SPEAKERS.keys()].join("|")})(?:\\.$|,? \\S)`);
/** The first words of Agnès's letter, the one block of prose in the play, set in the file's wrapped lines. */
const LETTER = "«Je veux vous écrire,";
/**
 * The lines Agnès reads that head the maxims (the book's title and each maxim's number): they end no sentence while
 * the scene is grouped, so that no passage ends on one.
 */
const HEADS = [
  "LES MAXIMES DU MARIAGE",
  "OU LES DEVOIRS DE LA FEMME MARIÉE",
  "AVEC SON EXERCICE JOURNALIER.",
  ...["PREMIÈRE", "DEUXIÈME", "TROISIÈME", "QUATRIÈME", "CINQUIÈME", "SIXIÈME", "SEPTIÈME", "HUITIÈME", "NEUVIÈME", "DIXIÈME", "ONZIÈME"].map((n) => `${n} MAXIME.`),
];
/** U+E040 (private use): a heading's full stop while its scene is grouped. */
const HEAD_STOP = "\uE040";
/** The transcription's readings the scan corrects: [as transcribed, as printed, times]. */
export const ERRATA = [["J.-B. P. MOLIÈRE.", "J.-B.-P. MOLIÈRE.", 1]];
/**
 * The runs of lines the print marks with guillemets as not spoken on the stage in Molière's day (Chasles's notes on
 * them, [127] and [139] in the file), by their first and last lines as transcribed and how many lines each has: the
 * marks are the edition's, and go (see the header).
 */
export const UNSPOKEN = [
  { first: "«Vous enfiliez tout droit, sans mon instruction,", last: "»De l'honneur féminin cherche à faire curée;»", lines: 8 },
  { first: "»Et je serai la dupe, en ma maturité,", last: "»Pour me trouver après dans la même disgrâce!»", lines: 20 },
];

/** The text as blocks of lines between blank lines: [{ at (1-based line in the play's text), lines }]. */
function blocksOf(lines) {
  const blocks = [];
  let block = null;
  lines.forEach((line, i) => {
    if (line.trim() === "") block = null;
    else if (block) block.lines.push(line);
    else blocks.push((block = { at: i + 1, lines: [line] }));
  });
  return blocks;
}

/** A line or paragraph as the corpus sets it: the italics' underscores out, French spacing set. */
const spaced = (text) => frenchSpacing(text.replaceAll("_", "").replace(/\s+/g, " ").trim());

/**
 * The play's text from the file: { dedication: blocks for groupBlocks, preface: paragraphs, scenes: [{ label,
 * speeches: [{ speaker, lines }] }] }. Throws on anything it does not expect, so that a changed file is read on purpose.
 */
export function readSchool(raw) {
  const all = raw.replace(/\r\n?/g, "\n").split("\n");
  const at = (heading) => {
    const found = all.flatMap((line, i) => (line.replace(/\[\d+\]/g, "").trim() === heading ? [i] : []));
    if (found.length !== 1) throw new Error(`${ID}: "${heading}" is found ${found.length} times`);
    return found[0];
  };
  const start = at(START);
  const end = at(END);
  // Chasles's footnotes: blocks that open with their number, each cut whole, and their anchors.
  const notes = [];
  const kept = [];
  for (const block of blocksOf(all.slice(start, end))) {
    const note = /^\[(\d+)\] /.exec(block.lines[0].trim());
    if (note) notes.push(Number(note[1]));
    else kept.push(block);
  }
  const wanted = Array.from({ length: NOTES.last - NOTES.first + 1 }, (_, i) => NOTES.first + i);
  if (notes.join() !== wanted.join()) throw new Error(`${ID}: the footnotes are ${notes.join(", ")}`);
  const anchors = [];
  for (const block of kept) {
    block.lines = block.lines.map((line) => line.replace(/\[(\d+)\]/g, (_, n) => (anchors.push(Number(n)), "")));
  }
  if (anchors.join() !== wanted.join()) throw new Error(`${ID}: the footnote anchors are ${anchors.join(", ")}`);
  let errata = 0;
  for (const block of kept) {
    block.lines = block.lines.map((line) => {
      let out = line;
      for (const [printed, read] of ERRATA.map(([p, r]) => [p, r])) {
        if (out.includes(printed)) {
          errata += 1;
          out = out.replace(printed, read);
        }
      }
      return out;
    });
  }
  if (errata !== ERRATA.reduce((sum, [, , times]) => sum + times, 0)) throw new Error(`${ID}: the errata are met ${errata} times`);
  for (const block of kept) {
    const text = block.lines.join("\n");
    if (/--|\[|\]|\{|\}|<|>/.test(text.replace(SCENE, ""))) throw new Error(`${ID}: markup at line ${block.at}: "${text.slice(0, 60)}"`);
    if ((text.match(/_/g) ?? []).length % 2) throw new Error(`${ID}: an unpaired underscore at line ${block.at}`);
  }

  // The dedication: its heading, the salutation, the letter, and the lines that close it.
  const trimmed = (block) => block.lines.map((line) => line.trim());
  let b = 0;
  if (trimmed(kept[b]).join() !== START) throw new Error(`${ID}: the dedication's heading`);
  b += 1;
  const dedication = [];
  for (; trimmed(kept[b])[0] !== PREFACE; b++) {
    const block = kept[b];
    const flush = block.lines.every((line) => /^\S/.test(line));
    const set = block.lines.every((line) => /^ {2}\S/.test(line));
    if (flush) dedication.push(proseBlock(spaced(block.lines.join(" ")), "\n"));
    else if (set) dedication.push(verseBlock(trimmed(block).map(spaced), "\n"));
    else throw new Error(`${ID}: a block of the dedication partly indented at line ${block.at}`);
  }
  if (dedication.map((block) => (block.verse ? "lines" : "prose")).join() !== "lines,prose,lines,lines,lines") {
    throw new Error(`${ID}: the dedication's blocks are ${dedication.map((block) => (block.verse ? "lines" : "prose")).join(", ")}`);
  }
  // The salutation, the letter, and its closing lines, the signature after them.
  const [salutation, letter, ...closing] = dedication;
  const dedicationBlocks = [salutation, letter, verseBlock(closing.map((block) => block.text), "\n")];
  // The preface: paragraphs set flush left, up to the list of characters.
  b += 1;
  const preface = [];
  for (; !CAST.test(trimmed(kept[b])[0]); b++) {
    const block = kept[b];
    if (!block.lines.every((line) => /^\S/.test(line))) throw new Error(`${ID}: an indented block in the preface at line ${block.at}`);
    preface.push(spaced(block.lines.join(" ")));
  }
  // The list of characters and the setting, up to the first act.
  for (; trimmed(kept[b])[0] !== ACTS[0][0]; b++) {
    if (!/^\s/.test(kept[b].lines[0])) throw new Error(`${ID}: the list of characters ends at line ${kept[b].at}`);
  }

  // The acts and their scenes.
  const scenes = [];
  let act = -1;
  let scene = null;
  let speech = null;
  const counts = ACTS.map(() => 0);
  let letters = 0;
  /** Agnès's letter, the one speech in prose, a paragraph on one line. */
  let prose = null;
  const headsMet = new Map(HEADS.map((head) => [head, 0]));
  /** The run of UNSPOKEN being read, and how many lines of each were read. */
  let run = null;
  const unspoken = UNSPOKEN.map(() => 0);
  /** A line with the marks the print sets on the lines not spoken on the stage taken out. */
  const unmarked = (line) => {
    const k = run ?? UNSPOKEN.findIndex(({ first }) => first === line);
    if (k < 0) return line;
    run = k;
    unspoken[k] += 1;
    if (!/^[«»]/.test(line)) throw new Error(`${ID}: a line without its guillemet in a run of lines not spoken: "${line}"`);
    if (line === UNSPOKEN[k].last) {
      run = null;
      return line.slice(1, -1);
    }
    return line.slice(1);
  };
  for (; b < kept.length; b++) {
    const block = kept[b];
    const lines = trimmed(block);
    const actAt = ACTS.findIndex(([heading]) => heading === lines[0]);
    if (actAt >= 0) {
      if (actAt !== act + 1 || lines.length !== 1) throw new Error(`${ID}: "${lines[0]}" out of order at line ${block.at}`);
      act = actAt;
      scene = speech = null;
      continue;
    }
    const sceneAt = SCENE.exec(block.lines[0]);
    if (sceneAt) {
      counts[act] += 1;
      if (sceneAt[1] !== ROMAN[counts[act] - 1]) throw new Error(`${ID}: ${ACTS[act][0]}, scène ${sceneAt[1]} out of order`);
      // A scene of one character, a monologue, heads no speech: its speaker is the one its heading names.
      const cast = block.lines.join(" ").slice(sceneAt[0].length).replace(/\s+/g, " ").replace(/\.$/, "").trim();
      scenes.push((scene = { label: `Acte ${ACTS[act][1]}, scène ${counts[act]}`, alone: SPEAKERS.get(cast) ?? null, speeches: [] }));
      speech = null;
      continue;
    }
    if (!scene) throw new Error(`${ID}: text outside a scene at line ${block.at}: "${lines[0]}"`);
    // A speaker's heading, with any direction after the name, which may run on to the next line ("…et le jetant" /
    // "par terre."); the speech's first lines may follow in the same block.
    let words = block.lines;
    const heading = HEADING.exec(lines[0]);
    if (heading) {
      let h = 0;
      while (h < lines.length - 1 && !lines[h].endsWith(".")) h += 1;
      scene.speeches.push((speech = { speaker: SPEAKERS.get(heading[1]), lines: [] }));
      words = block.lines.slice(h + 1);
      if (!words.length) continue;
    } else if (block.lines.every((line) => /^ {4}\S/.test(line))) {
      // A stage direction: a block indented four spaces.
      continue;
    }
    if (words.some((line) => /^ {4}\S/.test(line)) || words.some((line) => /^\S/.test(line))) {
      throw new Error(`${ID}: a block with a direction's indent among speech at line ${block.at}`);
    }
    if (!speech && scene.alone) scene.speeches.push((speech = { speaker: scene.alone, lines: [] }));
    if (!speech) throw new Error(`${ID}: ${scene.label} has words before its first speaker at line ${block.at}`);
    const said = words.map((line) => line.trim());
    if (said[0].startsWith(LETTER)) {
      letters += 1;
      prose = spaced(said.join(" "));
      speech.lines.push(prose);
      continue;
    }
    for (const line of said) {
      if (headsMet.has(line)) headsMet.set(line, headsMet.get(line) + 1);
      else if (!/\p{Ll}/u.test(line)) throw new Error(`${ID}: a line in capitals in ${scene.label}: "${line}"`);
      speech.lines.push(spaced(unmarked(line)));
    }
  }
  if (run !== null || unspoken.some((n, k) => n !== UNSPOKEN[k].lines)) throw new Error(`${ID}: the runs of lines not spoken have ${unspoken.join(", ")} lines`);
  counts.forEach((count, i) => {
    if (count !== ACTS[i][2]) throw new Error(`${ID}: ${ACTS[i][0]} has ${count} scenes, not ${ACTS[i][2]}`);
  });
  if (letters !== 1) throw new Error(`${ID}: Agnès's letter is found ${letters} times`);
  for (const [head, times] of headsMet) if (times !== 1) throw new Error(`${ID}: the heading "${head}" is found ${times} times`);
  for (const s of scenes) {
    if (!s.speeches.length || s.speeches.some((sp) => !sp.lines.length)) throw new Error(`${ID}: ${s.label} has a speech with no words`);
    // A line of verse is never wider than a line of prose, which groupPlayLines would cut as one.
    const wide = s.speeches.flatMap((sp) => sp.lines).filter((line) => line.length > PLAY_LINE_MAX && line !== prose);
    if (wide.length) throw new Error(`${ID}: a line of verse wider than ${PLAY_LINE_MAX} in ${s.label}: "${wide[0]}"`);
  }
  return { dedication: dedicationBlocks, preface, scenes };
}

/** One scene's units: its speeches grouped, each passage with what it keeps for a merge (speechSeams). */
function sceneUnits(scene, groupPlayLines) {
  const glued = scene.speeches.map(({ speaker, lines }) => ({ speaker, lines: lines.map((line) => (HEADS.includes(line) && line.endsWith(".") ? `${line.slice(0, -1)}${HEAD_STOP}` : line)) }));
  const passages = groupPlayLines(glued, { proseWidth: PLAY_LINE_MAX });
  const seams = speechSeams(passages, glued, { what: `${ID}: ${scene.label}` });
  return passages.map((passage, i) => ({ section: scene.label, text: passage.replaceAll(HEAD_STOP, "."), ...seams[i] }));
}

/** A prose section's units: its blocks grouped and read back (groupBlocks), each after the first parted by its seam. */
function proseUnits(label, blocks, helpers) {
  return groupBlocks(blocks, helpers, { what: `${ID}: ${label}`, commas: true }).map((unit, i) => ({
    section: label,
    ...unit,
    ...(i > 0 && unit.joinBefore === undefined ? { joinBefore: " " } : {}),
  }));
}

/** The work's units: the dedication, the preface, then the scenes. */
export function schoolUnits(raw, helpers) {
  const { dedication, preface, scenes } = readSchool(raw);
  return [
    ...proseUnits(DEDICATION, dedication, helpers),
    ...proseUnits(
      PREFACE_LABEL,
      preface.map((text, i) => proseBlock(text, i ? " " : "\n")),
      helpers,
    ),
    ...scenes.flatMap((scene) => sceneUnits(scene, helpers.groupPlayLines)),
  ];
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The School for Wives",
  language: "fr",
  author: "Molière",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1663",
  description:
    "Arnolphe, qui a fait élever Agnès dans l'ignorance pour l'épouser sans crainte, reçoit les confidences du jeune Horace, son rival, sans pouvoir empêcher leur amour, la comédie en cinq actes avec l'épître à Madame et la préface de Molière.",
  // Lines of verse stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => schoolUnits(text, helpers),
    },
  ],
};
