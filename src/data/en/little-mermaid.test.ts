// The Little Mermaid (Andersen, ed. J. H. Stickney): checks the built book file directly
// (public/books/little-mermaid.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=little-mermaid --no-catalog
// The checks hold before and after the boundary review (see singleTaleChecks.ts).
import { expect, it } from "vitest";
import { describeTale } from "./singleTaleChecks";

describeTale(
  {
    id: "little-mermaid",
    title: "The Little Mermaid",
    author: "Hans Christian Andersen · ed. J. H. Stickney",
    yearLabel: "1837",
    gutenberg: 32572,
    opens: /^FAR out in the ocean, where the water is as blue as the prettiest cornflower/,
    closes: /for every tear a day is added to our time of trial\."$/,
    words: 9075,
    moments: [
      ["There dwell the Sea King and his subjects.", "Beginning"],
      ["At length the eldest was fifteen", "Beginning"],
      ["She held his head above the water", "Early"],
      ["ugly water snakes her little chickens", "Middle"],
      ['"I know what you want," said the sea witch.', "Middle"],
      ["the sound was like the weeping of a crocodile", "Late"],
      ["who called her his little foundling", "Late"],
      ["she flung it far from her into the waves", "Finale"],
      ["Among the daughters of the air", "Finale"],
    ],
    // A caption of the edition's plates, and the opening of the next tale, Buckwheat.
    absent: ["Before her stood the handsome young prince", "should chance, after a tempest", "BUCKWHEAT"],
  },
  ({ texts }) => {
    it("keeps the edition's capitals on the opening word only", () => {
      // As A Christmas Carol keeps "MARLEY was dead"; no other passage opens in capitals.
      expect(texts.filter((text) => /^\W*[A-Z]{2,}\b/.test(text))).toEqual([texts[0]]);
    });
  },
);
