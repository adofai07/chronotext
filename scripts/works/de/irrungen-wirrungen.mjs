// Irrungen, Wirrungen, Theodor Fontane (1819–1898): the novel in its first book edition, Leipzig: F. W. Steffens, 1888,
// 284 pages, after its first printing in the Vossische Zeitung (July and August 1887); the book is Fontane's final
// text.
//
// Source: the Deutsches Textarchiv's TEI file fontane_irrungen_1888 (copy: SBB-PK, 380150), read from its core-corpus
// Belletristik ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256, the file pinned besides
// (TEI_SHA256). The DTA read it by OCR and had native speakers correct it against the print under its transcription
// rules; its XML is CC BY-SA 4.0, credited (`credit`). Gutenberg has no German text of the novel.
//
// Cleaning, by the Fontane reader of effi-briest.mjs (novelText and readNovel, and bunte-steine.mjs's DTA reader):
// _dta.mjs's spelling rule (ſ becomes s, a word broken at a line's end joined); the print's spelling and punctuation
// stay ("Thür", "todt", "Haide", "blos", "Jaquet", "Capitain"), and so do its figures ("Ich erwarte Dich 1 Uhr bei
// Hiller"), the Berlin of Frau Dörr and Frau Nimptsch ("is", "nich", "Jott", "un"), and Lene's spelling in her letter,
// which Botho reads aloud and smiles at ("emphehlen", "verstheest"). The print's own slips stay too ("Und doch ist
// verbotene Furcht die schönste"). The DTA takes the print's corrections where it marks a misprint. Fixes in the TEI
// (TEI_FIXES): the heading of the sixth chapter, whose initials the transcription parts from their words ("S echstes K
// apitel"). Typography (readNovel, and typography in bunte-steine.mjs): the print's apostrophe, keyed straight, is the
// curved one; Fraktur sets the low single quotation mark like a comma, and where the transcription keys it as one
// before a word (",Man kann es sagen'") it is the mark (‚) again, and a comma it keys as the mark (‚) before a space is
// the comma (twice); the closing single mark, which it keys straight or as ‛, is the print's ‘, and the one closing
// double mark it keys as ” is the print's “ (ERRATA). Errata
// (ERRATA): the transcription's slips, found by collating the text with a second keying (TextGrid's text of the Aufbau
// edition, 1973, whose spelling is modernised) and by a search for full stops before a word in lower case, each read on
// the DTA's page image before it is made; and Fraktur's one capital for I and J, which the transcription keys as J in
// the Berlin interjection "I, Jott bewahre" (p. 180).
//
// Left out: the half-title and the title page, the copyright line, and the printer's line at the end. The novel has no
// notes, preface or apparatus.
//
// Sections: the twenty-six chapters, as the print heads them ("Erstes Kapitel" … "Sechsundzwanzigstes Kapitel"). The
// print parts the scenes inside a chapter with an asterism, which the DTA marks as a rule: each is a scene break, and
// the passage after it opens after a hard break (`breakBefore`), which no merge crosses. The songs the party sings on
// the outing to Wilmersdorf are verse.
//
// Passages: each chapter grouped scene by scene with novelUnits (effi-briest.mjs: groupBlocks, which cuts a sentence
// longer than a card at its clauses, joins a fragment too short for a passage to a neighbour, and reads every passage
// back against the text, so that nothing is left out). A quotation in „…“ or in ‚…‘ that a passage cuts is closed and
// reopened.

import { dtaTei } from "./_dta.mjs";
import { chapterLabels, novelUnits, readNovel } from "./effi-briest.mjs";

const ID = "irrungen-wirrungen";
export const DTA_DIR = "fontane_irrungen_1888";
export const TEI_SHA256 = "d5b7c766950e6e35d549e95221ff0967d6f4c45a85fd908c84be67a91d4ae0b9";

