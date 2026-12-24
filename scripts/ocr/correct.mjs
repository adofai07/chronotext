#!/usr/bin/env node
// Corrects the texts ocr.py wrote against a second, independent reading of the same pages, and vendors them.
//
// Surya misreads a word or two a page. Another engine's OCR of the same scan misreads others: archive.org's
// _djvu.txt for its books, and the text layer of the Congreso's and BOE's PDFs, as pdftotext reads it. Where the two
// disagree on a word, one of them is wrong, and the work itself can often tell which. A word is changed to the other
// reading only when all of this holds:
//
// - The two readings line up there: the CONTEXT words on either side agree (without accents or case), so the two
//   words stand for the same word of the print.
// - They differ by one or two of the confusions OCR is known for (CONFUSIONS: y/v, n/u, c/e, rn/m, li/h, cl/d, I/l/1,
//   0/o, f/s), or Surya's word bears a mark the edition does not print (foreignMark), and the other reading's letter
//   takes its place. Every edition prints the acute and the diaeresis on a vowel and the tilde on n; some print
//   more (`marks` in WORKS), as their scans show: Sánchez's 1779 Cid the grave (à, è), the circumflex and ç, the
//   1821 Brevísima of Filadelfia the grave and the circumflex (à vida, exâminar), the 1866 Cortés the grave and ç
//   (matanças, Maçatlan). Any other mark is Surya's (å, ė, ą, Š), and so is a grave in the later prints, which set
//   an acute where Surya now and then reads à (the 1874 Caballero's "diré á V.", p. 25). In the prints that set
//   both, the other reading cannot say which a word has, since archive.org's text never reads a grave, so Surya's
//   stays.
// - The other form is common: FREQUENT_WORK times in the work as Surya read it (in all of its sources), or, for a
//   confusion of letters, FREQUENT_CORPUS times in the Spanish books already built, but in the Cantar de mio Cid,
//   whose Old Spanish the corpus does not speak (`corpus: false` in WORKS: its "imos" and "yemos" are a modern
//   "irnos" and "yernos" one confusion away).
// - Surya's form is not a word the corpus or the work bears out: at most RARE_CORPUS times in the corpus, or a
//   RARE_CORPUS_SHARE as often as the other form (the corpus's 13 "v", abbreviations, beside its 167,432 "y"), and
//   in the work the second reading reads it so at most a RARE_SHARE as often as it reads the other form so. A
//   word of the print is read alike by both engines wherever else it stands; a misreading Surya repeats ("hava" four
//   times for "haya") is not, since the other engine does not misread the same places. For a mark the edition does not
//   print, it is enough that the second reading never reads the word with it: the corpus, which holds older texts,
//   has à 790 times, and Surya may misread the same mark often (à for á a quarter of the time in the 1905 Tenorio).
//
// Accents, ñ and ü are always Surya's, never the other reading's. These editions accent words as they did then, and
// not always alike (el sér, dificil, sópo, Espana, la mañ for la mañana), while archive.org's text drops accents
// and adds some, so counting cannot settle a disagreement about one. A word that takes the other reading's letters
// keeps Surya's accents where its own letters stand, and takes those letters without their marks: "ltem" becomes
// "Item" where archive.org reads "Ítem" (the 1866 Cortés prints "Item"), and "dcl" becomes "del", not "dél". A mark
// Surya read on the letter it misread goes with it where the print sets no mark on the other letter, since it was
// part of the shape misread ("Ílegado" and "Îlevar" in the Diario are "llegado" and "llevar"). Where the print may set
// one there, the mark may stand for one Surya misread (an acute over u for the tilde of ñ), which the other reading
// cannot settle: the other reading's letter is taken with its marks only where Surya's was a mark the edition does
// not print, as for a foreign mark on a letter both read alike ("maûana" becomes "mañana"), and otherwise the word
// stays ("Espaúa"). The Congreso's layer has no accents at all (it sets "6" for ó and "A" for á), which is one more
// reason the words are lined up and compared without them.
//
// Then the stops. Surya often reads a comma at a line's end, or a speck, as a full stop, which leaves a "." before a
// lower-case word where the print has a comma or nothing ("diez leguas. donde", "que aquel. señor"). Such a stop takes
// the other reading's mark only when all of this holds:
//
// - The two readings line up there: the CONTEXT words on either side of the stop, the two it stands between among
//   them, are matched in order.
// - Surya has the stop right after a word, then spaces and at most one line break (a verse's or a list's line, not a
//   paragraph's end), then a word that begins in lower case. A stop before a capital is never touched.
// - The word before it is no abbreviation (isAbbreviation): not one of ABBREVIATIONS (SS. MM., Excels., Sr., núm.,
//   v. gr., etc.), not a single letter but the words a, e, o, u and y (V. M., S. S., D., an initial), and not a single
//   figure, which is an ordinal's ("8.ª ed.").
// - The other reading has a comma there, which the stop becomes, or no mark, and then the stop goes. Where it has no
//   mark and the two words make one the work has FREQUENT_WORK times, the stop is a hyphen at a line's end that both
//   read wrong ("la Cá. mara", which the other reads "Cá mara"), and it stays, as any other mark of the other reading
//   (a ";", a ":") leaves Surya's.
//
// Everything else stays as Surya read it: a disagreement of any other kind, a word both readings got wrong, a word
// split or run together, a figure, a single capital letter (an initial, a numeral, a sentence's "Y" or "O"), a Roman
// numeral and every other mark of punctuation.
//
// The corpus is the Spanish books of public/books as committed at CORPUS_COMMIT, read through git, so that building
// the works made from these texts cannot change what the script decides.
//
//   node scripts/ocr/correct.mjs [--only=<work id>,…] [--vendor]
//
// It reads .cache/ocr/out/<group>/<source>/{text.txt,pages.json} and the second readings (WORKS), and writes, for each
// source, .cache/ocr/corrected/<work id>/<source>.txt (the text), <source>.pages.json (the page index),
// <source>.corrections.tsv (the log: each correction's word number and code point offset in Surya's text, its page,
// the two forms, the other reading's, the confusion and the counts that decided it; for a stop, the number of the word
// before it, the stop's offset, the two words with Surya's mark, the new one and the other reading's between them, and
// the rule "stop/comma" or "stop/none") and <source>.disagreements.tsv (every disagreement, with why it was left), and
// .cache/ocr/corrected/summary.json. With --vendor it also writes each
// work's ZIP to scripts/sources/<work id>/ and prints its SHA-256. The ZIP holds <source>.txt and <source>.pages.json
// for each source, in reading order: never pages.json itself, which carries the footnotes ocr.py found. The page index
// lists the pages that gave text, as [page, printed number or null, start, end]: the 1-based PDF page and code point
// offsets into the corrected text, end exclusive, as in pages.json.
//
// Notes ocr.py did not find run into the text, and nothing here can tell them from it, so a ZIP may hold some. That is
// allowed only where they are in the public domain, and the work module removes them. Each work names whose notes
// its print sets beside its author's own (`notes` in WORKS), and --vendor writes no ZIP for a work that does not say,
// nor for one whose notes are protected in Spain (protectedUntil): Urteaga's in the Comentarios Reales, until 2032.
// Nor does it write one for a work held back (`hold` in WORKS): one whose text, read against the scans on random
// passages, kept more than about 2 wrong words, accents or marks in 1,000. vendorRefusal decides; a work named in
// --only and refused fails the run.
//
// pdftotext is xpdf's 4.00, as Git for Windows ships it (C:\Program Files\Git\mingw64\bin\pdftotext.exe); PDFTOTEXT
// names another. Its reading order decides what lines up, so another version may decide a few words differently.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { crc32, deflateRawSync } from "node:zlib";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = resolve(ROOT, ".cache/ocr/out");
const CORRECTED = resolve(ROOT, ".cache/ocr/corrected");
const PDFTOTEXT = process.env.PDFTOTEXT ?? "C:/Program Files/Git/mingw64/bin/pdftotext.exe";

