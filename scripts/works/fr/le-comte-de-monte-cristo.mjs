// Le Comte de Monte-Cristo, Alexandre Dumas (with Auguste Maquet; Journal des débats, August 1844 to January 1846, and
// Pétion, 1844–1846).
//
// Source: French Wikisource, "Le Comte de Monte-Cristo": its index page (ROOT, pinned to revision 5081346), whose table
// of contents gives the chapters' titles, and the hundred and seventeen chapters, each a subpage pinned to its revision
// (PAGES), rendered as MediaWiki renders them (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as
// .cache/web/fr/ws/parse-<revid>.json). They are transcluded from the scans "Dumas - Le Comte de Monte-Cristo (1889)
// Tome 1.djvu" to "Tome 6.djvu" (Paris, Calmann Lévy, 1889, six volumes; through the Internet Archive), and every one of
// the 1,818 scan pages the text takes is validated (checkQuality throws for any below "proofread"; its answers cached
// under the name "le-comte-de-monte-cristo-quality"). The sections as read are pinned by their digest
// (SECTIONS_SHA256), and what the reader meets in the pages by its counts (STATS).
//
// Why this edition: Calmann Lévy's printing of the Lévy text, the one the novel has been read in since Dumas's day, is
// transcribed whole and validated page by page, and adds nothing of an editor's. Gutenberg #17989 to #17992 name no
// printing, and their last volume adds a bibliography of Dumas's works.
//
// What is taken: the hundred and seventeen chapters, from the Pharaon's arrival at Marseille to "Attendre et espérer !".
// Left out: Dumas's six footnotes (the corpus keeps no footnotes, the author's own included: the translations of the
// Italian, Greek and Latin quoted), the headings (the sections' labels give them), the line that closes each volume
// ("FIN DU PREMIER VOLUME." to "fin du comte de monte-cristo") and the tables of contents.
//
// Cleaning: the reader of les-trois-mousquetaires.mjs, which reads the novels of fr.wikisource alike. Of the
// proofreaders' 145 {{coquille}}s, their corrections of the print's misprints are taken (Danglas, matyr, Montre-Cristo,
// poids for pois, a word or an agreement dropped), and the print's reading is kept where they normalised it: the words
// COQUILLES names, fourteen readings (its "Shakspeare", "fallot", "Mississipi", "landeau", "au delà"), and two capitals. The small
// capitals typed in lower case read as the print shows them (SMALL_CAPS): two signatures, and the two inscriptions, on
// the Villefort tomb and on the wall of Dantès's cell, in capitals. The second fragment of the cardinal Spada's
// burnt letter, whose lines the page sets partly inside a paragraph of their own, is one block of lines (TRANSFORMS).
// A register's entry, set in a table with a brace, reads as lines, the brace (a formula) gone; Albert's account of the
// journey, set as a table of contents' rows, reads as its lines with their figures (the page marks the figures as
// furniture, which the rendering reader leaves out, and repeats words in hidden type to align them, "Dépenses de route,",
// "fr.": the figures are taken, the hidden words not). French spacing is set on every line as it is read.
//
// Lines set apart: the blocks the page sets right, centred or indented (a letter's salutation and signature, a date,
// the telegraph's dispatch), the verse quoted, the register's entries, the account, and a letter's short opening or
// closing line ending on a comma stand on lines of their own; the prose after them starts a line again.
//
// Quotations: the print opens each paragraph of a letter or of a document read out (the minutes of the Bonapartist
// club that Franz reads) with « again, in the old way: each such mark becomes the guillemet de suite (»,
// REOPENED), and each reply of a dialogue reported inside a quotation, "— «", becomes "» —" (DASH_REOPENED), as French
// sets them now and as the corpus reads them. Where the print leaves a quotation open it is closed at the end of its
// paragraph (CLOSE_BEFORE: the cardinal's will and the two left halves of his burnt letter, Edmond's words the abbé
// Busoni reports, the sentence the count reads off the tavoletta, the end of Valentine's letter), or where it ends
// (ERRATA: Noirtier's message to the king); where it closes one it never opens, the « is set (ERRATA: the words
// Caderousse reports; OPEN_AT: the right half of the burnt letter). The narration the print sets inside a quotation
// stays inside it (CONTINUES: the letter's date, the minutes Franz breaks off).
//
// Sections: the chapters, cited by the print's volumes and its numbers, which start again in each volume, with the
// titles of the table of contents ("Tome I, chapitre I. Marseille. — L'arrivée", "Tome VI, chapitre XX. Le 5 octobre";
// TITLES gives the heading's words where the table words it otherwise).
//
// Grouping: as for Les Trois Mousquetaires (unitsOf in les-trois-mousquetaires.mjs): groupSection
// (scripts/works/fr/madame-bovary.mjs) per chapter, each sentence longer than a card cut at its clauses, every passage
// read back against the text.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { wikisource } from "../../lib/sources/wikisource.mjs";
import { applyErrata, chaptersOf, checkStats, coquillePolicy, digestOf, loadChapters, newStats, pinned, roman, spaced, unitsOf } from "./les-trois-mousquetaires.mjs";

