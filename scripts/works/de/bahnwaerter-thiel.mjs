// Bahnwärter Thiel, Gerhart Hauptmann (1862–1946): the novella of the lineman in the pine forest of the Mark, first
// printed in Die Gesellschaft (October 1888) and as a book with Der Apostel (S. Fischer, 1892), given here in a later
// printing of the book.
//
// Source: Project Gutenberg #29376 (released 11 July 2009; Jana Srna, Norbert H. Langkau and the Online Distributed
// Proofreading Team), the file the build's fetchText caches as .cache/gutenberg/29376.txt from the mirror
// gutenberg.pglaf.org, pinned by its SHA-256 (SHA256; gutenbergText in scripts/lib/sources/gutenberg.mjs). Its title page
// reads "Fischers Bibliothek zeitgenössischer Romane / Bahnwärter Thiel / von Gerhart Hauptmann / S. Fischer, Verlag,
// Berlin", undated; the publisher's lists at its end run to the thirteenth of the wartime pamphlets "Sammlung von
// Schriften zur Zeitgeschichte" (1914–1915), so it was printed about 1915 or later. Edition: the story's later text, in
// the spelling of 1901 ("tun", "Tür", "gibt") and with the changes it makes to the first book edition of 1892 ("Sie
// durchzuwalken war Thiel trotz seiner sehnigen Arme nicht der Mann" for "Davon aber war Thiel … weit entfernt", "jedoch
// vergebens" for "leider ohne Erfolg"), closer to Hauptmann's final text than the first; public domain at home
// (Hauptmann died in 1946) and in the US (published in 1888 and 1892).
//
// No scan of this printing could be reached through the channels the corpus uses, so the transcription could not be read
// against its print. It was collated word by word with the Deutsches Textarchiv's double-keyed text of the first book
// edition (hauptmann_bahnwaerter_1892, its core corpus's Belletristik ZIP of 10 February 2026): they differ at about 270
// places, the later spelling and capitals ("tun", "Tür", a capital after a colon or an exclamation mark) and the changes
// above, and none of them looks like a slip of this transcription. The transcribers list four corrections of what they
// took for misprints. At three of them the print of 1892 reads as this print did, so they are no misprints, and the
// changes are undone (ERRATA): "»Ein fruchtbares Wetter,« dachte Thiel" (the damp weather, good for growing things, which
// they made "furchtbares"), "spiegelten die trübe Natur noch trüber wieder" (the period's spelling, which they made
// "wider") and "Tobiaschen" (which they made "Tobiäschen", as the story spells the name elsewhere). The fourth,
// "Charité" for "Charite", restores the accent the print of 1892 has, and is kept.
//
// Cleaning (printTypography in der-prozess.mjs): the transcription's "--" is the dash, set as the long dash (—); its
// quotation marks »…« stay as transcribed, since the print's cannot be read; its straight apostrophes are the curved one
// ("gibt’s"). The story has no letter-spaced words (the transcription's underscores mark two in Der Apostel). The spelling
// and punctuation stay ("Kossätenhofes", "heilge", "Paß auf ...").
//
// Left out: the transcribers' note and list of corrections, the title page, the contents, the story's title over its
// text, "Der Apostel" (the other story of the volume) and the publisher's lists. Nothing of the story is left out.
//
// Sections: the three parts, which the print heads "1" to "3", labelled so, as the corpus labels a bare number. The print
// parts two scenes in the third part with a row of asterisks, before Thiel's waking at his post after the express has
// passed ("»Minna,« flüsterte der Wärter") and before the Silesian express is announced ("Der schlesische Schnellzug war
// gemeldet"): the passage after each opens after a hard break (`breakBefore`), which no merge crosses.
//
// Passages: each part grouped with guillemetUnits (der-prozess.mjs: groupBlocks, which cuts a sentence longer than a card
// at its clauses, after a comma where no ; or : will do, joins a fragment too short for a passage to a neighbour, closes
// and reopens a quotation in »…« a passage cuts and reads every passage back against the text, so that nothing is left
// out).

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { guillemetUnits, readTranscription } from "./der-prozess.mjs";

const ID = "bahnwaerter-thiel";
export const GUTENBERG = 29376;
export const SHA256 = "6d3e9aeace41c92bb0723650b1dff4abeddae5fa03ea7dd016c42ff91536c712";
/** The three parts: their headings as printed, which are their labels. */
export const PARTS = ["1", "2", "3"].map((n) => ({ heading: [n], label: n }));
/** The typography the transcription keys otherwise than the print (printTypography). */
const EXPECTED = { dashes: 71, apostrophes: 2 };
/**
 * Errata, [as transcribed, as printed]: the transcribers' corrections the print of 1892 does not support, undone (see
 * the header).
 */
export const ERRATA = [
  ["die Straße, wo er Tobiäschen sogleich aufgriff,", "die Straße, wo er Tobiaschen sogleich aufgriff,"],
  ["spiegelten die trübe Natur noch trüber wider.", "spiegelten die trübe Natur noch trüber wieder."],
  ["»Ein furchtbares Wetter,« dachte Thiel,", "»Ein fruchtbares Wetter,« dachte Thiel,"],
];

/** The story as sections [{ label, scenes }] (readTranscription in der-prozess.mjs). */
export function readThiel(text) {
  return readTranscription(text, {
    what: ID,
    from: "1",
    until: "Der Apostel",
    sections: PARTS,
    breaks: 2,
    typography: { dash: "—", quotes: "reversed" },
    expected: EXPECTED,
    errata: ERRATA,
  });
}

export default {
  id: ID,
  title: "Bahnwärter Thiel",
  englishTitle: "Lineman Thiel",
  language: "de",
  author: "Gerhart Hauptmann",
  category: "novels",
  // The book's year, as for a novel printed in a periodical first: Die Gesellschaft, October 1888; the book, with Der
  // Apostel, S. Fischer, 1892.
  yearLabel: "1892",
  description:
    "Der Bahnwärter Thiel, der in seinem Wärterhäuschen im märkischen Kiefernforst das Andenken seiner toten ersten Frau Minna pflegt, sieht zu, wie seine zweite Frau Lene seinen Sohn Tobias quält, bis der Junge vom Schnellzug erfasst wird und Thiel im Wahnsinn Lene und ihr Kind erschlägt.",
  books: [
    {
      title: "Bahnwärter Thiel",
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = guillemetUnits(readThiel(text), helpers, ID);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
