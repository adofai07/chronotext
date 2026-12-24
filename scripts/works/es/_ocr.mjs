// OCR texts vendored as ZIPs, for the Spanish works read from scans (a helper, not a work: the name starts with "_").
//
// scripts/ocr/correct.mjs corrects the texts scripts/ocr/ocr.py read and writes each work's to
// scripts/sources/<work id>/<name>-ocr.zip (see scripts/ocr/README.md): for each source, in reading order,
// <source>.txt, the text (UTF-8, LF), and <source>.pages.json, the pages that gave text as [page, printed number or
// null, start, end] in code point offsets. The ZIP is pinned by SHA-256 like the other vendored sources, so that a
// rerun of the correction cannot change a book quietly. Nothing is fetched.
//
// A text is the OCR's, corrected word by word and nothing more: the furniture, note calls and misreadings it keeps are
// the module's to take out or put right. So are the footnotes ocr.py did not find and ran into the text, which
// correct.mjs vendors only where they are in the public domain ("Footnotes" in scripts/ocr/README.md).
//
// - ocrSources(file, sha256) → [{ source, text, pages: [{ page, label, start, end }] }], the sources in the ZIP's
//   order; a page's start and end (end exclusive) index the text as a JavaScript string does, in UTF-16 code units

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { readZip } from "../../lib/zip.mjs";

const loaded = new Map();

/** The UTF-16 index of each code point offset of `text`, and of its end. */
function unitOffsets(text) {
  const offsets = [];
  let unit = 0;
  for (const ch of text) {
    offsets.push(unit);
    unit += ch.length;
  }
  offsets.push(unit);
  return offsets;
}

/**
 * The sources of a vendored OCR ZIP, each with its text and its pages. Throws unless the file has the pinned
 * SHA-256, and unless every text comes with its page index and the pages lie in order within it. Each file is read
 * once per process.
 */
export function ocrSources(file, sha256) {
  const key = `${file}#${sha256}`;
  if (!loaded.has(key)) {
    const bytes = readFileSync(file);
    const actual = createHash("sha256").update(bytes).digest("hex");
    if (actual !== sha256) throw new Error(`${file}: SHA-256 ${actual}, expected ${sha256}`);
    const entries = readZip(bytes);
    const sources = [];
    for (const [name, data] of entries) {
      if (name.endsWith(".pages.json")) continue;
      if (!name.endsWith(".txt")) throw new Error(`${file}: unexpected entry ${name}`);
      const source = name.slice(0, -".txt".length);
      const index = entries.get(`${source}.pages.json`);
      if (!index) throw new Error(`${file}: ${name} has no ${source}.pages.json`);
      const text = data.toString("utf8");
      const units = unitOffsets(text);
      let last = 0;
      const pages = JSON.parse(index.toString("utf8")).pages.map(([page, label, start, end]) => {
        if (!(start >= last && end >= start && end < units.length)) throw new Error(`${file}: ${source} page ${page} is out of order or out of the text`);
        last = end;
        return { page, label, start: units[start], end: units[end] };
      });
      sources.push({ source, text, pages });
    }
    loaded.set(key, sources);
  }
  return loaded.get(key);
}
