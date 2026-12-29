// Woyzeck, Georg Büchner (1813–1837): the fragment of the soldier who kills Marie, left in manuscript at Büchner's
// death in 1837 and first deciphered and published by Karl Emil Franzos, who read the name as "Wozzeck".
//
// Source: the Deutsches Textarchiv's double-keyed transcription buechner_werke_1879, read with scripts/works/de/
// _dta.mjs from its core corpus's Belletristik ZIP of 10 February 2026, which that helper pins by SHA-256; the TEI
// file's own digest is pinned here too (TEI_SHA256). The printing is "Georg Büchner's Sämmtliche Werke und
// handschriftlicher Nachlaß. Erste kritische Gesammt-Ausgabe", edited by Karl Emil Franzos, Frankfurt am Main, J. D.
// Sauerländer, 1879, in Fraktur (Staatsbibliothek zu Berlin), pp. 161–201: "Wozzeck. Ein Trauerspiel-Fragment.".
// Edition: Franzos deciphered and first published the fragment, and his is the text through which the play became
// known, from which Alban Berg's Wozzeck derives and which Landau (1909) only rearranged; it is the only one in the
// public domain that can be had clean. Franzos read the faded manuscript himself, chose and
// ordered the scenes, and named the hero Wozzeck throughout; the work is shown as Woyzeck, as it is known, and the
// description names the edition and its spelling. The modern readings of the manuscripts are editors'
// reconstructions, protected or not to be had clean (Bergemann 1922, Witkowski 1920), and Gutenberg's text (#5322)
// names no edition and orders the scenes otherwise, so neither is used. Franzos (died 1904) added nothing to the
// fragment but his notes, which are left out. Licence: the DTA's XML is CC BY-SA 4.0 and the text itself is in the
// public domain, so the DTA is credited (`credit`).
//
// Spelling: as printed, the typography normalised by _dta.mjs (ſ becomes s, a word broken at a line's end is joined).
// The transcription keys the print's quotation marks as straight double ones, and they are set as the print sets
// them, „ before a word and “ after it (germanQuotes), as the DTA keys them in other plays, so that a passage that
// cuts a quotation can close and reopen it; its apostrophes stay as it keys them, ' ("heut'"). Franzos's dashes for
// what he could not read stay as he prints them ("WOZZECK. — — — — …", "Er hat auf die Straße gep—t").
//
// Corrections: the transcription, keyed twice by non-native speakers, misreads seven places, four of them in the
// Hauptmann's first speeches ("nicht einig" for "nicht ewig"); ERRATA puts them right, each read on the DTA's page
// image after a word-by-word comparison with de.wikisource's transcription of the same edition. The print's own
// readings stay where de.wikisource mends them ("Aschied", "Weisbilder").
//
// Scope: the twenty-six scenes Franzos prints, from the Hauptmann's "Langsam, Wozzeck, langsam; eins nach dem Andern."
// to the Arzt's line of dashes in the Secirsaal. Left out: Franzos's "Zur Textkritik von „Wozzeck“" after the
// fragment (with his introduction to the volume and everything else in it). The fragment has no list of characters.
//
// Stage directions: they stay, unlike the English and most Spanish plays of the catalog, since a speech often hands
// its next words to someone else in one, so that a line left without it would be heard from the wrong speaker, and
// most scenes open with one that says who is there ("Der Hauptmann. Wozzeck. Hauptmann auf einem Stuhl. Wozzeck
// rasirt ihn."). A direction set between speeches stands on a line of its own, without a speaker's name, and so do
// the directions after a speech's last words, which would otherwise open a passage under the speaker's name, unless
// the words end no sentence and the direction finishes it. One that follows a speaker's name stays after it, as the
// print sets it ("MARIE (allein, nach einer Pause). Ich bin doch ein schlecht Mensch."), where the cards set the name
// apart and leave the direction in the text; one inside a speech stays where it is, in its parentheses; a song's
// lines keep their lines, and a direction after them starts a line of its own. A direction inside a speech is never
// cut, so that no passage opens in the middle of one under the speaker's name. In the second "Waldweg am Teich" the
// print centres "Nacht." over the speaker's heading "Wozzeck (kommt herangewankt.)", which the transcription keys as
// one speech with no speaker: "Nacht." is a direction of its own and the rest Wozzeck's speech (NIGHT).
//
// Speakers: in capitals, as the cards read them, and as the print names them (Doctor and Doktor, Hauptmann, Andres,
// Tambour-Major); the "und" between two who speak together stays in lower case (ALTER MANN und KIND), as the cards
// read it. No heading is shortened with a full stop.
//
// Passages: the fragment is prose but for its songs. Each speech is one paragraph of the print, which groupPlayLines
// (scripts/lib/chunker.mjs, bound to German) cuts at its sentences and clauses into pieces about a line of the source
// long (PLAY_LINE_MAX, as the English plays' prose) and groups as it groups the lines of a scene, two to six of them or
// a short exchange of several speeches, each speech opening with its speaker's name; a passage keeps going to the end
// of the speaker's sentence. A direction between speeches is grouped as a speech of DIRECTION's, a name that is taken
// out again; a direction after a speaker's name opens the speech's first line, behind AFTER_NAME, which sets it after
// the name where groupPlayLines put a full stop, and it is held to the words after it so that no passage ends between
// them; the blanks of a direction inside a speech are KEEP while it is grouped, so that it is not cut. Nothing is
// left out. At about 7,000 words the fragment is a short work, with its scenes for parts.
//
// Sections: one for each scene. Franzos heads a scene with its place alone ("Zimmer.", "Straße."), and comes back to
// one ("Straße." three times, "Wirthshaus." three times), so a scene is labelled with its number, which the print does
// not give, with the word "Scene" his headings of Leonce und Lena use, and its place: "1. Scene: Zimmer" to "26.
// Scene: Secirsaal".

