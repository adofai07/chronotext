// Lenz, Georg Büchner (1813–1837): the story of the poet Jakob Michael Reinhold Lenz's weeks with the pastor Oberlin in
// the Steinthal in the winter of 1778, which Büchner left unfinished; Gutzkow printed it from a copy in his Telegraph
// für Deutschland in January 1839, as "Lenz. Eine Reliquie".
//
// Source: the Deutsches Textarchiv's double-keyed transcription buechner_werke_1879, read with
// scripts/works/de/_dta.mjs from its core corpus's Belletristik ZIP of 10 February 2026, which that helper pins by
// SHA-256; the TEI file's own digest is pinned here too (TEI_SHA256), as dantons-tod.mjs pins it. The printing is
// "Georg Büchner's Sämmtliche Werke und handschriftlicher Nachlaß. Erste kritische Gesammt-Ausgabe", edited by Karl
// Emil Franzos, Frankfurt am Main, J. D. Sauerländer, 1879, in Fraktur (Staatsbibliothek zu Berlin); the story is its
// pp. [205]–239, "Lenz. Ein Novellen-Fragment". Edition: the manuscript is lost, and every edition reprints the first
// printing: Franzos says in his note on the story that he repeats it word for word, as the Nachgelassene Schriften of
// 1850 had. No scan of the Telegraph of 1839 could be found, and the 1850 volume is in Fraktur with no transcription,
// so Franzos's, which is the edition Woyzeck, Dantons Tod and Leonce und Lena are read from too, is the one proofread
// transcription of an old printing. Franzos (died 1904) added nothing to the story but his two footnotes. Licence: the
// DTA's XML is CC BY-SA 4.0 and the text itself is in the public domain, so the DTA is credited (`credit`).
//
// Cleaning: _dta.mjs applies the German works' spelling rule (ſ becomes s, a word broken at a line's end is joined);
// the print's spelling and punctuation stay ("Gebirg", "erschrack", "Bellesoße"), and so do the rows of dots that close
// two of its paragraphs ("zitternd. .....", "So lebte er hin. ......"). The transcription keys the print's quotation
// marks as straight double ones, and they are set as the print sets them, „ before a word and “ after it (germanQuotes
// of dantons-tod.mjs), so that a passage that cuts a quotation can close and reopen it; its apostrophes are the curved
// one. Corrections: the transcription was collated word by word and mark by mark with de.wikisource's text of the same
// edition ("Lenz (Georg Büchner)", revision 3071239, read from the dump of 1 December 2026, its 34 scan pages
// validated), and the 18 words and 16 marks where they differ were read on the DTA's page images: the transcription
// misreads four words and adds a comma, put right in ERRATA ("unterschreiben" for "unterscheiden", "setzten" for
// "setzen", "umzugehen" for "umzugehn", "existirte" for "existire", "im Weggehn, wandte"); at the others the page reads
// as the DTA does, and Wikisource's text differs from its own scans.
//
// Left out: Franzos's two footnotes (on Friederike Brion, and on the letters Büchner meant to insert), his "Anmerkung
// zu „Lenz“" after the story, the heading with its subtitle, and everything else in the volume. Nothing of the story is
// left out.
//
// Lines set as the print sets them: the three hymns and songs, each a block of lines, the prose after it starting a
// line.
//
// Sections: the story has no parts of its own and is short (about 9,000 words), so it is a short tale (SHORT_TALES in
// src/data/books.test.ts), its passages cited by the stage of the story they fall in, divided into five equal runs:
// Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (TALE_STAGES.de in scripts/lib/corpus-rules.mjs). It is grouped at
// the usual size all the same.
//
// Passages: the shared reader of mozart-auf-der-reise-nach-prag.mjs groups the story scene by scene with groupBlocks
// (scripts/lib/sources/prose-verse.mjs), which groups as groupProse does after cutting each sentence longer than a card
// at its clauses (after a comma where no ; or : will do), joins a fragment too short for a passage to a neighbour and
// reads every passage back against the text, so that nothing is left out, repeated or changed. A scene ends at the
// printed rule before the journey to Straßburg (p. 238), and the passage after it opens after a hard break
// (`breakBefore`), which no merge crosses. A quotation a passage cuts is closed and reopened (`opens`, `closes`).

import { germanQuotes } from "./dantons-tod.mjs";
import { dtaTei, sections } from "./_dta.mjs";
export { BREAK } from "./mozart-auf-der-reise-nach-prag.mjs";
import { byStage, curlyApostrophes, errataFor, readDta, scenesOf, sceneUnits, sectionsOf } from "./mozart-auf-der-reise-nach-prag.mjs";

const ID = "lenz";
export const DIR_NAME = "buechner_werke_1879";
/** The volume's TEI file, pinned as dantons-tod.mjs pins it. */
const TEI_SHA256 = "1e54028c886a4eef69662574b223da53be4c95c8c83812a47631dcb08bc535f6";
/**
 * The share of passages that may end inside a sentence (check-book's --cut-limit, the corpus tests' limit for this
 * work): the long sentence of the storm in the mountains on the first pages, a third of a page between its last
 * semicolon and the next, is cut at a comma: 1 of 196 passages (0.51%).
 */
export const CUT_LIMIT = 0.006;
/** The heading of the story's division in the volume (its subtitle with it). */
const HEADING = "Lenz. Ein Novellen-Fragment.";

/** The transcription's misreadings, [as read, as printed, how many times], each read on the DTA's page images. */
export const ERRATA = [
  ["wenn ich nur unterschreiben könnte", "wenn ich nur unterscheiden könnte"],
  ["einige Zeilen dazu zu setzten.", "einige Zeilen dazu zu setzen."],
  ["im Geiste willkürlich umzugehen;", "im Geiste willkürlich umzugehn;"],
  ["als existirte er allein,", "als existire er allein,"],
  // A comma the print does not set (p. 237).
  ["im Weggehn, wandte er sich", "im Weggehn wandte er sich"],
];

/** The story's text as one section's paragraphs (see the header). */
export function lenz(xml, { errata = ERRATA } = {}) {
  const fixes = errataFor(errata, ID);
  const read = (text) => fixes.apply(curlyApostrophes(germanQuotes(text)));
  const doc = readDta(xml, { what: `${ID}: ${DIR_NAME}`, sha256: TEI_SHA256 });
  // The story's own runs: under its heading, not under the note Franzos sets after it.
  const runs = sections(doc.body).filter((run) => run.path.at(-1) === HEADING);
  if (runs.length !== 1) throw new Error(`${ID}: ${runs.length} runs under "${HEADING}"`);
  const [section] = sectionsOf(runs, { what: ID, read, labelOf: () => ({ label: ID, heads: [] }) });
  fixes.check();
  return section.paragraphs;
}

export default {
  id: ID,
  title: "Lenz",
  englishTitle: "Lenz",
  language: "de",
  author: "Georg Büchner",
  category: "novels",
  yearLabel: "1839 / 1879",
  description: "Der Dichter Lenz wandert durchs Gebirge ins Steinthal zum Pfarrer Oberlin nach Waldbach, findet dort für kurze Zeit Ruhe, predigt und spricht mit Kaufmann über die Kunst, bis Angst und Wahnsinn ihn wieder ergreifen und man ihn nach Straßburg bringt.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DIR_NAME}` },
  books: [
    {
      title: "Lenz",
      load: () => dtaTei("kernBelletristik", DIR_NAME),
      units: (xml, helpers) => {
        const units = byStage(sceneUnits(scenesOf(lenz(xml), ID), helpers, { what: ID, quoteStyle: "low" }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
