// Project Gutenberg texts for the work modules of any language, and where the build fetches them from.
//
//   gutenbergText(helpers, id, sha256) → the work's text: the build's fetchText, checked, without boilerplate
//   gutenbergUrls(id)                  → the URLs the build's fetchText tries for ebook `id`, in order
//
// Gutenberg updates its files in place (a corrected typo, a new header), so a file read today may not be the one a
// module was written against. The build's fetchText caches each file as downloaded (.cache/gutenberg/<id>.txt);
// gutenbergText checks it against the SHA-256 the module pins, of the file as fetchText returns it, so that a
// refreshed cache bringing a new release fails loudly, and then strips Gutenberg's header, licence and credit line
// (stripGutenbergBoilerplate in scripts/lib/gutenberg.mjs). What a file carries beyond that (a transcriber's note, an
// index the transcriber added, an editor's prologue, notes or a vocabulary) is the module's to cut.
//
// Fetching: Gutenberg's robot policy asks automated clients to use a mirror, not www.gutenberg.org, so the build reads
// from gutenberg.pglaf.org, the Foundation's own mirror. It carries the generated files of cache/epub/ (pg<id>.txt),
// which are what the main site serves: on 29 Dec 2026 the mirror's copies of 14 cached files (8 of them pinned) were
// byte for byte the files cached from the main site, except where Gutenberg had regenerated a file since it was
// cached (3 of them: an ISBN line added to the header and a donation line to the footer, with the same text between
// the markers). Where the generated file is missing, the build falls back to the mirror's copy of the ftp
// tree, <id>-0.txt (the UTF-8 file) in the folder the id's digits name (2000 → 2/0/0/2000/, 5 → 0/5/), whose header
// is older: a module pins the file it was written against, so it is never swapped for the other quietly.

import { stripGutenbergBoilerplate } from "../gutenberg.mjs";
import { textSha256 } from "./pin.mjs";

/** The mirror the build reads Gutenberg's files from (see the header). */
export const GUTENBERG_MIRROR = "https://gutenberg.pglaf.org";

/** The folder of ebook `id` in Gutenberg's ftp tree: one folder per digit but the last, then the id (5 → "0/5"). */
export function ftpFolder(id) {
  const digits = String(id);
  if (!/^[1-9]\d*$/.test(digits)) throw new Error(`Gutenberg: bad ebook number ${id}`);
  return digits.length === 1 ? `0/${digits}` : `${[...digits.slice(0, -1)].join("/")}/${digits}`;
}

/** The URLs the build's fetchText tries for ebook `id`, in order: the generated file, then the ftp tree's UTF-8 file. */
export function gutenbergUrls(id) {
  return [`${GUTENBERG_MIRROR}/cache/epub/${id}/pg${id}.txt`, `${GUTENBERG_MIRROR}/${ftpFolder(id)}/${id}-0.txt`];
}

/**
 * The text of Gutenberg ebook `id` between its START and END markers, after checking that the file fetchText returns
 * has the SHA-256 `sha256`; throws otherwise, naming the digest it has now.
 */
export async function gutenbergText(helpers, id, sha256) {
  const raw = await helpers.fetchText(id);
  const actual = textSha256(raw);
  if (actual !== sha256) throw new Error(`Gutenberg #${id}: sha256 ${actual}, expected ${sha256} (the file has changed since it was pinned)`);
  return stripGutenbergBoilerplate(raw);
}
