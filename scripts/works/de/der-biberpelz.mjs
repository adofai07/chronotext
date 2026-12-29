// Der Biberpelz, Gerhart Hauptmann (1862–1946): "Eine Diebskomödie" in four acts, the Berlin washerwoman Frau Wolff
// against the Prussian Amtsvorsteher von Wehrhahn.
//
// Source: the Deutsches Textarchiv's double-keyed transcription hauptmann_biberpelz_1893, read with scripts/works/de/
// _dta.mjs from its core corpus's Belletristik ZIP of 10 February 2026, which that helper pins by SHA-256; the TEI
// file's own digest is pinned here too (TEI_SHA256). The printing is the first edition: "Der Biberpelz. Eine
// Diebskomödie", Berlin, S. Fischer, 1893, 104 pages, in Fraktur (Zentral- und Landesbibliothek Berlin). Edition: the
// only clean transcription, and the play's first printing, which it has no editor; whether Hauptmann revised it later
// has not been looked into. Licence: the DTA's XML is CC BY-SA 4.0 and the text itself is in the public domain
// (Hauptmann died in 1946, and the play was printed in 1893), so the DTA is credited (`credit`).
//
// Spelling: as printed, the typography normalised by _dta.mjs (ſ becomes s, a word broken at a line's end is joined;
// the print's "ꝛc." for etc. stays). The Berlin dialect is the print's, its J for g among it ("Jleich"). Fraktur prints
// I and J with one capital letter, which the transcription keys as I but once ("Jmmer beweg Dich"): a J before a
// consonant becomes I, as German writes it, but before l and r, where it is the dialect's G (frakturI with `jForG`,
// scripts/works/de/_fraktur-i.mjs).
//
// Corrections: the transcription, keyed twice by non-native speakers, runs together two words the print sets close in a
// crowded line, which ERRATA parts, read on the DTA's page image; no other misreading was found. The print's own slips
// stay ("Herr Kriegr", "dnn"), but for the speakers' headings (below).
//
// Scope: the four acts, from Frau Wolff's "Adelheid! Adelheid!" outside the locked door to her "Da wees ich nu nich
// ...". Left out: the title page, the publisher's list, "Den Bühnen gegenüber Manuscript.", the list of characters with
// the lines after it on where and when the play takes place ("Ort des Geschehens irgendwo um Berlin. Zeit:
// Septennatskampf."), and the printer's line.
//
// Stage directions: they stay, unlike the English and most Spanish plays of the catalog. Hauptmann's directions carry
// the play: each act opens with a long description of the room and the people in it, the thefts happen in them, and a
// speech often hands its next words to someone else in one ("Leontine (… sagt flüchtig: „’N Abend“ und wischt an ihm
// vorüber hinaus)."). A direction set between speeches stands on a line of its own, without a speaker's name, and so do
// the directions after a speech's last words, which would otherwise open a passage under the speaker's name, unless the
// words end no sentence and the direction finishes it. One that follows a speaker's name stays after it, as the print
// sets it ("FRAU WOLFF (unsichtbar, von außen). Adelheid! Adelheid!"), where the cards set the name apart and leave the
// direction in the text; one inside a speech stays where it is, in its parentheses, the speech running on around it as
// in the print; a song's lines keep their lines, and a direction after them starts a line of its own. A direction
// inside a speech is never cut, so that no passage opens in the middle of one under the speaker's name (none is too
// long for a card, LONG). A speech that is a direction alone shows as it is: the cards set a name apart only before a
// direction followed by words.
//
// Speakers: in capitals, as the cards read them, and as the print names them; ß becomes SS, and the "und" between two
// who speak together stays in lower case, as the cards read it. Six headings misspell a name or give a character
// another than the headings give everywhere else, which the DTA's speaker ids confirm are the same character: "Frau
// Woff." and "Frau Wolffen." among 330 "Frau Wolff.", "Wehrhahm." and "Wehrhan." among 217 "Wehrhahn.", "Mitteldorff"
// among 32 "Mitteldorf", and "Julian." among 65 "Julius."; they are set as the headings name them (SPEAKER_FIXES). The
// dialogue's own "die Wolffen" and "Julian", what Frau Wolff calls her husband, stay in the dialogue. "Adelheid’s
// (Stimme herein)." and "Adelheid’s Stimme." stay as printed.
//
// Passages: the play is prose but for a song, whose lines keep their lines. Each speech is one paragraph of the print,
// which groupPlayLines (scripts/lib/chunker.mjs, bound to German) cuts at its sentences and clauses into pieces about a
// line of the source long (PLAY_LINE_MAX, as the English plays' prose) and groups as it groups the lines of a scene,
// two to six of them or a short exchange of several speeches, each speech opening with its speaker's name; a passage
// keeps going to the end of the speaker's sentence. A direction between speeches is grouped as a speech of DIRECTION's,
// a name that is taken out again; a direction after a speaker's name opens the speech's first line, behind AFTER_NAME,
// which sets it after the name where groupPlayLines put a full stop, and it is held to the words after it so that no
// passage ends between them; the blanks of a direction inside a speech are KEEP while it is grouped, so that it is not
// cut. Nothing is left out.
//
// Sections: the acts as the print heads them, "Erster Akt" to "Vierter Akt".

