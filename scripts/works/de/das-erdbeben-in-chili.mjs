// Das Erdbeben in Chili, Heinrich von Kleist (1777–1811): the story, first printed as "Jeronimo und Josephe. Eine
// Scene aus dem Erdbeben zu Chili, vom Jahr 1647" in Cotta's Morgenblatt für gebildete Stände (Stuttgart, September
// 1807) and, retitled, in the first volume of Kleist's Erzählungen (Berlin: Realschulbuchhandlung, 1810), pp. 307–342,
// his final text.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text "Das Erdbeben in Chili"
// (textgrid:r0tx.0), fetched once from TextGrid's public tgcrud endpoint and pinned by SHA-256 (_textgrid.mjs). Its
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
// print in 6 places in about 5,400 words, about 1.1 in 1,000, each put right (ERRATA): three words the 1978 printing
// broke at a line's end, keyed with a blank ("Beschei denheit", "Nach richt", "über gab"), "in den Füßen" for "an den
// Füßen", "Arm" for "Armen", and a colon dropped. Three pages drawn at random (pp. 310, 327, 337; about 440 words) read
// word by word and mark by mark showed no other departure. Read as the 1978 edition gives them, and kept: its modern
// spelling ("Fittich", "schrien", "hierhergeführt", "sie ist's"), and its emendations of the print's slips, "so
// antwortete dieser" for the print's "antworte" and "und: er ist Jeronimo Rugera! eine andere" for the print's "und er
// ist Jeronimo Rugera; eine andere", in the pattern of the cries around it (p. 337).
//
// Cleaning: as for Michael Kohlhaas (printedMarks there): Directmedia's additions go; the edition's spelling and
// punctuation stay; its marks are set as the print sets them, »…« as „…“, the dash as the long dash, the apostrophe as
// the curved one.
//
// Left out: the title over the story, and nothing of the story.
//
// Sections: the story has no parts of its own and is short (about 5,400 words), so it is a short tale (SHORT_TALES in
// src/data/books.test.ts), its passages cited by the stage of the story they fall in, divided into five equal runs:
// Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (byStage in der-untertan.mjs). It is grouped at the usual size, as
// Lenz is. The print parts no scenes: the story is three paragraphs.
//
// Passages: grouped by storyWork (michael-kohlhaas.mjs), which groups with storyUnits (bunte-steine.mjs).

import { textgridData } from "./_textgrid.mjs";
import { storyWork } from "./michael-kohlhaas.mjs";

const ID = "das-erdbeben-in-chili";

/** The keyed text in the TextGrid Repository, and the SHA-256 of its TEI as served. */
export const TEXTGRID = { uri: "textgrid:r0tx.0", sha256: "24968efd9d0496beb34b860b5988061eadfd7446a2d1bce6743719600eb21b02" };
/** The heading the keyed text sets over the story. */
export const HEADINGS = ["Das Erdbeben in Chili"];
/** The keyed text's marks set as the print sets them (printedMarks), as often as the text has each. */
const EXPECTED = { quotes: 10, dashes: 6, apostrophes: 3 };

/**
 * Errata, [as keyed (with the print's marks), as the 1810 print has it], each read on the page images of the scan;
 * page numbers are the print's.
 */
export const ERRATA = [
  // Words the 1978 printing broke at a line's end, keyed with a blank.
  ["und sie mit Beschei denheit fragte", "und sie mit Bescheidenheit fragte"], // p. 322
  ["als sich schon die Nach richt verbreitete", "als sich schon die Nachricht verbreitete"], // p. 329
  ["allen Fürsten der Hölle über gab!", "allen Fürsten der Hölle übergab!"], // p. 335
  // Misread words.
  ["welche schwer in den Füßen verwundet", "welche schwer an den Füßen verwundet"], // p. 323
  ["indem sie an Jeronimos Arm zuckte", "indem sie an Jeronimos Armen zuckte"], // p. 335
  // The print's colon, dropped.
  ["sie ist’s! und bringt sie zu Tode!", "sie ist’s! und: bringt sie zu Tode!"], // p. 338
];

export default {
  id: ID,
  title: "Das Erdbeben in Chili",
  englishTitle: "The Earthquake in Chile",
  language: "de",
  author: "Heinrich von Kleist",
  category: "novels",
  yearLabel: "1810",
  description:
    "Das große Erdbeben von 1647 rettet in St. Jago den Hauslehrer Jeronimo vor dem Strick und die Novizin Josephe vor dem Richtschwert, doch als die Liebenden mit ihrem Kind zum Dankgottesdienst in die Kirche gehen, erschlägt sie die vom Prediger aufgehetzte Menge.",
  credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:r0tx.0" },
  books: [
    {
      title: "Das Erdbeben in Chili",
      load: () => textgridData(TEXTGRID.uri, { sha256: TEXTGRID.sha256 }),
      units: (tei, helpers) => {
        const units = storyWork(tei, helpers, { what: ID, headings: HEADINGS, errata: ERRATA, expected: EXPECTED });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
