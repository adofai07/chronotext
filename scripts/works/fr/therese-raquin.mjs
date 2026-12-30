// Thérèse Raquin, Émile Zola (L'Artiste, 1867; Librairie internationale, A. Lacroix, Verboeckhoven et Cie, 1867).
//
// Source: French Wikisource, "Thérèse Raquin" (ROOT, pinned at revision 14070209), whose table lists the preface's page
// and the thirty-two chapter pages (PAGES), each pinned to its revision and read as MediaWiki renders it
// (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module
// checks that the table lists those pages, in that order. The pages transclude the scan "Zola - Thérèse Raquin,
// Lacroix, 1868.djvu", whose 308 pages they take are all validated, proofread twice (checkQuality throws for any page
// below proofread). The epigraph is read from the scan's title page itself (TITLE_PAGE, pinned at its revision and
// validated too), since the root page types the title page out of the scan. The headings and paragraphs taken are
// pinned by their digests (PARAGRAPHS_SHA256 for the chapters, PREFACE_SHA256 for the epigraph and the preface), so
// that a proofreader's later change to a scan page fails loudly.
//
// Edition: Librairie internationale (A. Lacroix, Verboeckhoven et Cie), Paris, 1868, the second edition, for which
// Zola wrote his preface (dated 15 April 1868) answering the critics of the first. It is chosen over Project Gutenberg
// #7461, which names no edition, gives a later printing's text and has no preface.
//
// What is taken: the epigraph from Taine on the title page, with its source, Zola's "Préface de la deuxième édition",
// with his signature and its date, and the thirty-two chapters, from "Au bout de la rue Guénégaud" to "les écrasant de
// regards lourds.". Left out: the rest of the title page (the author's name, the title, the publisher's lines), the
// "FIN" that closes the print, the table of contents (not part of the original work, as the page says) and
// Wikisource's header.
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), since the rendering gives its no-break spaces as
// spaces. Italics go (the book's title in the preface), the print's hyphen after "très" stays, and the transcription's
// accents on capitals stay ("À" where the print sets "A", as French typography sets them now). The names set in small
// capitals (the signature "Émile Zola", "Taine") read as typed, with their capitals (printedCase in
// la-bete-humaine.mjs). The transcription marks the print's misprints it corrects ({{corr}}): the two here are taken
// (MISPRINTS: "abéti", which the print sets "abêtie" elsewhere, and "est-tu" for "es-tu"). The module throws on a
// correction it has not decided.
//
// Errata: the transcription was collated word by word with two witnesses, the scan's own text layer (the BnF's OCR, in
// the DjVu file) and Gutenberg #7461, and every place where both read a word otherwise was read on the page image, and
// so were those of the places where the OCR alone reads another word that looked like a reading rather than a
// misreading. The transcription departs from its scan in places, with readings of another text and words left out, so
// the print's reading is restored where it differs (ERRATA, 25 places, each with its scan page): "une audace et une
// impudence parfaites", "les délices rêvées", "qui maintenait son corps", "leurs sens se faussaient", "En tous cas",
// "rendant ainsi la sinistre ressemblance", "le corps humide de leur victime", "au-dessus du visage de Camille
// endormi". Where the transcription mends a slip of the print without marking it ("des mouvement adoucis", "qu'elle
// avait aimée", a dropped accent), the mended reading stays, as the marked corrections do. A page read whole against
// the scan (210) differs from the text as built nowhere.
//
// Lines set apart: the epigraph and its source, and the preface's signature and date, each on a line of its own; the
// preface's first paragraph, after the epigraph, starts a line again.
//
// Sections: "Préface de la deuxième édition", which opens with the epigraph over the book, then "Chapitre I" to
// "Chapitre XXXII".
//
// Grouping: groupSection from madame-bovary.mjs, section by section (no chapter has a scene break), through the reader
// la-bete-humaine.mjs gives the Zola novels it reads from fr.wikisource (zolaPages, zolaChapters, zolaUnits): each
// sentence longer than a card cut at its clauses, after a comma where no ; or : will do, a fragment too short for a
// passage of its own joined to a neighbour, the lines set apart grouped with what follows them where they end no
// sentence, nothing left out, and every passage read back against the text, character by character, which proves that
// nothing is lost, repeated or changed. The only characters a passage may add are the guillemets grouping sets where it
// cuts a quotation, with their narrow no-break space, recorded as its `opens` and `closes`.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { asPrinted, zolaChapters, zolaPages, zolaUnits } from "./la-bete-humaine.mjs";

const ID = "therese-raquin";
const TITLE = "Thérèse Raquin";
const { checkQuality, renderedText, wsRendered } = wikisource("fr");

