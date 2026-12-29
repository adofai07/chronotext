// Kabale und Liebe, Friedrich Schiller (1759–1805): the bürgerliches Trauerspiel as first printed, Mannheim: Schwan,
// 1784.
//
// Source: the Deutsches Textarchiv's transcription schiller_kabale_1784, keyed twice by native speakers, read with
// scripts/works/de/_dta.mjs from its core corpus's Belletristik ZIP of 10 February 2026, which that helper pins by
// SHA-256; the TEI file's own digest is pinned here too (TEI_SHA256). The printing is the SUB Göttingen's copy of the
// first edition (DD93 A 33271), in Fraktur. Licence: the DTA's XML is CC BY-SA 4.0 and the text itself is in the public
// domain (Schiller died in 1805), so the DTA is credited (`credit`). de.wikisource's text and Gutenberg's are not
// used: the one is transcribed from a reprint of 2005, the other comes from Projekt Gutenberg-DE and names no edition.
//
// Edition: the first edition, the famous original.
//
// Spelling: as printed, the typography normalised by _dta.mjs (ſ becomes s, a word broken at a line's end is joined).
// The print's spelling stays ("zurük", "Plaz", "seyn"), and so do Miller's dialect and his French ("disguschthüren",
// "Bläsier", "barrdu"). The print sets „ at both ends of a quotation and repeats it at the start of each line of one:
// settleQuotes reads the second „ of a pair as the closing mark, sets it as “, and drops the repeats; two quotations
// it never closes are closed where they end (QUOTE_FIXES: the line of the letter Wurm dictates before Louise stops,
// and the Lady's letter to the Prince, before her signature).
//
// Corrections: the transcription was keyed twice by native speakers, and no second transcription of this edition
// exists to collate it with, so every word the DTA's other texts never use was read in context, and the doubtful ones
// on the page images; they are the print's own ("unterhölt", "Wistand", "Tarandeln"). Eleven passages and four
// whole pages, some 1,200 words, were read against the page images: one letter the DTA leaves out ("worin" for the
// print's "worinn"). ERRATA puts that right, and the one misprint that makes no word, a space set a letter too
// early ("weil ich zu hefti gfragte?"), and sets as ’ the three apostrophes the DTA keys as ‘ ("Les‘ Er").
//
// Scope: the five acts, from Miller's "Einmal für allemal. Der Handel wird ernsthaft." to the Präsident's "Jezt euer
// Gefangener!". Left out: the title page, the list of characters (the front), the running heads and catchwords. As in
// the English plays and most Spanish ones of the catalog, the stage directions go: those set between speeches, after a
// speaker's name and inside a speech. The print closes many speeches with a direction and no mark of their own ("…ich
// muß für ihr Leben bürgen (im Begriff, ihr zu folgen)"); there a full stop ends the words once the direction is out
// (withoutDirections in die-raeuber.mjs).
//
// Speakers: in capitals, as the cards read them, and as the print heads them, which shortens none ("Präsident." →
// PRÄSIDENT, "Lady." → LADY, Miller's wife "Frau." → FRAU, once "Millerin." → MILLERIN). Five monologues stand under
// their scene's heading with no speaker's heading ("Louise allein."): UNNAMED names who speaks them.
//
// Passages: the play is prose. Each speech is one paragraph of the print, which groupPlayLines (scripts/lib/
// chunker.mjs, bound to German) cuts at its sentences and clauses into pieces about a line of the source long
// (PLAY_LINE_MAX, as the English plays' prose) and groups as it groups the lines of a scene, each speech opening with
// its speaker's name; a passage keeps going to the end of the speaker's sentence, up to sentenceMax 640 (672 scaled).
// Eight passages still end mid-sentence (1.15% as cut, CUT_LIMIT): five lines of the letters Wurm dictates and Miller
// reads out, which the print closes with the quotation mark alone, two sentences longer than a card, cut at a comma,
// and one of Miller's speeches, which the print ends on a comma. Nothing is left out.
//
// Sections: one for each scene, labelled with the act and the scene as the print heads them, in its spelling:
// "Erster Akt, Erste Szene" to "Fünfter Akt, Lezte Szene".

