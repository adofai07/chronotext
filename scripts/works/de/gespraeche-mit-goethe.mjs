// Gespräche mit Goethe in den letzten Jahren seines Lebens, Johann Peter Eckermann (1792–1854): the three parts in
// their first editions, the first two Leipzig: Brockhaus, 1836, the third Magdeburg: Heinrichshofen, 1848, each a
// book.
//
// Source: the Deutsches Textarchiv's transcriptions eckermann_goethe01_1836, eckermann_goethe02_1836 and
// eckermann_goethe03_1848, read by OCR and then checked by native speakers against the page images by the DTA's
// guidelines, read with scripts/works/de/_dta.mjs from its core corpus's Belletristik ZIP of 10 February 2026, which
// that helper pins by SHA-256; each TEI file's own digest is pinned here too (PARTS). The printing is the SBB-PK's copy
// (Au 5971-1/3 R), in Fraktur. Licence: the DTA's XML is CC BY-SA 4.0 and the text itself is in the public domain
// (Eckermann died in 1854), so the DTA is credited (`credit`). No other transcription of the book is used.
//
// Edition: the first editions, in Eckermann's own arrangement of three parts, the third drawn from his notes and
// Frédéric Soret's and dated over the same years again; later editions that merge the parts by date carry an editor's
// work.
//
// Cleaning: _dta.mjs's spelling rule (ſ becomes s, the small e over a vowel ä, ö or ü, a word broken at a line's end
// joined), a "ck" the print breaks at a line's end as "k-k" spelt as it spells it within a line ("druk-" / "ken":
// "drucken"; ckAtBreaks in _line-breaks.mjs), and a "sowie" broken there one word (wordsAtBreaks); the prints'
// spelling and punctuation stay ("bey", "seyn", "Juny", "Aperçü", the second part's "zwey" beside the third's "zwei").
// Straight apostrophes become ’. The DTA's corrections of the print are taken ("seyn" for "sevn", "und" for "uud", a
// doubled word and a stray comma struck), and so are the letters it supplies where its copy is damaged. The names the
// prints suppress stay as they set them ("Fürst ***"), and so do the third part's asterisks on the dates of the entries
// drawn from Soret's notes, which its Vorrede explains.
//
// Corrections, each read on the DTA's page image: the letter the DTA leaves out where its copy is damaged ("in so
// e[i]nem Verhältniß", second part, p. 346; TEI_FIXES); a keyers' slip ("Mepyistopheles"); the prints' misprints that
// make no word ("Frauenzimmrr", "erkärlich", "ebhandelt"), and two words whose letters a reader of this copy put right
// by hand ("all eida" for "allein da", "dr" for "drei"); the full stop the first part leaves out at the end of an entry
// ("…auf den Kopf"); a space before a comma; and the quotation marks the prints leave out (ERRATA): a speech they never
// close before the narration or the next speech goes on (three), a quotation inside Goethe's words they close with one
// mark for both (two), and words quoted inside a speech they never open (three).
//
// Left out: the title pages, the third part's printer's line, the running heads, signatures and catchwords. The prints
// have no footnotes. Kept: the dedications to Maria Paulowna of the first and third parts, their Vorreden, the
// Einleitung with the line that sums it up, and every entry, with the letters, verse and notes Eckermann copies in.
//
// Sections: each part's dedication ("Zueignung", which the print heads with nothing) and Vorrede, the first part's
// Einleitung, and each dated entry, cited by its date line as printed, without its full stop ("Weimar, Dienstag den 10.
// Juny 1823", "Sonnabend, den 21. September 1822*"); the date line heads the entry and is not repeated in its text. Two
// entries of the second part under the same date make one section. The headings inside an entry (the books of Dichtung
// und Wahrheit Eckermann sums up, the Serbian songs he numbers, the letters to him in Geneva, the paragraphs of his
// note on Goethe's letters) are lines of its text, a number run into the paragraph after it ("1. Sittsamkeit eines
// serbischen Mädchens…", "§. 1. Zunächst…"). A printed rule inside an entry, or between two entries of one date, is a
// scene break: no passage runs across it, and the passage after it opens after a hard break (`breakBefore`), which no
// merge crosses (reviewable in scripts/lib/review.mjs).
//
// Passages: groupBlocks (scripts/lib/sources/prose-verse.mjs) per scene, with the reader shared from
// der-geisterseher.mjs: prose is grouped as groupProse groups it, a sentence longer than a card cut at its clauses (two
// passages end on a comma), a fragment too short for a passage joined to a neighbour, and every passage is read back
// against the text, so that nothing is left out, repeated or changed. Verse keeps its lines, and the closing lines of
// the letters and Vorreden (places, dates, signatures, which the transcription marks as set apart or LINES names), the
// inscriptions and the line over the Einleitung keep lines of their own. Goethe's words run over many paragraphs, each
// opened again with „, and he quotes others inside them with the same marks (doubled where the print doubles them,
// „„…““): a passage that cuts a quotation closes and reopens it, inside the outer one where it is inner, and records
// the marks it added (`opens`, `closes`). The entry of 6 April 1829 keeps the marks of length and shortness Goethe
// pencils over a line of verse, as the DTA sets them (combining double macron and breve, U+035E and U+035D). Ten
// passages drawn at random were read against the page images and found as printed.

