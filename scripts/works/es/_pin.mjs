// Digests that pin what a Spanish work module reads (a helper, not a work: the name starts with "_").
//
// A source that serves its current state (a Gutenberg file Gutenberg may update, a page rendered over
// scan pages proofreaders keep editing, BOE's consolidated text after an amendment) is held fixed by
// the cache, and a module pins the digest of what it takes, so that a refreshed cache bringing a change
// fails loudly instead of changing the book quietly.
//   textSha256(value)               → the SHA-256 of a string as UTF-8, or of any other value as JSON
//   pinned(value, sha256, what)     → value, or throws naming what changed and the digest it has now

import { createHash } from "node:crypto";

/** The SHA-256, as hex, of a string or Buffer as it is, or of any other value as JSON. */
export function textSha256(value) {
  const data = typeof value === "string" || Buffer.isBuffer(value) ? value : JSON.stringify(value);
  return createHash("sha256").update(data).digest("hex");
}

/**
 * Returns `value` when its textSha256 is `sha256`, and otherwise throws, naming `what` and the digest
 * it has now, so that the change is read before the new digest is pinned.
 */
export function pinned(value, sha256, what) {
  const actual = textSha256(value);
  if (actual !== sha256) throw new Error(`${what}: the text has changed (sha256 ${actual})`);
  return value;
}
