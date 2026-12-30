// Vingt ans après, Alexandre Dumas (with Auguste Maquet; Le Siècle, January to August 1845, and Baudry, 1845).
//
// Source: French Wikisource, "Vingt ans après": its index page (ROOT, pinned to revision 13435601), whose table of
// contents gives the chapters' titles, and the ninety-three chapters and the conclusion, each a subpage pinned to its
// revision (PAGES), rendered as MediaWiki renders them (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as
// .cache/web/fr/ws/parse-<revid>.json). They are transcluded from the scan "Dumas - Vingt ans après, 1846.djvu" (Paris,
// J.-B. Fellens et L.-P. Dufour, 1846, illustrated; the University of Toronto's copy, through the Internet Archive), and
// every one of its 596 scan pages the text takes is validated (checkQuality throws for any below "proofread"; its
// answers cached under the name "vingt-ans-apres-quality"). The sections as read are pinned by their digest
// (SECTIONS_SHA256), and what the reader meets in the pages by its counts (STATS).
//
// Why this edition: it was printed in Dumas's lifetime, it is transcribed whole and validated page by page, and it adds
// nothing of an editor's. Gutenberg #13952 names no printing.
//
// What is taken: the ninety-three chapters and the conclusion. Left out: the illustrations and the thirty-five captions
// under them ("Mazarin.", "Le vicomte de Bragelonne"), Dumas's seven footnotes (the corpus keeps no footnotes, the
// author's own included), the headings (the sections' labels give them), the closing "FIN." and the table of contents.
//
// Cleaning: the reader of les-trois-mousquetaires.mjs, which reads the novels of fr.wikisource alike. Of the
// proofreaders' 104 {{coquille}}s, their corrections of the print's misprints are taken (forée for dorée, prendre for
// pendre, Athos for Porthos), the five "D'artagnan" at the head of a chapter among them, and the print's reading
// is kept where they normalised it: two words COQUILLES names ("Bon jour", "marche-pied") and nine capitals ("Sa
// Majesté", "Parlez-vous Espagnol"). One {{coquille}} lost its words, so that the page shows "{{{2}}}": the scan page's
// wikitext (Page:Dumas - Vingt ans après, 1846.djvu/182) gives the print's "Scudéry" and the correction "de Scudéry",
// which is taken (TRANSFORMS). The small capitals typed in lower case after an initial and in three signatures read as
// the print shows them (SMALL_CAPS). The decorated initials, pictures, read as their letters; the two the page misnames
// ("Drâce", "Vl y avait") are amended (ERRATA). The paragraph a plate interrupts is joined again (three times). French
// spacing is set on every line as it is read.
//
// Lines set apart: the blocks the page sets right, centred or indented (a letter's salutation and signature, the Latin
// quoted, the names cut in a table), the verse (the songs of the Fronde, Voiture's verses), and a letter's short
// opening or closing line ending on a comma stand on lines of their own; the prose after them starts a line again.
//
// Quotations: the print opens each paragraph of a letter with « again, in the old way: each such mark becomes the
// guillemet de suite (», REOPENED), as French sets it now and as the corpus reads it.
//
// Sections: the chapters, cited by the print's numbers and the titles of the table of contents ("Chapitre premier.
// Fantôme de Richelieu", "Chapitre LXIX. White-Hall"; TITLES gives the heading's words where the table words it
// otherwise), and "Conclusion". The print numbers chapter LXXII "LXXXII"; the labels number the chapters in order.
//
// Grouping: as for Les Trois Mousquetaires (unitsOf in les-trois-mousquetaires.mjs): groupSection
// (scripts/works/fr/madame-bovary.mjs) per chapter, each sentence longer than a card cut at its clauses, every passage
// read back against the text.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { wikisource } from "../../lib/sources/wikisource.mjs";
import { applyErrata, chaptersOf, checkStats, coquillePolicy, digestOf, loadChapters, newStats, pinned, roman, spaced, unitsOf } from "./les-trois-mousquetaires.mjs";

const ws = wikisource("fr");

const ID = "vingt-ans-apres";
const TITLE = "Vingt ans après";
/** The work's index page on fr.wikisource and its pinned revision (its table of contents). */
const ROOT = ["Vingt ans après", 13435601];
/** The ninety-three chapters and the conclusion, each a subpage of ROOT, pinned to its revision. */
const REVIDS = [
  7026407, 7026416, 7026417, 7026422, 7026430, 7026432, 14834914, 7026492, 7026494, 7026495, 7026497, 7026498, 7026500, 7026501, 7026503, 7026504, 7026506, 7026507,
  7026508, 7026510, 7026511, 7026512, 7026513, 7026515, 7026516, 7026517, 7026518, 14834969, 7026520, 7026521, 7026522, 7026523, 7026524, 7026525, 7026526, 7026527,
  7026530, 7026531, 7026532, 7026533, 7026534, 7026538, 7026539, 7026540, 7026541, 7026544, 7026545, 7026546, 7026547, 7026548, 7026550, 7026551, 7026552, 7026553,
  7026569, 7026570, 7026571, 7026572, 7026573, 7026574, 7026575, 7026576, 7026577, 7026578, 7026579, 7026580, 7026581, 7026582, 7026583, 7026584, 7026586, 7026587,
  7026588, 14835142, 7026590, 7026591, 14835147, 7026593, 7026594, 7026595, 7026596, 7026597, 7026598, 7026599, 7026600, 7026601, 7026602, 7026603, 7026604,
  7026605, 7026606, 7026607, 7026609, 7026611,
];
export const PAGES = REVIDS.map((revid, i) => [i === REVIDS.length - 1 ? "Conclusion" : `Chapitre ${i + 1}`, revid]);