const ws = wikisource("fr");

const ID = "le-comte-de-monte-cristo";
const TITLE = "Le Comte de Monte-Cristo";
/** The work's index page on fr.wikisource and its pinned revision (its table of contents). */
const ROOT = ["Le Comte de Monte-Cristo", 5081346];
/** The hundred and seventeen chapters, each a subpage of ROOT ("Chapitre 1" to "Chapitre 117"), pinned to its revision. */
const REVIDS = [
  4642213, 4642385, 4642387, 4642388, 4642389, 4642390, 4642391, 4642398, 4642393, 4642397, 4642396, 4642395, 4642394, 3819669, 3819670, 3819671, 3819672, 15917629,
  3819674, 3819675, 5671096, 5671097, 3819678, 3819679, 3819680, 5671098, 4346206, 3819685, 5671099, 4346207, 3819688, 5671100, 5671101, 4346213, 3819692, 3819693,
  3819694, 5671102, 3819696, 3819697, 3819698, 3819699, 3819700, 3819701, 3819702, 5671103, 4346214, 3819703, 3819706, 5671104, 3819708, 3819709, 3819710, 3819711,
  3819712, 3819713, 5671105, 5671106, 4346215, 3819717, 5671107, 4346216, 3819720, 3819721, 3819722, 3819723, 3819724, 3819725, 3819727, 3819728, 5671108, 4346218,
  3819731, 3819732, 3819733, 3819734, 5671109, 3819736, 5675102, 3819739, 3819743, 3819745, 3819755, 3819748, 3819749, 3819750, 3819751, 3819752, 3819753, 3819754,
  3819756, 3819758, 3819759, 3819760, 3819762, 3819763, 3819764, 3819765, 3819766, 3819767, 3819769, 3819770, 3819772, 3819773, 3819774, 3819775, 3819776, 3819778,
  3819779, 3819781, 3819782, 3819783, 3819784, 3819785, 3819786, 3819787, 3819788,
];
export const PAGES = REVIDS.map((revid, i) => [`Chapitre ${i + 1}`, revid]);

