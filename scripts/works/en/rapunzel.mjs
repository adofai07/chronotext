// Rapunzel, the Brothers Grimm's "Rapunzel" (Kinder- und Hausmärchen no. 12, 1812), cut from Grimms'
// Fairy Tales (Gutenberg #2591), the same collection as cinderella, snow-white and hansel-and-gretel.
//
// The text's own heading is "RAPUNZEL"; the tale runs from under it to the next heading, FUNDEVOGEL.
// The collection credits Edgar Taylor and Marian Edwardes, but this tale is Margaret Hunt's
// translation (Household Tales, 1884; Gutenberg #5314), modernised ("What aileth thee" → "What ails
// you") and lightly abridged in this collection (a clause on the wife's longing is cut, a few phrases
// reworded), so she is the translator named here. Her gloss "rampion (rapunzel)" is part of the
// translation and stays.
//
// The enchantress's call ("Rapunzel, Rapunzel, / Let down your hair to me.") comes four times; the
// tale kind keeps each copy on one card with the sentence that brings it in, so no two passages are
// the same.
//
// Built with the built-in "tale" kind: the tight 1–2 sentence profile, and five stage sections
// (Beginning, Early, Middle, Late, Finale) for a tale with no chapters.

export default {
  id: "rapunzel",
  title: "Rapunzel",
  language: "en",
  author: "Brothers Grimm · tr. Margaret Hunt",
  category: "fairy-tales-kids",
  yearLabel: "1812",
  description: "From Grimms' Fairy Tales: the stolen rampion, the tower with no door and the golden hair let down from its window.",
  books: [
    {
      title: "Rapunzel",
      gutenberg: 2591,
      kind: "tale",
      tale: { start: /^RAPUNZEL$/, end: /^FUNDEVOGEL$/ },
    },
  ],
};
