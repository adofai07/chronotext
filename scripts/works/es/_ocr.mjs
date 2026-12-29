// OCR texts vendored as ZIPs, for the Spanish works read from scans (a helper, not a work: the name starts with "_").
// The reader lives in scripts/lib/sources/ocr.mjs, where the modules of every language find it; this keeps the
// Spanish modules' imports.
//
// - ocrSources(file, sha256) → [{ source, text, pages: [{ page, label, start, end }] }], the sources in the ZIP's
//   order; a page's start and end (end exclusive) index the text as a JavaScript string does, in UTF-16 code units

export { ocrSources } from "../../lib/sources/ocr.mjs";
