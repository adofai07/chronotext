// Der Schimmelreiter, Theodor Storm (1817–1888): the Novelle in its first book edition, Berlin: Gebrüder Paetel, 1888,
// revised from its first printing in the Deutsche Rundschau (April and May 1888), Storm's last work and his final text.
//
// Source: the Deutsches Textarchiv's TEI file storm_schimmelreiter_1888 (copy: SBB-PK, Yx 23989<a> R), read from its
// core-corpus Belletristik ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256, the file pinned
// besides (TEI_SHA256). The DTA keyed it twice by native speakers and compared the two; its XML is CC BY-SA 4.0,
// credited (`credit`). Edition: the book edition is the author's final text. Gutenberg's #74008 is a US school edition
// (Boston: Ginn, 1908) and is not used.
//
// Cleaning, by the DTA reader of bunte-steine.mjs: _dta.mjs's spelling rule (ſ becomes s, a word broken at a line's end
// joined); the print's spelling and punctuation stay ("Thür", "frug", "itzt", "Hauke Haien’s", the Low German "Hölp mi!
// Hölp mi! Du bist ja båwen Wåter …."), and so does its closing quotation mark, ” where German now sets “; the print's
// apostrophe, keyed straight, is the curved one. The DTA's five corrections are the book's own list of misprints
// ("Druckfehler-Berichtigung", at its end: "nordwärts", "nach Süden", "zu Osten", "Zacharies", "geschähe es, damit
// nur"), made where it says, and taken. Typography (typography in bunte-steine.mjs): the print's hyphen, which the
// transcription keys as an en dash in "Nord-West-Ecke", is the hyphen (twice). Erratum (ERRATA), read on the DTA's page
// image: a word the transcription shortens ("dann küßte er mitunter ihre Stirn", p. 110). The schoolmaster's tale is
// one long quotation, which the print opens with „ where he begins or takes it up again, runs on over many paragraphs
// without a mark to reopen it, its speeches inside it in the same marks, and closes with ” where the frame breaks in:
// kept as printed. A passage that ends inside it closes it, and one that starts inside it and closes it reopens it, as
// at any cut (groupProse), so that every passage keeps its marks paired.
//
// Left out: the title page and the copyright line; the list "Für binnenländische Leser", Storm's own glosses of the
// words of the marsh and the dike (Werfte, Fenne, Koog, Haf …), which are notes on the text rather than part of it, as
// footnotes are; and the printer's line, the list of misprints (made) and the publisher's advertisements at the end.
// Kept: the dedication to Storm's son Ernst, on the print's lines.
//
// Sections: the dedication ("Widmung"); the story has no headings (its two halves, the instalments of the Rundschau,
// meet at a new page with a large initial), so its passages are cited by the stage of the story they fall in, the
// passages divided into five equal runs: Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (TALE_STAGES.de in
// scripts/lib/corpus-rules.mjs). The print parts its scenes with a rule twenty-three times (where the outer narrator
// hands over to the rider's account, where the evening at the inn breaks into the schoolmaster's tale, where the tale
// moves on in time, and before the second half): each is a scene break, and the passage after it opens after a hard
// break (`breakBefore`), which no merge crosses.
//
// Passages: grouped by storyUnits (bunte-steine.mjs), which groups with sectionUnits (die-elixiere-des-teufels.mjs:
// groupBlocks, which cuts a sentence longer than a card at its clauses, joins a fragment too short for a passage to a
// neighbour, and reads every passage back against the text, so that nothing is left out).

