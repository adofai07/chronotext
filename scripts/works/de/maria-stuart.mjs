// Maria Stuart, Friedrich Schiller (1759–1805): the Trauerspiel as first printed, Tübingen: Cotta, 1801 (printed in
// Weimar).
//
// Source: the Deutsches Textarchiv's transcription schiller_stuart_1801, keyed twice by native speakers, read with
// scripts/works/de/_dta.mjs from its core corpus's Belletristik ZIP of 10 February 2026, which that helper pins by
// SHA-256; the TEI file's own digest is pinned here too (TEI_SHA256). The printing is the SUB Göttingen's copy of the
// first edition (8 P DRAM III, 3170), in Fraktur; the DTA supplies the few letters the copy has lost ("Un[b]edeutende")
// and marks two misprints with their correction, which _dta.mjs takes ("der segenvolle Tage" → "segenvollen").
// Licence: the DTA's XML is CC BY-SA 4.0 and the text itself is in the public domain (Schiller died in 1805), so the
// DTA is credited (`credit`).
//
// Edition: the first edition, the famous original, printed in Schiller's lifetime.
//
// Spelling: as printed, the typography normalised by _dta.mjs (ſ becomes s, a word broken at a line's end is joined).
// The print's spelling stays ("Uibungen", "seyn", "Oehm"). The print repeats the opening „ at the start of each line of
// verse a quotation runs over: settleQuotes drops the repeats. Straight apostrophes become ’.
//
// Corrections: the text was collated word by word with de.wikisource's transcription of another copy (revision
// 4424304 and its five subpages, every page validated), which sets the umlauts of capitals and a few spellings
// otherwise ("Über" for "Ueber"); where the two differ the DTA's page images decide. ERRATA puts right what the DTA
// misread or left out, each change made as often as it says and nowhere else: a word dropped twice ("Die Lebende hast
// du zu fürchten", "Die strengste Rechtsform sollte meine Unschuld"), a letter misread ("vor dir wenden" for "von",
// "Veträgen", "geschärftet"), and letters added ("Fotheringhayhapschloß").
//
// Scope: the five acts, from Kennedy's "Was macht ihr, Sir? Welch neue Dreistigkeit!" to Kent's "er ist zu Schiff nach
// Frankreich.". Left out: the title page, the list of characters, the place each act's heading names ("Erster Aufzug.
// Im Schloß zu Fotheringhay.") with the setting under it, the running heads and catchwords, and the printer's imprint.
// As in the English plays and most Spanish ones of the catalog, the stage directions go: those set between speeches,
// after a speaker's name and inside a speech.
//
// Speakers: in capitals, as the cards read them, and as the print heads them, which shortens none ("Elisabeth." →
// ELISABETH; Talbot is TALBOT or SCHREWSBURY and Elisabeth once KÖNIGIN, as the print heads them; "Leicester und Kent."
// → LEICESTER und KENT).
//
// Passages: the play is in verse, and each line keeps its line. The DTA keys a speech's lines as one paragraph with a
// line break after each, which the reading keeps; the print once breaks a word at the end of a line of verse
// ("Glaubens-" / "Verwandte"), which LINE_SPLITS splits again. groupPlayLines (scripts/lib/chunker.mjs, bound to
// German) groups the lines of a scene, two to six of a speech or a short exchange of several, each speech opening with
// its speaker's name, and keeps going to the end of the speaker's sentence. Nothing is left out.
//
// Sections: one for each scene, labelled with the act and the scene as the print heads them, in its spelling:
// "Erster Aufzug, Erster Auftritt" to "Fünfter Aufzug, Letzter Auftritt".

import { pinned } from "../../lib/sources/pin.mjs";
import { playUnits, readDtaPlay } from "./die-raeuber.mjs";
import { dtaTei } from "./_dta.mjs";

export const DTA_DIR = "schiller_stuart_1801";
export const TEI_SHA256 = "97f34f68f53e1fbfafc2cb8c426ce32de486fd9b659a4c40ad2ee340f4c08715";

/**
 * The section label for a division's headings: "Erster Aufzug, Erster Auftritt", the act's heading without the place
 * it names ("Erster Aufzug. Im Schloß zu Fotheringhay."); the cast list left out.
 */
export function sectionLabel(path) {
  if (path[0] === "Personen.") return null;
  if (path.length < 1 || path.length > 2) throw new Error(`maria-stuart: a division "${path.join(" / ")}"`);
  return [path[0].replace(/\..*$/, ""), ...path.slice(1).map((head) => head.replace(/\.$/, ""))].join(", ");
}

/** The text's errata (see the header): the DTA's misreadings and the words it leaves out, put right by the scans. */
export const ERRATA = [
  ["mit Veträgen", "mit Verträgen"],
  ["Fotheringhayhapschloß", "Fotheringhayschloß"],
  ["geschärftet,", "geschärfet,"],
  ["Herzen vor dir wenden", "Herzen von dir wenden"],
  ["Die Lebende hast du fürchten", "Die Lebende hast du zu fürchten"],
  ["Die strengste Rechtsform meine Unschuld", "Die strengste Rechtsform sollte meine Unschuld"],
];
/** The words the print breaks at the end of a line of verse. */
export const LINE_SPLITS = ["Glaubens-Verwandte"];

/** The play's reading: verse, „…“ quotations, the errata and the line the print breaks at a word. */
export const OPTIONS = { label: sectionLabel, verse: true, quotes: { closers: "" }, errata: ERRATA, lineSplits: LINE_SPLITS };

export default {
  id: "maria-stuart",
  title: "Maria Stuart",
  englishTitle: "Mary Stuart",
  language: "de",
  author: "Friedrich Schiller",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1801",
  description: "Vom Streit um Marias Schmuck im Schloss zu Fotheringhay über die Begegnung der beiden Königinnen bis zu Elisabeth, die nach der Hinrichtung allein zurückbleibt, das Trauerspiel in seinen fünf Aufzügen.",
  // Lines of verse stay on their own lines when passages are joined.
  joiner: "\n",
  credit: { text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/schiller_stuart_1801" },
  books: [
    {
      title: "Maria Stuart",
      load: async () => pinned(await dtaTei("kernBelletristik", DTA_DIR), TEI_SHA256, `maria-stuart: ${DTA_DIR}`),
      units: (xml, helpers) => playUnits(readDtaPlay(xml, OPTIONS).parts, helpers),
    },
  ],
};
