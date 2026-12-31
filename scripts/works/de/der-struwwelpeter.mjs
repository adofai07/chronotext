// Der Struwwelpeter oder lustige Geschichten und drollige Bilder für Kinder von 3–6 Jahren, Heinrich Hoffmann
// (1809–1894): the picture book first published in Frankfurt in 1845 ("Lustige Geschichten und drollige Bilder"),
// here in its final text of ten pieces, the Vorspruch, Struwwelpeter and the nine stories from the bad Friederich to
// the flying Robert, in the 564th printing ("564. Auflage", Frankfurt am Main: Rütten & Loening, "Originalausgabe").
//
// Source: Project Gutenberg #24571 (released 11 February 2008, updated 3 August 2025), produced by Anca Sabine
// Dumitrescu, La Monte H.P. Yarroll, Thorsten Kontowski, Irma Spehar, Markus Brenner and the Online Distributed
// Proofreading Team from that printing, read from the file the build's fetchText caches as .cache/gutenberg/24571.txt
// (from the mirror gutenberg.pglaf.org) and pinned by its SHA-256 (SHA256; gutenbergText in
// scripts/lib/sources/gutenberg.mjs). The whole text was read against the scan of the 585th printing of the same
// Originalausgabe (Rütten & Loening, 1929; archive.org bc.wbp.lodz.pl.Der_Struwwelpeter_11562MKD_9076, a copy of the
// Wojewódzka Biblioteka Publiczna in Łódź): archive.org's reading of the scan aligned with the transcription word by
// word and mark by mark, and every difference looked at on the page images. Six places depart from the print, each
// where the 400th printing (1917, de.wikisource's transcription) sets the word or mark as the 1929 one does (its
// "Pauz! Perdauz!" has the "!" of "Bauz! perdauz!"): "wir bös" for "wie bös"
// (the Gutenberg file's HTML has "wie"), "armen Eltern! wo?" for "Eltern? wo?", "beim Rock und West" for "bei Rock",
// "Bauz, perdauz!" for "Bauz! perdauz!", "nun steht der triefend naß" for "er", and "durchsaust" without its comma:
// they are put right (ERRATA), as errata are; 6 in some 1,950 words. Where the two printings part from each other and
// the transcription goes with one of them (the comma of "Am nächsten Tag, – ja", which the 1917 printing has too), it
// stays.
//
// Cleaning: the transcription's marks for letter-spaced words go (_…_: "_Friederich_", "_nächsten_"); its dashes are
// the print's short ones (–, read on the scan), and its »…« and curved apostrophes the print's. The print's spelling
// and punctuation stay ("Garstger", "Arzenei", "Hanns", "Kaffeetaß", the lines it opens in lower case where a
// sentence runs on).
//
// Left out: Hoffmann's essay "Wie der Struwwelpeter entstand" (from the Gartenlaube of 1871), which this printing sets
// before the book and which is no part of it; the title page and the title over the Vorspruch; the publisher's imprint
// drawn into the Vorspruch's picture ("Literarische Anstalt. Frankfurt a. M."); the illustrations; the publisher's
// list of its other picture books and the printer's line at the end. Nothing of the verses is left out.
//
// Sections: the book comes to some 1,950 words in 322 short lines, too few for the 100 passages of more than 105
// characters (as a median) a short work needs (SHORT_WORKS in src/data/books.test.ts), so it is a short tale
// (SHORT_TALES), cited by the five stages of the whole: Anfang, Erster Teil, Mitte, Letzter Teil, Schluss
// (TALE_STAGES.de in scripts/lib/corpus-rules.mjs), each a fifth of the passages in order (byStage, der-untertan.mjs).
// The pieces' titles ("Die Geschichte vom bösen Friederich" …) are headings and no part of the text.
//
// Passages: each piece's lines grouped by verseUnits (max-und-moritz.mjs): a passage ends on a line that ends a
// sentence or a clause, outside a quotation, once it holds at least MIN characters, and only where the next line opens
// a sentence with a capital (Hoffmann opens a line in lower case where a sentence runs on, "kommt zu ihnen das
// Christkind;"), so that a passage is mostly two couplets. Every line keeps a line of its own (the work's joiner is
// "\n"). Each piece after the first opens after a hard break (`breakBefore`), so that no review joins the end of one
// story to the start of the next: Struwwelpeter too, which the transcription parts from the Vorspruch by the imprint
// alone.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { byStage } from "./der-untertan.mjs";
import { applyCorrections, checkLines, verseUnits } from "./max-und-moritz.mjs";

const ID = "der-struwwelpeter";
const TITLE = "Der Struwwelpeter";
export const GUTENBERG = 24571;
export const SHA256 = "4e9c8c4a0d21435af0207adc7f0cffdd3a4ebc0696526eb572f5639f77c08672";

