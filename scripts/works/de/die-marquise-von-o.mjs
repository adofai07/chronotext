// Die Marquise von O...., Heinrich von Kleist (1777–1811): "Die Marquise von O.... (Nach einer wahren Begebenheit,
// deren Schauplatz vom Norden nach dem Süden verlegt worden.)", first printed in the Phöbus (Dresden, 1808, second
// number) and, revised, in the first volume of Kleist's Erzählungen (Berlin: Realschulbuchhandlung, 1810), pp. 216–306,
// his final text.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text "Die Marquise von O..."
// (textgrid:r0zb.0), fetched once from TextGrid's public tgcrud endpoint and pinned by SHA-256 (_textgrid.mjs). Its
// header names the printing it was keyed from: Heinrich von Kleist, Werke und Briefe in vier Bänden, edited by
// Siegfried Streller with Peter Goldammer, Wolfgang Barthel, Anita Golz and Rudolf Loch, Band 3, Berlin and Weimar:
// Aufbau, 1978, the text of the 1810 book in modernised spelling. Edition: as for Michael Kohlhaas
// (michael-kohlhaas.mjs): no transcription of an old printing exists, the old printings are in Fraktur, and the 1978
// edition, an edition of the author's text published before 2002, may be the source (editionCheck); its markup is CC BY
// 3.0 DE, credited (`credit`), the text itself in the public domain.
//
// Measured against the scan: as for Michael Kohlhaas, the keyed text was collated word by word and mark by mark with
// Gutenberg's #6645 (Projekt Gutenberg-DE's text, a witness only), every difference read against the MDZ's OCR of the
// 1810 print (bsb00013537) and, where the OCR did not settle it, on the page images. The keyed text departs from the
// print in 10 places in about 14,700 words, about 0.7 in 1,000, each put right (ERRATA): three words the 1978 printing
// broke at a line's end, keyed with a blank ("so gleich", "nieder ging", "hier über"), "Armee" for "Arme", "Grat" for
// "Graf", the print's colons, commas and full stops keyed otherwise or dropped, and a figure keyed with a blank. Five
// pages drawn at random (pp. 233, 260, 262, 283, 297; about 800 words) read word by word and mark by mark showed no
// other departure. Read as the 1978 edition gives them, and kept: its modern spelling ("Commendant", which it sets
// throughout where the print's first pages have "Kommandant", "Knien", "imstande"), and its "o!" set as "oh!". The
// print's "sie habe wissentlich empfangen" (p. 262), which some editions emend, stays, as the edition has it.
//
// Cleaning: as for Michael Kohlhaas (printedMarks there): Directmedia's additions go; the edition's spelling and
// punctuation stay, and the dots that stand for the names the story withholds ("In M...", "Graf F...") as keyed; its
// marks are set as the print sets them, »…« as „…“, the dash as the long dash, the apostrophe as the curved one.
//
// Left out: the title over the story, and nothing of the story. The 1978 edition prints the subtitle under the title,
// which the keyed text leaves out; neither is part of the passages.
//
// Sections: the story has no parts of its own, so its passages are cited by the stage of the story they fall in, the
// passages divided into five equal runs: Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (byStage in
// der-untertan.mjs). The print parts no scenes.
//
// Passages: grouped by storyWork (michael-kohlhaas.mjs), which groups with storyUnits (bunte-steine.mjs). Two blanks
// after a withheld name or date are kept from a cut (KEEP_BLANKS), where a capital or a figure goes on the sentence
// ("bis der ... Krieg", "am 3ten ... 11 Uhr").

import { textgridData } from "./_textgrid.mjs";
import { storyWork } from "./michael-kohlhaas.mjs";

const ID = "die-marquise-von-o";

/** The keyed text in the TextGrid Repository, and the SHA-256 of its TEI as served. */
export const TEXTGRID = { uri: "textgrid:r0zb.0", sha256: "9a4425c75c9b82e0844d676ac1e5e498d8a5b4af5270559d11b3a1318874dcfc" };
/** The heading the keyed text sets over the story. */
export const HEADINGS = ["Die Marquise von O..."];
/** The blanks no passage may be cut at: after the dots of a withheld name or date, before the sentence goes on. */
export const KEEP_BLANKS = [
  ["bis der ...", "Krieg plötzlich"],
  ["am 3ten ...", "11 Uhr morgens"],
];
/** The keyed text's marks set as the print sets them (printedMarks), as often as the text has each. */
const EXPECTED = { quotes: 6, dashes: 79, apostrophes: 1 };

/**
 * Errata, [as keyed (with the print's marks), as the 1810 print has it], each read on the page images of the scan;
 * page numbers are the print's.
 */
export const ERRATA = [
  // Words the 1978 printing broke at a line's end, keyed with a blank.
  ["Der Commendant sprang so gleich selbst auf", "Der Commendant sprang sogleich selbst auf"], // p. 229
  ["der Vater auf und nieder ging, ob sie", "der Vater auf und niederging, ob sie"], // p. 242
  ["sich einer andern hier über zu erklären", "sich einer andern hierüber zu erklären"], // p. 286
  // Misread words.
  ["und schlug die Armee um sie", "und schlug die Arme um sie"], // p. 287
  ["stehn Sie auf, Herr Grat stehn Sie auf!", "stehn Sie auf, Herr Graf, stehn Sie auf!"], // p. 300
  // The print's marks, keyed otherwise or dropped.
  ["wollte etwas sagen, doch er, indem er", "wollte etwas sagen: doch er, indem er"], // p. 249
  ["für so gut, wie abgemacht; als sich", "für so gut, wie abgemacht: als sich"], // p. 251
  ["schätzenswürdig erschien; für Gründe haben", "schätzenswürdig erschien, für Gründe haben"], // p. 255
  ["und sei wieder gut Aber die Kugel", "und sei wieder gut. Aber die Kugel"], // p. 280
  ["eine Schenkung von 20 000 Rubel", "eine Schenkung von 20000 Rubel"], // p. 305
];

export default {
  id: ID,
  title: "Die Marquise von O....",
  englishTitle: "The Marquise of O",
  language: "de",
  author: "Heinrich von Kleist",
  category: "novels",
  yearLabel: "1810",
  description:
    "Eine verwitwete Marquise in Oberitalien, die ohne ihr Wissen schwanger geworden ist, wird von ihren Eltern verstoßen und fordert in den Zeitungen den Vater ihres Kindes auf, sich zu melden, bis sich der russische Graf, der sie bei der Erstürmung der Zitadelle vor seinen Soldaten gerettet hat, als dieser zu erkennen gibt.",
  credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:r0zb.0" },
  books: [
    {
      title: "Die Marquise von O....",
      load: () => textgridData(TEXTGRID.uri, { sha256: TEXTGRID.sha256 }),
      units: (tei, helpers) => {
        const units = storyWork(tei, helpers, { what: ID, headings: HEADINGS, errata: ERRATA, expected: EXPECTED, keep: KEEP_BLANKS });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