/** The commit whose public/books the corpus counts are read from: the Spanish books before any OCR text. */
export const CORPUS_COMMIT = "d8641b001ba398a76cc3dc8ae87db8bc129a4bf3";

// The thresholds of the rule above.
export const CONTEXT = 2;
export const FREQUENT_WORK = 3;
export const FREQUENT_CORPUS = 10;
export const RARE_CORPUS = 2;
export const RARE_CORPUS_SHARE = 1 / 1000;
export const RARE_SHARE = 1 / 20;
// Two confusions at most in one word: more, and the two readings are more likely different words.
export const MAX_CONFUSIONS = 2;

/**
 * The confusions OCR is known for, each read both ways. Capital forms are listed only where the confusion is as
 * common in capitals (Y/V, I/l/1, O/0); the others are confusions of lower-case shapes.
 */
export const CONFUSIONS = [
  ["y", "v"],
  ["Y", "V"],
  ["n", "u"],
  ["c", "e"],
  ["rn", "m"],
  ["li", "h"],
  ["cl", "d"],
  ["I", "l"],
  ["I", "1"],
  ["l", "1"],
  ["0", "o"],
  ["0", "O"],
  ["f", "s"],
].flatMap(([a, b]) => [
  [a, b, `${a}/${b}`],
  [b, a, `${a}/${b}`],
]);

/**
 * The abbreviations a stop stands after before a lower-case word, as fold gives them (no marks, lower case). Titles
 * and forms of address: Sr., Sres., Srta., Dn., Dr., Lic., Fr., Mr., Excmo., Ilma., Excels. and Cels. (Excelsitud,
 * Celsitud), Ces. (Cesárea), Sta., Ntra., Vd., Vds., afmo., the doubled capitals of a plural (SS. MM., AA., EE. UU.)
 * and dho. (dicho) of the older prints. References: art., núm., pág., cap., lib., fol., tom., vol., ed., id., ib.,
 * cit., sig., cf., v. gr., p. ej., etc. Money and measures: ptas., rs., mrs. (maravedís), kg., km. A single letter
 * is not listed: isAbbreviation takes it for an initial or one of these (V., S., D., q., v.), and a single figure for
 * an ordinal's (5.ª, 8.ª ed.).
 */
export const ABBREVIATIONS = new Set(
  [
    ["sr", "sres", "srs", "sra", "sras", "srta", "srtas", "dn", "dna", "dr", "dres", "dra", "lic", "licdo", "ldo", "lcdo", "br", "fr"],
    ["mr", "mrs", "mme", "mlle", "mons", "gral", "cnel", "tte", "sgto", "cia", "hnos", "sto", "sta", "stos", "stas", "ntro", "ntra"],
    ["nro", "nra", "excmo", "excma", "excmos", "excmas", "exc", "exca", "excels", "cels", "ces", "ilmo", "ilma", "ilmos", "ilmas"],
    ["illmo", "illma", "rmo", "rma", "rvdo", "rvda", "rdo", "rda", "emmo", "emo", "vm", "vmd", "vd", "vds", "ud", "uds", "afmo"],
    ["afma", "atto", "atta", "sss", "aa", "ee", "mm", "rr", "ss", "uu", "vv", "ssmm", "vvmm", "dho", "dha", "dhos", "dhas"],
    ["art", "arts", "num", "nums", "pag", "pags", "cap", "caps", "lib", "libs", "fol", "fols", "tom", "toms", "vol", "vols", "ed"],
    ["edic", "id", "ib", "ibid", "cit", "op", "loc", "sig", "sigs", "cf", "cfr", "gr", "ej", "etc", "parr", "apdo", "doc", "docs"],
    ["ms", "mss", "lin", "not", "pl", "cod", "prov", "pts", "ptas", "pes", "rs", "mrvs", "ducs", "kg", "kgs", "km", "kms", "grs"],
  ].flat(),
);

/** The words of one letter that are words by themselves, not an initial or an abbreviation (isAbbreviation). */
const ONE_LETTER_WORDS = new Set(["a", "á", "e", "é", "o", "ó", "u", "y"]);

