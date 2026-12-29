// Tests for the `item` and `firstItem` options of groupStatute (scripts/works/ko/_lawgo.mjs), by which a statute in
// another language gives the way it numbers its lists, and for the room a German unit's long headings take. The
// grouping itself is tested in lawgo.test.mjs.

import { describe, expect, it } from "vitest";
import { splitSentences } from "../../lib/chunker.mjs";
import { groupStatute } from "./_lawgo.mjs";

/** A German statute's items ('1.', 'a)', 'aa)') and the first item of a list or sublist. */
const DE_ITEM = /^(?:\d+\.|[a-z]\)|[a-z]{2}\))\s/u;
const DE_FIRST_ITEM = /^(?:1\.|a\)|aa\))\s/u;
const line = (label) => `${label} die ${"zuständigen Stellen des Landes und der Gemeinden ".repeat(3).trim()}.`;
const BLOCKS = [{ headings: [], lines: ["§ 1 Als Behörden im Sinne dieses Gesetzes gelten die folgenden Stellen.", ...["a)", "aa)", "bb)", "b)", "aa)", "bb)", "c)"].map(line)] }];
const group = (options) => groupStatute(BLOCKS, { splitSentences: (text) => splitSentences(text, { lang: "de" }), lang: "de", ...options });
const firstLabels = (units) => units.map((unit) => unit.text.split(" ")[0]);

describe("groupStatute's item and firstItem", () => {
  it("keeps the first item of a list or sublist with what introduces it, by the statute's own numbering", () => {
    const units = group({ item: DE_ITEM, firstItem: DE_FIRST_ITEM });
    for (const label of firstLabels(units)) expect(["a)", "aa)"]).not.toContain(label);
    expect(units.map((unit) => unit.text).join("\n")).toBe(BLOCKS[0].lines.join("\n"));
    // The Korean numbering, the default, knows no 'a)' or 'aa)', and parts a sublist from the item it opens under.
    expect(firstLabels(group({}))).toContain("aa)");
  });

  it("takes only patterns without the g or y flag, which would remember where they last matched", () => {
    expect(() => group({ item: /^\d+\.\s/g })).toThrow(/item must be a RegExp without the g or y flag/);
    expect(() => group({ firstItem: /^1\.\s/y })).toThrow(/firstItem must be a RegExp/);
    expect(() => group({ item: "1." })).toThrow(/item must be a RegExp/);
  });
});

describe("groupStatute after long headings", () => {
  it("cuts a block's first line short enough to share a passage with the headings no cut may follow", () => {
    // Made up in the shape of BGB § 305 as gesetze-im-internet.de gives it: headings of 100 and 66 characters, and an
    // Absatz of three sentences (563 characters), which alone fits a card (683) but not after its headings.
    const sentence = (n) => `(${n}) Allgemeine Geschäftsbedingungen sind alle für eine Vielzahl von Verträgen vorformulierten Vertragsbedingungen, die eine Vertragspartei der anderen bei Abschluss eines Vertrags stellt.`;
    const absatz = [sentence(1), sentence(2), sentence(3)].join(" ");
    const blocks = [
      {
        headings: ["Abschnitt 2 Gestaltung rechtsgeschäftlicher Schuldverhältnisse durch Allgemeine Geschäftsbedingungen", "§ 305 Einbeziehung Allgemeiner Geschäftsbedingungen in den Vertrag"],
        lines: [absatz, "(2) Sie werden nur dann Bestandteil eines Vertrags, wenn der Verwender bei Vertragsschluss darauf hinweist."],
      },
    ];
    const units = groupStatute(blocks, { splitSentences: (text) => splitSentences(text, { lang: "de" }), lang: "de" });
    expect(units.length).toBeGreaterThan(1);
    expect(units[0].text.startsWith(`${blocks[0].headings.join("\n")}\n(1) Allgemeine`)).toBe(true);
    for (const unit of units) expect(unit.text.length).toBeLessThanOrEqual(683);
    expect(units.map((unit, i) => (i ? unit.joinBefore : "") + unit.text).join("")).toBe([...blocks[0].headings, ...blocks[0].lines].join("\n"));
  });
});
