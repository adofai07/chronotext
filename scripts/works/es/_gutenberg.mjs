// Project Gutenberg texts for the Spanish work modules (a helper, not a work: the name starts with "_").
//
//   gutenbergText(helpers, id, sha256) → the work's text: the build's fetchText, checked, without boilerplate
//
// Gutenberg updates its files in place (a corrected typo, a new header), so a file read today may not
// be the one a module was written against. The build's fetchText caches each file as downloaded
// (.cache/gutenberg/<id>.txt); this checks it against the SHA-256 the module pins, of the file as
// fetchText returns it, so that a refreshed cache bringing a new release fails loudly, and then strips
// Gutenberg's header, licence and credit line (stripGutenbergBoilerplate in scripts/lib/gutenberg.mjs).
// What a Spanish file carries beyond that (a transcriber's note, an index the transcriber added, an
// editor's prologue, notes or a vocabulary) is the module's to cut.

import { stripGutenbergBoilerplate } from "../../lib/gutenberg.mjs";
import { textSha256 } from "./_pin.mjs";

/**
 * The text of Gutenberg ebook `id` between its START and END markers, after checking that the file
 * fetchText returns has the SHA-256 `sha256`; throws otherwise, naming the digest it has now.
 */
export async function gutenbergText(helpers, id, sha256) {
  const raw = await helpers.fetchText(id);
  const actual = textSha256(raw);
  if (actual !== sha256) throw new Error(`Gutenberg #${id}: sha256 ${actual}, expected ${sha256} (the file has changed since it was pinned)`);
  return stripGutenbergBoilerplate(raw);
}