import { endsComplete } from "../../lib/corpus-rules.mjs";
import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { frakturIScene } from "./_fraktur-i.mjs";
import { dtaTei, sections, teiDocument } from "./_dta.mjs";

const ID = "der-biberpelz";
const DIR_NAME = "hauptmann_biberpelz_1893";
const TEI_SHA256 = "2022d9b37d3cd27cf4c98fb4960e820317652ac9fbe2bed4f5c7d62a8dc2d1a1";
const ACTS = ["Erster Akt", "Zweiter Akt", "Dritter Akt", "Vierter Akt"];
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
  "WOLFF|Frau Woff": ["Frau Wolff", 1],
  "WOLFF|Frau Wolffen": ["Frau Wolff", 1],
  "WEH|Wehrhahm": ["Wehrhahn", 1],
  "WEH|Wehrhan": ["Wehrhahn", 1],
  "MIT|Mitteldorff": ["Mitteldorf", 1],
  "JUL|Julian": ["Julius", 1],
};

/**
 * The transcription's misreadings, each read on the DTA's own page image: [as keyed, as printed, how often]. Found by
 * looking for the words of the play that are rare in the DTA's whole core corpus and one letter Fraktur sets alike
 * from a common one, and for words run together; where the page has what the transcription has (the print's own
 * slips: "Kriegr", "dnn"; Philipp's "Darten" and "desund", the Berlin "Bochen" and "jut"), it stays. The page read
 * whole against the transcription (p. 24) held no other.
 */
