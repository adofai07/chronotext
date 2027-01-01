// Tests for the OCR correction rules, scripts/ocr/correct.mjs: which disagreements between Surya and a second reading
// (Spanish) or the witnesses of the same printing (French, German) they settle, and how, and which works they refuse
// to vendor. The counts are made up here; nothing reads the cache, the corpus or a scan (queue.json is read, for the
// jobs the works name).

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  align,
  alignSource,
  confusion,
  correctFrench,
  correctSource,
  countWords,
  cutNotes,
  decide,
  decideStop,
  departureKey,
  departureOf,
  djvuWitness,
  foreignMark,
  formsBetween,
  FRENCH,
  frenchConfusion,
  frenchFold,
  frenchProtectedUntil,
  frenchUnits,
  frenchVendorRefusal,
  FRENCH_WORKS,
  gapKey,
  GERMAN,
  germanConfusion,
  germanNormal,
  GERMAN_WORKS,
  gutenbergWitness,
  isAbbreviation,
  isRunningHead,
  labelWords,
  LABEL_LINES,
  latexCalls,
  leakedNotes,
  lineOpeners,
  NONE,
  noteFragments,
  paddleWitness,
  pairWords,
  prepareSecond,
  protectedUntil,
  recase,
  settle as settleFrench,
  settleGap,
  settleWord,
  uniqueSnippet,
  vendorRefusal,
  wikisourceHtml,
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

// ── French ────────────────────────────────────────────────────────────────────────────────────────────────────────

describe("French: what readings are compared by", () => {
  it("compares the marks between words without spaces, one apostrophe and one dash", () => {
    expect(gapKey(" ;\n")).toBe(";");
    expect(gapKey("\u202F;\u00A0")).toBe(";");
    expect(gapKey("’")).toBe("'");
    expect(gapKey(". -- ")).toBe(".—");
    expect(gapKey(". - ")).toBe(".—");
    expect(gapKey("-")).toBe("—");
    expect(gapKey("…")).toBe("...");
    expect(frenchFold("Œuvre")).toBe("oeuvre");
    expect(frenchFold("Mère")).toBe("mere");
  });

  it("takes archive.org's running heads out, a page number first or last", () => {
    for (const line of ["574  LE  TARTUFFE. ", "ACTE  V,  SCÈNE  VII.  449 ", "NOTICE.  3C3", "2;rt  LE  MISANTHROPE."]) {
      expect(isRunningHead(line), line).toBe(true);
    }
    for (const line of ["ACTE  PREMIER. ", "Allons,  Flipote,  allons;  que  d'eux  je  me  délivre. ", "Le  5  février  1669  le  roi"]) {
      expect(isRunningHead(line), line).toBe(false);
    }
    expect(djvuWitness("ce  qu'il  peut  vouloir. \n\n\n574  LE  TARTUFFE. \n\n\nCertes,  cette")).toBe("ce  qu'il  peut  vouloir. \n\n\n\n\n\nCertes,  cette");
  });

  it("makes a rendered transcription a witness of the print", () => {
    const html =
      '<div class="mw-parser-output"><h3>Scène 1</h3><div><span class="personnage">Orgon</span></div>Ah ! mon frère, bonjour.<br />' +
      '<div><span class="personnage">Dorine</span><span class="didascalie">, à part.</span></div>' +
      '<span class="coquille" title="Je">Ne</span> voit<span style="visibility:hidden"><span>12</span></span> rien.</div>';
    const page = wikisourceHtml(html, { nameStop: true });
    expect(page).toContain(`<p>${NONE}</p>`);
    expect(page).toContain(">Orgon.</span>");
    expect(page).toContain(">Dorine</span><span class=\"didascalie\">");
    expect(page).toContain("Je voit rien.");
    expect(page).not.toContain("12");
  });
});

