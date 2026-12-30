// Germinal, Émile Zola (Gil Blas, 1884–1885; G. Charpentier, 1885).
//
// Source: French Wikisource, "Germinal" (ROOT, pinned at revision 13492341), whose table lists the novel's forty
// chapter pages, one page per chapter (PAGES), each pinned to its revision and read as MediaWiki renders it
// (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module
// checks that the table lists those pages, in that order. The pages transclude the scan "Zola - Germinal.djvu" (BnF
// ark bpt6k68728f), whose 588 pages are all validated, proofread twice (checkQuality throws for any page below
// proofread); the headings and paragraphs taken are pinned by their digest (PARAGRAPHS_SHA256), so that a
// proofreader's later change to a scan page fails loudly.
//
// Edition: G. Charpentier, Paris, 1885, the first edition in book form, after the serial in Gil Blas, the text Zola saw
// through the press. The validated transcription is chosen over Project Gutenberg #5711, which one volunteer made from
// OCR without a second reading.
//
// What is taken: the seven parts and their forty chapters, from "Dans la plaine rase" to "allait faire bientôt éclater
// la terre.". The novel has no preface. Left out: the "FIN." that closes the print, the table of contents (not part of
// the original work, as the page says), Wikisource's header and its audio player.
//
// Cleaning: French spacing is set on every paragraph as it is read (frenchSpacing in scripts/lib/french-spacing.mjs:
// U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a dash, U+00A0 after one that opens
// a line or follows punctuation), since the rendering gives its no-break spaces as spaces. Italics go (the sign "À
// l’Avantage, débit tenu par Rasseneur"), raised letters read inline ("Cie", "1er"), and the transcription's accents
// on capitals stay ("À bas les traîtres" where the print sets "A bas", as French typography sets them now). The
// transcription marks the print's misprints it corrects ({{corr}}, which renders the correction with the print's
// reading as its title). A correction of a reading that was French in no period (a doubled word, a dropped, turned or
// doubled letter, a word that does not agree) is taken (MISPRINTS: "brusquemment", "je je ne veux pas"); one that
// changes a spelling or a form the print's day used is not, and the print's reading stays (PRINTED: "l’abatage", which
// the print sets again on page 208 and as "abattage" elsewhere; "des noms de Dieu", the oath in the plural). The module
// throws on a correction it has not decided.
//
// Sections: each chapter, cited as French cites the novel, "Première partie, chapitre I" to "Septième partie,
// chapitre VI". The module checks the parts and chapters in order against the headings (PARTS).
//
// Grouping: groupSection from madame-bovary.mjs, chapter by chapter (no chapter has a scene break): groupCut
// (scripts/lib/sources/long-sentences.mjs) groups as groupProse does after cutting each sentence longer than a card at
// its clauses, after a comma where no ; or : will do, and a fragment too short for a passage of its own joins a
// neighbour. Nothing is left out: the module throws if anything would be. Each passage is then read back against the
// text, character by character, which proves that nothing is lost, repeated or changed, and gives it the text's own
// whitespace and no-break spaces. The only characters a passage may add are the guillemets grouping sets where it cuts
// a quotation, with their narrow no-break space, recorded as its `opens` and `closes`.
//
// The reader of these transcriptions (renderedPages, zolaSections, zolaUnits) is exported for the other Zola novels
// read from the same wiki in the same way: l-assommoir, nana and au-bonheur-des-dames. It reads the lines the print
// sets apart (a song's lines, which it indents or centres) as verse, each on a line of its own, and throws on any other
// layout it does not know.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { normalizeTitle, pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { carriedSections, groupSection } from "./madame-bovary.mjs";

const ID = "germinal";
const TITLE = "Germinal";
const { checkQuality, pageLinks, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

// ── The Zola novels of fr.wikisource (shared with l-assommoir, nana and au-bonheur-des-dames) ─────────────────────

/** Roman numerals to twenty, as the chapters' headings print them. */
export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];

/**
 * U+E010 and U+E011 (private use), set at the start of each line the print sets apart before a page is read, and
 * taken out again: INDENTED for a line it indents (a song's lines, which Wikisource sets as <dd>), CENTRED for a line
 * it centres (a div set text-align:center: a song's line, the closing "FIN.").
 */
