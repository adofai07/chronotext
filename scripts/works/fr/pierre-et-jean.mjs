// Pierre et Jean, Guy de Maupassant (La Nouvelle Revue, December 1887 to January 1888; Paul Ollendorff, 1888), with
// the essay "Le Roman" that opens the volume.
//
// Source: French Wikisource, "Pierre et Jean" (ROOT, pinned at revision 14355550), whose table lists the essay's page and
// the novel's nine chapter pages (PAGES), each pinned to its revision and read as MediaWiki renders it (wsRenderedPages
// in scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module checks that the
// table lists those pages, in that order. The pages transclude the scan "Maupassant - Pierre et Jean, Ollendorff,
// 1888.djvu", whose pages the work takes are all validated (checkQuality throws for any page below proofread; its answers
// cached under the name "pierre-et-jean-quality"). The sections as read are pinned by their digest (SECTIONS_SHA256), and
// what the reader meets in the pages by its counts (STATS), so that a proofreader's later change to a scan page fails
// loudly.
//
// Edition: Paul Ollendorff, Paris, 1888, the first edition in book form and the only one of Maupassant's lifetime, after
// the serial in La Nouvelle Revue. It prints Maupassant's essay on the novel, "Le Roman", before the novel, as every
// edition since has.
//
// What is taken: the essay, with Maupassant's signature and the place and date he set under it ("La Guillette, Étretat,
// septembre 1887."), as the first book, and the novel's nine chapters as the second, both whole. Left out: the "fin" that
// closes the print, the headings (the books' titles and the sections' labels give them) and Wikisource's header.
//
// Measured against the scan: the transcription was collated word by word with Project Gutenberg #11131 (made by
// Distributed Proofreaders from the Bibliothèque nationale's images of a printing it does not name, independent of the
// transcription) and with the scan's own text layer (Commons' metadata of the DjVu file), and the places where it
// differs from Gutenberg and the text layer does not side with it were read on the page images: one departure from the
// print is put right (ERRATA: a comma where the print sets a semicolon); at the others the print reads as the
// transcription does, or sets a misprint the transcription mends without marking it ("l'état d'âme dû fils", "Le père
// pèchait"), whose mended reading is kept. Four pages read whole against the scan (scan pages 20, 104, 160 and 240,
// about 750 words) differ from it nowhere.
//
// Cleaning: the Maupassant reader of bel-ami.mjs (the Dumas reader of scripts/works/fr/les-trois-mousquetaires.mjs): the
// essay's signature and date stand on lines of their own, French spacing is set on every line as it is read (frenchSpacing
// in scripts/lib/french-spacing.mjs). The proofreaders' marked corrections ({{coquille}}) of the print's misprints are
// taken ("long-courier" twice, "pordu", "patisseries", a dropped "que", two marks).
//
// Sections: the essay, "Le Roman"; the novel's chapters, "Chapitre I" to "Chapitre IX".
//
// Grouping: as bel-ami.mjs groups (groupSection of scripts/works/fr/madame-bovary.mjs), chapter by chapter; the
// abbreviations the text uses (M., Mme, Me, Dr) end no sentence (the chunker's French rules). Nothing is left out, and
// each passage is read back against the text, character by character.

import { pinned } from "../../lib/sources/wikisource.mjs";
import { checkErrata, corrected, digestOf, loadPages, maupassantUnits, readPages, scenes, spacedWithBreaks } from "./bel-ami.mjs";
import { checkStats, coquillePolicy, newStats, roman } from "./les-trois-mousquetaires.mjs";