import { pinned } from "../../lib/sources/pin.mjs";
import { playUnits, readDtaPlay } from "./die-raeuber.mjs";
import { dtaTei } from "./_dta.mjs";

export const DTA_DIR = "schiller_kabale_1784";
export const TEI_SHA256 = "62edad7851dbd8610dbbd4822c6d8ebc8619fb53da97ee50059d4eb6c2fd2ba1";
/** The share of passages, as cut, that may end mid-sentence (see the header): 8 of 694. */
export const CUT_LIMIT = 0.012;

/** The section label for a division's headings: "Erster Akt, Erste Szene"; the cast list (the front) left out. */
export function sectionLabel(path) {
  if (path.length === 0) return null;
  if (path.length > 2) throw new Error(`kabale-und-liebe: a division "${path.join(" / ")}"`);
  return path.map((head) => head.replace(/\.$/, "")).join(", ");
}

/** Who speaks the monologues the print sets as paragraphs under their scene's heading ("Louise allein."). */
export const UNNAMED = {
  "Dritter Akt, Fünfte Szene": "LOUISE",
  "Vierter Akt, Zweite Szene": "FERDINAND",
  "Vierter Akt, Vierte Szene": "FERDINAND",
  "Vierter Akt, Achte Szene": "LADY",
  "Fünfter Akt, Vierte Szene": "FERDINAND",
};
/**
 * The two quotations the print never closes (see the header), closed where they end: the line of Louise's letter that
 * Wurm dictates before she stops writing, and the Lady's letter to the Prince, before her signature.
 */
export const QUOTE_FIXES = [
  ["Wenn ich nur loskommen könnte —", "Wenn ich nur loskommen könnte —“"],
  ["Stunde bin ich über der Gränze.", "Stunde bin ich über der Gränze.“"],
];
/**
 * The print's one misprint that makes no word, a space set a letter too early ("hefti gfragte"), a letter the DTA
 * leaves out ("worin" for the print's "worinn"), and the apostrophes the DTA keys as an opening single mark (‘).
 */
export const ERRATA = [
  ["weil ich zu hefti gfragte?", "weil ich zu heftig fragte?"],
  ["worin Sie einzig sind?", "worinn Sie einzig sind?"],
  ["Sey‘s Tod oder Leben", "Sey’s Tod oder Leben"],
  ["Einzige dann an‘s", "Einzige dann an’s"],
  ["Les‘ Er", "Les’ Er"],
];

/** The play's reading: prose, „…„ quotations, the monologues' speakers, the quotation marks and errata to set right. */
export const OPTIONS = { label: sectionLabel, verse: false, unnamed: UNNAMED, quotes: { closers: "", lowCloses: true }, quoteFixes: QUOTE_FIXES, errata: ERRATA };

export default {
  id: "kabale-und-liebe",
  title: "Kabale und Liebe",
  englishTitle: "Intrigue and Love",
  language: "de",
  author: "Friedrich Schiller",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1784",
  description: "Von Millers Entschluss, dem Major sein Haus zu verbieten, über Wurms erzwungenen Brief bis zu Ferdinands und Louises Tod, das bürgerliche Trauerspiel in seinen fünf Akten.",
  // Lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  credit: { text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/schiller_kabale_1784" },
  books: [
    {
      title: "Kabale und Liebe",
      load: async () => pinned(await dtaTei("kernBelletristik", DTA_DIR), TEI_SHA256, `kabale-und-liebe: ${DTA_DIR}`),
      units: (xml, helpers) => playUnits(readDtaPlay(xml, OPTIONS).parts, helpers, { sentenceMax: 640 }),
    },
  ],
};
