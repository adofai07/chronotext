// The Emperor's New Clothes (Andersen, ed. J. H. Stickney): checks the built book file directly
// (public/books/emperors-new-clothes.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=emperors-new-clothes --no-catalog
// The checks hold before and after the boundary review (see singleTaleChecks.ts).
import { describeTale } from "./singleTaleChecks";

describeTale({
  id: "emperors-new-clothes",
  title: "The Emperor's New Clothes",
  author: "Hans Christian Andersen · ed. J. H. Stickney",
  yearLabel: "1837",
  gutenberg: 32572,
  opens: /^MANY years ago there was an emperor who was so fond of new clothes that he spent all his money on them\./,
  closes: /the chamberlains held up the train that was not there at all\.$/,
  words: 1720,
  moments: [
    ["two rascals, who gave themselves out as weavers", "Beginning"],
    ['"Heaven save us!" thought the old man, opening his eyes wide.', "Early"],
    ["Am I a fool?", "Middle"],
    ["as light as a spider's web", "Late"],
    ['"But he has nothing on!" said a little child.', "Finale"],
  ],
  // The next tale, Great Claus and Little Claus.
  absent: ["GREAT CLAUS", "Little Claus"],
});
