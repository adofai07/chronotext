// USFM (Unified Standard Format Markers) Bibles for the Spanish work modules (a helper, not a work:
// the name starts with "_"). eBible.org publishes the Reina-Valera 1909 as a ZIP of USFM files, one
// per book (spaRV1909_usfm.zip, public domain), tagged word by word with Strong's numbers.
//
//   loadUsfmZip(helpers, url, sha256, name) → the ZIP's bytes through fetchBytes, checked by SHA-256
//   usfmBible(files, { empty })             → the 66 books in BIBLE_CANON order, from readZip's Map
//   usfmBook(text)                          → { code, name, chapters: [[{ verse, text }]], empty } of one file
//
// The books come out as parseBibleJson in scripts/lib/parsers.mjs gives the English Bibles: { name,
// number, chapters }, each chapter its verses in order, with the book's USFM code, the name its \h
// line prints (Génesis, San Mateo) and the verses it left out as empty (below). A verse's text is what
// the page prints: the words of every character style (\w with its |strong="…" attributes gone, \add,
// \nd, \wj …), and nothing of a footnote (\f … \f*) or a cross reference (\x … \x*). The one space
// after an opening character marker (\w , \add ) only ends the marker, as USFM has it, and is no
// text: the file splits some words over two runs, at a hyphen ("Beth-baal\w*-\w meón"), with no mark
// ("Gessur\w*\w i") or before a supplied pronoun ("Júrame\w*\add lo\add*"), and sets most opening ¿,
// ¡ and ( right before a marker ("¿\w Dónde"), and each prints with no space inside it. The section
// headings an edition sets over the text (\s, \ms, \mr, \r …) go too. Paragraph and poetry markers
// (\p, \q1 …) do not break a verse, which is a single line. A marker outside these sets throws, so a
// module meets it before it reaches a passage (\d, a psalm's canonical title, among them: the RV1909
// prints its psalm titles inside verse 1).
// Verse numbers must run 1, 2, 3 … in each chapter: a source that numbers otherwise (a bridge, a gap)
// is for its module to read on its own terms.
//
// A verse with no text is dropped, and its reference ("NUM 12:16") listed in its book's `empty`: eBible
// lays the RV1909 on the KJV's verse grid, so where the Spanish chapter is shorter the file pads it out
// to the KJV's count with bare \v lines (18 verses in 12 chapters), and a passage must not end on a verse
// number with nothing after it. usfmBible throws unless the module names every such verse, and no other,
// as the English Bibles name the verses they leave out (OMITTED_VERSES in scripts/lib/canon.mjs): an
// empty verse is then a fact of the edition someone has looked at, never a lost one.

import { BIBLE_CANON } from "../../lib/canon.mjs";
import { textSha256 } from "./_pin.mjs";

/** The USFM book codes of the 66 books, in BIBLE_CANON order. */
export const USFM_CODES = [
  "GEN", "EXO", "LEV", "NUM", "DEU", "JOS", "JDG", "RUT", "1SA", "2SA", "1KI", "2KI", "1CH", "2CH", "EZR",
  "NEH", "EST", "JOB", "PSA", "PRO", "ECC", "SNG", "ISA", "JER", "LAM", "EZK", "DAN", "HOS", "JOL", "AMO",
  "OBA", "JON", "MIC", "NAM", "HAB", "ZEP", "HAG", "ZEC", "MAL",
  "MAT", "MRK", "LUK", "JHN", "ACT", "ROM", "1CO", "2CO", "GAL", "EPH", "PHP", "COL", "1TH", "2TH", "1TI",
  "2TI", "TIT", "PHM", "HEB", "JAS", "1PE", "2PE", "1JN", "2JN", "3JN", "JUD", "REV",
];

