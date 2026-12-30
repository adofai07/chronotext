// Der Sandmann, E. T. A. Hoffmann (1776–1822): the first of the Nachtstücke, in their first and only lifetime edition,
// "Nachtstücke, herausgegeben von dem Verfasser der Fantasiestücke in Callots Manier. Erster Theil", Berlin: in der
// Realschulbuchhandlung, 1817 on its title page, published in November 1816, the year it is dated by.
//
// Source: the Deutsches Textarchiv's TEI file hoffmann_nachtstuecke01_1817 (copy: SBB-PK, 19 ZZ 4975-1/2), read from
// its core-corpus Belletristik ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256, the file pinned
// besides (TEI_SHA256). The DTA read it by OCR and had native speakers correct it against the print under its
// transcription rules; its XML is CC BY-SA 4.0, credited (`credit`). Edition: the only one Hoffmann saw. Gutenberg's
// #6341 comes from Projekt Gutenberg-DE and is not used.
//
// Cleaning, by the DTA prose reader in die-elixiere-des-teufels.mjs: _dta.mjs's spelling rule (ſ becomes s, the small e
// over a vowel ä, ö or ü, a word broken at a line's end joined); the print's spelling and punctuation stay ("seyn",
// "Fantasie", "niemahls", the "ꝛc." that ends two letters, the full stop it leaves out in "bemeistern wollte Deshalb"),
// the print's apostrophe, keyed straight, is the curved one, and the DTA's corrections of misprints are taken ("Sehkraft",
// "Siegmund", "halbleise", and the closing marks the print leaves out after the nurse's tale and Coppelius' words at the hearth). Fixes (TEI_FIXES): two paragraphs the DTA ends
// inside a sentence at a page's end, each joined to the page after it, which the print runs on (p. 1: "Etwas
// entsetzli-" / "ches"; p. 72: "— Da" / "packte ihn der Wahnsinn"). Errata (ERRATA), read on the DTA's page images: the
// closing marks of two speeches the narrative goes on after in the same paragraph, which the print leaves out, without
// which grouping would read the narrative after them as speech.
//
// Line breaks (scripts/works/de/_line-breaks.mjs): a "ck" the print breaks at a line's end as "k-k" is spelt as it
// spells it within a line ("rük-" / "ken": "rücken"; ckAtBreaks).
//
// Left out: the volume's title page and the three other stories it holds (Ignaz Denner, Die Jesuiterkirche in G., Das
// Sanctus), and the story's heading, which is the title.
//
// Sections: the three letters, each labelled with its number and its heading as printed ("Erster Brief, Nathanael an
// Lothar", "Zweiter Brief, Clara an Nathanael", "Dritter Brief, Nathanael an Lothar"), since the first and the third are
// headed alike, and the narrator's account, which the print sets after a rule under the third letter with no heading
// ("Erzählung", as the narrator calls what he undertakes to tell, "was ich Dir, günstiger Leser! zu erzählen
// unternommen").
//
// Passages: each section grouped by sectionUnits (die-elixiere-des-teufels.mjs: groupBlocks, which cuts a sentence
// longer than a card at its clauses and joins a fragment too short for a passage to a neighbour); a passage never runs
// across the rule that parts the account's two scenes, after Nathanael's return to G. (`breakBefore`). Nothing is left
// out: groupBlocks reads every passage back against the text and throws otherwise.

import { dtaTei, sections } from "./_dta.mjs";
import { BREAK, curlyApostrophes, errataFor, headingLabel, readDta, scenesOf, sectionUnits } from "./die-elixiere-des-teufels.mjs";

const ID = "der-sandmann";
export const DTA_DIR = "hoffmann_nachtstuecke01_1817";
export const TEI_SHA256 = "b5ad602699a2a55cab468ccf872ac1eae428ae3a1dac52a3de81826917d35371";

/** The story's heading in the volume, as the DTA keys it (its full stop in another type). */
const TITLE = "Der Sandmann .";
/** The other stories of the volume, which follow it and are left out. */
const OTHER_STORIES = ["Ignaz Denner.", "Die Jesuiterkirche in G.", "Das Sanctus ."];

/**
 * Two paragraphs the DTA ends inside a sentence at a page's end, each joined to the next as the print runs them on
 * (p. 1: "Etwas entsetzli-" / "ches ist in mein Leben getreten!"; p. 72: "— Da" / "packte ihn der Wahnsinn", the page
 * after opening flush), [as the file has it, as read].
 */
