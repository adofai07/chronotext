// L'Assommoir, Émile Zola (Le Bien public and La République des lettres, 1876; G. Charpentier, 1877).
//
// Source of the novel: French Wikisource, "L’Assommoir" (ROOT, pinned at revision 13445540), whose table lists the
// thirteen chapter pages (PAGES), each pinned to its revision and read as MediaWiki renders it (wsRenderedPages in
// scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module checks that the
// table lists those pages, in that order. The pages transclude the scan "Zola - L'Assommoir.djvu" (BnF ark
// bpt6k96360z), whose 568 pages are all validated, proofread twice (checkQuality throws for any page below proofread);
// the headings and paragraphs taken are pinned by their digest (PARAGRAPHS_SHA256), so that a proofreader's later
// change to a scan page fails loudly.
//
// Source of the preface: the scan starts at the novel's first page, without the preface Zola wrote for the book (dated
// 1 January 1877), so it comes from Project Gutenberg #6497 (released 1 September 2004, updated 29 December 2020,
// prepared by the Online Distributed Proofreading Team from page images in Gallica of a printing whose text is this
// one's: it sets "très" as this printing does, "très jaloux" and "très chic" where the 1877 and 1878 printings set
// "très-jaloux" and "très-chic"), the file fetchText caches as .cache/gutenberg/6497.txt, pinned by its SHA-256
// (gutenbergText in scripts/lib/sources/gutenberg.mjs). Only the preface is taken from it, and its words were compared
// with two witnesses made independently of it, word by word: the 1878 Charpentier printing (archive.org
// lassommoir1878zola) and the preface as the Cahiers de la Quinzaine reprinted it in 1902 (fr.wikisource, proofread).
// Each of its readings is one of theirs: "comme dénoûment, la honte", "très travaillé" and "je travaille, je m’en
// remets" as the reprint has them (the 1878 printing sets "dénouement la honte", "très-travaillé" and no comma),
// "intentions d’écrivain", "la foule" and "1er janvier" as the 1878 printing has them.
//
// Edition: G. Charpentier, Paris, 1879, the first edition in book form (1877, after the serial) in a printing whose
// type is reset (568 pages, where the 1878 printing has 569), with "très" set apart from its word and a few marks
// changed. The validated transcription is chosen over the whole Gutenberg file, which keeps OCR misreadings ("tes mains
// ballantes" for "les mains ballantes").
//
// What is taken: Zola's preface, with his signature and its date, and the thirteen chapters, from "Gervaise avait
// attendu Lantier" to "Fais dodo, ma belle !". Left out: the Gutenberg file's title pages and its "L'ASSOMMOIR" over the
// first chapter, the table of contents (not part of the original work, as the page says) and Wikisource's header.
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), since the rendering gives its no-break spaces as
// spaces and the Gutenberg file sets none. Italics go (the transcription's markup; the Gutenberg file's _underscores_),
// raised letters read inline ("no 25"), and the transcription's accents on capitals stay ("À" where the print sets
// "A", as French typography sets them now). In the preface, the Gutenberg file's straight apostrophe is the print's ’
// (APOSTROPHES), and its "oe" in "œuvre" the ligature the print sets (LIGATURES). The transcription marks the print's
// misprints it corrects ({{corr}}): a corrected misprint is taken (MISPRINTS: "fabriqne", "donuait", "pent-être", the
// accent of "là"); a correction that changes a spelling the print's day used is not, and the print's reading stays
// (PRINTED: "ribotte", which the print sets twice more, and "ribote" three times). The module throws on a correction
// it has not decided.
//
// Lines set apart: the songs at Gervaise's feast and the girls' round, whose lines the print indents (Wikisource's
// <dd>), each song on lines of its own, the prose after it starting a line again; and the preface's signature and
// date.
//
// Sections: "Préface", then "Chapitre I" to "Chapitre XIII".
//
// Grouping: groupSection from madame-bovary.mjs, chapter by chapter (no chapter has a scene break), as in germinal.mjs,
// whose reader of these transcriptions (renderedPages, zolaSections, zolaUnits) this module uses: each sentence longer
// than a card cut at its clauses, a fragment too short for a passage of its own joined to a neighbour, nothing left
// out, and every passage read back against the text, character by character. The only characters a passage may add
// are the guillemets grouping sets where it cuts a quotation, with their narrow no-break space (`opens`, `closes`).

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { renderedPages, zolaSections, zolaUnits } from "./germinal.mjs";
import { typography } from "./madame-bovary.mjs";

const ID = "l-assommoir";
const TITLE = "L'Assommoir";

/** The root page, whose table lists the chapter pages: [title, pinned revid]. */
const ROOT = ["L’Assommoir", 13445540];
/** The chapter pages, in order: [subpage, pinned revid]. */
export const PAGES = [
  ["Chapitre I", 4624542],
  ["Chapitre II", 4624541],
  ["Chapitre III", 4624540],
  ["Chapitre IV", 4624538],
  ["Chapitre V", 4624536],
  ["Chapitre VI", 12395014],
  ["Chapitre VII", 4624911],
  ["Chapitre VIII", 13171992],
  ["Chapitre IX", 4625482],
  ["Chapitre X", 10341205],
  ["Chapitre XI", 4626312],
  ["Chapitre XII", 4626740],
  ["Chapitre XIII", 9675822],
];
/** The SHA-256 of the pages' headings and paragraphs as read (see zolaSections in germinal.mjs). */
const PARAGRAPHS_SHA256 = "335157e4c1670365dda5297a1c28af1ad3191b6f9f01cb9ca5cf02038f556826";