/** The first line of the book's verses, and the line after its last. */
export const START = "Wenn die Kinder artig sind,";
export const END = "Die andern Bilderbücher";
/** The nine stories' titles, as the transcription sets them over each; the Vorspruch and Struwwelpeter have none. */
export const TITLES = [
  "Die Geschichte vom bösen Friederich",
  "Die gar traurige Geschichte mit dem Feuerzeug",
  "Die Geschichte von den schwarzen Buben",
  "Die Geschichte vom wilden Jäger",
  "Die Geschichte vom Daumenlutscher",
  "Die Geschichte vom Suppen-Kaspar",
  "Die Geschichte vom Zappel-Philipp",
  "Die Geschichte vom Hanns Guck-in-die-Luft",
  "Die Geschichte vom fliegenden Robert",
];
/** The publisher's imprint the transcription sets under the Vorspruch, drawn into its picture (left out). */
export const IMPRINT = "Literarische Anstalt. Frankfurt a. M.";

/** Where the transcription departs from the print (see the header): [as transcribed, as printed]. */
export const ERRATA = [
  ["Und höre nur, wir bös er war:", "Und höre nur, wie bös er war:"],
  ["wo sind die armen Eltern! wo?«", "wo sind die armen Eltern? wo?«"],
  ["beim Arm, beim Kopf, beim Rock und West", "beim Arm, beim Kopf, bei Rock und West"],
  ["Bauz, perdauz! – da liegen zwei,", "Bauz! perdauz! – da liegen zwei,"],
  ["Seht! nun steht der triefend naß!", "Seht! nun steht er triefend naß!"],
  ["wenn der Sturm das Feld durchsaust\n", "wenn der Sturm das Feld durchsaust,\n"],
];

/** The fewest characters a passage holds before it may end (see the header). */
export const MIN = 60;

/** A line that opens a sentence: a capital, behind any opening mark (Hoffmann's lines run on in lower case). */
export const opensSentence = (line) => /^[»(–]?\s?\p{Lu}/u.test(line);

/**
 * The book's pieces [{ label, lines }] from the Gutenberg file's text (after gutenbergText): the Vorspruch and
 * Struwwelpeter under the book's title, parted by the imprint, then each story under its own, the errata put right,
 * the imprint, the illustrations and the marks for letter-spaced words left out.
 */
export function readStruwwelpeter(text) {
  const fixed = applyCorrections(text.replace(/\r\n?/g, "\n"), ERRATA, ID);
  const from = fixed.indexOf(START);
  const to = fixed.indexOf(END, from);
  if (from < 0 || to < 0) throw new Error(`${ID}: the verses' bounds not found`);
  const pieces = [{ label: TITLE, lines: [] }];
  let imprint = 0;
  for (const raw of fixed.slice(from, to).split("\n")) {
    const line = raw.trim();
    if (!line || /^\[Illustration[^\]]*\]$/.test(line)) continue;
    // The imprint ends the Vorspruch: Struwwelpeter is a piece of its own after it.
    if (line === IMPRINT) {
      imprint++;
      pieces.push({ label: TITLE, lines: [] });
      continue;
    }
    if (TITLES.includes(line)) {
      if (line !== TITLES[pieces.length - 2]) throw new Error(`${ID}: "${line}" out of order`);
      pieces.push({ label: line, lines: [] });
      continue;
    }
    const clean = line.replaceAll("_", "");
    if (/[[\]{}<>|*=']|--|—/.test(clean)) throw new Error(`${ID}: markup left in "${clean}"`);
    pieces.at(-1).lines.push(clean);
  }
  if (pieces.length !== TITLES.length + 2 || imprint !== 1) throw new Error(`${ID}: ${pieces.length} pieces, ${imprint} imprints`);
  checkLines(pieces, ERRATA.map(([, printed]) => printed.trim()), ID);
  return pieces;
}

/** The book's units: each piece's passages (verseUnits), a hard break before each piece after the first, by stage. */
export const struwwelpeterUnits = (text) =>
  byStage(
    readStruwwelpeter(text).flatMap(({ lines }, p) =>
      verseUnits(lines, { min: MIN, opensSentence }).map((passage, k) => ({ text: passage, ...(p > 0 && k === 0 ? { breakBefore: true } : {}) })),
    ),
  );

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Struwwelpeter (Shock-Headed Peter)",
  language: "de",
  author: "Heinrich Hoffmann",
  category: "fairy-tales-kids",
  yearLabel: "1845",
  description:
    "Vom Struwwelpeter mit den langen Nägeln über den bösen Friederich, Paulinchen und das Feuerzeug, den Daumenlutscher und den Suppen-Kaspar bis zum Zappel-Philipp, Hanns Guck-in-die-Luft und dem fliegenden Robert: die gereimten Geschichten von Kindern, die nicht hören wollen.",
  // Lines of verse stay on lines of their own when a review joins two passages.
  joiner: "\n",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text) => {
        const units = struwwelpeterUnits(text);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
