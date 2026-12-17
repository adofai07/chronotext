// King Lear, William Shakespeare (first played in 1606, printed in 1608 and in the First Folio of 1623),
// in the PG Shakespeare Team's text: Project Gutenberg #1532, from the same team as the Hamlet (#1524)
// and Romeo and Juliet (#1513) of the catalog. Public domain.
//
// Scope: all five acts, from Kent's "I thought the King had more affected the Duke of Albany than
// Cornwall." (Act I, Scene I) to Edgar's "Shall never see so much, nor live so long." (Act V, Scene
// III). Left out: the Contents, the Dramatis Personae and the stage directions.
//
// Read with the built-in "play" kind (parsePlay in scripts/lib/parsers.mjs), where a speech goes on
// after a stage direction ("Poor naked wretches, wheresoe’er you are", "But who comes here? My father,
// poorly led?") and the play starts at its first scene, after the Dramatis Personae's "FOOL.". The
// letters read aloud (Edgar's, as Edmund forged it; Goneril's to Edmund; the Herald's proclamation)
// stay in the speech of the reader, their "[_Reads._]" gone.
//
// Directions: besides those set in by a space or opening with Enter or Exit, one is set flush left
// like a speech (DIRECTIONS). Two asides are bracketed with their full stop outside the italics
// ("[_Pointing to Lear_.]", "[_Aside_.]") and go like the rest.
//
// Labels: "Act I, Scene I" to "Act V, Scene III", as Hamlet's.

/** The first line of the one stage direction set flush left with no Enter or Exit (Act IV, Scene VII). */
const DIRECTIONS = /^Lear on a bed, asleep, soft$/;

export default {
  id: "king-lear",
  title: "King Lear",
  language: "en",
  author: "William Shakespeare",
  category: "plays-epics",
  yearLabel: "c. 1606",
  description: "The complete play, from the division of the kingdom among Lear's daughters through the storm on the heath to the dead march.",
  books: [{ title: "King Lear", gutenberg: 1532, kind: "play", play: { directions: DIRECTIONS } }],
};
