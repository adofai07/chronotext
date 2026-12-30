// La Bête humaine, Émile Zola (La Vie populaire, 1889–1890; G. Charpentier et E. Fasquelle, 1890).
//
// Source: French Wikisource, "La Bête humaine" (ROOT, pinned at revision 13445682), whose table lists the twelve
// chapter pages (PAGES), each pinned to its revision and read as MediaWiki renders it (wsRenderedPages in
// scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module checks that the table
// lists those pages, in that order. The pages transclude the scan "Emile Zola - La Bête humaine.djvu" (BnF ark
// bpt6k64584d), whose 415 pages are all validated, proofread twice (checkQuality throws for any page below
// proofread); the headings and paragraphs taken are pinned by their digest (PARAGRAPHS_SHA256), so that a
// proofreader's later change to a scan page fails loudly.
//
// Edition: G. Charpentier et E. Fasquelle, Paris, 1893 (the "quatre-vingt-cinquième mille"), a printing of the first
// edition in book form (1890), after the serial in La Vie populaire. Zola did not revise the text of his Charpentier
// editions, so it is also his final text. The validated transcription is chosen over Project Gutenberg #5154, which one
// volunteer made from OCR without a second reading.
//
// What is taken: the twelve chapters, from "En entrant dans la chambre, Roubaud posa sur la table" to "et ivres, qui
// chantaient.". The novel has no preface. Left out: the "FIN" that closes the print, the title page, the table of
// contents (not part of the original work, as the page says) and Wikisource's header.
//
// Cleaning: French spacing is set on every paragraph as it is read (frenchSpacing in scripts/lib/french-spacing.mjs:
// U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a dash, U+00A0 after one that opens
// a line or follows punctuation), since the rendering gives its no-break spaces as spaces. Italics go, and the
// transcription's accents on capitals stay ("À la Croix-de-Maufras" where the print sets "A", as French typography sets
// them now). A Roman numeral the transcription sets in capitals by its style is read in capitals, as the print sets it
// ("Louis XII"; printedCase, below). The transcription marks the print's misprints it corrects ({{corr}}): the one
// here mends an accent the print dropped and is taken (MISPRINTS: "l'éclat noir, diamante d'or").
//
// Errata: the transcription was collated word by word with two witnesses, the scan's own text layer (the BnF's OCR, in
// the DjVu file) and Gutenberg #5154 (another edition's text), and every place where both read a word otherwise was
// read on the page image, and so were those of the places where the OCR alone reads another word that looked like a
// reading rather than a misreading. Where the transcription departs from the scan, the print's reading is restored
// (ERRATA, 16 places, each with its scan page): the transcription abbreviates "madame" and "monsieur" where the print
// spells them out ("pensez de madame Roubaud"), takes a few readings from another edition ("cette après-midi-là",
// "près de quatorze, avec la recette", "en ruines", "en tous cas" in the print), and sets a guillemet the print does
// not, which joined Philomène's call to the narration after it. Two pages read whole against the scan (32 and 379)
// differ from the text as built nowhere.
//
// Sections: "Chapitre I" to "Chapitre XII".
//
// Grouping: groupSection from madame-bovary.mjs, chapter by chapter (no chapter has a scene break): groupCut
// (scripts/lib/sources/long-sentences.mjs) groups as groupProse does after cutting each sentence longer than a card at
// its clauses, after a comma where no ; or : will do, and a fragment too short for a passage of its own joins a
// neighbour. Nothing is left out: the module throws if anything would be. Each passage is then read back against the
// text, character by character, which proves that nothing is lost, repeated or changed, and gives it the text's own
// whitespace and no-break spaces. The only characters a passage may add are the guillemets grouping sets where it cuts
// a quotation, with their narrow no-break space, recorded as its `opens` and `closes`.
//
// The reader of these transcriptions (zolaPages, zolaChapters, zolaUnits, with asPrinted, printedCase and corrected) is
// exported for the other Zola novels read from the same wiki in the same way: therese-raquin, le-ventre-de-paris and
// la-debacle. It reads them as germinal.mjs reads Germinal, L'Assommoir, Nana and Au Bonheur des Dames, whose prints
// set songs apart, which these do not: a page's text is its headings and paragraphs of prose, and any line the print
// sets apart but the centred line that closes it throws. It also takes chapters past the twentieth, the print's
// capitals and the errata of a transcription that departs from its scan, which that reader does not.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { normalizeTitle, pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { carriedSections, groupSection, roman } from "./madame-bovary.mjs";