import { pinned } from "../../lib/sources/pin.mjs";
import { dtaTei, sections } from "./_dta.mjs";
import { apart, curlyApostrophes, errataFor, fixTei, readTei, scenesOf, sectionUnits } from "./der-geisterseher.mjs";

const ID = "gespraeche-mit-goethe";
/** The three parts, each a book: the DTA's text, its digest, and how many dated entries it has. */
export const PARTS = [
  { title: "Erster Theil", dirName: "eckermann_goethe01_1836", sha256: "e3775fcfc55dc0b7c08a0af4f8310d14c0044d80321e60660f9b48772621a0b7", entries: 87 },
  { title: "Zweyter Theil", dirName: "eckermann_goethe02_1836", sha256: "f93f44fd79addea1565ff668b7cc910fbeaed70d04e2a1287583ee8099a54c8d", entries: 120 },
  { title: "Dritter Theil", dirName: "eckermann_goethe03_1848", sha256: "47cf703aee91b0abb0663fe32291da4b474c9250cf445d1f92f6af08804a98d7", entries: 119 },
];

/**
 * Made in the TEI files before they are read, [as the file has it, as read, how many times, the part (0–2)]: a letter
 * the DTA leaves out where its copy is damaged, read on the page image (the second part's p. 346).
 */
export const TEI_FIXES = [["in ſo e<gap/>nem Verha\u0364ltniß", "in ſo einem Verha\u0364ltniß", 1, 1]];
/**
 * Errata, each read on the page image, [as read, as set here, how many times, the part (0–2)]: the quotation marks
 * the prints leave out, a keyers' slip, the prints' misprints, a full stop and a space before a comma (see the header).
 */
export const ERRATA = [
  // A speech the print never closes before the narration or the next speech goes on.
  ["Ottilie, sagte er dann, und wir freuten", "Ottilie, sagte er dann,“ und wir freuten", 1, 0],
  ["uns schmecken wird. Wir stiegen aus", "uns schmecken wird.“ Wir stiegen aus", 1, 0],
  ["artig seyn! erwiederte Goethe. „Und Sie", "artig seyn! erwiederte Goethe.“ „Und Sie", 1, 2],
  // A quotation inside Goethe's words that the print closes with one mark for both, before the narration or a mark
  // that opens his words again.
  ["die Welt nicht erschaffen.“ Wir mußten lachen.", "die Welt nicht erschaffen.““ Wir mußten lachen.", 1, 0],
  ["mit den Deutschen hat.“ „In älteren Zeiten", "mit den Deutschen hat.““ „In älteren Zeiten", 1, 2],
  // Words quoted inside a speech that the print does not open (Behrisch's, Goethe's to his love, the friend's in a
  // dream).
  ["ins Fenster. Siehst Du den Briefträger?", "ins Fenster. „Siehst Du den Briefträger?", 1, 1],
  ["„Nun!“ sagte ich, meine Hoffnung", "„Nun!“ sagte ich, „meine Hoffnung", 1, 2],
  ["fühle? Vollkommen gut! sagte er", "fühle? „Vollkommen gut! sagte er", 1, 2],
  // The keyers' slip, and the prints' misprints that make no word: a letter set wrong, left out or two set the wrong
  // way round, and two words whose letters a reader of this copy put right by hand.
  ["Mepyistopheles", "Mephistopheles", 1, 1],
  ["Frauenzimmrr", "Frauenzimmer", 1, 0],
  ["erkärlich", "erklärlich", 1, 0],
  ["all eida er", "allein da er", 1, 1],
  ["ebhandelt", "behandelt", 1, 2],
  ["zwei bis drꝛ Jahrhunderten", "zwei bis drei Jahrhunderten", 1, 2],
  // The full stop the print leaves out at the end of an entry, and its space before a comma, which the transcription
  // keeps once and leaves out everywhere else.
  ["den Nagel auf den Kopf“", "den Nagel auf den Kopf.“", 1, 0],
  ["is blue , to", "is blue, to", 1, 1],
];

