// Die Judenbuche, Annette von Droste-Hülshoff (1797–1848): the novella first printed in the Morgenblatt für gebildete
// Leser (Stuttgart and Tübingen: Cotta, 1842, Nos. 96–111), the one printing in her lifetime, here as the Insel-Verlag,
// Leipzig, printed it ("11.–25. Tausend", undated, "Mit 37 Zeichnungen von Max Unold").
//
// Source: Project Gutenberg #45798, "Die Judenbuche" (released 28 May 2014, updated 24 October 2024, prepared by Peter
// Becker, Martin Oswald and the Online Distributed Proofreading Team from page images of the print), read from
// Gutenberg's mirror: the ebook's HTML (pg45798-images.html) and its plain-text file (.cache/gutenberg/45798.txt), each
// pinned by its SHA-256 (loadEbook in frau-jenny-treibel.mjs). The text is the HTML's, which sets the print's
// apostrophe ’ and dash — where the plain text writes ' and "--"; the plain text is read against it word by word and
// mark by mark (checkAgainstText in frau-jenny-treibel.mjs), and the two agree throughout.
//
// Edition: an Insel printing of the whole novella, with its opening poem, in the spelling of 1901 ("Tür", "Teil"); its
// title page names no editor and the volume adds no matter of its own to the text. The Deutsches Textarchiv's
// droste_judenbuche_1910 is the text of Heyse and Kurz's Deutscher Novellenschatz, which leaves out sentences of
// Droste's; this transcription, proofread against an old printing of the complete text, is the source. Max Unold's
// drawings (Unold died in 1964) are not used.
//
// Cleaning, typography only: the transcribers' marks for letter-spaced and Antiqua words (the HTML's <em>) go, and so
// do the page numbers and the drawings. The Hebrew inscription that the Jews cut into the beech is kept as the print
// sets it, in Hebrew letters with their points, on a line of its own; Droste gives its German at the end of the text
// ("Die hebräische Schrift an dem Baume heißt: …"), which is hers too, and stays.
//
// Left out: the title page and its back ("11.–25. Tausend", the publisher's and printer's lines), the drawings and the
// transcribers' note.
//
// Sections: the novella has no chapters, so its passages are cited by the stage of the story they fall in, the passages
// divided into five equal runs: Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (TALE_STAGES.de in
// scripts/lib/corpus-rules.mjs). The opening poem ("Wo ist die Hand so zart, daß ohne Irren") is verse, and opens the
// work; so is the carol sung on Christmas night ("Ein Kindelein so löbelich"). The print opens each part of
// the story with a decorated initial after a wider space (eight of them after the first, from "Friedrich stand in
// seinem neunten Jahre" to "Herr von S. hatte das innigste Mitleiden"): each is a scene break, and the passage after it
// opens after a hard break (`breakBefore`), which no merge crosses. So the passage that ends the part before "Und wo
// war Friedrich?" ends on the Hebrew inscription, which has no stop of its own.
//
// Passages: grouped scene by scene with quotedUnits (frau-jenny-treibel.mjs: groupBlocks, which cuts a sentence longer
// than a card at its clauses, joins a fragment too short for a passage to a neighbour and reads every passage back
// against the text, so that nothing is left out). A quotation in »…«, and a ›…‹ inside it, that a passage cuts is
// closed where the passage ends and reopened where the next begins; so are the two the print carries over a paragraph's
// end without reopening them (SPANS): the Gutsherr reading out the president's letter, and Johannes's account of the
// flight.

