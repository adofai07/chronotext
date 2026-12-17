// Bluebeard (La Barbe bleue, 1697), Charles Perrault, "a new translation by Charles Welsh": The Tales of
// Mother Goose as First Collected by Charles Perrault in 1696 (D. C. Heath, 1901), Project Gutenberg
// #17208, where the tale is "Blue Beard". Welsh leaves out Perrault's verse morals, so the tale ends with
// the widow's second marriage.
//
// The built-in "tale" kind cuts the tale from its heading to the next one's (The Fairy), drops the
// illustrations and groups 1–2 sentences a passage, labelled by stage of the story.

export default {
  id: "bluebeard",
  title: "Bluebeard",
  language: "en",
  author: "Charles Perrault · tr. Charles Welsh",
  category: "fairy-tales-kids",
  yearLabel: "1697",
  description: "From The Tales of Mother Goose: the little key to the forbidden closet, sister Anne on the tower and the brothers at the gate.",
  books: [{ title: "Bluebeard", gutenberg: 17208, kind: "tale", tale: { start: /^BLUE BEARD\.$/, end: /^THE FAIRY\.$/ } }],
};
