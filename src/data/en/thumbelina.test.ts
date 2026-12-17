// Thumbelina (Andersen, tr. Mary Howitt, as "Tommelise"): checks the built book file directly
// (public/books/thumbelina.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=thumbelina --no-catalog
// The checks hold before and after the boundary review (see singleTaleChecks.ts).
import { expect, it } from "vitest";
import { describeTale } from "./singleTaleChecks";

describeTale(
  {
    id: "thumbelina",
    title: "Thumbelina",
    author: "Hans Christian Andersen · tr. Mary Howitt",
    yearLabel: "1835",
    gutenberg: 43600,
    opens: /^Once upon a time, a beggar woman went to the house of a poor peasant, and asked for something to eat\./,
    closes: /for him it sang,—"Quivit, quivit!" and from the swallow, therefore, have we this history\.$/,
    words: 4358,
    moments: [
      ["a beggar woman went to the house of a poor peasant", "Beginning"],
      ["a large stag-beetle came flying towards her", "Early"],
      ["for he was only a mole", "Middle"],
      ["It was the bird's heart.", "Middle"],
      ['"Snick, snack!" said the fieldmouse', "Late"],
      ["We will call thee Maia!", "Finale"],
    ],
    // The tales on either side in Wonderful Stories for Children: The Naughty Boy and The Rose-Elf.
    absent: ["naughty Love", "ROSE-ELF", "There grew a rose-tree"],
  },
  ({ passageWith }) => {
    it("keeps the flower-angel's wedding, one sentence of 537 characters, on a card of its own", () => {
      const wedding = passageWith("Yes, he was really and truly a little man");
      expect(wedding).toMatch(/fly from flower to flower,—that was such a delight!$/);
      expect(wedding.length).toBeGreaterThanOrEqual(537);
    });

    it("reads as both 1846 printings do where the transcription slipped", () => {
      expect(passageWith("there sat upon the pointal a little tiny girl")).toContain("and, therefore, the woman called her Tommelise.");
      expect(passageWith("such a deal of learning,")).toContain("although he made but little of the sun and the beautiful flowers");
      const all = passageWith("Tommelise gave herself no trouble about him") + passageWith("a little tiny girl, so delicate and lovely");
      expect(all).not.toMatch(/pintail|deal of earning|of the sum\b|therefore, woman/);
    });
  },
);
