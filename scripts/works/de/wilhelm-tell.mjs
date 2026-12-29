// Wilhelm Tell, Friedrich Schiller (1759–1805): the Schauspiel as first printed, Tübingen: Cotta, 1804 ("Zum
// Neujahrsgeschenk auf 1805").
//
// Source: the Deutsches Textarchiv's transcription schiller_tell_1804, keyed twice by non-native speakers, read with
// scripts/works/de/_dta.mjs from its core corpus's Belletristik ZIP of 10 February 2026, which that helper pins by
// SHA-256; the TEI file's own digest is pinned here too (TEI_SHA256). The printing is the Staatsbibliothek zu Berlin's
// copy of the first edition (Yr 8541<c>), in Fraktur. Licence: the DTA's XML is CC BY-SA 4.0 and the text itself is in
// the public domain (Schiller died in 1805), so the DTA is credited (`credit`).
//
// Edition: the first edition, printed in Schiller's lifetime and the famous text; the Theater of 1807 is posthumous.
//
// Spelling: as printed, the typography normalised by _dta.mjs (ſ becomes s, a word broken at a line's end is joined).
// The print's spelling stays ("Jezt", "Nahmen", "Hülfe", "seyn"). The print repeats the opening „ at the start of each
// line of verse a quotation runs over: settleQuotes drops the repeats.
//
// Corrections: the keyers were not native speakers, and their transcription confuses letters Fraktur sets alike (x and
// "rt": "Art" for "Axt"; long s and f: "sind’" for "find’", "trifft" for "trifst"; R and N, k and l, V and B). It was
// collated word by word with de.wikisource's transcription of another copy (revision 4424308 and its five subpages,
// every page validated), which comes from another impression of 1804, set again with its own spelling ("Jetzt",
// "Namen", "Tränen"); where the two differ the DTA's page images decide, and the spelling of the DTA's copy stays.
// ERRATA puts right the misreadings, each change made as often as it says and nowhere else, sets back the blank the
// print sets before an apostrophe ("Sie lieben ’s Land"), and adds the full stop the print leaves out at the foot of a
// page after Tell's account of his escape. The print's own forms stay ("’s eine schöne Mondennacht", "Altdorf").
//
// Scope: the five acts, from the Fischerknabe's song "Es lächelt der See, er ladet zum Bade" to Rudenz' "Und frei
// erklär’ ich alle meine Knechte.". Left out: the title page, the list of characters (the front), the running heads
// and catchwords, and the publisher's advertisement after the play. As in the English plays and most Spanish ones of
// the catalog, the stage directions go: those set between speeches, after a speaker's name and inside a speech;
// where one ends a speech whose words have no mark of their own, its full stop stays with them (withoutDirections,
// endedBy in die-raeuber.mjs).
//
// Speakers: in capitals, as the cards read them, and as the print heads them, which shortens none ("Walther Fürst" →
// WALTHER FÜRST, "Geßler" → GESSLER, "Walther Fürst und mehrere" → WALTHER FÜRST und MEHRERE).
//
// Passages: the play is in verse, and each line keeps its line, the songs' short lines too. The DTA keys a speech's
// lines as one paragraph with a line break after each, which the reading keeps; the print once breaks a word at the end
// of a line of verse ("Gewalt-" / "Beginnen"), which LINE_SPLITS splits again. groupPlayLines (scripts/lib/
// chunker.mjs, bound to German) groups the lines of a scene, two to six of a speech or a short exchange of several,
// each speech opening with its speaker's name, and keeps going to the end of the speaker's sentence. Nothing is left
// out.
//
// Sections: one for each scene, labelled with the act and the scene as the print heads them, in its spelling:
// "Erster Aufzug, Erste Scene" to "Fünfter Aufzug, Letzten Scene" (the print's heading of the last scene).

import { pinned } from "../../lib/sources/pin.mjs";
import { playUnits, readDtaPlay } from "./die-raeuber.mjs";
import { dtaTei } from "./_dta.mjs";

