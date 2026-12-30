// La Reine Margot, Alexandre Dumas, with Auguste Maquet (La Presse, December 1844 to April 1845; Garnier frères, 1845).
//
// Source: French Wikisource, "La Reine Margot (Dumas)", the text of Calmann Lévy's edition in two volumes (Paris, 1886;
// the scans "Dumas - La Reine Margot (1886).djvu" and "… (1886), tome 2.djvu", from the Internet Archive): its table of
// contents (ROOT, revision 15695124) and its 66 chapters, one page each (PAGES, each pinned to its revision), read as
// MediaWiki renders them (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as
// .cache/web/fr/ws/parse-<revid>.json). The headings and paragraphs taken are pinned by their digest
// (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails loudly. Every one of the 619 scan
// pages the chapters are transcluded from is validated; checkQuality throws for any page below proofread.
//
// Why this edition: the whole novel in a proofread transcription of a named printing. Project Gutenberg's text
// (#13856 and #13857, from Ebooks libres et gratuits) names no printing, keeps stray fragments after "FIN DE LA
// PREMIÈRE PARTIE" and numbers notes into the text.
//
// What is taken: the 31 chapters of the first volume and the 35 of the second, the last of them the Épilogue, Dumas's
// whole text, from "Le lundi, dix-huitième jour du mois d'août 1572" to Henri's last words at Vincennes. Left out: the
// footnotes, translations of the Latin the characters speak ("Qui est ma portière ?", the corpus keeping no notes);
// the closing "fin de la reine margot"; and the table of contents, which serves only to read the chapters' titles.
//
// Cleaning:
//   - The transcription corrects the print's misprints in place ({{corr}}, rendered as a span of class "coquille" whose
//     title is the print's reading: "massare", "tapisseserie", "Piémonmontais", "promenade" for "pommade", a word or a
//     mark the printer dropped), and the corrected reading is taken, as errata (SPEC's `corrections`, 47; 42 of them
//     read as Gutenberg's text does, which was made from another printing). Kept as the print has it (`keepPrint`):
//     Catherine's "Venez çà" to her daughter, which the correction turns into "là", and "barette", a spelling of the
//     print's time. One correction takes out the end of "huguenot," that the print sets again at the head of the next
//     page (`deleted`).
//   - French spacing is set on every paragraph and line as it is read (frenchSpacing in
//     scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
//     dash), since the rendering gives its no-break spaces as spaces.
//
// Lines set apart, as the print sets them: the letters' salutations and closing lines (SALUTATION in
// le-vicomte-de-bragelonne.mjs: "« Monseigneur,") and signatures, set flush right; the motto, the line of Virgil and
// the shop sign it centres; and the verse (Ronsard's ode, Charles IX's lines to Ronsard, the songs, the epitaph on the
// admiral, the prophecy of the horoscope), each a line of its own, the prose after them starting a line again; stanzas
// are parted by a blank line.
//
// Quotations: the print opens each paragraph of a letter or a speech that runs over several with « again, in the old
// way; such a « carries the quotation on with the guillemet de suite instead (»), as French sets it now and as the
// corpus reads it (carriedSections in scripts/works/fr/madame-bovary.mjs; `reopened` counts them).
//
// Sections: each chapter, cited by its volume, its number and its title ("Tome I, chapitre I. Le Latin de M. de
// Guise", "Tome II, chapitre XXXV. Épilogue"), as the print numbers the chapters of each volume from I. The headings
// are in small capitals; the titles are given as the table of contents sets them, each checked letter for letter
// against its heading, but where the table words a title otherwise than the heading, which is then given in the
// heading's words (TITLES). The print marks no scene breaks inside a chapter.
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per chapter, as in le-vicomte-de-bragelonne, whose reader
// of the Dumas transcriptions (loadWork, readChapter, chapterSections) this module uses: each sentence longer than a
// card is cut at its clauses, a fragment too short for a passage of its own joins a neighbour, nothing of the novel is
// left out, and each passage is read back against the text, character by character.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { BREAK } from "./madame-bovary.mjs";
import { checkStats, chapterSections, fold, loadWork, newStats, readChapter, roman, workUnits } from "./le-vicomte-de-bragelonne.mjs";

const ID = "la-reine-margot";
const TITLE = "La Reine Margot";
const ROOT_TITLE = "La Reine Margot (Dumas)";
const { renderedText } = wikisource("fr");

