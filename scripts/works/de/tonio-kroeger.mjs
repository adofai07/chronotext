// Tonio Kröger, Thomas Mann (1875–1955): the novella as S. Fischer printed it in its illustrated edition, Berlin 1921,
// "23. bis 33. Auflage", with drawings by Erich M. Simon (first issued 1913/14; printed by the Spamersche
// Buchdruckerei, Leipzig). It first appeared in the Neue Deutsche Rundschau in February 1903 and in the same year in
// Mann's collection "Tristan. Sechs Novellen".
//
// Source: Project Gutenberg #38692 (released 2012, produced by Jana Srna from the page images of that printing), the
// file the build fetches from Gutenberg's mirror (cache/epub/38692/pg38692.txt) and caches as
// .cache/gutenberg/38692.txt, pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). Edition: an
// old printing of Mann's settled text, which Gutenberg's other transcription (#23313, proofread by the Distributed
// Proofreaders) gives only in a school printing of 1964, in modernised spelling. The transcriber kept the print's
// spelling and punctuation and mended its obvious misprints, which she lists at the end. Checked: the two
// transcriptions, collated word by word, differ in 121 places; the 26 that are not a matter of spelling, capitals or
// words written apart, among them "schwarzen"/"kurzen" Bändern, "keineswegs"/"keines Weges" (twice),
// "süblimen"/"sublimen", "überspielt"/"überspült", "kreisend"/"kreischend", "beidem"/"beiden" and "der Art"/"der Art
// und Bildung", were read on S. Fischer's printing of 1926 in the same series (archive.org toniokrger00mann), printed
// from the same setting as this one: its pages begin and end where this transcription's page numbers put them. All 26
// read there as this transcription has them; the other differences are the school printing's spelling. Mann died in
// 1955: the novella is public domain in Germany from 2026, and in the US, published in 1903.
//
// Cleaning, typography only (`printed` in buddenbrooks.mjs, the reader shared with Mann's other works): the
// transcriber's marks for the print's letter-spaced words (=…=) and its words in Antiqua (_…_, the English and French)
// go; her "--" is the print's dash (—), her straight apostrophe the curved one (’), and the no-break space she sets
// before "..." and "--" a space. The print quotes in „…“, and in ‚…‘ inside them, which she keys as »…« and ›…‹: the
// printing of 1926 sets „…“ and ‚…‘ on the same pages, so they are set back (MARKS).
//
// Left out: the transcriber's notes, the title page and its back, the illustrations and the captions under two of them
// ("MONSIEUR FRANÇOIS KNAAK", "NACH DAENEMARK"), the "FINIS" drawing, the publisher's pages after the novella
// (the list of Mann's works, the press notices, "Fischers illustrierte Bücher") and the list of the transcriber's
// corrections.
//
// Sections: the nine numbered parts, "1" to "9", as the print numbers them ("1." … "9."). The print sets no scene
// break inside a part.
//
// Passages: each part grouped with mannUnits (buddenbrooks.mjs: groupBlocks, which cuts a sentence longer than a card
// at its clauses, after a comma where no ; or : will do, joins a fragment too short for a passage to a neighbour,
// closes and reopens a quotation a passage cuts, and reads every passage back against the text, so that nothing is left
// out).

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { mannUnits, readGutenberg } from "./buddenbrooks.mjs";

const ID = "tonio-kroeger";
export const GUTENBERG = 38692;
export const SHA256 = "492ef9f7ec3348294200ba3ff32974f34fde7ab44ddf9e28a7955c65d72f49b4";

/** The parts' labels, "1" … "9". */
export const LABELS = Array.from({ length: 9 }, (_, i) => String(i + 1));

/** The print's quotation marks, which the transcription keys as guillemets (see the header). */
export const MARKS = { "»": "„", "«": "“", "›": "‚", "‹": "‘" };

/** The novella as sections [{ label, book, scenes }] (readGutenberg), from the Gutenberg file's text. */
export const readNovella = (text) =>
  readGutenberg(text, {
    what: ID,
    headings: LABELS.map((label) => ({ lines: [`${label}.`], label })),
    end: "[Illustration: FINIS]",
    illustrations: 15,
    typography: { marks: MARKS },
  });

export default {
  id: ID,
  title: "Tonio Kröger",
  englishTitle: "Tonio Kröger",
  language: "de",
  author: "Thomas Mann",
  category: "novels",
  yearLabel: "1903",
  description:
    "Der Konsulssohn Tonio Kröger liebt als Schüler den blonden Hans Hansen und die blonde Inge Holm, wird in München ein gefeierter Dichter, der sich zwischen Kunst und bürgerlichem Leben fremd fühlt, und sieht auf einer Reise nach Dänemark die beiden bei einem Tanzabend wieder, ohne sie anzusprechen.",
  books: [
    {
      title: "Tonio Kröger",
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = mannUnits(readNovella(text), helpers, { what: ID, style: "low" });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