/** Identification lines: their text is the book's, not a verse's. */
const HEADER = /^(id|ide|h|toc[1-3]|toca[1-3]|mt[1-4]?|mte[1-4]?|rem|usfm|sts)$/;
/** Paragraph and poetry markers: a new line on the page, the same verse in the text. */
const PARAGRAPH = /^(p|m|po|pr|cls|pmo|pm|pmc|pmr|pi[1-4]?|mi|nb|pc|ph[1-4]?|b|q[1-4]?|qr|qc|qa|qm[1-4]?|qd|lh|li[1-4]?|lf|lim[1-4]?|ib|ie)$/;
/** Headings an edition adds over the text: dropped with their words. */
const HEADING = /^(s[1-4]?|ms[1-4]?|mr|sr|r|sp|sd[1-4]?|cl|cd)$/;
/** Character styles: their words are printed text. */
const CHARACTER = /^(w|add|nd|wj|bd|it|bdit|em|sc|no|sup|k|tl|pn|png|qs|qac|sls|bk|ord|sig|addpn|dc|rq|fig|ndx|rb|wg|wh|wa|lik|liv[1-4]?|litl)$/;
/** Notes, dropped from their opening marker to their closing one. */
const NOTE = /^(f|fe|ef|x|ex)$/;

/** The text of a run between two markers, with a character style's |attributes gone. */
const words = (run) => run.replace(/\|[^\\|]*$/, "");

/**
 * One USFM file → { code, name, chapters, empty }, where chapters[c - 1] lists chapter c's verses as
 * { verse, text } in order, and `empty` the references ("NUM 12:16") of the verses left out because
 * they have no text. Throws on a marker it does not know (see the header), on text outside a verse, on
 * a note left open, and unless chapters run 1, 2, 3 … and each chapter's verses 1, 2, 3 …, the empty
 * ones counted (so a verse after an empty one keeps its number).
 */
export function usfmBook(source) {
  const text = String(source).replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const header = {};
  /** The book's code for messages, from its \id line once read. */
  const where = () => /^\s*(\S+)/.exec(header.id ?? "")?.[1] ?? "?";
  const chapters = [];
  let verse = null; // the verse being read: { verse, text }
  let line = null; // a header line being read: its marker
  let note = null; // the note being skipped: its marker
  let heading = false;
  let expect = null; // "c" or "v": the number that opens the next run
  const marker = /\\(\+?)([a-z]+[0-9]*)(\*?)/g;
  let from = 0;
  const take = (run) => {
    if (note || heading) return;
    let rest = run;
    if (expect) {
      // A verse bridge (\v 1-2) or a part (\v 1a) has no place in a verse grid: it throws too.
      const m = /^\s*(\S+)/.exec(rest);
      if (!m || !/^\d+$/.test(m[1])) throw new Error(`USFM ${where()}: a \\${expect} whose number is not a whole number (${JSON.stringify(rest.slice(0, 20))})`);
      const n = Number(m[1]);
      rest = rest.slice(m[0].length);
      if (expect === "c") {
        if (n !== chapters.length + 1) throw new Error(`USFM ${where()}: chapter ${n} after chapter ${chapters.length}`);
        chapters.push([]);
        verse = null;
      } else {
        const chapter = chapters.at(-1);
        if (!chapter) throw new Error(`USFM ${where()}: verse ${n} before any chapter`);
        if (n !== chapter.length + 1) throw new Error(`USFM ${where()}: ${chapters.length}:${n} after verse ${chapter.length}`);
        verse = { verse: n, text: "" };
        chapter.push(verse);
      }
      expect = null;
    }
    if (line) header[line] = `${header[line] ?? ""}${words(rest)}`;
    else if (verse) verse.text += words(rest);
    else if (rest.trim()) throw new Error(`USFM ${where()}: text outside a verse (${JSON.stringify(rest.trim().slice(0, 40))})`);
  };
  for (let m; (m = marker.exec(text)); ) {
    take(text.slice(from, m.index));
    from = m.index + m[0].length;
    const [, , name, closing] = m;
    if (note) {
      if (closing && name === note) note = null;
      continue;
    }
    if (NOTE.test(name)) {
      if (closing) throw new Error(`USFM ${where()}: \\${name}* closes no note`);
      note = name;
      continue;
    }
    if (CHARACTER.test(name)) {
      // A style's own markers print nothing, and the one space that ends an opening one is the marker's, not the
      // text's: a word the file splits over two styles is printed whole (Beth-baal\w*-\w meón, Gessur\w*\w i).
      if (!closing && /[ \t\n]/.test(text[from] ?? "")) from++;
      continue;
    }
    if (closing) throw new Error(`USFM ${where()}: unexpected \\${name}*`);
    // Every other marker starts a line, so it ends the header line or heading before it. A heading
    // leaves the verse open: text after it with no \v of its own is the rest of that verse.
    line = null;
    heading = false;
    if (name === "c" || name === "v") expect = name;
    else if (HEADER.test(name)) {
      line = name;
      verse = null;
    } else if (HEADING.test(name)) heading = true;
    else if (!PARAGRAPH.test(name)) throw new Error(`USFM ${where()}: unknown marker \\${name}`);
  }
  take(text.slice(from));
  if (note) throw new Error(`USFM ${where()}: \\${note} is never closed`);
  const code = /^\s*([0-9A-Z]{3})\b/.exec(header.id ?? "")?.[1];
  if (!code) throw new Error("USFM: no \\id line");
  const tidy = (s) => s.replace(/\s+/g, " ").trim();
  const name = tidy(header.h ?? header.toc1 ?? header.mt1 ?? header.mt ?? code);
  const empty = [];
  const kept = chapters.map((verses, c) =>
    verses.flatMap((v) => {
      const printed = tidy(v.text);
      if (printed) return [{ verse: v.verse, text: printed }];
      empty.push(`${code} ${c + 1}:${v.verse}`);
      return [];
    }),
  );
  return { code, name, chapters: kept, empty };
}