// The marks every edition here prints on a letter: the acute on a vowel, the tilde on n and the diaeresis on a vowel
// (ü, and the ï of a verse's diéresis). Some print more (`marks` in WORKS): GRAVE and CIRCUMFLEX on a vowel, CEDILLA
// on c.
const VOWEL = /^[aeiouAEIOU]$/;
const SPANISH_MARKS = new Map([
  ["\u0301", VOWEL],
  ["\u0303", /^[nN]$/],
  ["\u0308", VOWEL],
]);
const GRAVE = "\u0300";
const CIRCUMFLEX = "\u0302";
const CEDILLA = "\u0327";
const OTHER_MARKS = new Map([
  [GRAVE, VOWEL],
  [CIRCUMFLEX, VOWEL],
  [CEDILLA, /^[cC]$/],
]);

const archive = (name) => resolve(ROOT, ".cache/web/es/archive", name);
const ia = (name) => resolve(ROOT, ".cache/ocr/dl/ia", name);

// Held back from --vendor: a work's text is shipped from OCR only where, read against the scans on random passages
// (eight or more, located through the page index), it keeps about 2 wrong words, accents or marks in 1,000 or fewer
// (README, "Correcting and vendoring"). The rate each work kept is noted at its entry.
const BELOW_BAR = "its text did not reach the bar of about 2 wrong words in 1,000";

/**
 * The works, their sources in reading order and each source's second reading: `djvu`, archive.org's OCR text of the
 * item, or `pdf`, a PDF whose text layer pdftotext reads. `marks`: the marks the print sets besides the acute, the
 * tilde and the diaeresis (OTHER_MARKS). `corpus: false`: the corpus is no evidence that a form is common in the work's language.
 * `notes`: whose notes the print sets beside the author's own, each { by, died } or, for notes nobody signed,
 * { by, published } (see protectedUntil and vendorRefusal); [] for none, as in the Leyendas, whose one note is
 * Bécquer's, or in an official record. `hold`: why the work is corrected but not vendored.
 */
export const WORKS = [
  {
    id: "diario-de-sesiones-1931",
    zip: "cortes-1931-ocr.zip",
    notes: [],
    // Measured on random passages against the scans, it kept about 5 wrong words in 1,000 after every pass.
    hold: BELOW_BAR,
    sources: () =>
      readdirSync(resolve(OUT, "cortes"))
        .filter((name) => /^C-\d{4}-\d{5}$/.test(name))
        .sort()
        .map((name) => ({ dir: `cortes/${name}`, pdf: resolve(ROOT, ".cache/ocr/dl/cortes", `${name}.pdf`) })),
  },
  {
    id: "el-sombrero-de-tres-picos",
    zip: "alarcon-1885-ocr.zip",
    // The note under "Una opinión acerca de este libro" (p. 11, "hemos elegido éste para insertarlo aquí por vía de
    // Prólogo"), which ran into the text.
    notes: [{ by: "the 1885 edition", published: 1885 }],
    sources: () => [{ dir: "books/elsombrerodetr00alar", djvu: ia("sombrero_djvu.txt") }],
  },
  {
    id: "cuentos-y-poesias-populares-andaluces",
    zip: "caballero-1874-ocr.zip",
    // Its notes are Fernán Caballero's own, under her prefacio and the tales.
    notes: [],
    // 7 in 1,194 words on ten half pages: ";" read as ":", "va" and "Aver" left for "ya" and "Ayer", a note call
    // ("requinto 1") and a speck read as a stop.
    hold: BELOW_BAR,
    sources: () => [{ dir: "books/cuentosypoesiasp00caba", djvu: ia("cuentosypoesiasp00caba_djvu.txt") }],
  },
  {
    id: "cartas-de-relacion",
    zip: "gayangos-1866-ocr.zip",
    marks: [GRAVE, CEDILLA],
    notes: [{ by: "Pascual de Gayangos", died: 1897 }],
    sources: () => [{ dir: "books/cartasyrelacione00cort", djvu: ia("cortes_djvu.txt") }],
  },
  {
    id: "libro-de-la-vida",
    zip: "fuente-1873-ocr.zip",
    notes: [{ by: "Vicente de la Fuente", died: 1889 }],
    sources: () => [{ dir: "books/vida-de-santa-teresa-1873", djvu: ia("teresa_djvu.txt") }],
  },
  {
    id: "don-juan-tenorio",
    zip: "rivadeneyra-1905-ocr.zip",
    // Surya kept 44 in 1,000, and archive.org's text, tried as the base, 23 in some 610 words of verse and stage
    // directions on eight passages, before any speaker label: it sets a page's labels in a block apart from the
    // verse, and the scan cuts them at the gutter on the odd pages ("tt." for Butt., "ntellas." for Centellas).
    hold: BELOW_BAR,
    sources: () => [{ dir: "books/donjuantenoriodr00zorr_0", djvu: archive("donjuantenoriodr00zorr_0_djvu.txt") }],
  },
  {
    id: "brevisima-relacion",
    zip: "filadelfia-1821-ocr.zip",
    marks: [GRAVE, CIRCUMFLEX],
    notes: [{ by: "the 1821 Filadelfia edition", published: 1821 }],
    // 16 in some 1,170 words on ten half pages: "v" left for "y" beside another misreading, "pavio", "per",
    // "Haman", "elaro" for navio, por, llaman, claro, stops for commas, small capitals ("Pasanox" for Pasaron).
    hold: BELOW_BAR,
    sources: () => [{ dir: "books/breverelaciondel00casa", djvu: ia("breverelaciondel00casa_djvu.txt") }],
  },
  {
    id: "cantar-de-mio-cid",
    zip: "sanchez-1779-ocr.zip",
    marks: [GRAVE, CIRCUMFLEX, CEDILLA],
    corpus: false,
    notes: [{ by: "Tomás Antonio Sánchez", died: 1802 }],
    // 4 in some 1,100 words on ten half pages of the poem even with every page number, verse number, catchword,
    // signature and "(" turnover taken out, from worn type ("Ducro", "pueiras", "milores" for Duero, puertas,
    // miiores) and Sánchez's braces read as letters ("ÇEl").
    hold: BELOW_BAR,
    sources: () => [{ dir: "books/colecciondepoesi01snuoft", djvu: archive("colecciondepoesi01snuoft_djvu.txt") }],
  },
  {
    id: "leyendas-becquer",
    zip: "fe-1885-ocr.zip",
    // The one note in the Leyendas (tomo II, p. 151, on "construcciones góticas") is Bécquer's own.
    notes: [],
    sources: () => [
      { dir: "books/obrasdegustavoab01bc", djvu: archive("obrasdegustavoab01bc_djvu.txt") },
      { dir: "books/obrasdegustavoab02bc", djvu: archive("obrasdegustavoab02bc_djvu.txt") },
    ],
  },
  {
    id: "comentarios-reales",
    zip: "urteaga-1918-ocr.zip",
    // Refused by vendorRefusal too: ocr.py left some of Urteaga's footnotes in the text (paragraphs opening "(25)
    // Acerca del diluvio…", and on vol. 1 p. 64 a note run into the body).
    notes: [{ by: "Horacio H. Urteaga", died: 1952 }],
    // 7 in 1,069 words of the body on eight passages, the leaked notes aside ("padie", "de!", "lucas", "brave" for
    // padre, del, Incas, bravo, a lost drop capital), so the notes were never taken out.
    hold: BELOW_BAR,
    sources: () =>
      ["01", "02", "03"].map((n) => ({ dir: `books/loscomentariosre${n}vega`, djvu: archive(`loscomentariosre${n}vega_djvu.txt`) })),
  },
  {
    id: "constituciones-espanolas",
    zip: "gaceta-1931-ocr.zip",
    notes: [],
    sources: () => [{ dir: "gazeta/1931-344-A01578-01588", pdf: resolve(ROOT, ".cache/ocr/dl/gazeta/1931-344-A01578-01588.pdf") }],
  },
  {
    id: "ley-de-enjuiciamiento-criminal",
    zip: "gaceta-1882-ocr.zip",
    notes: [],
    sources: () => [{ dir: "gazeta/1882-260-A00803-00806", pdf: resolve(ROOT, ".cache/web/es/boe/gazeta/1882-260-A00803-00806.pdf") }],
  },
];

