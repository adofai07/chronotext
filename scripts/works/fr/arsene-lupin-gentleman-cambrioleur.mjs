// Arsène Lupin, gentleman-cambrioleur, Maurice Leblanc (Je sais tout, 1905–1907; Pierre Lafitte, 1907).
//
// Source: French Wikisource, "Arsène Lupin gentleman-cambrioleur" (ROOT, pinned at revision 13795721), whose table
// lists the dedication, the preface and the nine stories, one page each (PAGES), each pinned to its revision and read
// as MediaWiki renders it (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as
// .cache/web/fr/ws/parse-<revid>.json); the module checks that the table lists those pages, in that order. The pages
// transclude the scan "Leblanc - Arsène Lupin gentleman-cambrioleur.djvu" (Wikimedia Commons), whose pages of text are
// all validated, proofread twice (checkQuality throws for any page below proofread); the headings and paragraphs taken
// are pinned by their digest (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails loudly.
//
// Edition: Pierre Lafitte, Paris, 1907, the first edition in book form, after the stories' serial in Je sais tout; it
// is the only edition, and Project Gutenberg #32854 was made from this transcription and its scan. A validated page is
// not always the scan's text, so the transcription was read against the page images: the dedication and the whole of
// the first story (pages 7 and 15 to 38, about 5,000 words), where it departs from the print at five places, all put
// right here (ERRATA: "le calme sournois" for the print's "le calme angoissant", a capital where the print has none and
// none where it has one, a comma), and nine pages of the other stories (45, 100, 120, 140, 190, 230, 250, 280 and 300,
// about 2,000 words), where it does not depart from the print at all. Accents on capitals are the transcription's way
// and are not counted.
//
// What is taken: Leblanc's dedication to Pierre Lafitte ("Dédicace": its address, salutation, letter and initials) and
// the nine stories, from "L'étrange voyage !" to "le monde est trop petit pour qu'ils ne se rencontrent pas… et ce jour
// là…". Left out: Jules Claretie's preface, which is not Leblanc's, the title page, the table of contents and the "FIN"
// that closes the print.
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), since the rendering gives its no-break spaces as
// spaces. Italics go, raised letters read inline ("Mme", "Mlle", "Me"), a raised o after a figure or an n is the
// ordinal sign ("1º", "nº 24"), and Roman numerals the transcription sets in small capitals ("xvi" before a raised e)
// read in capitals, as printed. The transcription types the print's dash as a horizontal bar in places (―), read as the
// dash (—). The transcription marks the print's misprints it corrects ({{corr}}, the correction as its text and the
// print's reading as its title); a correction of a reading that was French in no period (a dropped or doubled letter, a
// stop missing or wrong, a word that does not agree) is taken (MISPRINTS: "babut", "verroux", "vid"), and one that
// changes a spelling or a form the print's day used is not, so the print's reading stays (PRINTED: "déclanchement",
// which the print sets again on page 300, "innomable", "Boule" for the cabinetmaker, "ça" for "çà", and "La justice
// informa", the verb in its legal sense). The module throws on a correction it has not decided.
//
// Lines set apart, as the print sets them (SET_APART): the dedication's address, salutation and initials; the
// salutations and signatures of the letters in the stories ("« Monsieur le baron,", "« Arsène Lupin. »"); and the cry
// set on a line of its own in Le Coffre-fort de Madame Imbert ("ILS ÉTAIENT FAUX !"). Each is a line of its own, and
// the prose after it starts a line again. Where the print leaves a quotation open at the end of a paragraph or a line,
// it is closed there (QUOTES: that cry, and two paragraphs of the speech that closes that story). The newspaper's three
// lines in Le Sept de cœur, which the transcription keeps as lines, are an indented paragraph in the print and are read
// as one. A row of asterisms (⁂) parts two scenes of a story: no passage runs across it, and the passage after it opens
// after a hard break (`breakBefore`), which no merge crosses (reviewable in scripts/lib/review.mjs). The print opens
// each paragraph of a letter after its salutation with a «, in the old way: each such mark becomes the » that carries a
// quotation on (the guillemet de suite), as French sets it now and as the corpus reads it (REOPENED counts them).
//
// Books and sections: one book for each story, in the order of the book and of its table, titled as French titles them
// ("L'Arrestation d'Arsène Lupin", "Le Sept de cœur"); each story is one section, cited by its title, and the
// dedication opens the first book as "Dédicace". The module checks each title against the heading over the story.
//
// Grouping and reading: the reader of le-mystere-de-la-chambre-jaune.mjs (lafittePages, lafitteSections,
// lafitteGrouped), after carriedSections from madame-bovary.mjs; it groups each story scene by scene with groupSection
// from madame-bovary.mjs and reads every passage back against the text, character by character.