/** The root page, whose table lists the preface's page and the chapter pages: [title, pinned revid]. */
const ROOT = ["Thérèse Raquin", 14070209];
/** The preface's page and the chapter pages, in order: [subpage, pinned revid]. */
export const PAGES = [
  ["Préface de la deuxième édition", 7030675],
  ["1", 15685741],
  ["2", 13643744],
  ["3", 5892919],
  ["4", 5892896],
  ["5", 5892812],
  ["6", 9227730],
  ["7", 5892956],
  ["8", 5892976],
  ["9", 5893018],
  ["10", 5892834],
  ["11", 5931132],
  ["12", 5920131],
  ["13", 9320481],
  ["14", 5931237],
  ["15", 5931245],
  ["16", 5931265],
  ["17", 5931601],
  ["18", 5931654],
  ["19", 5939755],
  ["20", 5939794],
  ["21", 5939859],
  ["22", 5940127],
  ["23", 5940668],
  ["24", 5943057],
  ["25", 5943084],
  ["26", 5943180],
  ["27", 5943190],
  ["28", 5943202],
  ["29", 5943220],
  ["30", 5943245],
  ["31", 5943281],
  ["32", 5943433],
];
/** The scan's title page, which carries the epigraph: [title, pinned revid]. */
export const TITLE_PAGE = ["Page:Zola - Thérèse Raquin, Lacroix, 1868.djvu/7", 15577354];
/** The SHA-256 of the chapter pages' headings and paragraphs as read (see zolaChapters in la-bete-humaine.mjs). */
const PARAGRAPHS_SHA256 = "af5331984c96d8e4ec29492028e94509ba335b934e40577c4f9d297968b6fad4";
/** The SHA-256 of the epigraph's lines, the preface's heading and its paragraphs as read (textSha256). */
const PREFACE_SHA256 = "b36361706b3bae45e14978ca1586633a2c93733ba40cec07b31ec591b672c3a8";

/** The section of the preface, as its heading reads. */
export const PREFACE = "Préface de la deuxième édition";
/** The preface's heading as the print sets it, how many paragraphs of prose it has, and its closing lines. */
const PREFACE_HEADING = "PRÉFACE DE LA DEUXIÈME ÉDITION";
const PREFACE_PARAGRAPHS = 12;
const SIGNATURE = ["Émile Zola.", "15 avril 1868."];
/** The epigraph, as the title page sets it under the title: the line, then its source. */
const EPIGRAPH = ["Le vice et la vertu sont des produits comme le vitriol et le sucre.", "Taine"];

