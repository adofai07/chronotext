// Pole Poppenspäler, Theodor Storm (1817–1888): the Novelle in its first book edition, "Waldwinkel. Pole Poppenspäler.
// Novellen", Braunschweig: George Westermann, 1875, pp. 113–222, after its first printing in the youth magazine
// Deutsche Jugend (1874), with Storm's afterword on writing for the young.
//
// Source: the Deutsches Textarchiv's TEI file storm_waldwinkel_1875, read from its complete Belletristik ZIP of 10
// February 2026, which scripts/works/de/_dta.mjs pins by SHA-256, the file pinned besides (TEI_SHA256). The DTA took
// the transcription from de.wikisource in October 2012, with the page images of the Wikimedia Commons scan of the book
// (File:Pole Poppenspäler.djvu, uploaded 2007, the only version), and gives it as CC0; credited (`credit`) as the other
// DTA texts are. Edition: the first edition in book form, which restores passages the magazine left out (the afterword
// says so). The proofreading: de.wikisource marks every page of the novella validated by two proofreaders (pagequality
// 4 in its dump of 1 December 2026; page 114, blank, 0); but its pages as they stand now have since been edited away
// from the print in many places ("Doktor" for its "Doctor", "Tür" for "Thür", a comma moved after the closing mark,
// words added or dropped at page breaks), so this module reads the DTA's copy of 2012, which keeps the print's text,
// and the two were collated word by word, every disagreement read on the page images: the 2012 text had the print's
// reading in each but one (ERRATA). Then ten passages drawn at random, with the first, middle and last, some 590 words,
// were read against the page images, and showed no slip: the text is shipped as proofread, with no caution. Gutenberg's
// #8919 comes from Projekt Gutenberg-DE and names no edition, and is not used.
//
// Cleaning, by the reader of effi-briest.mjs (novelText, and bunte-steine.mjs's DTA reader): the print's spelling and
// punctuation stay ("Thür", "Doctor", "erwiederte", "Principalkasperl", "Uebrigen") and so do the Bavarian of Lisei and
// her father ("I hab’ halt", "Buberl", "’s Lisei", "nit"). Typography: the transcription keys the print's dash (—) as
// an en dash, as de.wikisource sets it (DASHES: 246); its apostrophes and quotation marks are the print's.
// Errata (ERRATA), each read on the page image: a word the transcription doubles at a page break (pp. 167–168), and a
// capital it sets where the print goes on in lower case after a speech (p. 138) and a lower-case letter where the
// print has a capital ("ein Paar Strandvögel", p. 139), which both transcriptions share; both were found on pages read
// for other checks, two slips in some twenty pages.
//
// Left out: the title page and the table of contents; the other novella of the volume, "Waldwinkel".
//
// Sections: the novella has no chapters, so its passages are cited by the stage of the story they fall in, the passages
// divided into five equal runs: Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (TALE_STAGES.de in
// scripts/lib/corpus-rules.mjs); Storm's afterword ("Nachwort", pp. 221–222) follows as a section of its own. The print
// parts the story's scenes with asterisms, which the DTA marks as rules: each is a scene break, and the passage after
// it opens after a hard break (`breakBefore`), which no merge crosses. The watchman's call is verse.
//
// Passages: grouped scene by scene with novelUnits (effi-briest.mjs: groupBlocks, which cuts a sentence longer than a
// card at its clauses, joins a fragment too short for a passage to a neighbour, and reads every passage back against
// the text, so that nothing is left out). Paul Paulsen tells the story of his youth as one long speech, which the print
// opens with „ and closes many paragraphs later; a passage that starts or ends inside it reopens or closes it.