import { taleStagesFor } from "../../lib/corpus-rules.mjs";
import { dtaTei, sections } from "./_dta.mjs";
import { BREAK, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { dtaText, storyUnits } from "./bunte-steine.mjs";

const ID = "der-schimmelreiter";
export const DTA_DIR = "storm_schimmelreiter_1888";
export const TEI_SHA256 = "2f758dcfccfff8e70616eaa198fc25ecfdc2333f4add3a2f51425e30a17e7f25";

/** The dedication, on the print's lines. */
export const DEDICATION = ["Meinem Sohn", "Ernst Storm,", "Rechtsanwalt und Notar", "in Husum", "zugeeignet."];
/** Storm's glosses for inland readers, left out: the heading and how many words they explain. */
const GLOSSES = { heading: "Für binnenländische Leser.", words: 19 };
/** The rules the print sets between the story's scenes, the one before its second half among them. */
const SCENE_BREAKS = 23;

/** Errata, [as read, as printed]: a slip of the transcription, read on the DTA's page image (p. 110). */
export const ERRATA = [["dann küßt er mitunter ihre Stirn", "dann küßte er mitunter ihre Stirn"]];

export const STAGES = taleStagesFor("de");

/** The dedication and the story, each as scenes for groupBlocks (scenesOf). */
export function readStory(xml) {
  const text = dtaText(xml, { what: ID, sha256: TEI_SHA256, errata: ERRATA, expected: { hyphens: 2 } });
  let dedication = null;
  let glosses = 0;
  for (const run of sections(text.doc.front)) {
    const blocks = run.blocks.filter((block) => block.kind !== "break");
    if (run.type === "copyright") continue;
    if (run.type === "dedication") {
      if (blocks.length !== 1 || blocks[0].text !== DEDICATION.join(" ")) throw new Error(`${ID}: the dedication reads "${blocks[0]?.text}"`);
      dedication = scenesOf([{ kind: "lg", lines: DEDICATION }], (block) => ({ lines: block.lines.map(text.read) }), ID);
    } else if (run.path.join() === GLOSSES.heading && blocks.every((block) => block.within?.includes("list"))) glosses = blocks.length;
    else throw new Error(`${ID}: front matter under ${JSON.stringify(run.path)} (${run.type})`);
  }
  if (!dedication || glosses !== GLOSSES.words) throw new Error(`${ID}: the front matter is not the dedication and the ${GLOSSES.words} glosses`);
  const blocks = sections(text.doc.body).flatMap((run) => {
    if (run.path.length) throw new Error(`${ID}: a heading in the story: ${JSON.stringify(run.path)}`);
    return run.blocks;
  });
  const story = scenesOf(
    blocks,
    (block) => {
      if (block.kind === "break") return BREAK;
      if (block.kind === "p" && !block.within?.length) return { text: text.read(block.text) };
      if (block.kind === "lg" && !block.within?.length) return { lines: block.lines.map(text.read) };
      throw new Error(`${ID}: a ${block.kind} block in the story`);
    },
    ID,
  );
  text.check();
  if (story.length !== SCENE_BREAKS + 1) throw new Error(`${ID}: the story reads as ${story.length} scenes, not ${SCENE_BREAKS + 1}`);
  return { dedication, story };
}

/**
 * The work's units: the dedication's, then the story's, cited by the stage of the story they fall in (the story's
 * units divided into five equal runs).
 */
export function workUnits(xml, helpers) {
  const { dedication, story } = readStory(xml);
  const what = ID;
  const units = storyUnits(story, helpers, { section: ID, what, closer: "”" });
  return [
    ...storyUnits(dedication, helpers, { section: "Widmung", what, closer: "”" }),
    ...units.map((unit, i) => ({ ...unit, section: STAGES[Math.floor((i * STAGES.length) / units.length)] })),
  ];
}

export default {
  id: ID,
  title: "Der Schimmelreiter",
  englishTitle: "The Rider on the White Horse",
  language: "de",
  author: "Theodor Storm",
  category: "novels",
  yearLabel: "1888",
  description: "In einem Wirtshaus hinterm Deich erzählt der Schulmeister einem Reisenden, dem im Sturm ein Reiter auf einem Schimmel begegnet ist, vom Deichgrafen Hauke Haien, der gegen das Misstrauen der Bauern einen neuen Deich baut und in der Sturmflut von 1756 mit Frau und Kind untergeht.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DTA_DIR}` },
  books: [
    {
      title: "Der Schimmelreiter",
      load: () => dtaTei("kernBelletristik", DTA_DIR),
      units: workUnits,
    },
  ],
};