const INDENTED = "\uE010";
const CENTRED = "\uE011";
/** The style of a centred line ({{c}}), and the layout styles of the page's furniture (its header and audio player). */
const CENTRED_STYLE = "text-align:center;clear:both;";
const FURNITURE_STYLES = new Set([
  "width:100%;padding-left:0px;padding-right:0px",
  "text-align:left;float:left;max-width:33%",
  "text-align:right;float:right;max-width:33%",
  "text-align:center;margin-left:25%;margin-right:25%",
]);
/** A style that lays a block out apart: aligned, indented or floated. */
const LAYOUT = /text-align|margin-left|padding-left|text-indent|float/;

/**
 * The pages of a work as rendered from their pinned revisions, [root, ...chapters], after checking that the root's
 * table lists the chapter pages in order, and that every scan page they take is proofread or validated (checkQuality,
 * its answers cached under `${id}-quality`).
 */
export async function renderedPages(helpers, { id, root, pages }) {
  const [table, ...chapters] = await wsRenderedPages(helpers, [[root[1], root[0]], ...pages.map(([page, revid]) => [revid, `${root[0]}/${page}`])]);
  const listed = pageLinks(table.html).map(({ title }) => title);
  const wanted = pages.map(([page]) => normalizeTitle(`${root[0]}/${page}`));
  if (listed.join("|") !== wanted.join("|")) throw new Error(`${id}: the table of "${root[0]}" lists ${listed.join(", ")}`);
  await checkQuality(helpers, [...new Set(chapters.flatMap((page) => scanPages(page.html)))], { what: id, name: `${id}-quality` });
  return chapters;
}

/**
 * A rendered page's HTML, ready to read: each correction the transcription marks (a span of class "coquille", the
 * correction as its text and the print's reading as its title) set as the module decides it, the correction where it
 * mends a misprint (`misprints`) and the print's reading where it changes the print's spelling (`printed`), each
 * [print, correction, times] and counted in `met`; and each line the print sets apart marked at its start (INDENTED,
 * CENTRED). Throws on a correction neither list names, and on a block laid out apart in any other way (a style that
 * aligns, indents or floats it, but the furniture's), which the module would read as prose.
 */