describe("French: settleWord", () => {
  const work = counts({ que: 900, vous: 1200, dorine: 150, façon: 3, reçoivent: 2, je: 700, ils: 80 });
  const corpus = counts({ que: 400000, vous: 300000, oui: 9000, qui: 200000, façon: 3505, facon: 1, heure: 30000 });
  for (const [form, n] of Object.entries({ ame: 628, âme: 4939, dignites: 0, dignités: 900, déja: 300, déjà: 9000 })) corpus.set(form, n);
  const options = { work, corpus, agreed: { letters: counts({ que: 800, oui: 40 }), exact: counts({ que: 800, façon: 2 }) } };

  it("takes the majority's word for a known confusion, in the print's capitals", () => {
    expect(settleWord("Oue", "Que", { votes: 2, cased: true, ...options })).toMatchObject({ after: "Que", rules: ["O/Q"] });
    expect(settleWord("DOBINE", "DORINE", { votes: 2, cased: true, ...options })).toMatchObject({ after: "DORINE", rules: ["B/R"] });
    // The transcription sets a speaker's name in small capitals: it is put in Surya's capitals.
    expect(settleWord("DOBINE", "Dorine", { votes: 2, ...options })).toMatchObject({ after: "DORINE" });
    expect(settleWord("yous", "vous", { votes: 2, cased: true, ...options })).toMatchObject({ after: "vous", rules: ["y/v"] });
    expect(settleWord("lls", "Ils", { votes: 1, ...options })).toMatchObject({ after: "Ils", rules: ["I/l"] });
    expect(settleWord("le", "Je", { votes: 2, cased: true, ...options })).toMatchObject({ after: "Je" });
  });

  it("takes a word both witnesses read even where Surya's is a word too, but not one witness's", () => {
    expect(settleWord("Oui", "Qui", { votes: 2, cased: true, ...options })).toMatchObject({ after: "Qui" });
    expect(settleWord("Oui", "Qui", { votes: 1, cased: true, ...options }).read).toBe("Surya's form in the corpus");
  });

  it("never takes an accent, only a cedilla or a ligature Surya's form lacks where the corpus does not know it", () => {
    expect(settleWord("facon", "façon", { votes: 2, cased: true, ...options })).toMatchObject({ after: "façon", rules: ["mark"] });
    expect(settleWord("ame", "âme", { votes: 2, cased: true, ...options }).read).toBe("accent");
    expect(settleWord("dignites", "dignités", { votes: 2, cased: true, ...options }).read).toBe("accent");
    expect(settleWord("héure", "heure", { votes: 2, cased: true, ...options }).read).toBe("accent");
  });

  it("leaves what is no confusion, a figure and a numeral", () => {
    expect(settleWord("your", "vous", { votes: 2, cased: true, ...options }).read).toBe("not a confusion");
    expect(settleWord("1", "l", { votes: 2, cased: true, ...options }).read).toBe("figure");
    expect(settleWord("XI", "Xl", { votes: 2, cased: true, ...options }).read).toBe("numeral");
  });

  it("lists the forms between two spellings that differ in their marks", () => {
    expect(formsBetween("deja", "déjà").sort()).toEqual(["dejà", "déja"]);
    expect(formsBetween("facon", "façon")).toEqual([]);
  });

  it("puts the transcription's reading in Surya's capitals only where Surya's word is in capitals", () => {
    expect(recase("Dorine", "DOBINE")).toBe("DORINE");
    expect(recase("Je", "le")).toBe("Je");
    expect(frenchConfusion("Oue", "Que")).toEqual(["O/Q"]);
    expect(frenchConfusion("ctras", "otras")).toBeNull();
  });
});

