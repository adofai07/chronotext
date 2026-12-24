// Tests for the OCR correction rule, scripts/ocr/correct.mjs: which disagreements between Surya and a second reading
// it settles, and how, and which works it refuses to vendor. The counts are made up here; nothing reads the cache,
// the corpus or a scan.

import { describe, expect, it } from "vitest";
import {
  align,
  alignSource,
  confusion,
  correctSource,
  countWords,
  decide,
  decideStop,
  foreignMark,
  isAbbreviation,
  prepareSecond,
  protectedUntil,
  vendorRefusal,
  words,
  WORKS,
  zipBytes,
} from "./correct.mjs";
import { readZip } from "../lib/zip.mjs";

const counts = (entries) => new Map(Object.entries(entries));
/** decide() with a work and a corpus where `common` is common and `rare` never seen, and what the readings agree on. */
function settle(s, t, { work = {}, corpus = {}, letters = {}, exact = {}, ...options } = {}) {
  return decide(s, t, { work: counts(work), corpus: counts(corpus), agreed: { letters: counts(letters), exact: counts(exact) }, ...options });
}

describe("confusion", () => {
  it("turns a word into the other reading's by the known confusions, keeping Surya's accents", () => {
    expect(confusion("vo", "yo")).toEqual({ word: "yo", rules: ["y/v"] });
    expect(confusion("dccía", "decia")).toEqual({ word: "decía", rules: ["c/e"] });
    expect(confusion("yemos", "yernos")).toEqual({ word: "yernos", rules: ["rn/m"] });
    expect(confusion("Ilegó", "llego")).toEqual({ word: "llegó", rules: ["I/l"] });
  });

  it("never takes the other reading's accents, ñ or ü", () => {
    // Surya's form stands: the edition may print sér, dificil, Espana.
    expect(confusion("sér", "ser")).toEqual({ word: "sér", rules: [] });
    expect(confusion("dificil", "difícil")).toEqual({ word: "dificil", rules: [] });
    expect(confusion("Espana", "España")).toEqual({ word: "Espana", rules: [] });
  });

  it("takes the letters of a confusion without the other reading's marks", () => {
    // The 1866 Cortés prints "Item" (PDF pp. 90 and 598), which archive.org reads "Ítem".
    expect(confusion("ltem", "Ítem")).toEqual({ word: "Item", rules: ["I/l"] });
    expect(confusion("dcl", "dél")).toEqual({ word: "del", rules: ["c/e"] });
    expect(confusion("Espaua", "España")).toEqual({ word: "Espana", rules: ["n/u"] });
    // Surya's acute over u may be the tilde of ñ misread, or nothing: the other reading cannot say which.
    expect(confusion("Espaúa", "España")).toBeNull();
  });

  it("lets a mark go with the letter Surya misread where the print sets none on the other letter", () => {
    expect(confusion("Ílegado", "llegado")).toEqual({ word: "llegado", rules: ["I/l", "mark"] });
    expect(confusion("Îlevar", "llevar")).toEqual({ word: "llevar", rules: ["I/l", "mark"] });
  });

  it("takes the other reading's marks with a confusion only where Surya's letter bore a foreign one", () => {
    expect(confusion("daŭo", "daño")).toEqual({ word: "daño", rules: ["n/u", "mark"] });
    expect(confusion("maûana", "mañana", { marks: ["\u0300", "\u0327"] })).toEqual({ word: "mañana", rules: ["n/u", "mark"] });
    // As for a mark alone, a mark over a vowel may be a misread one, which a reading without one cannot settle.
    expect(confusion("maûana", "manana")).toBeNull();
  });

  it("replaces a mark the edition does not print, where the other reading shows the letter", () => {
    expect(confusion("å", "á")).toEqual({ word: "á", rules: ["mark"] });
    expect(confusion("Śr", "Sr")).toEqual({ word: "Sr", rules: ["mark"] });
    expect(confusion("hastą", "hasta")).toEqual({ word: "hasta", rules: ["mark"] });
    // A mark over a vowel may be a misread acute: a reading without the accent cannot tell.
    expect(confusion("à", "a")).toBeNull();
    expect(confusion("à", "á")).toEqual({ word: "á", rules: ["mark"] });
    // A print that sets graves keeps them.
    expect(confusion("echò", "echó", { marks: ["\u0300"] })).toEqual({ word: "echò", rules: [] });
  });

  it("gives up beyond two confusions and on differences of any other kind", () => {
    expect(confusion("vovov", "yoyoy")).toBeNull();
    expect(confusion("ctras", "otras")).toBeNull();
  });
});

describe("foreignMark", () => {
  it("knows the marks Spanish print sets, and those an older print sets too", () => {
    expect(foreignMark("á")).toBe(false);
    expect(foreignMark("ñ")).toBe(false);
    expect(foreignMark("ü")).toBe(false);
    expect(foreignMark("ė")).toBe(true);
    expect(foreignMark("ç")).toBe(true);
    expect(foreignMark("ç", ["\u0327"])).toBe(false);
    expect(foreignMark("ń")).toBe(true);
  });
});

