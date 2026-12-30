// Die Verwirrungen des Zöglings Törleß, Robert Musil (1880–1942): the novel in its first edition, Vienna and Leipzig:
// Wiener Verlag, 1906, the famous text; later editions change little.
//
// Source: Project Gutenberg #34717 (released 21 December 2010, updated 7 January 2021), prepared by Jana Srna, Paul
// Srna, Norbert H. Langkau and the Online Distributed Proofreading Team from the 1906 printing, read from the file the
// build's fetchText caches as .cache/gutenberg/34717.txt (from the mirror gutenberg.pglaf.org) and pinned by its
// SHA-256 (SHA256; gutenbergText in scripts/lib/sources/gutenberg.mjs). It is the only proofread transcription of the
// first edition. The transcribers mended the print's misprints and list each line they changed (letters left out or
// misread, "Ubersicht" and "Ubrigens" without their umlaut, commas and quotation marks left out, "für Lebens"): their
// corrections are taken, as errata. Their plain text is the HTML of the same release with its letters reduced: it
// writes the name Božena without its háček and keys the single quotation marks ›…‹ as apostrophes, so both are set as
// the HTML has them (ERRATA: the name 36 times, nine marks). The print opens on page 1 with the station; a motto from
// Maeterlinck, which the novel carries in later editions, is in neither the transcription nor its HTML, and no scan of
// the 1906 printing was reachable to tell whether it prints one.
//
// Cleaning: the marks the transcription sets around letter-spaced words (_…_) and Antiqua (=…=) go; its "--" is the
// dash the print sets (—), and its straight apostrophe the curved one (’), as the German works set them; the no-break
// spaces it keeps before a closing "..." are spaces. The print's spelling and punctuation stay ("allmählig",
// "tuen", "Mutter?..", "Wonach?!!......").
//
// Left out: the transcribers' note at the head ("Anmerkungen zur Transkription") and their list of corrections at the
// end, the title page and the publisher's emblem. The novel has no notes, preface or apparatus, and nothing of its text
// is left out.
//
// Sections: the novel has no chapters or parts of its own, so its passages are cited by the stage of the story they
// fall in, the passages divided into five equal runs: Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (TALE_STAGES.de
// in scripts/lib/corpus-rules.mjs), as Fräulein Else's are. The print parts its scenes with a row of dashes or a wider
// space, which the transcription marks with a row of asterisks (62 of them; the HTML tells the two apart): each is a
// scene break, and the passage after it opens after a hard break (`breakBefore`), which no merge crosses. Törleß's note
// to Basini, set indented, is three paragraphs of prose.
//
// Passages: the scenes grouped with guillemetUnits (der-untertan.mjs: groupBlocks, which cuts a sentence longer than a
// card at its clauses, joins a fragment too short for a passage to a neighbour, closes and reopens a »…« quotation a
// passage cuts, a ›…‹ inside one too, and reads every passage back against the text, so that nothing is left out). A
// speech that runs on over several paragraphs, which the print opens once and closes only at its end, is opened where a
// passage starts inside it and closed where one ends inside it.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { byStage, guillemetUnits, readTranscription } from "./der-untertan.mjs";

const ID = "die-verwirrungen-des-zoeglings-toerless";
const TITLE = "Die Verwirrungen des Zöglings Törleß";
export const GUTENBERG = 34717;
export const SHA256 = "a42a951c3f191a16f482409ccfa21dd02ea1674ef892d852e97fda39abefcf61";

/**
 * Errata, [as transcribed, as printed, how many times], each as the HTML of the same release sets it (see the header):
 * the name Božena, which the plain text writes without its háček, and the single quotation marks, which it keys as
 * apostrophes (the HTML's ›…‹).
 */
export const ERRATA = [
  ["Bozena", "Božena", 36],
  ["sollten: 'Was ist es", "sollten: ›Was ist es"],
  ["Leben wandelte\u00A0...'", "Leben wandelte\u00A0...‹"],
  ["'Mutter?.. Mutter?' sagte er drauf, 'was ist", "›Mutter?.. Mutter?‹ sagte er drauf, ›was ist"],
  ["zu dir ging' ...", "zu dir ging‹ ..."],
  ["sagen: 'Ich bin ein Tier", "sagen: ›Ich bin ein Tier"],
  ["schweinisches Tier!'«", "schweinisches Tier!‹«"],
  ["sie 'fallen uns ein', fallen", "sie ›fallen uns ein‹, fallen"],
  ["'Sie werden dich morgen", "›Sie werden dich morgen"],
  ["dich retten will.'", "dich retten will.‹"],
];

/** The novel as one section's scenes (readTranscription in der-untertan.mjs). */
export const readToerless = (text) =>
  readTranscription(text, {
    what: ID,
    start: "Eine kleine Station an der Strecke, welche nach Rußland führt.",
    end: "[ Im folgenden werden alle geänderten Textzeilen angeführt, wobei",
    label: ID,
    marks: "_=",
    errata: ERRATA,
    // Törleß's note to Basini, which the print sets indented, in three paragraphs.
    kinds: new Map([
      ["›Sie werden dich morgen der Klasse ausliefern, und es steht", "prose"],
      ["Schiebe alles auf R. und B. und schweige von mir.", "prose"],
      ["Du siehst, daß ich dich retten will.‹", "prose"],
    ]),
  });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Confusions of Young Törless",
  language: "de",
  author: "Robert Musil",
  category: "novels",
  yearLabel: "1906",
  description:
    "Im Konvikt einer kleinen Stadt im Osten der Monarchie sieht der junge Törleß zu, wie seine Mitschüler Beineberg und Reiting den Kameraden Basini, den sie beim Stehlen ertappt haben, erpressen und quälen, und sucht dabei in der Mathematik und in sich selbst nach dem, was sich nicht in Worte fassen lässt.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = byStage(guillemetUnits(readToerless(text), helpers, { what: ID }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
