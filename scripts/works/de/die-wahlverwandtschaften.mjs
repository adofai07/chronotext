// Die Wahlverwandtschaften, Johann Wolfgang von Goethe (1749–1832): the novel in its first edition (Tübingen: Cotta,
// 1809), in two parts.
//
// Source: the Deutsches Textarchiv's TEI files goethe_wahlverw01_1809 and goethe_wahlverw02_1809 (copy: Sammlung
// Wolfgang Klein), read by OCR and corrected by native speakers to the DTA's rules, from its core-corpus Belletristik
// ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256; each file is pinned besides (PARTS). The XML
// is CC BY-SA 4.0, credited (`credit`); the text itself is in the public domain.
// Edition: the first edition, the famous original; the Ausgabe letzter Hand (1828) differs from it in detail only. Its
// print is in Fraktur, and the DTA's is the one proofread transcription of an old printing.
//
// Cleaning: read as die-leiden-des-jungen-werthers.mjs reads Goethe's prose from the DTA (readDta, sectionsOf): the
// German works' spelling rule (ſ becomes s, the small e over a vowel ä, ö or ü, a word broken at a line's end joined),
// the DTA's corrections taken (`<corr>` over `<sic>`); the print's spelling and punctuation stay ("seyn", "Geschwister",
// "Vorsteherinn"). The apostrophe is the curved one throughout, and no space stands before a colon, semicolon,
// question or exclamation mark (germanSpacing). Errata (ERRATA), each read on the DTA's page images: the print's slips
// ("dek Kranken", "liebe oll" where the type of a letter is missing, "eingermaßen") and the transcription's (an umlaut
// left out, "weitlauftig"; long s and f, which Fraktur sets alike, "gypfernes", "Lusterscheinungen"). The words that a
// reading of Fraktur might confuse were found by swapping the letters it sets alike, and by the words one letter from a
// common one, against a word list of the DTA's other eighteenth- and nineteenth-century novels, and each was read on
// the scan.
//
// Left out: the title pages. The novel has no notes or apparatus, and nothing of its text is left out.
//
// Sections: the chapters of the two parts as the print heads them, "Erster Theil, Erstes Kapitel" to "Zweyter Theil,
// Achtzehntes Kapitel". The headings the print sets inside a chapter, over the letters ("Nachschrift der
// Vorsteherinn.", "Beylage des Gehülfen.", "Eduard an Charlotten."), the extracts from Ottilie's diary ("Aus Ottiliens
// Tagebuche.") and the novella the travelling companion tells ("Die wunderlichen Nachbarskinder. Novelle."), are lines
// of their own at the head of the piece they open, which follows a break; the narrative goes on in the same chapter
// after it, where the print goes on so.
//
// Passages: each chapter grouped scene by scene with groupBlocks, as Werther's letters are (sectionUnits): long
// sentences cut at their clauses, nothing left out, repeated or changed, a heading joined to the text after it. A scene
// ends at a printed rule between two paragraphs, which the DTA marks, and before a heading inside a chapter; the passage
// after a break opens after a hard break (`breakBefore`), which no merge crosses. This print sets a blank line between
// every two paragraphs, and measuring the gaps between the lines of every page image found no wider space that would
// mark a scene the DTA does not record.

import { dtaTei, sections } from "./_dta.mjs";
import { curlyApostrophes, errataFor, germanSpacing, label, readDta, scenesOf, sectionUnits, sectionsOf } from "./die-leiden-des-jungen-werthers.mjs";

const ID = "die-wahlverwandtschaften";

/** The two parts: their TEI files and digests, and the fixes each needs in its TEI file (see the header). */
export const PARTS = [
  { title: "Erster Theil", dirName: "goethe_wahlverw01_1809", sha256: "94544c8b3d88e5f0323406fcf15941400a703fc5d96489c24588fb0695abf6c6", fixes: [] },
  {
    title: "Zweyter Theil",
    dirName: "goethe_wahlverw02_1809",
    sha256: "7783c8e4a3864b2f3128d8cb63e9cc51c5316f2855a6a0229d51beaaf943372a",
    // A heading the transcription parts in two divisions, the first holding its first word alone (p. 175).
    fixes: [['<div n="2"> <head> <hi rendition="#g">Aus</hi><lb/>\n</head> </div> <div n="2"> <head> <hi rendition="#g">Ottiliens', '<div n="2"> <head> <hi rendition="#g">Aus<lb/>\nOttiliens']],
  },
];

/** Errata, [as read, as printed or meant, how many times], each read on the DTA's page images (see the header). */
export const ERRATA = [
  // The print's slips: a wrong letter, and letters its type left out.
  ["Zustand dek Kranken", "Zustand des Kranken"],
  ["mir so liebe oll und", "mir so liebevoll und"],
  ["stutzte eingermaßen,", "stutzte einigermaßen,"],
  // The transcription's: an umlaut left out, and long s and f, which Fraktur sets alike.
  ["so weitlauftig als", "so weitläuftig als"],
  ["ein gypfernes oder", "ein gypsernes oder"],
  ["die Lusterscheinungen zu", "die Lufterscheinungen zu"],
];

/** The novel's text as sections [{ label, paragraphs }] in reading order (see the header). */
export function wahlverwandtschaften(xmls, { errata = ERRATA } = {}) {
  const fixes = errataFor(errata, ID);
  const read = (text) => fixes.apply(germanSpacing(curlyApostrophes(text)));
  const runs = PARTS.flatMap((part, p) => {
    const doc = readDta(xmls[p], { what: `${ID}: ${part.dirName}`, sha256: part.sha256, fixes: part.fixes });
    return sections(doc.body).map((run) => ({ ...run, part }));
  });
  const labelOf = (run) => {
    const [chapter, ...heads] = run.path;
    if (!chapter) return null;
    if (!/^\S+ Kapitel\.$/.test(chapter)) throw new Error(`${ID}: a division "${chapter}" outside the chapters`);
    return { label: `${run.part.title}, ${label(chapter)}`, heads };
  };
  const out = sectionsOf(runs, { what: ID, labelOf, read });
  fixes.check();
  return out;
}

export default {
  id: ID,
  title: "Die Wahlverwandtschaften",
  englishTitle: "Elective Affinities",
  language: "de",
  author: "Johann Wolfgang von Goethe",
  category: "novels",
  yearLabel: "1809",
  description: "Eduard und Charlotte holen den Hauptmann und die junge Ottilie auf ihr Gut, die vier ziehen einander an wie die Stoffe der Chemie, und Eduards Leidenschaft für Ottilie führt zum Tod des Kindes, zur Entsagung und zu Ottiliens Tod.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${PARTS[0].dirName}` },
  books: [
    {
      title: "Die Wahlverwandtschaften",
      load: () => Promise.all(PARTS.map((part) => dtaTei("kernBelletristik", part.dirName))),
      units: (xmls, helpers) => {
        const units = wahlverwandtschaften(xmls).flatMap(({ label: section, paragraphs }) =>
          sectionUnits(scenesOf(paragraphs, `${ID}: ${section}`), helpers, { section, what: ID, quoteStyle: "low" }),
        );
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
