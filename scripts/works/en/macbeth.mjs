// Macbeth, William Shakespeare (first played c. 1606, printed in the First Folio of 1623), in the PG
// Shakespeare Team's text: Project Gutenberg #1533, from the same team as the Hamlet (#1524) and Romeo
// and Juliet (#1513) of the catalog. Public domain.
//
// Scope: all five acts, from the Witches' "When shall we three meet again?" (Act I, Scene I) to
// Malcolm's last speech, "Whom we invite to see us crown’d at Scone." (Act V, Scene VIII), Hecate's
// scenes included as the Folio has them. Left out: the Contents, the Dramatis Personae and the stage
// directions.
//
// Read with the built-in "play" kind (parsePlay in scripts/lib/parsers.mjs), where a speech goes on
// after a stage direction ("Is this a dagger which I see before me", "The raven himself is hoarse", "I
// have liv’d long enough"), and which keeps the joint "MACBETH, LENNOX. What’s the matter?" and
// Siward's "Enter, sir, the castle." All of Macbeth's directions are set in by a space or bracketed,
// so the play needs no `directions` of its own.
//
// Labels: "Act I, Scene I" to "Act V, Scene VIII", as Hamlet's.

export default {
  id: "macbeth",
  title: "Macbeth",
  language: "en",
  author: "William Shakespeare",
  category: "plays-epics",
  yearLabel: "c. 1606",
  description: "The complete play, from the three Witches in thunder and lightning to Malcolm hailed King of Scotland.",
  books: [{ title: "Macbeth", gutenberg: 1533, kind: "play" }],
};