/** The table of contents. */
export const ROOT = [ROOT_TITLE, 15695124];
/** The chapters' pages, [title, revid], in order: the first volume's 31 chapters, then the second's 35. */
export const PAGES = [
  ["I/I", 3999783],
  ["I/II", 3999784],
  ["I/III", 3999785],
  ["I/IV", 3999786],
  ["I/V", 3999788],
  ["I/VI", 3999789],
  ["I/VII", 3999790],
  ["I/VIII", 3999791],
  ["I/IX", 3999787],
  ["I/X", 3999792],
  ["I/XI", 3999793],
  ["I/XII", 3999794],
  ["I/XIII", 3999795],
  ["I/XIV", 3999796],
  ["I/XV", 3999798],
  ["I/XVI", 3999799],
  ["I/XVII", 3999800],
  ["I/XVIII", 3999801],
  ["I/XIX", 3999797],
  ["I/XX", 3999802],
  ["I/XXI", 3999803],
  ["I/XXII", 3999804],
  ["I/XXIII", 3999805],
  ["I/XXIV", 13413615],
  ["I/XXV", 13413617],
  ["I/XXVI", 13413619],
  ["I/XXVII", 3999810],
  ["I/XXVIII", 3999811],
  ["I/XXIX", 3999807],
  ["I/XXX", 3999812],
  ["I/XXXI", 4003766],
  ["II/I", 4003767],
  ["II/II", 13413634],
  ["II/III", 3999817],
  ["II/IV", 3999818],
  ["II/V", 13413637],
  ["II/VI", 3999822],
  ["II/VII", 3999823],
  ["II/VIII", 3999824],
  ["II/IX", 3999819],
  ["II/X", 3999825],
  ["II/XI", 3999826],
  ["II/XII", 13413640],
  ["II/XIII", 3999828],
  ["II/XIV", 3999830],
  ["II/XV", 3999832],
  ["II/XVI", 3999833],
  ["II/XVII", 3999834],
  ["II/XVIII", 3999835],
  ["II/XIX", 3999831],
  ["II/XX", 3999836],
  ["II/XXI", 3999837],
  ["II/XXII", 3999838],
  ["II/XXIII", 3999839],
  ["II/XXIV", 13413644],
  ["II/XXV", 3999842],
  ["II/XXVI", 3999843],
  ["II/XXVII", 3999844],
  ["II/XXVIII", 3999845],
  ["II/XXIX", 3999841],
  ["II/XXX", 3999846],
  ["II/XXXI", 3999847],
  ["II/XXXII", 3999848],
  ["II/XXXIII", 3999849],
  ["II/XXXIV", 3999850],
  ["II/XXXV", 3999851],
].map(([page, revid]) => [`${ROOT_TITLE}/${page}`, revid]);
/** How many chapters each volume has. */
const VOLUMES = [31, 35];
/** The SHA-256 of the pages' headings and paragraphs as read (textSha256 of [[headings, paragraphs], …]). */
const PARAGRAPHS_SHA256 = "2b08115dccc0a2ad823e6daefcb006811a896f1f22d8ae2916a413a8ef3388db";

/** The titles the table of contents words otherwise than the heading, in the heading's words: "I/XIII" → title. */
const TITLES = new Map([
  ["I/XIII", "Comme il y a des clefs qui ouvrent les portes auxquelles elles ne sont pas destinées."],
  ["I/XIV", "Seconde Nuit des noces."],
]);
/** What closes the last chapter, as read. */
const CLOSING = "fin de la reine margot";

/** What the reading must meet (see prepare and chapterSections in le-vicomte-de-bragelonne.mjs). */
const SPEC = {
  id: ID,
  illustrations: 0,
  corrections: 47,
  // [the print's reading, the correction, times].
  keepPrint: [
    ["çà", "là", 1],
    ["barette", "barrette", 1],
  ],
  // The end of "huguenot," that the print sets again at the head of the next page.
  deleted: [["not,", 1]],
  errata: [],
  salutations: 2,
  reopened: 14,
};

/** The table of contents: each volume's chapters' titles, in order, from the root page. */
function tableOf(html) {
  const { paragraphs } = renderedText(html);
  const volumes = [];
  for (const entry of paragraphs) {
    if (/^VOLUME (I|II)$/.test(entry)) volumes.push([]);
    else if (volumes.length) volumes.at(-1).push(entry);
    else throw new Error(`${ID}: the table opens on "${entry}"`);
  }
  if (volumes.map((v) => v.length / 2).join() !== VOLUMES.join()) throw new Error(`${ID}: the table lists ${volumes.map((v) => v.length / 2).join(" and ")} chapters`);
  return volumes.map((entries, v) =>
    Array.from({ length: VOLUMES[v] }, (_, i) => {
      if (entries[2 * i] !== `${roman(i + 1)}. —`) throw new Error(`${ID}: the table's entry "${entries[2 * i]}"`);
      return entries[2 * i + 1];
    }),
  );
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
    const volume = i < VOLUMES[0] ? 0 : 1;
    const n = volume ? i - VOLUMES[0] + 1 : i + 1;
    // The first chapter of each volume is headed by the volume's number too.
    const heads = n === 1 ? headings.slice(1) : headings;
    if (n === 1 && (headings[0]?.text !== `VOLUME ${roman(volume + 1)}` || headings[0].index !== 0)) throw new Error(`${ID}: ${where} opens no volume`);
    if (heads.length !== 1) throw new Error(`${ID}: ${where} has ${heads.length} headings`);
    const [{ text, index }] = heads;
    if (index !== 0) throw new Error(`${ID}: text before the heading of ${where}`);
    let body = paragraphs;
    if (i === PAGES.length - 1) {
      if (body.at(-1)?.text !== CLOSING) throw new Error(`${ID}: the novel does not close on "${CLOSING}"`);
      body = body.slice(0, -1);
    }
    const head = text.split(" | ");
    const key = `${roman(volume + 1)}/${roman(n)}`;
    const title = TITLES.get(key) ?? toc[volume][n - 1];
    if (head.length < 2 || head[0] !== roman(n)) throw new Error(`${ID}: ${where} is headed "${text}"`);
    if (fold(title) !== fold(head.slice(1).join(" "))) throw new Error(`${ID}: ${where}'s title "${head.slice(1).join(" ")}" is "${toc[volume][n - 1]}" in the table`);
    return { label: frenchSpacing(`Tome ${roman(volume + 1)}, chapitre ${roman(n)}. ${title.replace(/\.$/, "")}`), paragraphs: body };
  });
  return chapterSections(chapters, SPEC);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Queen Margot (Marguerite de Valois)",
  language: "fr",
  author: "Alexandre Dumas",
  category: "novels",
  yearLabel: "1845",
  description:
    "Des noces de Marguerite de Valois et d'Henri de Navarre à la Saint-Barthélemy et à la mort de Charles IX, la reine Margot, son amant La Mole et son ami Coconnas pris dans les complots de Catherine de Médicis.",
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
