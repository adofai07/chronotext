// Aus dem Leben eines Taugenichts, Joseph von Eichendorff (1788–1857): the novella in its first edition, "Aus dem Leben
// eines Taugenichts und das Marmorbild. Zwei Novellen nebst einem Anhange von Liedern und Romanzen", Berlin:
// Vereinsbuchhandlung, 1826, the famous original.
//
// Source: the Deutsches Textarchiv's TEI file eichendorff_taugenichts_1826 (copy: SBB-PK, Yw 10081<a> (RARA)), read
// from its core-corpus Belletristik ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256, the file
// pinned besides (TEI_SHA256). The DTA read it by OCR and had native speakers correct it against the print under its
// transcription rules; its XML is CC BY-SA 4.0, credited (`credit`). Edition: the 1826 first edition, the text first
// read; Gutenberg's #35312 (Insel, undated) differs from it in a few dozen places ("abzukühlen" for "abkühlen gehen",
// "nach Wien" for "nach W.") and modernises the spelling, and is not used.
//
// Cleaning, by the DTA prose reader in die-elixiere-des-teufels.mjs: _dta.mjs's spelling rule (ſ becomes s, the small e
// over a vowel ä, ö or ü, a word broken at a line's end joined); the print's spelling and punctuation stay ("braußte",
// "Brodt", "Kammeraden", "In Feld und Wald und Strom und Feld"), and so do its own
// slips ("Mitagsstunde"); the print's apostrophe, keyed straight, is the curved one, and its comma, keyed five times as a
// low single quotation mark (‚), the comma (LOW_COMMAS); and the DTA's corrections are taken (its turned letters, "nnd"
// and "uud" for "und", and the quotation marks and full stops the print leaves out).
//
// Line breaks (scripts/works/de/_line-breaks.mjs): a "ck" the print breaks at a line's end as "k-k" is spelt as it
// spells it within a line ("Entdek-" / "kungen": "Entdeckungen"; ckAtBreaks).
//
// Left out: the volume's title page and table of contents, the subtitle under the novella's heading ("Novelle."), and
// everything after the novella in the volume (Das Marmorbild, the poems, the publisher's advertisements).
//
// Sections: the ten chapters, "Erstes Kapitel" to "Zehntes Kapitel". The songs the Taugenichts and the others sing are
// verse, each line on a line of its own and each stanza apart.
//
// Passages: each chapter grouped by sectionUnits (die-elixiere-des-teufels.mjs: groupBlocks, which cuts a sentence
// longer than a card at its clauses, after a comma where no ; or : will do, keeps a line of verse whole, and joins a
// fragment too short for a passage to a neighbour). Nothing is left out: groupBlocks reads every passage back against
// the text and throws otherwise.

import { dtaTei, sections } from "./_dta.mjs";
import { BREAK, curlyApostrophes, headingLabel, readDta, scenesOf, sectionUnits } from "./die-elixiere-des-teufels.mjs";

const ID = "aus-dem-leben-eines-taugenichts";
export const DTA_DIR = "eichendorff_taugenichts_1826";
export const TEI_SHA256 = "4e355e930c574717cf7b52d3cf0d08250942857f26db7e2fc84411312d0d8526";

/** The novella's heading in the volume, and the subtitle the print sets under it, which is left out. */
const TITLE = "Aus dem Leben eines Taugenichts.";
const SUBTITLE = "Novelle.";
/** What the volume prints after the novella, left out. */
const OTHER_PARTS = ["Das Marmorbild.", "Gedichte."];
/**
 * The commas the transcription keys as low single quotation marks (‚), five in the novella, each a comma on the page
 * (pp. 79, 126 read on the page images): set as commas.
 */
const LOW_COMMAS = 5;

const CHAPTERS = ["Erstes", "Zweites", "Drittes", "Viertes", "Fünftes", "Sechstes", "Siebentes", "Achtes", "Neuntes", "Zehntes"].map((n) => `${n} Kapitel`);

/** The novella as sections [{ label, scenes }]: its ten chapters, each a scene of paragraphs and songs. */
export function readNovella(xml) {
  const doc = readDta(xml, { what: ID, sha256: TEI_SHA256, ck: true });
  let commas = 0;
  const reading = (text) =>
    curlyApostrophes(
      text.replace(/‚/g, () => {
        commas++;
        return ",";
      }),
    );
  const read = (block) => {
    if (block.kind === "break") return BREAK;
    if (block.kind === "p") return { text: reading(block.text) };
    if (block.kind === "lg") return { lines: block.lines.map(reading) };
    throw new Error(`${ID}: a ${block.kind} block`);
  };
  const out = [];
  const others = [];
  let subtitle = 0;
  for (const run of sections(doc.body)) {
    const [part, chapter, deeper] = run.path;
    if (part !== TITLE) {
      others.push(part);
      continue;
    }
    if (deeper) throw new Error(`${ID}: a heading under ${chapter}: ${deeper}`);
    if (!chapter) {
      for (const block of run.blocks) {
        if (block.kind === "p" && block.text === SUBTITLE) subtitle++;
        else if (block.kind !== "break") throw new Error(`${ID}: text under the title: ${block.text ?? block.kind}`);
      }
      continue;
    }
    const scenes = scenesOf(run.blocks, read, `${ID}: ${chapter}`);
    // A rule falls only under a chapter's heading and at its end.
    if (scenes.length !== 1) throw new Error(`${ID}: ${chapter} has ${scenes.length} scenes`);
    out.push({ label: headingLabel(chapter), scenes });
  }
  if (commas !== LOW_COMMAS) throw new Error(`${ID}: ${commas} commas keyed as ‚, not ${LOW_COMMAS}`);
  if (subtitle !== 1) throw new Error(`${ID}: the subtitle found ${subtitle} times`);
  if ([...new Set(others)].join("|") !== OTHER_PARTS.join("|")) throw new Error(`${ID}: the volume's other parts are ${JSON.stringify([...new Set(others)])}`);
  if (out.map((s) => s.label).join("|") !== CHAPTERS.join("|")) throw new Error(`${ID}: the chapters are ${out.map((s) => s.label).join(", ")}`);
  return out;
}

export default {
  id: ID,
  title: "Aus dem Leben eines Taugenichts",
  englishTitle: "Memoirs of a Good-for-Nothing",
  language: "de",
  author: "Joseph von Eichendorff",
  category: "novels",
  yearLabel: "1826",
  description: "Der Müllerssohn, den der Vater als Taugenichts in die Welt schickt, wird Gärtner und Zolleinnehmer auf einem Schloss bei Wien, zieht mit seiner Geige über die Berge nach Italien und Rom und findet daheim die schöne gnädige Frau wieder, die keine Gräfin ist.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DTA_DIR}` },
  books: [
    {
      title: "Aus dem Leben eines Taugenichts",
      load: () => dtaTei("kernBelletristik", DTA_DIR),
      units: (xml, helpers) => readNovella(xml).flatMap(({ label, scenes }) => sectionUnits(scenes, helpers, { section: label, what: ID })),
    },
  ],
};
