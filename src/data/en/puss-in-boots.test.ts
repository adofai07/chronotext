// Puss in Boots (Perrault, tr. Charles Welsh): checks the built book file directly
// (public/books/puss-in-boots.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=puss-in-boots --no-catalog
// The checks hold before and after the boundary review (see singleTaleChecks.ts).
import { describeTale } from "./singleTaleChecks";

describeTale({
  id: "puss-in-boots",
  title: "Puss in Boots",
  author: "Charles Perrault · tr. Charles Welsh",
  yearLabel: "1697",
  gutenberg: 17208,
  opens: /^Once upon a time there was a miller who left no more riches to the three sons he had than his mill, his ass, and his cat\./,
  closes: /Puss became a great lord, and never ran after mice any more except for his diversion\.$/,
  words: 1700,
  moments: [
    ["the youngest nothing but the cat", "Beginning"],
    ["My Lord the Marquis of Carabas is drowning!", "Early"],
    ["you who are mowing", "Middle"],
    ["you shall see me now become a lion", "Late"],
    ["he changed himself into a mouse", "Finale"],
  ],
  // The tales on either side in The Tales of Mother Goose (Little Thumb, Riquet with the Tuft), and a
  // caption of the volume's pictures.
  absent: ["make his own way", "a son so ugly", "IS DROWNING", "Moral"],
});