/**
 * The last year a note-writer's notes are protected in Spain: 80 years after the death of an author who died before
 * 7 December 1987 (the term of the 1879 law, which the 1987 law keeps for them), 70 after a later one, counted to the
 * end of the year; a death in 1987 is taken for the longer term. For notes nobody signed, whose term runs from their
 * publication, 80 years after they were printed, which no term of either law exceeds.
 */
export function protectedUntil({ died, published }) {
  if (died != null) return died + (died <= 1987 ? 80 : 70);
  if (published != null) return published + 80;
  throw new Error("protectedUntil: a note-writer needs the year they died or the year the notes were printed");
}

/**
 * Why a work is not to be vendored in `year`, or null: it is held back (`hold`), the notes its print sets are not
 * named, or some of them are protected in Spain, as ocr.py may have left some in its text.
 */
export function vendorRefusal(work, year = new Date().getFullYear()) {
  if (work.hold) return work.hold;
  if (!Array.isArray(work.notes)) return "the notes its print sets are not named (notes in WORKS)";
  const protectedNotes = work.notes.filter((note) => protectedUntil(note) >= year);
  if (!protectedNotes.length) return null;
  const whose = protectedNotes.map((note) => `${note.by}'s until the end of ${protectedUntil(note)}`).join(", ");
  return `its notes are protected in Spain (${whose}), and ocr.py may have left some in the text`;
}

const WORD = /[\p{L}\p{M}\p{N}]+/gu;
const MARKS = /\p{M}/gu;

/** A word's letters without their marks (ñ → n, ü → u), case kept. */
export const unaccented = (text) => text.normalize("NFD").replace(MARKS, "").normalize("NFC");

/** What two readings of a word are compared by: no marks, no case. */
export const fold = (text) => unaccented(text).toLowerCase();

/** Whether a word before a stop is an abbreviation: one of ABBREVIATIONS, or a single letter or figure but a word of one. */
export const isAbbreviation = (word) => ([...word].length === 1 ? !ONE_LETTER_WORDS.has(word) : ABBREVIATIONS.has(fold(word)));

/** Whether a character bears a mark the edition does not print on its letter (`extra`: the edition's `marks`). */
export function foreignMark(ch, extra = []) {
  const [base, ...marks] = ch.normalize("NFD");
  return marks.some((mark) => !(SPANISH_MARKS.get(mark)?.test(base) || (extra.includes(mark) && OTHER_MARKS.get(mark).test(base))));
}

/**
 * Whether Surya's character `ch`, which bears a foreign mark, is to give way to the other reading's `other`, marks
 * and all: the same letter, or the letters a confusion puts for it. A mark over a vowel may be an acute Surya misread
 * (the 1931 Diario prints "á la República", which Surya reads "à"), so there the other reading must have an accent
 * too, and a reading without (the Congreso's has none) cannot tell. A mark on a consonant or on y, or one under the
 * letter, is a speck: the plain letter is right.
 */
function replacesMark(ch, other, extra) {
  if ([...other].some((letter) => foreignMark(letter, extra))) return false;
  const [base, ...marks] = ch.normalize("NFD");
  const above = marks.some((mark) => mark.codePointAt(0) < 0x316 || mark.codePointAt(0) > 0x333);
  return !(VOWEL.test(base) && above) || other !== unaccented(other);
}

/** Whether the print sets any mark on a letter (`extra`: the edition's `marks`): an accent on a vowel, a tilde on n. */
const takesMarks = (letter, extra) =>
  [...SPANISH_MARKS.values()].some((base) => base.test(letter)) || extra.some((mark) => OTHER_MARKS.get(mark).test(letter));

/**
 * What a confusion puts for Surya's letters `from` where the other reading has `to` (arrays of characters), with the
 * rules it adds beside the confusion's own, or null where it is not to be made. The other reading's letters come
 * without their marks, since accents, ñ and ü are Surya's: "ltem" for "Ítem" gives "Item". A mark Surya read on the
 * letters it misread goes with them where the print sets none on the other reading's, since it was part of the shape
 * misread ("Ílegado" gives "llegado"). Where the print may set one there, the mark may be one Surya misread too (an
 * acute or a circumflex over u for the tilde of ñ): the other reading's letters stand with their own marks only where
 * Surya's are marks the edition does not print, as replacesMark allows, and otherwise the confusion is not made. Either
 * way the marks change, which is a rule of its own ("mark", as for a letter both read alike).
 */