import { taleStagesFor } from "../../lib/corpus-rules.mjs";
import { dtaTei, sections } from "./_dta.mjs";
import { BREAK, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { novelText, novelUnits } from "./effi-briest.mjs";

const ID = "pole-poppenspaeler";
export const DTA_DIR = "storm_waldwinkel_1875";
export const TEI_SHA256 = "f92b7d0bf8559ae43cb0e41189d516117582e5842ef3deae0b292a8e32b1d950";

/** The novella's heading and the afterword's, as the TEI heads them, and the other novella of the volume, left out. */
export const HEADING = "Pole Poppenspäler.";
export const AFTERWORD = "Nachwort";
const OTHER = "Waldwinkel.";
/** The asterisms that part the story's scenes. */
const SCENE_BREAKS = 7;
/** The print's dashes, which the transcription keys as en dashes. */
const DASHES = 246;

/** Errata, [as read, as printed], each read on the DTA's page image (see the header). */
export const ERRATA = [
  ["mit dem dem Puppenspielerkinde", "mit dem Puppenspielerkinde"],
  ["liebs Brüderl!“ Dabei hackte", "liebs Brüderl!“ dabei hackte"],
  ["schrieen ein paar Strandvögel", "schrieen ein Paar Strandvögel"],
];

export const STAGES = taleStagesFor("de");

/** The story and the afterword, each as scenes for groupBlocks (scenesOf). */
export function readNovella(xml) {
  let dashes = 0;
  const text = novelText(xml, {
    what: ID,
    sha256: TEI_SHA256,
    errata: ERRATA,
    prepare: (raw) => raw.replace(/–/g, () => (dashes++, "—")),
  });
  const read = (block) => {
    if (block.kind === "break") return BREAK;
    if (block.kind === "p" && !block.within?.length) return { text: text.read(block.text) };
    if (block.kind === "lg" && !block.within?.length) return { lines: block.lines.map(text.read) };
    throw new Error(`${ID}: a ${block.kind} block`);
  };
  if (sections(text.doc.front).some((run) => run.type !== "contents")) throw new Error(`${ID}: front matter other than the contents`);
  const runs = sections(text.doc.body);
  if (runs.map((run) => run.path.join("|")).join(" / ") !== [OTHER, HEADING, AFTERWORD].join(" / ")) throw new Error(`${ID}: the body is ${JSON.stringify(runs.map((run) => run.path))}`);
  const story = scenesOf(runs[1].blocks, read, `${ID}: story`);
  const afterword = scenesOf(runs[2].blocks, read, `${ID}: afterword`);
  text.check();
  if (dashes !== DASHES) throw new Error(`${ID}: ${dashes} en dashes, not ${DASHES}`);
  if (story.length !== SCENE_BREAKS + 1 || afterword.length !== 1) throw new Error(`${ID}: ${story.length} scenes and ${afterword.length} in the afterword`);
  return { story, afterword };
}

/** The units: the story's, cited by the stage they fall in (five equal runs), then the afterword's. */
export function workUnits(xml, helpers) {
  const { story, afterword } = readNovella(xml);
  const units = novelUnits([{ label: ID, scenes: story }], helpers, ID);
  return [
    ...units.map((unit, i) => ({ ...unit, section: STAGES[Math.floor((i * STAGES.length) / units.length)] })),
    ...novelUnits([{ label: AFTERWORD, scenes: afterword }], helpers, ID),
  ];
}

export default {
  id: ID,
  title: "Pole Poppenspäler",
  englishTitle: "Paul the Puppeteer",
  language: "de",
  author: "Theodor Storm",
  category: "novels",
  yearLabel: "1875",
  description:
    "Der Drechslermeister Paul Paulsen erzählt, wie er als Junge die Puppenspielerfamilie Tendler aus Bayern und ihre Tochter Lisei kennenlernte, ihnen den zerbrochenen Kasperl reparierte und Jahre später Lisei wiederfand, die er heiratete, während ihn die Stadt seither Pole Poppenspäler nennt.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DTA_DIR}` },
  books: [
    {
      title: "Pole Poppenspäler",
      load: () => dtaTei("komplettBelletristik", DTA_DIR),
      units: workUnits,
    },
  ],
};
