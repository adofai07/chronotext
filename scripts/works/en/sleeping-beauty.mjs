// Sleeping Beauty, the Brothers Grimm's "Dornröschen" (Kinder- und Hausmärchen no. 50, 1812), cut
// from Grimms' Fairy Tales (Gutenberg #2591), the same collection as cinderella, snow-white and
// hansel-and-gretel.
//
// The text's own heading is "BRIAR ROSE"; the tale runs from under it to the next heading, THE DOG AND
// THE SPARROW. The translation is the one the collection credits, Edgar Taylor's as revised by Marian
// Edwardes: thirteen fairies (not wise women), and a fish, not a frog, foretells the princess's birth.
//
// Built with the built-in "tale" kind: the tight 1–2 sentence profile, and five stage sections
// (Beginning, Early, Middle, Late, Finale) for a tale with no chapters.

export default {
  id: "sleeping-beauty",
  title: "Sleeping Beauty",
  language: "en",
  author: "Brothers Grimm · tr. Edgar Taylor & Marian Edwardes",
  category: "fairy-tales-kids",
  yearLabel: "1812",
  description: "Grimms' 'Briar Rose': the thirteenth fairy, the spindle in the old tower and the hundred years' sleep behind the thorns.",
  books: [
    {
      title: "Sleeping Beauty",
      gutenberg: 2591,
      kind: "tale",
      tale: { start: /^BRIAR ROSE$/, end: /^THE DOG AND THE SPARROW$/ },
    },
  ],
};
