// Cinq semaines en ballon, Jules Verne (Paris, J. Hetzel et Cie, 1863).
//
// Source: French Wikisource, "Cinq Semaines en ballon", the 44 chapter pages under it (PAGES, each pinned to its
// revision and read as MediaWiki renders it: wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as
// .cache/web/fr/ws/parse-<revid>.json), transcluded from the scan "Verne - Cinq Semaines en ballon.djvu" (archive.org
// cinqsemainesenba00vernuoft). The headings and paragraphs taken are pinned by their digest (PARAGRAPHS_SHA256), so
// that a proofreader's later change to a scan page fails loudly; every one of the 257 scan pages the chapters are
// transcluded from is validated, and checkQuality throws for any below "proofread".
//
// Edition: the scan is Hetzel's illustrated edition (Bibliothèque d'éducation et de récréation, "illustrations par MM.
// Riou et de Montaut"), in a printing whose title page says the work was crowned by the Académie française, so 1872 or
// later; the index dates it 1863, the year of the first edition (whether Verne revised the text for the illustrated
// edition is not known). It is the only proofread transcription of an old printing of the novel. The transcription was
// not typed from this scan: it is an earlier e-text (Project Gutenberg #4548 reads as it does) that Wikisource's
// proofreaders checked against the scan page by page, and where that e-text's edition differs from this printing in a
// word, they sometimes kept the e-text's. Read against the scan's own OCR (archive.org's), the transcription departs
// from the print at the six places put right here (ERRATA: "dans six mois" for "dans dix mois", "armature" for
// "armure"…), each read on the scan's page image; others of the kind may remain, as the collation was not carried
// through every difference the OCR shows. Of ten passages taken at random, the six found on the scan read as the print
// does.
//
// What is taken: the 44 chapters, from "Il y avait une grande affluence d'auditeurs" to "entre les quatorzième et
// trente-troisième degrés de longitude.", the last chapter Verne's "Conclusion" with its closing word on Speke and
// Grant. Left out: the summary under each chapter's heading ("La fin d'un discours très applaudi. — Présentation du
// docteur Samuel Fergusson. — …"), a list of the chapter's topics in the manner of a contents page, as the corpus
// leaves out such summaries (Tocqueville's, Darwin's); Riou's and Montaut's illustrations and their captions; the table
// of contents; and the footnotes (the corpus keeps no footnotes, the author's own among them).
//
// Cleaning, typography only: French spacing is set on every line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs), since the rendering gives its no-break spaces as spaces. A superscript o after a
// figure is º, as the corpus writes it; other superscripts read as letters ("29e", "XIe"). The transcription's
// corrections of the print's misprints ({{corr}}: "pendanus" read "pandanus", "Frith of Forth" "Firth of Forth", "jour
// aux billes" "jouer", and eleven more) are taken, as a DTA <corr> is.
//
// Lines set apart, as the print sets them: the docteur Fergusson's reckoning of the balloon's load in chapter VII (each
// item a line, a brace's sum after the items it groups, the rules under the column left out) and the initials carved on
// the rock in chapter XVIII (SET_APART).
//
// Sections: the chapters, "Chapitre premier" to "Chapitre XLIV", as the print heads them; the module checks each
// heading's numeral.
//
// Grouping: as for Voyage au centre de la Terre (verneUnits in scripts/works/fr/voyage-au-centre-de-la-terre.mjs): each
// sentence longer than a card cut at its clauses, nothing left out, each passage read back against the text; the
// print's quotation marks carried as the corpus reads them, with the places where it leaves a speech open over the
// narration after it closed there (CLOSE_BEFORE) and those where replies close a quotation it never opened opened
// (OPEN_AT).

import { loadChapters, readChapters, roman, verneSections, verneUnits } from "./voyage-au-centre-de-la-terre.mjs";

const ID = "cinq-semaines-en-ballon";
const TITLE = "Cinq semaines en ballon";
const ROOT = "Cinq Semaines en ballon";

