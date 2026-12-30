// Ein Hungerkünstler. Vier Geschichten, Franz Kafka (1883–1924): the collection Berlin: Die Schmiede, 1924, Kafka's
// last book, whose proofs he read in the weeks before his death: "Erstes Leid", "Eine kleine Frau", "Ein
// Hungerkünstler" and "Josefine, die Sängerin oder das Volk der Mäuse".
//
// Source: German Wikisource, read from the Wikimedia dump of 1 December 2026 (scripts/lib/sources/wsdump.mjs): the
// collection's page "Ein Hungerkünstler (Sammelband)" (revision 3686661), whose contents list the four stories' pages
// (STORIES, each at the revision the dump holds), each transcluding its stretch of the Seite: pages of the index "Ein
// Hungerkünstler", the ÖNB's scan of the book (ANNO-Buch 317, copied to Wikimedia Commons). All 84 pages are validated
// (quality 4, proofread twice); the [title, revid] pairs of every page read are pinned by their SHA-256 (REVISIONS).
// Edition: the collection as Kafka saw it through the press, the text of his final years, four times the size of the
// title story alone; public domain at home (Kafka died in 1924) and in the US (published in 1924; its renewal of 1952 ran
// out at the end of 2019). Gutenberg's #30655 is the title story alone, from Die neue Rundschau of 1922, and is not used.
// Passages read against the scans showed no slip, and neither did an OCR witness, the page images read by
// scripts/ocr/ocr.py, against which every word was compared; the DTA's text of the title story's first printing
// (kafka_hungerkuenstler_1922) differs only where the two printings do ("Ihr sollte", as the scan of 1924 has it).
//
// Cleaning (the de.wikisource reader of das-schloss.mjs): the page's templates and furniture go; the print's spelling,
// punctuation and slips stay ("sehn", "äußern", "„Ihr sollte es aber nicht bewundern“", as the scan has it). The print
// sets its dash as an en dash between spaces, which the transcription keys nine times as a hyphen: each is the en dash.
//
// Left out: the series' half-title ("Die Romane des XX. Jahrhunderts"), the title pages, the back of the title with the
// binding designer and the copyright, the library's stamp that Wikisource notes, and the stories' headings, which are
// the books' titles and the sections' labels.
//
// Books and sections: the collection is a series of four stories, as Bunte Steine is: each story a book of its own,
// titled and its one section labelled as the print heads it, in capitals ("JOSEFINE, DIE SÄNGERIN / ODER / DAS VOLK DER
// MÄUSE": "Josefine, die Sängerin oder das Volk der Mäuse"). The print leaves one blank line between two scenes, in the
// title story (p. 49, before the warden finds the hunger artist in the straw), which the transcription does not mark:
// the passage after it opens after a hard break (`breakBefore`), which no merge crosses. The line gaps were measured on
// every page image, and the stories' openings are the only other wide ones.
//
// Passages: each story grouped by storyUnits (bunte-steine.mjs), which groups with sectionUnits
// (die-elixiere-des-teufels.mjs: groupBlocks, which cuts a sentence longer than a card at its clauses, after a comma
// where no ; or : will do, joins a fragment too short for a passage to a neighbour, closes and reopens a quotation a
// passage cuts, and reads every passage back against the text, so that nothing is left out). The collection comes to
// 294 passages, so it is a full text and no short work. Kafka's periods longer than a card with no ; or : in them are
// cut at a comma (CUT_LIMIT).

import { storyUnits } from "./bunte-steine.mjs";
import { reading, scenesOfBlocks, wsBlocks, wsTexts } from "./das-schloss.mjs";

const ID = "ein-hungerkuenstler";

/** The collection's page, at the revision the dump holds: its contents list the stories' pages. */
export const COLLECTION = { title: "Ein Hungerkünstler (Sammelband)", revid: 3686661 };
/**
 * The stories' pages, at the revisions the dump holds; each story's heading, line by line as printed; its title; and the
 * opening words of each paragraph after which the print leaves a blank line between two scenes, which the
 * transcription does not mark (read on the scans, where the line gaps were measured on every page).
 */
