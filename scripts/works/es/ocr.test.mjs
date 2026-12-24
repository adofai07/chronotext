// Tests for the vendored-OCR helper, scripts/works/es/_ocr.mjs.
//
// The ZIPs of the first suites are built here, in a temporary folder, with the writer the correction script vendors
// them with (zipBytes in scripts/ocr/correct.mjs). "vendored OCR ZIPs" reads the ZIPs committed under
// scripts/sources/, which never need the network, and checks that they hold texts and page indexes only: the page
// maps ocr.py writes carry the editors' footnotes, which must not be vendored.

import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { readZip } from "../../lib/zip.mjs";
import { zipBytes } from "../../ocr/correct.mjs";
import { ocrSources } from "./_ocr.mjs";

const tmp = mkdtempSync(join(tmpdir(), "es-ocr-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

/** A ZIP of the given { name: string } entries in a file of the temporary folder: its path and SHA-256. */
function zipFile(name, files) {
  const bytes = zipBytes(Object.entries(files).map(([entry, text]) => [entry, Buffer.from(text, "utf8")]));
  const file = join(tmp, name);
  writeFileSync(file, bytes);
  return { file, sha: sha256(bytes) };
}

const index = (source, pages) => JSON.stringify({ source, pages });

describe("ocrSources", () => {
  // A pictograph Surya read into a page (U+1F5AB, two UTF-16 code units) moves every later page by one unit.
  const first = "Prólogo.\n\nDe los sos oios \u{1F5AB} tan fuerte mientre lorando.";
  const { file, sha } = zipFile("work-ocr.zip", {
    "B-0001.txt": first,
    "B-0001.pages.json": index("B-0001", [
      [3, null, 0, 8],
      [4, "231", 10, [...first].length],
    ]),
    "B-0002.txt": "Tornaba la cabeza.",
    "B-0002.pages.json": index("B-0002", [[1, "232", 0, 18]]),
  });

  it("gives each source's text and pages, in the ZIP's order, with page bounds as string indices", () => {
    const sources = ocrSources(file, sha);
    expect(sources.map((s) => s.source)).toEqual(["B-0001", "B-0002"]);
    const [a, b] = sources;
    expect(a.text).toBe(first);
    expect(a.pages).toEqual([
      { page: 3, label: null, start: 0, end: 8 },
      { page: 4, label: "231", start: 10, end: first.length },
    ]);
    expect(a.text.slice(a.pages[1].start, a.pages[1].end)).toBe("De los sos oios \u{1F5AB} tan fuerte mientre lorando.");
    expect(b.text.slice(b.pages[0].start, b.pages[0].end)).toBe("Tornaba la cabeza.");
  });

  it("reads a file once per process", () => {
    expect(ocrSources(file, sha)).toBe(ocrSources(file, sha));
  });

  it("throws on a file whose SHA-256 is not the pinned one", () => {
    expect(() => ocrSources(file, "0".repeat(64))).toThrow(/SHA-256/);
  });

  it("throws on a text without its page index, and on pages out of order or past the text", () => {
    const lone = zipFile("lone-ocr.zip", { "A.txt": "Texto." });
    expect(() => ocrSources(lone.file, lone.sha)).toThrow(/no A\.pages\.json/);
    const shuffled = zipFile("shuffled-ocr.zip", { "A.txt": "Uno. Dos.", "A.pages.json": index("A", [[2, null, 5, 9], [1, null, 0, 4]]) });
    expect(() => ocrSources(shuffled.file, shuffled.sha)).toThrow(/out of order/);
    const long = zipFile("long-ocr.zip", { "A.txt": "Uno.", "A.pages.json": index("A", [[1, null, 0, 40]]) });
    expect(() => ocrSources(long.file, long.sha)).toThrow(/out of the text/);
    const other = zipFile("other-ocr.zip", { "A.txt": "Uno.", "A.pages.json": index("A", [[1, null, 0, 4]]), "A.json": "{}" });
    expect(() => ocrSources(other.file, other.sha)).toThrow(/unexpected entry A\.json/);
  });
});

describe("vendored OCR ZIPs", () => {
  const SOURCES = fileURLToPath(new URL("../../sources/", import.meta.url));
  const zips = existsSync(SOURCES)
    ? readdirSync(SOURCES, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .flatMap((d) => readdirSync(join(SOURCES, d.name)).filter((f) => f.endsWith("-ocr.zip")).map((f) => `${d.name}/${f}`))
    : [];

  it.skipIf(!zips.length).each(zips)("%s holds texts and page indexes only", (zip) => {
    const file = join(SOURCES, zip);
    const bytes = readFileSync(file);
    const entries = readZip(bytes);
    for (const [name, data] of entries) {
      expect(name).toMatch(/^[\w.-]+\.(txt|pages\.json)$/);
      if (!name.endsWith(".pages.json")) continue;
      // [page, label, start, end] and nothing else: no footnotes, no dropped furniture.
      const parsed = JSON.parse(data.toString("utf8"));
      expect(Object.keys(parsed)).toEqual(["source", "pages"]);
      for (const page of parsed.pages) expect(page).toHaveLength(4);
    }
    const sources = ocrSources(file, sha256(bytes));
    expect(sources.length).toBeGreaterThan(0);
    for (const { text, pages } of sources) {
      expect(pages.length).toBeGreaterThan(0);
      expect(pages.at(-1).end).toBeLessThanOrEqual(text.length);
    }
  });
});
