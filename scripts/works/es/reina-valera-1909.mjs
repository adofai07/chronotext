// La Santa Biblia, Reina-Valera 1909: Casiodoro de Reina's translation of 1569, revised by Cipriano de Valera in 1602,
// in the revision of 1909, the whole Protestant canon in 66 books and 1,189 chapters, built like kjv-bible and
// kogoyaku-seisho: one work in verse format, a book of the work for each book of the Bible, a section for each chapter.
//
// Source: eBible.org's spaRV1909 ("Castellano 1909", public domain), its USFM files in spaRV1909_usfm.zip, fetched
// through the build's fetchBytes (cached as .cache/web/es/ebible/spaRV1909_usfm.zip) and checked by their SHA-256
// (loadUsfmZip), then read with usfmBible (scripts/works/es/_usfm.mjs): each verse the words the page prints, the Strong's
// numbers of its \w markers gone and the supplied words of \add (printed in italics) kept, the books named as their \h
// lines name them (Génesis, San Mateo, Marcos). Every chapter has its verses.
//
// Empty verses (EMPTY): eBible lays the RV1909 on the KJV's verse grid, and where the Spanish chapter is shorter it pads
// it out with bare verse numbers, 18 in 12 chapters, all at a chapter's end: Números 12:16 and 29:40, 1 Samuel 23:29,
// 2 Samuel 20:26, 2 Crónicas 33:25, Job 35:16, 38:39–41 and 40:20–24, Oseas 11:12, Jonás 1:17, Hechos 19:41 and 2
// Corintios 13:14. The RV1909 begins the next chapter there (Job 39 with the KJV's 38:39), and where it has a verse more
// at a chapter's end the file runs it into the last verse (Números 13:33, Jonás 2:10, 2 Corintios 13:13). The empty
// numbers are left out, so those chapters end on their last verse with words; the verses keep the file's numbers.
//
// Cleaning (each change counted, so that a changed file fails loudly):
// - the file sets the opening ¿ and ¡ and an opening parenthesis before a word in a \w run, whose delimiter space the
//   reader drops (scripts/works/es/_usfm.mjs); the printing never has a space after them, so one left after any of
//   them means the reader or the file has changed, and the build fails (CLOSED_UP);
// - the names of the Hebrew letters set over the stanzas of Salmos 119 ("ALEPH.", "BETH", … "TAU."), which the file
//   puts at the head of verses 1, 9, … 169, go: they are headings, and the Bibles here keep none (STANZAS), as the
//   English Bibles keep none.
// Kept as printed: the first word of each chapter in capitals ("EN el principio crió Dios"), the titles of the psalms,
// which the RV1909 prints at the head of verse 1 ("Salmo de David. JEHOVÁ es mi pastor"), Selah in parentheses, and the
// subscriptions after the last verse of Romanos to Hebreos ("Fué escrita de Corinto á los Romanos, enviada por medio
// de Febe…"), which the file runs into that verse: neither English Bible prints them (Gutenberg's KJV leaves the KJV's
// out, and the BSB has none), so there is nothing of theirs to follow, and moved out of the verse they would make a
// passage with no verse to cite.
//
// Grouping: groupVerses per chapter, as for the other Bibles: two or three short verses to a passage, and a passage
// keeps going to the end of its sentence. The RV1909 has no quotation marks; an aside in parentheses that runs over
// several verses (Deuteronomio 2:10–12, 1 Reyes 21:25–26) is closed at the end of a passage it is still open in and
// reopened at the start of the next, and each unit lists the marks it added (`opens`, `closes`), so that a merge drops
// them again.

import { BIBLE_CANON } from "../../lib/canon.mjs";
import { endsSentence } from "../../lib/chunker.mjs";
import { readZip } from "../../lib/zip.mjs";
import { loadUsfmZip, usfmBible } from "./_usfm.mjs";

const ID = "reina-valera-1909";
const URL = "https://ebible.org/Scriptures/spaRV1909_usfm.zip";
const SHA256 = "25da82e20aafba5a1c4e7bc3ab4805e098a72fcbe2ded4c05dc17539c9e7dfc1";
const CACHE = "es/ebible/spaRV1909_usfm.zip";

/** The bare verse numbers the file pads a chapter with to the KJV's count (see the header). */
export const EMPTY = [
  "NUM 12:16", "NUM 29:40", "1SA 23:29", "2SA 20:26", "2CH 33:25", "JOB 35:16", "JOB 38:39", "JOB 38:40", "JOB 38:41",
  "JOB 40:20", "JOB 40:21", "JOB 40:22", "JOB 40:23", "JOB 40:24", "HOS 11:12", "JON 1:17", "ACT 19:41", "2CO 13:14",
];
/** Verses in all: the KJV's 31,102 less the empty ones. */
export const VERSES = 31084;
/** Opening marks the printing never follows with a space (see the header). */
const CLOSED_UP = ["¿ ", "¡ ", "( "];
/** The letter at the head of each stanza of Salmos 119, as the file sets it before verse 1, 9, … 169. */
export const STANZAS = [
  "ALEPH. ", "BETH ", "GIMEL. ", "DALETH. ", "HE. ", "VAU. ", "ZAIN. ", "CHETH. ", "TETH. ", "JOD. ", "CAPH. ",
  "LAMED. ", "MEM ", "NUN. ", "SAMECH. ", "AIN. ", "PE. ", "TZADDI. ", "COPH. ", "RESH. ", "SIN. ", "TAU. ",
];
/** The epistles whose last verse carries a subscription, by USFM code. */
export const SUBSCRIBED = ["ROM", "1CO", "2CO", "GAL", "EPH", "PHP", "COL", "1TH", "2TH", "1TI", "2TI", "TIT", "PHM", "HEB"];

