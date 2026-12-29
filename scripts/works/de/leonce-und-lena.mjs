// Leonce und Lena, Georg Büchner (1813–1837): the comedy of the bored prince of Popo and the princess of Pipi, written
// in 1836 for a competition of the publisher Cotta, first printed in part in 1838 and whole in Büchner's Nachgelassene
// Schriften (1850).
//
// Source: the Deutsches Textarchiv's double-keyed transcription buechner_werke_1879, read with scripts/works/de/
// _dta.mjs from its core corpus's Belletristik ZIP of 10 February 2026, which that helper pins by SHA-256; the TEI
// file's own digest is pinned here too (TEI_SHA256). The printing is "Georg Büchner's Sämmtliche Werke und
// handschriftlicher Nachlaß. Erste kritische Gesammt-Ausgabe", edited by Karl Emil Franzos, Frankfurt am Main, J. D.
// Sauerländer, 1879, in Fraktur (Staatsbibliothek zu Berlin), where the play follows Dantons Tod. Edition: Büchner's
// manuscript is mostly lost; Franzos's text is the 1850 printing's with the scenes and readings he took from the
// manuscript fragments he had (the second scene of the first act, with the two policemen, among them), the fullest
// text in the public domain that can be had clean, and it keeps the play with Dantons Tod and Woyzeck, read from the
// same volume. Franzos (died 1904) added nothing to the play but his notes, which are left out. Licence: the DTA's
// XML is CC BY-SA 4.0 and the text itself is in the public domain, so the DTA is credited (`credit`).
//
// Spelling: as printed, the typography normalised by _dta.mjs (ſ becomes s, a word broken at a line's end is joined).
// The transcription keys the print's quotation marks as straight double ones, and they are set as the print sets
// them, „ before a word and “ after it (germanQuotes), as the DTA keys them in other plays, so that a passage that
// cuts a quotation can close and reopen it; its apostrophes stay as it keys them, ' ("wär'"). The print's own
// readings stay, its slips among them: a direction lacks its opening parenthesis ("Lena lehnt sich an und schüttelt
// den Kopf.)", which is held to the words before it so that no passage opens on it under Leonce's name), and Valerio
// asks for "eine kommende Religion", where later editions read "kommode".
//
// Corrections: the transcription, keyed twice by non-native speakers, goes wrong six times on the play's first two
// pages ("mein Herr" for "Mein Herr", "Mirt", "Könchen") and leaves out a full stop later; ERRATA puts them right,
// each read on the DTA's page image.
//
// Scope: Büchner's Vorrede (Alfieri: „E la Fama?“ Gozzi: „E la Fame?“), the mottos he sets over the first two acts
// (from Wie es euch gefällt and from Chamisso), and the three acts, from Leonce's "Mein Herr, was wollen Sie von mir?"
// to Valerio's "…und um eine kommende Religion!". Left out: the list of characters, and Franzos's "Zur Textkritik von
// „Leonce und Lena“" after the play (with his introduction to the volume and everything else in it).
//
// Stage directions: they stay, unlike the English and most Spanish plays of the catalog, since a speech often hands
// its next words to someone else in one, so that a line left without it would be heard from the wrong speaker, and
// each scene opens with its place ("Ein Garten.") in one. A direction set between speeches stands on a line of its
// own, without a speaker's name, and so do the directions after a speech's last words, which would otherwise open a
// passage under the speaker's name, unless the words end no sentence and the direction finishes it, and the four a
// speech holds without parentheses, set apart in the print ("König Peter. Der Staatsrath."), after which the speech
// goes on under its speaker's name. One that follows a speaker's name stays after it, as the print sets it ("LEONCE
// (allein, streckt sich auf der Bank aus). Die Bienen sitzen so träge an den Blumen …"), where the cards set the name
// apart and leave the direction in the text; one inside a speech stays where it is, in its parentheses; a song's
// lines keep their lines, and a direction after them starts a line of its own. A direction inside a speech is never
// cut, so that no passage opens in the middle of one under the speaker's name. A speech that is a direction alone
// shows as it is: the cards set a name apart only before a direction followed by words.
//
// Speakers: in capitals, as the cards read them, and as the print names them ("König Peter" in the list of
// characters, "Peter" in the headings); the "und" between two who speak together stays in lower case (LENA und
// LEONCE), as the cards read it. The print shortens the two policemen to "Erster P." and "Zweiter P." after naming
// them once in full, and the cards cannot take a full stop inside a name: they are written out as ERSTER POLIZEIDIENER
// and ZWEITER POLIZEIDIENER (SPEAKER_FIXES). The Vorrede's two names are the print's, with its colons, as plain text.
//
// Passages: the play is prose but for its songs and verses. Each speech is one paragraph of the print, which
// groupPlayLines (scripts/lib/chunker.mjs, bound to German) cuts at its sentences and clauses into pieces about a line
// of the source long (PLAY_LINE_MAX, as the English plays' prose) and groups as it groups the lines of a scene, two to
// six of them or a short exchange of several speeches, each speech opening with its speaker's name; a passage keeps
// going to the end of the speaker's sentence. A direction between speeches, the Vorrede and the mottos are grouped as
// speeches of DIRECTION's, a name that is taken out again; a direction after a speaker's name opens the speech's
// first line, behind AFTER_NAME, which sets it after the name where groupPlayLines put a full stop, and it is held to
// the words after it so that no passage ends between them; the blanks of a direction inside a speech are KEEP while
// it is grouped, so that it is not cut. Nothing is left out.
//
// Sections: "Vorrede", each act's motto under the act as the print heads it ("Erster Akt", "Zweiter Akt"), and each
// scene under its act and its own heading: "Erster Akt, Erste Scene" to "Dritter Akt, Dritte Scene".