/** Fixes in the TEI, [as the file has it, as read]: the sixth chapter's heading, its initials parted from their words. */
export const TEI_FIXES = [
  [
    '<head> <hi rendition="#b #in">S</hi> <hi rendition="#b">echſtes</hi> <hi rendition="#b #in">K</hi> <hi rendition="#b">apitel</hi>.<lb/>',
    '<head> <hi rendition="#b">Sechſtes Kapitel</hi>.<lb/>',
  ],
];

/** Errata, [as read, as printed, how many times (1 if not given)], each read on the DTA's page image (see the header). */
export const ERRATA = [
  // The transcription's slips: words it leaves out or garbles (pp. 89, 190, 282), and words it misreads (pp. 58, 194,
  // 197, 235, 267).
  ["Aber, Du ja . .", "Aber, Du weißt ja . ."],
  ["da sitzt ja . . . links", "da sitzt es ja . . . links"],
  ["Wissen Sie denn . denn Haben", "Wissen Sie denn nich?. . Haben"],
  ["Eine diplomatsche Verstellungsschule", "Eine diplomatische Verstellungsschule"],
  ["Und warum mich nich?", "Und warum auch nich?"],
  ["früher Stunde geladen wurden", "früher Stunde geladen worden"],
  ["in einen Laden hinaus", "in einen Laden hinauf"],
  ["mit einem „I“, will", "mit einem „l“, will"],
  // Fraktur's one capital for I and J, keyed as J in the interjection (p. 180).
  ["„J, Jott bewahre", "„I, Jott bewahre"],
  // Commas the transcription reads as full stops (pp. 29, 85), and spaces it keys before an exclamation mark (p. 8) and
  // a closing mark (p. 180).
  ["kann's auch brauchen. daß", "kann's auch brauchen, daß"],
  ["„Ja. die Poggen", "„Ja, die Poggen"],
  ["dies „Schloß“ !", "dies „Schloß“!"],
  ["dod und lebendig “", "dod und lebendig“"],
  // The print's closing mark, which the transcription keys once as ” (p. 210).
  ["Ah, das hilft.”", "Ah, das hilft.“"],
  // Commas the transcription keys as the low single mark, after a closing mark and after a space (pp. 123, 186).
  ["savait“‚ —", "savait“, —"],
  ["„Mutter ‚ Du kennst", "„Mutter, Du kennst"],
  // The closing single mark, keyed as an apostrophe or as ‛.
  ["‚Man kann es sagen', das", "‚Man kann es sagen‘, das"],
  ["auch nicht sagen'. Und", "auch nicht sagen‘. Und"],
  ["in das kühle Grab',“", "in das kühle Grab‘,“"],
  ["‚Forelle‛", "‚Forelle‘"],
  ["‚Hoffnung‛", "‚Hoffnung‘"],
];

export const LABELS = chapterLabels(26);

/** The novel as chapters [{ label, scenes }] (readNovel in effi-briest.mjs). */
export const readIrrungen = (xml) =>
  readNovel(xml, { what: ID, sha256: TEI_SHA256, fixes: TEI_FIXES, errata: ERRATA, expected: { commas: 2 }, openers: 5, labels: LABELS });

export default {
  id: ID,
  title: "Irrungen, Wirrungen",
  englishTitle: "Delusions, Confusions",
  language: "de",
  author: "Theodor Fontane",
  category: "novels",
  yearLabel: "1888",
  description:
    "Der adlige Offizier Botho von Rienäcker und die Plätterin Lene Nimptsch erleben einen glücklichen Sommer, bis Botho auf Drängen seiner verschuldeten Familie die reiche Cousine Käthe heiratet und Lene einen Älteren aus ihrem Stand nimmt.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DTA_DIR}` },
  books: [
    {
      title: "Irrungen, Wirrungen",
      load: () => dtaTei("kernBelletristik", DTA_DIR),
      units: (xml, helpers) => novelUnits(readIrrungen(xml), helpers, ID),
    },
  ],
};