function confusedLetters(from, to, marks) {
  const marked = from.filter((ch) => ch !== unaccented(ch));
  const plain = unaccented(to.join(""));
  if (!marked.length) return { out: plain, rules: [] };
  if (![...plain].some((letter) => takesMarks(letter, marks))) return { out: plain, rules: ["mark"] };
  if (!marked.every((ch) => foreignMark(ch, marks) && replacesMark(ch, to.join(""), marks))) return null;
  return { out: to.join(""), rules: ["mark"] };
}

/** The words of a text, with their code unit offsets. */
export function words(text) {
  return [...text.matchAll(WORD)].map((m) => ({ word: m[0], start: m.index, end: m.index + m[0].length }));
}

/**
 * What a word is counted as: lower case, so that a sentence's first word counts with the rest, but a single letter as
 * it stands, since "V" (a numeral, an initial) is not "v", which is hardly ever a word.
 */
export const countKey = (word) => ([...word].length === 1 ? word : word.toLowerCase());

/** How often each word occurs in the texts, by countKey. */
export function countWords(texts) {
  const counts = new Map();
  for (const text of texts) for (const m of text.matchAll(WORD)) counts.set(countKey(m[0]), (counts.get(countKey(m[0])) ?? 0) + 1);
  return counts;
}

/**
 * A second reading made ready to compare: Unicode NFC, and the words its lines break with a hyphen joined again, as
 * ocr.py joins Surya's (a hyphen, soft hyphen or ¬ at a line's end before a lower-case letter; BOE's layer also keeps
 * a soft hyphen, and archive.org's a ¬, where the word broke, with a space after it).
 */
export function prepareSecond(text) {
  return text
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/\f/g, "\n")
    .replace(/(\p{L})[-\u2010\u00ad\u00ac][ \t]*\n\s*(?=\p{Ll})/gu, "$1")
    .replace(/(\p{L})[\u00ad\u00ac][ \t]+(?=\p{Ll})/gu, "$1")
    .replace(/\u00ad/g, "");
}

/**
 * Lines up two sequences of words, compared as they are (fold them first): for each word of `a`, the index of the
 * word of `b` it stands for, or -1. Runs that agree at either end are matched first; a stretch small enough is
 * aligned by longest common subsequence, a larger one by the words that occur once in each (patience diff), and a
 * large stretch with none is left unaligned (pages one reading has and the other lacks).
 */
export function align(a, b, maxCells = 4_000_000) {
  const match = new Int32Array(a.length).fill(-1);
  const stack = [[0, a.length, 0, b.length]];
  while (stack.length) {
    let [a0, a1, b0, b1] = stack.pop();
    while (a0 < a1 && b0 < b1 && a[a0] === b[b0]) match[a0++] = b0++;
    while (a0 < a1 && b0 < b1 && a[a1 - 1] === b[b1 - 1]) match[--a1] = --b1;
    if (a0 === a1 || b0 === b1) continue;
    if ((a1 - a0) * (b1 - b0) <= maxCells) {
      commonSubsequence(a, b, a0, a1, b0, b1, match);
      continue;
    }
    const anchors = uniqueAnchors(a, b, a0, a1, b0, b1);
    let pa = a0;
    let pb = b0;
    for (const [i, j] of anchors) {
      match[i] = j;
      stack.push([pa, i, pb, j]);
      pa = i + 1;
      pb = j + 1;
    }
    if (anchors.length) stack.push([pa, a1, pb, b1]);
  }
  return match;
}

/** The longest common subsequence of a[a0, a1) and b[b0, b1), written into `match`. */
function commonSubsequence(a, b, a0, a1, b0, b1, match) {
  const n = a1 - a0;
  const m = b1 - b0;
  const width = m + 1;
  const table = new Uint16Array((n + 1) * width);
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      table[i * width + j] =
        a[a0 + i] === b[b0 + j] ? table[(i + 1) * width + j + 1] + 1 : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
    }
  }
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[a0 + i] === b[b0 + j]) {
      match[a0 + i] = b0 + j;
      i++;
      j++;
    } else if (table[(i + 1) * width + j] >= table[i * width + j + 1]) i++;
    else j++;
  }
}

/** The words that occur once in a[a0, a1) and once in b[b0, b1), as the longest run of pairs in the same order. */
function uniqueAnchors(a, b, a0, a1, b0, b1) {
  const seen = new Map();
  for (let i = a0; i < a1; i++) {
    const entry = seen.get(a[i]);
    if (entry) entry.a = -2;
    else seen.set(a[i], { a: i, b: -1 });
  }
  for (let j = b0; j < b1; j++) {
    const entry = seen.get(b[j]);
    if (!entry || entry.a < 0) continue;
    entry.b = entry.b === -1 ? j : -2;
  }
  const pairs = [...seen.values()].filter((e) => e.a >= 0 && e.b >= 0).sort((x, y) => x.a - y.a);
  // Longest increasing subsequence of the b indices (patience sorting), so that the anchors cross nowhere.
  const tails = [];
  const back = new Int32Array(pairs.length);
  for (let k = 0; k < pairs.length; k++) {
    let lo = 0;
    let hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (pairs[tails[mid]].b < pairs[k].b) lo = mid + 1;
      else hi = mid;
    }
    back[k] = lo ? tails[lo - 1] : -1;
    tails[lo] = k;
  }
  const out = [];
  for (let k = tails.length ? tails.at(-1) : -1; k >= 0; k = back[k]) out.push([pairs[k].a, pairs[k].b]);
  return out.reverse();
}

/**
 * How Surya's word `s` becomes the other reading's `t` by the fewest known confusions, or null if it cannot within
 * MAX_CONFUSIONS. Letters are compared without their marks. A letter both read alike keeps Surya's marks, unless they
 * are foreign to the edition (foreignMark), when it takes the other reading's as replacesMark allows ("mark"); letters
 * read as a confusion take the other reading's as confusedLetters gives them, each mark they take counting as one
 * more. Returns { word, rules }.
 */