/** The print's misprints the transcription corrects, each [print, correction, times], with its scan page. */
export const MISPRINTS = [
  ["abéti", "abêti", 1], // scan page 204: "content de lui, un peu abêti par sa graisse"
  ["est-tu", "es-tu", 1], // scan page 238: "Bon Dieu ! es-tu comme il faut !"
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [];
/**
 * Where the transcription departs from the scan, each read on the page image of the scan page given: [subpage, the
 * transcription's words, the print's] (see corrected in la-bete-humaine.mjs). The transcription takes a number of
 * readings from a later edition ("une imprudence parfaites", "les délices rêvés", "qui maintient son corps" for this
 * print's "une impudence parfaites", "les délices rêvées", "qui maintenait son corps") and leaves out a few words
 * ("ainsi", "toute", "humide", "du visage").
 */
export const ERRATA = [
  ["3", "bénéfices du commerce de la mercerie", "bénéfices du commerce de mercerie"], // scan page 37
  ["4", "avec lesquels elle était enfermée", "avec lesquelles elle était enfermée"], // scan page 46
  ["6", "rendant la sinistre ressemblance", "rendant ainsi la sinistre ressemblance"], // scan page 61
  ["7", "des boucles d’oreilles de cuivre", "des boucles d’oreille de cuivre"], // scan page 63
  ["7", "des heures d’effrois", "des heures d’effroi"], // scan page 65
  ["7", "les circonstances avait pliée", "les circonstances avaient pliée"], // scan page 65
  ["8", "lui parlait tout bas, lui serrait", "lui parlait bas, lui serrait"], // scan page 78
  ["11", "les éclaboussures de sang", "les éclaboussures du sang"], // scan page 100
  ["11", "au dessus de Camille endormi", "au-dessus du visage de Camille endormi"], // scan page 100
  ["11", "lui aurait mis la police", "lui aurait mis toute la police"], // scan page 100
  ["12", "une audace et une imprudence parfaites", "une audace et une impudence parfaites"], // scan page 117
  ["14", "lui disait en suffocant", "lui disait en suffoquant"], // scan page 132
  ["14", "Thérèse put alors voir", "Thérèse put voir alors"], // scan page 132
  ["16", "les délices rêvés", "les délices rêvées"], // scan page 138
  ["16", "nécessaire qui maintient son corps", "nécessaire qui maintenait son corps"], // scan page 143
  ["20", "ils s’étaient laissés aller", "ils s’étaient laissé aller"], // scan page 182
  ["21", "leur sens se faussaient", "leurs sens se faussaient"], // scan page 193
  ["21", "Par moments, ils croyaient", "Par moment, ils croyaient"], // scan page 193
  ["22", "à ses crises d’ivresse", "à ces crises d’ivresse"], // scan page 205
  ["22", "sentir le corps de leur victime", "sentir le corps humide de leur victime"], // scan page 210
  ["24", "leur rendait ses soirées supportables", "leur rendait les soirées supportables"], // scan page 227
  ["26", "elle se trouvait seule à nouveau", "elle se trouvait seule de nouveau"], // scan page 245
  ["30", "qu’elle ne tenait plus ce dont", "qu’elle ne tenait plus de ce dont"], // scan page 289
  ["31", "— En tout cas, je ne vis pas", "— En tous cas, je ne vis pas"], // scan page 303
  ["32", "l’avait appelée le Temple", "l’avait appelé le Temple"], // scan page 313
];

/**
 * The epigraph and the preface as one section { label, paragraphs } like zolaChapters's: the epigraph's two lines from
 * the title page, each a line of its own, then the preface's paragraphs of prose, its first starting a line again, then
 * its signature and date, each a line of its own; French spacing set.
 */
export function prefaceOf(prefacePage, titlePage) {
  const [page] = asPrinted([prefacePage], { id: ID });
  const { headings, paragraphs, missingPages } = renderedText(page.html);
  if (missingPages.length) throw new Error(`${ID}: the preface lacks ${missingPages.join(", ")}`);
  if (headings.length !== 1 || headings[0].title !== PREFACE_HEADING || headings[0].index !== 0) throw new Error(`${ID}: the preface is headed ${JSON.stringify(headings)}`);
  if (paragraphs.length !== PREFACE_PARAGRAPHS + SIGNATURE.length || paragraphs.slice(-SIGNATURE.length).join("|") !== SIGNATURE.join("|")) {
    throw new Error(`${ID}: the preface reads ${paragraphs.length} paragraphs, ending "${paragraphs.slice(-SIGNATURE.length).join(" | ")}"`);
  }
  if (paragraphs.some((paragraph) => typeof paragraph !== "string" || paragraph.includes("\n"))) throw new Error(`${ID}: a break or a line set apart in the preface`);
  const title = renderedText(titlePage.html).paragraphs;
  const at = title.indexOf(EPIGRAPH[0]);
  if (at < 0 || title[at + 1] !== EPIGRAPH[1] || title.indexOf(EPIGRAPH[0], at + 1) >= 0) throw new Error(`${ID}: the title page does not set the epigraph and its source: ${title.join(" | ")}`);
  pinned([EPIGRAPH, headings[0].title, paragraphs], PREFACE_SHA256, `${ID}: the epigraph and the preface`);
  const lines = (text, before) => ({ text: frenchSpacing(text), kind: "lines", before });
  return {
    label: PREFACE,
    paragraphs: [
      lines(EPIGRAPH[0], " "),
      lines(EPIGRAPH[1], "\n"),
      ...paragraphs.slice(0, PREFACE_PARAGRAPHS).map((text, i) => ({ text: frenchSpacing(text), kind: "prose", before: i === 0 ? "\n" : " " })),
      ...SIGNATURE.map((line) => lines(line, "\n")),
    ],
  };
}

/**
 * The work as sections: the epigraph and the preface (prefaceOf), then the chapters (see zolaChapters), from the
 * rendered pages in the order of PAGES and the rendered title page.
 */
export const sectionsOf = (pages, titlePage) => [
  prefaceOf(pages[0], titlePage),
  ...zolaChapters(pages.slice(1), {
    id: ID,
    pages: PAGES.slice(1),
    parts: [{ heading: null, label: null, chapters: PAGES.length - 1 }],
    errata: ERRATA,
    numerals: 32,
    centred: 1,
    misprints: MISPRINTS,
    printed: PRINTED,
    end: "FIN",
    sha256: PARAGRAPHS_SHA256,
  }),
];

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Thérèse Raquin",
  language: "fr",
  author: "Émile Zola",
  category: "novels",
  yearLabel: "1867",
  description: "Mariée sans amour à son cousin Camille, Thérèse Raquin devient la maîtresse du peintre Laurent, noie avec lui son mari dans la Seine, puis l'épouse sous les yeux de madame Raquin, paralysée et muette, jusqu'au double suicide des amants.",
  books: [
    {
      title: TITLE,
      load: async (helpers) => {
        const pages = await zolaPages(helpers, { id: ID, root: ROOT, pages: PAGES });
        await checkQuality(helpers, [TITLE_PAGE[0]], { what: ID, name: `${ID}-title-quality` });
        return { pages, titlePage: await wsRendered(helpers, TITLE_PAGE[1], { title: TITLE_PAGE[0] }) };
      },
      units: ({ pages, titlePage }, helpers) => {
        const units = zolaUnits(sectionsOf(pages, titlePage), helpers, { id: ID });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
