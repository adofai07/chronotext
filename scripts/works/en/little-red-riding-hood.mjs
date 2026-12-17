// Little Red Riding Hood, the Brothers Grimm's "Rotkäppchen" (Kinder- und Hausmärchen no. 26, 1812),
// cut from Grimms' Fairy Tales (Gutenberg #2591), the same collection as cinderella, snow-white and
// hansel-and-gretel.
//
// The text's own heading is "LITTLE RED-CAP [LITTLE RED RIDING HOOD]", the bracket included; the tale
// runs from under it to the next heading, THE ROBBER BRIDEGROOM. The collection credits Edgar Taylor
// and Marian Edwardes, but this tale is Margaret Hunt's translation (Household Tales, 1884; Gutenberg
// #5314) with a few words modernised ("thee" → "you"), so she is the translator named here.
//
// Scope: the whole tale, its coda included ("It also related that once when Red-Cap was again taking
// cakes…": the second wolf, drowned in the sausage-water trough).
//
// Built with the built-in "tale" kind: the tight 1–2 sentence profile, and five stage sections
// (Beginning, Early, Middle, Late, Finale) for a tale with no chapters.

export default {
  id: "little-red-riding-hood",
  title: "Little Red Riding Hood",
  language: "en",
  author: "Brothers Grimm · tr. Margaret Hunt",
  category: "fairy-tales-kids",
  yearLabel: "1812",
  description: "Grimms' 'Little Red-Cap': the path through the wood, the wolf in grandmother's bed and the huntsman's scissors.",
  books: [
    {
      title: "Little Red Riding Hood",
      gutenberg: 2591,
      kind: "tale",
      tale: { start: /^LITTLE RED-CAP \[LITTLE RED RIDING HOOD\]$/, end: /^THE ROBBER BRIDEGROOM$/ },
    },
  ],
};
