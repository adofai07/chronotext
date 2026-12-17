// Othello, William Shakespeare (first played c. 1604, printed in 1622 and in the First Folio of 1623),
// in the PG Shakespeare Team's text: Project Gutenberg #1531, from the same team as the Hamlet (#1524)
// and Romeo and Juliet (#1513) of the catalog. Public domain.
//
// Scope: all five acts, from Roderigo's "Tush, never tell me" in a Venice street (Act I, Scene I) to
// Lodovico's "This heavy act with heavy heart relate." (Act V, Scene II). Left out: the Contents, the
// Dramatis Personae and the stage directions.
//
// Read with the built-in "play" kind (parsePlay in scripts/lib/parsers.mjs), where a speech goes on
// after a stage direction: Iago's drinking songs and "Some wine, boys!", Desdemona's Willow song
// between "Lay by these:—" and "Nay, that’s not next.", and Othello's "O, balmy breath" after
// "[_Kissing her._]". The songs keep their lines, their italics and indents gone;
// Iago's prose runs on as the paragraphs it is ("It cannot be that Desdemona should long continue her
// love to the Moor,—put money in thy purse,—nor he his to her.").
//
// Directions: besides those that open with Enter or Exit, three are set flush left like a speech
// (DIRECTIONS). The two offstage cries of Act II, Scene I, "[_Within._] A sail, a sail, a sail!" and
// "[_Within._] A sail, a sail!", have no speaker heading and go as sound cues, like "[_Cry within_:
// “Help! help!”]" in Act II, Scene III; the speeches answer them ("What noise?", "But, hark! a sail.").
//
// Labels: "Act I, Scene I" to "Act V, Scene II", as Hamlet's.

/** The first lines of the stage directions set flush left with no Enter or Exit. */
const DIRECTIONS = /^(?:Brabantio appears above at a window\.|The Duke and Senators sitting at a table;|Desdemona in bed asleep; a light burning\.)/;

export default {
  id: "othello",
  title: "Othello",
  language: "en",
  author: "William Shakespeare",
  category: "plays-epics",
  yearLabel: "c. 1604",
  description: "The complete play, from Iago's night alarm in a Venice street to the tragic loading of the bed in Cyprus.",
  books: [{ title: "Othello", gutenberg: 1531, kind: "play", play: { directions: DIRECTIONS } }],
};
