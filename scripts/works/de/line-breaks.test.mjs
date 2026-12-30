// Tests for scripts/works/de/_line-breaks.mjs, on lines shaped as the DTA keys them, read with _dta.mjs's teiDocument
// as the German works read them: Undine's "Nek-" / "kereien" and "den-" / "noch", Werther's "gleich-" / "wie",
// Eckermann's "ſo-" / "wie", and the suspended hyphens that stay ("weder Ost- noch West-Indien").

import { describe, expect, it } from "vitest";
import { teiDocument } from "./_dta.mjs";
import { ckAtBreaks, wordsAtBreaks } from "./_line-breaks.mjs";

/** The text of a TEI body of one paragraph, read as _dta.mjs reads it. */
const read = (p) => {
  const doc = teiDocument(`<TEI xmlns="http://www.tei-c.org/ns/1.0"><teiHeader/><text><body><div><p>${p}</p></div></body></text></TEI>`);
  return doc.body.items[0].div.items[0].text;
};

describe("ckAtBreaks", () => {
  it("spells ck where the print breaks it as k-k at a line's end, with its ¬ or a hyphen", () => {
    expect(read(ckAtBreaks("ihre Nek-<lb/>\nkereien und ihr Stük¬<lb/>\nken"))).toBe("ihre Neckereien und ihr Stücken");
  });

  it("reads across a page's end, its running head and signature", () => {
    expect(read(ckAtBreaks('zu druk¬<lb/>\n<fw place="bottom" type="sig">A 2</fw>\n<pb facs="#f0012" n="4"/>\n<fw place="top" type="header">Erstes Buch.</fw><lb/>\nken'))).toBe("zu drucken");
  });

  it("leaves a k after a c, which is two words' k, and a k-k inside a line", () => {
    expect(read(ckAtBreaks("zurück¬<lb/>\nkehren, ein Dank-kreis"))).toBe("zurückkehren, ein Dank-kreis");
  });
});

describe("wordsAtBreaks", () => {
  it("reads dennoch, dannoch, gleichwie and sowie broken at a line's end as one word, with the marks after them", () => {
    expect(read(wordsAtBreaks("ob sie nicht den-<lb/>\nnoch einmal Schaden nimmt"))).toBe("ob sie nicht dennoch einmal Schaden nimmt");
    expect(read(wordsAtBreaks("Den¬<lb/>\nnoch, sagt’ er, dan¬<lb/>\nnoch!"))).toBe("Dennoch, sagt’ er, dannoch!");
    expect(read(wordsAtBreaks("herumtaumeln, gleich-<lb/>\nwie jene"))).toBe("herumtaumeln, gleichwie jene");
    expect(read(wordsAtBreaks("ſo¬<lb/>\nwie die Zeit"))).toBe("sowie die Zeit");
  });

  it("keeps the hyphen of a word left for the next to finish, and a word that only ends in those letters", () => {
    expect(read(wordsAtBreaks("weder in Oſt-<lb/>\nnoch Weſt-Indien, Kriegs-<lb/>\nals Friedenszeiten"))).toBe("weder in Ost- noch West-Indien, Kriegs- als Friedenszeiten");
    expect(read(wordsAtBreaks("ein Garten-<lb/>\nnoch, ein Gar¬<lb/>\nten"))).toBe("ein Garten- noch, ein Garten");
  });
});
