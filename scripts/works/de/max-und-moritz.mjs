// Max und Moritz. Eine Bubengeschichte in sieben Streichen, Wilhelm Busch (1832–1908): the picture story first
// published by Braun und Schneider, München, in 1865, here in its fifty-third printing ("Dreiundfünfzigste Auflage",
// München: Braun und Schneider, 1906), a printing of Busch's lifetime that gives his later text in the spelling of
// 1901 ("Witwe", "Tiere", "tun"): the text readers know, the farmer's "Zapperment! dat Ding werd lichter!" among it.
//
// Source: Project Gutenberg #17161 (released 26 November 2005, updated 13 December 2020), produced by Inka Weide,
// Robert Kropf, Markus Brenner and the Online Distributed Proofreading Team from the 1906 printing, read from the file
// the build's fetchText caches as .cache/gutenberg/17161.txt (from the mirror gutenberg.pglaf.org) and pinned by its
// SHA-256 (SHA256; gutenbergText in scripts/lib/sources/gutenberg.mjs). No scan of the 1906 printing, nor of any
// printing near it, can be reached on an open host (archive.org's copy of a printing of about 1895 is lent only), so
// the transcription could not be read against its printing. It was read word by word against the Deutsches
// Textarchiv's transcription of the first edition (busch_max_1865): it holds the same lines, every word of them but
// for the spelling of 1901 with its capitals and apostrophes ("Übeltätigkeit" for "Uebelthätigkeit", "gibt" for
// "giebt", "Witwe" for "Wittwe", "ins" for "in's"), a misprint of 1865 the later text mends ("mit stummem
// Trauerblick"), the later readings Bohne's edition of Busch's works (de.wikisource) gives as well ("Zapperment! Dat
// Ding werd lichter!", "Von dem Tobak ein Verehrer", "Fein geschroten und in Stücken", "Plumps!", "gut gemacht"), and
// one word neither has ("Wie und wo und wann es sei", where both read "was"); the two printings set their commas,
// colons and semicolons differently in some sixty places. The transcription is taken as the Distributed Proofreaders'
// rounds left it. The printing's quotation marks cannot be read anywhere either, so the transcription's »…« stay.
//
// Cleaning: the transcription's marks for bold type go (_…_, the headings), and its "--" is the print's dash (—), its
// straight apostrophe the curved one (’), as the German works set them. The transcribers mark their corrections of
// misprints with [] (CORRECTIONS): "in [im] Pulverblitz", the print's "in" mended to the "im" of the first edition and
// of Bohne's text, is taken, as errata are; the line they set after the uncle's "»Danke, wohl bekomm' es euch!« --",
// "[»Danke,« - »wohl bekomm' es euch!« --]", which parts it into two speeches, mends no misprint, and the print's line
// stays. The print's spelling and punctuation stay ("Müh’", "Düte", "Zippelmütze", the doubled "!!").
//
// Left out: the transcribers' note, the title page, the table of contents and the illustrations ([Illustration: …],
// the pictures the verses are set between). Nothing of the text is left out.
//
// Sections: the print's headings, "Vorwort", "Erster Streich" … "Sechster Streich", "Letzter Streich", "Schluß".
//
// Passages: the work comes to about 2,200 words in 419 lines, so it is a short work (SHORT_WORKS in
// src/data/books.test.ts: at least 100 passages and 3 sections), with parts of its own. Each section's lines are
// grouped by verseUnits: a passage ends on a line that ends a sentence or a clause (. ! ? ; or a dash, and any closing
// marks), outside a quotation, once it holds at least MIN characters, so that a passage is mostly two of Busch's
// couplets and the passages come to more than 100 with a median over 105 characters. A line ending on a colon, which
// opens a speech or a list, ends none, and neither do the lines whose sentence goes on in the next though their mark
// would end one (GOES_ON: "Und geschwinde, stopf, stopf, stopf! / Pulver in den Pfeifenkopf", "Sieht man Lämpel, der
// gottlob! / Lebend auf dem Rücken liegt", a list summed up after a dash, "Ofen, Tisch und Sorgensitz — / Alles fliegt
// im Pulverblitz"). Every line keeps a line of its own (the work's joiner is "\n"); the blank lines the transcription
// leaves where a picture stands are no part of the text.

