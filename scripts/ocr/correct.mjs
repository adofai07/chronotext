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
// It reads .cache/ocr/out/<group>/<source>/{text.txt,pages.json} (Surya 0.17.1's readings) and the second readings
// (WORKS), and writes, for each source, .cache/ocr/corrected/<work id>/<source>.txt (the text), <source>.pages.json
// (the page index), <source>.corrections.tsv (the log: each correction's word number and code point offset in Surya's
// text, its page, the two forms, the other reading's, the confusion and the counts that decided it; for a stop, the
// number of the word before it, the stop's offset, the two words with Surya's mark, the new one and the other reading's
// between them, and the rule "stop/comma" or "stop/none") and <source>.disagreements.tsv (every disagreement, with why
// it was left), and .cache/ocr/corrected/summary.json. With --vendor it also writes each work's ZIP to
// scripts/sources/<work id>/ and prints its SHA-256. The ZIP holds <source>.txt and <source>.pages.json for each
// source, in reading order: never pages.json itself, which carries the footnotes ocr.py found. The page index lists the
// pages that gave text, as [page, printed number or null, start, end]: the 1-based PDF page and code point offsets into
// the corrected text, end exclusive, as in pages.json.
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
//
// All of the above is the Spanish works' (WORKS). The French works (FRENCH_WORKS), read from the queue's jobs, are
// corrected against every witness of their printing by rules of their own, and what the rules do not settle is listed
// for reading on the page images: see "French" below. The German works (GERMAN_WORKS) are corrected by the same
// rules, with German letters, confusions and corpus and Paddle's reading of the same scan as a witness: see "German"
// below. For each job they write <job>.txt, <job>.pages.json, <job>.corrections.tsv, <job>.disagreements.tsv (every
// disagreement, with what became of it), <job>.review.tsv (those to read) and <job>.notes.tsv (the notes cut), and
// their ZIPs hold <job>.txt and <job>.pages.json for each job.
//
// A job is read from its `out` in queue.json, under the root of the reader that read it: the vendored French works
// from .cache/ocr/out (Surya 0.17.1, whose texts their ZIPs were made from: each work names its `reader`, and a job
// read by another fails the run), the jobs read again from .cache/ocr/out-s25 (Surya 2.5), and the German jobs'
// second reading from .cache/ocr/out-paddle (the job's `second`).

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { crc32, deflateRawSync } from "node:zlib";
import { decodeEntities } from "../lib/html.mjs";
import { wikisource } from "../lib/sources/wikisource.mjs";
import { pageList, progress } from "./run-queue.mjs";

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

// ── French ───────────────────────────────────────────────────────────────────────────────────────────────────────
//
// The French jobs of the queue (queue.json) have more than one witness of the scan Surya read, each named in the
// job's `witness`: archive.org's own OCR of the same scan (its _djvu.txt, "ocr"), a transcription of the same printing
// that was left out for departing from the print ("transcription": fr.wikisource's, or Project Gutenberg's), and some
// a text of another printing, which has no vote here. French marks (é è ê à ù ç ë ï œ æ) are letters like any other,
// and the witnesses are more than one, so French is corrected otherwise than Spanish (FRENCH_WORKS, mainWitnessed):
//
// - The notes ocr.py ran into the text are cut first (leakedNotes): the words that end a page which the
//   transcription, which sets its notes apart, lacks. Each work names the pages they are cut from (`leaks`) and any
//   fragment of a note elsewhere (`fragments`), and --vendor refuses a work whose notes are not cut as named. A scrap
//   of a note the cut does not find stays in the ZIP (the first line of some of the editors' notes and variants in Le
//   Barbier de Séville, which its work module takes out), so --vendor also refuses a work whose note-writers' notes
//   are still protected in France (frenchProtectedUntil).
// - Surya's reading is lined up with every witness (frenchUnits). Where they all read alike, it stands. A
//   disagreement is a word, the marks between two words (compared without spaces: French spacing is set later, by the
//   work module), or a span where a reading splits, joins, adds or leaves out words.
// - The witnesses of the same printing settle it (settle). Surya's reading stands where the transcription reads it so
//   (archive.org's OCR misread it), or departs from it as it does all through the work and no other witness reads as
//   it does (SYSTEMATIC: Louandre's "étoit", "ame" and capital "A" are its "était", "âme" and "À", and it leaves out
//   commas both OCR readings have). The majority's reading is taken where it differs from Surya's by known OCR
//   confusions (FRENCH_CONFUSIONS: "Oue" for "Que", "en" for "eu", "DOBINE" for "DORINE") and is common in the work
//   or the corpus, by a cedilla or a ligature Surya missed and the corpus does not know Surya's form ("facon"), by a
//   stop read for a comma or a colon for a semicolon (PUNCTUATION_CONFUSIONS), or by a mark Surya left out
//   (LOST_MARKS); a mark between words, only where two witnesses read it so (settleWord, settleGap). An accent is
//   never taken: the witnesses set modern accents (archive.org's OCR by its dictionary, the transcription by its
//   spelling), and the print sets those of its day and its type ("pere", "apres", "dignites", "piéges").
// - Every other disagreement is to be read on the page image, and is listed (<job>.review.tsv) with its page, its
//   offset in the vendored text, Surya's reading, every witness's and a stretch of the text around it that occurs
//   there once, which a work module turns into an erratum once the page is read. A note's call that the
//   transcription leaves out is left to the module too ("call").
// - In a text Surya 2.5 read, which reads small capitals as capitals ("SIRE", "VOTRE MAJESTÉ"), a word set in capitals
//   where a transcription of the same printing has it in lower or mixed case is read too ("small capitals"), but a
//   speaker's name, which opens line after line in capitals (smallCapitals). Every witness may agree with Surya's
//   letters there, since the transcription's case is not compared otherwise.
//
// The corpus is the French books of public/books as committed at FRENCH_CORPUS_COMMIT, read through git.

/** The commit whose public/books the French corpus counts are read from: the French books before any OCR text. */
export const FRENCH_CORPUS_COMMIT = "a293fbea9f9a4990aedb92dd32e6f718ccf5f592";
/** How many words a disagreement may span in a reading: a longer difference is a stretch one reading lacks. */
export const SPAN = 4;
/** How often a departure of the transcription from both OCR readings must recur in a work to be its own spelling. */
export const SYSTEMATIC = 5;
// A note run into the text (leakedNotes): the words that end a page after the last run of LEAK_RUN words the
// transcription has, LEAK_WORDS or more, of which it has at most a LEAK_SHARE.
export const LEAK_WORDS = 6;
export const LEAK_SHARE = 0.2;
export const LEAK_RUN = 3;
/** How many lines of a work a word in capitals must open to be a speaker's name, not small capitals (smallCapitals). */
export const LABEL_LINES = 5;

/**
 * The confusions OCR is known for in French print, each read both ways: the Spanish ones (CONFUSIONS), and those of
 * this type: o/q, O/Q (the tail of a Q lost: "Oue", "Ou'il"), i/j, l/j, I/J (the elided "j'": "i'ai", "l'ai"), b/h,
 * B/R (small capitals: "DOBINE"), E/F ("FLMIRE"), t/l, f/t and e/o.
 */
export const FRENCH_CONFUSIONS = [
  ...CONFUSIONS,
  ...[
    ["o", "q"],
    ["O", "Q"],
    ["i", "j"],
    ["l", "j"],
    ["I", "J"],
    ["b", "h"],
    ["B", "R"],
    ["E", "F"],
    ["t", "l"],
    ["f", "t"],
    ["e", "o"],
  ].flatMap(([a, b]) => [
    [a, b, `${a}/${b}`],
    [b, a, `${a}/${b}`],
  ]),
];

/** The marks OCR reads one for another, read both ways: a stop for a comma, a colon for a semicolon. */
export const PUNCTUATION_CONFUSIONS = [
  [".", ","],
  [":", ";"],
];

/** The marks OCR leaves out where they are faint, which a disagreement may put back (settleGap). */
export const LOST_MARKS = [".", ",", ";", ":", "!", "?"];

/** Stands in a witness's text where it has no reading: a heading the transcription sets its own way. */
export const NONE = "\uE057";

/** What French words are lined up by: no marks, no case, œ and æ spelled out. */
export const frenchFold = (word) => word.normalize("NFD").replace(MARKS, "").replace(/[œŒ]/g, "oe").replace(/[æÆ]/g, "ae").toLowerCase();

/** A word's letters without their marks, œ and æ spelled out, case kept. */
const plain = (word) => word.normalize("NFD").replace(MARKS, "").replace(/œ/g, "oe").replace(/Œ/g, "OE").replace(/æ/g, "ae").replace(/Æ/g, "AE");

/** What two readings of a word are compared by: its marks, not its case (the transcription sets small capitals in lower case). */
const wordKey = (word) => word.normalize("NFC").toLowerCase();

/**
 * What two readings of the marks between two words are compared by: no spaces, one apostrophe, "…" as three stops,
 * and a dash however it is set (—, –, "--", or a hyphen with a space beside it, as Surya reads one).
 */
