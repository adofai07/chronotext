// The Jungle Book, Rudyard Kipling (Macmillan, 1894): Project Gutenberg #236.
//
// Scope: the whole book as its contents list it, the three Mowgli stories and the four that are not
// his, each followed by its song: Mowgli's Brothers, Hunting-Song of the Seeonee Pack, Kaa's Hunting,
// Road-Song of the Bandar-Log, "Tiger! Tiger!", Mowgli's Song, The White Seal, Lukannon,
// "Rikki-Tikki-Tavi", Darzee's Chant, Toomai of the Elephants, Shiv and the Grasshopper, Her Majesty's
// Servants and Parade Song of the Camp Animals. Each is a section, labelled with its title as the book
// sets it. Left out: the transcription's one illustration caption ("[Illustration: The “Cold Lairs”]").
//
// Verse keeps its lines. Every story opens with verse and every song is verse: a passage of verse
// keeps each line on a line of its own ("\n") and a stanza break as a gap ("\n\n"), and a passage
// never mixes verse and prose. Verse is told from prose by its layout: in a story, a block that is
// indented, or whose lines run past the transcription's 72-character wrap (the Maxims of Baloo that
// open Kaa's Hunting); in a song, every block but the prose that introduces Lukannon. A verse line
// too long for the transcription is wrapped onto a lower-case line ("…so weave I the house that I" /
// "sew."), which is joined again; Mowgli's Song is unrhymed verses of a sentence or more, so there a
// line that would not have fitted the wrap continues the verse whatever its case.
// groupVerse cuts verse at a line that ends a sentence or a clause, preferring a stanza's end, and
// never so that a passage of verse comes out twice (the refrain of Shiv and the Grasshopper, see
// unitsOf). A passage of verse keeps what its cut took out as its joinBefore: a line break inside a
// stanza, a blank line before one, and a line break where verse meets prose (verse is a block of its
// own, and so is the prose after it), so a later merge reads as the book sets the lines.
//
// Prose is grouped by groupProse, except that the three sentences longer than a card are cut in two
// at a semicolon (see splitLongSentences) rather than left out.
//
// What stays with the verse: the songs' subtitles ("(Sung in honor of Rikki-tikki-tavi)", Mowgli's
// "THAT HE SANG AT THE COUNCIL ROCK WHEN HE DANCED ON SHERE KHAN’S HIDE") and the singers of the Parade
// Song ("ELEPHANTS OF THE GUN TEAMS"), each on the line above what it introduces, and Darzee's closing
// "(Here Rikki-tikki interrupted, and the rest of the song is lost.)". What does not: the names set
// under three of the opening verses as their sources ("Night-Song in the Jungle", "Maxims of Baloo",
// "Seal Lullaby"), which title the verse as a heading would and are left out as headings are. Kept as
// a last line, each would end its card on no mark at all.
//
// Kipling's own glosses in square brackets ("the Gidur-log [the jackal people]") are his text and stay.
// The transcription's typewriter dashes read as dashes ("--" → "—"), its italics lose their
// underscores, the two spaces it sets after a mark inside a line are one ("Hark! O hark!"), and four
// opening single quotation marks typed as "`" read as "‘".

import { cleanInline, stripBracketBlocks, stripGutenbergBoilerplate } from "../../lib/gutenberg.mjs";
import { repeatKey } from "../../lib/repeats.mjs";

/** The book's contents: [title, kind]. A "story" opens with verse; a "song" is verse; a "chant" is Mowgli's Song. */
export const CONTENTS = [
  ["Mowgli’s Brothers", "story"],
  ["Hunting-Song of the Seeonee Pack", "song"],
  ["Kaa’s Hunting", "story"],
  ["Road-Song of the Bandar-Log", "song"],
  ["“Tiger! Tiger!”", "story"],
  ["Mowgli’s Song", "chant"],
  ["The White Seal", "story"],
  ["Lukannon", "song"],
  ["“Rikki-Tikki-Tavi”", "story"],
  ["Darzee’s Chant", "song"],
  ["Toomai of the Elephants", "story"],
  ["Shiv and the Grasshopper", "song"],
  ["Her Majesty’s Servants", "story"],
  ["Parade Song of the Camp Animals", "song"],
];