/**
 * The places and dates and the signatures that close the Vorreden and the letters Eckermann copies in, which the print
 * sets on lines of their own and the transcription does not mark as set apart.
 */
const LINES = new Set([
  "Weimar, den 31. October 1835.",
  "Weimar, den 21. December 1847.",
  "Marienbad, den 14. August 1823.",
  "Edinburg, den 9. Juli 1827.",
  "Weimar den 21. April 1830.",
  "Weimar den 26. Septbr. 1830. Goethe.",
  "„Alles Gute wünschend",
  "Weimar treulichst den 12. Octbr. 1830.",
  "J. W. v. Goethe.",
  "W. d. 30. Nov. 1830. Goethe.“",
  "W. d. 1. Januar 1831.",
]);

/** The section of the dedication, which the print heads with nothing. */
export const DEDICATION = "Zueignung";
/** The printer's line at the end of the third part. */
const IMPRINT = /^Druck: /;

/**
 * One part as sections [{ label, scenes }] in reading order (see the header): its dedication and Vorrede, the first
 * part's Einleitung, and each dated entry, labelled with its date line as printed, its full stop left out ("Weimar,
 * Dienstag den 10. Juny 1823"). The headings inside an entry (the books of Dichtung und Wahrheit Eckermann sums up,
 * the numbered Serbian songs, a letter's number, the paragraphs of his note on Goethe's letters) are lines of the
 * entry's text, a number run into the paragraph after it ("1. Sittsamkeit eines serbischen Mädchens…").
 */