import { endsComplete } from "../../lib/corpus-rules.mjs";
import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { dtaTei, sections, teiDocument } from "./_dta.mjs";

const ID = "woyzeck";
const DIR_NAME = "buechner_werke_1879";
const TEI_SHA256 = "1e54028c886a4eef69662574b223da53be4c95c8c83812a47631dcb08bc535f6";
/** The fragment's title as the print heads it, over its scenes and Franzos's notes. */
const TITLE = "Wozzeck. Ein Trauerspiel-Fragment";
/** The scenes Franzos prints. */
const SCENES = 26;
/** The speech with no speaker that opens the second "Waldweg am Teich": "Nacht.", then Wozzeck's heading and speech. */
const NIGHT = { stage: "Nacht.", speaker: "Wozzeck", direction: "(kommt herangewankt.)" };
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
 * The transcription's misreadings, each read on the DTA's own page image: [as keyed, as printed, how often]. Found by
 * comparing the fragment word by word with de.wikisource's transcription of the same edition ("Wozzeck", revision
 * 2250138, its 40 pages validated) and reading every difference on the page: where the page has what the DTA has
 * (Franzos's "Aschied" and "Weisbilder", "Rauch auf", "mit Fäusten", "Bist", the print's ". ." and "— —."),
 * the DTA stays.
 */
export const ERRATA = [
  // The Hauptmann's first speeches (p. 163).
  ["Langsam Wozzeck, langsam", "Langsam, Wozzeck, langsam", 1],
  ["Dreißig Jahre! macht", "Dreißig Jahr! macht", 1],
  ["wieder nicht einig, und das ist ein Augenblick", "wieder nicht ewig, und das ist ein Augenblick", 1],
  ["daß ich die Welt in einem Tage herumdreht", "daß sich die Welt in einem Tage herumdreht", 1],
  // The Doctor in his courtyard (p. 169), the donkey (p. 167) and the Jew (p. 193).
  ["Meine Herren! wir sind an der wichtigen Frage", "Meine Herrn! wir sind an der wichtigen Frage", 1],
  ["(Der Esel p-t.)", "(Der Esel p—t.)", 1],
  ["Ihr kauft's Nu?", "Ihr kauft's? Nu?", 1],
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
 * ("MARIE. Bespiegelt sich.)"). They are blanks again after.
 */
const KEEP = "\uE013";
/**
 * The longest direction kept whole; a longer one would not fit on a card, and would stand between the two halves of
 * its speech as a direction of its own (the longest inside a speech here has 85 characters).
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

/** A direction in parentheses, or closing them (as the other plays of the volume have it). */
const parenthesised = (text) => /^\(/.test(text) || /\)[.,;:!?]?$/.test(text);

/**
 * A speech's parts as speeches: a direction inside it that is longer than LONG, or that the print sets apart without
 * parentheses (none here but NIGHT's), stands as a direction of its own between the parts before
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
 * The fragment: { scenes: [{ label, speeches: [{ speaker, lines }] }] }, a direction between speeches a speech of
 * DIRECTION's. Throws on anything it does not expect.
 */
export function parsePlay(xml) {
  const doc = teiDocument(xml, { inlineStage });
  const scenes = [];
  let night = 0;
  const amend = amender();
  for (const section of sections(doc.body)) {
    const [title, place, ...rest] = section.path.map((h) => h.replace(/\.$/, ""));
    if (title !== TITLE || /^Zur Textkritik/.test(place ?? "")) continue;
    if (!place || rest.length) throw new Error(`${ID}: a section headed "${section.path.join(" / ")}"`);
    const scene = { label: `${scenes.length + 1}. Scene: ${place}`, speeches: [] };
    scenes.push(scene);
    for (const block of section.blocks.map((b) => quoted(amend.block(b)))) {
      if (block.kind === "stage") {
        scene.speeches.push({ speaker: DIRECTION, lines: [tidy(block.text)] });
        continue;
      }
      if (block.kind !== "sp" || block.who.length !== 1) throw new Error(`${ID}: ${scene.label} has a ${block.kind} block: ${JSON.stringify(block).slice(0, 80)}`);
      let { speaker, parts } = block;
      if (speaker === null) {
        // "Nacht." over the heading "Wozzeck (kommt herangewankt.)", keyed as one speech with no speaker.
        const [stage, name, direction] = parts;
        if (stage?.text !== NIGHT.stage || name?.text !== NIGHT.speaker || direction?.text !== NIGHT.direction || block.who[0] !== "WOZ") throw new Error(`${ID}: a speech with no speaker: ${JSON.stringify(block).slice(0, 80)}`);
        scene.speeches.push({ speaker: DIRECTION, lines: [NIGHT.stage] });
        speaker = NIGHT.speaker;
        parts = parts.slice(2);
        night++;
      }
      scene.speeches.push(...splitSpeech(speakerName(speaker.replace(/[.,]$/, "")), parts));
    }
  }
  if (night !== 1) throw new Error(`${ID}: ${night} speeches with no speaker, not 1`);
  if (scenes.length !== SCENES) throw new Error(`${ID}: ${scenes.length} scenes, not ${SCENES}`);
  amend.check();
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
  title: "Woyzeck",
  englishTitle: "Woyzeck",
  language: "de",
  author: "Georg Büchner",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1879",
  description: "Vom Hauptmann, den Wozzeck rasiert, bis zum Secirsaal, das Trauerspiel-Fragment in den sechsundzwanzig Szenen, in denen Karl Emil Franzos es 1879 als „Wozzeck“ herausgab.",
  // Lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DIR_NAME}` },
  books: [
    {
      title: "Woyzeck",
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