/** The transcription's wrap: prose lines run to 72 characters, so a longer line is verse set as printed. */
const WRAP = 72;
/** A verse's source set under it: an italic name, or a line pushed far to the right. */
const ATTRIBUTION = /^\s*_[^_]+_\s*$|^\s{20,}\S/;
/** The three opening verses that have one (see the header). */
const ATTRIBUTIONS = 3;
const indented = (line) => /^\s{2,}\S/.test(line);
const firstWord = (line) => line.trim().split(/\s+/)[0];

/** Joins the lines of a verse block that the transcription wrapped (see the header). */
function verseLines(lines, chant = false) {
  const out = [];
  lines.forEach((line, i) => {
    // The line before as the transcription sets it: it was wrapped if the next word would not have fitted.
    const previous = lines[i - 1];
    const wrapped = previous !== undefined && previous.length <= WRAP && previous.length + 1 + firstWord(line).length >= WRAP;
    if (wrapped && (chant || /^\p{Ll}/u.test(line.trim()))) out[out.length - 1] += ` ${line.trim()}`;
    else out.push(line);
  });
  return out.map((line) => cleanInline(line));
}

/**
 * The book's sections in order: [{ title, runs }], each run either { verse: false, paragraphs } or
 * { verse: true, stanzas: [{ lines, lead }] }, where a lead stanza (a subtitle or a singer) belongs
 * to the stanza after it.
 */