describe("French: settleGap", () => {
  it("takes a comma for a stop or a semicolon for a colon where two witnesses read it so, keeping Surya's spaces", () => {
    expect(settleGap(". ", ", \n", { votes: 2 })).toEqual({ after: ", ", at: 0, remove: 1, put: ",", rules: ["./,"] });
    expect(settleGap(" : ", " ; ", { votes: 2 })).toMatchObject({ after: " ; ", at: 1, put: ";" });
    expect(settleGap(". ", ", ", { votes: 1 }).read).toBe("one witness");
  });

  it("puts back a mark Surya left out, after the word or the mark before it", () => {
    expect(settleGap("\n\n", ".\n\n", { votes: 2 })).toEqual({ after: ".\n\n", at: 0, remove: 0, put: ".", rules: ["lost ."] });
    expect(settleGap("»\n", "»,\n", { votes: 2 })).toMatchObject({ after: "»,\n", at: 1 });
  });

  it("leaves any other difference of marks", () => {
    expect(settleGap("? ", "! ", { votes: 2 }).read).toBe("marks");
    expect(settleGap(". ", "", { votes: 2 }).read).toBe("marks");
    expect(settleGap(".» ", ",« ", { votes: 2 }).read).toBe("marks");
  });
});

describe("French: the transcription's departures", () => {
  it("keys a departure by the letters it changes and the letter after them", () => {
    expect(departureKey("étoit", "était")).toBe("o→a/i");
    expect(departureKey("connoître", "connaître")).toBe("o→a/i");
    expect(departureKey("ame", "âme")).toBe("a→â/m");
    expect(departureKey("A", "À")).toBe("a→à/$^");
    expect(departureOf({ kind: "gap", surya: ", " }, " ")).toBe("gap:,→");
    expect(departureOf({ kind: "gap", surya: ". " }, ", ")).toBeNull();
  });
});

describe("French: frenchUnits and settle", () => {
  const witnesses = (archive, transcription) => [
    { name: "archive", kind: "ocr", printing: "same", text: archive },
    { name: "wikisource", kind: "transcription", printing: "same", text: transcription },
  ];
  const text = "Oue dit-il? Il étoit fort, et vous en tiendrez compte. Je voi bien la chose. Sa fortune 1, et le reste.";
  const archive = "Que dit-il? Il étoit fort, et vous en tiendrez compte, Je voi bien la chose. Sa fortune 1, et le reste.";
  const transcription = "Que dit-il ? Il était fort et vous en tiendrez compte, Je vois bien la chose. Sa fortune, et le reste.";
  const ws = witnesses(archive, transcription);
  const agreed = { letters: new Map(), exact: new Map() };
  const units = frenchUnits(text, ws, agreed);
  const options = { work: counts({ que: 10 }), corpus: counts({ que: 400000, oue: 0 }), agreed, departures: new Map([["o→a/i", 5], ["gap:,→", 5]]) };
  const verdict = (surya) => settleFrench(units.find((u) => u.surya === surya), ws, options);

  it("finds the words, the marks and the spans the readings disagree on", () => {
    expect(units.map((u) => [u.kind, u.surya])).toEqual([
      ["word", "Oue"],
      ["word", "étoit"],
      ["gap", ", "],
      ["gap", ". "],
      ["word", "voi"],
      ["span", " 1, "],
    ]);
  });

  it("settles each: a confusion and a comma taken, the transcription's spelling kept, a split left for reading", () => {
    expect(verdict("Oue")).toMatchObject({ take: true, after: "Que", edit: { start: 0, end: 3, put: "Que" } });
    expect(verdict("étoit")).toMatchObject({ keep: true, why: "the transcription's own spelling" });
    expect(verdict(", ")).toMatchObject({ keep: true, why: "the transcription's own spelling" });
    expect(verdict(". ")).toMatchObject({ take: true, after: ", " });
    expect(verdict("voi")).toMatchObject({ read: true, why: "the readings are split" });
    expect(verdict(" 1, ")).toMatchObject({ call: true });
  });

  it("corrects the text, moves the pages and lists what is to be read with a snippet found once", () => {
    const pages = [
      { page: 1, start: 0, end: 54 },
      { page: 2, label: "2", start: 55, end: text.length },
    ];
    const result = correctFrench(text, pages, units, ws, options);
    expect(result.text).toBe("Que dit-il? Il étoit fort, et vous en tiendrez compte, Je voi bien la chose. Sa fortune 1, et le reste.");
    expect(result.index).toEqual([
      [1, null, 0, 54],
      [2, "2", 55, text.length],
    ]);
    const read = result.rows.filter((r) => r.verdict === "read");
    expect(read.map((r) => [r.page, r.offset, r.surya, r.archive, r.wikisource, r.snippet])).toEqual([[2, result.text.indexOf("voi"), "voi", "voi", "vois", "voi"]]);
    expect(result.rows.find((r) => r.verdict === "call")).toMatchObject({ page: 2, surya: " 1, " });
  });
});