/**
 * The 66 books from the ZIP's bytes, cleaned: [{ code, name, chapters: [[{ verse, text }]] }]. Checks the shape
 * (BIBLE_CANON's books and chapters, VERSES verses), that no opening mark is followed by a space, every stanza
 * letter, and that each subscribed epistle's last verse runs on after its Amén.
 */
export function parseBible(bytes) {
  const books = usfmBible(readZip(bytes), { empty: EMPTY });
  let total = 0;
  for (const book of books) {
    for (const verses of book.chapters) {
      total += verses.length;
      for (const verse of verses) {
        const spaced = CLOSED_UP.find((mark) => verse.text.includes(mark));
        if (spaced) throw new Error(`${ID}: ${book.code} ${verse.verse} has a space after ${JSON.stringify(spaced.trim())}, which the printing never has`);
      }
    }
  }
  if (books.length !== BIBLE_CANON.length || total !== VERSES) throw new Error(`${ID}: ${books.length} books, ${total} verses, expected 66 and ${VERSES}`);
  const psalms = books.find((b) => b.code === "PSA").chapters[118];
  STANZAS.forEach((letter, k) => {
    const verse = psalms[8 * k];
    if (verse.verse !== 8 * k + 1 || !verse.text.startsWith(letter)) throw new Error(`${ID}: Salmos 119:${8 * k + 1} does not open with ${letter.trim()}`);
    verse.text = verse.text.slice(letter.length);
  });
  for (const code of SUBSCRIBED) {
    const last = books.find((b) => b.code === code).chapters.at(-1).at(-1);
    if (!/Amén\. \S/.test(last.text)) throw new Error(`${ID}: ${code}'s last verse has no subscription after its Amén`);
  }
  const marked = books.flatMap((b) => b.chapters.flat()).find((v) => /[[\]{}<>|\\_*"«»“”]|\s[;:,.?!)]|[¿¡(]\s/.test(v.text));
  if (marked) throw new Error(`${ID}: a mark left in "${marked.text.slice(0, 60)}"`);
  return books.map(({ code, name, chapters }) => ({ code, name, chapters }));
}

/**
 * Marks each verse of a book with how many parentheses are open before it (`openBefore`) and after it (`openAfter`);
 * an aside may run over several verses. Throws when a parenthesis closes none, or the book ends with one open.
 */
export function markParentheses({ name, chapters }) {
  let depth = 0;
  chapters.forEach((verses, c) => {
    for (const v of verses) {
      v.openBefore = depth;
      for (const ch of v.text) {
        if (ch === "(") depth++;
        else if (ch === ")" && --depth < 0) throw new Error(`${ID}: ${name} ${c + 1}:${v.verse}: ) closes nothing`);
      }
      v.openAfter = depth;
    }
  });
  if (depth) throw new Error(`${ID}: ${name} ends with a parenthesis open`);
}

/** One book's passages: verses grouped per chapter, each passage closing and reopening an aside that runs through it. */
export function bookUnits(book, groupVerses) {
  markParentheses(book);
  return book.chapters.flatMap((verses, c) => {
    const byFirst = new Map(verses.map((v) => [v.verse, v]));
    const byLast = new Map(verses.map((v) => [v.verse, v]));
    return groupVerses(verses).map((g) => {
      const opens = "(".repeat(byFirst.get(g.from).openBefore);
      const closes = ")".repeat(byLast.get(g.to).openAfter);
      return {
        book: book.name,
        section: `${book.name} ${c + 1}:`,
        suffix: g.from === g.to ? String(g.from) : `${g.from}–${g.to}`,
        text: `${opens}${g.text}${closes}`,
        ...(opens ? { opens } : {}),
        ...(closes ? { closes } : {}),
      };
    });
  });
}

export default {
  id: ID,
  title: "La Santa Biblia, Reina-Valera 1909",
  englishTitle: "The Holy Bible, Reina-Valera 1909",
  language: "es",
  author: "Casiodoro de Reina y Cipriano de Valera",
  category: "series-canons",
  yearLabel: "1909",
  description:
    "Desde el Génesis hasta el Apocalipsis, los 66 libros del Antiguo y el Nuevo Testamento en la traducción de Reina y Valera, revisión de 1909.",
  format: "verse",
  books: [
    {
      title: "La Santa Biblia",
      load: (helpers) => loadUsfmZip(helpers, URL, SHA256, CACHE),
      units: (bytes, { groupVerses }) => {
        const units = parseBible(bytes).flatMap((book) => bookUnits(book, groupVerses));
        const cut = units.filter((u) => !endsSentence(u.text, "es")).length;
        console.log(`${ID}: ${units.length} passages, ${cut} not ending on a sentence end (${((cut / units.length) * 100).toFixed(2)}%)`);
        return units;
      },
    },
  ],
};