/**
 * The 66 books of a USFM Bible, from a Map of file name → contents (Buffer or string; readZip in
 * scripts/lib/zip.mjs gives one), in BIBLE_CANON order: [{ code, name, number, chapters, empty }],
 * `empty` the references of the book's verses dropped for having no text. Only the files whose names
 * end in .usfm or .sfm count; each must decode as UTF-8 and be one of the 66 books, each book must come
 * once, and each must have BIBLE_CANON's chapter count. `empty` lists the references the module expects
 * to be dropped ("JON 1:17"), and must name exactly the verses that are. Throws otherwise.
 */
export function usfmBible(files, { empty = [] } = {}) {
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const books = new Map();
  for (const [file, contents] of files) {
    if (!/\.(usfm|sfm)$/i.test(file)) continue;
    const book = usfmBook(typeof contents === "string" ? contents : decoder.decode(contents));
    const at = USFM_CODES.indexOf(book.code);
    if (at < 0) throw new Error(`USFM: ${file} is ${book.code}, not one of the 66 books`);
    if (books.has(book.code)) throw new Error(`USFM: ${book.code} twice`);
    books.set(book.code, book);
  }
  const result = USFM_CODES.map((code, b) => {
    const book = books.get(code);
    if (!book) throw new Error(`USFM: no ${code} (${BIBLE_CANON[b].name})`);
    if (book.chapters.length !== BIBLE_CANON[b].chapters) throw new Error(`USFM: ${code} has ${book.chapters.length} chapters, expected ${BIBLE_CANON[b].chapters}`);
    return { code, name: book.name, number: b + 1, chapters: book.chapters, empty: book.empty };
  });
  const named = new Set(empty);
  const dropped = result.flatMap((book) => book.empty);
  const unnamed = dropped.filter((ref) => !named.has(ref));
  if (unnamed.length) throw new Error(`USFM: verses with no text that the module does not name: ${unnamed.join(", ")}`);
  const found = new Set(dropped);
  const stale = [...named].filter((ref) => !found.has(ref));
  if (stale.length) throw new Error(`USFM: named as empty but not dropped: ${stale.join(", ")}`);
  return result;
}

/**
 * The ZIP at `url` through the build's fetchBytes, cached under .cache/web/<name>, after checking that
 * it has the SHA-256 the module pins (eBible.org rebuilds its files in place, under the same name).
 */
export async function loadUsfmZip(helpers, url, sha256, name) {
  const bytes = await helpers.fetchBytes(url, name);
  const actual = textSha256(bytes);
  if (actual !== sha256) throw new Error(`${url}: sha256 ${actual}, expected ${sha256}`);
  return bytes;
}
