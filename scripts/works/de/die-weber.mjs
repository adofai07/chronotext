// Die Weber, Gerhart Hauptmann (1862–1946): the play of the Silesian weavers' rising of 1844, "Schauspiel aus den
// vierziger Jahren", in its version near standard German, the "Übertragung".
//
// Source: the Deutsches Textarchiv's double-keyed transcription hauptmann_weber_1892, read with scripts/works/de/
// _dta.mjs from its core corpus's Belletristik ZIP of 10 February 2026, which that helper pins by SHA-256; the TEI
// file's own digest is pinned here too (TEI_SHA256). The printing is the first edition of this version: "Die Weber.
// (Übertragung.) Schauspiel aus den vierziger Jahren", Berlin, S. Fischer, 1892, 117 pages, in Fraktur
// (Staatsbibliothek zu Berlin, 208591). Edition: Hauptmann first wrote the play in Silesian dialect (De Waber, early
// 1892) and in the same year brought it nearer to standard German for the stage. That version is the one performed, the
// one he kept in his collected works and the one the play is known by, so it is both the final and the famous text; it
// has no editor. Licence: the DTA's XML is CC BY-SA 4.0 and the text itself is in the public domain (Hauptmann died in
// 1946, and the play was printed in 1892), so the DTA is credited (`credit`).
//
// Spelling: as printed, the typography normalised by _dta.mjs (ſ becomes s, a word broken at a line's end is joined).
// The print's dialect stays. Fraktur prints I and J with one capital letter, which the transcription keys as J before
// a consonant ("Jch", "Jhr", "im Jnnern", the Silesian "Jber" for über): that J is the keying, not the spelling, and
// becomes I, as German writes it before a consonant (frakturI, scripts/works/de/_fraktur-i.mjs). The play's Silesian
// writes no J for G, as the Berlin of Der Biberpelz does ("Jleich").
//
// Corrections: the transcription, keyed twice by non-native speakers, misreads a few letters Fraktur sets alike and
// runs together words the print sets close in a crowded line; ERRATA puts right the seven found, each read on the DTA's
// page image, and one direction whose damaged last letters it keys as "…" ("(Berschwind …)", which p. 115 prints as
// "(Verschwindet.)"). The print's own slips stay ("Lächelu", "Pseife", "cen’n"), but for the speakers' headings (below)
// and two quotations it opens without „, which ERRATA gives their mark, since a passage would otherwise be given one at
// its start.
//
// Scope: Hauptmann's dedication to his father ("Meinem Vater Robert Hauptmann widme ich dieses Drama.") and the letter
// after it, signed "Dein Gerhart.", then the five acts, from the cashier Neumann's "Bleibt sechzehn Silbergroschen zwei
// Pfennig." to Mutter Hilse's "Nu mach ock, Mann, und sprich a Wort, ’s kann een’n ja orntlich Angst werd’n.". Left
// out: the half-title and title pages, the publisher's list, "Alle Rechte vorbehalten. Den Bühnen gegenüber
// Manuscript.", the list of characters before each act, the print's "Ende des dritten Aktes.", "Ende des vierten
// Aktes." and "Schluß." (END_MARKS) and the note after the last on the tune of the Weberlied, the printer's line, and
// at the back the list of all the characters, with the line on where the play takes place.
//
// Stage directions: they stay, unlike the English and most Spanish plays of the catalog. Hauptmann's directions carry
// the play: the long descriptions that open each act, the riot in Dreißiger's house, the old Hilse's death at his loom,
// which happens in a direction; and a speech often hands its next words to someone else in one ("Die alte Frau sagt
// mehrmals fragend"), so that a line left without it would be heard from the wrong speaker. A direction set between
// speeches stands on a line of its own, without a speaker's name (the first act's opening description, two paragraphs
// in the print, two lines), and so do the directions after a speech's last words, which would otherwise open a passage
// under the speaker's name ("DREISSIGER. (Dreißiger, Neumann und die Weberfrau führen den Jungen in’s Comptoir. …)"),
// unless the words end no sentence and the direction finishes it ("…herscht de (Er wischt ihr mit einem Lappen die
// Hände ab.)"). One that follows a speaker's name stays after it, as the print sets it ("CASSIRER NEUMANN (Geld
// aufzählend). Bleibt sechzehn Silbergroschen zwei Pfennig."), where the cards set the name apart and leave the
// direction in the text; one inside a speech stays where it is, in its parentheses, the speech running on around it as
// in the print; a song's lines keep their lines, and a direction after them starts a line of its own. A direction
// inside a speech is never cut, so that no passage opens in the middle of one under the speaker's name; one too long
// for a card (LONG) would stand between the two halves of its speech as a direction of its own, but the longest, the
// plundering of Dreißiger's house in Act IV (1,121 characters), follows its speech's last words. Fifteen speeches are a
// direction alone ("JÄGER (spuckt aus)."): the cards set a name apart only before a direction followed by words, so
// these show as they are.
//
// Speakers: in capitals, as the cards read them, and as the print names them: it names some characters more fully on
// their first appearance ("Cassirer Neumann", "Expedient Pfeifer"), then shorter ("Neumann", "Pfeifer"). ß becomes SS
// (DREISSIGER), and the "und" between two who speak together stays in lower case (ANSORGE und DER ALTE BAUMERT, as the
// cards read it). The print shortens two names with a full stop, which the cards cannot take inside a name, so "Fr.
// Dreißiger" and "Fr. Kittelhaus" are written out as every other heading names them; and six headings misspell a name
// that the play spells otherwise everywhere else ("Der alte Hise." among 52 "Der alte Hilse."), which the DTA's speaker
// ids confirm are the same character: they are set as the play names them (SPEAKER_FIXES). Two spellings the print uses
// throughout stay as they are (Wittig and Wittich, Gendarm and Gensdarm), and so do the quotation marks of "STIMME VOM
// „HAUSE“" and "STIMMEN IM „HAUSE“", which the cards then do not set apart.
//
// Passages: the play is prose but for the songs, whose lines keep their lines. Each speech is one paragraph of the
// print, which groupPlayLines (scripts/lib/chunker.mjs, bound to German) cuts at its sentences and clauses into pieces
// about a line of the source long (PLAY_LINE_MAX, as the English plays' prose) and groups as it groups the lines of a
// scene, two to six of them or a short exchange of several speeches, each speech opening with its speaker's name; a
// passage keeps going to the end of the speaker's sentence. A direction between speeches is grouped as a speech of
// DIRECTION's, a name that is taken out again; a direction after a speaker's name opens the speech's first line, behind
// AFTER_NAME, which sets it after the name where groupPlayLines put a full stop, and it is held to the words after it
// so that no passage ends between them; the blanks of a direction inside a speech are KEEP while it is grouped, so that
// it is not cut. Nothing is left out.
//
// Sections: "Widmung" for the dedication and the letter, which the print does not head, then the acts as the print
// heads them, "Erster Akt" to "Fünfter Akt".

