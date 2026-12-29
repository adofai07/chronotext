// Project Gutenberg texts for the Spanish work modules (a helper, not a work: the name starts with "_"). The reader
// lives in scripts/lib/sources/gutenberg.mjs, where the modules of every language find it; this keeps the Spanish
// modules' imports.
//
//   gutenbergText(helpers, id, sha256) → the work's text: the build's fetchText, checked, without boilerplate
//
// What a Spanish file carries beyond Gutenberg's boilerplate (a transcriber's note, an index the transcriber added, an
// editor's prologue, notes or a vocabulary) is the module's to cut.

export { gutenbergText } from "../../lib/sources/gutenberg.mjs";
