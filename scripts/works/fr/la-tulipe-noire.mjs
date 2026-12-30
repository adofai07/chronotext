// La Tulipe noire, Alexandre Dumas, with Auguste Maquet (Le Siècle, 1850; Baudry, 1850).
//
// Source: French Wikisource, "La Tulipe noire", the text of Calmann Lévy's edition (Paris, 1892; the scan "Dumas - La
// Tulipe noire (1892).djvu", from the Internet Archive): its table of contents (ROOT, revision 13895080) and its 33
// chapters, one page each (PAGES, each pinned to its revision), read as MediaWiki renders them (wsRenderedPages in
// scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json). The headings and paragraphs taken
// are pinned by their digest (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails loudly.
// Every one of the 307 scan pages the chapters are transcluded from is validated; checkQuality throws for any page
// below proofread.
//
// Why this edition: the whole novel in a proofread transcription of a named printing. Project Gutenberg's text
// (#26504) names no printing, and #1910 is an abridged school edition with English notes.
//
// What is taken: the 32 chapters and the Conclusion, Dumas's whole text, from "Le 20 août 1672, la ville de la Haye"
// to Grotius's line over van Baerle's door. Left out: the title over the first chapter ("LA TULIPE NOIRE"), the closing
// "FIN", and the table of contents, which serves only to read the chapters' titles. The print has no footnotes here.
//
// Cleaning:
//   - The transcription corrects the print's misprints in place ({{corr}}, rendered as a span of class "coquille" whose
//     title is the print's reading: "audessus", "occupée" for "occuper", "Wit" for "Witt", "toute les lettres", a dash
//     before narration, a word or a mark the printer dropped), and the corrected reading is taken, as errata (SPEC's
//     `corrections`, 38). Kept as the print has it (`keepPrint`), where the correction only modernises or unifies the
//     print's spelling, which the corpus keeps: "brisans", "arrivans", "verroux", "oxigène", "chèvre-feuille",
//     "bourguemestre", "fallot"; the hero's name, which the print spells both "Baerle" and "Baërle" and the
//     transcription unifies; "Loevestein", which the print spells three ways.
//   - French spacing is set on every paragraph and line as it is read (frenchSpacing in
//     scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
//     dash), since the rendering gives its no-break spaces as spaces.
//
// Lines set apart, as the print sets them: the letters' salutations ("« Cher filleul,": SALUTATION in
// le-vicomte-de-bragelonne.mjs) and signatures, set flush right, and the date under Corneille de Witt's (`apart`);
// and the verse (the song of the flowers, the two lines from the Gospel Cornélius quotes), each a line of its own, the
// prose after them starting a line again.
//
// Quotations: the transcription carries a letter that runs over several paragraphs on with the guillemet de suite (»),
// as French sets it now and as the corpus reads it, but for one paragraph that opens with « again in the old way, which
// takes the guillemet de suite instead (carriedSections in scripts/works/fr/madame-bovary.mjs; `reopened`). Corneille
// de Witt's letter, which the print closes after his signature in chapter II and carries on with a guillemet de suite
// over the date below it, is closed after the date (an erratum and `closeBefore`), as the print sets the same letter
// when it is read again in chapter XXVII.
//
// Sections: each chapter, cited by its number and its title ("Chapitre I. Un peuple reconnaissant"), then the
// Conclusion, as the print heads them. The headings are in capitals; the titles are given as the table of contents
// sets them in lower case, each checked letter for letter against its heading. The Conclusion has one scene break, a
// centred asterisk: no passage runs across it, and the passage after it opens after a hard break (`breakBefore`),
// which no merge crosses.
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per chapter and per scene, as in
// le-vicomte-de-bragelonne, whose reader of the Dumas transcriptions (loadWork, readChapter, chapterSections) this
// module uses: each sentence longer than a card is cut at its clauses, a fragment too short for a passage of its own
// joins a neighbour, nothing of the novel is left out, and each passage is read back against the text, character by
// character.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { BREAK } from "./madame-bovary.mjs";
import { checkStats, chapterSections, fold, loadWork, newStats, readChapter, roman, workUnits } from "./le-vicomte-de-bragelonne.mjs";

const ID = "la-tulipe-noire";
const TITLE = "La Tulipe noire";
const { renderedText } = wikisource("fr");

/** The table of contents. */
export const ROOT = [TITLE, 13895080];
/** The chapters' pages, [title, revid], in order: chapters I to XXXII and the Conclusion. */
export const PAGES = [
  ["I", 5929859],
  ["II", 5929912],
  ["III", 5929926],
  ["IV", 5929868],
  ["V", 5929869],
  ["VI", 5929870],
  ["VII", 5929947],
  ["VIII", 5929966],
  ["IX", 5930446],
  ["X", 5930467],
  ["XI", 5930490],
  ["XII", 5946714],
  ["XIII", 5946755],
  ["XIV", 5950786],
  ["XV", 5950803],
  ["XVI", 5950822],
  ["XVII", 5967547],
  ["XVIII", 5967557],
  ["XIX", 5967568],
  ["XX", 5967587],
  ["XXI", 5978919],
  ["XXII", 5978950],
  ["XXIII", 5978986],
  ["XXIV", 5979022],
  ["XXV", 5979085],
  ["XXVI", 5979143],
  ["XXVII", 5979198],
  ["XXVIII", 5979227],
  ["XXIX", 5979244],
  ["XXX", 5979256],
  ["XXXI", 5979270],
  ["XXXII", 5979291],
  ["Conclusion", 5979341],
].map(([page, revid]) => [`${TITLE}/${page}`, revid]);
/** The numbered chapters. */
const NUMBERED = 32;
/** The SHA-256 of the pages' headings and paragraphs as read (textSha256 of [[headings, paragraphs], …]). */
const PARAGRAPHS_SHA256 = "ab34d9cb1c29719be8714dccd6e1af6eb6c1c583922b2565386f2c9cc6a4c0ed";

