// The Ugly Duckling (Den grimme Ælling, 1843), Hans Christian Andersen, from Hans Andersen's Fairy
// Tales, First Series, edited by J. H. Stickney (Ginn and Company, 1886; this printing 1914): Project
// Gutenberg #32571. The edition names no translator: its preface says the text was "based upon a
// sentence-by-sentence comparison of the four or five translations current in Europe and America", so
// the editor is credited. The preface owns to "a slight abridgment" in two of the longer stories (The
// Snow Queen is one); this one is whole, and fuller than Gutenberg's #27200, which leaves out some of
// the ducks' talk.
//
// The built-in "tale" kind cuts the tale from its heading to the next one's (Little Ida's Flowers),
// drops the illustrations and groups 1–2 sentences a passage, labelled by stage of the story. The
// opening word keeps the edition's capitals ("IT was so beautiful in the country").

export default {
  id: "ugly-duckling",
  title: "The Ugly Duckling",
  language: "en",
  author: "Hans Christian Andersen · ed. J. H. Stickney",
  category: "fairy-tales-kids",
  yearLabel: "1843",
  description: "From Hans Andersen's Fairy Tales: the last egg to hatch, a hard winter alone and the swans on the lake in spring.",
  books: [{ title: "The Ugly Duckling", gutenberg: 32571, kind: "tale", tale: { start: /^THE UGLY DUCKLING$/, end: /^LITTLE IDA'S FLOWERS$/ } }],
};