/** The six volumes of the print, by the number of their chapters, each numbered from I. */
const VOLUMES = [21, 17, 19, 20, 20, 20];
/** The line that closes each volume, at the end of its last chapter. */
const CLOSINGS = ["FIN DU PREMIER VOLUME.", "fin du deuxième volume.", "fin du troisième volume.", "fin du quatrième volume", "fin du cinquième volume.", "fin du comte de monte-cristo"];
/** Chapter titles whose heading the table of contents words or spells otherwise, as the heading has them (by page, from 0). */
const TITLES = {
  29: "Le cinq septembre",
  50: "Pyrame et Thisbé",
  75: "Le progrès de Cavalcanti fils",
};
/** The coquilles whose print reading is kept (see coquillePolicy). */
const COQUILLES = {
  keepPrint: [
    ["Shakspeare", "Shakespeare", 1],
    ["fallot", "falot", 5],
    ["Mississipi", "Mississippi", 1],
    ["Monthyon", "Montyon", 1],
    ["au delà", "au-delà", 1],
    ["impresari", "impresarii", 1],
    ["relai", "relais", 1],
    ["landeau", "landau", 1],
    ["pourquoi", "pour quoi", 1],
    ["corsé", "corseté", 1],
  ],
  takeCase: [],
};
/** Small capitals typed in lower case: two signatures, and two inscriptions the print sets in capitals. */
const SMALL_CAPS = [
  ["albert de morcerf.", "Albert de Morcerf."],
  ["luigi vampa", "Luigi Vampa"],
  ["famille saint-méran et villefort", "FAMILLE SAINT-MÉRAN ET VILLEFORT"],
  ["Mon dieu", "MON DIEU"],
  ["conservez-moi la mémoire", "CONSERVEZ-MOI LA MÉMOIRE"],
];
/**
 * The second fragment of the cardinal Spada's letter, whose lines the page sets partly inside a paragraph of their
 * own: each line of it a line of one block.
 */
const TRANSFORMS = [
  ["Sa Sainteté<br />\n<p>content de m’avoir", "Sa Sainteté<br />\ncontent de m’avoir"],
  [
    'loigné de la deuxième, <br />\n</p>\nte propriété, comme à mon</div><br />\n<p><span style="float:right; margin:0 10% 0 0;"><span class="sc">ar † Spada</span>.&#160;»</span><br />\n</p>\n</div>',
    'loigné de la deuxième, <br />\nte propriété, comme à mon<br />\n<span class="sc">ar † Spada</span>.&#160;»</div>\n</div>',
  ],
];
/** The print's slips in its marks, amended ([as read, as taken, times]): quotations closed or opened where it drops the mark. */
const ERRATA = [
  // Noirtier's message to the king, which his son is to give him, ends before his own words to his son.
  ["de Marengo et d’Austerlitz. Dis-lui cela, Gérard", "de Marengo et d’Austerlitz. » Dis-lui cela, Gérard", 1],
  // The words Caderousse reports, closed but not opened.
  ["— Non, disait-il, je ne quitterai pas la maison", "— « Non, disait-il, je ne quitterai pas la maison", 1],
  ["Et s’il est coupable, par hasard, me dit-il", "« Et s’il est coupable, par hasard, me dit-il", 1],
];
/**
 * Quotations the print leaves open, closed at the end of the paragraph before these: the cardinal Spada's will, the
 * two left halves of his burnt letter, Edmond's words the abbé Busoni reports, the sentence the count reads off the
 * tavoletta, the end of Valentine's letter before its postscript.
 */
const CLOSE_BEFORE = [
  "Les héritiers cherchèrent partout",
  "—\u00A0Eh bien\u202F? dit Faria quand le jeune homme eut fini",
  "—\u00A0Maintenant, reprit l’abbé, lisez cet autre papier.",
  "Caderousse frémit.",
  "—\u00A0Hum\u202F! «\u202FLe premier sera mazzolato",
  "P. S. —\u00A0«\u202FMa pauvre grand-mère",
];
/** The right half of the cardinal's letter, whose » closes a quotation its left half opens: opened at its start. */
const OPEN_AT = ["ant été invité à dîner par Sa Sainteté"];
/**
 * Narration the print sets inside a quotation, by its opening words: the date of the cardinal's letter, and the minutes
 * Franz reads out, which he breaks off.
 */
const CONTINUES = [
  "25 avril 1498.",
  "Valentine ne put s’empêcher de jeter un regard sur Franz",
  "Villefort se promenait de long en large derrière lui.",
  "Noirtier suivait des yeux l’expression de chacun",
  "Franz revint au manuscrit et continua",
];