const ID = "la-bete-humaine";
const TITLE = "La Bête humaine";
const { checkQuality, pageLinks, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

// ── The Zola novels of fr.wikisource (shared with therese-raquin, le-ventre-de-paris and la-debacle) ──────────────

/** A Roman numeral's value, or NaN for anything that is not one written as the print writes them. */
function romanValue(numeral) {
  const upper = numeral.toUpperCase();
  if (!upper || !/^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(upper)) return NaN;
  const values = { M: 1000, D: 500, C: 100, L: 50, X: 10, V: 5, I: 1 };
  return [...upper].reduce((sum, ch, i, all) => sum + (values[all[i + 1]] > values[ch] ? -values[ch] : values[ch]), 0);
}

/** The style of a line the print centres ({{c}}), which only the closing "FIN" may have. */
const CENTRED_STYLE = "text-align:center;clear:both;";
/** U+E011 (private use), set at the start of a centred line before a page is read, and taken out again. */
const CENTRED = "\uE011";
/** The layout styles of the page's furniture: its header and its links to the chapters before and after. */
const FURNITURE_STYLES = new Set([
  "width:100%;padding-left:0px;padding-right:0px",
  "text-align:left;float:left;max-width:33%",
  "text-align:right;float:right;max-width:33%",
  "text-align:center;margin-left:25%;margin-right:25%",
]);
/** A style that lays a block out apart: aligned, indented or floated. */
const LAYOUT = /text-align|margin-left|padding-left|text-indent|float/;

/**
 * A rendered page's HTML with the print's capitals, each change counted in `counts` (numerals, smallCaps, centred):
 * - a Roman numeral the transcription sets in capitals by its style ({{rom-maj}}, a span "text-transform:uppercase"
 *   whose title is the numeral's value), which the rendering's text gives as typed, in lower case where the
 *   transcription typed it so ("Napoléon iii", "la ive armée"), is read in capitals, as the print sets it; a span set
 *   so that holds anything but the numeral of its title throws;
 * - a word in small capitals ({{sc}}) typed all in lower case (the shop's sign, "quenu-gradelle") is read in
 *   capitals, as the print shows it; one typed with its capitals ("Émile Zola", "Taine") stays as typed;
 * - a line centred by its class ("center": the "FIN" that closes the print) is centred by the style of a centred line.
 */
export function printedCase(html, counts) {
  return html
    .replace(/<span title="(\d+)" style="text-transform:uppercase;">([^<]*)<\/span>/g, (_, value, numeral) => {
      if (romanValue(numeral) !== Number(value)) throw new Error(`printedCase: "${numeral}" set in capitals is not the numeral ${value}`);
      counts.numerals = (counts.numerals ?? 0) + 1;
      return numeral.toUpperCase();
    })
    .replace(/<span class="sc">([^<]*)<\/span>/g, (_, words) => {
      if (/\p{Lu}/u.test(words)) return words;
      counts.smallCaps = (counts.smallCaps ?? 0) + 1;
      return words.toUpperCase();
    })
    .replaceAll('<div class="center">', () => {
      counts.centred = (counts.centred ?? 0) + 1;
      return `<div style="${CENTRED_STYLE}">`;
    });
}

/**
 * Rendered pages with the print's capitals (printedCase), after checking that the pages have as many of each change as
 * the work says ({ numerals, smallCaps, centred }, each 0 when left out), and no span set in capitals or small
 * capitals, or line centred by its class, that printedCase did not read.
 */
export function asPrinted(pages, { id, numerals = 0, smallCaps = 0, centred = 0 }) {
  const counts = {};
  const out = pages.map((page) => ({ ...page, html: printedCase(page.html, counts) }));
  const met = { numerals: counts.numerals ?? 0, smallCaps: counts.smallCaps ?? 0, centred: counts.centred ?? 0 };
  const wanted = { numerals, smallCaps, centred };
  for (const key of Object.keys(wanted)) if (met[key] !== wanted[key]) throw new Error(`${id}: ${met[key]} ${key} set as printed, not ${wanted[key]}`);
  for (const page of out) {
    if (/text-transform|font-variant|class="(sc|center)"/.test(textOf(page.html))) throw new Error(`${id}: a span in capitals, or a line centred by its class, that printedCase does not read`);
  }
  return out;
}

/** U+2029 PARAGRAPH SEPARATOR: where an erratum parts a paragraph in two, as the print sets them. */
export const PARAGRAPH = "\u2029";

/**
 * A page's paragraphs with the transcription's departures from the scan put right (`errata`, [subpage, the
 * transcription's words, the print's], as the rendering's text gives them, with plain spaces; each met once on its
 * page, and counted in `met`). A PARAGRAPH in the print's words parts the paragraph there.
 */
export function corrected(paragraphs, { id, page, errata, met }) {
  const mine = errata.filter(([subpage]) => subpage === page);
  if (!mine.length) return paragraphs;
  if (paragraphs.some((paragraph) => typeof paragraph !== "string" || paragraph.includes(PARAGRAPH))) throw new Error(`${id}: ${page} has a paragraph errata cannot read`);
  let text = paragraphs.join(PARAGRAPH);
  for (const erratum of mine) {
    const [, found, read] = erratum;
    const times = text.split(found).length - 1;
    if (times !== 1) throw new Error(`${id}: the erratum "${found}" is met ${times} times in ${page}, not once`);
    text = text.replace(found, () => read);
    met.add(erratum);
  }
  return text.split(PARAGRAPH);
}

/** A rendered page's text, the transcluded scan pages, without the header before it (the whole page if it has none). */
const textOf = (html) => html.slice(Math.max(0, html.indexOf('class="prp-pages-output"')));

/**
 * The pages of a work as rendered from their pinned revisions, in the order of `pages` ([subpage, revid]), after
 * checking that the root's table (`root`, [title, revid]) lists them in that order, and that every scan page they take
 * is proofread or validated (checkQuality, its answers cached under `${id}-quality`).
 */
export async function zolaPages(helpers, { id, root, pages }) {
  const [table, ...rendered] = await wsRenderedPages(helpers, [[root[1], root[0]], ...pages.map(([page, revid]) => [revid, `${root[0]}/${page}`])]);
  const listed = pageLinks(table.html).map(({ title }) => title);
  const wanted = pages.map(([page]) => normalizeTitle(`${root[0]}/${page}`));
  if (listed.join("|") !== wanted.join("|")) throw new Error(`${id}: the table of "${root[0]}" lists ${listed.join(", ")}`);
  await checkQuality(helpers, [...new Set(rendered.flatMap((page) => scanPages(page.html)))], { what: id, name: `${id}-quality` });
  return rendered;
}

/**
 * A page's HTML ready to read: each correction the transcription marks (a span of class "coquille", the correction as
 * its text and the print's reading as its title) set as the module decides it, the correction where it mends a
 * misprint (`misprints`) and the print's reading where the correction changes what the print's day wrote (`printed`),
 * each [print, correction, times] and counted in `met`; and the centred line marked at its start (CENTRED). Throws on a
 * correction neither list names, and on a block laid out apart in any other way (a style that aligns, indents or floats
 * it, but the furniture's; an indented line, a table, verse), which would be read as prose.
 */
function decided(html, { id, page, misprints, printed, met }) {
  for (const [, style] of html.matchAll(/style="([^"]*)"/g)) {
    if (LAYOUT.test(style) && style !== CENTRED_STYLE && !FURNITURE_STYLES.has(style) && !/^position:absolute;/.test(style)) {
      throw new Error(`${id}: ${page} lays a block out as "${style}", which the module does not read`);
    }
  }
  if (/<(center|table|poem|pre|blockquote|ul|ol|dl|dd)\b|\balign="/.test(textOf(html))) throw new Error(`${id}: ${page} has a block the module does not read`);
  const decide = (print, read) => {
    for (const [list, take] of [[misprints, read], [printed, print]]) {
      const entry = list.find(([p, r]) => p === print && r === read);
      if (entry) {
        met.set(entry, (met.get(entry) ?? 0) + 1);
        return take;
      }
    }
    throw new Error(`${id}: ${page} corrects the print's "${print}" to "${read}", which the module has not decided`);
  };
  let corrections = 0;
  const out = html
    .replace(/<span class="coquille" title="([^"]*)">([^<]*)<\/span>/g, (_, print, read) => {
      corrections += 1;
      return decide(decodeEntities(print), decodeEntities(read));
    })
    .replaceAll(`<div style="${CENTRED_STYLE}">`, (tag) => `${tag}${CENTRED}`);
  if (corrections !== (html.match(/class="coquille"/g) ?? []).length) throw new Error(`${id}: ${page} has a correction the module cannot read`);
  return out;
}