import { endsComplete } from "../../lib/corpus-rules.mjs";
import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { frakturI, frakturIScene } from "./_fraktur-i.mjs";
import { dtaTei, parseXml, sections, teiDocument } from "./_dta.mjs";

const ID = "die-weber";
const DIR_NAME = "hauptmann_weber_1892";
const TEI_SHA256 = "547b99aa2c1db9b2c04d4085f4b95f584713b4b26ccd397b58140b6194bf5bb0";
const ACTS = ["Erster Akt", "Zweiter Akt", "Dritter Akt", "Vierter Akt", "Fünfter Akt"];
/** The print's marks of an act's or the play's end, each a direction of its own after the act's last words. */
const END_MARKS = ["Ende des dritten Aktes.", "Ende des vierten Aktes.", "Schluß."];
/** The note after "Schluß." on the tune the Weberlied is sung to, which is no part of the fifth act. */
const TUNE_NOTE = /^Das Weberlied wird gesungen nach der Melodie:/;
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
  "FRDRE|Fr. Dreißiger": ["Frau Dreißiger", 1],
  "FRKITT|Fr. Kittelhaus": ["Frau Kittelhaus", 2],
  "HISE|Der alte Hise": ["Der alte Hilse", 1],
  "PFE|Pfeiffer": ["Pfeifer", 1],
  "HOR|Hornich": ["Hornig", 1],
  "FRWELZ|Frau Wetzel": ["Frau Welzel", 1],
  "MUTBAUM|Muttert Baumert": ["Mutter Baumert", 1],
  "MIL|Milchen": ["Mielchen", 1],
};

/**
 * The transcription's misreadings, each read on the DTA's own page image: [as keyed, as printed, how often]. Found by
 * looking for the words of the play that are rare in the DTA's whole core corpus and one letter Fraktur sets alike
 * from a common one (c and e, n and r, n and m, k and t), and for words run together; where the page has what the
 * transcription has (a turned or wrong letter of the print's own: "Lächelu", "Pseife", "einnehmeud", "cen’n",
 * "Machl"), it stays. The pages read whole against the transcription (pp. 6 and 47, the third act's first) held
 * no other.
 */
