// Digests that pin what a Spanish work module reads (a helper, not a work: the name starts with "_"). They live in
// scripts/lib/sources/pin.mjs, where the modules of every language find them; this keeps the Spanish modules' imports.
//   textSha256(value)               → the SHA-256 of a string as UTF-8, or of any other value as JSON
//   pinned(value, sha256, what)     → value, or throws naming what changed and the digest it has now

export { pinned, textSha256 } from "../../lib/sources/pin.mjs";