/** The Gutenberg file of the preface, and its SHA-256 as fetchText returns it. */
const GUTENBERG = 6497;
const SHA256 = "1401576eda51e74741a652006ba31377c89247ffffec203e6d76c1942cd9c0af";
/** The file the build caches it as, for the tests. */
export const PREFACE_FILE = new URL(`../../../.cache/gutenberg/${GUTENBERG}.txt`, import.meta.url);
/** The preface's closing lines, each on a line of its own: Zola's signature and the date. */
const SIGNATURE = ["ÉMILE ZOLA.", "Paris, 1er janvier 1877."];
/** How many straight apostrophes the preface has in the Gutenberg file, each the print's ’. */
const APOSTROPHES = 36;
/** How many times the preface spells "oeuvre" where the print sets the ligature ("Mon œuvre", "mes œuvres"). */
const LIGATURES = 4;

/** The print's misprints the transcription corrects, each [print, correction, times], with the scan pages. */
export const MISPRINTS = [
  ["la", "là", 2], // pages 21 and 24: "Je ne sais rien, là", "Ce n’est pas elle, là !"
  ["La", "Là", 2], // pages 29 and 117, a capital the print sets without its accent
  ["pent-être", "peut-être", 1], // page 153
  ["fabriqne", "fabrique", 1], // page 301
  ["saient", "osaient", 1], // page 471
  ["etit", "petit", 1], // page 471
  ["gourande", "gourmande", 1], // page 471
  ["empaument", "empaumer", 1], // page 511
  ["uu", "un", 1], // page 558
  ["donuait", "donnait", 1], // page 565
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [
  ["ribotte", "ribote", 1], // page 48: the print sets "ribotte" on pages 153 and 186 too, "ribote" elsewhere
];
/** How many songs (runs of lines the print indents) the chapters have. */
const SONGS = 16;

/**
 * Zola's preface from the Gutenberg file (after its boilerplate is stripped), as a section { label, paragraphs } like
 * zolaSections's: its four paragraphs as prose, then the signature and the date as lines set apart. The preface runs
 * from its heading to the title "L'ASSOMMOIR" over the first chapter.
 */
export function prefaceOf(text) {
  const start = text.indexOf("\nPRÉFACE\n");
  if (start < 0 || text.indexOf("\nPRÉFACE\n", start + 1) >= 0) throw new Error(`${ID}: the preface's heading is not found once in Gutenberg #${GUTENBERG}`);
  const end = text.indexOf("\nL'ASSOMMOIR\n", start);
  if (end < 0 || !/^\n+I\n/.test(text.slice(end + "\nL'ASSOMMOIR\n".length))) throw new Error(`${ID}: the preface does not end before the first chapter`);
  let body = typography(text.slice(start + "\nPRÉFACE\n".length, end));
  const apostrophes = body.split("'").length - 1;
  if (apostrophes !== APOSTROPHES) throw new Error(`${ID}: the preface has ${apostrophes} straight apostrophes, not ${APOSTROPHES}`);
  const ligatures = body.split("oeuvre").length - 1;
  if (ligatures !== LIGATURES || /oe/i.test(body.replaceAll("oeuvre", ""))) throw new Error(`${ID}: the preface spells "oeuvre" ${ligatures} times, not ${LIGATURES}, or another oe`);
  body = body.replaceAll("'", "’").replaceAll("oeuvre", "œuvre");
  const blocks = body
    .split(/\n[ \t]*\n/)
    .map((block) => block.trim().split(/\s*\n\s*/).join(" "))
    .filter(Boolean);
  const lines = blocks.slice(-SIGNATURE.length);
  if (lines.join("|") !== SIGNATURE.map((line) => line.replaceAll("'", "’")).join("|") || blocks.length !== 4 + SIGNATURE.length) {
    throw new Error(`${ID}: the preface reads ${blocks.length} blocks, ending "${lines.join(" | ")}"`);
  }
  const paragraphs = blocks.map((block, i) => {
    const kind = i < blocks.length - SIGNATURE.length ? "prose" : "lines";
    return { text: frenchSpacing(block), kind, before: kind === "prose" ? " " : "\n" };
  });
  return { label: "Préface", paragraphs };
}

/**
 * The work as sections: the preface (from the Gutenberg file's text without its boilerplate, `gutenberg`), then the
 * chapters (see zolaSections).
 */
export const sectionsOf = (pages, gutenberg) => [
  prefaceOf(gutenberg),
  ...zolaSections(pages, {
    id: ID,
    pages: PAGES,
    parts: [{ heading: null, label: null, chapters: PAGES.length }],
    misprints: MISPRINTS,
    printed: PRINTED,
    songs: SONGS,
    sha256: PARAGRAPHS_SHA256,
  }),
];

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Drinking Den",
  language: "fr",
  author: "Émile Zola",
  category: "novels",
  yearLabel: "1877",
  description: "Abandonnée par Lantier dans un garni du boulevard de la Chapelle, la blanchisseuse Gervaise épouse le zingueur Coupeau, ouvre sa boutique rue de la Goutte-d'Or, puis sombre avec lui dans l'alcool de l'Assommoir du père Colombe et meurt de misère.",
  books: [
    {
      title: TITLE,
      load: async (helpers) => {
        const pages = await renderedPages(helpers, { id: ID, root: ROOT, pages: PAGES });
        return { pages, gutenberg: await gutenbergText(helpers, GUTENBERG, SHA256) };
      },
      units: ({ pages, gutenberg }, helpers) => {
        const units = zolaUnits(sectionsOf(pages, gutenberg), helpers, { id: ID });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