import { carriedSections } from "./madame-bovary.mjs";
import { lafitteGrouped, lafittePages, lafitteSections } from "./le-mystere-de-la-chambre-jaune.mjs";

const ID = "arsene-lupin-gentleman-cambrioleur";
const TITLE = "Arsène Lupin, gentleman-cambrioleur";

/** The root page, whose table lists the dedication, the preface and the stories: [title, pinned revid]. */
const ROOT = ["Arsène Lupin gentleman-cambrioleur", 13795721];
/** The section of the dedication. */
export const DEDICATION = "Dédicace";
/** The preface by Jules Claretie, listed in the table and left out. */
const PREFACE = ["Préface", 10968701];
/** The stories: their titles, the subpage of each and its pinned revision, in the order of the book. */
export const STORIES = [
  ["L'Arrestation d'Arsène Lupin", "L’arrestation d’Arsène Lupin", 13107256],
  ["Arsène Lupin en prison", "Arsène Lupin en prison", 13277523],
  ["L'Évasion d'Arsène Lupin", "L’évasion d’Arsène Lupin", 15041686],
  ["Le Mystérieux Voyageur", "Le mystérieux voyageur", 3227464],
  ["Le Collier de la reine", "Le collier de la Reine", 10500202],
  ["Le Sept de cœur", "Le sept de cœur", 3227467],
  ["Le Coffre-fort de Madame Imbert", "Le coffre-fort de Madame Imbert", 3227468],
  ["La Perle noire", "La perle noire", 14702354],
  ["Herlock Sholmès arrive trop tard", "Herlock Sholmès arrive trop tard", 3227470],
];
/** The pages the root's table lists, in order: [subpage, revid]. */
export const PAGES = [[DEDICATION, 3227454], PREFACE, ...STORIES.map(([, page, revid]) => [page, revid])];
/** The SHA-256 of the pages' headings and paragraphs as read (see lafitteSections in le-mystere-de-la-chambre-jaune.mjs). */
const PARAGRAPHS_SHA256 = "7d7c80a3d404e4ee51aa6132e37402a51364892b4196cfa3b1d01af7d6b7714b";