export const ERRATA = [
  ["an Fluß kricgt", "an Fluß kriegt", 1],
  ["einen so schrecklichen Standal", "einen so schrecklichen Skandal", 1],
  ["liegt überall im Zinmer umher", "liegt überall im Zimmer umher", 1],
  ["(Das-Kind erschnickt,", "(Das-Kind erschrickt,", 1],
  // Words the print sets close in a crowded line, which the transcription runs together.
  ["Dakonnten mir immerzu reden", "Da konnten mir immerzu reden", 1],
  ["Moritz. Duweißt’ doch", "Moritz. Du weißt’ doch", 1],
  ["Jch hab doch garken’n Schlafnimehr", "Jch hab doch gar ken’n Schlaf nimehr", 1],
  // A direction whose last letters are worn on the page (p. 115), keyed with the V read as B and "…" for the rest.
  ["(Berschwind …)", "(Verschwindet.)", 1],
  // Two quotations the print opens without its „ (pp. 15 and 88), among others in the same line that have it. Left
  // so, groupPlayLines would balance the “ with a „ at the passage's start, before the wrong quotation or before a
  // direction; the mark goes where the print's other quotations there set it.
  ["— Den regnt’s in de Stube.“", "— „Den regnt’s in de Stube.“", 1],
  ["— Expedient Feifer sull rauskommen!“)", "— „Expedient Feifer sull rauskommen!“)", 1],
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
 * Act I opens with a description of two paragraphs, which the DTA keys as one direction holding both: each
 * paragraph becomes a direction of its own, so that it keeps a line of its own.
 */
function splitDirections(tree) {
  let split = 0;
  (function walk(node) {
    for (let i = 0; i < node.children.length; i++) {
      const child = node.children[i];
      if (typeof child === "string") continue;
      const paragraphs = child.name === "stage" ? child.children.filter((c) => typeof c !== "string" && c.name === "p") : [];
      if (paragraphs.length > 1) {
        node.children.splice(i, 1, ...paragraphs.map((p) => ({ name: "stage", attrs: {}, children: [p] })));
        i += paragraphs.length - 1;
        split++;
      } else walk(child);
    }
  })(tree);
  if (split !== 1) throw new Error(`${ID}: ${split} directions of several paragraphs, not 1 (the first act's opening)`);
  return tree;
}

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
 * ("DER ALTE HILSE. Zu Tode getroffen richtet sich der alte Hilse hoch auf …"). They are blanks again after.
 */
const KEEP = "\uE013";
/**
 * The longest direction inside a speech kept whole; a longer one would not fit on a card, and would stand between the
 * two halves of its speech as a direction of its own (the longest here has 422 characters, Pfeifer's terror in
 * Act IV; the plundering of Dreißiger's house, 1,121, follows its speech's last words).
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
 * line of their own, so that a passage they open does not set them under the speaker's name ("DREISSIGER. (Dreißiger,
 * Neumann und die Weberfrau führen den Jungen in’s Comptoir. …)").
 */
function splitSpeech(speaker, parts) {
  const out = [];
  let run = [];
  const flush = () => {
    if (run.length) out.push({ speaker, lines: speechLines(run) });
    run = [];
  };
  const lastWords = parts.findLastIndex((part) => part.kind !== "stage");
  // Words that end no sentence run on into the direction after them, which the print sets to finish it ("…herscht
  // de (wischt ihr die Finger ab)").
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
 * The play: { dedication: [line], acts: [{ label, speeches: [{ speaker, lines }] }] }, a direction between speeches a
 * speech of DIRECTION's. Throws on anything it does not expect, and unless every fix of SPEAKER_FIXES is used as often
 * as it says.
 */
export function parsePlay(xml) {
  const doc = teiDocument(splitDirections(parseXml(xml)), { inlineStage });
  const fixes = new Map();
  const amend = amender();
  const dedication = sections(doc.front)
    .filter((s) => s.type === "dedication")
    .flatMap((s) => s.blocks.map((b) => b.text))
    // The letter's signature, set apart in the print, ends its last paragraph in the transcription.
    .flatMap((text) => text.split(/ (?=Dein Gerhart\.$)/));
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
      let parts = block.parts;
      // The act's or the play's end, and the note on the tune after the play's.
      const end = parts.findIndex((p) => p.kind === "stage" && END_MARKS.includes(p.text));
      if (end >= 0) {
        if (parts.slice(end + 1).some((p) => p.kind !== "stage" || !TUNE_NOTE.test(p.text))) throw new Error(`${ID}: words after "${parts[end].text}"`);
        parts = parts.slice(0, end);
      }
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
  const marks = acts.flatMap((a) => a.speeches.flatMap((s) => s.lines)).filter((l) => END_MARKS.includes(l) || TUNE_NOTE.test(l));
  if (marks.length) throw new Error(`${ID}: an end mark is left: ${marks[0]}`);
  if (dedication.length !== 4) throw new Error(`${ID}: the dedication has ${dedication.length} paragraphs, not 4`);
  amend.check();
  return { dedication, acts };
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
  title: "Die Weber",
  englishTitle: "The Weavers",
  language: "de",
  author: "Gerhart Hauptmann",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1892",
  description: "Von der Lohnauszahlung in Dreißigers Kontor in Peterswaldau bis zum Tod des alten Hilse an seinem Webstuhl, das Schauspiel aus den vierziger Jahren in seinen fünf Akten.",
  // Lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DIR_NAME}` },
  books: [
    {
      title: "Die Weber",
      load: () => loadTei(),
      units: (xml, { groupPlayLines }) => {
        const play = parsePlay(xml);
        const dedication = play.dedication.map((line) => frakturI(line));
        const acts = play.acts.map((act) => frakturIScene(act));
        const group = (label, speeches) => {
          const passages = groupPlayLines(speeches, { proseWidth: PLAY_LINE_MAX });
          const seams = speechSeams(passages, speeches, { what: `${ID}: ${label}` });
          return passages.map((text, i) => ({ section: label, text: rendered(text), ...renderedSeam(seams[i]) }));
        };
        return [...group("Widmung", [{ speaker: DIRECTION, lines: dedication }]), ...acts.flatMap((act) => group(act.label, act.speeches))];
      },
    },
  ],
};
