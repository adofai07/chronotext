// A Little Princess (Frances Hodgson Burnett, 1905), from Project Gutenberg #146.
//
// Scope: all nineteen chapters, from Sara Crewe's cab in the London fog to Anne at the baker's
// counter. Left out: the title, Gutenberg's one-line summary and the contents. Each chapter's heading
// is its number alone, with its title ("Sara", "The Diamond Mines") on the next line, which stays off
// the cards. The transcription sets two spaces after a full stop and straight quotation marks, as
// typed; the spaces close up on the cards.
//
// Three lines set off from the text keep a line of their own (markVerse), and the two in capitals,
// which the junk filter would take for headings, stay: the brass plate on the Seminary's door ("MISS
// MINCHIN, / Select Seminary for Young Ladies.") and the signature of Sara's note to the Magician ("THE
// LITTLE GIRL IN THE ATTIC.").
//
// Passages: wholeUnits (scripts/works/en/_whole-prose.mjs), which keeps the 705-character sentence of
// Sara's errands in Chapter 10 and the short paragraph "The winter was a wretched one." that groupProse
// would drop. One speech of Becky's opens a quotation after a dash and before an apostrophe
// (--"'twarn't), which the chunker reads as a closing mark: it cuts the speech without closing it and
// puts a second mark in front. BECKY sets those two cards as the chunker sets any speech it cuts.

import { markVerse, VERSE, wholeUnits } from "./_whole-prose.mjs";

const SET_OFF = /^(?:MISS MINCHIN,|Select Seminary for Young Ladies\.|THE LITTLE GIRL IN THE ATTIC\.)$/;
const BECKY = { first: `""'Twarn't for you, miss,"`, next: "The missus is more like the head jailer" };

export default {
  id: "a-little-princess",
  title: "A Little Princess",
  language: "en",
  author: "Frances Hodgson Burnett",
  category: "fairy-tales-kids",
  yearLabel: "1905",
  description: "Sara Crewe at Miss Minchin's Seminary: show pupil, then attic drudge, and the magic of the Indian gentleman.",
  books: [
    {
      title: "A Little Princess",
      gutenberg: 146,
      units: (raw, helpers) => {
        const units = wholeUnits(
          helpers.parseProse(raw, {
            id: "a-little-princess",
            prepare: (text) => markVerse(text, (lines) => lines.length === 1 && SET_OFF.test(lines[0].trim()), (line) => /^\d{1,2}$/.test(line)),
            headings: [{ re: /^(\d{1,2})$/, label: (m) => `Chapter ${m[1]}` }],
            subtitles: true,
            keepParagraph: VERSE,
          }),
          helpers,
          { quoteStyle: "straight" },
        );
        const at = units.findIndex((unit) => unit.text.startsWith(BECKY.first));
        if (at < 0 || !units[at + 1].text.startsWith(BECKY.next)) throw new Error("a-little-princess: Becky's speech is not where it was");
        units[at].text = `${units[at].text.slice(1)}"`;
        units[at + 1].text = `"${units[at + 1].text}`;
        return units;
      },
    },
  ],
};