export function parseJungleBook(raw) {
  const text = stripBracketBlocks(stripGutenbergBoilerplate(raw)).replace(/`/g, "‘");
  const lines = text.split("\n");
  // Headings are set flush left; the contents list indents them.
  const starts = CONTENTS.map(([title]) => lines.findIndex((line) => line === title));
  if (starts.some((start, i) => start < 0 || (i > 0 && start <= starts[i - 1]))) throw new Error("jungle-book: a heading is missing or out of order");
  let attributions = 0;
  const sections = CONTENTS.map(([title, kind], i) => {
    const blocks = lines
      .slice(starts[i] + 1, starts[i + 1] ?? lines.length)
      .join("\n")
      .split(/\n[ \t]*\n/)
      .map((block) => block.split("\n").filter((line) => line.trim()))
      .filter((block) => block.length);
    const runs = [];
    blocks.forEach((block, b) => {
      const isVerse =
        kind === "story" ? indented(block[0]) || block.some((line) => line.trim().length > WRAP) : kind === "chant" || indented(block[0]) || block.every((line) => /^[\p{Lu}_“‘(]/u.test(line));
      // The opening verse of a story may end on the name of its source.
      if (kind === "story" && isVerse && runs.length <= 1 && runs.every((run) => run.verse) && ATTRIBUTION.test(block.at(-1)) && !/[.!?,;:]_?\s*$/.test(block.at(-1))) {
        attributions++;
        block = block.slice(0, -1);
        if (!block.length) return;
      }
      if (!isVerse) {
        const paragraph = cleanInline(block.join(" "));
        if (runs.at(-1)?.verse === false) runs.at(-1).paragraphs.push(paragraph);
        else runs.push({ verse: false, paragraphs: [paragraph] });
        return;
      }
      // A subtitle or a singer: one line in capitals (a centred heading the transcription wraps), or a
      // song's opening line in parentheses.
      const caps = !/\p{Ll}/u.test(block.join(""));
      const lead = caps || (kind !== "story" && b === 0 && /^\s*\(.*\)\s*$/.test(block.join(" ")));
      const stanza = { lines: caps ? [cleanInline(block.join(" "))] : verseLines(block, kind === "chant"), lead };
      if (runs.at(-1)?.verse === true) runs.at(-1).stanzas.push(stanza);
      else runs.push({ verse: true, stanzas: [stanza] });
    });
    return { title, runs };
  });
  if (attributions !== ATTRIBUTIONS) throw new Error(`jungle-book: ${attributions} sources under the opening verses, expected ${ATTRIBUTIONS}`);
  return sections;
}

/** Verse budgets, in characters with the line breaks: about the prose ones, a little shorter. */
const VERSE = { min: 120, target: 210, max: 300, minKeep: 40, hardMax: 650 };
const SENTENCE_END = /[.!?…][’”"')\]]*$/;
const CLAUSE_END = /[;:—][’”"')\]]*$/;

function lengthCost(length) {
  if (length > VERSE.hardMax) return Infinity;
  if (length < VERSE.minKeep) return 120;
  if (length < VERSE.min) return (VERSE.min - length) * 1.2;
  if (length <= VERSE.max) return Math.abs(length - VERSE.target) * 0.08;
  return 0.08 * (VERSE.max - VERSE.target) + (length - VERSE.max) * 0.35;
}

/**
 * What it costs to end a passage after `line`, with `next` (a line, or undefined at the end) after it:
 * a stanza's end is far better than a line inside one, so a refrain stays with its stanza.
 */
function endCost(line, next, depth) {
  if (!next) return 0;
  if (line.lead) return Infinity;
  const stanzaEnd = next.stanzaStart;
  let cost = SENTENCE_END.test(line.text) ? (stanzaEnd ? 0 : 15) : CLAUSE_END.test(line.text) ? (stanzaEnd ? 3 : 25) : /,[’”"']*$/.test(line.text) ? (stanzaEnd ? 20 : 45) : 200;
  if (depth > 0) cost += 150;
  return cost;
}

/**
 * Groups a run of verse into passages by dynamic programming over its line ends: passages of about
 * 120–300 characters, ending where a sentence ends (best at a stanza's end), never after a lead line
 * and, where it can be helped, never inside a quotation. Lines are joined with "\n", stanzas with "\n\n".
 * `refrains` are the repeatKeys of passages that would come out word for word more than once in the
 * book; a passage that is one of them is avoided too (see unitsOf). Returns [{ text, joinBefore }]: what
 * separated each passage from the one before it ("\n", or "\n\n" where it starts a stanza).
 */
export function groupVerse(stanzas, { refrains = new Set() } = {}) {
  const lines = stanzas.flatMap((stanza, s) =>
    stanza.lines.map((text, i) => ({ text, stanzaStart: i === 0 && !stanzas[s - 1]?.lead, lead: stanza.lead && i === stanza.lines.length - 1 })),
  );
  // Quotation depth after each line (“ opens, ” closes).
  let depth = 0;
  const depths = lines.map((line) => (depth = Math.max(0, depth + (line.text.match(/“/g) ?? []).length - (line.text.match(/”/g) ?? []).length)));
  const joined = (i, j) => lines.slice(i, j).map((line, k) => (k === 0 ? "" : line.stanzaStart ? "\n\n" : "\n") + line.text).join("");
  const n = lines.length;
  const best = [0, ...new Array(n).fill(Infinity)];
  const from = new Array(n + 1).fill(-1);
  for (let j = 1; j <= n; j++) {
    const end = endCost(lines[j - 1], lines[j], depths[j - 1]);
    for (let i = j - 1; i >= 0; i--) {
      const text = joined(i, j);
      if (text.length > VERSE.hardMax) break;
      const cost = best[i] + lengthCost(text.length) + end + (refrains.has(repeatKey(text)) ? REPEATED : 0);
      if (cost < best[j]) {
        best[j] = cost;
        from[j] = i;
      }
    }
  }
  if (!Number.isFinite(best[n])) throw new Error(`jungle-book: verse cannot be grouped: "${lines[0].text}"`);
  const cuts = [];
  for (let j = n; j > 0; j = from[j]) cuts.unshift([from[j], j]);
  return cuts.map(([i, j]) => ({ text: joined(i, j), joinBefore: lines[i].stanzaStart ? "\n\n" : "\n" }));
}

/** The longest a card may be, with the quotation marks groupProse may add at its ends. */
const CARD_MAX = 648;

/**
 * Three sentences of the book are longer than a card: Matkah's lessons in The White Seal ("Matkah
 * taught him to follow the cod…"), what Little Toomai liked ("…to scramble up bridle-paths…") and the
 * herd at the elephants' dance ("There were white-tusked wild males…"), each a list of clauses between
 * semicolons. groupProse would leave such a sentence out, so it is cut in two at the semicolon nearest
 * its middle: the first half ends a paragraph on its ";", and the second starts the next one.
 */
function splitLongSentences(paragraphs, splitSentences) {
  return paragraphs.flatMap((paragraph) => {
    const parts = [[]];
    for (const sentence of splitSentences(paragraph)) {
      if (sentence.length <= CARD_MAX) {
        parts.at(-1).push(sentence);
        continue;
      }
      const cuts = [...sentence.matchAll(/; /g)].map((m) => m.index + 1).filter((cut) => cut <= CARD_MAX && sentence.length - cut - 1 <= CARD_MAX);
      if (!cuts.length) throw new Error(`jungle-book: no semicolon to cut "${sentence.slice(0, 60)}…" at`);
      const cut = cuts.reduce((best, c) => (Math.abs(c - sentence.length / 2) < Math.abs(best - sentence.length / 2) ? c : best));
      parts.at(-1).push(sentence.slice(0, cut));
      parts.push([sentence.slice(cut + 1)]);
    }
    return parts.map((sentences) => sentences.join(" "));
  });
}

/** What a passage that would repeat another costs: more than any other way of cutting its verse. */
const REPEATED = 1000;

/**
 * The book's units. The refrain of Shiv and the Grasshopper ("All things made he—Shiva the
 * Preserver. …") comes three times, once in Toomai of the Elephants and twice in the song; grouped as
 * a passage of its own it would repeat word for word, and the build would join each copy to a
 * neighbour. So verse is grouped again while it makes such a passage, each time avoiding every passage
 * that came out more than once, until none does: each copy of the refrain then shares a passage with
 * lines around it. A section's first passage of a run of verse or prose follows the run before it on
 * a line of its own (joinBefore "\n").
 */
function unitsOf(sections, { groupProse, splitSentences }) {
  const group = (refrains) =>
    sections.flatMap((section) =>
      section.runs.flatMap((run, r) => {
        // Prose passages keep the quotation marks groupProse added at their edges (`marks`), for a later merge.
        const passages = run.verse ? groupVerse(run.stanzas, { refrains }) : groupProse(splitLongSentences(run.paragraphs, splitSentences), { marks: true });
        return passages.map(({ text, joinBefore, opens, closes }, k) => {
          // Prose passages join with a space; a run's first passage starts a line after the run before it.
          const seam = k > 0 ? joinBefore : r > 0 ? "\n" : undefined;
          return { section: section.title, text, verse: run.verse, ...(seam ? { joinBefore: seam } : {}), ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
        });
      }),
    );
  const refrains = new Set();
  for (let pass = 0; pass < 10; pass++) {
    const units = group(refrains);
    const counts = new Map();
    for (const unit of units.filter((u) => u.verse)) counts.set(repeatKey(unit.text), (counts.get(repeatKey(unit.text)) ?? 0) + 1);
    const repeated = [...counts].filter(([, count]) => count > 1).map(([key]) => key);
    if (!repeated.length) return units.map(({ verse, ...unit }) => unit);
    for (const key of repeated) refrains.add(key);
  }
  throw new Error("jungle-book: verse still repeats a passage after ten groupings");
}

export default {
  id: "jungle-book",
  title: "The Jungle Book",
  language: "en",
  author: "Rudyard Kipling",
  category: "fairy-tales-kids",
  yearLabel: "1894",
  description: "Mowgli among the Seeonee wolves, the White Seal, Rikki-tikki-tavi, Toomai of the Elephants and Her Majesty's Servants — every story and every song.",
  books: [
    {
      title: "The Jungle Book",
      load: ({ fetchText }) => fetchText(236),
      units: (raw, helpers) => unitsOf(parseJungleBook(raw), helpers),
    },
  ],
};