/** What heads the first chapter (the novel's title) and closes the last, as read. */
const OPENING = "LA\nTULIPE NOIRE";
const CLOSING = "FIN";

/** What the reading must meet (see prepare and chapterSections in le-vicomte-de-bragelonne.mjs). */
const SPEC = {
  id: ID,
  illustrations: 0,
  corrections: 38,
  // [the print's reading, the correction, times]: spellings of the print's time, and its own spellings of two names.
  keepPrint: [
    ["brisans", "brisants", 1],
    ["arrivans", "arrivants", 1],
    ["Baerle", "Baërle", 1],
    ["Baërle", "Baerle", 12],
    ["fallot", "falot", 4],
    ["Loevestein", "Loewestein", 1],
    ["oxigène", "oxygène", 1],
    ["verroux", "verrous", 1],
    ["chèvre-feuille", "chèvrefeuille", 1],
    ["bourguemestre", "bourgmestre", 1],
  ],
  errata: [
    // Corneille de Witt's letter, which the print closes after his signature in chapter II, and opens again with a
    // guillemet de suite on the date below it: closed after the date (closeBefore), as the print sets the same letter
    // when it is read again in chapter XXVII.
    ["» Corneille de Witt. »", "» Corneille de Witt.", 1],
  ],
  // Corneille de Witt's date under his signature, which the print sets on a line of its own.
  apart: [["» 20 août 1672.", 2]],
  salutations: 3,
  reopened: 1,
  closeBefore: ["Jean, les larmes aux yeux, essuya"],
};

/** The table of contents: each chapter's title, in order, from the root page. */
function tableOf(html) {
  const { paragraphs } = renderedText(html);
  if (paragraphs.at(-2) !== "Conclusion" || paragraphs.at(-1) !== "FIN DE LA TABLE") throw new Error(`${ID}: the table of contents reads otherwise`);
  const entries = paragraphs.slice(0, -2);
  if (entries.length !== NUMBERED * 2) throw new Error(`${ID}: the table lists ${entries.length / 2} chapters`);
  return Array.from({ length: NUMBERED }, (_, i) => {
    if (entries[2 * i] !== `${roman(i + 1)}. —`) throw new Error(`${ID}: the table's entry "${entries[2 * i]}"`);
    return entries[2 * i + 1];
  });
}

/** The work as sections [{ label, paragraphs }] in reading order (see chapterSections), from the rendered pages. */
export function sectionsOf(pages) {
  if (pages.length !== PAGES.length + 1) throw new Error(`${ID}: ${pages.length} pages`);
  const toc = tableOf(pages[0].html);
  const stats = newStats(SPEC);
  const read = pages.slice(1).map((page, i) => {
    try {
      return readChapter(page.html, SPEC, stats);
    } catch (error) {
      throw new Error(`${ID}: ${PAGES[i][0]}: ${error.message}`);
    }
  });
  checkStats(stats, SPEC);
  pinned(
    read.map(({ headings, paragraphs }) => [headings, paragraphs.map((p) => (p === BREAK ? "BREAK" : p))]),
    PARAGRAPHS_SHA256,
    `${ID}: the Wikisource pages`,
  );
  const chapters = read.map(({ headings, paragraphs }, i) => {
    const where = PAGES[i][0];
    if (headings.length !== 1) throw new Error(`${ID}: ${where} has ${headings.length} headings`);
    const [{ text, index }] = headings;
    const opening = paragraphs.slice(0, index).map((p) => p.text);
    if (opening.join("\n") !== (i === 0 ? OPENING : "")) throw new Error(`${ID}: text before the heading of ${where}: "${opening.join(" | ")}"`);
    let body = paragraphs.slice(index);
    if (i === PAGES.length - 1) {
      if (body.at(-1)?.text !== CLOSING) throw new Error(`${ID}: the novel does not close on "${CLOSING}"`);
      body = body.slice(0, -1);
    }
    const head = text.split(" | ");
    let label;
    if (i < NUMBERED) {
      // The number, then the title, on one line or more.
      if (head.length < 2 || head[0] !== roman(i + 1)) throw new Error(`${ID}: ${where} is headed "${text}"`);
      if (fold(toc[i]) !== fold(head.slice(1).join(" "))) throw new Error(`${ID}: ${where}'s title "${head.slice(1).join(" ")}" is "${toc[i]}" in the table`);
      label = `Chapitre ${roman(i + 1)}. ${toc[i].replace(/\.$/, "")}`;
    } else {
      label = "Conclusion";
      if (head.length !== 1 || fold(head[0]) !== fold(label)) throw new Error(`${ID}: ${where} is headed "${text}"`);
    }
    return { label: frenchSpacing(label), paragraphs: body };
  });
  return chapterSections(chapters, SPEC);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Black Tulip",
  language: "fr",
  author: "Alexandre Dumas",
  category: "novels",
  yearLabel: "1850",
  description:
    "Dans la Hollande de 1672, au lendemain du massacre des frères de Witt, le tulipier Cornélius van Baerle, jeté en prison à Lœvestein, fait fleurir avec Rosa, la fille du geôlier, la tulipe noire que lui dispute l'envieux Boxtel.",
  books: [
    {
      title: TITLE,
      load: (helpers) => loadWork(helpers, { id: ID, root: ROOT, pages: PAGES }),
      units: (pages, helpers) => {
        const units = workUnits(sectionsOf(pages), helpers, ID);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