import { endsComplete } from "../../lib/corpus-rules.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";

const ID = "max-und-moritz";
const TITLE = "Max und Moritz";
export const GUTENBERG = 17161;
export const SHA256 = "3a529dd732f8063aa009d900b76ceeb82697860a742c7483d313ed3c10c89a4d";

/** The print's headings as the transcription sets them (bold), and the sections' labels. */
export const HEADINGS = [
  ["_VORWORT._", "Vorwort"],
  ["_Erster Streich._", "Erster Streich"],
  ["_Zweiter Streich._", "Zweiter Streich"],
  ["_Dritter Streich._", "Dritter Streich"],
  ["_Vierter Streich._", "Vierter Streich"],
  ["_Fünfter Streich._", "Fünfter Streich"],
  ["_Sechster Streich._", "Sechster Streich"],
  ["_Letzter Streich._", "Letzter Streich"],
  ["_SCHLUSS._", "Schluß"],
];

/** The transcribers' corrections, marked with [] in their text: [as transcribed, as read] (see the header). */
export const CORRECTIONS = [
  ["Alles fliegt in [im] Pulverblitz.", "Alles fliegt im Pulverblitz."],
  ["»Danke, wohl bekomm' es euch!« --\n[»Danke,« - »wohl bekomm' es euch!« --]\n", "»Danke, wohl bekomm' es euch!« --\n"],
];

/** The fewest characters a passage holds before it may end (see the header). */
export const MIN = 64;

/**
 * Lines whose sentence goes on in the next, though their mark would end one (see the header): no passage ends on
 * them. Each must be a line of the poem.
 */
export const GOES_ON = [
  "Kindern hören oder lesen!",
  "Äpfel, Birnen, Zwetschgen stehlen —",
  "— Aber wehe, wehe, wehe!",
  "Warme Mäntel und Gamaschen —",
  "Abgerissen oder lose —",
  "Hinten, vorne, einerlei —",
  "Soll der Mensch sich Mühe machen;",
  "Und geschwinde, stopf, stopf, stopf!",
  "Ofen, Tisch und Sorgensitz —",
  "Sieht man Lämpel, der gottlob!",
  "Doch die Käfer, kritze, kratze!",
  "Rickeracke! Rickeracke!",
];

/** `text` with each [from, to] of `errata` put right, each found exactly once; throws otherwise. */
export function applyCorrections(text, errata, what) {
  let out = text;
  for (const [from, to] of errata) {
    const at = out.indexOf(from);
    if (at < 0 || out.indexOf(from, at + 1) >= 0) throw new Error(`${what}: ${at < 0 ? "no" : "more than one"} ${JSON.stringify(from.slice(0, 50))}`);
    out = out.slice(0, at) + to + out.slice(at + from.length);
  }
  return out;
}

/**
 * A Gutenberg transcription of verse as sections [{ label, lines }], from the first heading `headings` names to the
 * end of `text`: each heading line ([as transcribed, label]) opens a section; illustrations, blank lines and the lines
 * `drop` names are left out; each line is trimmed, its "--" the print's dash and its straight apostrophe the curved
 * one. Throws on a heading out of order and on markup left in a line.
 */