export function confusion(s, t, { marks = [] } = {}) {
  const S = [...s];
  const T = [...t];
  const plainS = S.map(unaccented);
  const plainT = T.map(unaccented);
  // best[i][j]: the fewest confusions turning S[i..] into T[j..], with the step taken.
  const best = Array.from({ length: S.length + 1 }, () => new Array(T.length + 1).fill(null));
  best[S.length][T.length] = { cost: 0 };
  for (let i = S.length; i >= 0; i--) {
    for (let j = T.length; j >= 0; j--) {
      if (i === S.length && j === T.length) continue;
      let pick = null;
      const offer = (cost, step) => {
        if (cost <= MAX_CONFUSIONS && (!pick || cost < pick.cost)) pick = { cost, ...step };
      };
      const next = i < S.length && j < T.length ? best[i + 1][j + 1] : null;
      if (next && plainS[i] === plainT[j]) {
        if (!foreignMark(S[i], marks)) offer(next.cost, { di: 1, dj: 1, out: S[i], rules: [] });
        else if (replacesMark(S[i], T[j], marks)) offer(next.cost + 1, { di: 1, dj: 1, out: T[j], rules: ["mark"] });
      }
      for (const [from, to, rule] of CONFUSIONS) {
        const di = [...from].length;
        const dj = [...to].length;
        if (i + di > S.length || j + dj > T.length) continue;
        const after = best[i + di][j + dj];
        if (!after || plainS.slice(i, i + di).join("") !== from || plainT.slice(j, j + dj).join("") !== to) continue;
        const letters = confusedLetters(S.slice(i, i + di), T.slice(j, j + dj), marks);
        if (letters) offer(after.cost + 1 + letters.rules.length, { di, dj, out: letters.out, rules: [rule, ...letters.rules] });
      }
      best[i][j] = pick;
    }
  }
  if (!best[0][0]) return null;
  let word = "";
  const rules = [];
  for (let i = 0, j = 0; i < S.length || j < T.length; ) {
    const step = best[i][j];
    word += step.out;
    rules.push(...step.rules);
    i += step.di;
    j += step.dj;
  }
  return { word, rules };
}

const isFigure = (word) => /^\p{N}+$/u.test(word);
const isCapitalLetter = (word) => [...word].length === 1 && word !== word.toLowerCase();
const isNumeral = (word) => /^[IVXLCDM]{2,}$/.test(word);

/**
 * Whether Surya's word `s` is to become the other reading's `t`: { after, rules, counts } if it is, else { skip }
 * naming why not (with the counts, once they decide). `work` and `corpus` are countWords maps, `agreed` the words
 * both readings of the work read alike as alignSource counts them; `marks` as in WORKS, and `common` whether the
 * corpus has a say on what is common (`corpus` in WORKS).
 */
export function decide(s, t, { work, agreed, corpus, marks = [], common = true }) {
  if (isFigure(s)) return { skip: "figure" };
  if (isCapitalLetter(s) || isCapitalLetter(t)) return { skip: "capital letter" };
  if (isNumeral(s)) return { skip: "numeral" };
  const found = confusion(s, t, { marks });
  if (!found || !found.rules.length) return { skip: "not a confusion" };
  const after = found.word;
  if (isFigure(after) && !/\p{N}/u.test(s)) return { skip: "figure" };
  if (isCapitalLetter(after) || isNumeral(after)) return { skip: "capital letter" };
  const mark = found.rules.includes("mark");
  // A foreign mark is borne out only where the other reading has the same mark; letters, whatever the marks.
  const alike = mark ? agreed.exact : agreed.letters;
  const counts = {
    workBefore: work.get(countKey(s)) ?? 0,
    workAfter: work.get(countKey(after)) ?? 0,
    agreedBefore: alike.get(countKey(s)) ?? 0,
    agreedAfter: alike.get(countKey(after)) ?? 0,
    corpusBefore: corpus.get(countKey(s)) ?? 0,
    corpusAfter: corpus.get(countKey(after)) ?? 0,
  };
  if (counts.workAfter < FREQUENT_WORK && (mark || !common || counts.corpusAfter < FREQUENT_CORPUS)) return { skip: "other form not common", counts };
  if (mark) return counts.agreedBefore > 0 ? { skip: "Surya's form borne out", counts } : { after, rules: found.rules, counts };
  if (counts.corpusBefore > RARE_CORPUS && counts.corpusBefore > counts.corpusAfter * RARE_CORPUS_SHARE)
    return { skip: "Surya's form in the corpus", counts };
  if (counts.agreedBefore > counts.agreedAfter * RARE_SHARE) return { skip: "Surya's form borne out", counts };
  return { after, rules: found.rules, counts };
}

/**
 * What stands between two words where Surya reads a stop the rule above may change: the stop, then spaces and at most
 * one line break, at least one of them ("archive.org" is no stop).
 */
const STOP = /^\.(?=\s)[^\S\n]*\n?[^\S\n]*$/;

/**
 * What becomes of Surya's stop between the words `before` and `next`, a lower-case word, where the other reading has
 * `other` between them and no stop: { mark, rule }, the mark that takes its place ("," or ""), or { skip } naming why
 * it stays. `work` is the work's countWords map, which tells a word broken at a line's end.
 */
export function decideStop(before, next, other, { work }) {
  if (isAbbreviation(before)) return { skip: "abbreviation" };
  if (/^\s*,\s*$/.test(other)) return { mark: ",", rule: "stop/comma" };
  if (!/^\s+$/.test(other)) return { skip: "other mark" };
  if ((work.get(countKey(before + next)) ?? 0) >= FREQUENT_WORK) return { skip: "word broken at a line's end" };
  return { mark: "", rule: "stop/none" };
}

/** Code unit offsets of each code point offset of `text`, and one past the end. */
function codeUnitOffsets(text) {
  const offsets = [];
  let unit = 0;
  for (const ch of text) {
    offsets.push(unit);
    unit += ch.length;
  }
  offsets.push(unit);
  return offsets;
}

/** The code point offset of each code unit offset of `text` (for the units that start a code point). */
function codePointOffsets(text) {
  const offsets = new Int32Array(text.length + 1);
  let point = 0;
  let unit = 0;
  for (const ch of text) {
    offsets[unit] = point;
    if (ch.length === 2) offsets[unit + 1] = point;
    unit += ch.length;
    point++;
  }
  offsets[unit] = point;
  return offsets;
}

