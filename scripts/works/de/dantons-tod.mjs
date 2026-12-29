// Dantons Tod, Georg Büchner (1813–1837): the drama of Danton's fall in the Terror of 1794, written in 1835 and first
// printed that year, cut by the censor and by its editors, as "Danton's Tod. Dramatische Bilder aus Frankreichs
// Schreckensherrschaft".
//
// Source: the Deutsches Textarchiv's double-keyed transcription buechner_werke_1879, read with scripts/works/de/
// _dta.mjs from its core corpus's Belletristik ZIP of 10 February 2026, which that helper pins by SHA-256; the TEI
// file's own digest is pinned here too (TEI_SHA256). The printing is "Georg Büchner's Sämmtliche Werke und
// handschriftlicher Nachlaß. Erste kritische Gesammt-Ausgabe", edited by Karl Emil Franzos, Frankfurt am Main, J. D.
// Sauerländer, 1879, in Fraktur (Staatsbibliothek zu Berlin); the play is its pp. 3–97. Edition: Franzos restored the
// text from Büchner's manuscript and the copies he corrected, putting back the ninety-odd places the first printing
// (1835) had cut or changed, and the second (Nachgelassene Schriften, 1850) had left; his is the closest to Büchner's
// own text of the editions in the public domain that can be had clean (the 1835 printing is in the DTA too, censored),
// and it keeps the play with Leonce und Lena and Woyzeck, read from the same volume. Franzos (died 1904) added nothing
// to the play but his notes, which are left out. Licence: the DTA's XML is CC BY-SA 4.0 and the text itself is in the
// public domain, so the DTA is credited (`credit`).
//
// Spelling: as printed, the typography normalised by _dta.mjs (ſ becomes s, a word broken at a line's end is joined).
// The transcription keys the print's quotation marks as straight double ones, and they are set as the print sets them,
// „ before a word and “ after it (germanQuotes), as the DTA keys them in Hauptmann's plays: „Hast du deinen Schild auf
// dem Schlachtfelde verloren …?“; so that a passage that cuts a quotation can close and reopen it. Its apostrophes stay
// as it keys them, ' ("lieg'").
//
// Corrections: the transcription, keyed twice by non-native speakers, reads Simon's "Vestalin" as "Bestalin" twice;
// ERRATA puts it right, read on the DTA's page image. The print's own slips stay ("Schwerdikampfe").
//
// Scope: the play, from Danton's "Sieh die hübsche Dame, wie artig sie die Karten dreht!" to the citizen's "Im Namen
// der Republik!" over Lucile, and the direction after it. Left out: the list of characters, and Franzos's "Zur
// Textkritik von „Danton's Tod“" after the play (with his introduction to the volume and everything else in it). Acts:
// Franzos prints the play in three acts, as Büchner's manuscript divides it, where the printings of 1835 and 1850 made
// four; the third begins with Julie's monologue. His headings spell the first two "Act" and the third "Akt".
//
// Stage directions: they stay, unlike the English and most Spanish plays of the catalog, since a speech often hands its
// next words to someone else in one ("(Es kommen Leute gelaufen:) Reißt sie auseinander, reißt sie auseinander!"), so
// that a line left without it would be heard from the wrong speaker. A direction set between speeches stands on a line
// of its own, without a speaker's name, and so do the directions after a speech's last words, which would otherwise
// open a passage under the speaker's name, unless the words end no sentence and the direction finishes it, and the
// three a speech holds without parentheses, set apart in the print ("Lacroix, Adelaide, Rosalie treten ein."), after
// which the speech goes on under its speaker's name. One that follows a speaker's name stays after it, as the print
// sets it ("JULIE (sich abwendend). Oh!"), where the cards set the name apart and leave the direction in the text; one
// inside a speech stays where it is, in its parentheses ("Aber (er deutet ihr auf Stirn und Augen) da, da"); a song's
// lines keep their lines, and a direction after them starts a line of its own. A direction inside a speech is never
// cut, so that no passage opens in the middle of one under the speaker's name. A speech that is a direction alone shows
// as it is: the cards set a name apart only before a direction followed by words.
//
// Speakers: in capitals, as the cards read them, and as the print names them ("Eine Dame" first, then "Dame"); the
// "und" between two who speak together stays in lower case, as the cards read it. The print shortens one name with a
// full stop, which the cards cannot take inside a name: "St. Just", written out as SAINT JUST (SPEAKER_FIXES).
//
// Passages: the play is prose but for a few songs and the lines Simon declaims as verse, which the transcription keys
// as a paragraph and which keep their lines here (VERSE). Each speech is one paragraph of the print, which
// groupPlayLines (scripts/lib/chunker.mjs, bound to German) cuts at its sentences and clauses into pieces about a line
// of the source long (PLAY_LINE_MAX, as the English plays' prose) and groups as it groups the lines of a scene, two to
// six of them or a short exchange of several speeches, each speech opening with its speaker's name; a passage keeps
// going to the end of the speaker's sentence. A direction between speeches is grouped as a speech of DIRECTION's, a
// name that is taken out again; a direction after a speaker's name opens the speech's first line, behind AFTER_NAME,
// which sets it after the name where groupPlayLines put a full stop, and it is held to the words after it so that no
// passage ends between them; the blanks of a direction inside a speech are KEEP while it is grouped, so that it is not
// cut. Nothing is left out.
//
// Sections: one for each scene. Franzos heads a scene with its place alone ("Eine Gasse."), and an act may come back to
// one ("Ein Zimmer." five times in the second), so a scene is labelled with its act as the print heads it, its number
// in the act, which the print does not give, with Franzos's word "Scene", and its place: "Erster Act, 1. Scene" (the
// first scene has no heading), "Erster Act, 2. Scene: Eine Gasse" to "Dritter Akt, 9. Scene: Der Revolutions-Platz".