export const STORIES = [
  { title: "Erstes Leid (1924)", revid: 3762023, heading: ["ERSTES LEID"], label: "Erstes Leid" },
  { title: "Eine kleine Frau", revid: 3762002, heading: ["EINE KLEINE FRAU"], label: "Eine kleine Frau" },
  {
    title: "Ein Hungerkünstler (1924)",
    revid: 3762019,
    heading: ["EIN HUNGERKÜNSTLER"],
    label: "Ein Hungerkünstler",
    // p. 49, between the impresario's poster and the warden who finds the hunger artist in the straw.
    breaks: ["Doch vergingen wieder viele Tage, und auch das nahm ein Ende."],
  },
  {
    title: "Josefine, die Sängerin oder das Volk der Mäuse",
    revid: 3762028,
    heading: ["JOSEFINE, DIE SÄNGERIN", "ODER", "DAS VOLK DER MÄUSE"],
    label: "Josefine, die Sängerin oder das Volk der Mäuse",
  },
];
/**
 * The share of passages that may end inside a sentence (check-book's --cut-limit, the corpus tests' limit for this
 * work): Kafka's periods longer than a card, with no ; or : to cut them at, cut at a comma: 3 of 294 (1.02%).
 */
export const CUT_LIMIT = 0.011;
/** The digest of the [title, revid] pairs of the collection's page, the stories' pages and the Seite: pages they transclude. */
export const REVISIONS = "0b40c37ed8946a58cbe5ac48c4fd133dba6a5b70b0de2cebbfc1a56bef12e00e";
/** The print's typography where the transcription keys it otherwise (typography in das-schloss.mjs). */
const EXPECTED = { hyphens: 9 };
/** Errata, [as transcribed, as printed], each read on the scan. */
export const ERRATA = [];

let texts = null;
/** The pages, read once for the four books. */
const load = () => (texts ??= wsTexts([COLLECTION, ...STORIES], { sha256: REVISIONS, what: ID }));

/**
 * The stories as [{ label, blocks }], in order, each without its heading. Throws unless the collection's contents list
 * the stories' pages in order and each story opens with its heading as printed.
 */
export function stories(wikitexts) {
  const [collection, ...pages] = wikitexts;
  const listed = [...collection.matchAll(/^\* \[\[([^|\]]+)/gm)].map(([, title]) => title);
  if (JSON.stringify(listed) !== JSON.stringify(STORIES.map((story) => story.title))) throw new Error(`${ID}: the contents list ${JSON.stringify(listed)}`);
  return pages.map((wikitext, k) => {
    const story = STORIES[k];
    const what = `${ID}: ${story.title}`;
    const blocks = wsBlocks(wikitext, { from: "{{BlockSatzStart}}", to: "{{BlockSatzEnd}}", what });
    const heading = blocks.slice(0, story.heading.length);
    if (heading.some((block, i) => block.kind !== "centred" || block.text !== story.heading[i])) throw new Error(`${what}: the heading reads ${JSON.stringify(heading)}`);
    return { label: story.label, blocks: blocks.slice(story.heading.length), breaks: story.breaks ?? [] };
  });
}

let read = null;
/** The stories' scenes, read once: [{ label, scenes }], parted at the blank lines the print leaves between scenes. */
function storyScenes(wikitexts) {
  if (read) return read;
  const text = reading({ errata: ERRATA, expected: EXPECTED, what: ID });
  read = stories(wikitexts).map(({ label, blocks, breaks }) => ({ label, scenes: scenesOfBlocks(blocks, text.read, { what: `${ID}: ${label}`, breaks }) }));
  text.check();
  return read;
}

export default {
  id: ID,
  title: "Ein Hungerkünstler",
  englishTitle: "A Hunger Artist",
  language: "de",
  author: "Franz Kafka",
  category: "series-canons",
  yearLabel: "1924",
  description:
    "Kafkas letztes Buch, vier Geschichten von Künstlern und ihrem Publikum: der Trapezkünstler, der sein Trapez nicht mehr verlassen will, die kleine Frau, die sich über den Erzähler ärgert, der Hungerkünstler, an dessen Käfig niemand mehr stehen bleibt, und die Sängerin Josefine im Volk der Mäuse.",
  books: STORIES.map((story, k) => ({
    title: story.label,
    load,
    units: (wikitexts, helpers) => {
      const { label, scenes } = storyScenes(wikitexts)[k];
      const units = storyUnits(scenes, helpers, { section: label, what: ID });
      console.log(`${ID}: ${label}: ${units.length} passages`);
      return units;
    },
  })),
};