/** The line that closes the book. */
const CLOSING = "FIN.";
/** Chapter titles whose heading the table of contents words or spells otherwise, as the heading has them (by page, from 0). */
const TITLES = {
  0: "Fantôme de Richelieu",
  11: "Monsieur Porthos du Vallon de Bracieux de Pierrefonds",
  12: "Comment d’Artagnan s’aperçut en retrouvant Porthos que la fortune ne fait pas le bonheur",
  14: "Deux têtes d’anges",
  17: "Monsieur de Beaufort",
  24: "Un des quarante moyens d’évasion de M. de Beaufort",
  41: "Comment les malheureux prennent parfois le hasard pour de la providence",
  44: "Encore une reine qui demande du secours",
  54: "Le carosse de M. le coadjuteur",
  56: "On a des nouvelles d’Athos et d’Aramis",
  77: "Où après avoir manqué d’être rôti, Mousqueton manqua d’être mangé",
  91: "Comme quoi avec une plume et une menace on fait plus vite et mieux qu’avec l’épée et du dévoûment",
};
/** The coquilles whose print reading is kept (see coquillePolicy), and the print's names in lower case mended. */
const COQUILLES = {
  keepPrint: [
    ["Bon jour", "Bonjour", 1],
    ["marche-pied", "marchepied", 1],
  ],
  // "D’artagnan" at the head of five chapters, after the decorated initial.
  takeCase: [["’artagnan", 5]],
};
/** Small capitals typed in lower case: d'Artagnan's name after the initial, Cromwell's and Gramont's signatures. */
const SMALL_CAPS = [
  ["artagnan", "Artagnan"],
  ["olivier cromwell", "Olivier Cromwell"],
  ["olivier cromwell.", "Olivier Cromwell."],
  ["grammont", "Grammont"],
];
/**
 * A {{coquille}} whose call lost its words, so that the page shows "{{{2}}}": the scan page's wikitext
 * (Page:Dumas - Vingt ans après, 1846.djvu/182) gives the print's "Scudéry" and the correction "de Scudéry", taken.
 */
const TRANSFORMS = [['<span class="coquille" title="&#123;&#123;&#123;1&#125;&#125;&#125;">{{{2}}}</span>', "de Scudéry"]];
/** The decorated initials whose picture the page names by another letter. */
const ERRATA = [
  ["Drâce aux informations", "Grâce aux informations", 1],
  ["Vl y avait, rue des Tournelles", "Il y avait, rue des Tournelles", 1],
];

/** How many paragraphs and lines reopen with « a quotation the one before leaves open (the letters), each carried on with the guillemet de suite instead. */
const REOPENED = 28;

/** What the reader meets in the pages (see checkStats). */
const STATS = { initials: 94, coquilles: 104, printKept: 11, smallCaps: 4, figures: 105, captions: 35, figureJoins: 3, salutations: 4, poems: 17, apart: 115, tables: 0, accounts: 0, formulas: 0, hidden: 0 };
/** The SHA-256 of the sections as read (textSha256 of digestOf). */
const SECTIONS_SHA256 = "4a84947e0ff4957d469a207fd14a1008c0a25d3a507280036c75aa23c1cd6b81";

/** The sections of the novel: { sections: [{ label, paragraphs }], stats }, paragraphs as spaced gives them. */
export function sectionsOf(root, pages) {
  const stats = newStats();
  const policy = coquillePolicy(COQUILLES);
  const pageNames = PAGES.map(([name]) => name);
  const chapters = applyErrata(chaptersOf(root, pages, { id: ID, pageNames, policy, smallCaps: SMALL_CAPS, transforms: TRANSFORMS, titles: TITLES, stats }), ERRATA, ID);
  policy.check(ID);
  checkStats(stats, STATS, { id: ID, smallCaps: SMALL_CAPS, transforms: TRANSFORMS });
  const sections = chapters.map(({ title, paragraphs }, i) => {
    let body = paragraphs;
    const last = i === pages.length - 1;
    if (last) {
      if (body.at(-1).text !== CLOSING) throw new Error(`${ID}: the conclusion closes "${body.at(-1).text}"`);
      body = body.slice(0, -1);
    }
    const label = last ? "Conclusion" : `Chapitre ${i === 0 ? "premier" : roman(i + 1)}. ${frenchSpacing(title)}`;
    return { label, paragraphs: spaced(body) };
  });
  pinned(digestOf(sections), SECTIONS_SHA256, `${ID}: the Wikisource pages`);
  return { sections, stats };
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Twenty Years After",
  language: "fr",
  author: "Alexandre Dumas",
  category: "novels",
  yearLabel: "1845",
  description: "Sous la Fronde, vingt ans après leurs exploits, d'Artagnan et Porthos servent Mazarin quand Athos et Aramis le combattent, puis les quatre mousquetaires réunis tentent de sauver Charles Ier de l'échafaud et affrontent Mordaunt, le fils de Milady.",
  books: [
    {
      title: TITLE,
      load: async (helpers) => ({
        root: await ws.wsRendered(helpers, ROOT[1], { title: ROOT[0] }),
        pages: await loadChapters(helpers, { id: ID, root: ROOT[0], pages: PAGES }),
      }),
      units: ({ root, pages }, helpers) => {
        const { sections } = sectionsOf(root, pages);
        const units = unitsOf(sections, helpers, { id: ID, quotes: { reopened: REOPENED } });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