/** The second reading of a source, prepared. */
function secondReading(source) {
  if (source.djvu) return prepareSecond(readFileSync(source.djvu, "utf8"));
  const text = execFileSync(PDFTOTEXT, ["-enc", "UTF-8", "-q", source.pdf, "-"], { maxBuffer: 1 << 28 });
  return prepareSecond(text.toString("utf8"));
}

/**
 * The words of a source's two readings and how they line up ({ a, b, match }, as align gives it, and `second`, the
 * other reading's text, for the marks between its words), with the words both read alike added to `agreed`, by
 * Surya's form: to `agreed.letters` those alike without marks or case, to `agreed.exact` those alike but for case.
 */
export function alignSource(text, second, agreed) {
  const a = words(text);
  const b = words(second);
  const match = align(
    a.map((w) => fold(w.word)),
    b.map((w) => fold(w.word)),
  );
  const add = (counts, key) => counts.set(key, (counts.get(key) ?? 0) + 1);
  for (let i = 0; i < a.length; i++) {
    if (match[i] < 0) continue;
    const key = countKey(a[i].word);
    add(agreed.letters, key);
    if (key === countKey(b[match[i]].word)) add(agreed.exact, key);
  }
  return { a, b, match, second };
}

/**
 * Corrects one source, its text lined up with its second reading by alignSource; `options` as decide takes them.
 * Returns the corrected text, its page index, the log of the corrections and of every disagreement (with why it was
 * left), the number of stops changed among the corrections, and a tally of what was left and why.
 */
export function correctSource(text, pages, { a, b, match, second }, options) {
  // Whether the CONTEXT words before a[i] and after it are matched to the CONTEXT words around b[j], in order.
  const framed = (i, j) => {
    for (let k = 1; k <= CONTEXT; k++) {
      if (i - k < 0 || match[i - k] !== j - k) return false;
      if (i + k >= a.length || match[i + k] !== j + k) return false;
    }
    return true;
  };
  // Whether the CONTEXT words up to a[i] and from a[i + 1] on are matched to those up to b[j] and from b[j + 1] on.
  const lined = (i, j) => {
    for (let k = 0; k < CONTEXT; k++) {
      if (i - k < 0 || match[i - k] !== j - k) return false;
      if (i + 1 + k >= a.length || match[i + 1 + k] !== j + 1 + k) return false;
    }
    return true;
  };
  const units = codeUnitOffsets(text);
  const spans = pages
    .filter((p) => p.start != null)
    .map((p) => ({ page: p.page, label: p.label ?? null, start: units[p.start], end: units[p.end] }));
  const pageAt = (offset) => {
    const span = spans.find((p) => offset >= p.start && offset < p.end);
    return { page: span?.page ?? null, label: span?.label ?? null };
  };
  const found = [];
  for (let i = 0; i < a.length; i++) {
    let j = match[i];
    if (j < 0) {
      // A word of Surya's that matches nothing: a disagreement when the words on either side line up with the words
      // on either side of one word of the other reading.
      j = i > 0 ? match[i - 1] + 1 : -1;
      if (j < 1 || i + 1 >= a.length || match[i + 1] !== j + 1) continue;
    } else if (![...a[i].word].some((ch) => foreignMark(ch, options.marks))) continue;
    if (!framed(i, j)) continue;
    const verdict = decide(a[i].word, b[j].word, options);
    found.push({ index: i, ...a[i], other: b[j].word, ...verdict, ...pageAt(a[i].start) });
  }
  // The stops Surya read before a lower-case word where the other reading has none. A stop's entry spans the stop,
  // and shows it with the words on either side.
  for (let i = 0; i + 1 < a.length; i++) {
    if (!STOP.test(text.slice(a[i].end, a[i + 1].start)) || !/^\p{Ll}/u.test(a[i + 1].word)) continue;
    const j = match[i];
    if (j < 0 || !lined(i, j)) continue;
    const other = second.slice(b[j].end, b[j + 1].start);
    if (/^\s*\.\s*$/.test(other)) continue;
    const verdict = decideStop(a[i].word, a[i + 1].word, other, options);
    const shown = (mark) => `${a[i].word}${mark} ${a[i + 1].word}`;
    found.push({
      index: i,
      stop: verdict.mark,
      word: shown("."),
      start: a[i].end,
      end: a[i].end + 1,
      other: `${b[j].word}${other.replace(/\s+/g, "")} ${b[j + 1].word}`,
      ...(verdict.skip ? { skip: verdict.skip } : { after: shown(verdict.mark), rules: [verdict.rule] }),
      ...pageAt(a[i].end),
    });
  }
  found.sort((x, y) => x.start - y.start);
  const changes = found.filter((c) => !c.skip);
  const skipped = {};
  for (const c of found) if (c.skip) skipped[c.skip] = (skipped[c.skip] ?? 0) + 1;
  let out = "";
  let at = 0;
  const shift = [];
  for (const change of changes) {
    out += text.slice(at, change.start) + (change.stop ?? change.after);
    at = change.end;
    shift.push([change.end, out.length - change.end]);
  }
  out += text.slice(at);
  // The corrected text is Surya's, word for word and mark for mark, but for the words corrected and the stops changed.
  const outWords = words(out);
  const changed = new Map(changes.filter((c) => c.stop == null).map((c) => [c.index, c.after]));
  const stops = new Map(changes.filter((c) => c.stop != null).map((c) => [c.index, c.stop]));
  if (outWords.length !== a.length || outWords.some((w, i) => w.word !== (changed.get(i) ?? a[i].word)))
    throw new Error("correctSource: the corrected text differs from Surya's beyond the corrections");
  // What stands after the i-th word (-1: before the first), to the next word or the end.
  const between = (t, ws, i) => t.slice(i < 0 ? 0 : ws[i].end, i + 1 < ws.length ? ws[i + 1].start : t.length);
  for (let i = -1; i < a.length; i++) {
    const was = between(text, a, i);
    if (between(out, outWords, i) !== (stops.has(i) ? stops.get(i) + was.slice(1) : was))
      throw new Error("correctSource: the corrected text differs from Surya's between its words");
  }
  // A page's start and end move by what the corrections before them added or took away.
  const moved = (offset) => {
    let delta = 0;
    for (const [end, d] of shift) {
      if (end > offset) break;
      delta = d;
    }
    return offset + delta;
  };
  const points = codePointOffsets(out);
  const index = spans.map((p) => [p.page, p.label, points[moved(p.start)], points[moved(p.end)]]);
  const textPoints = codePointOffsets(text);
  const row = (c) => ({
    word: c.index,
    offset: textPoints[c.start],
    page: c.page,
    label: c.label,
    before: c.word,
    after: c.after ?? "",
    other: c.other,
    rule: c.rules?.join("+") ?? "",
    skip: c.skip ?? "",
    ...c.counts,
  });
  return { text: out, index, log: changes.map(row), disagreements: found.map(row), words: a.length, stops: stops.size, skipped };
}

