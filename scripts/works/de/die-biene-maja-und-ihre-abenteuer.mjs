// Die Biene Maja und ihre Abenteuer, Waldemar Bonsels (1880–1952): the novel for children as Schuster & Loeffler
// printed it in 1919 ("121. bis 130. Auflage", Berlin and Leipzig, "Copyright 1912 by Schuster & Loeffler", printed by
// the Spamersche Buchdruckerei), the text of its first edition of 1912.
//
// Source: Project Gutenberg #21021 (released 10 April 2007), produced by Louise Hope, Norbert H. Langkau and the Online
// Distributed Proofreading Team, read from the file the build's fetchText caches as .cache/gutenberg/21021.txt (from
// the mirror gutenberg.pglaf.org) and pinned by its SHA-256 (SHA256; gutenbergText in
// scripts/lib/sources/gutenberg.mjs). Edition: the only proofread transcription of a printing of the book. Its text is
// the 1912 text: a word-by-word comparison with a reading of the Deutsche Verlags-Anstalt's printing of about 1928
// (archive.org diebienemajaundi00bonsuoft) found no difference in wording, and a printing by Schuster & Loeffler of the
// same years (archive.org diebienemajaund00bonsgoog) has the transcription's words and punctuation where it was
// compared (p. 16). The transcription lists three misprints of the print, mending two in its text ("fun/elte" at a
// page's end, a closing quotation mark the print leaves out after "nur in ihren Träumen."), which are taken, as errata
// are; the third, "begegeistert", it lists but leaves in its text, and it is mended here (ERRATA).
//
// Typography: the transcription sets the print's quotation marks „…“ as »…«, as the Distributed Proofreaders' German
// guidelines then asked, and its single marks ‚…‘ as straight marks, like the apostrophe. The print's own marks are „…“
// (read on the scan of the Schuster & Loeffler printing, p. 16), so they are set back: » is „, « is “, a straight mark
// that opens or closes a quotation inside a speech is ‚ or ‘, and the apostrophe is the curved one (’) (printMarks and
// straightSingles in der-golem.mjs). Gutenberg's "--" is the print's dash (—), and the plus signs the transcription
// sets around letter-spaced words go. The print's spelling and punctuation stay ("stehn", "grade", "Fräulein",
// "zumut").
//
// Left out: the note on a special edition and the printer's line before the title page, the title page, the list of the
// foreign editions, the table of chapters, the closing "Ende", and the transcription's list of corrections ("Fehler und
// Unregelmässigkeiten"). The novel has no preface, notes or apparatus, and nothing of its text is left out.
//
// Sections: the seventeen chapters, labelled with their ordinal and their title, as the print heads them ("Erstes
// Kapitel, Majas Flucht aus der Heimatstadt"). The print sets no scene breaks inside a chapter. The songs and poems
// (Peppi's morning song, Schnuck's song on the lake, the wandering ants' march, the elf's song, Alois Siebenpunkt's
// "Der Menschenfinger", the bees' soldiers' song) are verse, each line on a line of its own and each stanza apart.
//
// Passages: each chapter grouped with printUnits (der-golem.mjs: groupBlocks, which cuts a sentence longer than a card
// at its clauses, after a comma where no ; or : will do, joins a fragment too short for a passage to a neighbour,
// closes and reopens a quotation a passage cuts, a ‚…‘ or a „…“ inside one too, and reads every passage back against
// the text, so that nothing is left out).

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { printMarks, printUnits, readPrint } from "./der-golem.mjs";

const ID = "die-biene-maja-und-ihre-abenteuer";
const TITLE = "Die Biene Maja und ihre Abenteuer";
export const GUTENBERG = 21021;
export const SHA256 = "4f4e96dfdfd989d71596f81406e916e682c59561e615d58a97fe57fc5470e768";

/** The chapters' ordinals, and their titles as the print heads them (between the transcription's plus signs). */
const ORDINALS = ["Erstes", "Zweites", "Drittes", "Viertes", "Fünftes", "Sechstes", "Siebentes", "Achtes", "Neuntes", "Zehntes", "Elftes", "Zwölftes", "Dreizehntes", "Vierzehntes", "Fünfzehntes", "Sechzehntes", "Siebzehntes"];
const TITLES = [
  "Majas Flucht aus der Heimatstadt",
  "Peppis Rosenhaus",
  "Der Waldsee und seine Leute",
  "Iffi und Kurt",
  "Der Grashüpfer",
  "Puck",
  "Majas Gefangenschaft bei der Spinne",
  "Die Wanze und der Schmetterling",
  "Hannibals Kampf mit dem Menschen",
  "Die Wunder der Nacht",
  "Die Elfenfahrt",
  "Der Dichter Alois Siebenpunkt",
  "Die Räuberburg",
  "Die Flucht",
  "Die Heimkehr",
  "Die Schlacht der Bienen und Hornissen",
  "Die Freundin der Königin",
];
export const LABELS = TITLES.map((title, i) => `${ORDINALS[i]} Kapitel, ${title}`);

/** The misprint the transcription lists but leaves in its text, [as transcribed, as read]. */
export const ERRATA = [["und rief ganz begegeistert:", "und rief ganz begeistert:"]];

/** The novel as sections [{ label, scenes }] (readPrint). */
export const readMaja = (text) =>
  readPrint(text, {
    what: ID,
    start: "Erstes Kapitel",
    end: "+Ende+",
    headings: TITLES.map((title, i) => ({ lines: [`${ORDINALS[i]} Kapitel`, `+${title}+`], label: LABELS[i] })),
    marks: "+",
    errata: ERRATA,
    typography: (text) => printMarks(text, { singles: "'" }),
  });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Adventures of Maya the Bee",
  language: "de",
  author: "Waldemar Bonsels",
  category: "fairy-tales-kids",
  yearLabel: "1912",
  description:
    "Die junge Biene Maja verlässt neugierig ihren Stock, lernt bei Grashüpfer, Fliege, Spinne, Mistkäfer und Elfen die Welt kennen, gerät in die Räuberburg der Hornissen und rettet ihr Volk, indem sie heimkehrt und die Königin vor dem Überfall warnt.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => printUnits(readMaja(text), helpers, ID),
    },
  ],
};