export function gapKey(gap) {
  return gap
    .normalize("NFC")
    .replace(/[’‘ʼ`´]/g, "'")
    .replace(/…/g, "...")
    .replace(/—|–|-{2,}|(?<=^|\s)-|-(?=\s|$)/g, "—")
    .replace(/\s+/g, "");
}

/** What two readings of a span of words are compared by: its words as `key` has them (wordKey), the marks between as gapKey. */
function spanKey(text, key = wordKey) {
  const ws = words(text);
  let out = gapKey(text.slice(0, ws[0]?.start ?? text.length));
  ws.forEach((w, i) => {
    out += key(w.word) + (gapKey(text.slice(w.end, ws[i + 1]?.start ?? text.length)) || (i + 1 < ws.length ? " " : ""));
  });
  return out;
}

/**
 * Whether a line after two blank lines of archive.org's OCR text is a running head: at most nine words, mostly in
 * capitals, with a page number (as OCR reads it: "574", "3C3", "23*") first or last ("574 LE TARTUFFE.", "ACTE V,
 * SCÈNE VII. 449").
 */
export function isRunningHead(line) {
  const tokens = line.trim().split(/\s+/);
  if (!tokens[0] || tokens.length > 9) return false;
  const number = (token) => token.length <= 5 && /\d/.test(token);
  if (!number(tokens[0]) && !number(tokens.at(-1))) return false;
  const letters = line.replace(/[^\p{L}]/gu, "");
  return letters.replace(/\p{Lu}/gu, "").length <= letters.length / 3;
}

/**
 * archive.org's OCR text of a scan as a witness: its running heads (isRunningHead, on the first line of a page, after
 * two blank lines) taken out, so that the last word of a page and the first of the next stand side by side as in
 * Surya's text, then prepareSecond.
 */
export function djvuWitness(raw) {
  const text = raw.replace(/\r\n?/g, "\n").replace(/(\n[^\S\n]*\n[^\S\n]*\n)([^\n]{0,80})(?=\n)/g, (all, blank, line) => (isRunningHead(line) ? blank : all));
  return prepareSecond(text);
}

/** Where the element whose opening tag starts at `start` ends (after its closing tag). */
function elementEnd(html, start) {
  const name = /^<([a-zA-Z0-9]+)/.exec(html.slice(start))[1];
  const tags = new RegExp(`<(/?)${name}\\b[^>]*?(/?)>`, "gi");
  tags.lastIndex = start;
  let depth = 0;
  for (let m; (m = tags.exec(html)); ) {
    if (m[2]) {
      if (depth === 0) return tags.lastIndex;
    } else if (m[1]) {
      depth -= 1;
      if (depth === 0) return tags.lastIndex;
    } else depth += 1;
  }
  throw new Error(`a <${name}> that never closes`);
}

const escapeHtml = (text) => text.replace(/[&<>]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[ch]);

/**
 * A page of a fr.wikisource transcription, as MediaWiki renders it, made a witness of the print: each correction the
 * transcription marks ({{corr}}: a span of class "coquille", the print's reading as its title) set back to the print's
 * reading; what it hides (visibility:hidden: verse numbers, the words of a shared line repeated to indent the rest)
 * cut; each heading replaced by NONE, since the transcription sets the print's headings its own way ("Scène 5" for
 * "SCÈNE V. — …"); and with `nameStop`, a stop after each speaker's name the print sets one after ("ORGON."), which
 * the transcription leaves to its template. renderedText then leaves out the notes, their calls and the page numbers.
 */
export function wikisourceHtml(html, { nameStop = false } = {}) {
  let page = html.replace(/<span class="coquille" title="([^"]*)">([^<]*)<\/span>/g, (all, print) => escapeHtml(decodeEntities(print)));
  for (let m; (m = /<(span|div)\b[^>]*visibility:\s*hidden[^>]*>/i.exec(page)); ) page = page.slice(0, m.index) + page.slice(elementEnd(page, m.index));
  page = page.replace(/<h([1-6])\b[^>]*>[\s\S]*?<\/h\1>/g, `<p>${NONE}</p>`);
  if (nameStop) {
    const name = /(<span class="personnage"[^>]*>[^<]*?)([.,;:!?]?)(<\/span>)(?!\s*<span class="didascalie")/g;
    page = page.replace(name, (all, open, stop, close) => `${open}${stop || "."}${close}`);
  }
  return page;
}

/** A fr.wikisource transcription as a witness: its pages ([revid, title], in order) as wikisourceHtml makes them, joined. */
export async function wikisourceWitness(pages, options = {}) {
  const ws = wikisource("fr");
  const parts = [];
  for (const page of await ws.wsRenderedPages({}, pages)) parts.push(ws.renderedText(wikisourceHtml(page.html, options)).paragraphs.join("\n\n"));
  return prepareSecond(parts.join("\n\n"));
}

/**
 * A Project Gutenberg HTML ebook (its -images.html) as a witness: the text between its START and END lines, without
 * its notes (a div of class "footnote", and the "footnotes" div that gathers them at the end) and their calls (a link
 * of class "fnanchor"), each paragraph, line, heading and table row ending a line, then prepareSecond.
 */
export function gutenbergWitness(html) {
  let body = html.slice(html.indexOf("*** START"), html.indexOf("*** END"));
  body = body.slice(body.indexOf("***", 5) + 3);
  body = body.replace(/<div class="footnotes">[\s\S]*$/, "");
  body = body.replace(/<div class="footnote">[\s\S]*?<\/div>/g, "");
  body = body.replace(/<a [^>]*class="fnanchor[^"]*"[^>]*>[\s\S]*?<\/a>/g, "");
  body = body.replace(/<style[\s\S]*?<\/style>/g, "");
  body = body.replace(/<(br|\/p|\/h\d|\/div|\/tr|hr)[^>]*>/gi, "\n");
  body = body.replace(/<[^>]+>/g, "");
  body = decodeEntities(body).replace(/\u00a0/g, " ");
  return prepareSecond(body.replace(/\n{3,}/g, "\n\n"));
}

/**
 * Lines up Surya's words `a` with a witness's `b` (words() of each, with the witness's `text`): `pair[i]`, the word of
 * the witness that Surya's word i stands for, or -1, and `hunks`, the stretches where the two hold different numbers
 * of words ({ a0, a1, b0, b1 }: Surya's words [a0, a1) against the witness's [b0, b1), either may be empty). Words
 * the alignment leaves between two matched ones pair one for one where both readings have as many, up to SPAN; a
 * longer stretch, or one with NONE in the witness, is left out (the witness has no reading there). Words are lined up
 * by the language's `fold` (FRENCH, GERMAN).
 */
export function pairWords(a, b, text, { fold } = FRENCH) {
  const match = align(
    a.map((w) => fold(w.word)),
    b.map((w) => fold(w.word)),
  );
  const pair = Int32Array.from(match);
  const hunks = [];
  const blank = (b0, b1) => !text.slice(b[b0 - 1]?.end ?? 0, b[b1]?.start ?? text.length).includes(NONE);
  for (let i = 0; i < a.length; ) {
    if (match[i] >= 0) {
      // Words of the witness between two of Surya's that follow one another: a span Surya lacks.
      const b0 = match[i - 1] + 1;
      if (match[i - 1] >= 0 && match[i] > b0 && match[i] - b0 <= SPAN && blank(b0, match[i])) hunks.push({ a0: i, a1: i, b0, b1: match[i] });
      i++;
      continue;
    }
    let j = i;
    while (j < a.length && match[j] < 0) j++;
    // The text's ends stand for words both readings have.
    if ((i === 0 || match[i - 1] >= 0) && (j === a.length || match[j] >= 0)) {
      const b0 = i === 0 ? 0 : match[i - 1] + 1;
      const b1 = j === a.length ? b.length : match[j];
      if (j - i <= SPAN && b1 - b0 <= SPAN && blank(b0, b1)) {
        if (j - i === b1 - b0) for (let k = i; k < j; k++) pair[k] = b0 + k - i;
        else hunks.push({ a0: i, a1: j, b0, b1 });
      }
    }
    i = j;
  }
  return { pair, hunks };
}

/**
 * Surya's text lined up with its witnesses ([{ name, text, kind, printing }]: `kind` "ocr" or "transcription",
 * `printing` "same" or "other"): the disagreements, each { kind, i0, i1, start, end, surya, readings }. A "word" is
 * Surya's word i0 (i1 = i0 + 1); a "gap", what stands between its words i0 and i0 + 1 (i1 = i0); a "span", its words
 * [i0, i1) with the gaps on either side, where a witness splits, joins, adds or leaves out words. `start` and `end`
 * are code unit offsets of what is compared in Surya's text, `readings` each witness's reading of it (null where the
 * witness has none) by name. Only the places where some witness reads otherwise than Surya are returned; `agreed`,
 * if given, counts by countKey the words that every witness of the same printing that reads them reads as Surya does
 * (exact: with their marks; letters: without).
 *
 * Options: `profile`, the language's keys (FRENCH or GERMAN: words are compared by its `key`, their letters by its
 * `letters`); with `smallCaps`, also each word Surya sets in capitals where a transcription of the same printing has it
 * in lower or mixed case, `smallCaps: true` (smallCapitals; `labels`, labelWords of the work).
 */
export function frenchUnits(text, witnesses, agreed, { profile = FRENCH, smallCaps = false, labels = new Map() } = {}) {
  const { key: wordKey, letters: lettersKey } = profile;
  const a = words(text);
  const lined = witnesses.map((w) => {
    const b = words(w.text);
    return { ...w, b, ...pairWords(a, b, w.text, profile), deaf: new Uint8Array(a.length) };
  });
  const gapOf = (t, ws, i) => t.slice(ws[i].end, ws[i + 1].start);
  // A witness has no reading of a word or a gap inside a span it garbles where another reads it word for word (`deaf`).
  const wordReading = (w, i) => (w.pair[i] >= 0 && !w.deaf[i] ? w.b[w.pair[i]].word : null);
  const gapReading = (w, i) => {
    if (w.pair[i] < 0 || w.pair[i + 1] !== w.pair[i] + 1 || w.deaf[i]) return null;
    const gap = gapOf(w.text, w.b, w.pair[i]);
    return gap.includes(NONE) ? null : gap;
  };
  // The spans: every witness's hunks, merged where they share a word or a gap. A span [a0, a1) holds Surya's words
  // a0 to a1 - 1 and the gaps after the words a0 - 1 to a1 - 1.
  const spans = lined
    .flatMap((w) => w.hunks.map((h) => [h.a0, h.a1]))
    .filter(([a0, a1]) => a0 >= 1 && a1 < a.length)
    .sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const merged = [];
  for (const [a0, a1] of spans) {
    const last = merged.at(-1);
    if (last && a0 <= last[1]) last[1] = Math.max(last[1], a1);
    else merged.push([a0, a1]);
  }
  // Where the transcription reads a span word for word and only OCR readings split, join, add or leave out words there
  // (archive.org's "DOP.INE" for "DORINE"), those have no say in it, and its words and gaps are compared one by one;
  // elsewhere a span is one disagreement.
  const units = [];
  const spanWord = new Uint8Array(a.length);
  const spanGap = new Uint8Array(a.length);
  for (const [i0, i1] of merged) {
    const wordForWord = (w) => {
      for (let k = i0; k < i1; k++) if (w.pair[k] < 0) return false;
      for (let k = i0 - 1; k < i1; k++) if (w.pair[k] < 0 || w.pair[k + 1] !== w.pair[k] + 1) return false;
      return !w.hunks.some((h) => h.a0 <= i1 && h.a1 >= i0);
    };
    const garbling = lined.filter((w) => !wordForWord(w));
    if (lined.some((w) => w.printing === "same" && w.kind === "transcription" && wordForWord(w)) && garbling.every((w) => w.kind === "ocr")) {
      for (const w of garbling) w.deaf.fill(1, i0 - 1, i1 + 1);
      continue;
    }
    for (let k = i0; k < i1; k++) spanWord[k] = 1;
    for (let k = i0 - 1; k < i1; k++) spanGap[k] = 1;
    const readings = {};
    for (const w of lined) {
      const l = w.pair[i0 - 1];
      const r = w.pair[i1];
      const ok = l >= 0 && r > l && r - l - 1 <= i1 - i0 + SPAN;
      const reading = ok ? w.text.slice(w.b[l].end, w.b[r].start) : null;
      readings[w.name] = reading == null || reading.includes(NONE) ? null : reading;
    }
    const start = a[i0 - 1].end;
    const end = a[i1].start;
    units.push({ kind: "span", i0, i1, start, end, surya: text.slice(start, end), readings });
  }
  const capitals = smallCaps ? smallCapitals(text, a, labels) : null;
  const add = (counts, key) => counts.set(key, (counts.get(key) ?? 0) + 1);
  for (let i = 0; i < a.length; i++) {
    // Whether every witness of the same printing that reads the word reads it as Surya does, and at least one does.
    let exact = 0;
    let letters = 0;
    let differs = false;
    let lower = false;
    for (const w of lined) {
      const r = wordReading(w, i);
      if (r == null) continue;
      const alike = wordKey(r) === wordKey(a[i].word);
      if (!alike) differs = true;
      if (w.printing !== "same") continue;
      exact = exact >= 0 && alike ? 1 : -1;
      letters = letters >= 0 && lettersKey(r) === lettersKey(a[i].word) ? 1 : -1;
      if (w.kind === "transcription" && r !== r.toUpperCase()) lower = true;
    }
    if (agreed && exact > 0) add(agreed.exact, countKey(a[i].word));
    if (agreed && letters > 0) add(agreed.letters, countKey(a[i].word));
    const small = capitals?.[i] === 1 && lower;
    if ((differs || small) && !spanWord[i]) {
      const readings = Object.fromEntries(lined.map((w) => [w.name, wordReading(w, i)]));
      units.push({ kind: "word", i0: i, i1: i + 1, start: a[i].start, end: a[i].end, surya: a[i].word, readings, ...(small ? { smallCaps: true } : {}) });
    }
    if (i + 1 < a.length && !spanGap[i]) {
      const own = gapKey(gapOf(text, a, i));
      const readings = Object.fromEntries(lined.map((w) => [w.name, gapReading(w, i)]));
      if (Object.values(readings).some((r) => r != null && gapKey(r) !== own))
        units.push({ kind: "gap", i0: i, i1: i, start: a[i].end, end: a[i + 1].start, surya: gapOf(text, a, i), readings });
    }
  }
  return units.sort((x, y) => x.start - y.start || x.end - y.end);
}

/** `word` in capitals where Surya's `like` is (a speaker's name, which the transcription sets in small capitals), else as it is. */
export function recase(word, like) {
  return [...like].length > 1 && like === like.toUpperCase() && like !== like.toLowerCase() ? word.toUpperCase() : word;
}

/** Whether a word is set in capitals: it has a capital letter and no lower-case one. */
const inCapitals = (word) => word !== word.toLowerCase() && word === word.toUpperCase();

/**
 * Which words of a text (`a`, words() of it) open a line in capitals, as 1: the run of words in capitals, single
 * letters among them, that the line starts with ("M. DIMANCHE.", the "DON JUAN" of "DON JUAN, fils de don Louis").
 */
export function lineOpeners(text, a) {
  const open = new Uint8Array(a.length);
  let run = false;
  for (let i = 0; i < a.length; i++) {
    if (i === 0 || text.slice(a[i - 1].end, a[i].start).includes("\n")) run = true;
    run = run && inCapitals(a[i].word);
    open[i] = run ? 1 : 0;
  }
  return open;
}

/** How many lines of the texts each word opens in capitals (lineOpeners), by countKey: a speaker's name opens many. */
export function labelWords(texts) {
  const counts = new Map();
  for (const text of texts) {
    const a = words(text);
    const open = lineOpeners(text, a);
    a.forEach((w, i) => open[i] && counts.set(countKey(w.word), (counts.get(countKey(w.word)) ?? 0) + 1));
  }
  return counts;
}

/**
 * The words of Surya's text (`a`) the small-capitals rule asks about, as 1: each of two letters or more that Surya sets
 * in capitals, but a speaker's name, a word that opens its line in capitals where it opens LABEL_LINES lines of the
 * work or more (`labels`, labelWords). Surya 2.5 reads small capitals as capitals ("SIRE", "VOTRE MAJESTÉ" in the first
 * placet of Le Tartuffe, p. 379), which are put in their own case ("Sire"), but for the names of a play's speakers,
 * which the print sets in small capitals too and the books in capitals ("ORGON."), and which the transcription sets in
 * its own case ("Orgon", by its template). frenchUnits lists a word for reading where a transcription of the same
 * printing has it in lower or mixed case.
 */
export function smallCapitals(text, a, labels) {
  const open = lineOpeners(text, a);
  return Uint8Array.from(a, (w, i) =>
    [...w.word].length > 1 && inCapitals(w.word) && !(open[i] && (labels.get(countKey(w.word)) ?? 0) >= LABEL_LINES) ? 1 : 0,
  );
}

/** The confusions that turn Surya's word into the other (case kept, marks and ligatures aside), at most MAX_CONFUSIONS, or null. */
export function frenchConfusion(s, t) {
  return shapeConfusion([...plain(s)], [...plain(t)], FRENCH_CONFUSIONS);
}

/** The fewest of `table`'s confusions that turn the letters S into T (arrays of characters), at most MAX_CONFUSIONS, or null. */
function shapeConfusion(S, T, table) {
  const best = Array.from({ length: S.length + 1 }, () => new Array(T.length + 1).fill(null));
  best[S.length][T.length] = { cost: 0, rules: [] };
  for (let i = S.length; i >= 0; i--) {
    for (let j = T.length; j >= 0; j--) {
      if (i === S.length && j === T.length) continue;
      let pick = null;
      const offer = (after, rules) => {
        const cost = after ? after.cost + rules.length : Infinity;
        if (cost <= MAX_CONFUSIONS && (!pick || cost < pick.cost)) pick = { cost, rules: [...rules, ...after.rules] };
      };
      if (i < S.length && j < T.length && S[i] === T[j]) offer(best[i + 1][j + 1], []);
      for (const [from, to, rule] of table) {
        const di = [...from].length;
        const dj = [...to].length;
        if (i + di > S.length || j + dj > T.length) continue;
        if (S.slice(i, i + di).join("") === from && T.slice(j, j + dj).join("") === to) offer(best[i + di][j + dj], [rule]);
      }
      best[i][j] = pick;
    }
  }
  return best[0][0]?.rules ?? null;
}

/** The marks of a word, in order (its accents, cedillas and diaereses, and an œ or æ as one). */
const marksOf = (word) => [...word.normalize("NFD")].filter((ch) => /\p{M}|[œŒæÆ]/u.test(ch)).join("");

/**
 * Whether Surya's word `s` is to become `t`, the reading of the majority of the witnesses of the same printing that
 * read the place (`votes` of them): { after, rules, counts } if it is, else { read } naming why it is left for reading.
 * `t` is put in as the witness has it, an OCR reading's capitals being the print's (`cased`), but the transcription's
 * in capitals where Surya's word is (recase). It differs by known confusions (frenchConfusion) or by its marks alone
 * ("mark"); the form it gives must be common in the work (FREQUENT_WORK, `work`) or the corpus (FREQUENT_CORPUS). Of
 * the marks, only a cedilla or a ligature is changed, never an accent: Louandre's Molière prints "ame", "grace",
 * "pere", "apres", "dignites" and "piéges", which both witnesses read "âme", "grâce", "père", "après", "dignités" and
 * "pièges". And Surya's form, and every form between the two (formsBetween), must be no word: at most RARE_CORPUS
 * times in the corpus, and read so by every witness elsewhere in the work at most a RARE_SHARE as often as the other
 * form (`agreed`); a word whose letters change too is left for reading. Where one witness alone reads the place,
 * Surya's form must be borne out neither by the corpus (RARE_CORPUS_SHARE) nor by the work, as decide asks of a
 * Spanish word.
 *
 * `profile` is the language's (FRENCH, GERMAN): what letters are (`letters`), its confusions (`confusion`), what marks
 * are (`marksOf`) and which change of them is taken (`marksTaken`). German has its umlauts for letters, so that a
 * lost one is a confusion ("fur" for "für"), and takes no mark but the removal of one Surya read on a letter the
 * readings set without it ("nîckte" for "nickte").
 */
export function settleWord(s, t, { votes, cased = false, work, agreed, corpus, profile = FRENCH }) {
  if (isFigure(s) || isFigure(t)) return { read: "figure" };
  if (isNumeral(s) || isNumeral(t)) return { read: "numeral" };
  const after = cased ? t : recase(t, s);
  const mark = profile.letters(s) === profile.letters(after);
  // Shapes are compared as they stand ("lls" for "Ils", "DOBINE" for "DORINE"), or in lower case ("le" for "Je").
  const rules = mark ? [] : (profile.confusion(s, after) ?? profile.confusion(s.toLowerCase(), after.toLowerCase()));
  if (!rules) return { read: "not a confusion" };
  const marksChange = profile.marksOf(s) !== profile.marksOf(after);
  if (marksChange) rules.push("mark");
  if (!rules.length) return { read: "case" };
  const alike = marksChange ? agreed.exact : agreed.letters;
  const counts = {
    workBefore: work.get(countKey(s)) ?? 0,
    workAfter: work.get(countKey(after)) ?? 0,
    agreedBefore: alike.get(countKey(s)) ?? 0,
    agreedAfter: alike.get(countKey(after)) ?? 0,
    corpusBefore: corpus.get(countKey(s)) ?? 0,
    corpusAfter: corpus.get(countKey(after)) ?? 0,
  };
  if (counts.workAfter < FREQUENT_WORK && counts.corpusAfter < FREQUENT_CORPUS) return { read: "other form not common", counts };
  if (marksChange) {
    // The witnesses set the accents modern French sets (archive.org's OCR by its dictionary, the transcription by its
    // spelling), and the print those of its day and of its type, which Surya reads as they stand ("ame", "pere",
    // "apres", "dignites", "piéges", a misprint's "l'héure"): an accent is never changed, only a cedilla or a
    // ligature ("facon", "recoivent", "coeur"), and only where neither Surya's form nor any form between the two is a
    // word the corpus or the work knows.
    if (rules.length > 1) return { read: "letters and marks", counts };
    if (!profile.marksTaken(s, after)) return { read: "accent", counts };
    for (const form of [s, ...formsBetween(s, after)]) {
      if ((corpus.get(countKey(form)) ?? 0) > RARE_CORPUS) return { read: form === s ? "Surya's form in the corpus" : `"${form}" in the corpus`, counts };
      if ((agreed.exact.get(countKey(form)) ?? 0) > counts.agreedAfter * RARE_SHARE)
        return { read: form === s ? "Surya's form borne out" : `"${form}" borne out`, counts };
    }
  } else if (votes < 2) {
    if (counts.corpusBefore > RARE_CORPUS && counts.corpusBefore > counts.corpusAfter * RARE_CORPUS_SHARE)
      return { read: "Surya's form in the corpus", counts };
    if (counts.agreedBefore > counts.agreedAfter * RARE_SHARE) return { read: "Surya's form borne out", counts };
  }
  return { after, rules, counts };
}

/** A word in lower case with its cedillas and ligatures undone, its accents kept: what an accent changes and a cedilla does not. */
const unaccentedButCedilla = (word) => word.normalize("NFC").toLowerCase().replace(/ç/g, "c").replace(/œ/g, "oe").replace(/æ/g, "ae");

/**
 * The forms between two spellings of a word that differ in their marks alone: each with some of the letters that
 * differ as in the one and the rest as in the other ("déja" and "dejà" between "deja" and "déjà"). None where the two
 * do not line up letter for letter (œ for oe).
 */
export function formsBetween(s, t) {
  const S = [...s.normalize("NFC")];
  const T = [...t.normalize("NFC")];
  if (S.length !== T.length) return [];
  const differ = S.flatMap((ch, k) => (ch === T[k] ? [] : [k]));
  const forms = [];
  for (let mask = 1; mask < (1 << differ.length) - 1; mask++) {
    forms.push(S.map((ch, k) => (differ.some((d, j) => d === k && mask & (1 << j)) ? T[k] : ch)).join(""));
  }
  return forms;
}

/**
 * Whether the marks Surya read between two words (`s`, raw) are to become the majority's (`t`, raw), read by `votes`
 * witnesses, two or more: one mark read for another (PUNCTUATION_CONFUSIONS), or one stop, comma, semicolon, colon,
 * exclamation or question mark Surya left out (LOST_MARKS: a faint stop after a speaker's name). Returns { after, at,
 * remove, put, rules } (Surya's spaces kept: `remove` code units at `at` in the gap give way to `put`) or { read }.
 */
export function settleGap(s, t, { votes }) {
  const S = [...gapKey(s)];
  const T = [...gapKey(t)];
  const marks = [...s.matchAll(/\S/g)].map((m) => m.index);
  let change = null;
  if (S.length === T.length) {
    const differ = S.flatMap((ch, k) => (ch === T[k] ? [] : [k]));
    if (differ.length !== 1) return { read: "marks" };
    const [k] = differ;
    if (!PUNCTUATION_CONFUSIONS.some(([x, y]) => (S[k] === x && T[k] === y) || (S[k] === y && T[k] === x))) return { read: "marks" };
    // The k-th mark of Surya's gap, as gapKey counts them (the marks compared are one character each), is the one changed.
    if (marks[k] == null || s[marks[k]] !== S[k]) return { read: "marks" };
    change = { at: marks[k], remove: 1, put: T[k], rules: [`${S[k]}/${T[k]}`] };
  } else if (T.length === S.length + 1) {
    const k = T.findIndex((ch, j) => ch !== S[j]);
    if (T.filter((ch, j) => j !== k).join("") !== S.join("") || !LOST_MARKS.includes(T[k])) return { read: "marks" };
    // Put after the mark before it, or right after the word.
    if (k > 0 && (marks[k - 1] == null || s[marks[k - 1]] !== S[k - 1])) return { read: "marks" };
    change = { at: k ? marks[k - 1] + 1 : 0, remove: 0, put: T[k], rules: [`lost ${T[k]}`] };
  } else return { read: "marks" };
  if (votes < 2) return { read: "one witness" };
  const after = s.slice(0, change.at) + change.put + s.slice(change.at + change.remove);
  return gapKey(after) === gapKey(t) ? { after, ...change } : { read: "marks" };
}

/**
 * The change a transcription makes to a word both OCR readings agree on, as a key to count how often it recurs: the
 * letters taken out and put in, after what the two share at either end, with the letter after them (unaccented) and
 * "^" where Surya's is a capital ("étoit" → "était" and "foible" → "faible" are both "o→a/i"). With `cased` (German,
 * which compares words with their case) the letters are compared as they stand ("Sie" → "sie" is "S→s/i^").
 */
export function departureKey(s, t, { cased = false } = {}) {
  const lower = (word) => (cased ? word : word.toLowerCase());
  const x = [...lower(s.normalize("NFC"))];
  const y = [...lower(t.normalize("NFC"))];
  let p = 0;
  while (p < x.length && p < y.length && x[p] === y[p]) p++;
  let q = 0;
  while (q < x.length - p && q < y.length - p && x[x.length - 1 - q] === y[y.length - 1 - q]) q++;
  const next = x[x.length - q] ? unaccented(x[x.length - q]) : "$";
  const own = [...s.normalize("NFC")][p] ?? "";
  return `${x.slice(p, x.length - q).join("")}→${y.slice(p, y.length - q).join("")}/${next}${own && own !== own.toLowerCase() ? "^" : ""}`;
}

/** The witnesses of the same printing that read a disagreement: all of them, those that read it as Surya and the others. */
function votesOf(unit, witnesses, profile = FRENCH) {
  const key = unit.kind === "word" ? profile.key : unit.kind === "gap" ? gapKey : (text) => spanKey(text, profile.key);
  const own = key(unit.surya);
  const same = witnesses.filter((w) => w.printing === "same" && unit.readings[w.name] != null);
  return {
    key,
    same,
    agree: same.filter((w) => key(unit.readings[w.name]) === own),
    dissent: same.filter((w) => key(unit.readings[w.name]) !== own),
  };
}

/**
 * The departure of a transcription's reading `t` of a disagreement from Surya's, as a key to count how often it
 * recurs: a word's by departureKey, and for the marks between two words, one mark the transcription leaves out
 * ("gap:,→" for a comma), or null for any other. `profile` as frenchUnits takes it.
 */
export function departureOf(unit, t, profile = FRENCH) {
  if (unit.kind === "word") return departureKey(unit.surya, t, profile);
  if (unit.kind !== "gap") return null;
  const s = gapKey(unit.surya);
  const r = gapKey(t);
  if ([...s].length !== [...r].length + 1) return null;
  const dropped = [...s].findIndex((ch, k) => ch !== [...r][k]);
  return [...s].filter((ch, k) => k !== dropped).join("") === r ? `gap:${s}→${r}` : null;
}

/**
 * The departures of a transcription from Surya's reading where an OCR reading of the same printing reads as Surya does,
 * counted by departureOf over every source of the work (`units` of each, with their witnesses).
 */
export function countDepartures(sources, profile = FRENCH) {
  const counts = new Map();
  for (const { units, witnesses } of sources) {
    for (const unit of units) {
      const { agree, dissent } = votesOf(unit, witnesses, profile);
      if (!agree.some((w) => w.kind === "ocr")) continue;
      for (const w of dissent.filter((d) => d.kind === "transcription")) {
        const key = departureOf(unit, unit.readings[w.name], profile);
        if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }
  }
  return counts;
}

/**
 * What becomes of a disagreement: { take, after, rules, counts, edit } (the majority's reading put in, `edit` the change
 * to Surya's text), { keep, why } (Surya's stands), { call, why } (a note's call, left to the work module) or { read,
 * why } (to be read on the page image); null where no witness of the same printing reads otherwise than Surya.
 * `departures` is countDepartures', the rest of the options as settleWord takes them (`profile` among them).
 *
 * A word frenchUnits found in small capitals (`smallCaps`) is read, whatever the witnesses read. And Paddle's reading
 * of the same scan (a witness with `second`, the job's second reading) that reads a place as Surya does settles it
 * where no transcription of the printing reads otherwise: the pilot found the two readers agreeing on a wrong word
 * nowhere in 1,029 words of German roman type, where archive.org's OCR of the same scans loses umlauts and ß by the
 * page ("fihlte", "lieB").
 */
export function settle(unit, witnesses, { departures, ...options }) {
  const profile = options.profile ?? FRENCH;
  const { key, same, agree, dissent } = votesOf(unit, witnesses, profile);
  if (unit.smallCaps) return { read: true, why: "small capitals" };
  if (!same.length || !dissent.length) return null;
  const spanned = (text) => spanKey(text, profile.key);
  // A transcription that departs from Surya's reading as it does all through the work reads it as Surya does, in its
  // own spelling ("étoit" is its "était", and it leaves out commas both OCR readings have), unless another witness
  // reads as it does, which makes the departure a reading.
  const spelling = (w) =>
    w.kind === "transcription" &&
    (departures.get(departureOf(unit, unit.readings[w.name], profile)) ?? 0) >= SYSTEMATIC &&
    !same.some((o) => o !== w && key(unit.readings[o.name]) === key(unit.readings[w.name]));
  // A note's call Surya reads after a word ("cœur 2."), which the transcription leaves out with the note: the work
  // module takes the calls out.
  const call = (text) => spanned(text.replace(/(?<=^|[^\S\n])\p{N}{1,2}(?=[\s.,;:!?)]|$)/gu, ""));
  if (unit.kind === "span" && dissent.some((w) => w.kind === "transcription" && call(unit.surya) === spanned(unit.readings[w.name])))
    return { call: true, why: "a note's call" };
  if (dissent.every(spelling)) return { keep: true, why: "the transcription's own spelling" };
  if (agree.some((w) => w.kind === "transcription")) return { keep: true, why: "the transcription reads it so" };
  // In its own spelling it reads Surya's letters, not its marks: an OCR reading that differs from Surya's in its marks
  // alone ("connoit" where Surya reads "connoît" and the transcription "connaît") is left for reading.
  const marksOnly = (w) => unit.kind === "word" && profile.letters(unit.readings[w.name]) === profile.letters(unit.surya);
  if (dissent.some(spelling)) {
    if (dissent.some((w) => !spelling(w) && marksOnly(w))) return { read: true, why: "the readings are split" };
    return { keep: true, why: "the transcription reads it so" };
  }
  if (agree.some((w) => w.second) && !dissent.some((w) => w.kind === "transcription")) return { keep: true, why: "the second reading reads it so" };
  if (agree.length) return { read: true, why: "the readings are split" };
  const groups = new Map();
  for (const w of dissent) {
    const k = key(unit.readings[w.name]);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(w);
  }
  const [best] = [...groups.values()].sort((x, y) => y.length - x.length);
  if (best.length * 2 <= same.length) return { read: true, why: "the witnesses disagree" };
  if (unit.kind === "span") return { read: true, why: "words split, joined, added or left out" };
  // The reading as an OCR witness has it, whose capitals are the print's (the transcription sets small capitals in
  // lower case), else as the transcription has it.
  const source = best.find((w) => w.kind === "ocr") ?? best[0];
  const reading = unit.readings[source.name];
  const votes = best.length;
  const cased = source.kind === "ocr";
  const verdict = unit.kind === "word" ? settleWord(unit.surya, reading, { votes, cased, ...options }) : settleGap(unit.surya, reading, { votes });
  if (verdict.read) return { read: true, why: verdict.read, counts: verdict.counts };
  // What changes in Surya's text: the word, or the one mark of the gap.
  const at = unit.start + (verdict.at ?? 0);
  const edit = unit.kind === "word" ? { start: unit.start, end: unit.end, put: verdict.after } : { start: at, end: at + verdict.remove, put: verdict.put };
  return { take: true, after: verdict.after, rules: verdict.rules, counts: verdict.counts, edit };
}

/**
 * The notes ocr.py ran into the text, by the transcription `w` (lined up by pairWords, with its words `b` and its
 * `text`), which sets them apart: on each page, the words that end it after the last run of LEAK_RUN words the
 * transcription has (a line of the text), LEAK_WORDS or more, of which it has at most a LEAK_SHARE. A word in a short
 * stretch where the transcription has no reading (NONE: a heading) counts as one it has, so that a heading at a
 * page's foot is never taken for a note. Returns [{ page, start, end }]: code unit offsets of what goes, from after
 * the last word kept and the marks or note call after it on its line to the page's end; a page with no such run keeps
 * everything.
 */
export function leakedNotes(text, spans, a, w) {
  const leaks = [];
  // 1: the transcription has the word; 2: it has no reading of the short stretch the word is in; 0: it lacks it.
  const state = new Uint8Array(a.length);
  for (let i = 0; i < a.length; i++) if (w.pair[i] >= 0) state[i] = 1;
  for (let i = 0; i < a.length; ) {
    if (state[i]) {
      i++;
      continue;
    }
    let j = i;
    while (j < a.length && !state[j]) j++;
    const l = i > 0 ? w.pair[i - 1] : -1;
    const r = j < a.length ? w.pair[j] : w.b.length;
    const between = w.text.slice(l >= 0 ? w.b[l].end : 0, r < w.b.length ? w.b[r].start : w.text.length);
    if (j - i <= 2 * SPAN && between.includes(NONE)) state.fill(2, i, j);
    i = j;
  }
  let first = 0;
  for (const span of spans) {
    while (first < a.length && a[first].start < span.start) first++;
    let last = first;
    while (last < a.length && a[last].start < span.end) last++;
    // Back from the page's last word to the last run of LEAK_RUN words the transcription has.
    let run = 0;
    let from = -1;
    for (let i = last - 1; i >= first; i--) {
      run = state[i] ? run + 1 : 0;
      if (run === LEAK_RUN) {
        from = i + LEAK_RUN;
        break;
      }
    }
    if (from < 0 || last - from < LEAK_WORDS) continue;
    let has = 0;
    for (let i = from; i < last; i++) if (state[i] === 1) has++;
    if (has > (last - from) * LEAK_SHARE) continue;
    // The marks after the last word kept stay with it, and so does a note's call ("sur le cœur 2."), on the same line.
    const kept = a[from - 1].end + /^(?:[^\S\n]*(?:\p{N}{1,2}(?!\p{L})|[^\s\p{L}\p{N}]))*/u.exec(text.slice(a[from - 1].end, span.end))[0].length;
    leaks.push({ page: span.page, start: kept, end: span.end });
  }
  return leaks;
}

/** A TSV cell: tabs, line breaks and backslashes written as \t, \n and \\. */
const cell = (value) => String(value ?? "").replace(/[\\\t\n\r]/g, (ch) => ({ "\\": "\\\\", "\t": "\\t", "\n": "\\n", "\r": "\\r" })[ch]);
const table = (rows, fields) => [fields.join("\t"), ...rows.map((row) => fields.map((f) => cell(row[f])).join("\t"))].join("\n") + "\n";

/** The shortest stretch of `text` around [start, end), grown a word at a time on either side, that occurs in it once. */
export function uniqueSnippet(text, start, end) {
  const ws = words(text);
  let lo = start;
  let hi = end;
  let before = ws.findLastIndex((w) => w.end <= start);
  let after = ws.findIndex((w) => w.start >= end);
  for (let step = 0; step < 40; step++) {
    const piece = text.slice(lo, hi);
    if (piece.trim() && text.indexOf(piece) === text.lastIndexOf(piece)) return piece;
    if (step % 2 === 0 && before >= 0) lo = ws[before--].start;
    else if (after >= 0 && after < ws.length) hi = ws[after++].end;
    else if (before >= 0) lo = ws[before--].start;
    else break;
  }
  return text.slice(lo, hi);
}

/**
 * The fragments of notes the work names (`fragments`: [{ page, text }]) in a source's text: each found once on its
 * page (`spans`: code unit offsets), or the run fails. Returns them as leakedNotes does.
 */
export function noteFragments(text, spans, fragments = []) {
  return fragments.map(({ page, text: fragment }) => {
    const span = spans.find((s) => s.page === page);
    const body = span ? text.slice(span.start, span.end) : "";
    const at = body.indexOf(fragment);
    if (at < 0 || body.indexOf(fragment, at + 1) >= 0) throw new Error(`noteFragments: ${JSON.stringify(fragment)} is not on page ${page} once`);
    return { page, start: span.start + at, end: span.start + at + fragment.length };
  });
}

/**
 * Cuts the notes found in a source's text (`cuts`: leakedNotes' and noteFragments', by code unit offsets): returns the
 * text without them, its pages (as ocr.py's, by code point offsets) moved to match, a page that ended in a note ending
 * where the note began, and what was cut, by page, with its offset in the text that remains.
 */
export function cutNotes(text, pages, cuts) {
  const sorted = [...cuts].sort((x, y) => x.start - y.start);
  let out = "";
  let at = 0;
  for (const cut of sorted) {
    if (cut.start < at) throw new Error("cutNotes: two cuts overlap");
    out += text.slice(at, cut.start);
    at = cut.end;
  }
  out += text.slice(at);
  // A code unit offset of the text in what remains: inside a cut, where the cut was.
  const moved = (offset) => {
    let removed = 0;
    for (const cut of sorted) {
      if (cut.end <= offset) removed += cut.end - cut.start;
      else if (cut.start < offset) return cut.start - removed;
      else break;
    }
    return offset - removed;
  };
  const units16 = codeUnitOffsets(text);
  const points = codePointOffsets(out);
  const moveds = (p) => points[moved(units16[p])];
  return {
    text: out,
    pages: pages.map((p) => (p.start == null ? p : { ...p, start: moveds(p.start), end: moveds(p.end) })),
    cut: sorted.map((c) => ({ page: c.page, offset: points[moved(c.start)], text: text.slice(c.start, c.end) })),
  };
}

/**
 * Corrects one French source: its text and pages (ocr.py's, with the notes cut by cutNotes), lined up with its
 * witnesses by frenchUnits (`units`), each disagreement settled. Returns the vendored text and its page index, and
 * every disagreement with what became of it: its page, its offset in the vendored text (and in Surya's), Surya's
 * reading, each witness's, the verdict and why, and for one to read a snippet of the vendored text around it that
 * occurs there once.
 */
export function correctFrench(text, pages, units, witnesses, options) {
  const decided = units.map((unit) => ({ unit, verdict: settle(unit, witnesses, options) })).filter((d) => d.verdict);
  const edits = decided.filter((d) => d.verdict.take).map((d) => d.verdict.edit);
  edits.sort((x, y) => x.start - y.start);
  let out = "";
  let at = 0;
  // Each change: where it stood in Surya's text, and what the offsets after it move by.
  const shifts = [];
  for (const edit of edits) {
    if (edit.start < at) throw new Error("correctFrench: two changes overlap");
    out += text.slice(at, edit.start) + edit.put;
    at = edit.end;
    shifts.push({ start: edit.start, end: edit.end, delta: out.length - edit.end });
  }
  out += text.slice(at);
  // A code unit offset of Surya's text in the corrected one: moved by the changes before it; inside one, to its start.
  // A mark put in where nothing stood ends what is before it (`after`) or stays outside what follows (`before`).
  const moved = (offset, side = "after") => {
    let delta = 0;
    for (const s of shifts) {
      if (s.end < offset || (s.end === offset && (s.start < s.end || side === "after"))) delta = s.delta;
      else if (s.start < offset) return s.start + delta;
      else break;
    }
    return offset + delta;
  };
  const units16 = codeUnitOffsets(text);
  const outPoints = codePointOffsets(out);
  const textPoints = codePointOffsets(text);
  const index = pages
    .filter((p) => p.start != null)
    .map((p) => [p.page, p.label ?? null, outPoints[moved(units16[p.start], "before")], outPoints[moved(units16[p.end])]]);
  // The page an offset of Surya's text is on: the last that starts at it or before (a gap between two pages is the first's).
  const pageAt = (offset) => {
    const p = pages.findLast((q) => q.start != null && units16[q.start] <= offset);
    return { page: p?.page ?? null, label: p?.label ?? null };
  };
  const names = witnesses.map((w) => w.name);
  const rows = decided.map(({ unit, verdict }) => {
    const where = moved(unit.start, "before");
    const until = verdict.take ? where + verdict.after.length : moved(unit.end);
    return {
      ...pageAt(unit.start),
      offset: outPoints[where],
      surya_offset: textPoints[unit.start],
      kind: unit.kind,
      surya: unit.surya,
      after: verdict.take ? verdict.after : "",
      ...Object.fromEntries(names.map((n) => [n, unit.readings[n] ?? ""])),
      verdict: verdict.take ? "taken" : verdict.keep ? "kept" : verdict.call ? "call" : "read",
      why: verdict.take ? verdict.rules.join("+") : verdict.why,
      snippet: verdict.read ? uniqueSnippet(out, where, until) : "",
      ...verdict.counts,
    };
  });
  return { text: out, index, rows, words: words(text).length };
}

/**
 * What the rules above take from the language: French. `fold` lines words up (no marks, no case), `key` compares two
 * readings of a word (its marks, not its case), `letters` compares their letters (no marks, no case), `confusion` and
 * `marksOf` are settleWord's, `marksTaken` whether a change of marks alone is taken (a cedilla or a ligature, never an
 * accent), `cased` whether departureKey keeps case, and `normal` what is done to a witness's text before it is lined
 * up (nothing). See GERMAN for German.
 */
export const FRENCH = {
  lang: "fr",
  name: "French",
  country: "France",
  corpusCommit: FRENCH_CORPUS_COMMIT,
  normal: (text) => text,
  fold: frenchFold,
  key: wordKey,
  letters: frenchFold,
  confusion: frenchConfusion,
  marksOf,
  marksTaken: (s, after) => unaccentedButCedilla(s) === unaccentedButCedilla(after),
  cased: false,
};

// ── German ───────────────────────────────────────────────────────────────────────────────────────────────────────
//
// The German jobs of the queue are read by Surya 2.5 and, as their `second` reading, by PaddleOCR-VL 1.8 from the same
// scan (ocr.py, queue.json). They are corrected by the French rules above (GERMAN_WORKS, mainWitnessed), against these
// witnesses, each pinned by SHA-256: a transcription of the same printing where there is one, Paddle's reading (an
// "ocr" witness with `second`, which settles a place where it reads as Surya does: see settle), and archive.org's OCR
// of the scan. What German changes (GERMAN):
//
// - Every witness is put in the spelling the project gives German print before it is lined up (germanNormal): ſ as s,
//   the e over a vowel (aͤ, oͤ, uͤ) as its umlaut, ꝛ as r, and J before a lower-case consonant as I ("Jch", "Jhr": one
//   letter in Fraktur), so that a diplomatic transcription reads as the roman print does; Surya's words are compared so
//   too.
// - Words are compared with their case, which German spelling makes part of a word (Sie, sie): a difference of case
//   alone is read, never taken.
// - ä, ö, ü and ß are letters, so that a lost umlaut is a confusion like any other (GERMAN_CONFUSIONS) and the counts
//   that decide it tell "für" from "fur". Of the other marks, which German print sets on foreign words alone (Café),
//   none is put in; one Surya read on a letter the readings have without it is taken away ("nîckte" for "nickte", the
//   one fault the pilot found in Surya 2.5's German roman type) where neither the corpus nor the work knows its form.
// - The corpus is the German books of public/books at GERMAN_CORPUS_COMMIT, put in the same spelling.
//
// Paddle's reading is ocr.py's text.txt of the job's second reading, which reads Paddle's note calls, written in LaTeX
// (\(^{1}\)), as superscripts; paddleWitness reads so any it left, and joins a word Paddle broke with a hyphen inside a
// line, where it joined the lines itself ("allerselt-samsten"), where Surya's reading of the job has the whole word.

/** The commit whose public/books the German corpus counts are read from: the German books before any OCR text. */
export const GERMAN_CORPUS_COMMIT = "74d4cb03e1005345627c232602e38d4e09c3e4b4";

/**
 * German print in the project's spelling (NFC): ſ as s, the small e over a, o or u (aͤ) as the umlaut it stands for,
 * ꝛ as r, and J as I before a lower-case consonant at a word's start ("Jch", "Jhr", "Jrrtum"), where Fraktur has one
 * letter for both. A capital after it ("JZ", a journal's) is left.
 */
export const germanNormal = (text) =>
  text
    .normalize("NFD")
    .replace(/([aouAOU])\u0364/g, "$1\u0308")
    .normalize("NFC")
    .replace(/ſ/g, "s")
    .replace(/ꝛ/g, "r")
    .replace(/(?<![\p{L}\p{M}\p{N}])J(?=[bcdfghjklmnpqrstvwxzß])/gu, "I");

/** An umlaut's diaeresis, on its vowel, in NFD. */
const UMLAUT = /([aouAOU])\u0308/g;

/** A German word's letters, case kept: in germanNormal's spelling, its umlauts kept, its other marks dropped, œ and æ spelled out. */
const germanPlain = (word) =>
  germanNormal(word)
    .normalize("NFD")
    .replace(UMLAUT, "$1\uE058")
    .replace(MARKS, "")
    .replace(/\uE058/g, "\u0308")
    .normalize("NFC")
    .replace(/œ/g, "oe")
    .replace(/Œ/g, "OE")
    .replace(/æ/g, "ae")
    .replace(/Æ/g, "AE");

/** The marks of a German word other than its umlauts, in order (an œ or æ as one). */
const germanMarksOf = (word) => marksOf(germanNormal(word).normalize("NFD").replace(UMLAUT, "$1"));

/**
 * The confusions OCR is known for in German roman type, each read both ways: the Spanish ones (CONFUSIONS), those of
 * French print that are not French spelling (b/h, B/R, E/F, t/l, f/t, e/o, i/j), and those of German letters: a lost
 * umlaut (ä/a, ö/o, ü/u and their capitals), ü read as ii ("fiir"), and ß as B or fs ("daB").
 */
export const GERMAN_CONFUSIONS = [
  ...CONFUSIONS,
  ...[
    ["b", "h"],
    ["B", "R"],
    ["E", "F"],
    ["t", "l"],
    ["f", "t"],
    ["e", "o"],
    ["i", "j"],
    ["ä", "a"],
    ["ö", "o"],
    ["ü", "u"],
    ["Ä", "A"],
    ["Ö", "O"],
    ["Ü", "U"],
    ["ü", "ii"],
    ["ß", "B"],
    ["ß", "fs"],
  ].flatMap(([a, b]) => [
    [a, b, `${a}/${b}`],
    [b, a, `${a}/${b}`],
  ]),
];

/** The confusions that turn Surya's German word into the other (case kept, umlauts as letters, other marks aside), or null. */
export function germanConfusion(s, t) {
  return shapeConfusion([...germanPlain(s)], [...germanPlain(t)], GERMAN_CONFUSIONS);
}

/**
 * What the rules take from German (as FRENCH has it for French): words lined up by germanNormal's letters without marks
 * or case, compared with their marks and their case, their letters with the umlauts and without case; a change of
 * marks alone taken only where it takes away marks Surya read ("nîckte" for "nickte"), letter for letter.
 */
export const GERMAN = {
  lang: "de",
  name: "German",
  // The terms of German law (UrhG §§ 64, 66: 70 years after the author's death, or after the publication of an
  // anonymous work) are frenchProtectedUntil's without the French extension.
  country: "Germany",
  corpusCommit: GERMAN_CORPUS_COMMIT,
  normal: germanNormal,
  fold: (word) => frenchFold(germanNormal(word)),
  key: germanNormal,
  letters: (word) => germanPlain(word).toLowerCase(),
  confusion: germanConfusion,
  marksOf: germanMarksOf,
  marksTaken: (s, after) => {
    const S = [...germanNormal(s)];
    const T = [...germanNormal(after)];
    return S.length === T.length && S.every((ch, k) => ch === T[k] || unaccented(ch) === T[k]);
  },
  cased: true,
};

/** A note's call as Paddle writes it, in LaTeX, \(^{1}\) or $^{1}$: ocr.py's LATEX_CALL. */
const LATEX_CALL = /\\\(\s*\^\s*\{?\s*([^\s{}\\$]{1,4})\s*\}?\s*\\\)|\$\s*\^\s*\{?\s*([^\s{}\\$]{1,4})\s*\}?\s*\$/g;
const SUPERSCRIPT_DIGITS = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/** Paddle's note calls, in LaTeX (\(^{1}\), $^{1}$) or in superscript digits, as <sup>…</sup>, as ocr.py reads them. */
export const latexCalls = (text) =>
  text
    .replace(LATEX_CALL, (all, x, y) => `<sup>${x ?? y}</sup>`)
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (digits) => `<sup>${[...digits].map((d) => SUPERSCRIPT_DIGITS.indexOf(d)).join("")}</sup>`);

/** Two words joined by a hyphen, nothing else joined to them. */
const HYPHENED = /(?<![\p{L}\p{M}\p{N}-])([\p{L}\p{M}]+)-([\p{L}\p{M}]+)(?![\p{L}\p{M}\p{N}-])/gu;

/**
 * Paddle's reading of a job (ocr.py's text.txt of its second reading) as a witness. Its note calls (latexCalls: ocr.py
 * has read them all so, but for a form its pattern missed) are written as ocr.py writes a superscript it keeps, the
 * characters in place ("Charlotte7"), as Surya 2.5's text has them. A word broken with a hyphen inside a line before a
 * lower-case letter ("allerselt-samsten": Paddle joins the lines itself, and now and then keeps the hyphen) is joined
 * where Surya's reading of the job (`surya`) has the whole word more often than the two halves with a hyphen, as ocr.py
 * joins a word broken across a page. Then prepareSecond.
 */
export function paddleWitness(text, surya) {
  const flat = latexCalls(text.normalize("NFC"))
    .replace(/<sup>\s*([^<\s]{1,4})\s*<\/sup>/g, "$1")
    .replace(/<\/?sup>/g, "");
  const whole = countWords([surya]);
  const halves = new Map();
  for (const m of surya.normalize("NFC").matchAll(HYPHENED)) {
    const pair = `${m[1]}-${m[2]}`.toLowerCase();
    halves.set(pair, (halves.get(pair) ?? 0) + 1);
  }
  const joined = flat.replace(HYPHENED, (all, x, y) =>
    /^\p{Ll}/u.test(y) && (whole.get(countKey(x + y)) ?? 0) > (halves.get(`${x}-${y}`.toLowerCase()) ?? 0) ? x + y : all,
  );
  return prepareSecond(joined);
}

/** The books of `lang` in public/books at `commit`, each passage put through `normal`, counted. */
function corpusAt(commit, lang, normal = (text) => text) {
  const show = (path) => execFileSync("git", ["-C", ROOT, "show", `${commit}:${path}`], { maxBuffer: 1 << 28 }).toString("utf8");
  const ids = JSON.parse(show("public/books/manifest.json"))
    .filter((entry) => entry.language === lang)
    .map((entry) => entry.id)
    .sort();
  const texts = [];
  for (const id of ids) for (const passage of JSON.parse(show(`public/books/${id}.json`)).passages) texts.push(normal(passage[2]));
  return { ids, counts: countWords(texts) };
}

/** A page of the fr.wikisource transcription of Le Tartuffe in Louandre's edition (tome II). */
const louandre2 = (title) => `Tartuffe ou l’Imposteur/Édition Louandre, 1910/${title}`;

/** archive.org's OCR of the scans of Louandre's Molière, tomes II and III, as witnesses. */
const LOUANDRE_2 = {
  name: "archive",
  kind: "ocr",
  printing: "same",
  djvu: "fr-plays/uvrescompltesd02moliuoft_djvu.txt",
  sha256: "1566fa28fa3db5e11e521572b92b2b975c10376c42a30e5127c7198b6d61a760",
};
const LOUANDRE_3 = {
  name: "archive",
  kind: "ocr",
  printing: "same",
  djvu: "fr-plays/uvrescompltesd03moliuoft_djvu.txt",
  sha256: "90538cd24b19b0eb18a001d89a27504cd8c934f76dea38ce0143ad9aa2d7689f",
};
/** Louandre's own notes, at the foot of the pages of his edition. */
const LOUANDRE_NOTES = [{ by: "Charles Louandre", died: 1882 }];
/**
 * The fr.wikisource transcription of a play of Louandre's edition as a witness: its pages as [revid, title under
 * "<play>/Édition Louandre, 1910/"], and the SHA-256 of the witness text made of them.
 */
const louandreTranscription = (play, pages, sha256) => ({
  name: "wikisource",
  kind: "transcription",
  printing: "same",
  wikisource: pages.map(([revid, title]) => [revid, `${play}/Édition Louandre, 1910/${title}`]),
  nameStop: true,
  sha256,
});

/**
 * The French works: `zip`, the ZIP's name under scripts/sources/<id>/; `reader`, the reader of the texts it is
 * corrected from (queue.json's `reader` of each of its jobs, which must match: the first eight ZIPs vendored are made
 * from Surya 0.17.1's readings, under .cache/ocr/out, the rest from Surya 2.5's, under .cache/ocr/out-s25); `notes`, whose notes the print sets beside the author's own, each { by, died }
 * or, for notes nobody signed, { by, published } ([] for none; see frenchProtectedUntil); `hold`, why the work is
 * corrected but not vendored; and `sources`, each job of the queue that reads it, in reading order (`job`: queue.json's
 * id, read from its `out`), with
 * - `witnesses`: { name, kind ("ocr" or "transcription"), printing ("same" or "other"), sha256 } and `djvu`, a file
 *   under .cache/ocr/dl/, `wikisource`, the pages of a fr.wikisource transcription as [revid, title], with
 *   wikisourceHtml's options (`nameStop`), `gutenberg`, a Project Gutenberg HTML ebook under
 *   .cache/web/<language>/gutenberg/ (gutenbergWitness), or `second`, the job's second reading (Paddle's: queue.json's
 *   `second`, its text.txt made a witness by paddleWitness). `sha256` pins the file, or the witness text made of the
 *   pages, and a witness that does not match fails the run;
 * - `leaks`: the pages leakedNotes cuts a note from, which --vendor checks;
 * - `fragments`: the fragments of notes elsewhere, [{ page, text }], each cut where it is found once on its page.
 */
export const FRENCH_WORKS = [
  {
    id: "le-tartuffe",
    zip: "louandre-1910-ocr.zip",
    reader: "surya-0.17.1",
    notes: LOUANDRE_NOTES,
    sources: [
      {
        job: "le-tartuffe",
        witnesses: [
          LOUANDRE_2,
          {
            name: "wikisource",
            kind: "transcription",
            printing: "same",
            wikisource: [
              [13165041, louandre2("Préface")],
              [13165042, louandre2("Premier Placet")],
              [13165046, louandre2("Second Placet")],
              [13165047, louandre2("Troisième Placet")],
              [13165050, louandre2("Acte I")],
              [13165052, louandre2("Acte II")],
              [13165053, louandre2("Acte III")],
              [13165056, louandre2("Acte IV")],
              [13165059, louandre2("Acte V")],
            ],
            nameStop: true,
            sha256: "faefa375fff888a3831ba479af29c91342675948f5e7137a9b2d64a1c7fd95a6",
          },
        ],
        // Louandre's notes at the foot of these pages, which ocr.py ran into the text (the Mauvilain note and the
        // actors of the troupe on p. 383, "Sous chape ou sous cape" on p. 385, the Lettre sur l'Imposteur on p. 391…).
        leaks: [383, 385, 391, 394, 398, 407, 408, 418, 421, 432, 437, 444, 445, 447, 454, 457, 460],
        // The end of a note's attribution, which Surya read between two lines of verse on p. 448.
        fragments: [{ page: 448, text: "\n\n(Aimé Martin.)" }],
      },
    ],
  },
  {
    id: "le-misanthrope",
    zip: "louandre-1910-ocr.zip",
    reader: "surya-0.17.1",
    notes: LOUANDRE_NOTES,
    sources: [
      {
        job: "le-misanthrope",
        witnesses: [
          LOUANDRE_2,
          louandreTranscription(
            "Le Misanthrope",
            [
              [12339620, "Acte I"],
              [12825507, "Acte II"],
              [12339624, "Acte III"],
              [12339626, "Acte IV"],
              [12339628, "Acte V"],
            ],
            "905923fb64c9d1a605cfbeb8ebe8e3ccabe5b10fc164af3e98e9f71ca7e028b3",
          ),
        ],
        // The end of the Notice and the actors of the troupe under the cast on p. 180, the notes on the sonnet and on
        // the song "Si le roi m'avoit donné"…
        leaks: [180, 182, 194, 195, 198, 201, 202, 206, 210, 224, 231, 232],
      },
    ],
  },
  {
    id: "le-bourgeois-gentilhomme",
    zip: "louandre-1910-ocr.zip",
    reader: "surya-0.17.1",
    notes: LOUANDRE_NOTES,
    sources: [
      {
        job: "le-bourgeois-gentilhomme",
        witnesses: [
          LOUANDRE_3,
          louandreTranscription(
            "Le Bourgeois gentilhomme",
            [
              [12341744, "Acte I"],
              [12341745, "Acte II"],
              [12341748, "Acte III"],
              [12341752, "Acte IV"],
              [12341753, "Acte V"],
            ],
            "5ce22a5a40d337b2779636cdb3b3964476b8198cb121f05f96b843807af422ed",
          ),
        ],
        leaks: [247, 255, 257, 258, 263, 264, 270, 284, 286, 288, 304, 309, 316, 317, 319, 334, 336],
      },
    ],
  },
  {
    id: "les-fourberies-de-scapin",
    zip: "louandre-1910-ocr.zip",
    reader: "surya-0.17.1",
    notes: LOUANDRE_NOTES,
    sources: [
      {
        job: "les-fourberies-de-scapin",
        witnesses: [
          LOUANDRE_3,
          louandreTranscription(
            "Les Fourberies de Scapin",
            [
              [13627199, "Acte I"],
              [13627201, "Acte II"],
              [13627203, "Acte III"],
            ],
            "7be469a4331b49a3c89e3f45827b60b627d0b45c5ba41ed793ecc090d657ae4e",
          ),
        ],
        leaks: [427, 455, 459, 461, 465, 469, 475, 486],
      },
    ],
  },
  {
    id: "les-femmes-savantes",
    zip: "louandre-1910-ocr.zip",
    reader: "surya-0.17.1",
    notes: LOUANDRE_NOTES,
    sources: [
      {
        job: "les-femmes-savantes",
        witnesses: [
          LOUANDRE_3,
          louandreTranscription(
            "Les Femmes savantes",
            [
              [15110935, "Personnages"],
              [15110925, "Acte I"],
              [15110927, "Acte II"],
              [15110929, "Acte III"],
              [15110931, "Acte IV"],
              [15110933, "Acte V"],
            ],
            "28fb11d621501c02aedba8f1c7faad48d47ecfbf62452110160a4074ed1ffae2",
          ),
        ],
        leaks: [515, 518, 526, 527, 531, 532, 536, 539, 548, 560, 561, 570, 575, 585, 586],
      },
    ],
  },
  {
    id: "le-jeu-de-l-amour-et-du-hasard",
    zip: "nelson-1915-ocr.zip",
    reader: "surya-0.17.1",
    // The edition's one note, unsigned (p. 385, on Dorante's kick at his valet), which ocr.py set apart.
    notes: [{ by: "the Nelson edition", published: 1915 }],
    sources: [
      {
        job: "le-jeu-de-l-amour-et-du-hasard",
        witnesses: [
          {
            name: "archive",
            kind: "ocr",
            printing: "same",
            djvu: "fr-plays/thtreparmari01mariuoft_djvu.txt",
            sha256: "e0f06c480c2beb79fa076db1928856aedaf37634289f09399fad259c4a2d0203",
          },
          {
            name: "wikisource",
            kind: "transcription",
            printing: "same",
            wikisource: [
              [11826311, "Le Jeu de l’amour et du hasard/Acte I"],
              [9084292, "Le Jeu de l’amour et du hasard/Acte II"],
              [11510346, "Le Jeu de l’amour et du hasard/Acte III"],
            ],
            nameStop: true,
            sha256: "d34d2de10b545fe0a0653ebac71929a3fd5a320f37a336e32c30d2dd513ce34c",
          },
        ],
        // No notes: what the rule cuts from these pages is the pencil marks of the scanned copy's reader.
        leaks: [355, 363, 370, 374, 377, 394, 395],
      },
    ],
  },
  {
    id: "le-barbier-de-seville",
    zip: "heylli-1869-ocr.zip",
    reader: "surya-0.17.1",
    // The editors' notes and variants, beside Beaumarchais' own two. Fernand de Marescot's years are the BnF's
    // (data.bnf.fr, ark:/12148/cb12683881w: 1844?–1880).
    notes: [
      { by: "Georges d'Heylli", died: 1902 },
      { by: "Fernand de Marescot", died: 1880 },
    ],
    sources: [
      {
        job: "le-barbier-de-seville",
        witnesses: [
          {
            name: "archive",
            kind: "ocr",
            printing: "same",
            djvu: "fr-plays/thtrecompletdeb01beaugoog_djvu.txt",
            sha256: "619e312aa64f8aeeb79754e26205049aa0942f9f30e79089d97c6caf4efecf83",
          },
          // Project Gutenberg's ebook #36826, a transcription of this reprint.
          {
            name: "gutenberg",
            kind: "transcription",
            printing: "same",
            gutenberg: "pg36826-images.html",
            sha256: "8aa60014e609ba59b6c3a009d214d278894a9787a74baf065c8095eeea6fd298",
          },
        ],
        leaks: [
          91, 92, 100, 101, 112, 117, 118, 120, 124, 126, 130, 133, 134, 136, 140, 144, 157, 161, 176, 177, 179, 180, 181, 189, 197, 198, 201, 204, 206, 218,
          235, 242, 248, 249, 252, 253,
        ],
      },
    ],
  },
  {
    id: "les-malheurs-de-sophie",
    zip: "hachette-1929-ocr.zip",
    reader: "surya-0.17.1",
    // Its one note (p. 173) is the author's own.
    notes: [],
    sources: [
      {
        job: "les-malheurs-de-sophie",
        witnesses: [
          {
            name: "archive",
            kind: "ocr",
            printing: "same",
            djvu: "fr-kids/lesmalheursdesop00comt_djvu.txt",
            sha256: "bb33d9cbc6d1fa6d62ec01b6992d4e2436fe16e1fd3e81b8e26d8dd54978a99d",
          },
          {
            name: "wikisource",
            kind: "transcription",
            printing: "same",
            wikisource: [
              [16061585, "Les Malheurs de Sophie"],
              ...[
                2074745, 2074779, 2074829, 2074879, 2074903, 2074919, 2074934, 2074943, 2074957, 2074973, 2075001, 2075020, 2075046, 2075056, 2075072, 2075101,
                2075299, 2075315, 2075488, 2075521, 2075538, 2075553,
              ].map((revid, i) => [revid, `Les Malheurs de Sophie/${i + 1}`]),
            ],
            sha256: "8e6d9c506db517fb18ed896ad25c03cfcbe0a795f335cad7a250b13f9d6bf892",
          },
        ],
        // The line at the foot of p. 165 ("DE SÉGUR. — Les Malheurs de Sophie."), and Ségur's own note on p. 173.
        leaks: [165, 173],
      },
    ],
  },
  {
    id: "la-mare-au-diable",
    zip: "quantin-1889-ocr.zip",
    reader: "surya-2.5",
    notes: [],
    sources: [
      {
        job: "la-mare-au-diable",
        witnesses: [
          {
            name: "wikisource",
            kind: "transcription",
            printing: "same",
            wikisource: [
              [7408871, "La Mare au diable/00"],
              ...[7408873, 7408875, 7408877, 7408879, 7408881, 7408883, 7408885, 7408887, 7408889, 7408891, 7408893, 7408895, 7408897, 7408899, 7408901, 7408903, 7408905].map(
                (revid, i) => [revid, `La Mare au diable/${String(i + 1).padStart(2, "0")}`],
              ),
              ...[7408907, 7408909, 7408911, 7408913].map((revid, i) => [revid, `La Mare au diable/Appendice ${i + 1}`]),
            ],
            sha256: "f2f310b9844699e75d4268bde075dc0512a727a6a0690135d6f455df0dcaae32",
          },
        ],
        leaks: [],
      },
    ],
  },
  {
    id: "les-liaisons-dangereuses",
    zip: "rozez-1869-ocr.zip",
    reader: "surya-2.5",
    // Its notes are Laclos's own, the editor's of the fiction.
    notes: [],
    sources: [
      {
        job: "les-liaisons-dangereuses-1",
        witnesses: [
          {
            name: "archive",
            kind: "ocr",
            printing: "same",
            djvu: "fr-novels/bub_gb_6d4FAAAAQAAJ_djvu.txt",
            sha256: "99a015037953a294af72491485f2355317496470075543412cfb3ca0998df232",
          },
          {
            name: "wikisource",
            kind: "transcription",
            printing: "same",
            wikisource: [
              [4180385, "Les Liaisons dangereuses/Avertissement de l’éditeur"],
              [3804780, "Les Liaisons dangereuses/Préface du rédacteur"],
              ...[
                12193118, 12193134, 12193135, 12193136, 4180497, 13316850, 4180500, 4180501, 4180502, 4180503, 4180504, 4180506, 4180542, 4180509, 4180510, 4180536,
                4180512, 4180513, 4180514, 4180515, 4180516, 4180545, 4180518, 4180519, 4180520, 4180521, 4180522, 5640118, 4180525, 4180526, 4180537, 4180538,
                4180539, 4180540, 4180541, 4180543, 4180546, 4180547, 4180559, 4180550, 4180552, 4180553, 4180554, 4180555, 4180556, 4180558, 4180560, 6976826,
                4180563, 4180565, 4180566, 4180568, 4180569, 4180570, 4180572, 4180573, 4180574, 4180575, 4180576, 4180577, 4180578, 4180579, 4180581, 4180582,
                4180583, 4180584, 4180585, 4180586, 4180587, 4180588, 11075430, 4180590, 4180592, 4180593, 4180594, 4180595, 4180596, 4180597, 4180598, 4180599,
                4181193, 4181192, 4181191, 4181190, 4181188, 4181187, 4181186, 12118361,
              ].flatMap((revid, i) => [
                [revid, `Les Liaisons dangereuses/Lettre ${i + 1}`],
                // The rest of letter XL, which the print sets after letter XLII.
                ...(i === 41 ? [[4180486, "Les Liaisons dangereuses/Suite de la lettre 40"]] : []),
              ]),
            ],
            sha256: "47014584c4a797bbc97a2de721d0740c6b09f65cda4068aad972e7038192902f",
          },
        ],
        // Laclos's notes at the foot of these pages, which ocr.py ran into the text (the notes of the fiction's editor).
        leaks: [13, 24, 36, 38, 43, 56, 61, 77, 127, 151, 181, 186, 229, 237, 260, 270, 297],
      },
      // Tome II, misbound in this copy, read as five jobs in the order of the text (queue.json), each lined up with the
      // whole tome's witnesses.
      ...["2a", "2b", "2c", "2d", "2e"].map((part) => ({
        job: `les-liaisons-dangereuses-${part}`,
        witnesses: [
          {
            name: "archive",
            kind: "ocr",
            printing: "same",
            djvu: "fr-novels/lesliaisonsdang02laclgoog_djvu.txt",
            sha256: "f77a19252b2921649c49392c2bfc7e718207d9d0512f63eb6a389f4a812b22b1",
          },
          {
            name: "wikisource",
            kind: "transcription",
            printing: "same",
            wikisource: [
              12113676, 4181184, 4181183, 4181181, 4181180, 4181179, 4181177, 4181176, 12784925, 4181173, 4181197, 4181194, 4181868, 4181904, 4181905, 4181906,
              4181913, 4182051, 4182050, 4182049, 4182052, 4182048, 4182047, 4182046, 4182045, 4182044, 4182042, 4182041, 4182040, 4182039, 4182043, 4182038,
              4182037, 4182892, 4182891, 4182890, 4182889, 4182888, 9276693, 13034413, 4182883, 4182882, 4182894, 4184013, 4184012, 4184011, 4184009, 4184008,
              4184007, 6345184, 4184010, 4184022, 4184021, 4184020, 4184019, 4184018, 4184017, 4184016, 4184015, 4184014, 4180625, 4181355, 4181357, 4181358,
              4181356, 4181369, 4181370, 4181371, 4181372, 4181373, 4181375, 4181379, 4181380, 4181377, 4181378, 4181381, 4181382, 4181389, 4181392, 4181391,
              4181400, 4181399, 4181398, 4181405, 4181406, 4181407, 4181408,
            ].map((revid, i) => [revid, `Les Liaisons dangereuses/Lettre ${i + 89}`]),
            sha256: "5e3a9916c901d04850e6b14b8e90a55daf755c7fa7676749f719f05532f4d10f",
          },
        ],
        // Laclos's notes, and on p. 299 the note on the story's end ("Des raisons particulières…") after the last letter.
        leaks: { "2a": [24, 61], "2e": [269, 299] }[part] ?? [],
      })),
    ],
  },
  {
    id: "contes-de-ma-mere-l-oye",
    zip: "barbin-1697-ocr.zip",
    reader: "surya-2.5",
    hold:
      "its 1,491 places to read are not read on the page images yet; before them, five random passages kept 4 wrong " +
      "words, accents or marks in 300, every one at a listed place",
    notes: [],
    sources: [
      {
        job: "contes-de-ma-mere-l-oye",
        witnesses: [
          {
            name: "wikisource",
            kind: "transcription",
            printing: "same",
            wikisource: [
              [5418404, "A Mademoiselle"],
              [13123574, "La belle au bois dormant"],
              [12442005, "Le petit chaperon rouge"],
              [12442010, "La Barbe bleue"],
              [12442012, "Le Maistre Chat"],
              [12442013, "Les Fées"],
              [13353842, "Cendrillon"],
              [12442015, "Riquet à la Houppe"],
              [12442016, "Le petit Poucet"],
            ].map(([revid, title]) => [revid, `Histoires ou Contes du temps passé (1697)/Original/${title}`]),
            sha256: "91a7afb75859113aa4c6aec8defb65ef923b349c016d2222cb88a17c4e539376",
          },
        ],
        leaks: [],
      },
    ],
  },
  {
    id: "les-petites-filles-modeles",
    zip: "hachette-1858-ocr.zip",
    reader: "surya-2.5",
    notes: [],
    sources: [
      {
        job: "les-petites-filles-modeles",
        witnesses: [
          {
            name: "archive",
            kind: "ocr",
            printing: "same",
            djvu: "fr-kids/bnf-bpt6k6513581s_djvu.txt",
            sha256: "564f346667614b4252c022e0329cb21335dc1661c28a384395ad57f2fba08f8f",
          },
          // The transcription of another printing (Hachette 1918), which has no vote.
          {
            name: "wikisource",
            kind: "transcription",
            printing: "other",
            wikisource: [
              [4105632, "Les Petites Filles modèles/Préface"],
              ...[
                4105639, 4105630, 1929382, 4105644, 4105647, 4105651, 4105657, 4105660, 2201142, 4105668, 4105672, 4105675, 4105678, 4105681, 4105683, 4105687,
                4105690, 4105694, 4105696, 6673896, 4105701, 4105703, 4105707, 4105709, 4105713, 4105714, 4105716, 4105720,
              ].map((revid, i) => [revid, `Les Petites Filles modèles/${i + 1}`]),
            ],
            sha256: "99dc72fc1f3dfd9052abbf418d09dc2d321ca6b697b39582d1ed9e801c5a3443",
          },
        ],
        leaks: [],
      },
    ],
  },
  {
    id: "memoires-d-un-ane",
    zip: "hachette-1894-ocr.zip",
    reader: "surya-2.5",
    notes: [],
    sources: [
      {
        job: "memoires-d-un-ane",
        witnesses: [
          // archive.org's OCR of another copy of this printing (the Toronto copy, which lacks six leaves).
          {
            name: "archive",
            kind: "ocr",
            printing: "same",
            djvu: "fr-kids/mmoiresdunne00sg_djvu.txt",
            sha256: "d7658f9c1f30eace8fccfda82978e37f290e50f79c38217c5fe579456f689e95",
          },
          {
            name: "wikisource",
            kind: "transcription",
            printing: "same",
            wikisource: [
              [6897481, "Mémoires d’un âne/Préface"],
              [12976984, "Mémoires d’un âne/0"],
              ...[
                6897479, 6897483, 6897486, 6897489, 6897494, 6897498, 6897500, 6897503, 6897507, 2003838, 6897509, 6897512, 6897514, 6897517, 6897518, 6897521,
                6897523, 6897526, 6897527, 6897530, 6897532, 6897535, 6897537, 6897539, 6897541, 6897545,
              ].map((revid, i) => [revid, `Mémoires d’un âne/${i + 1}`]),
              [6897548, "Mémoires d’un âne/Conclusion"],
            ],
            sha256: "536094510dbf845c4c7560597c019261987be8aac9b57243b3f162b9107b476c",
          },
        ],
        // No notes: what the rule cuts from these two pages is the end of a picture's caption and the artists' and
        // engravers' signatures under it ("(Page 233.)", "B. CASPELL").
        leaks: [237, 339],
      },
    ],
  },
  {
    id: "la-belle-et-la-bete",
    zip: "barba-1806-ocr.zip",
    reader: "surya-2.5",
    notes: [],
    sources: [
      {
        job: "la-belle-et-la-bete",
        witnesses: [
          {
            name: "wikisource",
            kind: "transcription",
            printing: "same",
            wikisource: [[13172823, "Contes moraux pour l’instruction de la jeunesse/La Belle et la Bête"]],
            sha256: "b0b024249459406960c30e333fa00a69d92fd0678677ebf9c85eecbe3e79a198",
          },
        ],
        leaks: [],
      },
    ],
  },
  {
    id: "le-mariage-de-figaro",
    zip: "heylli-1869-ocr.zip",
    reader: "surya-2.5",
    hold:
      "no transcription of its printing to find the editors' notes run into the text by (48 lines of their variants), " +
      "and 3,633 places to read, archive.org's OCR being its only witness of the printing",
    // The editors' notes and variants, as in Le Barbier de Séville.
    notes: [
      { by: "Georges d'Heylli", died: 1902 },
      { by: "Fernand de Marescot", died: 1880 },
    ],
    sources: [
      {
        job: "le-mariage-de-figaro",
        witnesses: [
          {
            name: "archive",
            kind: "ocr",
            printing: "same",
            djvu: "fr-plays/thtrecompletdeb00beaugoog_djvu.txt",
            sha256: "02ba9ea9e11c3511abf08ab6691dcf78e86730683196ef1c9cdc7ff850b1a7f5",
          },
          // Project Gutenberg's ebook #20577, of another copy of Ruault's 1785 edition: no vote.
          {
            name: "gutenberg",
            kind: "transcription",
            printing: "other",
            gutenberg: "pg20577-images.html",
            sha256: "cdf137a40045d0165f66f0a3ae29b971ce2a0a56fa6661b464acc3264ac645ee",
          },
        ],
        leaks: [],
      },
    ],
  },
  {
    id: "la-puce-a-l-oreille",
    zip: "theatrale-1910-ocr.zip",
    reader: "surya-2.5",
    // Its notes, on the staging, are Feydeau's own.
    notes: [],
    sources: [
      {
        job: "la-puce-a-l-oreille",
        witnesses: [
          {
            name: "archive",
            kind: "ocr",
            printing: "same",
            djvu: "fr-plays/lapuceloreille00feyduoft_djvu.txt",
            sha256: "2631ae19f37c9656fd748528583cf4881ef096f086be1c507d5288d2f59d8e5e",
          },
          {
            name: "wikisource",
            kind: "transcription",
            printing: "same",
            wikisource: [
              [13577731, "La Puce à l’oreille/Acte I"],
              [13577734, "La Puce à l’oreille/Acte II"],
              [13577737, "La Puce à l’oreille/Acte III"],
            ],
            nameStop: true,
            sha256: "ffd79f66f3855977fa942d6e6f8e19997d8899f5407dc6c60a1446ad0ca6a392",
          },
        ],
        // Feydeau's own notes on the staging (the quick changes of Chandebise and Poche, the middle door), at the foot
        // of these pages, which ocr.py ran into the text.
        leaks: [188, 190, 195, 203, 247, 273],
      },
    ],
  },
  {
    id: "un-fil-a-la-patte",
    zip: "sela-1903-ocr.zip",
    reader: "surya-2.5",
    // Its notes, on the staging, are Feydeau's own.
    notes: [],
    sources: [
      {
        job: "un-fil-a-la-patte",
        witnesses: [
          {
            name: "archive",
            kind: "ocr",
            printing: "same",
            djvu: "fr-plays/unfillapatteco00feyd_djvu.txt",
            sha256: "e87054e0314e65a820e4749ada8af715b910059729db82e46126fde01309927e",
          },
          {
            name: "wikisource",
            kind: "transcription",
            printing: "same",
            wikisource: [
              [3299967, "Un fil à la patte/Acte I"],
              [3299972, "Un fil à la patte/Acte II"],
              [3299976, "Un fil à la patte/Acte III"],
            ],
            nameStop: true,
            sha256: "addd500dac2ebdfbbd0678dafd34a7880ad9b60beadb025d3f7f0a13d8476344",
          },
        ],
        // Feydeau's own notes on the staging (where each character stands), at the foot of these pages, which ocr.py
        // ran into the text.
        leaks: [31, 106, 141, 175, 176, 178, 196],
      },
    ],
  },
  {
    id: "l-avare",
    zip: "louandre-1910-ocr.zip",
    reader: "surya-2.5",
    notes: LOUANDRE_NOTES,
    sources: [
      {
        job: "l-avare",
        witnesses: [
          LOUANDRE_3,
          louandreTranscription(
            "L’Avare (Molière)",
            [
              [13025060, "Acte I"],
              [13025059, "Acte II"],
              [13025057, "Acte III"],
              [13025056, "Acte IV"],
              [13025055, "Acte V"],
            ],
            "2e6f664bb02fbc3f92b75e9dac042bc70cf39b9bd638d6917ba3a2769a3d63b4",
          ),
        ],
        // Louandre's notes at the foot of these pages, which ocr.py ran into the text (Plaute's Euclio and the name
        // Harpagon on p. 22, the scenes of Boisrobert's Belle Plaideuse on pp. 44–47, Saint-Marc Girardin on pp. 88–89…).
        leaks: [22, 23, 24, 27, 28, 29, 30, 37, 44, 46, 47, 60, 61, 88, 89, 97],
      },
    ],
  },
  {
    id: "dom-juan",
    zip: "louandre-1910-ocr.zip",
    reader: "surya-2.5",
    notes: LOUANDRE_NOTES,
    sources: [
      {
        job: "dom-juan",
        witnesses: [
          LOUANDRE_2,
          louandreTranscription(
            "Don Juan ou le Festin de pierre",
            [
              [7236346, "Personnages"],
              [12398453, "Acte I"],
              [7236350, "Acte II"],
              [10255551, "Acte III"],
              [7236353, "Acte IV"],
              [7236354, "Acte V"],
            ],
            "102f9d0034d67e03345b447de4e349eeed8be7bebdc0dae621b90df20f0605ac",
          ),
        ],
        // Louandre's notes at the foot of these pages, which ocr.py ran into the text (the actors of the troupe under
        // the cast on p. 70, the tobacco of Sganarelle's first speech on p. 71…), and on p. 139 the line that closes
        // the play ("FIN DU FESTIN DE PIERRE"), which the module leaves out in any case.
        leaks: [70, 71, 77, 83, 85, 95, 100, 103, 105, 110, 120, 122, 131, 132, 139],
      },
    ],
  },
];

/**
 * The German works, as FRENCH_WORKS has the French ones. Paddle's reading (the witness with `second`) is pinned once
 * its job is read whole.
 */
export const GERMAN_WORKS = [
  {
    id: "der-weg-ins-freie",
    zip: "fischer-1912-ocr.zip",
    reader: "surya-2.5",
    hold: "its job is not read yet (the queue read the trial pages 120–121 alone), and its notes are not named",
    sources: [
      {
        job: "der-weg-ins-freie",
        witnesses: [
          {
            name: "archive",
            kind: "ocr",
            printing: "same",
            djvu: "de/gesammeltewerkee0003arth_djvu.txt",
            sha256: "c325aef3732ffd1a4e821a5ea1f9c2d0069c895a5f6f613d0e95326160e457a3",
          },
          { name: "paddle", kind: "ocr", printing: "same", second: true, sha256: null },
        ],
      },
    ],
  },
];

/**
 * A witness's text, checked against its pin: { text, sha256 } (sha256 of the file, or of the text made). `lang` is the
 * work's language, `second` the path of the job's second reading (text.txt) and `surya` Surya's text of the job.
 */
async function witnessText(witness, { lang, second, surya }) {
  if (witness.second) {
    const bytes = readFileSync(second);
    return { text: paddleWitness(bytes.toString("utf8"), surya), sha256: createHash("sha256").update(bytes).digest("hex") };
  }
  if (witness.djvu) {
    const bytes = readFileSync(resolve(ROOT, ".cache/ocr/dl", witness.djvu));
    return { text: djvuWitness(bytes.toString("utf8")), sha256: createHash("sha256").update(bytes).digest("hex") };
  }
  if (witness.gutenberg) {
    const bytes = readFileSync(resolve(ROOT, `.cache/web/${lang}/gutenberg`, witness.gutenberg));
    return { text: gutenbergWitness(bytes.toString("utf8")), sha256: createHash("sha256").update(bytes).digest("hex") };
  }
  const text = await wikisourceWitness(witness.wikisource, { nameStop: witness.nameStop });
  return { text, sha256: createHash("sha256").update(text, "utf8").digest("hex") };
}

/**
 * The last year a note-writer's notes are protected in France (Code de la propriété intellectuelle): the year they
 * died and the 70 after it (L. 123-1), 30 more for one "mort pour la France" (`diedForFrance`, L. 123-10); for notes
 * nobody signed, the year they were printed and the 70 after it (L. 123-3). The wartime extensions (L. 123-8 and
 * L. 123-9) are not added: they lengthened the term of 50 years, which the term of 70 now outlasts (Cour de
 * cassation, 1re civ., 27 February 2007).
 */
export function frenchProtectedUntil({ died, published, diedForFrance = false }) {
  if (died != null) return died + 70 + (diedForFrance ? 30 : 0);
  if (published != null) return published + 70;
  throw new Error("frenchProtectedUntil: a note-writer needs the year they died or the year the notes were printed");
}

/**
 * Why a French work is not to be vendored in `year`, or null: held back, the notes its print sets not named or still
 * protected in France (a scrap of a note the cut does not find stays in the ZIP), a witness not pinned, or notes not
 * cut as named. A German work is refused alike, its notes counted by the same terms (`country`: GERMAN's).
 */
export function frenchVendorRefusal(work, found, year = new Date().getFullYear(), country = "France") {
  if (work.hold) return work.hold;
  if (!Array.isArray(work.notes)) return "the notes its print sets are not named (notes in FRENCH_WORKS)";
  const protectedNotes = work.notes.filter((note) => frenchProtectedUntil(note) >= year);
  if (protectedNotes.length) {
    const whose = protectedNotes.map((note) => `${note.by}'s until the end of ${frenchProtectedUntil(note)}`).join(", ");
    return `its notes are protected in ${country} (${whose}), and the cut may have left some in the text`;
  }
  for (const source of work.sources) {
    const unpinned = source.witnesses.filter((w) => !w.sha256).map((w) => w.name);
    if (unpinned.length) return `${source.job}: witness ${unpinned.join(", ")} not pinned`;
    if (!source.witnesses.some((w) => w.kind === "transcription" && w.printing === "same") && work.notes.length)
      return `${source.job}: no transcription of the same printing to find the notes run into the text by`;
    const pages = (found.get(source.job) ?? []).map((l) => l.page);
    const named = source.leaks ?? [];
    if (JSON.stringify(pages) !== JSON.stringify(named))
      return `${source.job}: notes run into the text on pages ${pages.join(", ") || "none"}, leaks names ${named.join(", ") || "none"}`;
  }
  return null;
}

const REVIEW_FIELDS = ["page", "label", "offset", "kind", "surya", "why", "snippet"];
const FRENCH_LOG_FIELDS = ["page", "label", "offset", "surya_offset", "kind", "surya", "after", "verdict", "why"];

/**
 * Corrects the works of one language (`works`, FRENCH_WORKS or GERMAN_WORKS, by its `profile`) named (all if `only`
 * is not given), and with `vendor` writes their ZIPs. A work whose jobs are not all read (Surya's text, or the second
 * reading a witness is, put together from every page the job names, as run-queue.mjs's progress() checks: a trial
 * run's text.txt holds the trial's pages alone) is left out, or fails the run where it is named.
 */
async function mainWitnessed(works, profile, { only, vendor, summary }) {
  works = works.filter((w) => !only || only.includes(w.id));
  if (!works.length) return;
  const corpus = corpusAt(profile.corpusCommit, profile.lang, profile.normal);
  console.log(`corpus: ${corpus.ids.length} ${profile.name} books at ${profile.corpusCommit.slice(0, 7)}, ${corpus.counts.size} distinct words`);
  const queue = JSON.parse(readFileSync(resolve(ROOT, "scripts/ocr/queue.json"), "utf8")).jobs;
  for (const workEntry of works) {
    const sources = [];
    let unread = null;
    for (const source of workEntry.sources) {
      const job = queue.find((j) => j.id === source.job);
      if (!job) throw new Error(`${workEntry.id}: no job ${source.job} in queue.json`);
      // A ZIP is made from one reader's texts, under that reader's root: a job read again by another is not corrected
      // in its place.
      if (job.reader !== workEntry.reader) throw new Error(`${workEntry.id}: job ${source.job} is read by ${job.reader}, the work by ${workEntry.reader}`);
      const name = basename(job.source).replace(/\.[^.]+$/, "");
      const dir = resolve(ROOT, job.out, name);
      const reads = source.witnesses.some((w) => w.second);
      if (reads && !job.second) throw new Error(`${source.job}: a witness is the job's second reading, and queue.json gives it none`);
      const second = reads ? resolve(ROOT, job.second.out, name, "text.txt") : null;
      const wanted = pageList(job.pages);
      const partial = [{ reader: job.reader, out: job.out }, ...(reads ? [job.second] : [])]
        .map((pass) => ({ pass, ...progress({ ...job, out: pass.out }, wanted) }))
        .find(({ assembled }) => !assembled);
      if (partial) {
        const { pass, read } = partial;
        unread = `job ${source.job}: ${read} of its ${wanted.length} pages read by ${pass.reader}${read === wanted.length ? ", its text not put together from them" : ""}`;
        break;
      }
      const text = readFileSync(resolve(dir, "text.txt"), "utf8");
      const pages = JSON.parse(readFileSync(resolve(dir, "pages.json"), "utf8")).pages;
      const witnesses = [];
      for (const witness of source.witnesses) {
        const read = await witnessText(witness, { lang: profile.lang, second, surya: text });
        if (witness.sha256 && read.sha256 !== witness.sha256)
          throw new Error(`${source.job}: witness ${witness.name} has SHA-256 ${read.sha256}, expected ${witness.sha256}`);
        if (!witness.sha256) console.log(`  ${source.job}: witness ${witness.name} is not pinned; SHA-256 ${read.sha256}`);
        witnesses.push({ ...witness, text: profile.normal(read.text) });
      }
      // The notes ocr.py ran into the text are cut before anything is lined up, so that the words around them line up.
      const a = words(text);
      const units16 = codeUnitOffsets(text);
      const spans = pages.filter((p) => p.start != null).map((p) => ({ page: p.page, start: units16[p.start], end: units16[p.end] }));
      const transcription = witnesses.find((w) => w.kind === "transcription" && w.printing === "same");
      const tb = transcription ? words(transcription.text) : null;
      const leaks = transcription ? leakedNotes(text, spans, a, { text: transcription.text, b: tb, ...pairWords(a, tb, transcription.text, profile) }) : [];
      const cut = cutNotes(text, pages, [...leaks, ...noteFragments(text, spans, source.fragments)]);
      sources.push({ ...source, name, reader: job.reader, witnesses, found: leaks, text: cut.text, pages: cut.pages, cut: cut.cut });
    }
    if (unread) {
      if (only) throw new Error(`${workEntry.id}: not read yet: ${unread}`);
      console.log(`${workEntry.id}: not read yet (${unread}), left out`);
      continue;
    }
    const work = countWords(sources.map((s) => s.text));
    const agreed = { letters: new Map(), exact: new Map() };
    const labels = labelWords(sources.map((s) => s.text));
    // The small-capitals rule is for Surya 2.5's texts. The works vendored from Surya 0.17.1's were corrected, and the
    // places listed in them read, before it, and their texts and ZIPs stay as they are.
    for (const source of sources)
      source.units = frenchUnits(source.text, source.witnesses, agreed, { profile, smallCaps: source.reader !== "surya-0.17.1", labels });
    const departures = countDepartures(sources, profile);
    const folder = resolve(CORRECTED, workEntry.id);
    mkdirSync(folder, { recursive: true });
    const entries = [];
    const found = new Map();
    summary[workEntry.id] = {};
    for (const source of sources) {
      found.set(source.job, source.found);
      const result = correctFrench(source.text, source.pages, source.units, source.witnesses, { departures, work, agreed, corpus: corpus.counts, profile });
      const index = JSON.stringify({ source: source.job, pages: result.index }) + "\n";
      const names = source.witnesses.map((w) => w.name);
      writeFileSync(resolve(folder, `${source.job}.txt`), result.text);
      writeFileSync(resolve(folder, `${source.job}.pages.json`), index);
      const logFields = [...FRENCH_LOG_FIELDS, ...names, ...COUNT_FIELDS];
      const reviewFields = [...REVIEW_FIELDS.slice(0, 5), ...names, ...REVIEW_FIELDS.slice(5)];
      writeFileSync(resolve(folder, `${source.job}.corrections.tsv`), table(result.rows.filter((r) => r.verdict === "taken"), logFields));
      writeFileSync(resolve(folder, `${source.job}.disagreements.tsv`), table(result.rows, logFields));
      writeFileSync(resolve(folder, `${source.job}.review.tsv`), table(result.rows.filter((r) => r.verdict === "read"), reviewFields));
      writeFileSync(resolve(folder, `${source.job}.notes.tsv`), table(source.cut, ["page", "offset", "text"]));
      entries.push([`${source.job}.txt`, Buffer.from(result.text, "utf8")], [`${source.job}.pages.json`, Buffer.from(index, "utf8")]);
      const tally = (verdict) => result.rows.filter((r) => r.verdict === verdict).length;
      const counts = {
        words: result.words,
        disagreements: result.rows.length,
        taken: tally("taken"),
        kept: tally("kept"),
        calls: tally("call"),
        read: tally("read"),
        leaks: source.found.map((l) => l.page),
      };
      summary[workEntry.id][source.job] = counts;
      console.log(
        `${workEntry.id} ${source.job}: ${counts.words} words, ${counts.disagreements} disagreements, ${counts.taken} taken, ${counts.kept} kept, ` +
          `${counts.calls} note calls, ${counts.read} to read; notes cut on pages ${counts.leaks.join(", ") || "none"}`,
      );
    }
    const refusal = vendor ? frenchVendorRefusal(workEntry, found, new Date().getFullYear(), profile.country) : null;
    if (refusal) {
      console.log(`  not vendored: ${refusal}`);
      if (only) process.exitCode = 1;
    } else if (vendor) {
      const bytes = zipBytes(entries);
      const file = resolve(ROOT, "scripts/sources", workEntry.id, workEntry.zip);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, bytes);
      console.log(`  ${file}: ${bytes.length} bytes, SHA-256 ${createHash("sha256").update(bytes).digest("hex")}`);
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const only = args.find((a) => a.startsWith("--only="))?.slice(7).split(",");
  const vendor = args.includes("--vendor");
  const unknown = only?.filter((id) => ![...WORKS, ...FRENCH_WORKS, ...GERMAN_WORKS].some((w) => w.id === id));
  if (unknown?.length) throw new Error(`--only: no work ${unknown.join(", ")}`);
  const summaryFile = resolve(CORRECTED, "summary.json");
  const summary = existsSync(summaryFile) ? JSON.parse(readFileSync(summaryFile, "utf8")) : {};
  if (WORKS.some((w) => !only || only.includes(w.id))) mainSpanish({ only, vendor, summary });
  await mainWitnessed(FRENCH_WORKS, FRENCH, { only, vendor, summary });
  await mainWitnessed(GERMAN_WORKS, GERMAN, { only, vendor, summary });
  writeFileSync(summaryFile, JSON.stringify(summary, null, 2) + "\n");
}

/** Corrects the Spanish works named (all if `only` is not given), and with `vendor` writes their ZIPs. */
function mainSpanish({ only, vendor, summary }) {
  const corpus = corpusCounts();
  console.log(`corpus: ${corpus.ids.length} Spanish books at ${CORPUS_COMMIT.slice(0, 7)}, ${corpus.counts.size} distinct words`);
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
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
