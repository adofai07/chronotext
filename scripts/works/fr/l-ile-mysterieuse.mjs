// L'Île mystérieuse, Jules Verne (Paris, J. Hetzel et Cie, 1874–1875).
//
// Source: French Wikisource, "L'Île mystérieuse", the 62 chapter pages of its three parts (PAGES, each pinned to its
// revision and read as MediaWiki renders it: wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as
// .cache/web/fr/ws/parse-<revid>.json), transcluded from the scan "Jules Verne - L'Île mystérieuse.djvu" (J. Hetzel et
// Cie, Paris, 1875, illustrated by Jules Férat; the Bibliothèque nationale de France's copy). The headings and
// paragraphs taken are pinned by their digest (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page
// fails loudly; every one of the 612 scan pages the chapters are transcluded from is validated, and checkQuality throws
// for any below "proofread".
//
// Edition: Hetzel's illustrated edition of 1875, with Férat's 154 drawings, the only proofread transcription of an old
// printing of the novel. The transcription was not typed from this scan: it reads as an earlier e-text (Project
// Gutenberg #14287) does, which Wikisource's proofreaders checked against the scan page by page. Of ten passages taken
// at random, the six found on the scan read as the print does; the OCR of the Bibliothèque nationale's copy
// (archive.org bnf-btv1b86002556) is too poor to collate the whole by.
//
// What is taken: the three parts (Les Naufragés de l'air, L'Abandonné, Le Secret de l'île), from "« Remontons-nous ?"
// to "tombe de celui qui fut le capitaine Nemo !". Left out: the summary under each chapter's heading
// ("L'ouragan de 1865. — Cris dans les airs. — …"), a list of the chapter's topics in the manner of a contents page, as
// the corpus leaves out such summaries (Tocqueville's, Darwin's); the line that closes each part ("FIN DE LA PREMIÈRE
// partie"); Férat's illustrations and their captions; the title page and table of contents; and the footnotes (the
// corpus keeps no footnotes, the author's own among them).
//
// Cleaning, typography only: French spacing is set on every line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs), since the rendering gives its no-break spaces as spaces. A superscript o after a
// figure, or the n of "numéro", is º, as the corpus writes it; other superscripts read as letters ("1er", "XVIIe",
// "759mm"). The transcription's corrections of the print's misprints ({{corr}}: "coup" read "cou", "Laisses-moi"
// "Laissez-moi", "7 novembre" "7 décembre", and five more) are taken, as a DTA <corr> is. The engineer's rule of three
// in the first part's chapter XIV is set as text, its fraction on one line ("5000/15 = 333,33."), as the corpus sets
// formulas (LAYOUT).
//
// Lines set apart, as the print sets them: that rule of three, the names and words read on the harpoon, the plank, the
// box of quinine and the Nautilus, and the positions Cyrus Smith finds for the island (SET_APART); the inventory of the
// chest in the second part's chapter II is a list, each item a paragraph that starts a line. Tables are read row by
// row, the cells of a row one space apart. The rows of dots in the third part's chapters XVII and XX are kept, each a
// line.
//
// Sections: the chapters, "Première partie, chapitre I" to "Troisième partie, chapitre XX", as the print numbers them
// under each part's title; the module checks the parts' titles and each chapter's numeral.
//
// Grouping: as for Voyage au centre de la Terre (verneUnits in scripts/works/fr/voyage-au-centre-de-la-terre.mjs): each
// sentence longer than a card cut at its clauses, nothing left out, each passage read back against the text; the
// print's quotation marks carried as the corpus reads them, with the places where it leaves a speech open over the
// narration after it closed there (CLOSE_BEFORE) and those where replies close a quotation it never opened opened
// (OPEN_AT).

import { loadChapters, readChapters, roman, verneSections, verneUnits } from "./voyage-au-centre-de-la-terre.mjs";

const ID = "l-ile-mysterieuse";
const TITLE = "L'Île mystérieuse";
const ROOT = "L’Île mystérieuse";

/** The parts: their labels, the title the print heads their first chapter with, and their number of chapters. */
const PARTS = [
  ["Première partie", "LES NAUFRAGÉS DE L’AIR", 22],
  ["Deuxième partie", "L’ABANDONNÉ", 20],
  ["Troisième partie", "LE SECRET DE L’ÎLE", 20],
];
/** The line that closes each part. */
const CLOSINGS = ["FIN DE LA PREMIÈRE PARTIE", "fin de la deuxième partie", "FIN DE LA TROISIÈME ET DERNIÈRE PARTIE"];