export const DTA_DIR = "schiller_tell_1804";
export const TEI_SHA256 = "24924ad63766d1cc39504b83afd15bf191b95089de7456031bc5a422af4ab27a";

/** The section label for a division's headings: "Erster Aufzug, Erste Scene"; the cast list (the front) left out. */
export function sectionLabel(path) {
  if (path.length === 0) return null;
  if (path.length !== 2) throw new Error(`wilhelm-tell: a division "${path.join(" / ")}"`);
  return path.map((head) => head.replace(/\.$/, "")).join(", ");
}

/**
 * The text's errata (see the header), as the DTA keys the words and as they stand: the DTA's misreadings, put right by
 * the scans (the Fraktur x read as "rt", ſ as f and f as ſ, R as N …), and the print's misprints that make no word.
 */
export const ERRATA = [
  ["gute Art verhütet", "gute Axt verhütet"],
  ["mit der Art den Kopf", "mit der Axt den Kopf"],
  ["mit der Art hab’ ich", "mit der Axt hab’ ich"],
  ["eure Art", "eure Axt"],
  ["mit der Art hat ihn", "mit der Axt hat ihn"],
  ["mit der Art?", "mit der Axt?"],
  ["Streitart", "Streitaxt"],
  ["überden end,", "überdenkend,"],
  ["Auch sind’ ich", "Auch find’ ich"],
  ["Naths,", "Raths,"],
  ["umgeseh’u,", "umgeseh’n,"],
  ["höchsteu", "höchsten"],
  ["Heroldsruf,der", "Heroldsruf, der"],
  ["wer leinem", "wer keinem"],
  ["Tas will", "Das will"],
  ["unter die der trügerische", "unter dir der trügerische"],
  ["genießen nich", "genießen nicht"],
  ["sürchten?", "fürchten?"],
  ["Apfel trifft vom", "Apfel trifst vom"],
  ["Kindeslinder", "Kindeskinder"],
  ["Schiff in Roth", "Schiff in Noth"],
  ["Zünste", "Zünfte"],
  ["willkommen’ Flammen", "willkommnen’ Flammen"],
  ["Vischoffshut", "Bischoffshut"],
  ["Sie nehn.", "Sie nahn."],
  // The blank the print sets before the apostrophe, which the DTA leaves out.
  ["Sie lieben’s Land", "Sie lieben ’s Land"],
  // The full stop that ends Tell's account of his escape, which the print leaves out at the foot of a page.
  ["aus der schlimmeren der Menschen", "aus der schlimmeren der Menschen."],
];
/** The words the print breaks at the end of a line of verse. */
export const LINE_SPLITS = ["Gewalt-Beginnen"];

/** The play's reading: verse, „…“ quotations, the errata and the line the print breaks at a word. */
export const OPTIONS = { label: sectionLabel, verse: true, quotes: { closers: "" }, errata: ERRATA, lineSplits: LINE_SPLITS };

export default {
  id: "wilhelm-tell",
  title: "Wilhelm Tell",
  englishTitle: "William Tell",
  language: "de",
  author: "Friedrich Schiller",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1804",
  description: "Vom Lied des Fischerknaben am Vierwaldstättersee über den Rütlischwur und den Apfelschuss bis zu Rudenz’ Wort, das seine Knechte frei erklärt, das Schauspiel in seinen fünf Aufzügen.",
  // Lines of verse stay on their own lines when passages are joined.
  joiner: "\n",
  credit: { text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/schiller_tell_1804" },
  books: [
    {
      title: "Wilhelm Tell",
      load: async () => pinned(await dtaTei("kernBelletristik", DTA_DIR), TEI_SHA256, `wilhelm-tell: ${DTA_DIR}`),
      units: (xml, helpers) => playUnits(readDtaPlay(xml, OPTIONS).parts, helpers),
    },
  ],
};
