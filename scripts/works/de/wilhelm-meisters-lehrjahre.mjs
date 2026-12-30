// Wilhelm Meisters Lehrjahre, Johann Wolfgang von Goethe (1749–1832): the novel in its first edition, four volumes
// published by Johann Friedrich Unger (Berlin, 1795–96), in eight books.
//
// Source: the Deutsches Textarchiv's TEI files goethe_lehrjahre01_1795 to goethe_lehrjahre04_1796 (copy: BBAW, Goethe
// 396-1 to -4; the title pages of volumes 2 to 4 read "Frankfurt und Leipzig", and their text is Unger's, as the
// research compared on volume 2), read by OCR and corrected by native speakers to the DTA's rules, from its
// core-corpus Belletristik ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256; each file is
// pinned besides (VOLUMES). The XML is CC BY-SA 4.0, credited (`credit`); the text itself is in the public domain.
// Edition: the first edition, the famous original; Goethe's later printings (Cotta 1806, the Ausgabe letzter Hand of
// 1828) change little. Its print is in Unger's Fraktur, and the DTA's is the one proofread transcription of an old
// printing.
//
// Cleaning: read as die-leiden-des-jungen-werthers.mjs reads Goethe's prose from the DTA (readDta, sectionsOf): the
// German works' spelling rule (ſ becomes s, a word broken at a line's end joined), the DTA's corrections taken
// (`<corr>` over `<sic>`); the print's spelling and punctuation stay ("seyn", "Capitel", "Shakespear", "Philine").
// The apostrophe is the curved one throughout, and no space stands before a colon, semicolon, question or exclamation
// mark, and the hyphen of a compound, which the transcription keys as an en dash ("National–Theaters", "Tanz– und
// Fecht–Stunden"), is a hyphen (germanSpacing). The first three volumes close a quotation with the » they open it with (»Sollte Shakespear daran
// gedacht haben?»), the fourth with «: a closing » is set as «, as German closes guillemets and as the corpus reads them
// (closingGuillemets). The print opens Wilhelm's letter to Mariane (first book, chapter 16) with », which the
// transcription keys as „ (VOLUMES' fixes). Errata (ERRATA), each read on the DTA's page images, are the print's slips,
// which the transcription keeps as printed: a letter left out ("Forschritte", "Emfindung", "forzusetzen", "hre Hand"),
// misplaced ("wiede ran", "Lohario", "ehrenen"), doubled at a line's end ("Phili-linen") or misread by the compositor
// ("äustersten", "treffiichsten"); and the transcription's commas keyed as the low single quotation mark they look like.
// The words that a reading of Fraktur might confuse were found by swapping the letters
// it sets alike, and by the words one letter from a common one, against a word list of the DTA's other eighteenth- and
// nineteenth-century novels, and each was read on the scan.
//
// Line breaks (scripts/works/de/_line-breaks.mjs): a "ck" the print breaks at a line's end as "k-k" is spelt as it
// spells it within a line ("Stük-" / "ken": "Stücken", "erblik-" / "ken"; ckAtBreaks).
//
// Left out: the title pages, the note to the bookbinder where to bind in the settings of two songs, and Unger's
// advertisements at the ends of volumes 2 and 4. The novel has no notes or apparatus, and nothing of its text is left
// out: the songs of Mignon and the Harper and the poems read in it are set as verse, a line for each line, a blank line
// between two stanzas; the confessions of the "schöne Seele" are the sixth book.
//
// Sections: the chapters of the eight books as the print heads them, "Erstes Buch, Erstes Capitel" to "Achtes Buch,
// Zehntes Capitel" (the third volume spells "Dreizehntes Capitel" once, and heads one chapter "Zweytes Capitel," with a
// comma), and the sixth book, which has no chapters, "Sechstes Buch, Bekenntnisse einer schönen Seele". The heading the
// print sets inside the exequies of Mignon over the youths' song ("Die Jünglinge.") and the names it centres over the
// chorus's and the boys' parts ("Chor.", "Knaben.") are lines of their own at the head of the part they open, with no
// break between them.
//
// Passages: each chapter grouped scene by scene with groupBlocks, as Werther's letters are (sectionUnits): long
// sentences cut at their clauses, verse kept in its lines, nothing left out, repeated or changed, a heading or a
// singer's name joined to the text after it. A scene ends at a printed rule between two paragraphs, which the DTA
// marks; the passage after a break opens after a hard break (`breakBefore`), which no
// merge crosses. Measuring the gaps between the lines of every page image found no wider space that would mark a scene
// the DTA does not record.

import { dtaTei, sections } from "./_dta.mjs";
import { curlyApostrophes, errataFor, germanSpacing, label, readDta, scenesOf, sectionUnits, sectionsOf } from "./die-leiden-des-jungen-werthers.mjs";

const ID = "wilhelm-meisters-lehrjahre";
/** The title the print sets over each volume's text, above the books. */
const TITLE = "Wilhelm Meisters Lehrjahre.";

