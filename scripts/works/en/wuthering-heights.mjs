// Wuthering Heights, Emily Brontë (1847).
//
// Source: Project Gutenberg #768. Scope: the 34 chapters, from Lockwood's "1801—I have just returned
// from a visit to my landlord" to the three headstones on the slope next the moor. Grouped as the built-in
// "prose" kind groups, keeping short fragments (see _gutenberg-prose.mjs).
//
// Scenes: rows of asterisks set off the extracts from Catherine's diary in Chapter III and mark where
// Lockwood's narrative and Nelly's take over from each other. They go, and no passage runs across one:
// Lockwood's "“Much.”" and Nelly's "“That’s good news.”" end their talk in Chapter X, and "Thus ended
// Mrs. Dean’s story." opens Lockwood's return in Chapter XXX.
//
// Labels: "Chapter N".
import { romanToInt } from "../../lib/parsers.mjs";
import { gutenbergProse } from "./_gutenberg-prose.mjs";

export default {
  id: "wuthering-heights",
  title: "Wuthering Heights",
  language: "en",
  author: "Emily Brontë",
  category: "novels",
  yearLabel: "1847",
  description: "Nelly Dean's story of Heathcliff and Catherine, from Lockwood's snowbound night to the three headstones on the moor.",
  books: [
    gutenbergProse({
      id: "wuthering-heights",
      title: "Wuthering Heights",
      gutenberg: 768,
      prose: { headings: [{ re: /^CHAPTER ([IVXL]+)$/, label: (m) => `Chapter ${romanToInt(m[1])}` }] },
    }),
  ],
};