/**
 * The work's chapters as sections [{ label, paragraphs }] in reading order, from the rendered chapter pages (one page
 * per chapter, in the order of `pages`), each paragraph { text, kind: "prose", before: " " } as madame-bovary.mjs's
 * groupSection takes them, French spacing set.
 *
 * `spec`:
 * - `pages`, [subpage, revid], each page opening with its headings: a part's, where a part begins, and the chapter's
 *   numeral; `parts`, [{ heading, label, chapters }] in order, `heading` null for a novel in chapters alone, whose
 *   sections are "Chapitre I"; a part's are "Première partie, chapitre I";
 * - `numerals`, `smallCaps` and `centred`, as asPrinted takes them; `errata`, as corrected takes them, applied after
 *   the pin, so that the digest pins the transcription as it stands;
 * - `misprints` and `printed`, the corrections taken and refused (decided), each met as many times as it says;
 * - `end`, the centred line that closes the print and is not the work's ("FIN"), or null;
 * - `sha256`, the digest of the pages' headings and paragraphs as read (textSha256 of [[headings, paragraphs], …]).
 */
export function zolaChapters(chapterPages, { id, pages, parts, errata = [], numerals = 0, smallCaps = 0, centred = 0, misprints = [], printed = [], end = null, sha256 }) {
  if (chapterPages.length !== pages.length) throw new Error(`${id}: ${chapterPages.length} pages, not ${pages.length}`);
  const printedPages = asPrinted(chapterPages, { id, numerals, smallCaps, centred });
  const met = new Map();
  const rendered = printedPages.map((page, p) => renderedText(decided(page.html, { id, page: pages[p][0], misprints, printed, met })));
  pinned(
    rendered.map(({ headings, paragraphs }) => [headings.map(({ title }) => title), paragraphs]),
    sha256,
    `${id}: the Wikisource pages`,
  );
  const fixed = new Set();
  const read = rendered.map((page, p) => ({ ...page, paragraphs: corrected(page.paragraphs, { id, page: pages[p][0], errata, met: fixed }) }));
  for (const erratum of errata) if (!fixed.has(erratum)) throw new Error(`${id}: the erratum "${erratum[1]}" is for ${erratum[0]}, which is not a page of the work`);
  for (const [list, what] of [[misprints, "misprint"], [printed, "printed reading"]]) {
    for (const entry of list) if ((met.get(entry) ?? 0) !== entry[2]) throw new Error(`${id}: the ${what} "${entry[0]}" → "${entry[1]}" is met ${met.get(entry) ?? 0} times, not ${entry[2]}`);
  }
  const sections = [];
  let part = -1;
  let chapter = 0;
  const closePart = () => {
    if (part >= 0 && chapter !== parts[part].chapters) throw new Error(`${id}: ${parts[part].label ?? "the novel"} has ${chapter} chapters, not ${parts[part].chapters}`);
  };
  for (const [p, { headings, paragraphs, missingPages }] of read.entries()) {
    const [page] = pages[p];
    if (missingPages.length) throw new Error(`${id}: ${page} lacks ${missingPages.join(", ")}`);
    if (headings.some(({ index }) => index !== 0)) throw new Error(`${id}: text before a heading in ${page}`);
    const titles = headings.map(({ title }) => title);
    if (titles.length === 2 || (part < 0 && parts[0].heading === null)) {
      closePart();
      part += 1;
      chapter = 0;
      const heading = titles.length === 2 ? titles[0].replace(/\.$/, "") : null;
      if (!parts[part] || parts[part].heading !== heading) throw new Error(`${id}: ${page} opens a part headed "${heading}"`);
    }
    if (titles.length !== (chapter === 0 && parts[part].heading !== null ? 2 : 1)) throw new Error(`${id}: ${page}'s headings: ${titles.join(" / ")}`);
    chapter += 1;
    const numeral = roman(chapter);
    if (titles.at(-1) !== numeral) throw new Error(`${id}: ${page} is headed "${titles.at(-1)}", not chapter ${numeral}`);
    const texts = [...paragraphs];
    if (p === read.length - 1 && end !== null) {
      if (texts.at(-1) !== `${CENTRED}${end}`) throw new Error(`${id}: the text does not end on "${end}"`);
      texts.pop();
    }
    for (const text of texts) {
      if (typeof text !== "string") throw new Error(`${id}: a scene break in ${page}`);
      if (/[\uE000-\uF8FF]/.test(text)) throw new Error(`${id}: a centred line in ${page}: "${text.slice(0, 60)}"`);
      if (text.includes("\n")) throw new Error(`${id}: a paragraph of several lines in ${page}: "${text.slice(0, 60)}"`);
    }
    sections.push({
      label: parts[part].label ? `${parts[part].label}, chapitre ${numeral}` : `Chapitre ${numeral}`,
      paragraphs: texts.map((text) => ({ text: frenchSpacing(text), kind: "prose", before: " " })),
    });
  }
  closePart();
  if (part !== parts.length - 1) throw new Error(`${id}: ${part + 1} parts, not ${parts.length}`);
  return sections;
}