import { taleStagesFor } from "../../lib/corpus-rules.mjs";
import { BREAK, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { blockText, checkAgainstText, ebookBlocks, joinRepeats, loadEbook, PICTURE, quotedUnits, stanzasOf } from "./frau-jenny-treibel.mjs";

const ID = "die-judenbuche";
const GUTENBERG = 45798;
const SHA256 = "07c3d72eb4ea3de82c3ba71ed4c067a4251c91863682ba633f4aa6fd2b83736d";
const HTML_SHA256 = "1860a5bfdb26dcfe7e45f7a7cb81288b7442103b16f98e06c2de0bc24c043933";

export const STAGES = taleStagesFor("de");
/** The parts of the story after the first, each opened by a decorated initial after a wider space. */
export const SCENE_BREAKS = 8;
/** How the plain text sets the HTML's marks (the Latin-1 file has no ’ —). */
export const MARKS = { "’": "'", "—": "--" };
/** The first words of the novella's text, its opening poem, and its last. */
export const FIRST = "Wo ist die Hand so zart, daß ohne Irren";
export const LAST = "»Wenn du dich diesem Orte nahest, so wird es dir ergehen, wie du mir getan hast.«";
/**
 * The quotations the print carries over a paragraph's end without reopening them (quotedUnits' `spans`), [first words,
 * last words].
 */
export const SPANS = [
  ["»Denken Sie sich, Kapp", "Aaron ist zwar ein verbreiteter Name usw.‹ — Was sagen Sie dazu?«"],
  ["»Nichts, als daß wir laufen müßten", "waren wir wirklich auf dem rechten Wege nach P.«"],
];

/** The novella as its scenes (scenesOf), parted where the print opens a part with a decorated initial. */
export function readStory({ text, html }) {
  const blocks = ebookBlocks(html, ID);
  checkAgainstText(blocks, text, { what: ID, from: FIRST, to: "getan hast.«", through: true, marks: MARKS, markup: /[_=]/g });
  const first = blocks.findIndex((block) => block.kind === "p" && block.text.trim().startsWith(FIRST));
  const last = blocks.findIndex((block) => block.kind === "p" && block.text.trim() === LAST);
  if (first < 0 || last < first || blocks[last + 1]?.kind !== "hr") throw new Error(`${ID}: the novella's first or last words are not found`);
  const items = [];
  let breaks = 0;
  for (const block of blocks.slice(first, last + 1)) {
    if (block.kind === "hr" && block.classes.join() === "chap") continue;
    if (block.kind !== "p" || block.tag !== "p" || block.within.length) throw new Error(`${ID}: a ${block.kind} block: "${block.text?.slice(0, 40)}"`);
    const kind = block.classes.join(" ");
    // A drawing, in a paragraph of its own.
    if (kind === "center em-above em-below" && block.text.trim() === PICTURE) continue;
    if (block.text.includes(PICTURE)) throw new Error(`${ID}: a drawing inside the text: "${block.text.slice(0, 40)}"`);
    if (kind === "noindent em-above") {
      items.push(BREAK);
      breaks++;
    }
    if (kind === "noindent poem initial" || kind === "noindent poem") items.push(...stanzasOf(block.text).map((lines) => ({ lines })));
    else if (kind === "center em-above em-below large") items.push({ lines: [blockText(block.text)] });
    else if (["", "noindent break-before", "noindent em-above", "space-below"].includes(kind)) items.push({ text: blockText(block.text) });
    else throw new Error(`${ID}: a paragraph of class "${kind}": "${block.text.slice(0, 40)}"`);
  }
  if (breaks !== SCENE_BREAKS) throw new Error(`${ID}: ${breaks} scene breaks, not ${SCENE_BREAKS}`);
  return scenesOf(items, (item) => item, ID);
}

/** The units, cited by the stage of the story they fall in (the units divided into five equal runs). */
export function workUnits(source, helpers) {
  const units = joinRepeats(quotedUnits([{ label: ID, scenes: readStory(source) }], helpers, ID, { spans: SPANS }), ID);
  return units.map((unit, i) => ({ ...unit, section: STAGES[Math.floor((i * STAGES.length) / units.length)] }));
}

export default {
  id: ID,
  title: "Die Judenbuche",
  englishTitle: "The Jew's Beech",
  language: "de",
  author: "Annette von Droste-Hülshoff",
  category: "novels",
  yearLabel: "1842",
  description:
    "Im westfälischen Dorf B. wächst Friedrich Mergel unter Holzfrevlern auf, gerät unter den Einfluss seines Onkels Simon und flieht, als der Jude Aaron erschlagen im Wald gefunden wird; achtundzwanzig Jahre später kehrt er unter falschem Namen zurück und hängt sich an der Buche auf, in die die Juden ihren Fluch geschnitten haben.",
  books: [
    {
      title: "Die Judenbuche",
      load: (helpers) => loadEbook(helpers, { id: ID, gutenberg: GUTENBERG, sha256: SHA256, htmlSha256: HTML_SHA256 }),
      units: workUnits,
    },
  ],
};
