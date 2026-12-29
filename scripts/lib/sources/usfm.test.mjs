// Tests for the USFM reader, scripts/lib/sources/usfm.mjs. The Spanish name (scripts/works/es/_usfm.mjs) has fuller
// tests beside it, on the Reina-Valera 1909's markup; these check the shared reader on books in the other languages'
// spelling of their names and words.

import { describe, expect, it } from "vitest";
import * as spanish from "../../works/es/_usfm.mjs";
import { USFM_CODES, loadUsfmZip, usfmBible, usfmBook } from "./usfm.mjs";

describe("usfmBook", () => {
  it("reads a book whose \\h line and words are German or French, with their words' character styles", () => {
    const luther = usfmBook("\\id GEN\n\\h 1. Mose\n\\c 1\n\\p\n\\v 1 Am Anfang schuf Gott Himmel und \\w Erde\\w*.\n\\v 2 Und die Erde war wüst und leer.");
    expect(luther).toEqual({
      code: "GEN",
      name: "1. Mose",
      chapters: [[{ verse: 1, text: "Am Anfang schuf Gott Himmel und Erde." }, { verse: 2, text: "Und die Erde war wüst und leer." }]],
      empty: [],
    });
    const segond = usfmBook("\\id JHN\n\\h Jean\n\\c 1\n\\p\n\\v 1 Au commencement était la Parole\\f + \\ft note\\f*, et la Parole était avec Dieu.");
    expect(segond.chapters[0][0].text).toBe("Au commencement était la Parole, et la Parole était avec Dieu.");
  });

  it("is what the Spanish modules import", () => {
    expect([spanish.usfmBook, spanish.usfmBible, spanish.loadUsfmZip, spanish.USFM_CODES]).toEqual([usfmBook, usfmBible, loadUsfmZip, USFM_CODES]);
    expect(USFM_CODES).toHaveLength(66);
  });
});
