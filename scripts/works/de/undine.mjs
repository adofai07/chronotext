// Undine, Friedrich de la Motte Fouqué (1777–1843): "Undine, eine Erzählung", in its first printing, the famous
// original, in Die Jahreszeiten. Eine Vierteljahrsschrift für romantische Dichtungen, Frühlings-Heft 1811, pp. 1–189,
// Berlin: J. E. Hitzig.
//
// Source: the Deutsches Textarchiv's TEI file fouque_undine_1811 (copy: SBB-PK, in: Zsn 44317-1.1811), read from its
// core-corpus Belletristik ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256, the file pinned
// besides (TEI_SHA256). The DTA keyed it twice over and compared the two; its XML is CC BY-SA 4.0, credited (`credit`).
// Edition: no clean text of Fouqué's late revision (Ausgewählte Werke, 1841) was found, and the 1811 printing is the
// story as it became known; TextGrid's text is an editor's (Winkler 1977, after the first printings) and is not used,
// and German Gutenberg has none.
//
// Cleaning, by the DTA prose reader in die-elixiere-des-teufels.mjs: _dta.mjs's spelling rule (ſ becomes s, the small e
// over a vowel ä, ö or ü, a word broken at a line's end joined); the print's spelling and punctuation stay ("kos’t",
// "einseegnen", "schaamhaft", and "Eilftes" and "Funfzehntes" in the headings), and the DTA's corrections of misprints are taken ("Erinnerung", "Rufen", "grünen",
// "wie"). Fix (TEI_FIXES): a word the print breaks at a line's end with a hyphen set faintly, which the transcription
// leaves out (p. 29: "des überge-" / "tretnen Baches"), read on the DTA's page image.
//
// Line breaks (scripts/works/de/_line-breaks.mjs): a "ck" the print breaks at a line's end as "k-k" is spelt as it
// spells it within a line ("Nek-" / "kereien": "Neckereien"; ckAtBreaks), and a word broken there before "noch" or
// "wie" that is one word is read as one ("den-" / "noch": "dennoch"; wordsAtBreaks).
//
// Left out: the journal's matter (its title page, table of contents, the music to the songs in Jung-Stilling's life and
// its preface, the editors' foreword, the advertisements and the invitation at its end) and the line under the story's
// heading naming its author ("Vom Verfasser des Todesbundes.").
//
// Sections: the nineteen chapters, each labelled with its heading and the title the print sets under it ("Erstes
// Kapitel, Wie der Ritter zu dem Fischer kam"). The songs Undine sings are verse, each line on a line of its own and
// each stanza apart.
//
// Passages: each chapter grouped by sectionUnits (die-elixiere-des-teufels.mjs: groupBlocks, which cuts a sentence
// longer than a card at its clauses, keeps a line of verse whole, and joins a fragment too short for a passage to a
// neighbour). Nothing is left out: groupBlocks reads every passage back against the text and throws otherwise.

import { dtaTei, sections } from "./_dta.mjs";
import { BREAK, curlyApostrophes, headingLabel, readDta, scenesOf, sectionUnits } from "./die-elixiere-des-teufels.mjs";

const ID = "undine";
export const DTA_DIR = "fouque_undine_1811";
export const TEI_SHA256 = "ae5e52ebdc13c4031d4202b2252caf9b57fa15192acfb168bed9571d462aace6";

/**
 * A word the print breaks at a line's end with a hyphen set faintly, which the transcription leaves out (p. 29: "des
 * überge-" / "tretnen Baches"), read on the page image: [as the file has it, as read].
 */
export const TEI_FIXES = [["des u\u0364berge<lb/>\ntretnen", "des u\u0364berge¬<lb/>\ntretnen"]];

/** The story's heading in the journal, and the line under it naming its author, left out. */
const TITLE = "Undine, eine Erzählung.";
const BYLINE = "Vom Verfasser des Todesbundes.";
const CHAPTERS = [
  "Erstes", "Zweites", "Drittes", "Viertes", "Fünftes", "Sechstes", "Siebentes", "Achtes", "Neuntes", "Zehntes", "Eilftes", "Zwölftes",
  "Dreizehntes", "Vierzehntes", "Funfzehntes", "Sechzehntes", "Siebenzehntes", "Achtzehntes", "Neunzehntes",
].map((n) => `${n} Kapitel`);

/**
 * The story as sections [{ label, scenes }]: its nineteen chapters, each labelled with its heading and the title the
 * print sets under it ("Erstes Kapitel, Wie der Ritter zu dem Fischer kam"), and each a scene of paragraphs and songs.
 */
export function readStory(xml) {
  const doc = readDta(xml, { what: ID, sha256: TEI_SHA256, fixes: TEI_FIXES, ck: true });
  const out = [];
  for (const run of sections(doc.body)) {
    const [story, chapter, deeper] = run.path;
    if ((story !== undefined && story !== TITLE) || deeper) throw new Error(`${ID}: text under ${JSON.stringify(run.path)}`);
    if (!chapter) {
      if (run.blocks.some((block) => block.kind !== "break")) throw new Error(`${ID}: text under ${chapter ?? story}`);
      continue;
    }
    const titles = run.blocks.filter((block) => block.within?.includes("argument"));
    if (titles.length !== 1 || titles[0] !== run.blocks.find((block) => block.kind !== "break")) throw new Error(`${ID}: ${chapter} has ${titles.length} titles`);
    const read = (block) => {
      if (block === titles[0]) return null;
      if (block.kind === "break") return BREAK;
      if (block.kind === "p") return { text: curlyApostrophes(block.text) };
      if (block.kind === "lg") return { lines: block.lines.map(curlyApostrophes) };
      throw new Error(`${ID}: a ${block.kind} block in ${chapter}`);
    };
    const scenes = scenesOf(run.blocks, read, `${ID}: ${chapter}`);
    // A rule falls only under a chapter's title and at its end.
    if (scenes.length !== 1) throw new Error(`${ID}: ${chapter} has ${scenes.length} scenes`);
    out.push({ label: `${headingLabel(chapter)}, ${headingLabel(titles[0].text)}`, scenes });
  }
  // The byline is a heading of its own over no text, which sections() gives no run of blocks.
  const headings = (div) => [...div.heads, ...div.items.flatMap((item) => (item.kind === "div" ? headings(item.div) : []))];
  const byline = headings(doc.body).filter((heading) => heading === BYLINE).length;
  if (byline !== 1) throw new Error(`${ID}: the byline found ${byline} times`);
  if (out.map((s) => s.label.split(",")[0]).join("|") !== CHAPTERS.join("|")) throw new Error(`${ID}: the chapters are ${out.map((s) => s.label).join(", ")}`);
  return out;
}

export default {
  id: ID,
  title: "Undine",
  englishTitle: "Undine",
  language: "de",
  author: "Friedrich de la Motte Fouqué",
  category: "novels",
  yearLabel: "1811",
  description: "Der Ritter Huldbrand von Ringstetten nimmt beim alten Fischer am Waldsee die Wassernixe Undine zur Frau, die durch die Ehe eine Seele gewinnt, verstößt sie um Bertaldas willen auf der Donau und stirbt an ihrem Kuss am Tag seiner Hochzeit mit Bertalda.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DTA_DIR}` },
  books: [
    {
      title: "Undine",
      load: () => dtaTei("kernBelletristik", DTA_DIR),
      units: (xml, helpers) => readStory(xml).flatMap(({ label, scenes }) => sectionUnits(scenes, helpers, { section: label, what: ID })),
    },
  ],
};