/**
 * The sections as units { section, text, joinBefore?, opens?, closes? }: their quotations read (carriedSections, which
 * throws on any quotation the text leaves open; these prints open and close each within its paragraph), then each
 * section grouped and read back against its text (groupSection).
 */
export function zolaUnits(sections, helpers, { id }) {
  carriedSections(sections, { id, reopened: 0 });
  return sections.flatMap(({ label, paragraphs }) => groupSection(paragraphs, helpers, { id, section: label }));
}

// ── La Bête humaine ──────────────────────────────────────────────────────────────────────────────────────────────

/** The root page, whose table lists the chapter pages: [title, pinned revid]. */
const ROOT = ["La Bête humaine", 13445682];
/** The chapter pages, in order: [subpage, pinned revid]. */
export const PAGES = [
  ["I", 12683387],
  ["II", 6920992],
  ["III", 6921155],
  ["IV", 6920993],
  ["V", 6920994],
  ["VI", 6921228],
  ["VII", 6922583],
  ["VIII", 6922857],
  ["IX", 6923426],
  ["X", 6923542],
  ["XI", 6923584],
  ["XII", 6923632],
];
/** The SHA-256 of the pages' headings and paragraphs as read (see zolaChapters). */
const PARAGRAPHS_SHA256 = "c303ccf10bf4b38b66c7bddcd68518d3844f91fb7ca9c9980cf39dd7f160b1cd";

