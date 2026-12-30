// Immensee, Theodor Storm (1817–1888): the Novelle in the revised version readers know, as its first separate edition
// prints it: "Immensee", Berlin: Alexander Duncker, 1852 (out in December 1851), 61 pages.
//
// Source: the Deutsches Textarchiv's TEI file storm_immensee_1852 (copy: SBB-PK, 19 ZZ 8955), read from its core-corpus
// Belletristik ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256, the file pinned besides
// (TEI_SHA256). The DTA read it by OCR and had native speakers correct it against the print under its transcription
// rules; its XML is CC BY-SA 4.0, credited (`credit`). Edition: Storm first printed the story in the Volksbuch auf das
// Jahr 1850 für Schleswig, Holstein und Lauenburg (Altona, December 1849), then rewrote it for "Sommergeschichten und
// Lieder" (Duncker, 1851) and this separate edition; the rewritten text is the famous one, and Storm's later printings
// change only details (he came to write "Reinhard" for "Reinhardt"). Gutenberg's #6651 is a US school edition with an
// editor's notes, on a later text, and is not used.
//
// Cleaning, by the DTA reader of bunte-steine.mjs: _dta.mjs's spelling rule (ſ becomes s, a word broken at a line's end
// joined); the print's spelling and punctuation stay ("Reinhardt", "allmählig", "erwiederte", "Hülfe", "erstan", "auf
// stieg’", and the full stop it leaves out after "zu schlagen" on p. 58), and so does its way of giving speech without
// quotation marks ("Noch kein Licht! sagte er"); the print's apostrophe, keyed straight in most places, is the curved
// one. The DTA's one correction is not taken: "nahbelegenen" (Storm's North German "belegen", lying, which Der
// Schimmelreiter uses too) is no misprint, and stays as printed (TEI_FIXES). Errata (ERRATA), each read on the DTA's
// page images: two slips of the transcription, a comma for the print's full stop (p. 60: "Nie, sagte er. Sie ließ ihre
// Hand sinken") and a comma the print does not have (p. 16: "endlich sah er sie"). The space the print sets before a
// semicolon or an exclamation mark in two lines of the songs ("Bin ich so schön ;", "Ueber die braune Haid !") goes, as
// German sets the marks now (typography in bunte-steine.mjs).
//
// Left out: the title pages; the printer's line and the publisher's advertisements at the end.
//
// Sections: the ten chapters, each labelled with its heading, the first and the last both "Der Alte", as printed (the
// book file lists the label once, and the reader shows the two chapters apart, as runs of passages). The songs and
// rhymes (Reinhardt's poem in his parchment book, the zither girl's song, the folk songs Reinhardt reads to Elisabeth
// and Erich) are verse, each line on a line of its own and each stanza apart. A rule ends three chapters; none falls
// inside one.
//
// Passages: each chapter grouped by storyUnits (bunte-steine.mjs), which groups with sectionUnits
// (die-elixiere-des-teufels.mjs: groupBlocks, which cuts a sentence longer than a card at its clauses, keeps a line of
// verse whole, joins a fragment too short for a passage to a neighbour, and reads every passage back against the text,
// so that nothing is left out).

import { dtaTei, sections } from "./_dta.mjs";
import { BREAK, headingLabel, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { dtaText, storyUnits, typography } from "./bunte-steine.mjs";

const ID = "immensee";
export const DTA_DIR = "storm_immensee_1852";
export const TEI_SHA256 = "5dc3fe35455390acbdfe86fbe4b95e02ff274d7dfaeae1b12b71860ba05bc549";

/** The DTA's correction that mends no misprint, set back to the print's word: [as the file has it, as read]. */
export const TEI_FIXES = [["<choice><sic>nahbelegenen</sic><corr>nahgelegenen</corr></choice>", "nahbelegenen"]];

/** Errata, [as read, as printed]: the transcription's slips, each read on the DTA's page image (pp. 60 and 16). */
export const ERRATA = [
  ["Nie, sagte er, Sie ließ", "Nie, sagte er. Sie ließ"],
  ["endlich sah, er sie", "endlich sah er sie"],
];

/** The chapters' headings, as labels: the first and the last are both "Der Alte", as printed. */
export const LABELS = [
  "Der Alte", "Die Kinder", "Im Walde", "Da stand das Kind am Wege", "Daheim", "Ein Brief", "Immensee",
  "Meine Mutter hat’s gewollt", "Elisabeth", "Der Alte",
];

/** The story as chapters [{ label, scenes }], each one scene of paragraphs and songs. */
export function readStory(xml) {
  // The space before a mark in two lines of the songs ("Bin ich so schön ;", "Ueber die braune Haid !").
  const text = dtaText(xml, { what: ID, sha256: TEI_SHA256, fixes: TEI_FIXES, errata: ERRATA, expected: { spaces: 2 } });
  const out = [];
  for (const run of sections(text.doc.body)) {
    const [chapter, deeper] = run.path;
    if (!chapter || deeper) throw new Error(`${ID}: text under ${JSON.stringify(run.path)}`);
    const label = typography(headingLabel(chapter), {});
    const scenes = scenesOf(
      run.blocks,
      (block) => {
        if (block.kind === "break") return BREAK;
        if (block.kind === "p" && !block.within?.length) return { text: text.read(block.text) };
        if (block.kind === "lg" && !block.within?.length) return { lines: block.lines.map(text.read) };
        throw new Error(`${ID}: a ${block.kind} block in ${label}`);
      },
      `${ID}: ${label}`,
    );
    // A rule falls only at a chapter's end.
    if (scenes.length !== 1) throw new Error(`${ID}: ${label} has ${scenes.length} scenes`);
    out.push({ label, scenes });
  }
  text.check();
  if (out.map((s) => s.label).join("|") !== LABELS.join("|")) throw new Error(`${ID}: the chapters are ${out.map((s) => s.label).join(", ")}`);
  return out;
}

export default {
  id: ID,
  title: "Immensee",
  englishTitle: "Immensee",
  language: "de",
  author: "Theodor Storm",
  category: "novels",
  yearLabel: "1849",
  description: "Der alte Reinhardt erinnert sich an Elisabeth, seine Gefährtin aus Kindertagen, die während seiner Studienjahre auf Wunsch ihrer Mutter seinen Schulfreund Erich heiratete, und an den Besuch auf Erichs Gut am Immensee, nach dem er für immer fortging.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DTA_DIR}` },
  books: [
    {
      title: "Immensee",
      load: () => dtaTei("kernBelletristik", DTA_DIR),
      units: (xml, helpers) => readStory(xml).flatMap(({ label, scenes }) => storyUnits(scenes, helpers, { section: label, what: ID })),
    },
  ],
};