/** The chapter pages, in order: [subpage, pinned revid]. */
const REVIDS = [
  11450936, 11450977, 11450981, 11450982, 11450983, 11450984, 11450985, 11450987, 11450988, 11450948,
  11450963, 11450966, 11450968, 11450969, 11450971, 11450972, 11450973, 11450974, 11450975, 11450978,
  11450979, 11450980, 11450989, 11451014, 11451016, 11451018, 11451019, 11451020, 11451021, 11451022,
  11451023, 11450992, 11450993, 11450997, 11450999, 11451001, 11451005, 11451007, 11451009, 11451011,
  11451012, 11451015, 11451028, 11451042, 11451046, 11451047, 11451049, 11451050, 11451051, 11451052,
  11451053, 11451029, 11451030, 11451031, 11451032, 11451034, 11451036, 11451037, 11451039, 11451040,
  11451041, 11451043,
];
/** Each chapter as [part index, chapter number]. */
const CHAPTERS = PARTS.flatMap(([, , count], p) => Array.from({ length: count }, (_, c) => [p, c + 1]));
export const PAGES = CHAPTERS.map(([p, n], i) => [`Partie ${p + 1}/Chapitre ${n}`, REVIDS[i]]);
/** The SHA-256 of the pages' headings and paragraphs as read (readChapters). */
const PARAGRAPHS_SHA256 = "981ebb283b950ae2de3e157da90b07cb2660fcee6a7cc0a8683545f397d075d5";

/** The paragraphs set apart, by their first line as read, and how each is read (verneSections). */
const SET_APART = new Map([
  ["15 : 500 : : 10 : x", "lines"],
  ["Outils : 3 couteaux à plusieurs lames.", "items"],
  ["En longitude ouest : de 150° à 155° ;", "lines"],
  ["En latitude sud : de 30° à 35°.", "lines"],
  ["En longitude ouest : 150° 30′ ;", "lines"],
  ["En latitude sud : 34° 57′.", "lines"],
  ["Maria-Stella", "lines"],
  ["Vineyard.", "lines"],
  ["BR..TAN.A", "lines"],
  ["Sulfate de quinine.", "lines"],
  ["Mobilis in mobili.", "lines"],
]);

/** The engineer's fraction, which the print sets over its bar, on one line. */
const LAYOUT = [["5000\n15 = 333,33.", "5000/15 = 333,33.", 1]];
/** [as the transcription has it, as the print reads, how many times], each read on the scan (none found). */
export const ERRATA = [];
/** The paragraphs before which a quotation the print leaves open is closed (carryQuotations). */
export const CLOSE_BEFORE = [];
/** The replies at whose start a quotation the print never opened is opened (carryQuotations). */
export const OPEN_AT = [];

/** The novel's chapters as [label, paragraphs], from the pages read: headings checked, summaries and closings left out. */
export function chaptersOf(read) {
  return read.map(({ headings, paragraphs }, i) => {
    const [p, n] = CHAPTERS[i];
    const [part, title, count] = PARTS[p];
    const expected = [...(n === 1 ? [`2:${title}@0`] : []), `3:CHAPITRE ${roman(n)}@0`];
    if (headings.map((h) => `${h.level}:${h.title}@${h.index}`).join("|") !== expected.join("|")) throw new Error(`${ID}: ${part}, chapter ${n} is headed ${JSON.stringify(headings)}`);
    let [summary, ...body] = paragraphs;
    if (typeof summary !== "string" || !summary.includes(" — ")) throw new Error(`${ID}: ${part}, chapter ${n} opens on ${JSON.stringify(summary)}`);
    if (n === count) {
      if (body.at(-1) !== CLOSINGS[p]) throw new Error(`${ID}: ${part} ends on ${JSON.stringify(body.at(-1))}`);
      body = body.slice(0, -1);
    }
    return [`${part}, chapitre ${roman(n)}`, body];
  });
}

/** The novel's sections (verneSections), from the rendered pages. */
export function sectionsOf(pages) {
  const read = readChapters(pages, { id: ID, sha256: PARAGRAPHS_SHA256, tables: 2, captions: 149 });
  return verneSections(chaptersOf(read), { what: ID, setApart: SET_APART, dots: 3, errata: [...LAYOUT, ...ERRATA] });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Mysterious Island",
  language: "fr",
  author: "Jules Verne",
  category: "novels",
  yearLabel: "1874–1875",
  description:
    "Échappés de Richmond en ballon pendant la guerre de Sécession, l'ingénieur Cyrus Smith et quatre compagnons échouent sur une île du Pacifique, la colonisent et y sentent veiller une présence secrète.",
  books: [
    {
      title: TITLE,
      load: (helpers) => loadChapters(helpers, { id: ID, root: ROOT, pages: PAGES }),
      units: (pages, helpers) => {
        const units = verneUnits(sectionsOf(pages), helpers, { id: ID, reopened: 39, closeBefore: CLOSE_BEFORE, openAt: OPEN_AT });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