import { endsComplete } from "../../lib/corpus-rules.mjs";
import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { dtaTei, plain, sections, teiDocument } from "./_dta.mjs";

const ID = "dantons-tod";
const DIR_NAME = "buechner_werke_1879";
const TEI_SHA256 = "1e54028c886a4eef69662574b223da53be4c95c8c83812a47631dcb08bc535f6";
/**
 * The share of passages that may end inside a sentence (check-book's --cut-limit, the corpus tests' limit for this
 * work): two scenes end on a direction the print gives no stop, "(Ab)" and "(Sie gehen ab)", and the Convent's
 * decree Fouquier reads out is one sentence too long for a card, cut at a comma: 3 of 517 passages (0.58%).
 */
export const CUT_LIMIT = 0.006;
/**
 * The opening words of the speeches the print sets as verse, each line a line of its own, which the transcription
 * keys as paragraphs: Simon's mock-tragic lines in Act I, Scene 2 (p. 10). His other speeches there are set as prose.
 */
const VERSE = ["So reiß ich von den Schultern dein Gewand."];
/** The acts as the print heads them, and the scenes in each. */
const ACTS = [
  ["Erster Act", 6],
  ["Zweiter Act", 17],
  ["Dritter Akt", 9],
];
/**
 * U+E011 (private use): the speaker of a direction between speeches while a scene is grouped, so that
 * groupPlayLines sets it on a line of its own; it names nobody, and goes again with the full stop and the space
 * groupPlayLines puts after it.
 */
const DIRECTION = "\uE011";
/**
 * U+E012 (private use): opens a speech's first line where the print sets a direction after the speaker's name, so
 * that the full stop and space groupPlayLines puts after the name become the space the print has there.
 */
const AFTER_NAME = "\uE012";
/**
 * Speaker headings the print shortens or misspells, by the DTA's speaker id and the heading as printed (without its
 * final stop), each with how many times it occurs: written out, or spelt as the play names the character elsewhere.
 */
const SPEAKER_FIXES = {
  "ST|St. Just": ["Saint Just", 23],
};

/**
 * The transcription's misreadings, each read on the DTA's own page image: [as keyed, as printed, how often]. Found by
 * looking for the words of the play that are rare in the DTA's whole core corpus and one letter Fraktur sets alike
 * from a common one, and by comparing the play word by word with the first printing of 1835 (the DTA's
 * buechner_danton_1835), whose readings that differ only by a letter or two were read on the 1879 page; where the page
 * has what the transcription has (the print's own "Schwerdikampfe", "Sublimatpide", "durft'"), it stays. The pages
 * read whole against the transcription (pp. 5, 6, 10, 11, 34, 37, 66 and 81) held no other.
 */
