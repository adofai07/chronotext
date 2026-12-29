// Tests for the quotation marks joinUnits (scripts/lib/repeats.mjs) drops where two units a work cut inside a
// quotation are joined again, by language. The joins themselves are tested in ingest.test.mjs.

import { describe, expect, it } from "vitest";
import { REOPEN, joinUnits, mergeRepeats } from "./repeats.mjs";

const unit = (text, extra = {}) => ({ bookIndex: 0, section: "1", text, ...extra });

describe("joinUnits by language", () => {
  it("drops the „“ and »« a German work added, which close the other way round", () => {
    const low = [unit("„Komm her,“", { closes: "“" }), unit("„sagte er.“", { opens: "„" })];
    expect(joinUnits(low[0], low[1], " ", "de").text).toBe("„Komm her, sagte er.“");
    const guillemets = [unit("»Komm her,«", { closes: "«" }), unit("»sagte er.«", { opens: "»" })];
    expect(joinUnits(guillemets[0], guillemets[1], " ", "de").text).toBe("»Komm her, sagte er.«");
    // A quotation inside a quotation, closed innermost first and reopened outermost first.
    const nested = [unit("»Er rief: ›Halt,‹«", { closes: "‹«" }), unit("»›oder ich schieße!‹«", { opens: "»›" })];
    expect(joinUnits(nested[0], nested[1], " ", "de").text).toBe("»Er rief: ›Halt, oder ich schieße!‹«");
    // A print that closes „ with ”, and a Swiss one that quotes «…».
    expect(joinUnits(unit("„Ja,”", { closes: "”" }), unit("„nein.”", { opens: "„" }), " ", "de").text).toBe("„Ja, nein.”");
    expect(joinUnits(unit("«Ja,»", { closes: "»" }), unit("«nein.»", { opens: "«" }), " ", "de").text).toBe("«Ja, nein.»");
  });

  it("drops the « » a French work added with the no-break spaces inside them", () => {
    const words = [unit("«\u202FViens,\u202F»", { closes: "\u202F»" }), unit("«\u202Fdit-il.\u202F»", { opens: "«\u202F" })];
    expect(joinUnits(words[0], words[1], " ", "fr").text).toBe("«\u202FViens, dit-il.\u202F»");
    // Spanish adds no space inside its marks, and does not read one as part of them.
    expect(joinUnits(words[0], words[1], " ", "es").text).toBe("«\u202FViens,\u202F» «\u202Fdit-il.\u202F»");
  });

  it("keeps marks that do not mirror each other in the units' language, which are the source's own", () => {
    // In German « closes; in Spanish it never does, so a Spanish unit's « is its text.
    const german = [unit("»Ja,«", { closes: "«" }), unit("»nein.«", { opens: "»" })];
    expect(joinUnits(german[0], german[1], " ", "es").text).toBe("»Ja,« »nein.«");
    expect(joinUnits(unit("„Ja,“", { closes: "“" }), unit("»nein.«", { opens: "»" }), " ", "de").text).toBe("„Ja,“ »nein.«");
    expect(REOPEN.default["«"]).toBeUndefined();
  });

  it("takes a unit's own language, and any language's pairs where none is known, as the reviews' joins are made", () => {
    const german = [unit("„Komm her,“", { closes: "“" }), unit("„sagte er.“", { opens: "„" })];
    expect(joinUnits(german[0], german[1], " ").text).toBe("„Komm her, sagte er.“");
    expect(joinUnits({ ...german[0], lang: "es" }, german[1], " ").text).toBe("„Komm her,“ „sagte er.“");
    // The English, Japanese and Spanish marks join as before.
    expect(joinUnits(unit("“Come,”", { closes: "”" }), unit("“he said.”", { opens: "“" }), " ").text).toBe("“Come, he said.”");
    expect(joinUnits(unit("「行こう。」", { closes: "」" }), unit("「早く。」", { opens: "「" }), "").text).toBe("「行こう。早く。」");
    expect(joinUnits(unit("«Ven,»", { closes: "»" }), unit("«dijo.»", { opens: "«" }), " ").text).toBe("«Ven, dijo.»");
  });

  it("joins a work's repeats by the language of its sentences", () => {
    const units = [unit("»Nimmermehr,«", { section: "A", closes: "«" }), unit("»sprach er.«", { section: "A", opens: "»" }), unit("Der Rabe.", { section: "B" }), unit("»Nimmermehr!«", { section: "B" })];
    const merged = (lang) => mergeRepeats(units, { maxLength: 300, sentences: { lang } }).units.map((u) => u.text);
    expect(merged("de")).toEqual(["»Nimmermehr, sprach er.«", "Der Rabe. »Nimmermehr!«"]);
    expect(merged("es")[0]).toBe("»Nimmermehr,« »sprach er.«");
    expect(mergeRepeats(units, { maxLength: 300, sentences: { lang: "es" }, lang: "de" }).units[0].text).toBe("»Nimmermehr, sprach er.«");
  });
});
