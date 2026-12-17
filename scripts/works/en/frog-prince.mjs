// The Frog Prince, the Brothers Grimm's "Der Froschkönig oder der eiserne Heinrich" (Kinder- und
// Hausmärchen no. 1, 1812), cut from Grimms' Fairy Tales (Gutenberg #2591), the same collection as
// cinderella, snow-white and hansel-and-gretel.
//
// The text's own heading is "THE FROG-PRINCE" (Margaret Hunt's "The Frog-King, or Iron Henry" is a
// different translation, not in this collection); the tale runs from under it to the next heading,
// CAT AND MOUSE IN PARTNERSHIP. The translation is the one the collection credits, Edgar Taylor's as
// revised by Marian Edwardes: the frog sleeps three nights on the princess's pillow and wakes a
// prince, and faithful Heinrich rides behind the coach.
//
// The frog's verse at the door ("Open the door, my princess dear…") comes three times; the tale kind
// keeps each copy on one card with the sentence that brings it in, so no two passages are the same.
//
// Built with the built-in "tale" kind: the tight 1–2 sentence profile, and five stage sections
// (Beginning, Early, Middle, Late, Finale) for a tale with no chapters.

export default {
  id: "frog-prince",
  title: "The Frog Prince",
  language: "en",
  author: "Brothers Grimm · tr. Edgar Taylor & Marian Edwardes",
  category: "fairy-tales-kids",
  yearLabel: "1812",
  description: "Grimms' 'The Frog-Prince': the golden ball in the spring, the frog's knock at the door and three nights on the princess's pillow.",
  books: [
    {
      title: "The Frog Prince",
      gutenberg: 2591,
      kind: "tale",
      tale: { start: /^THE FROG-PRINCE$/, end: /^CAT AND MOUSE IN PARTNERSHIP$/ },
    },
  ],
};