/**
 * How many paragraphs and lines reopen with « a quotation the one before leaves open (the letters, the minutes, the
 * documents read out), each carried on with the guillemet de suite instead.
 */
const REOPENED = 183;
/**
 * How many replies of a dialogue reported inside a quotation (Bertuccio's vendetta, the letter the count and the
 * major read together) the print opens with "— «" while the quotation is open, each carried on as "» —" instead.
 */
const DASH_REOPENED = 17;

/** What the reader meets in the pages (see checkStats). */
const STATS = { initials: 0, coquilles: 145, printKept: 16, smallCaps: 6, figures: 0, captions: 0, figureJoins: 0, salutations: 1, poems: 4, apart: 154, tables: 2, accounts: 6, formulas: 2, hidden: 5 };
/** The SHA-256 of the sections as read (textSha256 of digestOf). */
const SECTIONS_SHA256 = "22230bd85bee965c7eaf724488eadadaf07ff647965dc89bb5b58c3dd48c0f4d";

/** The sections of the novel: { sections: [{ label, paragraphs }], stats }, paragraphs as spaced gives them. */
export function sectionsOf(root, pages) {
  const stats = newStats();
  const policy = coquillePolicy(COQUILLES);
  const pageNames = PAGES.map(([name]) => name);
  const chapters = applyErrata(chaptersOf(root, pages, { id: ID, pageNames, policy, smallCaps: SMALL_CAPS, transforms: TRANSFORMS, titles: TITLES, stats }), ERRATA, ID);
  policy.check(ID);
  checkStats(stats, STATS, { id: ID, smallCaps: SMALL_CAPS, transforms: TRANSFORMS });
  if (chapters.length !== VOLUMES.reduce((a, b) => a + b)) throw new Error(`${ID}: ${chapters.length} chapters`);
  let volume = 0;
  let number = 0;
  const sections = chapters.map(({ title, heading, paragraphs }) => {
    number += 1;
    if (number > VOLUMES[volume]) {
      volume += 1;
      number = 1;
    }
    if (heading.split(" | ")[0] !== roman(number)) throw new Error(`${ID}: "${heading}" is not chapter ${roman(number)} of volume ${volume + 1}`);
    let body = paragraphs;
    if (number === VOLUMES[volume]) {
      if (body.at(-1).text !== CLOSINGS[volume]) throw new Error(`${ID}: volume ${volume + 1} closes "${body.at(-1).text}"`);
      body = body.slice(0, -1);
    }
    return { label: `Tome ${roman(volume + 1)}, chapitre ${roman(number)}. ${frenchSpacing(title)}`, paragraphs: spaced(body) };
  });
  pinned(digestOf(sections), SECTIONS_SHA256, `${ID}: the Wikisource pages`);
  return { sections, stats };
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Count of Monte Cristo",
  language: "fr",
  author: "Alexandre Dumas",
  category: "novels",
  yearLabel: "1844–1846",
  description: "Trahi le jour de ses fiançailles et jeté au château d'If, le marin Edmond Dantès s'évade au bout de quatorze ans, s'empare du trésor que lui a révélé l'abbé Faria et revient sous le nom de comte de Monte-Cristo se venger de Fernand, de Danglars et de Villefort.",
  books: [
    {
      title: TITLE,
      load: async (helpers) => ({
        root: await ws.wsRendered(helpers, ROOT[1], { title: ROOT[0] }),
        pages: await loadChapters(helpers, { id: ID, root: ROOT[0], pages: PAGES }),
      }),
      units: ({ root, pages }, helpers) => {
        const { sections } = sectionsOf(root, pages);
        const units = unitsOf(sections, helpers, { id: ID, quotes: { reopened: REOPENED, dashReopened: DASH_REOPENED, closeBefore: CLOSE_BEFORE, openAt: OPEN_AT, continues: CONTINUES } });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