export const ERRATA = [
  // Words the print sets close in a crowded line, which the transcription runs together.
  ["Siekann sich mal morgen bei mir melden", "Sie kann sich mal morgen bei mir melden", 1],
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

/** A direction inside a line keeps the parentheses the print gives it; one without them would be a misreading. */
function inlineStage(text) {
  if (/^\(/.test(text) || /\)[.,;:!?]?$/.test(text)) return text;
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
 * ("MITTELDORF. Sein Gesicht …"). They are blanks again after.
 */
const KEEP = "\uE013";
/**
 * The longest direction kept whole; a longer one would not fit on a card, and would stand between the two halves of
 * its speech as a direction of its own (the longest inside a speech here has 257 characters).
 */
const LONG = 560;
const whole = (text) => text.replace(/ /g, KEEP);
/** The parenthesised asides of a paragraph, kept whole as directions are. */
const keepAsides = (text) => text.replace(/\([^()]*\)/g, (aside) => (aside.length <= LONG ? whole(aside) : aside));

/** The blank an inline direction leaves before the mark after it ("aber (mit Würde) , Wozzeck") goes. */
const tidy = (line) => line.replace(/\) (?=[,;:])/g, ")");

/**
 * A speech's parts as speeches: a direction longer than LONG inside it stands as a direction of its own between
 * the parts before and after it, which keep the speaker's name; and the directions after its last words stand on a
 * line of their own, so that a passage they open does not set them under the speaker's name.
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
    if (part.kind === "stage" && part.text.length > LONG) {
      flush();
      out.push({ speaker: DIRECTION, lines: [tidy(part.text)] });
    } else run.push(part);
  }
  flush();
  if (trailing.length) out.push({ speaker: DIRECTION, lines: [tidy(trailing.map((part) => part.text).join(" "))] });
  return out;
}

/**
 * The play: { acts: [{ label, speeches: [{ speaker, lines }] }] }, a direction between speeches a
 * speech of DIRECTION's. Throws on anything it does not expect, and unless every fix of SPEAKER_FIXES is used as often
 * as it says.
 */
export function parsePlay(xml) {
  const doc = teiDocument(xml, { inlineStage });
  const fixes = new Map();
  const amend = amender();
  const acts = [];
  for (const section of sections(doc.body)) {
    const label = section.path.at(-1)?.replace(/\.$/, "");
    if (!ACTS.includes(label)) throw new Error(`${ID}: a section headed "${section.path.join(" / ")}"`);
    if (acts.at(-1)?.label !== label) acts.push({ label, speeches: [] });
    const act = acts.at(-1);
    for (const block of section.blocks.map(amend.block)) {
      if (block.kind === "cast") continue;
      if (block.kind === "stage") {
        act.speeches.push({ speaker: DIRECTION, lines: [tidy(block.text)] });
        continue;
      }
      if (block.kind !== "sp") throw new Error(`${ID}: ${label} has a ${block.kind} block: ${JSON.stringify(block).slice(0, 80)}`);
      const parts = block.parts;
      const printed = block.speaker?.replace(/[.,]$/, "");
      if (!printed || block.who.length !== 1) throw new Error(`${ID}: a speech with no speaker or several ids: ${JSON.stringify(block).slice(0, 80)}`);
      const key = `${block.who[0]}|${printed}`;
      if (SPEAKER_FIXES[key]) fixes.set(key, (fixes.get(key) ?? 0) + 1);
      act.speeches.push(...splitSpeech(speakerName(SPEAKER_FIXES[key]?.[0] ?? printed), parts));
    }
  }
  for (const [key, [, times]] of Object.entries(SPEAKER_FIXES)) {
    if (fixes.get(key) !== times) throw new Error(`${ID}: the heading ${key} occurs ${fixes.get(key) ?? 0} times, not ${times}`);
  }
  if (acts.map((a) => a.label).join("|") !== ACTS.join("|")) throw new Error(`${ID}: the acts are ${acts.map((a) => a.label).join(", ")}`);
  amend.check();
  return { acts };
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
  title: "Der Biberpelz",
  englishTitle: "The Beaver Coat",
  language: "de",
  author: "Gerhart Hauptmann",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1893",
  description: "Von der Winternacht, in der die Waschfrau Wolff mit einem Rehbock im Sack heimkommt, bis zu Amtsvorsteher von Wehrhahns Urteil, sie sei eine ehrliche Haut, die Diebskomödie in ihren vier Akten.",
  // Lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DIR_NAME}` },
  books: [
    {
      title: "Der Biberpelz",
      load: () => loadTei(),
      units: (xml, { groupPlayLines }) =>
        parsePlay(xml).acts.map((act) => frakturIScene(act, { jForG: true })).flatMap((act) => {
          const passages = groupPlayLines(act.speeches, { proseWidth: PLAY_LINE_MAX });
          const seams = speechSeams(passages, act.speeches, { what: `${ID}: ${act.label}` });
          return passages.map((text, i) => ({ section: act.label, text: rendered(text), ...renderedSeam(seams[i]) }));
        }),
    },
  ],
};