/** The four volumes: their TEI files and digests, and the fixes each needs in its TEI file (see the header). */
export const VOLUMES = [
  {
    dirName: "goethe_lehrjahre01_1795",
    sha256: "2e2a5b46bf4a06eb3c2cc58a1c62e61f4a3d0c9b27a0d7e826f0691b5b3e4c27",
    // The print opens Wilhelm's letter to Mariane with », as every quotation, which the transcription keys as „.
    fixes: [["„Unter der lieben Hülle", "»Unter der lieben Hülle"]],
  },
  { dirName: "goethe_lehrjahre02_1795", sha256: "9474f5ec8a3a731758413fae5f100f2accbde4fc7d191993d700c8d2beba86bc", fixes: [] },
  { dirName: "goethe_lehrjahre03_1795", sha256: "bd85e4f8cda0fc1ae2d8e9754eec5e9fb7611bfd615c86ed46fe9aac18d5efb2", fixes: [] },
  { dirName: "goethe_lehrjahre04_1796", sha256: "aa86eded54205f60dbc957b157f5eb04b6b6dfe5fc56cec34101b4fbb231ce1c", fixes: [] },
];

/** The singers' names the print centres over the chorus of Mignon's exequies, each a line of its own. */
const LINES = new Set(["Chor.", "Knaben."]);
/** The heading over the youths' song in the exequies, a singers' name like those. */
const YOUTHS = "Die Jünglinge.";

/** Errata, [as read, as printed or meant, how many times], each read on the DTA's page images (see the header). */
export const ERRATA = [
  // The print's slips: a letter left out, doubled, turned or put in the wrong place.
  ["schnellere Forschritte", "schnellere Fortschritte"],
  ["erst wiede ran gewahr", "erst wieder an gewahr"],
  ["Emfindung, Innigkeit", "Empfindung, Innigkeit"],
  ["weiter forzusetzen", "weiter fortzusetzen"],
  ["und Lohario nicht", "und Lothario nicht"],
  ["im äustersten Fall", "im äussersten Fall"],
  ["diese ehrenen Zierrathen", "diese ehernen Zierrathen"],
  ["druckte hre Hand", "druckte ihre Hand"],
  ["zur treffiichsten", "zur trefflichsten"],
  ["Verdacht fiel auf Phililinen", "Verdacht fiel auf Philinen"],
  // The transcription's: a comma keyed as the low single quotation mark it looks like.
  ["Zorn geben kann‚ bey", "Zorn geben kann, bey"],
  ["Mitleiden fühlten‚ aber", "Mitleiden fühlten, aber"],
  ["seinem Leibe war‚ hatte", "seinem Leibe war, hatte"],
  ["vorbereitet hatte‚ dann", "vorbereitet hatte, dann"],
  ["Bekanntschaften durch‚ die", "Bekanntschaften durch, die"],
];

/**
 * A closing guillemet as German sets it: the first three volumes close a quotation with », the way they open it
 * (»Sollte Shakespear daran gedacht haben?»), and a » set after a word or a mark, before a space, a mark or the
 * paragraph's end, becomes «, as the fourth volume sets it and as the corpus reads German guillemets.
 */
export const closingGuillemets = (text) => text.replace(/(?<=[\p{L}\p{N}.,;:!?…’)—])»(?=[\s.,;:!?)—]|$)/gu, "«");

/** The novel's text as sections [{ label, paragraphs }] in reading order (see the header). */
export function lehrjahre(xmls, { errata = ERRATA } = {}) {
  const fixes = errataFor(errata, ID);
  const read = (text) => fixes.apply(germanSpacing(closingGuillemets(curlyApostrophes(text))));
  const runs = VOLUMES.flatMap((volume, v) => {
    const doc = readDta(xmls[v], { what: `${ID}: ${volume.dirName}`, sha256: volume.sha256, fixes: volume.fixes, ck: true });
    return sections(doc.body);
  });
  const labelOf = (run) => {
    const [title, book, chapter, ...heads] = run.path;
    if (!title) return null;
    if (title !== TITLE || !/^\S+ Buch\.$/.test(book ?? "") || !chapter) throw new Error(`${ID}: a division "${run.path.join(" > ")}" outside the chapters`);
    // The youths' song in the exequies of Mignon, which the transcription heads as a division of its own: its singers'
    // name is a line, as the chorus's and the boys' are, and no break.
    return { label: `${label(book)}, ${label(chapter)}`, heads, apart: !heads.every((heading) => heading === YOUTHS) };
  };
  const out = sectionsOf(runs, { what: ID, labelOf, read, lines: LINES });
  fixes.check();
  return out;
}

export default {
  id: ID,
  title: "Wilhelm Meisters Lehrjahre",
  englishTitle: "Wilhelm Meister's Apprenticeship",
  language: "de",
  author: "Johann Wolfgang von Goethe",
  category: "novels",
  yearLabel: "1795–1796",
  description: "Der Kaufmannssohn Wilhelm Meister verlässt das Elternhaus für das Theater, zieht mit einer Schauspielertruppe, mit Mignon und dem Harfner durchs Land, spielt den Hamlet und findet durch die Turmgesellschaft zu Natalie.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${VOLUMES[0].dirName}` },
  books: [
    {
      title: "Wilhelm Meisters Lehrjahre",
      load: () => Promise.all(VOLUMES.map((volume) => dtaTei("kernBelletristik", volume.dirName))),
      units: (xmls, helpers) => {
        const units = lehrjahre(xmls).flatMap(({ label: section, paragraphs }) =>
          sectionUnits(scenesOf(paragraphs, `${ID}: ${section}`), helpers, { section, what: ID, quoteStyle: "reversed" }),
        );
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
