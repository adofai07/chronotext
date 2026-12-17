// Puss in Boots (Le Maître chat ou le Chat botté, 1697), Charles Perrault, "a new translation by Charles
// Welsh": The Tales of Mother Goose as First Collected by Charles Perrault in 1696 (D. C. Heath, 1901),
// Project Gutenberg #17208, where the tale is "The Master Cat, or Puss in Boots". Welsh leaves out
// Perrault's verse morals, so the tale ends with Puss a great lord.
//
// The built-in "tale" kind cuts the tale from its heading to the next one's (Riquet with the Tuft), drops
// the illustration and groups 1–2 sentences a passage, labelled by stage of the story.

export default {
  id: "puss-in-boots",
  title: "Puss in Boots",
  language: "en",
  author: "Charles Perrault · tr. Charles Welsh",
  category: "fairy-tales-kids",
  yearLabel: "1697",
  description: "From The Tales of Mother Goose: the miller's youngest son, the Marquis of Carabas and the ogre who turned himself into a mouse.",
  books: [
    {
      title: "Puss in Boots",
      gutenberg: 17208,
      kind: "tale",
      tale: { start: /^THE MASTER CAT, OR PUSS IN BOOTS\.$/, end: /^RIQUET WITH THE TUFT\.$/ },
    },
  ],
};
