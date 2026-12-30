// Der blonde Eckbert, Ludwig Tieck (1773–1853): the tale first published in his Volksmährchen (Berlin: Nicolai, 1797,
// under the name Peter Leberecht), in the text of his collected Schriften, vol. 4 (Phantasus, first part; Berlin:
// G. Reimer, 1828), the author's final text, where it stands in the frame of the Phantasus (1812), as Anton's tale.
//
// Source: Project Gutenberg #50480, "Schriften 04: Phantasus 1" (released 18 November 2015, updated 22 October 2024),
// prepared by Delphine Lettau, Jens Sadowski and the Online Distributed Proofreading Team from the 1828 volume, read
// from the file the build's fetchText caches as .cache/gutenberg/50480.txt (from the mirror gutenberg.pglaf.org) and
// pinned by its SHA-256 (SHA256; gutenbergText in scripts/lib/sources/gutenberg.mjs). The tale is taken from its
// heading to the row of asterisks after "sein Lied wiederholen.", where the friends' conversation of the Phantasus
// frame takes up again. The transcribers mended three misprints in it, which they list ("Anbick", "maches", "Ein
// krummgebückte"): their corrections are taken, as errata. A page of the 1828 volume read on archive.org's scan
// (bub_gb_4tctnB50VYsC, p. 156) has every word and mark as the transcription has it.
//
// Cleaning: the marks the transcription sets around letter-spaced words (_…_) and Antiqua (^…^) go; its "--" is the
// dash the print sets (—, read on the scan), and its straight apostrophe the curved one (’), as the German works set
// them. The print's spelling and punctuation stay ("jezt", "ohngefähr", "Melankolie", "Gränzen", "geahndet"), and so
// does its way of setting speech without quotation marks.
//
// Left out: the heading ("Der blonde Eckbert.") and the year the Phantasus sets under it ("1796."), which name the
// tale, and everything of the volume around it: Tieck's dedication and his letter to A. W. Schlegel, the Phantasus
// frame (the friends' conversations before and after the tale) and the other tales and plays. Nothing of the tale is
// left out.
//
// Sections: the tale has no parts of its own and is short (about 6,600 words), so it is a short tale (SHORT_TALES in
// src/data/books.test.ts), its passages cited by the stage of the story they fall in, divided into five equal runs:
// Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (TALE_STAGES.de in scripts/lib/corpus-rules.mjs), as Lenz is, and
// cut at the usual size. The bird's three songs ("Waldeinsamkeit") are verse, each line on a line of its own.
//
// Passages: grouped with guillemetUnits (der-untertan.mjs: groupBlocks, which cuts a sentence longer than a card at
// its clauses, joins a fragment too short for a passage to a neighbour, and reads every passage back against the text,
// so that nothing is left out).

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { byStage, guillemetUnits, readTranscription } from "./der-untertan.mjs";

const ID = "der-blonde-eckbert";
const TITLE = "Der blonde Eckbert";
export const GUTENBERG = 50480;
export const SHA256 = "bd606846c1913c960b69f2f3a8ea8ba9e5fcf96e6da6f440d81bf45e643f1697";

/** The story as one section's scenes (readTranscription in der-untertan.mjs). */
export const readEckbert = (text) =>
  readTranscription(text, {
    what: ID,
    start: "Der blonde Eckbert.",
    end: "Nach einer Pause sagte Clara: Sie sehn, lieber Anton, daß uns allen jene",
    headings: [{ lines: ["Der blonde Eckbert.", "1796."], label: ID }],
    marks: "_^",
  });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Blond Eckbert (The Fair-Haired Eckbert)",
  language: "de",
  author: "Ludwig Tieck",
  category: "novels",
  yearLabel: "1797",
  description:
    "Bertha erzählt ihrem Mann Eckbert und seinem Freund Walther, wie sie als Kind einer Alten im Wald entlief und den Vogel mitnahm, der Perlen und Edelsteine legte; als Walther den Namen nennt, den sie für ihren Hund vergessen hatte, beginnt das Grauen, das Eckbert in Mord und Wahnsinn treibt.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = byStage(guillemetUnits(readEckbert(text), helpers, { what: ID }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
