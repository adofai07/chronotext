// The Bremen Town Musicians, the Brothers Grimm's "Die Bremer Stadtmusikanten" (Kinder- und
// Hausmärchen no. 27, 1819), cut from Grimms' Fairy Tales (Gutenberg #2591), the same collection as
// cinderella, snow-white and hansel-and-gretel.
//
// The text's own heading is "THE TRAVELLING MUSICIANS" (Margaret Hunt's "The Bremen Town-Musicians"
// is a different translation, not in this collection); the tale runs from under it to the next
// heading, OLD SULTAN. The translation is the one the collection credits, Edgar Taylor's as revised by
// Marian Edwardes, in which the four set out for "the great city" and Bremen is never named.
//
// Built with the built-in "tale" kind: the tight 1–2 sentence profile, and five stage sections
// (Beginning, Early, Middle, Late, Finale) for a tale with no chapters.

export default {
  id: "bremen-town-musicians",
  title: "The Bremen Town Musicians",
  language: "en",
  author: "Brothers Grimm · tr. Edgar Taylor & Marian Edwardes",
  category: "fairy-tales-kids",
  yearLabel: "1819",
  description: "Grimms' 'The Travelling Musicians': the ass, the dog, the cat and the cock, their concert at the window and the robbers' house.",
  books: [
    {
      title: "The Bremen Town Musicians",
      gutenberg: 2591,
      kind: "tale",
      tale: { start: /^THE TRAVELLING MUSICIANS$/, end: /^OLD SULTAN$/ },
    },
  ],
};