export const ERRATA = [
  // Simon's "Vestalin", whose Fraktur V the transcription reads as B, twice on p. 10.
  ["Du Bestalin!", "Du Vestalin!", 1],
  ["Ich eine Bestalin?", "Ich eine Vestalin?", 1],
];

/**
 * ERRATA applied to the transcription's blocks (`block`), each counted, and `check`, which throws unless each was found
 * as often as it says.
 */
function amender() {
  const used = new Map();
  const fix = (text) =>
    ERRATA.reduce((out, [wrong, right]) => {
      const n = out.split(wrong).length - 1;
      if (n) used.set(wrong, (used.get(wrong) ?? 0) + n);
      return out.replaceAll(wrong, right);
    }, text);
  const block = (b) => ({
    ...b,
    ...(b.text !== undefined && { text: fix(b.text) }),
    ...(b.lines && { lines: b.lines.map(fix) }),
    ...(b.parts && { parts: b.parts.map(block) }),
  });
  const check = () => {
    for (const [wrong, , times] of ERRATA) if ((used.get(wrong) ?? 0) !== times) throw new Error(`${ID}: the erratum "${wrong}" is found ${used.get(wrong) ?? 0} times, not ${times}`);
  };
  return { block, check };
}

/** The TEI file, pinned. */
export async function loadTei() {
  return pinned(await dtaTei("kernBelletristik", DIR_NAME), TEI_SHA256, `${ID}: ${DIR_NAME}`);
}

/** A speaker's heading as the cards read it: in capitals (ß as SS), an "und" between two names in lower case. */
export const speakerName = (printed) =>
  printed
    .split(" und ")
    .map((name) => name.toUpperCase())
    .join(" und ");

/** A direction inside a line keeps the parentheses the print gives it, and has them (one lacks only the opening one). */
function inlineStage(text) {
  if (parenthesised(text)) return text;
  throw new Error(`${ID}: a direction inside a line without parentheses: "${text}"`);
}

/**
 * A speech's parts as the lines of groupPlayLines: its text and the directions inside it run on as one paragraph,
 * a new paragraph of text starts a line, each line of a song is a line, and a direction after a song starts a line. A direction after the speaker's name opens the first line, behind AFTER_NAME. Each direction is kept whole
 * (`whole`), so that no passage opens inside it under the speaker's name.
 */
function speechLines(parts) {
  const lines = [];
  let prose = null;
  let last = null;
  const flush = () => {
    if (prose !== null) lines.push(prose);
    prose = null;
  };
  parts.forEach((part, i) => {
    if (part.kind === "lg") {
      flush();
      const [first, ...rest] = part.lines;
      // A song after the direction that follows the name: its first line goes on the name's line, as verse does.
      if (i === 1 && parts[0].kind === "stage") lines[lines.length - 1] += `${KEEP}${first}`;
      else lines.push(first);
      lines.push(...rest);
    } else {
      const words = part.kind === "stage" ? whole(part.text) : keepAsides(part.text);
      const text = i === 0 && part.kind === "stage" ? `${AFTER_NAME}${words}` : words;
      if (part.kind === "p" && last === "p") flush();
      if (last === "lg") flush();
      // The direction after the speaker's name stays with the words after it, so that no passage ends between them.
      prose = prose === null ? text : `${prose}${i === 1 && parts[0].kind === "stage" ? KEEP : " "}${text}`;
      if (i === 0 && part.kind === "stage" && parts[1]?.kind === "lg") flush();
    }
    last = part.kind;
  });
  flush();
  return lines.map(tidy);
}

/**
 * U+E013 (private use): the blanks of a direction inside a speech while a scene is grouped, so that groupPlayLines
 * does not cut it at a sentence or a comma, which would open the next passage inside it under the speaker's name
 * ("LUCILE. Nach einer Pause erhebt sie sich.)"). They are blanks again after.
 */
const KEEP = "\uE013";
/**
 * The longest direction kept whole; a longer one would not fit on a card, and would stand between the two halves of
 * its speech as a direction of its own (the longest inside a speech here has 110 characters).
 */
const LONG = 560;
const whole = (text) => text.replace(/ /g, KEEP);
/** The parenthesised asides of a paragraph, kept whole as directions are. */
const keepAsides = (text) => text.replace(/\([^()]*\)/g, (aside) => (aside.length <= LONG ? whole(aside) : aside));