import { endsComplete } from "../../lib/corpus-rules.mjs";
import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { dtaTei, sections, teiDocument } from "./_dta.mjs";

const ID = "leonce-und-lena";
const DIR_NAME = "buechner_werke_1879";
const TEI_SHA256 = "1e54028c886a4eef69662574b223da53be4c95c8c83812a47631dcb08bc535f6";
/**
 * The share of passages that may end inside a sentence (check-book's --cut-limit, the corpus tests' limit for this
 * work): the last scene opens on a direction the print gives no stop ("… Der Ceremonienmeister mit einigen Bedienten
 * auf dem Vordergrunde"), and Valerio's announcement of the two automata is one sentence too long for a card, cut at
 * a comma: 2 of 247 passages (0.81%).
 */
export const CUT_LIMIT = 0.009;
/** The play's title as the print heads it, over its Vorrede, its acts and Franzos's notes. */
const TITLE = "Leonce und Lena. Ein Lustspiel";
/** The acts as the print heads them, and their scenes. */
const ACTS = [
  ["Erster Akt", ["Erste Scene", "Zweite Scene", "Dritte Scene", "Vierte Scene", "Fünfte Scene", "Sechste Scene"]],
  ["Zweiter Akt", ["Erste Scene", "Zweite Scene", "Dritte Scene", "Vierte Scene"]],
  ["Dritter Akt", ["Erste Scene", "Zweite Scene", "Dritte Scene"]],
];
/** The labels of the play's sections, in order: the Vorrede, then each act's motto and scenes. */
const LABELS = ["Vorrede", ...ACTS.flatMap(([act, scenes]) => [...(act === "Dritter Akt" ? [] : [act]), ...scenes.map((scene) => `${act}, ${scene}`)])];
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
  "ERP|Erster P": ["Erster Polizeidiener", 6],
  "ZWEP|Zweiter P": ["Zweiter Polizeidiener", 5],
};

/**
 * The transcription's misreadings, each read on the DTA's own page image: [as keyed, as printed, how often]. The
 * play's rare words were looked for as in Dantons Tod, and pages read whole against the transcription: the first two
 * (pp. 113–114) held six, pp. 115, 116, 120, 126, 134 and 142 one between them (p. 126).
 */
