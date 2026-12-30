// Stopfkuchen. Eine See- und Mordgeschichte, Wilhelm Raabe (1831–1910): the novel in its first book edition, Berlin:
// Otto Janke, 1891, 284 pages, after its first printing in the Deutsche Roman-Zeitung (1891).
//
// Source: the Deutsches Textarchiv's TEI file raabe_stopfkuchen_1891 (copy: ZLB Berlin, III 52335), read from its
// core-corpus Belletristik ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256, the file pinned
// besides (TEI_SHA256). The DTA keyed it twice by native speakers and compared the two; its XML is CC BY-SA 4.0,
// credited (`credit`). Edition: the first edition, Raabe's text as he published it; Gutenberg has no German text of the
// novel.
//
// Cleaning, by the Fontane reader of effi-briest.mjs (novelText, and bunte-steine.mjs's DTA reader): _dta.mjs's
// spelling rule (ſ becomes s, a word broken at a line's end joined); the print's spelling and punctuation stay ("Thür",
// "todt", "Brod", "blos", "Vervehmung", "Isotheren! Isothermen!"), and so do its slips ("seinem bestem Jugendfreund",
// "Letzeren") and the stammer "J, j, j, ja". The DTA takes the print's corrections where it marks a misprint, and
// supplies the letters the margin of its copy cuts off. The print's apostrophe, keyed straight, is the curved one, and
// a dash set against the word before it and with a space after it gets its space ("Stopf — bester Freund", once;
// typography in bunte-steine.mjs). Fixes in the TEI (TEI_FIXES): the foot of the last page but one (p. 283) is torn in
// the DTA's copy, which loses some twenty letters ("A[ls ich dan]n auch auf Deck stieg …") and the word "hier?“" with
// its closing mark, of which the transcription keys only the mark's tail as „; they are read from a second copy of the
// same edition, archive.org's bub_gb_OpgnAAAAMAAJ (Google's scan), whose p. 283 is whole, the letters each gap counts
// matching. Errata (ERRATA), each read on the DTA's page image: a closing single mark the print sets damaged (p. 118);
// the quotation marks the print leaves out (pp. 25, 179), sets the wrong way up (p. 146) or sets where nothing is open
// (p. 2), without which grouping would read narrative as speech or speech as narrative; and the hyphen of
// "Siebenjährige-Kriegs-Heros", which the print sets raised, so that it reads as a closing mark (p. 185).
//
// Left out: the title pages and the half-title; the line "Ende." after the story and the printer's line under it.
//
// Sections: the novel has no chapters. Eduard writes it at sea, on his way home to Africa, in sittings the print parts
// with an asterism, which the DTA marks as rules: each is a scene break, and the passage after it opens after a hard
// break (`breakBefore`), which no merge crosses. The line the print sets over the first page, "Wieder an Bord! —",
// opens the first passage, on a line of its own. The passages are cited by the stage of the story they fall in, the
// passages divided into five equal runs: Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (TALE_STAGES.de in
// scripts/lib/corpus-rules.mjs). The songs Stopfkuchen hums are verse.
//
// Passages: grouped scene by scene with novelUnits (effi-briest.mjs: groupBlocks, which cuts a sentence longer than a
// card at its clauses, joins a fragment too short for a passage to a neighbour, and reads every passage back against
// the text, so that nothing is left out). Eduard's account quotes Stopfkuchen's long talk in „…“, and that talk quotes
// others in ‚…‘ and „…“: a quotation of any of these that a passage cuts is closed and reopened. In Störzer's confession,
// as Stopfkuchen gives it, the print sets the words Störzer heard from others in the same ‚…‘ as his own, so that the
// marks do not tell the levels apart, and the two passages where Kienbaum's greeting is cut keep their single marks
// unpaired, as the count of the print's marks leaves them.

