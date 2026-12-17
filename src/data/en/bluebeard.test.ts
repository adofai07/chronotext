// Bluebeard (Perrault, tr. Charles Welsh, as "Blue Beard"): checks the built book file directly
// (public/books/bluebeard.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=bluebeard --no-catalog
// The checks hold before and after the boundary review (see singleTaleChecks.ts).
import { describeTale } from "./singleTaleChecks";

describeTale({
  id: "bluebeard",
  title: "Bluebeard",
  author: "Charles Perrault · tr. Charles Welsh",
  yearLabel: "1697",
  gutenberg: 17208,
  opens: /^Once upon a time there was a man who had fine houses, both in town and country/,
  closes: /a very worthy gentleman, who made her forget the sorry time she had passed with Blue Beard\.$/,
  words: 1820,
  moments: [
    ["this man had a blue beard", "Beginning"],
    ["But as for this little key", "Beginning"],
    ["several dead women were scattered about the floor", "Early"],
    ["How comes this stain upon the key?", "Middle"],
    ["Anne, sister Anne, do you see any one coming?", "Late"],
    ["There they ran their swords through his body", "Finale"],
  ],
  // The next tale in The Tales of Mother Goose, The Fairy, and a caption of the volume's pictures.
  absent: ["a widow who had two daughters", "NOTHING YOU MAY NOT EXPECT", "Moral"],
});
