// Tests for the vendored-OCR reader, scripts/lib/sources/ocr.mjs. The Spanish name (scripts/works/es/_ocr.mjs) has
// fuller tests beside it, the vendored ZIPs among them; these check the shared reader itself, on a German text whose
// ß and umlauts are two bytes each in UTF-8 and one code unit each in the string. The ZIP is built in a temporary
// folder with the writer the correction script vendors them with (zipBytes in scripts/ocr/correct.mjs).

import { createHash } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { zipBytes } from "../../ocr/correct.mjs";
import * as spanish from "../../works/es/_ocr.mjs";
import { ocrSources } from "./ocr.mjs";

const tmp = mkdtempSync(join(tmpdir(), "sources-ocr-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

describe("ocrSources", () => {
  it("gives each source's text and pages, with page bounds as string indices, and checks the pinned digest", () => {
    const text = "Vorrede.\n\nDie Größe der Straße überraschte ihn.";
    const bytes = zipBytes([
      ["K-0001.txt", Buffer.from(text, "utf8")],
      ["K-0001.pages.json", Buffer.from(JSON.stringify({ source: "K-0001", pages: [[5, "iii", 0, 8], [6, "1", 10, [...text].length]] }), "utf8")],
    ]);
    const file = join(tmp, "work-ocr.zip");
    writeFileSync(file, bytes);
    const sha = createHash("sha256").update(bytes).digest("hex");
    const [source] = ocrSources(file, sha);
    expect(source.source).toBe("K-0001");
    expect(source.text.slice(source.pages[1].start, source.pages[1].end)).toBe("Die Größe der Straße überraschte ihn.");
    expect(source.pages[0]).toEqual({ page: 5, label: "iii", start: 0, end: 8 });
    expect(() => ocrSources(file, "0".repeat(64))).toThrow(/SHA-256/);
  });

  it("is what the Spanish modules import", () => {
    expect(spanish.ocrSources).toBe(ocrSources);
  });
});