describe("decide", () => {
  const work = { vo: 4, yo: 900 };
  const corpus = { vo: 2, yo: 17000 };

  it("takes the other form when it is common and Surya's is not borne out", () => {
    expect(settle("vo", "yo", { work, corpus, letters: { yo: 800 } })).toMatchObject({ after: "yo", rules: ["y/v"] });
  });

  it("leaves a form the corpus knows, unless the corpus has it a thousand times less often than the other", () => {
    expect(settle("va", "ya", { work: { ya: 300 }, corpus: { va: 1600, ya: 9000 } }).skip).toBe("Surya's form in the corpus");
    expect(settle("v", "y", { work: { y: 9000 }, corpus: { v: 13, y: 167000 }, letters: { y: 9000 } })).toMatchObject({ after: "y" });
  });

  it("leaves a form the second reading reads so elsewhere in the work", () => {
    expect(settle("vo", "yo", { work, corpus, letters: { vo: 60, yo: 800 } }).skip).toBe("Surya's form borne out");
  });

  it("leaves a form that is not common, and lets only the work say so where the corpus is not the work's language", () => {
    expect(settle("Ducro", "Duero", { work: { duero: 1 }, corpus: { duero: 59 } })).toMatchObject({ after: "Duero" });
    expect(settle("Ducro", "Duero", { work: { duero: 1 }, corpus: { duero: 59 }, common: false }).skip).toBe("other form not common");
  });

  it("never touches figures, single capitals or Roman numerals", () => {
    expect(settle("10", "lo", { corpus }).skip).toBe("figure");
    expect(settle("V", "Y", { corpus }).skip).toBe("capital letter");
    expect(settle("XI", "Xl", { corpus }).skip).toBe("numeral");
  });
});

describe("isAbbreviation", () => {
  it("knows the abbreviations a stop stands after, without marks or case", () => {
    for (const word of ["Sr", "Sres", "Excels", "Cels", "MM", "SS", "núm", "Núm", "íd", "etc", "mrs", "Ilma", "afmo", "Vds"]) expect(isAbbreviation(word), word).toBe(true);
    for (const word of ["leguas", "vi", "el", "aquel", "No", "1835"]) expect(isAbbreviation(word), word).toBe(false);
  });

  it("takes a single letter for an initial or an abbreviation, but the words of one letter, and a figure for an ordinal's", () => {
    for (const word of ["V", "M", "S", "D", "q", "v", "c", "8"]) expect(isAbbreviation(word), word).toBe(true);
    for (const word of ["y", "e", "o", "u", "a", "á", "é", "ó"]) expect(isAbbreviation(word), word).toBe(false);
  });
});

describe("decideStop", () => {
  const work = counts({ cámara: 120, anterior: 40 });

  it("takes the other reading's comma, or its having no mark", () => {
    expect(decideStop("leguas", "donde", ", ", { work })).toEqual({ mark: ",", rule: "stop/comma" });
    expect(decideStop("leguas", "donde", " ,\n", { work })).toEqual({ mark: ",", rule: "stop/comma" });
    expect(decideStop("aquel", "señor", " \n", { work })).toEqual({ mark: "", rule: "stop/none" });
  });

  it("leaves a stop after an abbreviation, before any other mark, and in a word broken at a line's end", () => {
    expect(decideStop("M", "supiese", ", ", { work }).skip).toBe("abbreviation");
    expect(decideStop("Excels", "mandó", " ", { work }).skip).toBe("abbreviation");
    expect(decideStop("Barcelona", "con", "; ", { work }).skip).toBe("other mark");
    expect(decideStop("dos", "o", ":' ", { work }).skip).toBe("other mark");
    expect(decideStop("Cá", "mara", " ", { work }).skip).toBe("word broken at a line's end");
    expect(decideStop("ante", "rior", " ", { work }).skip).toBe("word broken at a line's end");
  });
});

