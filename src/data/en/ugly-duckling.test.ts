// The Ugly Duckling (Andersen, ed. J. H. Stickney): checks the built book file directly
// (public/books/ugly-duckling.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=ugly-duckling --no-catalog
// The checks hold before and after the boundary review (see singleTaleChecks.ts).
import { it } from "vitest";
import { describeTale } from "./singleTaleChecks";

describeTale(
  {
    id: "ugly-duckling",
    title: "The Ugly Duckling",
    author: "Hans Christian Andersen · ed. J. H. Stickney",
    yearLabel: "1843",
    gutenberg: 32571,
    opens: /^IT was so beautiful in the country\. It was the summer time\./,
    closes: /"I never dreamed of such happiness as this while I was the despised ugly duckling\."$/,
    words: 3924,
    moments: [
      ["chattering away in Egyptian", "Beginning"],
      ["beware of the cat", "Early"],
      ['"Bang, bang," sounded in the air', "Middle"],
      ['"Can you lay eggs?"', "Middle"],
      ["frozen fast in the ice", "Late"],
      ["but a graceful and beautiful swan", "Finale"],
    ],
    // The captions of the edition's pictures end in "..."; the next tale is Little Ida's Flowers.
    absent: ["...", "LITTLE IDA", "My poor flowers"],
  },
  ({ passageWith }) => {
    it("keeps the ducks' talk that shorter texts of the tale leave out", () => {
      passageWith("I'm really beginning to be tired of it;");
      passageWith("A little biting will do him good.");
      passageWith("she is the highest born of them all and has Spanish blood");
    });
  },
);