/** The chapter pages, in order: [subpage, pinned revid]. */
export const PAGES = [
  3261890, 3261891, 3261893, 3261894, 3261895, 3261897, 3261898, 11273269, 3261900, 3261902,
  3261905, 3261908, 3261909, 3261912, 3261915, 3261916, 3261918, 3261924, 3261922, 3261927,
  3261932, 3261936, 3261937, 3261938, 3261940, 3263511, 3263513, 3263514, 3263515, 3263523,
  3263528, 3263527, 3263529, 3263531, 3263533, 3263535, 3263536, 3263538, 3263539, 3263540,
  3263541, 3263542, 3263544, 3263546,
].map((revid, i) => [`Chapitre ${i + 1}`, revid]);
/** The SHA-256 of the pages' headings and paragraphs as read (readChapters). */
const PARAGRAPHS_SHA256 = "b96dfe76e32eb52d0fbabef20ee6ddbde5517217f8116a8d52668b145e5f3052";

/** The paragraphs set apart, by their first line as read, and how each is read (verneSections). */
const SET_APART = new Map([
  ["Fergusson… 135 livres.", "lines"],
  ["A. D.", "lines"],
]);

/** [as the transcription has it, as the print reads, how many times], each read on the scan (the leaf named). */
export const ERRATA = [
  ["Dans un mois, dans dix mois,", "Dans un mois, dans six mois,", 1], // leaf 27
  ["— Je le remonte, dit docilement", "— Je le remonte, répondit docilement", 1], // leaf 27
  ["Vous auriez découpé Joe", "Vous auriez coupé Joe", 1], // leaf 31
  ["une légère armure de fer", "une légère armature de fer", 1], // leaf 37
  ["le Victoria s’en approchait insensiblement", "le Victoria s’en rapprocha insensiblement", 1], // leaf 67
  ["Le docteur fit le point au moyen", "Le docteur fit son point au moyen", 1], // leaf 71
  // Joe quotes the Scots' cry inside his own speech, which the print sets in guillemets after the dash of his reply:
  // the quotation inside is set in “ ”, as French sets one inside another, so that it is not read as reopening his.
  ["— « Wig a more ! Wig a more ! » comme disent", "— “Wig a more ! Wig a more !” comme disent", 1],
];
/** The paragraphs before which a quotation the print leaves open is closed (carryQuotations). */
export const CLOSE_BEFORE = [
  "Mais il était bien décidé à",
  "Le commandant se rendit à ce",
  "Le Victoria, s’étant",
  "Il paraît que les voyageurs du",
  "Joe, un peu humilié à la pensée",
];
/** The replies at whose start a quotation the print never opened is opened (carryQuotations). */
export const OPEN_AT = [
  "—\u00A0Hourra\u202F! hourra\u202F! fit",
  "—\u00A0À nous trois, dit-il, nous ne",
];

/** The chapters' labels: "Chapitre premier", then the numeral. */
const label = (n) => `Chapitre ${n === 1 ? "premier" : roman(n)}`;

/** The novel's chapters as [label, paragraphs], from the pages read: each heading checked, its summary left out. */
export function chaptersOf(read) {
  return read.map(({ headings, paragraphs }, i) => {
    const n = i + 1;
    if (headings.length !== 1 || headings[0].level !== 2 || headings[0].index !== 0 || headings[0].title !== label(n).toUpperCase()) {
      throw new Error(`${ID}: chapter ${n} is headed ${JSON.stringify(headings)}`);
    }
    const [summary, ...body] = paragraphs;
    if (typeof summary !== "string" || !summary.includes(" — ") || !summary.endsWith(".")) throw new Error(`${ID}: chapter ${n} opens on ${JSON.stringify(summary)}`);
    return [label(n), body];
  });
}

/** The novel's sections (verneSections), from the rendered pages. */
export function sectionsOf(pages) {
  const read = readChapters(pages, { id: ID, sha256: PARAGRAPHS_SHA256, tables: 1, captions: 45, joins: ["souvent produit se reproduisit encore : | d’abord des cris, puis une stupéfaction"] });
  return verneSections(chaptersOf(read), { what: ID, setApart: SET_APART, errata: ERRATA });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Five Weeks in a Balloon",
  language: "fr",
  author: "Jules Verne",
  category: "novels",
  yearLabel: "1863",
  description:
    "Le docteur Samuel Fergusson, son ami Dick Kennedy et son domestique Joe traversent l'Afrique d'est en ouest à bord du Victoria, un ballon dont le docteur règle l'altitude sans perdre de gaz.",
  books: [
    {
      title: TITLE,
      load: (helpers) => loadChapters(helpers, { id: ID, root: ROOT, pages: PAGES }),
      units: (pages, helpers) => {
        const units = verneUnits(sectionsOf(pages), helpers, { id: ID, reopened: 37, closeBefore: CLOSE_BEFORE, openAt: OPEN_AT });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