describe("French: notes run into the text", () => {
  const text = "Je vous dis que tout ira bien. Vous le verrez.\n\nVar. Selon les commentateurs, ce vers est de lui.\n\nORGON.\nQue dites-vous?";
  const transcription = "Je vous dis que tout ira bien. Vous le verrez.\n\nOrgon.\nQue dites-vous ?";
  const a = words(text);
  const b = words(transcription);
  const spans = [
    { page: 10, start: 0, end: text.indexOf("\n\nORGON") },
    { page: 11, start: text.indexOf("ORGON"), end: text.length },
  ];

  it("cuts the words that end a page which the transcription lacks, after the last line it has", () => {
    const leaks = leakedNotes(text, spans, a, { text: transcription, b, ...pairWords(a, b, transcription) });
    expect(leaks).toEqual([{ page: 10, start: text.indexOf(".\n\nVar") + 1, end: spans[0].end }]);
    const pages = [
      { page: 10, start: 0, end: spans[0].end },
      { page: 11, start: spans[1].start, end: text.length },
    ];
    const cut = cutNotes(text, pages, leaks);
    expect(cut.text).toBe("Je vous dis que tout ira bien. Vous le verrez.\n\nORGON.\nQue dites-vous?");
    expect(cut.pages).toEqual([
      { page: 10, start: 0, end: 46 },
      { page: 11, start: 48, end: cut.text.length },
    ]);
    expect(cut.cut[0]).toMatchObject({ page: 10, offset: 46 });
  });

  it("keeps a heading at a page's foot, which the transcription sets apart", () => {
    const withHeading = "Je vous dis que tout ira bien.\n\nACTE SECOND.\n\nSCÈNE I. -- ORGON, MARIANE.";
    const tr = `Je vous dis que tout ira bien.\n\n${NONE}\n\nOrgon, Mariane.`;
    const wa = words(withHeading);
    const leaks = leakedNotes(withHeading, [{ page: 1, start: 0, end: withHeading.length }], wa, { text: tr, b: words(tr), ...pairWords(wa, words(tr), tr) });
    expect(leaks).toEqual([]);
  });

  it("cuts a fragment the work names, found once on its page", () => {
    const fragment = noteFragments(text, spans, [{ page: 10, text: "\n\nVar." }]);
    expect(fragment).toEqual([{ page: 10, start: 46, end: 52 }]);
    expect(() => noteFragments(text, spans, [{ page: 11, text: "Var." }])).toThrow();
  });

  it("finds a stretch of the text around a place that occurs there once", () => {
    const text = "le roi le roi la reine";
    const snippet = uniqueSnippet(text, 3, 6);
    expect(text.indexOf(snippet)).toBeLessThanOrEqual(3);
    expect(text.indexOf(snippet) + snippet.length).toBeGreaterThanOrEqual(6);
    expect(text.indexOf(snippet)).toBe(text.lastIndexOf(snippet));
  });
});