import { taleStagesFor } from "../../lib/corpus-rules.mjs";
import { dtaTei, sections } from "./_dta.mjs";
import { BREAK, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { novelText, novelUnits } from "./effi-briest.mjs";

const ID = "stopfkuchen";
export const DTA_DIR = "raabe_stopfkuchen_1891";
export const TEI_SHA256 = "8433b2b58491fbb9e947ae8ac80dba992a05bfe23609df0b4692ceb08a18ce37";

/** The line the print sets over the first page, the DTA's heading of the text. */
export const MOTTO = "Wieder an Bord! —";
/** The line that ends the story, left out. */
const END = "Ende.";
/** The asterisms that part the sittings. */
const SCENE_BREAKS = 31;

/**
 * Fixes in the TEI, [as the file has it, as read]: the torn foot of p. 283, read from archive.org's copy of the same
 * edition (see the header). Each gap's letters, as that copy prints them, are as many as the DTA counts.
 */
export const TEI_FIXES = [
  ['A<gap unit="chars" quantity="10"/>n auch auf Deck', "Als ich dann auch auf Deck"],
  ['Ander<gap unit="chars" quantity="10"/>elberg aus dem Meer', "Anderen den Tafelberg aus dem Meer"],
  ['<gap unit="chars" quantity="3"/>lärt wurde', "erklärt wurde"],
  ['<gap unit="chars" quantity="5"/>en und fragen:', "greifen und fragen:"],
  ["Du biſt wieder<lb/>\n„ — — — —", "Du biſt wieder<lb/>\nhier?“ — — — —"],
];

/** Errata, [as read, as printed or meant], each read on the DTA's page image (see the header). */
export const ERRATA = [
  // A closing single mark the print sets damaged (p. 118).
  ["auf die Lateinschule? — ‚J, j, j, ja", "auf die Lateinschule?‘ — ‚J, j, j, ja"],
  // Opening marks the print leaves out: of a question it closes with “ (p. 179), and where Störzer's speech goes on
  // after "sagt Störzer" (p. 25).
  ["Finsterniß stellen: Wer hatte eigentlich", "Finsterniß stellen: „Wer hatte eigentlich"],
  ["„Komm, Eduard,“ sagt Störzer, wir wollen", "„Komm, Eduard,“ sagt Störzer, „wir wollen"],
  // A closing mark the print sets the wrong way up (p. 146), and one it sets where nothing is open (p. 2).
  ["auf meinem —‘„", "auf meinem —‘“"],
  ["und Alles diesem Zweck erspart.“", "und Alles diesem Zweck erspart."],
  // The hyphen of a compound, which the print sets raised, where it reads as a closing mark (p. 185).
  ["dieser erhabene Siebenjährige“ Kriegs-Heros", "dieser erhabene Siebenjährige-Kriegs-Heros"],
];

export const STAGES = taleStagesFor("de");

/** The story as scenes for groupBlocks (scenesOf), the motto a line of its own at the head of the first. */
export function readStory(xml) {
  const text = novelText(xml, { what: ID, sha256: TEI_SHA256, fixes: TEI_FIXES, errata: ERRATA, expected: { dashes: 1 } });
  for (const part of [text.doc.front, text.doc.back]) {
    if (sections(part).some((run) => run.blocks.some((block) => block.kind !== "break"))) throw new Error(`${ID}: matter outside the body`);
  }
  const runs = sections(text.doc.body);
  if (runs.length !== 1 || runs[0].path.join() !== MOTTO) throw new Error(`${ID}: the body is ${JSON.stringify(runs.map((run) => run.path))}`);
  const blocks = runs[0].blocks;
  let ends = 0;
  const story = scenesOf(
    [{ kind: "motto" }, ...blocks],
    (block) => {
      if (block.kind === "motto") return { text: text.read(MOTTO), line: true };
      if (block.kind === "break") return BREAK;
      if (block.kind === "p" && !block.within?.length && block.text === END && block === blocks.at(-1)) {
        ends++;
        return null;
      }
      if (block.kind === "p" && !block.within?.length) return { text: text.read(block.text) };
      if (block.kind === "lg" && !block.within?.length) return { lines: block.lines.map(text.read) };
      throw new Error(`${ID}: a ${block.kind} block in the story`);
    },
    ID,
  );
  text.check();
  if (ends !== 1) throw new Error(`${ID}: "${END}" found ${ends} times at the story's end, not once`);
  if (story.length !== SCENE_BREAKS + 1) throw new Error(`${ID}: the story reads as ${story.length} scenes, not ${SCENE_BREAKS + 1}`);
  return story;
}

/** The units, cited by the stage of the story they fall in (the units divided into five equal runs). */
export function workUnits(xml, helpers) {
  const units = novelUnits([{ label: ID, scenes: readStory(xml) }], helpers, ID);
  return units.map((unit, i) => ({ ...unit, section: STAGES[Math.floor((i * STAGES.length) / units.length)] }));
}

export default {
  id: ID,
  title: "Stopfkuchen",
  englishTitle: "Tubby Schaumann",
  language: "de",
  author: "Wilhelm Raabe",
  category: "novels",
  yearLabel: "1891",
  description:
    "Auf der Rückfahrt nach Südafrika schreibt Eduard auf, wie er in der Heimat seinen dicken Schulfreund Heinrich Schaumann, genannt Stopfkuchen, auf der verrufenen Roten Schanze besuchte und von ihm erfuhr, dass nicht der verfemte Bauer Quakatz den Viehhändler Kienbaum erschlagen hatte, sondern der Landbriefträger Störzer.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DTA_DIR}` },
  books: [
    {
      title: "Stopfkuchen",
      load: () => dtaTei("kernBelletristik", DTA_DIR),
      units: workUnits,
    },
  ],
};