/** The blank an inline direction leaves before the mark after it ("aber (mit Würde) , Wozzeck") goes. */
const tidy = (line) => line.replace(/\) (?=[,;:])/g, ")");

/**
 * The transcription's straight double quotation marks as the print's „ and “: a mark before a word, at the start or
 * after a blank or an opening bracket, opens; one after a word or a mark, before a blank, a mark or the end, closes.
 * Any other would be a guess, and throws.
 */
export function germanQuotes(text) {
  return text.replace(/"/g, (mark, i) => {
    const before = text[i - 1];
    const after = text[i + 1];
    const opens = (i === 0 || /[\s([]/.test(before)) && after !== undefined && !/\s/.test(after);
    const closes = i > 0 && !/\s/.test(before) && (after === undefined || /[\s.,;:!?)\]—–'-]/.test(after));
    if (opens === closes) throw new Error(`${ID}: a quotation mark that neither opens nor closes: "${text.slice(Math.max(0, i - 30), i + 30)}"`);
    return opens ? "„" : "“";
  });
}

/** A block of the transcription with its quotation marks set as the print sets them (germanQuotes). */
const quoted = (block) => ({
  ...block,
  ...(block.text !== undefined && { text: germanQuotes(block.text) }),
  ...(block.lines && { lines: block.lines.map(germanQuotes) }),
  ...(block.parts && { parts: block.parts.map(quoted) }),
});

/** A direction in parentheses, or closing them (the print leaves out the opening one twice). */
const parenthesised = (text) => /^\(/.test(text) || /\)[.,;:!?]?$/.test(text);

/**
 * A speech's parts as speeches: a direction inside it that is longer than LONG, or that the print sets apart without
 * parentheses ("Lacroix, Adelaide, Rosalie treten ein."), stands as a direction of its own between the parts before
 * and after it, which keep the speaker's name; and the directions after its last words stand on a line of their own,
 * so that a passage they open does not set them under the speaker's name.
 */
function splitSpeech(speaker, parts) {
  const out = [];
  let run = [];
  const flush = () => {
    if (run.length) out.push({ speaker, lines: speechLines(run) });
    run = [];
  };
  const lastWords = parts.findLastIndex((part) => part.kind !== "stage");
  // Words that end no sentence run on into the direction after them, which the print sets to finish them.
  const ended = lastWords >= 0 && endsComplete(parts[lastWords].text ?? parts[lastWords].lines.at(-1), "de");
  const trailing = ended ? parts.slice(lastWords + 1) : [];
  for (const part of parts.slice(0, parts.length - trailing.length)) {
    if (part.kind === "stage" && (part.text.length > LONG || !parenthesised(part.text))) {
      flush();
      out.push({ speaker: DIRECTION, lines: [tidy(part.text)] });
    } else run.push(part);
  }
  flush();
  if (trailing.length) out.push({ speaker: DIRECTION, lines: [tidy(trailing.map((part) => part.text).join(" "))] });
  return out;
}

/**
 * The play: { scenes: [{ label, speeches: [{ speaker, lines }] }] }, a direction between speeches a speech of
 * DIRECTION's. Throws on anything it does not expect, and unless every fix of SPEAKER_FIXES is used as often as it
 * says.
 */
export function parsePlay(xml) {
  // A speech the print sets as verse in lines of their own, which the transcription keys as a paragraph.
  const lineBreaks = (node) => (node.name === "p" && VERSE.some((start) => plain(node).startsWith(start)) ? "keep" : "space");
  const doc = teiDocument(xml, { inlineStage, lineBreaks });
  const fixes = new Map();
  const amend = amender();
  let verse = 0;
  const scenes = [];
  const counts = new Map();
  for (const section of sections(doc.body)) {
    const [head, place, ...rest] = section.path.map((h) => h.replace(/\.$/, ""));
    const act = ACTS.find(([name]) => name === head);
    if (!act) continue;
    if (rest.length) throw new Error(`${ID}: a section headed "${section.path.join(" / ")}"`);
    const n = (counts.get(head) ?? 0) + 1;
    counts.set(head, n);
    const scene = { label: `${head}, ${n}. Scene${place ? `: ${place}` : ""}`, speeches: [] };
    scenes.push(scene);
    for (const block of section.blocks.map((b) => quoted(amend.block(b)))) {
      if (block.kind === "stage") {
        scene.speeches.push({ speaker: DIRECTION, lines: [tidy(block.text)] });
        continue;
      }
      if (block.kind !== "sp") throw new Error(`${ID}: ${scene.label} has a ${block.kind} block: ${JSON.stringify(block).slice(0, 80)}`);
      const printed = block.speaker?.replace(/[.,]$/, "");
      if (!printed || block.who.length !== 1) throw new Error(`${ID}: a speech with no speaker or several ids: ${JSON.stringify(block).slice(0, 80)}`);
      const key = `${block.who[0]}|${printed}`;
      if (SPEAKER_FIXES[key]) fixes.set(key, (fixes.get(key) ?? 0) + 1);
      // A paragraph the print sets as verse (VERSE) keeps its lines.
      const parts = block.parts.map((part) => (part.kind === "p" && part.text.includes("\n") ? (verse++, { kind: "lg", lines: part.text.split("\n") }) : part));
      scene.speeches.push(...splitSpeech(speakerName(SPEAKER_FIXES[key]?.[0] ?? printed), parts));
    }
  }
  for (const [key, [, times]] of Object.entries(SPEAKER_FIXES)) {
    if (fixes.get(key) !== times) throw new Error(`${ID}: the heading ${key} occurs ${fixes.get(key) ?? 0} times, not ${times}`);
  }
  for (const [name, count] of ACTS) if (counts.get(name) !== count) throw new Error(`${ID}: ${name} has ${counts.get(name) ?? 0} scenes, not ${count}`);
  // The acts come in order, each once.
  const order = scenes.map((s) => ACTS.findIndex(([name]) => s.label.startsWith(`${name},`)));
  if (order.some((a, i) => i > 0 && a < order[i - 1])) throw new Error(`${ID}: the acts are out of order`);
  amend.check();
  if (verse !== VERSE.length) throw new Error(`${ID}: ${verse} speeches set as verse, not ${VERSE.length}`);
  return { scenes };
}

/** A grouped passage: the name of DIRECTION taken out, and a direction after a speaker's name set as the print sets it. */
function rendered(passage) {
  const text = passage.replaceAll(`${DIRECTION}. `, "").replaceAll(`. ${AFTER_NAME}`, " ").replaceAll(KEEP, " ");
  if (/[\uE011-\uE013]/.test(text)) throw new Error(`${ID}: a mark is left in "${text.slice(0, 60)}"`);
  return text;
}

/**
 * What a passage keeps for a later merge (speechSeams in scripts/lib/repeats.mjs), as it is rendered: the speaker's name
 * a passage that carries on a speech repeats, which a direction between speeches (DIRECTION) does not have once its
 * name is taken out, and the marks the cut added.
 */
function renderedSeam({ speaker, ...seam }) {
  if (/[\uE011-\uE013]/.test(`${seam.opens ?? ""}${seam.closes ?? ""}`)) throw new Error(`${ID}: a mark in a seam: ${JSON.stringify(seam)}`);
  return { ...seam, ...(speaker && speaker !== `${DIRECTION}. ` ? { speaker } : {}) };
}

export default {
  id: ID,
  title: "Dantons Tod",
  englishTitle: "Danton's Death",
  language: "de",
  author: "Georg Büchner",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  // First printed in 1835, censored; the text is Franzos's of 1879.
  yearLabel: "1835 / 1879",
  description: "Von Danton zu Julies Füßen neben dem Spieltisch bis zu Luciles „Es lebe der König!“ an der Guillotine, das Drama der Schreckensherrschaft in den drei Akten der Ausgabe von Karl Emil Franzos.",
  // Lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DIR_NAME}` },
  books: [
    {
      title: "Dantons Tod",
      load: () => loadTei(),
      units: (xml, { groupPlayLines }) =>
        parsePlay(xml).scenes.flatMap((scene) => {
          const passages = groupPlayLines(scene.speeches, { proseWidth: PLAY_LINE_MAX });
          const seams = speechSeams(passages, scene.speeches, { what: `${ID}: ${scene.label}` });
          return passages.map((text, i) => ({ section: scene.label, text: rendered(text), ...renderedSeam(seams[i]) }));
        }),
    },
  ],
};