/** The print's misprints the transcription corrects, each [print, correction, times], with its scan page. */
export const MISPRINTS = [
  ["diamante", "diamanté", 1], // scan page 40: "cette petite fumée rousse qui en pâlissait l’éclat noir, diamanté d’or"
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [];
/**
 * Where the transcription departs from the scan, each read on the page image of the scan page given: [subpage, the
 * transcription's words, the print's] (see corrected). The transcription abbreviates "madame" and "monsieur" where the
 * print spells them out, and takes a few readings from another edition.
 */
export const ERRATA = [
  ["I", "cet après-midi-là, un ciel", "cette après-midi-là, un ciel"], // scan page 1
  ["I", "près de quatorze cents, avec la recette", "près de quatorze, avec la recette"], // scan page 12
  ["I", "non, Mme Bonnehon l’avait", "non, madame Bonnehon l’avait"], // scan page 14
  ["I", "magistrature que Mme Bonnehon", "magistrature que madame Bonnehon"], // scan page 14
  ["II", "très rare qu’on fit relever", "très rare qu’on fît relever"], // scan page 45
  ["II", "les bouts de cordes", "les bouts de corde"], // scan page 52
  ["II", "longeait une petite serre en ruine", "longeait une petite serre en ruines"], // scan page 52
  ["III", "puisque M. Roubaud a de la morale", "puisque monsieur Roubaud a de la morale"], // scan page 81
  ["III", "promis à Mme Lebleu", "promis à madame Lebleu"], // scan page 81
  ["III", "à son tour, Mme Lebleu raconta", "à son tour, madame Lebleu raconta"], // scan page 83
  ["III", "Mme Lebleu suffoquait", "Madame Lebleu suffoquait"], // scan page 85
  ["III", "causé avec M. Vandorpe", "causé avec monsieur Vandorpe"], // scan page 93
  ["IV", "en tout cas, le mari", "en tous cas, le mari"], // scan page 113
  ["IV", "pensez de Mme Roubaud", "pensez de madame Roubaud"], // scan page 115
  ["IV", "plus grand que M. Roubaud", "plus grand que monsieur Roubaud"], // scan page 124
  // Philomène's call is a paragraph of its own, with no guillemet after it, and the narration opens the next.
  ["XII", "Entrez une minute ! » C’était Philomène", `Entrez une minute !${PARAGRAPH}C’était Philomène`], // scan page 380
];

/** The chapters as sections (see zolaChapters). */
export const sectionsOf = (pages) =>
  zolaChapters(pages, {
    id: ID,
    pages: PAGES,
    parts: [{ heading: null, label: null, chapters: PAGES.length }],
    errata: ERRATA,
    numerals: 1,
    misprints: MISPRINTS,
    printed: PRINTED,
    end: "FIN",
    sha256: PARAGRAPHS_SHA256,
  });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Beast Within",
  language: "fr",
  author: "Émile Zola",
  category: "novels",
  yearLabel: "1890",
  description: "Mécanicien de la Lison sur la ligne du Havre, Jacques Lantier, que hante une folie héréditaire du meurtre, devient l'amant de Séverine, complice de son mari Roubaud dans l'assassinat du président Grandmorin, et finit par la poignarder.",
  books: [
    {
      title: TITLE,
      load: (helpers) => zolaPages(helpers, { id: ID, root: ROOT, pages: PAGES }),
      units: (pages, helpers) => {
        const units = zolaUnits(sectionsOf(pages), helpers, { id: ID });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
