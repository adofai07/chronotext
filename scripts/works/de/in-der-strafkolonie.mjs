// In der Strafkolonie, Franz Kafka (1883–1924): the story written in October 1914, first published by Kurt Wolff in
// 1919, the only edition in Kafka's lifetime.
//
// Source: Project Gutenberg #25791 (released 14 June 2008; Jana Srna and the Online Distributed Proofreading Team), the
// file the build's fetchText caches as .cache/gutenberg/25791.txt from the mirror gutenberg.pglaf.org, pinned by its
// SHA-256 (SHA256; gutenbergText in scripts/lib/sources/gutenberg.mjs). Its title page and colophon read "Franz Kafka /
// In der Strafkolonie / 1919 / Kurt Wolff Verlag, Leipzig … Dieses Buch wurde als viertes der neuen Folge der
// Drugulin-Drucke im Mai 1919 für Kurt Wolff Verlag in der Offizin W. Drugulin in Leipzig in einer einmaligen Auflage von
// 1000 Exemplaren gedruckt." Edition: the first and only edition in Kafka's lifetime; public domain at home (Kafka died
// in 1924) and in the US (published in 1919). The print writes "ss" for ß ("gewissermassen", "gross"), and so does this
// text.
//
// The transcription was measured against the print. It was collated word by word and mark by mark with de.wikisource's
// transcription of the same edition ("In der Strafkolonie", revision 4424333, its 67 scan pages validated), and each of
// the 13 places where the two differ was read on the scan (Wikimedia Commons, "File:Kafka In der Strafkolonie
// (1919).pdf", its page n+2 the print's page n): at two this transcription departs from the print, "zu sehen" for
// "zusehen" (p. 32) and "großen" for the print's "grossen" (p. 59), and the print's reading is restored (ERRATA); at the
// others the print reads as this one does, its "Kommandatur" (p. 36) among them, as the print spells it all three times.
//
// Cleaning (printTypography in der-prozess.mjs): the transcription sets the print's quotation marks „…“ as »…« and the
// ‚…‘ of a quotation inside one as '…' (read on the scan: „‚Sei gerecht!‘ — heisst es,“ p. 55), and they are set back;
// its "--" is the print's long dash (—).
//
// Left out: the title page and its back, and the colophon after the story. Nothing of the story is left out.
//
// Sections: the story has no parts of its own and is short (about 10,000 words), so its passages are cited by the stage
// of the story they fall in, divided into five equal runs: Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (byStage
// in der-prozess.mjs). The print parts two scenes once, with three asterisks, after the officer's death and before the
// traveller and the two men go back to the colony (p. 65), which the transcription marks with a row of asterisks: the
// passage after it opens after a hard break (`breakBefore`), which no merge crosses.
//
// Passages: grouped with novelUnits (effi-briest.mjs: groupBlocks, which cuts a sentence longer than a card at its
// clauses, after a comma where no ; or : will do, joins a fragment too short for a passage to a neighbour, closes and
// reopens a quotation a passage cuts, a ‚…‘ inside one too, and reads every passage back against the text, so that
// nothing is left out).

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { byStage, readTranscription } from "./der-prozess.mjs";
import { novelUnits } from "./effi-briest.mjs";

const ID = "in-der-strafkolonie";
export const GUTENBERG = 25791;
export const SHA256 = "3a6e975d20a07a4a1aced09c24cb323965249269fd633109cbfcc38c9207477d";
/** The typography the transcription keys otherwise than the print (printTypography). */
const EXPECTED = { dashes: 51, guillemets: 244, singles: 28 };
/** Errata, [as transcribed (the print's marks set), as printed], each read on the scan (the page given). */
export const ERRATA = [
  ["er reise nur mit der Absicht zu sehen und keineswegs", "er reise nur mit der Absicht zusehen und keineswegs"], // p. 32
  ["von der Ahnung irgendeines großen Umschwungs", "von der Ahnung irgendeines grossen Umschwungs"], // p. 59
];

/** The story as one section's scenes (readTranscription in der-prozess.mjs). */
export function readStrafkolonie(text) {
  return readTranscription(text, {
    what: ID,
    from: "»Es ist ein eigentümlicher Apparat,« sagte der Offizier zu dem",
    until: "Dieses Buch wurde als viertes der neuen Folge der",
    sections: [{ heading: [], label: "In der Strafkolonie" }],
    breaks: 1,
    typography: { dash: "—", quotes: "low" },
    expected: EXPECTED,
    errata: ERRATA,
  });
}

export default {
  id: ID,
  title: "In der Strafkolonie",
  englishTitle: "In the Penal Colony",
  language: "de",
  author: "Franz Kafka",
  category: "novels",
  yearLabel: "1919",
  description:
    "Ein Forschungsreisender soll in einer Strafkolonie der Hinrichtung eines Soldaten beiwohnen, dem eine Maschine das übertretene Gebot in den Leib schreibt, und als er dem Offizier, der den Apparat des alten Kommandanten verehrt, die Unterstützung verweigert, legt sich dieser selbst unter die Egge.",
  books: [
    {
      title: "In der Strafkolonie",
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = byStage(novelUnits(readStrafkolonie(text), helpers, ID));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
