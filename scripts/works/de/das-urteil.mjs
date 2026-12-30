// Das Urteil. Eine Geschichte, Franz Kafka (1883–1924): the story written in the night of 22 to 23 September 1912, first
// printed in Max Brod's yearbook Arkadia (Leipzig: Kurt Wolff, 1913), given here as the book of 1916.
//
// Source: Project Gutenberg #21593 (released 24 May 2007; Jana Srna, Alexander Bauer and the Online Distributed
// Proofreading Team, from page images of the Österreichische Nationalbibliothek), the file the build's fetchText caches
// as .cache/gutenberg/21593.txt from the mirror gutenberg.pglaf.org, pinned by its SHA-256 (SHA256; gutenbergText in
// scripts/lib/sources/gutenberg.mjs). Its title page and colophon read "Leipzig / Kurt Wolff Verlag / 1916 … Gedruckt
// bei E. Haberland in Leipzig-R. September 1916 als vierunddreißigster Band der Bücherei »Der jüngste Tag«". Edition: the
// story's first printing as a book of its own, the version closer to Kafka's final text, with his changes to the Arkadia
// text ("Was wollte man" for "Was sollte man", "„Er wird also gar nicht zu unserer Hochzeit kommen“" for "„Da wird er
// …“", "„Nach Petersburg?“" for "„Wieso nach Petersburg?“", "hinabfallen" for "hinfallen"); public domain at home (Kafka
// died in 1924) and in the US (published in 1913 and 1916).
//
// The transcription was measured against the print. It was collated word by word and mark by mark with de.wikisource's
// transcription of the Arkadia text ("Das Urteil", revision 2572967, its 13 scan pages validated), and each of the 15
// places where the two differ was read on the ÖNB's scan of the book of 1916 (ANNO-Buch 315): at every one the print of
// 1916 reads as this transcription does, so its differences from 1913 are the book's. No departure from the print was
// found, and the text needs no caution.
//
// Cleaning (printTypography in der-prozess.mjs): the transcription sets the print's quotation marks „…“ as »…« (read on
// the scan: „Er wird also gar nicht zu unserer Hochzeit kommen,“ sagte sie, p. 11), and they are set back; its "--" is
// the print's long dash (—), and its straight apostrophe the curved one ("hör’"). The print's spelling and punctuation
// stay ("Rußland", "zum letztenmal", "„Eigentlich kränkt es mich doch“, hielt er").
//
// Kept: Kafka's dedication, "FÜR F." (to Felice Bauer), which the print sets in capitals on a page of its own before the
// story: it is the first line of the first passage. Left out: the title page and its back, the printer's lines and the
// publisher's list of Kafka's books after the story.
//
// Sections: the story has no parts of its own and is short (about 4,100 words), so it is a short tale (SHORT_TALES in
// src/data/books.test.ts), its passages cited by the stage of the story they fall in, divided into five equal runs:
// Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (byStage in der-prozess.mjs). It is grouped at the usual size, as
// Lenz is. The print parts no scenes.
//
// Passages: grouped with novelUnits (effi-briest.mjs: groupBlocks, which cuts a sentence longer than a card at its
// clauses, joins a fragment too short for a passage to a neighbour, closes and reopens a quotation a passage cuts and
// reads every passage back against the text, so that nothing is left out).

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { byStage, readTranscription } from "./der-prozess.mjs";
import { novelUnits } from "./effi-briest.mjs";

const ID = "das-urteil";
export const GUTENBERG = 21593;
export const SHA256 = "b3008178a0e5e8948c68fdb1f7bddf6d3e5d59d715ebd3b4698be40e76dc4cf3";
/** The dedication, a line of its own before the story. */
export const DEDICATION = "FÜR F.";
/** The typography the transcription keys otherwise than the print (printTypography). */
const EXPECTED = { dashes: 22, guillemets: 132, apostrophes: 1 };
/** Errata, [as transcribed (the print's marks set), as printed]: none was found. */
export const ERRATA = [];

/** The story as one section's scenes (readTranscription in der-prozess.mjs). */
export function readUrteil(text) {
  return readTranscription(text, {
    what: ID,
    from: DEDICATION,
    until: "Von demselben Verfasser erschien ferner:",
    sections: [{ heading: [], label: "Das Urteil" }],
    lines: [DEDICATION],
    typography: { dash: "—", quotes: "low" },
    expected: EXPECTED,
    errata: ERRATA,
  });
}

export default {
  id: ID,
  title: "Das Urteil",
  englishTitle: "The Judgment",
  language: "de",
  author: "Franz Kafka",
  category: "novels",
  yearLabel: "1913",
  description:
    "Der junge Kaufmann Georg Bendemann hat seinem Jugendfreund in Petersburg endlich von seiner Verlobung geschrieben, gerät darüber mit seinem alten Vater in Streit und wird von ihm zum Tode des Ertrinkens verurteilt, worauf er sich von der Brücke in den Fluss fallen lässt.",
  books: [
    {
      title: "Das Urteil",
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = byStage(novelUnits(readUrteil(text), helpers, ID));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
