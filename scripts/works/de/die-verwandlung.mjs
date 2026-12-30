// Die Verwandlung, Franz Kafka (1883–1924): the story written in November and December 1912, first printed in René
// Schickele's monthly Die weißen Blätter (October 1915) and as a book by Kurt Wolff in the same year, given here in a
// later printing of the book.
//
// Source: Project Gutenberg #22367 (released 21 August 2007; Jana Srna, Alexander Bauer and the Online Distributed
// Proofreading Team), the file the build's fetchText caches as .cache/gutenberg/22367.txt from the mirror
// gutenberg.pglaf.org, pinned by its SHA-256 (SHA256; gutenbergText in scripts/lib/sources/gutenberg.mjs). Its title page
// reads "Die Verwandlung von Franz Kafka / Kurt Wolff Verlag Leipzig / Bücherei »Der jüngste Tag« Band 22/23 / Gedruckt
// bei Dietsch & Brückner · Weimar / Copyright Kurt Wolff Verlag · Leipzig. 1917": a later printing of the book, whose
// readings differ in places from those of the first of 1915 (below). Edition: the book, whose text Kafka revised after
// the magazine's, the version closer to his final text; public domain at home (Kafka died in 1924) and in the US
// (published in 1915).
//
// No scan of this printing could be reached through the channels the corpus uses (archive.org, Wikimedia Commons and
// the ÖNB's ANNO-Buch hold none), so the transcription could not be read against its print. It was collated word by
// word with the two other texts at hand: de.wikisource's transcription of the first printing, in Die weißen Blätter
// ("Die Verwandlung (Franz Kafka)", revision 3778141 in the dump of 1 December 2026, its 54 scan pages validated), and
// the book's text as Max Brod's Gesammelte Werke reprint it (S. Fischer, 1950 ff., keyed in the TextGrid Repository's
// Digitale Bibliothek, textgrid:qn07.0). The three differ at 80 places. At 38 Brod's text reads as this one does against
// the magazine: the changes made for the book ("um keinen Preis verlieren, lieber wollte er im Bett bleiben", "ein mit
// Butter beschmiertes Brot und ein mit Butter beschmiertes und gesalzenes Brot"). At 42 it reads as the magazine does
// against this one: this printing's own readings, most of them in wording and grammar ("wenn Gregor aufmacht" for the
// Prague "bis Gregor aufmacht", "gekostet" for "verkostet", "womit" for "mit welchen"), some of them changes of sense
// ("Straßenbahn" for "Straßenlampen", "gesessen" for "gegessen", "Familienglied" for "Familienmitglied", and in the last
// paragraph "trotz aller Pflege" for "Plage"). Without the scan they cannot be told from slips of the transcription, and
// they are kept as transcribed. The same producer's transcriptions of Das Urteil and In der Strafkolonie, read against
// their scans (das-urteil.mjs, in-der-strafkolonie.mjs), showed no departure from the print in about 4,100 words and two
// in about 10,000.
//
// Cleaning (printTypography in der-prozess.mjs): the transcription's "--" is the dash, set as the long dash (—) since the
// print's cannot be read; its quotation marks »…« stay, as the magazine sets them too; its straight apostrophe is the
// curved one ("Mach’"). The printing's spelling and punctuation stay ("ungeheueren", "Sofa", "Plafond", "zum erstenmal").
//
// Left out: the title page and its back, and the parts' headings, which are the sections' labels. Nothing of the story
// is left out.
//
// Sections: the three parts, which the print heads with a Roman numeral ("I." to "III."), labelled with their numbers in
// Arabic digits ("1" to "3"), as the corpus labels a bare number, so that the reader shows them as a grid. The
// transcription marks no wider space between scenes inside a part.
//
// Passages: each part grouped with guillemetUnits (der-prozess.mjs: groupBlocks, which cuts a sentence longer than a card
// at its clauses, after a comma where no ; or : will do, joins a fragment too short for a passage to a neighbour, closes
// and reopens a quotation in »…« a passage cuts and reads every passage back against the text, so that nothing is left
// out).

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { guillemetUnits, readTranscription } from "./der-prozess.mjs";

const ID = "die-verwandlung";
export const GUTENBERG = 22367;
export const SHA256 = "359d3f5983c812393f4bd7ee49a350ffffc7d476015e58d6b84b6c848dd2b0e9";
/** The three parts: their headings as printed, and their labels. */
export const PARTS = [
  { heading: ["I."], label: "1" },
  { heading: ["II."], label: "2" },
  { heading: ["III."], label: "3" },
];
/** The typography the transcription keys otherwise than the print (printTypography). */
const EXPECTED = { dashes: 92, apostrophes: 1 };
/** Errata, [as transcribed, as printed]: none, since the print could not be read. */
export const ERRATA = [];

/** The story as sections [{ label, scenes }] (readTranscription in der-prozess.mjs). */
export function readVerwandlung(text) {
  return readTranscription(text, {
    what: ID,
    from: "I.",
    sections: PARTS,
    typography: { dash: "—", quotes: "reversed" },
    expected: EXPECTED,
    errata: ERRATA,
  });
}

export default {
  id: ID,
  title: "Die Verwandlung",
  englishTitle: "The Metamorphosis",
  language: "de",
  author: "Franz Kafka",
  category: "novels",
  yearLabel: "1915",
  description:
    "Der Handlungsreisende Gregor Samsa erwacht eines Morgens als ungeheueres Ungeziefer, wird von Eltern und Schwester, die er bisher ernährt hat, in seinem Zimmer eingeschlossen und nach und nach vergessen, bis er stirbt und die Familie aufatmend ins Freie fährt.",
  books: [
    {
      title: "Die Verwandlung",
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = guillemetUnits(readVerwandlung(text), helpers, ID);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