describe("French: FRENCH_WORKS and frenchVendorRefusal", () => {
  const tartuffe = FRENCH_WORKS.find((w) => w.id === "le-tartuffe");

  it("pins every witness of Le Tartuffe and names the pages its notes are cut from", () => {
    for (const source of tartuffe.sources) for (const w of source.witnesses) expect(w.sha256, w.name).toMatch(/^[0-9a-f]{64}$/);
    const found = new Map(tartuffe.sources.map((s) => [s.job, s.leaks.map((page) => ({ page }))]));
    expect(frenchVendorRefusal(tartuffe, found)).toBeNull();
  });

  it("refuses a work whose notes are not cut as named, or whose witness is not pinned", () => {
    const found = new Map([["le-tartuffe", [{ page: 383 }]]]);
    expect(frenchVendorRefusal(tartuffe, found)).toMatch(/notes run into the text on pages 383/);
    const unpinned = { ...tartuffe, sources: [{ ...tartuffe.sources[0], witnesses: [{ ...tartuffe.sources[0].witnesses[0], sha256: null }] }] };
    expect(frenchVendorRefusal(unpinned, new Map())).toMatch(/not pinned/);
    expect(frenchVendorRefusal({ ...tartuffe, hold: "held" }, new Map())).toBe("held");
  });

  /** Each job of a work with the notes it names as cut. */
  const named = (work) => new Map(work.sources.map((s) => [s.job, (s.leaks ?? []).map((page) => ({ page }))]));

  it("names the works it vendors and the two it holds back, every witness pinned and the notes of each named", () => {
    expect(FRENCH_WORKS.map((w) => w.id)).toEqual([
      "le-tartuffe",
      "le-misanthrope",
      "le-bourgeois-gentilhomme",
      "les-fourberies-de-scapin",
      "les-femmes-savantes",
      "le-jeu-de-l-amour-et-du-hasard",
      "le-barbier-de-seville",
      "les-malheurs-de-sophie",
      "la-mare-au-diable",
      "les-liaisons-dangereuses",
      "contes-de-ma-mere-l-oye",
      "les-petites-filles-modeles",
      "memoires-d-un-ane",
      "la-belle-et-la-bete",
      "le-mariage-de-figaro",
      "la-puce-a-l-oreille",
      "un-fil-a-la-patte",
      "l-avare",
      "dom-juan",
    ]);
    expect(FRENCH_WORKS.filter((w) => w.hold).map((w) => w.id)).toEqual(["contes-de-ma-mere-l-oye", "le-mariage-de-figaro"]);
    for (const work of FRENCH_WORKS) {
      expect(Array.isArray(work.notes), work.id).toBe(true);
      for (const source of work.sources) {
        for (const w of source.witnesses) {
          expect(w.sha256, `${work.id} ${w.name}`).toMatch(/^[0-9a-f]{64}$/);
          expect([w.djvu, w.wikisource, w.gutenberg].filter(Boolean), `${work.id} ${w.name}`).toHaveLength(1);
        }
      }
      // A work held back is refused for the reason its `hold` gives, and every other is vendored.
      expect(frenchVendorRefusal(work, named(work), 2026), work.id).toBe(work.hold ?? null);
    }
  });

  it("counts the years notes are protected in France", () => {
    expect(frenchProtectedUntil({ died: 1882 })).toBe(1952);
    expect(frenchProtectedUntil({ died: 1960 })).toBe(2030);
    expect(frenchProtectedUntil({ died: 1940, diedForFrance: true })).toBe(2040);
    expect(frenchProtectedUntil({ published: 1915 })).toBe(1985);
    expect(() => frenchProtectedUntil({})).toThrow();
  });

  it("refuses a work whose notes are still protected in France", () => {
    const barbier = FRENCH_WORKS.find((w) => w.id === "le-barbier-de-seville");
    const later = { ...barbier, notes: [...barbier.notes, { by: "a later editor", died: 1960 }] };
    expect(frenchVendorRefusal(later, named(barbier), 2026)).toMatch(/protected in France \(a later editor's until the end of 2030\)/);
    expect(frenchVendorRefusal(later, named(barbier), 2031)).toBeNull();
    expect(frenchVendorRefusal({ ...barbier, notes: undefined }, named(barbier), 2026)).toMatch(/not named/);
  });
});

describe("French: small capitals", () => {
  // Surya 2.5 reads the print's small capitals as capitals: "SIRE" for the print's "Sire" in the running text, and the
  // speakers' names, which the books set in capitals, as they are. The transcription has both in its own case.
  const names = Array.from({ length: LABEL_LINES }, (_, i) => `ORGON.\nRéplique ${"abcde"[i]}.`).join("\n");
  const text = `Le devoir, SIRE, est de corriger.\n\n${names}\nAdieu, TARTUFFE.`;
  const transcription = `Le devoir, Sire, est de corriger.\n\n${names.replace(/ORGON/g, "Orgon")}\nAdieu, Tartuffe.`;
  const ws = [
    { name: "archive", kind: "ocr", printing: "same", text },
    { name: "wikisource", kind: "transcription", printing: "same", text: transcription },
  ];
  const labels = labelWords([text]);
  const options = { work: counts({}), corpus: counts({}), agreed: { letters: new Map(), exact: new Map() }, departures: new Map() };

  it("finds the run of capitals a line opens with, and counts how many lines each word opens", () => {
    const t = "M. DIMANCHE.\nDON JUAN, fils de DON Louis";
    expect([...lineOpeners(t, words(t))]).toEqual([1, 1, 1, 1, 0, 0, 0, 0]);
    expect(labels.get("orgon")).toBe(LABEL_LINES);
    expect(labels.get("sire")).toBeUndefined();
  });

  it("lists a word in capitals that the transcription has in lower or mixed case, but a speaker's name", () => {
    const units = frenchUnits(text, ws, { letters: new Map(), exact: new Map() }, { smallCaps: true, labels });
    expect(units.map((u) => [u.kind, u.surya, u.smallCaps])).toEqual([
      ["word", "SIRE", true],
      ["word", "TARTUFFE", true],
    ]);
    expect(settleFrench(units[0], ws, options)).toEqual({ read: true, why: "small capitals" });
  });

  it("is not applied without smallCaps (the texts Surya 0.17.1 read), nor where the transcription has capitals too", () => {
    expect(frenchUnits(text, ws, { letters: new Map(), exact: new Map() })).toEqual([]);
    const caps = [ws[0], { ...ws[1], text }];
    expect(frenchUnits(text, caps, { letters: new Map(), exact: new Map() }, { smallCaps: true, labels })).toEqual([]);
  });
});

describe("German: spelling, keys and confusions", () => {
  it("puts German print in the project's spelling: ſ, aͤ, ꝛ, and J before a lower-case consonant", () => {
    const print = "Jch weiß, daß ſie aͤrgerlich iſt; Jhr Jrꝛtum. JZ 1958, Jahr, Jena";
    expect(germanNormal(print)).toBe("Ich weiß, daß sie ärgerlich ist; Ihr Irrtum. JZ 1958, Jahr, Jena");
    expect(germanNormal("Uͤber")).toBe("Über");
  });

  it("lines words up without marks or case, compares them with their case, and keeps the umlauts among the letters", () => {
    expect(GERMAN.fold("Jch")).toBe(GERMAN.fold("ich"));
    expect(GERMAN.fold("für")).toBe(GERMAN.fold("fur"));
    expect(GERMAN.key("Sie")).not.toBe(GERMAN.key("sie"));
    expect(GERMAN.key("ſie")).toBe(GERMAN.key("sie"));
    expect(GERMAN.letters("Für")).toBe("für");
    expect(GERMAN.letters("fur")).not.toBe(GERMAN.letters("für"));
    expect(GERMAN.letters("Café")).toBe(GERMAN.letters("Cafe"));
    expect(FRENCH.key("Sire")).toBe(FRENCH.key("SIRE"));
  });

  it("knows the confusions of German letters, an umlaut lost among them", () => {
    expect(germanConfusion("fur", "für")).toEqual(["ü/u"]);
    expect(germanConfusion("fiir", "für")).toEqual(["ü/ii"]);
    expect(germanConfusion("daB", "daß")).toEqual(["ß/B"]);
    expect(germanConfusion("Arger", "Ärger")).toEqual(["Ä/A"]);
    expect(germanConfusion("Kaffee", "Café")).toBeNull();
  });

  it("keys a departure with its case", () => {
    expect(departureKey("Sie", "sie", GERMAN)).toBe("S→s/i^");
    expect(departureKey("Sie", "sie")).toBe("→/$");
  });
});

describe("German: settleWord", () => {
  const options = {
    profile: GERMAN,
    work: counts({ für: 300, nickte: 12, café: 4 }),
    corpus: counts({ für: 90000, fur: 1, nickte: 400, café: 30, cafe: 40 }),
    agreed: { letters: counts({ für: 250, nickte: 10 }), exact: counts({ für: 250, nickte: 10 }) },
  };

  it("takes an umlaut Surya lost, as a confusion of letters", () => {
    expect(settleWord("fur", "für", { votes: 2, cased: true, ...options })).toMatchObject({ after: "für", rules: ["ü/u"] });
  });

  it("takes away a mark Surya read on a letter the readings have without it, and puts in none", () => {
    expect(settleWord("nîckte", "nickte", { votes: 2, cased: true, ...options })).toMatchObject({ after: "nickte", rules: ["mark"] });
    expect(settleWord("Cafe", "Café", { votes: 2, cased: true, ...options }).read).toBe("accent");
    // A foreign word the corpus knows keeps its accent.
    expect(settleWord("Café", "Cafe", { votes: 2, cased: true, ...options }).read).toBe("Surya's form in the corpus");
  });

  it("reads a difference of case", () => {
    expect(settleWord("sie", "Sie", { votes: 2, cased: true, ...options }).read).toBe("case");
  });
});

describe("German: Paddle's reading as a witness", () => {
  it("reads Paddle's LaTeX and superscript note calls as superscripts", () => {
    expect(latexCalls("public\\(^{1}\\). Et $^{2}$, x²")).toBe("public<sup>1</sup>. Et <sup>2</sup>, x<sup>2</sup>");
  });

  it("writes a call as ocr.py writes a superscript it keeps, and joins a word Paddle broke where Surya has it whole", () => {
    const surya = "die allerseltsamsten Beziehungen1, griechisch-römischen Götter";
    const paddle = "die allerselt-samsten Beziehungen\\(^{1}\\), griechisch-römischen Götter";
    expect(paddleWitness(paddle, surya)).toBe(surya);
    expect(paddleWitness("ein Rhein-Main", "ein Rheinmain")).toBe("ein Rhein-Main");
  });

  const settleWith = (text, readings, extra = []) => {
    const ws = [
      { name: "archive", kind: "ocr", printing: "same", text: readings[0] },
      { name: "paddle", kind: "ocr", printing: "same", second: true, text: readings[1] },
      ...extra,
    ];
    const agreed = { letters: new Map(), exact: new Map() };
    const units = frenchUnits(text, ws, agreed, { profile: GERMAN });
    const options = { profile: GERMAN, departures: new Map(), agreed, work: counts({ nickte: 5 }), corpus: counts({ nickte: 400 }) };
    return units.map((u) => [u.surya, settleFrench(u, ws, options)]);
  };

  it("keeps Surya's reading where Paddle reads it so, whatever archive.org's OCR reads", () => {
    expect(settleWith("in dem großen Zimmer hin", ["in dem grofen Zimmer hin", "in dem großen Zimmer hin"])).toEqual([
      ["großen", { keep: true, why: "the second reading reads it so" }],
    ]);
  });

  it("takes what Paddle and archive.org's OCR both read for a confusion, and lists what Paddle alone reads otherwise", () => {
    expect(settleWith("er nîckte und ging", ["er nickte und ging", "er nickte und ging"])[0][1]).toMatchObject({ take: true, after: "nickte" });
    expect(settleWith("er nickte und ging", ["er nickte und ging", "er nîckte und ging"])[0][1]).toEqual({ read: true, why: "the readings are split" });
  });

  it("lists a place where a transcription of the printing reads otherwise than Surya and Paddle", () => {
    const transcription = { name: "textgrid", kind: "transcription", printing: "same", text: "vor der Tür des Hauses" };
    expect(settleWith("vor der Thür des Hauses", ["vor der Thür des Hauses", "vor der Thür des Hauses"], [transcription])).toEqual([
      ["Thür", { read: true, why: "the readings are split" }],
    ]);
  });
});

describe("The works' jobs and readers", () => {
  const queue = JSON.parse(readFileSync(new URL("./queue.json", import.meta.url), "utf8")).jobs;

  it("reads each French work from its jobs' reader, Surya 0.17.1's texts under .cache/ocr/out or Surya 2.5's under .cache/ocr/out-s25, and the German ones from Surya 2.5's", () => {
    const roots = { "surya-0.17.1": ".cache/ocr/out/", "surya-2.5": ".cache/ocr/out-s25/" };
    for (const work of FRENCH_WORKS) {
      expect(Object.keys(roots), work.id).toContain(work.reader);
      for (const source of work.sources) {
        const job = queue.find((j) => j.id === source.job);
        expect(job.reader, source.job).toBe(work.reader);
        expect(job.out.startsWith(roots[work.reader]), source.job).toBe(true);
      }
    }
    // The first eight vendored are Surya 0.17.1's, whose readings are kept; the rest are Surya 2.5's.
    expect(FRENCH_WORKS.filter((w) => w.reader === "surya-0.17.1")).toHaveLength(8);
    for (const work of GERMAN_WORKS) {
      for (const source of work.sources) {
        const job = queue.find((j) => j.id === source.job);
        expect(job.reader, source.job).toBe(work.reader);
        expect(job.lang, source.job).toBe("de");
        if (source.witnesses.some((w) => w.second)) expect(job.second?.reader, source.job).toBe("paddle-1.8");
      }
    }
  });

  it("holds the German works back until their jobs are read and their witnesses pinned", () => {
    for (const work of GERMAN_WORKS) expect(frenchVendorRefusal(work, new Map(), 2027, GERMAN.country), work.id).toBeTruthy();
    const weg = { ...GERMAN_WORKS[0], hold: undefined, notes: [{ by: "an editor", died: 1960 }] };
    expect(frenchVendorRefusal(weg, new Map(), 2027, GERMAN.country)).toMatch(/protected in Germany \(an editor's until the end of 2030\)/);
    expect(frenchVendorRefusal({ ...weg, notes: [] }, new Map(), 2031, GERMAN.country)).toMatch(/paddle not pinned/);
  });
});

describe("French: gutenbergWitness", () => {
  it("reads the text between the start and end lines, without the notes and their calls", () => {
    const html = [
      "<html><body><p>The Project Gutenberg eBook</p>",
      "<p>*** START OF THE PROJECT GUTENBERG EBOOK LE BARBIER ***</p>",
      "<h2>ACTE PREMIER.</h2>",
      '<p>LE COMTE, <i>seul</i>.</p><p>Le jour est moins avancé<a class="fnanchor" href="#n1">[1]</a> que je ne croyois.</p>',
      '<div class="footnote"><p>[1] Variante.</p></div>',
      "<p>Il faut s&#8217;en aller&nbsp;!<br>Quelle heure-<br>\nuse rencontre.</p>",
      '<div class="footnotes"><p>Notes de l&#8217;éditeur.</p></div>',
      "<p>*** END OF THE PROJECT GUTENBERG EBOOK LE BARBIER ***</p></body></html>",
    ].join("\n");
    const text = gutenbergWitness(html);
    expect(text).toContain("ACTE PREMIER.");
    expect(text).toContain("LE COMTE, seul.");
    expect(text).toContain("Le jour est moins avancé que je ne croyois.");
    expect(text).toContain("Il faut s’en aller !");
    expect(text).not.toMatch(/Variante|éditeur|\[1\]|START|END|Gutenberg/);
  });
});