export const TEI_FIXES = [
  ['entſetzli¬</p><lb/>\n<fw type="sig" place="bottom">A<lb/>\n</fw> <p>\n<pb n="2" facs="#f0010"/>', 'entſetzli¬<lb/>\n<fw type="sig" place="bottom">A<lb/>\n</fw>\n<pb n="2" facs="#f0010"/>'],
  ['trafen. — Da<lb/>\n</p> <p>\n<pb n="73" facs="#f0081"/>', 'trafen. — Da<lb/>\n<pb n="73" facs="#f0081"/>'],
];

/**
 * Errata, [as read, as set here]: the closing marks the print leaves out after two speeches the narrative goes on
 * after in the same paragraph (pp. 58, 70), each read on the page image.
 */
export const ERRATA = [
  ["mit ihr! das war nun dem Nathanael", "mit ihr!“ das war nun dem Nathanael"],
  ["laß los! — Es waren Spalanzani", "laß los!“ — Es waren Spalanzani"],
];

/** The letters' numbers, which tell the first and the third letter apart: both are headed "Nathanael an Lothar". */
const ORDINALS = ["Erster", "Zweiter", "Dritter"];
/** The narrator's account after the letters, which the print sets after a rule with no heading. */
const NARRATIVE = "Erzählung";

/**
 * The story as sections [{ label, scenes }]: the three letters, each labelled with its number and its heading
 * ("Erster Brief, Nathanael an Lothar"), and the narrator's account, which the print sets after a rule under the third
 * letter, with a rule between its two scenes.
 */
export function readStory(xml) {
  const doc = readDta(xml, { what: ID, sha256: TEI_SHA256, fixes: TEI_FIXES, ck: true });
  const errata = errataFor(ERRATA, ID);
  const read = (block) => {
    if (block.kind === "break") return BREAK;
    if (block.kind === "p") return { text: curlyApostrophes(errata.apply(block.text)) };
    throw new Error(`${ID}: a ${block.kind} block`);
  };
  const out = [];
  const others = [];
  for (const run of sections(doc.body)) {
    const [story, letter, deeper] = run.path;
    if (story !== TITLE) {
      others.push(story);
      continue;
    }
    if (deeper) throw new Error(`${ID}: a heading under ${letter}: ${deeper}`);
    const scenes = scenesOf(run.blocks, read, `${ID}: ${letter ?? story}`);
    if (!letter) {
      if (scenes.length) throw new Error(`${ID}: text under the story's title`);
      continue;
    }
    const number = out.length;
    if (number >= ORDINALS.length) throw new Error(`${ID}: a fourth letter, ${letter}`);
    const [own, ...after] = scenes;
    out.push({ label: `${ORDINALS[number]} Brief, ${headingLabel(letter)}`, scenes: [own] });
    // The narrator's account: the scenes after the rule that ends the third letter.
    if (after.length && number !== ORDINALS.length - 1) throw new Error(`${ID}: a rule inside ${letter}`);
    if (after.length) out.push({ label: NARRATIVE, scenes: after });
  }
  errata.check();
  if ([...new Set(others)].join("|") !== OTHER_STORIES.join("|")) throw new Error(`${ID}: the volume's other stories are ${JSON.stringify([...new Set(others)])}`);
  if (out.length !== 4 || out[3].label !== NARRATIVE || out[3].scenes.length !== 2) throw new Error(`${ID}: the story reads as ${out.map((s) => `${s.label} (${s.scenes.length})`).join(", ")}`);
  return out;
}

export default {
  id: ID,
  title: "Der Sandmann",
  englishTitle: "The Sandman",
  language: "de",
  author: "E. T. A. Hoffmann",
  category: "novels",
  yearLabel: "1816",
  description: "Der Student Nathanael erkennt im Wetterglashändler Coppola den Advokaten Coppelius wieder, den Sandmann seiner Kindheit, verliebt sich durch dessen Perspektiv in Spalanzanis Automat Olimpia und stürzt sich im Wahnsinn vom Turm, erzählt in drei Briefen und dem Bericht des Erzählers.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DTA_DIR}` },
  books: [
    {
      title: "Der Sandmann",
      load: () => dtaTei("kernBelletristik", DTA_DIR),
      units: (xml, helpers) => readStory(xml).flatMap(({ label, scenes }) => sectionUnits(scenes, helpers, { section: label, what: ID })),
    },
  ],
};
