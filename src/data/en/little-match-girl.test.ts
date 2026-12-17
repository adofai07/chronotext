// The Little Match Girl (Andersen, tr. Charles Boner): checks the built book file directly
// (public/books/little-match-girl.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=little-match-girl --no-catalog
// The checks hold before and after the boundary review (see singleTaleChecks.ts).
import { describeTale } from "./singleTaleChecks";

describeTale({
  id: "little-match-girl",
  title: "The Little Match Girl",
  author: "Hans Christian Andersen · tr. Charles Boner",
  yearLabel: "1845",
  gutenberg: 31103,
  opens: /^Most terribly cold it was; it snowed, and was nearly quite dark, and evening—the last evening of the year\./,
  closes: /with her grandmother she had entered on the joys of a new year\.$/,
  words: 1016,
  moments: [
    ["a poor little girl, bareheaded", "Beginning"],
    ['"Rischt!" how it blazed', "Middle"],
    ["the goose hopped down from the dish", "Middle"],
    ["when a star falls, a soul ascends to God", "Late"],
    ['"Grandmother!" cried the little one', "Finale"],
    ["frozen to death on the last evening of the old year", "Finale"],
  ],
  // The caption of the volume's picture, and the next tale, The Red Shoes.
  absent: ["MATCH GIRL", "Red Shoes", "very pretty and delicate"],
});