/** The print's misprints the transcription corrects, each [print, correction, times], with the scan page. */
export const MISPRINTS = [
  ["l’arrêter", "l’arrêter.", 1], // page 18
  ["Jerland.", "Jerland ?", 1], // page 27: a question that ends on a full stop
  ["verroux", "verrous", 1], // page 47
  ["m’engage.", "m’engage,", 1], // page 49
  ["indécis", "indécis.", 1], // page 91
  ["fanfaronnade", "fanfaronnade,", 1], // page 103
  ["alla,", "alla.", 1], // page 110
  ["assure", "assure.", 1], // page 112
  ["donnée.", "donnée, ", 1], // page 138
  ["babut", "bahut", 1], // page 142
  ["plaisanterie", "plaisanterie,", 1], // page 171
  ["percée", "percée,", 1], // page 173
  ["stimulait", "stimulait !", 1], // page 178
  ["Salvator", "Salvator :", 1], // page 184
  ["Nous", "« Nous", 1], // page 187: the article's last paragraph opens with « as the others do
  ["l’observer", "l’observer,", 1], // page 189
  ["étage;", "étage,", 1], // page 226
  ["cœur", "cœur.", 1], // page 237
  ["vid", "vide.", 1], // page 248
  ["veulx", "veulx. »", 1], // page 269
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [
  ["informa", "s’informa", 1], // page 148: "La justice informa", the verb in its legal sense
  ["déclanchement", "déclenchement", 1], // page 213: the period's spelling, which the print sets again on page 300
  ["ça", "çà", 1], // page 217: "Ah ! ça, t’imaginais-tu…"
  ["innomable", "innommable", 2], // pages 247 and 248: the print's spelling, both times
  ["Boule", "Boulle", 1], // page 279: the cabinetmaker's name as the period spelled it
];
/** The transcription's departures from the print, read on the scan and put right: [subpage, transcription, print, times]. */
export const ERRATA = [
  ["L’arrestation d’Arsène Lupin", "le calme sournois de l’eau endormie", "le calme angoissant de l’eau endormie", 1], // page 16
  ["L’arrestation d’Arsène Lupin", "mais c’est intolérable ! J’espère bien", "mais c’est intolérable ! j’espère bien", 1], // page 18
  ["L’arrestation d’Arsène Lupin", "Lupin se fait appeler monsieur R…", "Lupin se fait appeler Monsieur R…", 1], // page 20
  ["L’arrestation d’Arsène Lupin", "— Eh bien, monsieur Rozaine, vous ne répondez pas", "— Eh bien, Monsieur Rozaine, vous ne répondez pas", 1], // page 21
  ["L’arrestation d’Arsène Lupin", "Pourtant sa physionomie", "Pourtant, sa physionomie", 1], // page 22
];
/**
 * The quotation marks the print leaves out, set in its own manner: [subpage, text, text with the mark, times], with the
 * scan page: a quotation the print leaves open at the end of a paragraph or a line is closed there.
 */
export const QUOTES = [
  ["Le coffre-fort de Madame Imbert", "ILS ÉTAIENT FAUX !", "ILS ÉTAIENT FAUX ! »", 1], // page 240
  ["Le coffre-fort de Madame Imbert", "je vous jure que la leçon m’a servi !", "je vous jure que la leçon m’a servi ! »", 1],
  ["Le coffre-fort de Madame Imbert", "dans les grands prix !…", "dans les grands prix !… »", 1], // page 241: the story's last words
];
/** The blocks the stories set apart, by their first line, how each is read and how many times it is met. */
const SET_APART = [
  ["À Pierre LAFITTE.", "lines", 1],
  ["Mon cher ami,", "lines", 1],
  ["M. L.", "lines", 1],
  ["« Monsieur le baron,", "lines", 1],
  ["« Arsène Lupin. »", "lines", 2],
  ["« Arsène. »", "lines", 1],
  ["« Monsieur,", "lines", 2],
  ["« Madame,", "lines", 1],
  ["« Que M. Andermatt le veuille ou non, il est", "prose", 1],
  ["« Votre dévoué,", "lines", 1],
  ["« Salvator. »", "lines", 1],
  ["ILS ÉTAIENT FAUX ! »", "lines", 1],
];
/** How many paragraphs reopen with « a quotation the one before leaves open, each carried on with the guillemet de suite instead. */
const REOPENED = 26;

/** The dedication and the stories as sections [{ label, book, paragraphs }] (see lafitteSections), the preface left out. */
export function sectionsOf({ chapters }) {
  const taken = PAGES.map((page, i) => [page, chapters[i]]).filter(([[page]]) => page !== PREFACE[0]);
  const pages = taken.map(([[page, revid]]) => {
    if (page === DEDICATION) return [page, revid, { label: DEDICATION, book: STORIES[0][0], heading: null }];
    const [title] = STORIES.find(([, subpage]) => subpage === page);
    return [page, revid, { label: title, book: title, heading: title }];
  });
  return lafitteSections(
    taken.map(([, chapter]) => chapter),
    {
      id: ID,
      pages,
      misprints: MISPRINTS,
      printed: PRINTED,
      setApart: SET_APART,
      end: "FIN",
      errata: [...ERRATA, ...QUOTES],
      counts: { poems: 1 },
      breaks: 22,
      sha256: PARAGRAPHS_SHA256,
    },
  );
}

/** The units of one story's book (its dedication too, in the first): every section's quotations read at once, then the story's sections grouped. */
const storyUnits = (title) => (pages, helpers) => {
  const sections = carriedSections(sectionsOf(pages), { id: ID, reopened: REOPENED }).filter(({ book }) => book === title);
  return lafitteGrouped(sections, helpers, { id: ID }).map(({ book, ...unit }) => unit);
};

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Arsène Lupin, Gentleman-Burglar",
  language: "fr",
  author: "Maurice Leblanc",
  category: "series-canons",
  yearLabel: "1907",
  description: "De son arrestation à bord de la Provence à sa rencontre avec Herlock Sholmès au château de Thibermesnil, les neuf premières aventures d'Arsène Lupin, le cambrioleur aux mille déguisements que traque l'inspecteur Ganimard.",
  books: STORIES.map(([title]) => ({
    title,
    load: (helpers) => lafittePages(helpers, { id: ID, root: ROOT, pages: PAGES }),
    units: storyUnits(title),
  })),
};