const ID = "pierre-et-jean";
const TITLE = "Pierre et Jean";
const ESSAY = "Le Roman";
/** The index page, whose table lists the essay's page and the chapter pages: [title, pinned revid]. */
const ROOT = ["Pierre et Jean", 14355550];
/** The essay's page and the chapter pages, in order: [subpage of ROOT, pinned revid]. */
export const PAGES = [
  ["Préface", 13576101],
  ["1", 12068504],
  ["2", 9227733],
  ["3", 9227731],
  ["4", 11936010],
  ["5", 9227735],
  ["6", 9227736],
  ["7", 9227737],
  ["8", 9227739],
  ["9", 11307082],
];
/** The headings each page opens with: the essay's, then the novel's title over its first chapter's numeral. */
const HEADINGS = [["« LE ROMAN »"], ["PIERRE ET JEAN", "I"], ...[2, 3, 4, 5, 6, 7, 8, 9].map((n) => [roman(n)])];
/** The line that closes the print. */
const CLOSING = "fin";
/** What the reader meets in the pages (see checkStats). */
const STATS = { coquilles: 7, printKept: 0, apart: 12, poems: 0, hidden: 0, figures: 0, tables: 0, accounts: 0, formulas: 0, salutations: 0, figureJoins: 0, breaks: 0 };
/** The SHA-256 of the sections as read (textSha256 of digestOf). */
const SECTIONS_SHA256 = "487eb6f4e6b1393d0a4b01017dd4a7ec7a4996aa028f4e9633871053dc058219";

/**
 * Where the transcription departs from the scan, read on the page image of the scan page given: [page of PAGES, the
 * transcription's words, the print's] (see corrected in bel-ami.mjs).
 */
export const ERRATA = [
  ["1", "mâts innombrables, sur", "mâts innombrables ; sur"], // page 66
];

/**
 * The essay and the chapters as sections [{ label, paragraphs }], paragraphs as spacedWithBreaks gives them: the essay's
 * first, then the novel's nine; `stats`, what was met.
 */
export function sectionsOf(pages) {
  if (pages.length !== PAGES.length) throw new Error(`${ID}: ${pages.length} pages, not ${PAGES.length}`);
  const stats = newStats();
  stats.breaks = 0;
  const policy = coquillePolicy({});
  const read = readPages(pages, { names: PAGES.map(([name]) => name), policy, stats });
  policy.check(ID);
  const met = new Set();
  const sections = read.map(({ headings, paragraphs }, p) => {
    const name = PAGES[p][0];
    if (headings.join(" / ") !== HEADINGS[p].join(" / ")) throw new Error(`${ID}: ${name}'s headings: ${headings.join(" / ")}`);
    let body = corrected(paragraphs, ERRATA, { id: ID, chapter: name, met });
    if (p === read.length - 1) {
      if (body.at(-1).text !== CLOSING) throw new Error(`${ID}: the text closes "${body.at(-1).text}"`);
      body = body.slice(0, -1);
    }
    return { label: p === 0 ? ESSAY : `Chapitre ${roman(p)}`, paragraphs: spacedWithBreaks(scenes(body, stats)) };
  });
  checkErrata(ERRATA, met, ID);
  checkStats(stats, STATS, { id: ID });
  pinned(digestOf(sections), SECTIONS_SHA256, `${ID}: the Wikisource pages`);
  return { sections, stats };
}

/** The pages, rendered and checked (loadPages in bel-ami.mjs). */
const load = (helpers) => loadPages(helpers, { id: ID, root: ROOT, prefix: ROOT[0], pages: PAGES });

/** The units of the essay (book 0) or of the novel (book 1). */
function unitsOfBook(pages, helpers, book) {
  const { sections } = sectionsOf(pages);
  const units = maupassantUnits(book === 0 ? sections.slice(0, 1) : sections.slice(1), helpers, { id: ID, quotes: { reopened: 0 } });
  console.log(`${ID}: ${units.length} passages in ${book === 0 ? ESSAY : TITLE}`);
  return units;
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Pierre and Jean",
  language: "fr",
  author: "Guy de Maupassant",
  category: "novels",
  yearLabel: "1888",
  description: "Au Havre, l'héritage qu'un vieil ami de la famille laisse à Jean Roland fait soupçonner à son frère Pierre, médecin jaloux, la faute de leur mère, et le pousse à partir comme médecin d'un paquebot ; l'essai de Maupassant sur le roman ouvre le volume.",
  books: [
    { title: ESSAY, load, units: (pages, helpers) => unitsOfBook(pages, helpers, 0) },
    { title: TITLE, load, units: (pages, helpers) => unitsOfBook(pages, helpers, 1) },
  ],
};
