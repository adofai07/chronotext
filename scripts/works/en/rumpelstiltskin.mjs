// Rumpelstiltskin, the Brothers Grimm's "Rumpelstilzchen" (Kinder- und Hausmärchen no. 55, 1812), cut
// from Grimms' Fairy Tales (Gutenberg #2591), the same collection as cinderella, snow-white and
// hansel-and-gretel.
//
// The text's own heading is "RUMPELSTILTSKIN"; the tale runs from under it to the next heading, CLEVER
// GRETEL. The translation is the one the collection credits, Edgar Taylor's as revised by Marian
// Edwardes, in which the little man does not tear himself in two but stamps his foot into the floor.
// The text is kept as printed: the names in capitals (TIMOTHY, ICHABOD…), the court's closing
// "Mr RUMPLESTILTSKIN", and the messenger's speech, which never closes after the dwarf's song.
//
// Grouped as the built-in "tale" kind groups a tale (the tight 1–2 sentence profile, five stage
// sections), with one rule more: a verse is never cut between two cards. The dwarf's song ("Merrily
// the feast I'll make…") is three sentences, too many for one card of the tale profile, so the kind
// would leave "Little does my lady dream / Rumpelstiltskin is my name!" on a card of its own, its
// closing ” cut off from the opening “ on the card before. The two halves are joined back, so the
// song is read whole, as the wheel's song ("Round about, round about…") already is, and the card
// before it ends "…and singing:" as printed, without a closing ’ the text does not have.

import { taleStagesFor } from "../../lib/corpus-rules.mjs";
import { cleanInline, extractSubStory } from "../../lib/gutenberg.mjs";

const START = /^RUMPELSTILTSKIN$/;
const END = /^CLEVER GRETEL$/;

/** The "tale" kind's profile (TALE_CHUNKS in scripts/build-books.mjs, which does not export it). */
const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 480 };
/**
 * Short tales have no chapters, so sections name the stage of the story, the passages in five equal runs (stageOf in
 * scripts/build-books.mjs), named as the English tales' are (taleStagesFor in scripts/lib/corpus-rules.mjs).
 */
const TALE_STAGES = taleStagesFor("en");
const stageOf = (i, total) => TALE_STAGES[Math.floor((i * TALE_STAGES.length) / total)];

/** The story's verses (blocks of indented lines), each as one line of text, cleaned as paragraphs are. */
function versesOf(story) {
  const verses = [];
  let block = [];
  for (const line of `${story}\n`.split("\n")) {
    if (/^\s+\S/.test(line)) block.push(line.trim());
    else if (block.length) {
      verses.push(cleanInline(block.join(" ")));
      block = [];
    }
  }
  return verses;
}

/**
 * Joins the cards a verse was cut across, so each verse is read whole on one card. A verse that opens
 * a card may carry on a speech from the card before ("…and singing:" before the dwarf's song); the ’
 * the chunker closes that card with is not in the text, which never closes the speech, so it goes.
 */
function keepVersesWhole(passages, verses, story) {
  const out = [...passages];
  // Each verse in turn (the wheel's song comes twice), found in the cards read one after another.
  let from = 0;
  for (const verse of verses) {
    const at = out.join(" ").indexOf(verse, from);
    if (at < 0) throw new Error(`rumpelstiltskin: verse not found on the cards: "${verse.slice(0, 40)}…"`);
    // Where each card ends in that reading, so the cards the verse starts and ends on.
    let end = -1;
    const ends = out.map((text) => (end += text.length + 1));
    const first = ends.findIndex((e) => e > at);
    const last = ends.findIndex((e) => e >= at + verse.length);
    if (first < last) {
      const joined = out.slice(first, last + 1).join(" ");
      if (joined.length > TALE_CHUNKS.hardMax) throw new Error(`rumpelstiltskin: the verse "${verse.slice(0, 40)}…" does not fit on one card`);
      out.splice(first, last + 1 - first, joined);
    }
    from = at + verse.length;
  }
  const printed = story.replace(/\s+/g, " ");
  return out.map((text, i) => {
    const beforeVerse = verses.some((verse) => out[i + 1]?.startsWith(verse));
    return beforeVerse && text.endsWith(":’") && !printed.includes(text.slice(-30)) ? text.slice(0, -1) : text;
  });
}

export default {
  id: "rumpelstiltskin",
  title: "Rumpelstiltskin",
  language: "en",
  author: "Brothers Grimm · tr. Edgar Taylor & Marian Edwardes",
  category: "fairy-tales-kids",
  yearLabel: "1812",
  description: "From Grimms' Fairy Tales: the miller's boast, straw spun into gold and the little man's name guessed on the third day.",
  books: [
    {
      title: "Rumpelstiltskin",
      gutenberg: 2591,
      // As the "tale" kind reads a tale (unitsForBook in scripts/build-books.mjs), then keepVersesWhole.
      units: (raw, { groupProse, parseProse, detectQuoteStyle }) => {
        const story = extractSubStory(raw, START, END);
        const paragraphs = parseProse(story, { id: "rumpelstiltskin", startAt: START, initialLabel: "Tale", headings: [] }).flatMap((section) => section.paragraphs);
        const passages = keepVersesWhole(groupProse(paragraphs, { ...TALE_CHUNKS, quoteStyle: detectQuoteStyle(story) }), versesOf(story), story);
        return passages.map((text, i) => ({ section: stageOf(i, passages.length), text }));
      },
    },
  ],
};