describe("correctSource", () => {
  const options = { work: counts({ cámara: 120 }), agreed: { letters: new Map(), exact: new Map() }, corpus: new Map() };
  const text =
    "Partieron hasta diez leguas. donde tornaron, y que aquel. señor no los dejaba. Suplico á V. M. mande que la Cá. mara vea.\n\n" +
    "en la tierra. Y luego los oscuros. libros en folio, mientras muere.\ndiz que el viento";
  const second =
    "Partieron hasta diez leguas, donde tornaron, y que aquel señor no los dejaba. Suplico á V. M, mande que la Cá mara vea, " +
    "en la tierra, Y luego los oscuros; libros en folio, mientras muere,\ndiz que el viento";
  const page2 = text.indexOf("Suplico");
  const pages = [
    { page: 1, start: 0, end: page2 },
    { page: 2, label: "2", start: page2, end: text.length },
  ];
  const result = correctSource(text, pages, alignSource(text, second, { letters: new Map(), exact: new Map() }), options);

  it("puts the other reading's comma for a stop before a lower-case word, or takes the stop out, and nothing else", () => {
    expect(result.text).toBe(
      "Partieron hasta diez leguas, donde tornaron, y que aquel señor no los dejaba. Suplico á V. M. mande que la Cá. mara vea.\n\n" +
        "en la tierra. Y luego los oscuros. libros en folio, mientras muere,\ndiz que el viento",
    );
    expect(result.stops).toBe(3);
    expect(result.skipped).toEqual({ abbreviation: 1, "word broken at a line's end": 1, "other mark": 1 });
  });

  it("logs each stop with the words on either side, and moves the pages after a stop taken out", () => {
    expect(result.log.map((row) => [row.word, row.offset, row.page, row.before, row.after, row.other, row.rule])).toEqual([
      [3, text.indexOf("leguas.") + 6, 1, "leguas. donde", "leguas, donde", "leguas, donde", "stop/comma"],
      [8, text.indexOf("aquel.") + 5, 1, "aquel. señor", "aquel señor", "aquel señor", "stop/none"],
      [34, text.indexOf("muere.") + 5, 2, "muere. diz", "muere, diz", "muere, diz", "stop/comma"],
    ]);
    expect(result.disagreements.filter((row) => row.skip).map((row) => [row.before, row.other, row.skip])).toEqual([
      ["M. mande", "M, mande", "abbreviation"],
      ["Cá. mara", "Cá mara", "word broken at a line's end"],
      ["oscuros. libros", "oscuros; libros", "other mark"],
    ]);
    expect(result.index).toEqual([
      [1, null, 0, page2 - 1],
      [2, "2", page2 - 1, text.length - 1],
    ]);
  });
});

describe("vendorRefusal", () => {
  it("counts the years notes are protected in Spain", () => {
    expect(protectedUntil({ died: 1952 })).toBe(2032);
    expect(protectedUntil({ died: 1987 })).toBe(2067);
    expect(protectedUntil({ died: 1990 })).toBe(2060);
    expect(protectedUntil({ published: 1885 })).toBe(1965);
    expect(() => protectedUntil({})).toThrow();
  });

  it("refuses a work whose notes are protected, one that does not name them, and one held back", () => {
    // The Comentarios are held back for their text too; without that, Urteaga's notes alone keep them out until 2033.
    const comentarios = WORKS.find((w) => w.id === "comentarios-reales");
    expect(vendorRefusal(comentarios, 2026)).toMatch(/did not reach the bar/);
    const notesOnly = { ...comentarios, hold: undefined };
    expect(vendorRefusal(notesOnly, 2026)).toMatch(/Urteaga's until the end of 2032/);
    expect(vendorRefusal(notesOnly, 2033)).toBeNull();
    expect(vendorRefusal({ id: "a" }, 2026)).toMatch(/not named/);
    expect(vendorRefusal({ id: "a", notes: [], hold: "no work module reads it yet" }, 2026)).toBe("no work module reads it yet");
    expect(vendorRefusal({ id: "a", notes: [{ by: "Vicente de la Fuente", died: 1889 }] }, 2026)).toBeNull();
  });

  it("names the notes of every work it may vendor", () => {
    for (const work of WORKS.filter((w) => !w.hold)) expect(Array.isArray(work.notes), work.id).toBe(true);
  });

  it("vendors only the works whose text reached the bar, as measured against the scans", () => {
    expect(WORKS.filter((w) => !vendorRefusal(w, 2026)).map((w) => w.id)).toEqual([
      "el-sombrero-de-tres-picos",
      "cartas-de-relacion",
      "libro-de-la-vida",
      "leyendas-becquer",
      "constituciones-espanolas",
      "ley-de-enjuiciamiento-criminal",
    ]);
  });
});

describe("align and prepareSecond", () => {
  it("lines up words compared without accents or case, leaving a disagreement between matched neighbours", () => {
    const a = words("Pero vo os digo que mientras").map((w) => w.word.toLowerCase());
    const b = words(prepareSecond("Pero yo os di-\ngo que mien-\ntras")).map((w) => w.word.toLowerCase());
    expect(b).toEqual(["pero", "yo", "os", "digo", "que", "mientras"]);
    expect([...align(a, b)]).toEqual([0, -1, 2, 3, 4, 5]);
  });

  it("counts words by their lower-case form, but a single letter as it stands", () => {
    const c = countWords(["Yo y V. y yo"]);
    expect(c.get("yo")).toBe(2);
    expect(c.get("y")).toBe(2);
    expect(c.get("V")).toBe(1);
  });
});

describe("zipBytes", () => {
  it("writes a ZIP readZip reads back, the same bytes every time", () => {
    const entries = [["a.txt", Buffer.from("Tornaba la cabeza", "utf8")], ["a.pages.json", Buffer.from('{"source":"a","pages":[]}')]];
    const bytes = zipBytes(entries);
    expect(zipBytes(entries).equals(bytes)).toBe(true);
    const back = readZip(bytes);
    expect(back.get("a.txt").toString("utf8")).toBe("Tornaba la cabeza");
  });
});