export function readVerse(text, { what, headings, drop = [] }) {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const first = lines.findIndex((line) => line.trim() === headings[0][0]);
  if (first < 0) throw new Error(`${what}: no ${headings[0][0]}`);
  const sections = [];
  for (const raw of lines.slice(first)) {
    const line = raw.trim();
    if (!line || /^\[Illustration[^\]]*\]$/.test(line) || drop.includes(line)) continue;
    const heading = headings.findIndex(([printed]) => printed === line);
    if (heading >= 0) {
      if (heading !== sections.length) throw new Error(`${what}: heading ${line} out of order`);
      sections.push({ label: headings[heading][1], lines: [] });
      continue;
    }
    const clean = line.replace(/ ?-- ?(?=$)/, " —").replace(/^-- /, "— ").replaceAll("--", "—").replaceAll("'", "’");
    if (/[_[\]{}<>|*=]|\s-\s|^-\s|\s-$/.test(clean)) throw new Error(`${what}: markup left in "${clean}"`);
    sections.at(-1).lines.push(clean);
  }
  if (sections.length !== headings.length) throw new Error(`${what}: ${sections.length} sections, expected ${headings.length}`);
  return sections;
}

/** The depth of »…« quotation after `text`, from `open` before it (German sets them »…«). */
const quoteDepth = (text, open = 0) => [...text].reduce((depth, ch) => (ch === "»" ? depth + 1 : ch === "«" ? Math.max(0, depth - 1) : depth), open);

/**
 * One section's lines grouped into passages (texts, lines joined by "\n"): a passage ends after a line that ends a
 * sentence or a clause (endsComplete) but not on a colon, outside a quotation, once it holds at least `min`
 * characters, and never after a line `goesOn` names, nor, where `opensSentence` is given, before a line that does not
 * open a sentence; what is left at the section's end joins the passage before it.
 */
export function verseUnits(lines, { min = MIN, goesOn = [], opensSentence = () => true } = {}) {
  const passages = [];
  let run = [];
  let depth = 0;
  lines.forEach((line, i) => {
    run.push(line);
    depth = quoteDepth(line, depth);
    const text = run.join("\n");
    const next = lines[i + 1];
    const ends = endsComplete(line, "de") && !/:\s*$/.test(line) && !goesOn.includes(line);
    if (next !== undefined && depth === 0 && text.length >= min && ends && opensSentence(next)) {
      passages.push(text);
      run = [];
    }
  });
  if (run.length) {
    if (passages.length && run.join("\n").length < min) passages[passages.length - 1] += `\n${run.join("\n")}`;
    else passages.push(run.join("\n"));
  }
  return passages;
}

/** Throws unless each of `list` is a line of `sections` (so that a list of lines does not outlive its reason). */
export function checkLines(sections, list, what) {
  const lines = new Set(sections.flatMap((section) => section.lines));
  const missing = list.filter((line) => !lines.has(line));
  if (missing.length) throw new Error(`${what}: not a line of the text: ${missing.map((line) => JSON.stringify(line)).join(", ")}`);
}

/** The poem's sections, read from the Gutenberg file's text (after gutenbergText), the GOES_ON lines checked. */
export function readMaxUndMoritz(text) {
  const sections = readVerse(applyCorrections(text, CORRECTIONS, ID), { what: ID, headings: HEADINGS });
  checkLines(sections, GOES_ON, ID);
  return sections;
}

/** The units of the poem: each section's passages (verseUnits), cited by the section's heading. */
export const maxUndMoritzUnits = (text) =>
  readMaxUndMoritz(text).flatMap(({ label, lines }) => verseUnits(lines, { goesOn: GOES_ON }).map((passage) => ({ section: label, text: passage })));

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Max and Moritz",
  language: "de",
  author: "Wilhelm Busch",
  category: "fairy-tales-kids",
  yearLabel: "1865",
  description:
    "Die sieben Streiche der bösen Buben Max und Moritz an der Witwe Bolte, dem Schneider Böck, dem Lehrer Lämpel, dem Onkel Fritz und dem Bäcker, bis sie dem Bauern Mecke in die Hände fallen und in der Mühle zu Schrot gemahlen werden.",
  // Lines of verse stay on lines of their own when a review joins two passages.
  joiner: "\n",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text) => {
        const units = maxUndMoritzUnits(text);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