/** The Spanish books at CORPUS_COMMIT, counted. */
function corpusCounts() {
  const show = (path) => execFileSync("git", ["-C", ROOT, "show", `${CORPUS_COMMIT}:${path}`], { maxBuffer: 1 << 28 }).toString("utf8");
  const ids = JSON.parse(show("public/books/manifest.json"))
    .filter((entry) => entry.language === "es")
    .map((entry) => entry.id)
    .sort();
  const texts = [];
  for (const id of ids) for (const passage of JSON.parse(show(`public/books/${id}.json`)).passages) texts.push(passage[2]);
  return { ids, counts: countWords(texts) };
}

const LOG_FIELDS = ["word", "offset", "page", "label", "before", "after", "other", "rule"];
const COUNT_FIELDS = ["workBefore", "workAfter", "agreedBefore", "agreedAfter", "corpusBefore", "corpusAfter"];
const tsv = (rows, fields) => [fields.join("\t"), ...rows.map((row) => fields.map((f) => row[f] ?? "").join("\t"))].join("\n") + "\n";

/** A deterministic ZIP of the given [name, Buffer] entries, deflated, dated 1 January 1980, names in UTF-8. */
export function zipBytes(entries) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const [name, data] of entries) {
    const packed = deflateRawSync(data, { level: 9 });
    const nameBytes = Buffer.from(name, "utf8");
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0x21, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(packed.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBytes.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(8, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(0x21, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(packed.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBytes.length, 28);
    central.writeUInt32LE(offset, 42);
    locals.push(local, nameBytes, packed);
    centrals.push(central, nameBytes);
    offset += 30 + nameBytes.length + packed.length;
  }
  const directory = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, directory, end]);
}

function main() {
  const args = process.argv.slice(2);
  const only = args.find((a) => a.startsWith("--only="))?.slice(7).split(",");
  const vendor = args.includes("--vendor");
  const unknown = only?.filter((id) => !WORKS.some((w) => w.id === id));
  if (unknown?.length) throw new Error(`--only: no work ${unknown.join(", ")}`);
  const corpus = corpusCounts();
  console.log(`corpus: ${corpus.ids.length} Spanish books at ${CORPUS_COMMIT.slice(0, 7)}, ${corpus.counts.size} distinct words`);
  const summaryFile = resolve(CORRECTED, "summary.json");
  const summary = existsSync(summaryFile) ? JSON.parse(readFileSync(summaryFile, "utf8")) : {};
  for (const workEntry of WORKS) {
    if (only && !only.includes(workEntry.id)) continue;
    const sources = workEntry.sources().map((source) => {
      const dir = resolve(OUT, source.dir);
      return {
        ...source,
        name: source.dir.split("/").at(-1),
        text: readFileSync(resolve(dir, "text.txt"), "utf8"),
        pages: JSON.parse(readFileSync(resolve(dir, "pages.json"), "utf8")).pages,
      };
    });
    const work = countWords(sources.map((s) => s.text));
    // Every source is lined up before any is corrected, since what the work's two readings agree on decides.
    const agreed = { letters: new Map(), exact: new Map() };
    for (const source of sources) source.aligned = alignSource(source.text, secondReading(source), agreed);
    const folder = resolve(CORRECTED, workEntry.id);
    mkdirSync(folder, { recursive: true });
    const entries = [];
    summary[workEntry.id] = {};
    for (const source of sources) {
      const result = correctSource(source.text, source.pages, source.aligned, { work, agreed, corpus: corpus.counts, marks: workEntry.marks ?? [], common: workEntry.corpus !== false });
      source.aligned = null;
      const index = JSON.stringify({ source: source.name, pages: result.index }) + "\n";
      writeFileSync(resolve(folder, `${source.name}.txt`), result.text);
      writeFileSync(resolve(folder, `${source.name}.pages.json`), index);
      writeFileSync(resolve(folder, `${source.name}.corrections.tsv`), tsv(result.log, [...LOG_FIELDS, ...COUNT_FIELDS]));
      writeFileSync(resolve(folder, `${source.name}.disagreements.tsv`), tsv(result.disagreements, [...LOG_FIELDS, "skip", ...COUNT_FIELDS]));
      entries.push([`${source.name}.txt`, Buffer.from(result.text, "utf8")], [`${source.name}.pages.json`, Buffer.from(index, "utf8")]);
      const counts = { words: result.words, disagreements: result.disagreements.length, corrected: result.log.length, stops: result.stops, left: result.skipped };
      summary[workEntry.id][source.name] = counts;
      console.log(
        `${workEntry.id} ${source.name}: ${counts.words} words, ${counts.disagreements} disagreements, ${counts.corrected} corrected (${counts.stops} of them stops)`,
      );
    }
    const refusal = vendor ? vendorRefusal(workEntry) : null;
    if (refusal) {
      console.log(`  not vendored: ${refusal}`);
      // A work asked for by name and refused fails the run, so that a script vendoring it does not go on as if it had.
      if (only) process.exitCode = 1;
    } else if (vendor) {
      const bytes = zipBytes(entries);
      const file = resolve(ROOT, "scripts/sources", workEntry.id, workEntry.zip);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, bytes);
      console.log(`  ${file}: ${bytes.length} bytes, SHA-256 ${createHash("sha256").update(bytes).digest("hex")}`);
    }
  }
  writeFileSync(summaryFile, JSON.stringify(summary, null, 2) + "\n");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
