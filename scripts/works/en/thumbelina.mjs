// Thumbelina (Tommelise, 1835), Hans Christian Andersen, "translated from the Danish by Mary Howitt":
// Wonderful Stories for Children (Wiley & Putnam, New York, 1846), Project Gutenberg #43600. Howitt keeps
// the Danish name, Tommelise, and tells the opening her own way (a beggar woman gives the peasant's wife
// a barley-corn); the rest follows Andersen to the flower-angel's new name for her, Maia, and the swallow
// that brought the story to Denmark.
//
// Cut and grouped as the built-in "tale" kind does (scripts/build-books.mjs: from the tale's heading to
// the next one's, The Rose-Elf; 1–2 sentences a passage; sections named by stage of the story), with one
// difference: a sentence may fill a whole card (650 characters) instead of the kind's 480. Howitt's
// wedding of Tommelise and the flower-angel ("Yes, he was really and truly a little man, … that was such
// a delight!") is one sentence of 537 characters, which the kind would drop.
//
// ERRATA, checked against scans of both 1846 printings on the Internet Archive (New York:
// wonderfulstories00ande; London, Chapman and Hall: wonderfulstorie00andegoog). The transcription has
// "pintail" for the pointal (pistil) Tommelise sits on and leaves out the "the" of "the woman called
// her Tommelise", against both printings. The New York printing's "such a deal of earning … little of
// the sum" is the London printing's "learning … sun".

import { extractSubStory } from "../../lib/gutenberg.mjs";

const START = /^TOMMELISE\.$/;
const END = /^THE ROSE-ELF\.$/;
/** TALE_CHUNKS in scripts/build-books.mjs, with hardMax raised to a card's 650 characters. */
const CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 650 };
const STAGES = ["Beginning", "Early", "Middle", "Late", "Finale"];
/** [source, correction]: each must match the source once (line breaks may fall anywhere in it). */
export const ERRATA = [
  [/upon the pintail\b/, "upon the pointal"],
  [/therefore,(\s+)woman called her Tommelise/, "therefore,$1the woman called her Tommelise"],
  [/such a deal of earning,/, "such a deal of learning,"],
  [/little of the sum(\s+)and\b/, "little of the sun$1and"],
];

/** The tale with its errata corrected; fails if the source no longer reads as expected. */
function correct(story) {
  return ERRATA.reduce((text, [re, fix]) => {
    const hits = text.match(new RegExp(re.source, "g"))?.length ?? 0;
    if (hits !== 1) throw new Error(`thumbelina: erratum ${re} matches ${hits} times`);
    return text.replace(re, fix);
  }, story);
}

export default {
  id: "thumbelina",
  title: "Thumbelina",
  language: "en",
  author: "Hans Christian Andersen · tr. Mary Howitt",
  category: "fairy-tales-kids",
  yearLabel: "1835",
  description: "Mary Howitt's 'Tommelise': the walnut-shell cradle, the frog's son, the mole's winter burrow and the swallow's flight to the warm countries.",
  books: [
    {
      title: "Thumbelina",
      load: ({ fetchText }) => fetchText(43600),
      units: (raw, { groupProse, parseProse }) => {
        const story = correct(extractSubStory(raw, START, END));
        const paragraphs = parseProse(story, { id: "thumbelina", startAt: START, initialLabel: "Tale", headings: [] }).flatMap((s) => s.paragraphs);
        const passages = groupProse(paragraphs, {
          ...CHUNKS,
          onDrop: (text) => {
            throw new Error(`thumbelina: a sentence longer than a card would be dropped: "${text.slice(0, 80)}…"`);
          },
          // With the quotation marks added at each passage's edges, for a later merge.
          marks: true,
        });
        return passages.map((unit, i) => ({ section: STAGES[Math.floor((i * STAGES.length) / passages.length)], ...unit }));
      },
    },
  ],
};
