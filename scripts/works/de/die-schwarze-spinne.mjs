// Die schwarze Spinne, Jeremias Gotthelf (1797–1854): the story in its first edition, the only one in his lifetime, in
// "Bilder und Sagen aus der Schweiz. Erstes Bändchen", Solothurn: Jent & Gaßmann, 1842.
//
// Source: the Deutsches Textarchiv's TEI file gotthelf_sagen_1842 (copy: SBB-PK, Ng 25785-1<a>), read from its
// core-corpus Belletristik ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256, the file pinned
// besides (TEI_SHA256). The DTA read it by OCR and had native speakers correct it against the print under its
// transcription rules; its XML is CC BY-SA 4.0, credited (`credit`). Edition: the first edition is the author's text;
// TextGrid's is a modern printing (Diogenes 1978), not needed, and German Gutenberg has none.
//
// Cleaning, by the DTA prose reader in die-elixiere-des-teufels.mjs: _dta.mjs's spelling rule (ſ becomes s, a word
// broken at a line's end joined); the print's spelling, its Bernese words and its punctuation stay ("Gotte", "Züpfe",
// "Weinwarm", "stund", "im Verschuß", "veronnen"), and the DTA's corrections of misprints are taken ("unerträglich",
// "getauft", "Christine"). The grandfather's tales open each paragraph with „ again and close the speech only where it
// ends, as German prints do; where the print does not open a paragraph so, it stays as printed. A quotation inside one
// is set in doubled marks („„…““), which grouping follows (sectionUnits). Erratum (ERRATA), read on the DTA's page
// image: the full stop that ends a paragraph on p. 83, set faintly, which the transcription leaves out.
//
// Left out: the volume's imprint; Gotthelf's preface ("Vorwort."), which introduces the series of little books the
// volume opens ("Diese Büchlein sollten freundliche Grüße werden, die zweimal im Jahre der Verfasser denen senden
// will …"), not this story; and the two stories after it (Der Ritter von Brandis; Das gelbe Vögelein und das arme
// Margrithli).
//
// Sections: the story has no parts of its own (the frame at the christening and the grandfather's two tales run on
// without a heading or a rule), so its passages are cited by the stage of the story they fall in, the passages divided
// into five equal runs: Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (TALE_STAGES.de in
// scripts/lib/corpus-rules.mjs). The four sayings painted round the plate on the table are verse, a stanza each; the
// rule the print sets under each is an ornament, not a scene break.
//
// Passages: grouped by sectionUnits (die-elixiere-des-teufels.mjs: groupBlocks, which cuts a sentence longer than a card
// at its clauses, keeps a line of verse whole, and joins a fragment too short for a passage to a neighbour). Nothing is
// left out: groupBlocks reads every passage back against the text and throws otherwise.

import { taleStagesFor } from "../../lib/corpus-rules.mjs";
import { dtaTei, sections } from "./_dta.mjs";
import { BREAK, curlyApostrophes, errataFor, readDta, scenesOf, sectionUnits } from "./die-elixiere-des-teufels.mjs";

const ID = "die-schwarze-spinne";
export const DTA_DIR = "gotthelf_sagen_1842";
export const TEI_SHA256 = "927ed700fe219827722a7b05d64198ae84b76f3a737c2b9b8529e09cfc02733f";

/** The story's heading in the volume. */
const TITLE = "Die schwarze Spinne.";
/** What the volume prints besides the story, left out: the preface to the series, and the two stories after it. */
const OTHER_PARTS = ["Vorwort.", "Der Ritter von Brandis.", "Das gelbe Vögelein und das arme Margrithli."];
/** The sayings painted round the plate on the table, four couplets the print sets each above a rule, read as stanzas. */
const PLATE_SAYINGS = 4;

/** Errata, [as read, as printed]: the full stop that ends a paragraph on p. 83, set faintly, which the transcription leaves out. */
export const ERRATA = [["auf lange wich der Schlaf von ihr", "auf lange wich der Schlaf von ihr."]];

export const STAGES = taleStagesFor("de");

/**
 * The story as one scene of paragraphs and verse: the four sayings on the plate are four stanzas (the rule the print
 * sets under each is an ornament, not a scene break).
 */
export function readStory(xml) {
  const doc = readDta(xml, { what: ID, sha256: TEI_SHA256 });
  const errata = errataFor(ERRATA, ID);
  const others = [];
  let story = null;
  for (const run of sections(doc.body)) {
    const [part, deeper] = run.path;
    if (part !== TITLE) {
      others.push(part);
      continue;
    }
    if (deeper || story) throw new Error(`${ID}: the story's text is in more than one run`);
    let stanzas = 0;
    const read = (block, i) => {
      if (block.kind === "break") {
        // A rule after one of the plate's sayings.
        return run.blocks[i - 1]?.kind === "lg" ? null : BREAK;
      }
      if (block.kind === "p") return { text: curlyApostrophes(errata.apply(block.text)) };
      if (block.kind === "lg") {
        stanzas++;
        return { lines: block.lines.map(curlyApostrophes) };
      }
      throw new Error(`${ID}: a ${block.kind} block`);
    };
    const indexed = run.blocks.map((block, i) => ({ block, i }));
    story = scenesOf(indexed, ({ block, i }) => read(block, i), ID);
    if (stanzas !== PLATE_SAYINGS) throw new Error(`${ID}: ${stanzas} stanzas, not the plate's ${PLATE_SAYINGS} sayings`);
  }
  errata.check();
  if (!story || story.length !== 1) throw new Error(`${ID}: the story reads as ${story?.length ?? 0} scenes`);
  if (others.filter((part) => part !== undefined).join("|") !== OTHER_PARTS.join("|")) throw new Error(`${ID}: the volume's other parts are ${JSON.stringify(others)}`);
  return story;
}

/**
 * The story's units, cited by the stage of the story they fall in, the units divided into five equal runs: Anfang,
 * Erster Teil, Mitte, Letzter Teil, Schluss (TALE_STAGES.de in scripts/lib/corpus-rules.mjs).
 */
export function storyUnits(xml, helpers) {
  const units = sectionUnits(readStory(xml), helpers, { section: ID, what: ID });
  return units.map((unit, i) => ({ ...unit, section: STAGES[Math.floor((i * STAGES.length) / units.length)] }));
}

export default {
  id: ID,
  title: "Die schwarze Spinne",
  englishTitle: "The Black Spider",
  language: "de",
  author: "Jeremias Gotthelf",
  category: "novels",
  yearLabel: "1842",
  description: "Bei einer Kindstaufe im Emmental erzählt der Großvater, wie die Bauern dem Grünen ein ungetauftes Kind versprachen, wie Christine zur schwarzen Spinne wurde, die das Tal mit dem Tod heimsuchte, bis man sie in den Fensterpfosten bannte, und wie sie zwei Jahrhunderte später noch einmal losbrach.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DTA_DIR}` },
  books: [
    {
      title: "Die schwarze Spinne",
      load: () => dtaTei("kernBelletristik", DTA_DIR),
      units: storyUnits,
    },
  ],
};