function prepared(html, { id, page, misprints, printed, met }) {
  for (const [, style] of html.matchAll(/style="([^"]*)"/g)) {
    if (LAYOUT.test(style) && style !== CENTRED_STYLE && !FURNITURE_STYLES.has(style) && !/^position:absolute;/.test(style)) {
      throw new Error(`${id}: ${page} lays a block out as "${style}", which the module does not read`);
    }
  }
  if (/<(center|table|poem|pre|blockquote|ul|ol)\b|class="[^"]*\bpoem\b/.test(html.slice(html.indexOf('class="prp-pages-output"')))) {
    throw new Error(`${id}: ${page} has a block the module does not read`);
  }
  const decide = (print, read) => {
    for (const [list, take] of [[misprints, read], [printed, print]]) {
      const i = list.findIndex(([p, r]) => p === print && r === read);
      if (i >= 0) {
        met.set(list[i], (met.get(list[i]) ?? 0) + 1);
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
    .replace(/<dd>(?!\s*<dl)/g, `<dd>${INDENTED}`)
    .replaceAll(`<div style="${CENTRED_STYLE}">`, (tag) => `${tag}${CENTRED}`);
  if (corrections !== (html.match(/class="coquille"/g) ?? []).length) throw new Error(`${id}: ${page} has a correction the module cannot read`);
  return out;
}

/**
 * The work's chapters as sections [{ label, paragraphs }] in reading order, from the rendered chapter pages (in the
 * order of `pages`), each paragraph { text, kind, before } as madame-bovary.mjs's groupSection takes them: "prose", or
 * "verse" for a song (its lines set apart, one paragraph for each run of lines), French spacing set; `before`, what
 * parts it from the one before: " ", "\n" for a song or the prose after one, "\n\n" for a song after another.
 *
 * `spec`:
 * - `pages`, [subpage, revid], one page per chapter, the headings it opens with: a part's (where a part begins) and
 *   the chapter's numeral; `parts`, [{ heading, label, chapters }] in order, `heading` null for a novel in chapters
 *   alone, whose sections are "Chapitre I"; a part's are "Première partie, chapitre I";
 * - `misprints` and `printed`, the corrections taken and refused (prepared), each met as many times as it says;
 * - `songs`, how many runs of indented lines the text has; `centred`, the centred lines that are text (a song's line),
 *   each met once; `end`, the centred line that closes the print and is not the work's ("FIN."), or null;
 * - `sha256`, the digest of the pages' headings and paragraphs as read (textSha256 of [[headings, paragraphs], …]).
 */
export function zolaSections(chapterPages, { id, pages, parts, misprints = [], printed = [], songs = 0, centred = [], end = null, sha256 }) {
  if (chapterPages.length !== pages.length) throw new Error(`${id}: ${chapterPages.length} pages, not ${pages.length}`);
  const met = new Map();
  const read = chapterPages.map((page, p) => renderedText(prepared(page.html, { id, page: pages[p][0], misprints, printed, met })));
  pinned(
    read.map(({ headings, paragraphs }) => [headings.map(({ title }) => title), paragraphs]),
    sha256,
    `${id}: the Wikisource pages`,
  );
  for (const [list, what] of [[misprints, "misprint"], [printed, "printed reading"]]) {
    for (const entry of list) if ((met.get(entry) ?? 0) !== entry[2]) throw new Error(`${id}: the ${what} "${entry[0]}" → "${entry[1]}" is met ${met.get(entry) ?? 0} times, not ${entry[2]}`);
  }
  const sections = [];
  const centredMet = new Set();
  let runs = 0;
  let part = -1;
  let chapter = 0;
  const closePart = () => {
    if (part >= 0 && chapter !== parts[part].chapters) throw new Error(`${id}: ${parts[part].label ?? "the novel"} has ${chapter} chapters, not ${parts[part].chapters}`);
  };
  for (const [p, { headings, paragraphs, missingPages }] of read.entries()) {
    const [page] = pages[p];
    if (missingPages.length) throw new Error(`${id}: ${page} lacks ${missingPages.join(", ")}`);
    if (paragraphs.some((paragraph) => typeof paragraph !== "string")) throw new Error(`${id}: a scene break in ${page}`);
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
    if (titles.at(-1) !== ROMAN[chapter - 1]) throw new Error(`${id}: ${page} is headed "${titles.at(-1)}", not chapter ${ROMAN[chapter - 1]}`);
    const label = parts[part].label ? `${parts[part].label}, chapitre ${ROMAN[chapter - 1]}` : `Chapitre ${ROMAN[chapter - 1]}`;
    const texts = [...paragraphs];
    if (p === read.length - 1 && end !== null) {
      if (texts.at(-1) !== `${CENTRED}${end}`) throw new Error(`${id}: the text does not end on "${end}"`);
      texts.pop();
    }
    const out = [];
    for (const raw of texts) {
      const mark = raw[0] === INDENTED || raw[0] === CENTRED ? raw[0] : null;
      const text = mark ? raw.slice(1) : raw;
      if (/[\uE010\uE011]/.test(text)) throw new Error(`${id}: a line set apart inside a paragraph in ${page}: "${text.slice(0, 60)}"`);
      if (!mark && text.includes("\n")) throw new Error(`${id}: a paragraph of several lines in ${page}: "${text.slice(0, 60)}"`);
      if (mark === CENTRED) {
        if (!centred.includes(text) || centredMet.has(text)) throw new Error(`${id}: a centred line "${text}" in ${page}`);
        centredMet.add(text);
      }
      const spaced = frenchSpacing(text);
      const previous = out.at(-1);
      if (mark === INDENTED && previous?.indented) {
        previous.text += `\n${spaced}`;
        continue;
      }
      if (mark === INDENTED) runs += 1;
      const kind = mark ? "verse" : "prose";
      const before = kind === "prose" ? (previous && previous.kind !== "prose" ? "\n" : " ") : previous?.kind === "verse" ? "\n\n" : "\n";
      out.push({ text: spaced, kind, before, indented: mark === INDENTED });
    }
    sections.push({ label, paragraphs: out.map(({ text, kind, before }) => ({ text, kind, before })) });
  }
  closePart();
  if (part !== parts.length - 1) throw new Error(`${id}: ${part + 1} parts, not ${parts.length}`);
  if (runs !== songs) throw new Error(`${id}: ${runs} runs of indented lines, not ${songs}`);
  for (const line of centred) if (!centredMet.has(line)) throw new Error(`${id}: the centred line "${line}" is not found`);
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

// ── Germinal ─────────────────────────────────────────────────────────────────────────────────────────────────────

/** The root page, whose table lists the chapter pages: [title, pinned revid]. */
const ROOT = ["Germinal", 13492341];
/** The chapter pages, in order: [subpage, pinned revid]. */
export const PAGES = [
  ["Partie I/Chapitre 1", 12123441],
  ["Partie I/Chapitre 2", 6055745],
  ["Partie I/Chapitre 3", 6055749],
  ["Partie I/Chapitre 4", 6055750],
  ["Partie I/Chapitre 5", 6055751],
  ["Partie I/Chapitre 6", 6055752],
  ["Partie II/Chapitre 1", 6055758],
  ["Partie II/Chapitre 2", 6055759],
  ["Partie II/Chapitre 3", 6055760],
  ["Partie II/Chapitre 4", 6055761],
  ["Partie II/Chapitre 5", 6055762],
  ["Partie III/Chapitre 1", 6055821],
  ["Partie III/Chapitre 2", 6055824],
  ["Partie III/Chapitre 3", 6055825],
  ["Partie III/Chapitre 4", 6055826],
  ["Partie III/Chapitre 5", 6055827],
  ["Partie IV/Chapitre 1", 6055828],
  ["Partie IV/Chapitre 2", 6055829],
  ["Partie IV/Chapitre 3", 6055830],
  ["Partie IV/Chapitre 4", 6055831],
  ["Partie IV/Chapitre 5", 6055832],
  ["Partie IV/Chapitre 6", 6055833],
  ["Partie IV/Chapitre 7", 6055834],
  ["Partie V/Chapitre 1", 6056591],
  ["Partie V/Chapitre 2", 6056651],
  ["Partie V/Chapitre 3", 6057158],
  ["Partie V/Chapitre 4", 6864325],
  ["Partie V/Chapitre 5", 6864324],
  ["Partie V/Chapitre 6", 6864323],
  ["Partie VI/Chapitre 1", 6916027],
  ["Partie VI/Chapitre 2", 6916198],
  ["Partie VI/Chapitre 3", 6916227],
  ["Partie VI/Chapitre 4", 6916258],
  ["Partie VI/Chapitre 5", 6923686],
  ["Partie VII/Chapitre 1", 6924839],
  ["Partie VII/Chapitre 2", 6924871],
  ["Partie VII/Chapitre 3", 6924917],
  ["Partie VII/Chapitre 4", 6924958],
  ["Partie VII/Chapitre 5", 6925022],
  ["Partie VII/Chapitre 6", 6925090],
];
/** The SHA-256 of the pages' headings and paragraphs as read (see zolaSections). */
const PARAGRAPHS_SHA256 = "1585202333f91e4655b93cfd1f96fef9fe990aa1fe7a84919ba38c723f82ce50";

/** The parts: their headings as printed, their labels and how many chapters each has. */
const PARTS = [
  ["PREMIÈRE PARTIE", "Première partie", 6],
  ["DEUXIÈME PARTIE", "Deuxième partie", 5],
  ["TROISIÈME PARTIE", "Troisième partie", 5],
  ["QUATRIÈME PARTIE", "Quatrième partie", 7],
  ["CINQUIÈME PARTIE", "Cinquième partie", 6],
  ["SIXIÈME PARTIE", "Sixième partie", 5],
  ["SEPTIÈME PARTIE", "Septième partie", 6],
].map(([heading, label, chapters]) => ({ heading, label, chapters }));

/** The print's misprints the transcription corrects, each [print, correction, times], with the scan page. */
export const MISPRINTS = [
  ["brusquemment", "brusquement", 1], // page 4
  ["je je", "je", 1], // page 9
  ["rhytme", "rythme", 1], // page 41: the print's spelling elsewhere (page 173)
  ["atterés", "atterrés", 1], // page 237
  ["sanglottant", "sanglotant", 1], // page 536
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [
  ["noms", "nom", 1], // page 213: "il ne lâchait toujours que des noms de Dieu !", the oath in the plural
  ["l’abatage", "l’abattage", 1], // page 543: the period's spelling, which the print also sets on page 208
];

/** The chapters as sections (see zolaSections). */
export const sectionsOf = (pages) =>
  zolaSections(pages, { id: ID, pages: PAGES, parts: PARTS, misprints: MISPRINTS, printed: PRINTED, end: "FIN.", sha256: PARAGRAPHS_SHA256 });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Germinal",
  language: "fr",
  author: "Émile Zola",
  category: "novels",
  yearLabel: "1885",
  description: "Embauché au Voreux, la fosse de Montsou, le machineur Étienne Lantier partage la misère des Maheu, mène la grève des mineurs contre la Compagnie et réchappe de la mine noyée où meurt Catherine.",
  books: [
    {
      title: TITLE,
      load: (helpers) => renderedPages(helpers, { id: ID, root: ROOT, pages: PAGES }),
      units: (pages, helpers) => {
        const units = zolaUnits(sectionsOf(pages), helpers, { id: ID });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