export function readPart(xml, part, p, { errata = ERRATA } = {}) {
  // Verse quoted on lines of its own (a cit outside a paragraph) keeps its lines.
  const lineBreaks = (node, ancestors) => ([node, ...ancestors].some((element) => element.name === "cit") ? "keep" : "space");
  const doc = readTei(fixTei(xml, TEI_FIXES.filter(([, , , at]) => at === p), ID), { lineBreaks });
  const fixes = errataFor(errata.filter(([, , , at]) => at === p), `${ID}: ${part.title}`);
  const text = (raw) => curlyApostrophes(fixes.apply(raw));
  const read = (block) => {
    if (block.kind === "lg") return { lines: block.lines.map(text) };
    if (block.kind !== "p" || block.tag === "dateline") throw new Error(`${ID}: a ${block.tag ?? block.kind} block in ${part.title}`);
    if (block.within.includes("cit")) return { lines: block.text.split("\n").map(text) };
    const set = apart(block.text);
    // A paragraph the print sets apart (a signature, an inscription), a closing line of a letter or a Vorrede, a heading
    // inside an entry and the argument over the Einleitung keep lines of their own.
    return { text: text(set.text), line: set.line || LINES.has(set.text) || block.tag === "head" || block.within.includes("argument") };
  };
  const out = [];
  const add = (label, blocks) => {
    const scenes = scenesOf(blocks, read, `${ID}: ${label}`);
    if (!scenes.length) return;
    // An entry whose date the print repeats for the next goes on in the same section, after a hard break.
    if (out.at(-1)?.label === label) out.at(-1).scenes.push(...scenes);
    else if (out.some((section) => section.label === label)) throw new Error(`${ID}: ${label} twice in ${part.title}`);
    else out.push({ label, scenes });
  };
  for (const run of sections(doc.front)) {
    if (run.path.length === 0) {
      const words = run.blocks.filter((block) => block.kind !== "break");
      if (!words.length) continue;
      if (words.length !== 1 || !/zugeeignet\.$/.test(apart(words[0].text).text)) throw new Error(`${ID}: text in ${part.title}'s front: "${words[0].text}"`);
      add(DEDICATION, run.blocks);
    } else if (run.path.join() === "Vorrede.") add("Vorrede", run.blocks);
    else throw new Error(`${ID}: a division "${run.path.join(" / ")}" in ${part.title}'s front`);
  }
  let entry = null;
  let entries = 0;
  for (const run of sections(doc.body)) {
    const [year, heading, rest] = run.path;
    if (rest !== undefined) throw new Error(`${ID}: a division "${run.path.join(" / ")}" in ${part.title}`);
    if (year === "Einleitung.") {
      if (heading !== undefined && heading !== "Einleitung.") throw new Error(`${ID}: a division "${run.path.join(" / ")}"`);
      add("Einleitung", run.blocks);
      continue;
    }
    if (!/^\d{4}(?:–\d{4})?\.$/.test(year ?? "")) throw new Error(`${ID}: a division "${run.path.join(" / ")}" in ${part.title}`);
    let blocks = run.blocks;
    const at = blocks.findIndex((block) => block.kind !== "break");
    if (at >= 0 && blocks[at].tag === "dateline") {
      entry = blocks[at].text.replace(/\.$/, "");
      entries += 1;
      blocks = blocks.slice(at + 1);
    }
    if (blocks.some((block) => block.tag === "dateline")) throw new Error(`${ID}: a date line inside an entry of ${part.title}`);
    if (heading !== undefined) {
      if (entry === null) throw new Error(`${ID}: "${heading}" before the first entry`);
      // The heading of a division inside an entry: a number runs into the paragraph after it, a title stands alone.
      const first = blocks.findIndex((block) => block.kind !== "break");
      if (/^(?:§\. )?\d+\.$/.test(heading) && blocks[first]?.kind === "p") {
        blocks = blocks.map((block, i) => (i === first ? { ...block, text: `${heading} ${block.text}` } : block));
      } else blocks = [{ kind: "p", tag: "head", text: heading, within: [] }, ...blocks];
    }
    if (blocks.every((block) => block.kind === "break")) continue;
    if (entry === null) throw new Error(`${ID}: text before the first entry of ${part.title}`);
    add(entry, blocks);
  }
  if (entries !== part.entries) throw new Error(`${ID}: ${part.title} has ${entries} entries, not ${part.entries}`);
  for (const run of sections(doc.back)) {
    const words = run.blocks.filter((block) => block.kind !== "break");
    if (words.some((block) => !IMPRINT.test(apart(block.text ?? "").text))) throw new Error(`${ID}: text in ${part.title}'s back`);
  }
  fixes.check();
  return out;
}

export default {
  id: ID,
  title: "Gespräche mit Goethe in den letzten Jahren seines Lebens",
  englishTitle: "Conversations with Goethe in the Last Years of His Life",
  language: "de",
  author: "Johann Peter Eckermann",
  category: "memoirs-letters",
  yearLabel: "1836–1848",
  description: "Von Eckermanns Herkunft und seinem ersten Besuch bei Goethe im Juni 1823 bis zum Morgen nach Goethes Tod im März 1832, die Gespräche über Dichtung, Kunst, Natur und die Zeitgenossen in ihren drei Teilen, der dritte aus Eckermanns und Sorets Aufzeichnungen.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${PARTS[0].dirName}` },
  books: PARTS.map((part, p) => ({
    title: part.title,
    load: async () => pinned(await dtaTei("kernBelletristik", part.dirName), part.sha256, `${ID}: ${part.dirName}`),
    units: (xml, helpers) => {
      const units = readPart(xml, part, p).flatMap(({ label, scenes }) => sectionUnits(scenes, helpers, { section: label, what: `${ID}: ${part.title}` }));
      console.log(`${ID}: ${part.title}, ${units.length} passages`);
      return units;
    },
  })),
};