export const ERRATA = [
  // The first act's motto and Leonce's first speeches (pp. 113–114), where the transcription goes wrong six times.
  ["Mein Ehrgeitz geht auf eine bunte Jacke", "Mein Ehrgeiz geht auf eine bunte Jacke", 1],
  ["mein Herr, was wollen Sie von mir?", "Mein Herr, was wollen Sie von mir?", 1],
  ["Wieviel Könchen hab' ich", "Wieviel Körnchen hab' ich", 1],
  ["Mirt wäre geholfen!", "Mir wäre geholfen!", 1],
  ["Die Bienen sitzen so träge an den Blumen", "Die Bienen sitzen so träg an den Blumen", 1],
  ["sie beten aus Langeweile , sie verlieben", "sie beten aus Langeweile, sie verlieben", 1],
  // Leonce alone in Act I, Scene 3 (p. 126): the print's full stop before the dash.
  ["und besinnt sich — und besinnt sich — Mein Gott", "und besinnt sich — und besinnt sich. — Mein Gott", 1],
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

/**
 * A direction inside a line keeps the parentheses the print gives it, and has them. The one that lacks its opening
 * parenthesis ("Wollen wir ein Theater bauen? Lena lehnt sich an und schüttelt den Kopf.) Aber ich weiß besser …") is
 * held whole to the words before it (KEEP), so that no passage opens on it under Leonce's name as if he said it.
 */
function inlineStage(text) {
  if (/^\(/.test(text)) return text;
  if (parenthesised(text)) return `${KEEP}${whole(text)}`;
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
      const words = part.kind === "stage" ? whole(part.text) : keepAsides(part.text).replaceAll(` ${KEEP}`, KEEP);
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
 * ("LEONCE. wirft ihn in die Höhe und fängt ihn …)"). They are blanks again after.
 */
const KEEP = "\uE013";
/**
 * The longest direction kept whole; a longer one would not fit on a card, and would stand between the two halves of
 * its speech as a direction of its own (the longest inside a speech here has 91 characters).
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

/** A direction in parentheses, or closing them (the print leaves out the opening one once). */
const parenthesised = (text) => /^\(/.test(text) || /\)[.,;:!?]?$/.test(text);

/**
 * A speech's parts as speeches: a direction inside it that is longer than LONG, or that the print sets apart without
 * parentheses ("König Peter. Der Staatsrath."), stands as a direction of its own between the parts before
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
 * The play: { sections: [{ label, speeches: [{ speaker, lines }] }] }, a direction between speeches, the Vorrede and
 * the mottos speeches of DIRECTION's. Throws on anything it does not expect, and unless every fix of SPEAKER_FIXES is
 * used as often as it says.
 */
export function parsePlay(xml) {
  // A motto keeps its lines, which the print breaks.
  const doc = teiDocument(xml, { inlineStage, lineBreaks: (node) => (node.name === "cit" ? "keep" : "space") });
  const fixes = new Map();
  const amend = amender();
  const out = [];
  for (const section of sections(doc.body)) {
    const [title, head, scene, ...rest] = section.path.map((h) => h.replace(/[.:]$/, ""));
    if (title !== TITLE || /^Zur Textkritik/.test(head ?? "")) continue;
    if (rest.length) throw new Error(`${ID}: a section headed "${section.path.join(" / ")}"`);
    // The list of characters, under the title alone.
    if (!head) {
      if (section.blocks.some((b) => b.kind !== "cast")) throw new Error(`${ID}: the list of characters has more in it`);
      continue;
    }
    const label = scene ? `${head}, ${scene}` : head;
    const speeches = [];
    out.push({ label, speeches });
    for (const block of section.blocks.map((b) => quoted(amend.block(b)))) {
      if (label === "Vorrede") {
        // Alfieri: „E la Fama?“ Gozzi: „E la Fame?“, as plain lines.
        if (block.kind !== "sp" || block.parts.length !== 1) throw new Error(`${ID}: the Vorrede has a ${block.kind} block`);
        speeches.push({ speaker: DIRECTION, lines: [`${block.speaker} ${block.parts[0].text}`] });
      } else if (block.kind === "p" && block.within.includes("cit") && !scene) {
        speeches.push({ speaker: DIRECTION, lines: block.text.split("\n") });
      } else if (block.kind === "stage") {
        speeches.push({ speaker: DIRECTION, lines: [tidy(block.text)] });
      } else if (block.kind === "sp") {
        const printed = block.speaker?.replace(/[.,]$/, "");
        if (!printed || block.who.length !== 1) throw new Error(`${ID}: a speech with no speaker or several ids: ${JSON.stringify(block).slice(0, 80)}`);
        const key = `${block.who[0]}|${printed}`;
        if (SPEAKER_FIXES[key]) fixes.set(key, (fixes.get(key) ?? 0) + 1);
        speeches.push(...splitSpeech(speakerName(SPEAKER_FIXES[key]?.[0] ?? printed), block.parts));
      } else throw new Error(`${ID}: ${label} has a ${block.kind} block: ${JSON.stringify(block).slice(0, 80)}`);
    }
  }
  for (const [key, [, times]] of Object.entries(SPEAKER_FIXES)) {
    if (fixes.get(key) !== times) throw new Error(`${ID}: the heading ${key} occurs ${fixes.get(key) ?? 0} times, not ${times}`);
  }
  if (out.map((s) => s.label).join("|") !== LABELS.join("|")) throw new Error(`${ID}: the sections are ${out.map((s) => s.label).join(", ")}`);
  amend.check();
  return { sections: out };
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
  title: "Leonce und Lena",
  englishTitle: "Leonce and Lena",
  language: "de",
  author: "Georg Büchner",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  // First printed whole in 1850; the text is Franzos's of 1879.
  yearLabel: "1850 / 1879",
  description: "Von Prinz Leonce, der sich im Garten langweilt, bis zu Valerios Dekret, das im Reich Popo die Arbeit unter Strafe stellt, das Lustspiel in seinen drei Akten.",
  // Lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DIR_NAME}` },
  books: [
    {
      title: "Leonce und Lena",
      load: () => loadTei(),
      units: (xml, { groupPlayLines }) =>
        parsePlay(xml).sections.flatMap((section) => {
          const passages = groupPlayLines(section.speeches, { proseWidth: PLAY_LINE_MAX });
          const seams = speechSeams(passages, section.speeches, { what: `${ID}: ${section.label}` });
          return passages.map((text, i) => ({ section: section.label, text: rendered(text), ...renderedSeam(seams[i]) }));
        }),
    },
  ],
};
