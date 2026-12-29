// USFM Bibles for the Spanish work modules (a helper, not a work: the name starts with "_"), such as eBible.org's
// Reina-Valera 1909 (spaRV1909_usfm.zip). The reader lives in scripts/lib/sources/usfm.mjs, where the modules of
// every language find it; this keeps the Spanish modules' imports.
//
//   loadUsfmZip(helpers, url, sha256, name) → the ZIP's bytes through fetchBytes, checked by SHA-256
//   usfmBible(files, { empty })             → the 66 books in BIBLE_CANON order, from readZip's Map
//   usfmBook(text)                          → { code, name, chapters: [[{ verse, text }]], empty } of one file

export { USFM_CODES, loadUsfmZip, usfmBible, usfmBook } from "../../lib/sources/usfm.mjs";
