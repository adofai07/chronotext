// Poil de Carotte, Jules Renard (Flammarion, 1894; here the edition illustrated by Félix Vallotton, Flammarion, 1902).
//
// Source: French Wikisource, "Poil de Carotte" (ROOT, pinned at revision 13958275), whose table lists the book's
// forty-nine chapter pages, one page per chapter (PAGES), each pinned to its revision and read as MediaWiki renders it
// (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module
// checks that the table lists those pages, in that order, under the titles it gives them. The pages transclude the
// scan "Renard - Poil de Carotte, 1902.djvu", whose 291 pages taken are all validated (checkQuality throws for any page
// below proofread); the headings and blocks read are pinned by their digest (PARAGRAPHS_SHA256), so that a
// proofreader's later change to a scan page fails loudly.
//
// Edition: the Flammarion edition of 1902 with Vallotton's drawings, printed in Renard's lifetime, the only printing
// with a validated transcription. Project Gutenberg #4559 names no printing.
//
// Checked against the scans: though every page is validated, the transcription was not made from this printing alone:
// in places it has the words of another edition (Gutenberg's has them too: "La culotte de vrai chasseur traîne sur les
// talons" for the print's "La culotte du vrai chasseur traîne sur ses talons", "menace du doigt" for "menace du
// poing", "Il les laisse tomber" for "retomber", "monsieur Lepic" for "M. Lepic"), and capitals and stops of its own.
// On seven scan pages drawn at random (about 1,000 words) it departs from the print at two places, within the corpus's
// bar of two in a thousand words; compared word by word, capitals included, with the scan's own text layer (the DjVu's
// OCR, which Vallotton's drawings make noisy), it differs in 23 more places that the scan confirms. All 25, read on the
// scans but for four capitals the text layer alone gives (scan pages 28, 147, 165, 226), are put right here (ERRATA),
// each with its scan page.
//
// What is taken: the forty-nine chapters, from "Les Poules" to "L'Album de Poil de Carotte". Left out: Vallotton's
// drawings, the chapters' titles the print draws in them (the labels give them, as the table names them), the closing
// "FIN", the table of contents, Wikisource's header and footer.
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), since the rendering gives its no-break spaces as
// spaces. Italics go (the stage directions, which the print sets in italics, are read on the line as the print sets
// them), and the speakers' names, which the print sets in small capitals, are set in capitals ("MADAME LEPIC"). The
// transcription's accents on capitals stay ("À 9 heures"), as French typography sets them now. The transcription marks
// the print's misprints it corrects ({{corr}}): a correction of a reading that was French in no period (a word cut short,
// a letter dropped: "restan", "d'étud", "usqu'au") is taken (MISPRINTS); one that changes a spelling or a stop the
// print's day allowed, or takes out words the print has, is not, and the print's reading stays (PRINTED: "seneçon",
// "râclée", "Je vas me promener", as Poil de Carotte speaks). The module throws on a correction it has not decided.
//
// The dialogues: many chapters set their exchanges as a play sets them, each speech under its speaker's name, centred
// in small capitals, some with a stage direction under the name or after it ("Coup de théâtre" is a play in five
// scenes). Each speaker's name stands on a line of its own over the speech, as the print sets it, and so does a
// direction the print sets apart under the name (one, in the last scene of "Coup de théâtre", the transcription sets
// in no block of its own, and it is set apart as the others are); a passage never ends on a name. The space the print
// leaves around such an exchange parts no scenes.
//
// Lines set apart: the letters' headings, places, salutations and closing lines ("Lettres choisies"), the title of a
// speech ("VÉNÉRÉ MAITRE,"), the row of dots that "Réticence" sets for what Poil de Carotte does not say, and madame
// Lepic's "— Y êtes-vous ?", a line of its own inside a paragraph of "Sauf votre respect", the rest of its sentence
// opening the next line.
//
// Sections: each chapter by its title ("Les Poules"), and in the chapters the print parts with numerals, each part
// after a comma ("Le Pot, I"; "Coup de théâtre, scène première"; "L'Album de Poil de Carotte, XXX"). The blank line
// the print leaves between two scenes of a chapter, and the rules and blanks that part the letters of "Lettres
// choisies", part scenes: no passage runs across one, and the passage after it opens after a hard break
// (`breakBefore`), which no merge crosses (reviewable in scripts/lib/review.mjs).
//
// Grouping: groupSection from madame-bovary.mjs, scene by scene, the sentence rules given the abbreviations the text
// uses (ABBREVIATIONS in les-dieux-ont-soif.mjs: M., Mme, Mlle …), so that no passage ends on one: groupCut
// (scripts/lib/sources/long-sentences.mjs) groups as groupProse does after cutting each sentence longer than a card at
// its clauses, after a comma where no ; or : will do, and a fragment too short for a passage of its own joins a
// neighbour. Nothing is left out: the module
// throws if anything would be. Each passage is then read back against the text, character by character, which proves
// that nothing is lost, repeated or changed.

import { pinned } from "../../lib/sources/wikisource.mjs";
import { applyErrata, checkCorrections, checkErrata, decideCorrections, MARK, markedBlocks, paragraphOf, renderedChapters, withAbbreviations } from "./les-dieux-ont-soif.mjs";
import { BREAK, carriedSections, groupSection } from "./madame-bovary.mjs";

const ID = "poil-de-carotte";
const TITLE = "Poil de Carotte";

/** The root page, whose table lists the chapter pages: [title, pinned revid]. */
const ROOT = ["Poil de Carotte", 13958275];
/** The chapter pages, in order: [subpage, pinned revid, the title the table gives it]. */
export const PAGES = [
  ["01", 14865048, "Les Poules"],
  ["02", 14865049, "Les Perdrix"],
  ["03", 5672369, "C’est le chien"],
  ["04", 5672370, "Le Cauchemar"],
  ["05", 5672371, "Sauf votre respect"],
  ["06", 5672372, "Le Pot"],
  ["07", 12002345, "Les Lapins"],
  ["08", 5672374, "La Pioche"],
  ["09", 5672375, "La Carabine"],
  ["10", 5672376, "La Taupe"],
  ["11", 5672377, "La Luzerne"],
  ["12", 5672378, "La Timbale"],
  ["13", 5672379, "La Mie de pain"],
  ["14", 5672380, "La Trompette"],
  ["15", 5672381, "La Mèche"],
  ["16", 5672382, "Le Bain"],
  ["17", 5672383, "Honorine"],
  ["18", 5672384, "La Marmite"],
  ["19", 5672385, "Réticence"],
  ["20", 5672386, "Agathe"],
  ["21", 5672387, "Le Programme"],
  ["22", 5672388, "L’Aveugle"],
  ["23", 5672389, "Le Jour de l’An"],
  ["24", 5672390, "Aller et retour"],
  ["25", 5672391, "Le Porte-plume"],
  ["26", 5672392, "Les Joues rouges"],
  ["27", 10886799, "Les Poux"],
  ["28", 5672394, "Comme Brutus"],
  ["29", 5672395, "Lettres choisies"],
  ["30", 5672396, "Le Toiton"],
  ["31", 5672397, "Le Chat"],
  ["32", 5672398, "Les Moutons"],
  ["33", 14621499, "Parrain"],
  ["34", 5672400, "La Fontaine"],
  ["35", 5672401, "Les Prunes"],
  ["36", 5672402, "Mathilde"],
  ["37", 5672403, "Le Coffre-fort"],
  ["38", 5672404, "Les Têtards"],
  ["39", 5672405, "Coup de théâtre"],
  ["40", 5672406, "En chasse"],
  ["41", 5672407, "La Mouche"],
  ["42", 5672408, "La Première Bécasse"],
  ["43", 5672409, "L’Hameçon"],
  ["44", 5672410, "La Pièce d’argent"],
  ["45", 5672411, "Les Idées personnelles"],
  ["46", 5672412, "La Tempête de feuilles"],
  ["47", 5672413, "La Révolte"],
  ["48", 10019839, "Le Mot de la fin"],
  ["49", 5672415, "L’Album de Poil de Carotte"],
];
/** The SHA-256 of the pages' headings and blocks as read, before the errata (see sectionsOf). */
const PARAGRAPHS_SHA256 = "ababc7ec223b716ae108b2ddfe9c7f4d72a3f0285f3b10c31b2ded0cd0078048";

/** The layout styles of the transcluded text: the furniture's and inline ones (""), and the blocks set apart. */
export const STYLES = new Map([
  ["", ""],
  ["width:100%;padding-left:0px;padding-right:0px", ""],
  ["text-align:center;margin-left:25%;margin-right:25%", ""],
  ["text-align:left;float:left;max-width:50%", ""],
  ["text-align:right;float:right;max-width:50%", ""],
  ["text-align:right;float:right;max-width:33%", ""],
  ["clear:both", ""],
  ["margin-bottom:1.5em", ""],
  ["text-transform:uppercase;", ""],
  ["font-size:70%;", ""],
  ["margin: 2em 0em;", ""],
  ["border-bottom:0 none;", ""],
  ["text-indent:0;", ""],
  ["clear:both;margin:2em auto ;border-top-width:1px;border-top-style:solid;width:8em;height:0;page-break-before:avoid", ""],
  ["clear:both;margin:3em auto ;border-top-width:1px;border-top-style:solid;width:8em;height:0;page-break-before:avoid", ""],
  ["break-after:page; page-break-after:always; width:0; height:0; line-height:0; font-size:0; padding:0; margin:0; border:none;", ""],
  // A speaker's name over a speech.
  ["text-align:center; page-break-after: avoid; margin: 1.5em 0 0.5em;", MARK.SPEAKER],
  // A stage direction set apart (by its class, div.didascalie), the letters' headings, a speech's title, the print's
  // closing "FIN".
  ["text-align:center;clear:both;", MARK.CENTRE],
  ["text-align:center;clear:both;font-size:120%;", MARK.CENTRE],
  ["text-align:center;clear:both;margin-top:1em;margin-bottom:1em;", MARK.CENTRE],
  ["text-align:center;clear:both;margin-top:2em;margin-bottom:2em;", MARK.CENTRE],
  ["margin:0 0 0 0;", MARK.CENTRE],
  // The letters' places, salutations and closing lines.
  ["text-align:right; margin-right:2em;font-size:85%;", MARK.RIGHT],
  ["text-align:right; margin-right:5em;", MARK.RIGHT],
  ["margin-left:4em;margin-top:1em;margin-bottom:1em;", MARK.LEFT],
  // The row of dots of "Réticence".
  ["display:block; text-indent:0; width:100%; margin:0 auto; text-align-last:justify; white-space:nowrap; overflow:hidden;", MARK.CENTRE],
]);
/** The rule that parts the exchanges of letters. */
const RULES = ["clear:both;margin:3em auto ;border-top-width:1px;border-top-style:solid;width:8em;height:0;page-break-before:avoid"];
/** A stage direction the print sets apart. */
const CLASSES = new Map([["didascalie", MARK.DIRECTION]]);

/** The print's misprints the transcription corrects, each [print, correction, times], with the scan page. */
export const MISPRINTS = [
  ["restan", "restant", 1], // page 104
  ["s", "les", 1], // page 135: "rentre les joues"
  ["d’étud", "d’étude", 1], // page 151
  ["&nbsp;", "Il", 1], // page 176: the word the print drops, "Il me semble"
  ["murmur ient.", "murmuraient\u00A0:", 1], // page 184: a word broken in the print
  ["usqu’au", "jusqu’au", 1], // page 284
  ["es", "les", 1], // page 284
  ["&nsp;", "I", 1], // page 291: the numeral of the first part of "La Révolte"
  ["ça", "çà", 1], // page 326: "çà et là"
  ["?", ":", 1], // page 332: "Tantôt madame Lepic dit de Poil de Carotte :"
]
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [
  ["seneçon", "séneçon", 1], // page 48: the period's spelling
  ["dit Poil de Carotte.", "", 1], // page 69: words the print has
  ["d’ordinaire.", "d’ordinaire\u00A0:", 1], // page 73
  ["?", "!", 1], // page 89
  ["râclée", "raclée", 1], // page 95: the period's spelling
  ["halette", "halète", 1], // page 135: the period's spelling
  ["Pistolet", "Pistolet\u00A0!", 1], // page 150
  ["Romain", "romain", 1], // page 156
  ["—", "", 2], // pages 238–239: the dash the print sets before Rémy's speeches
  ["vas", "vais", 1], // page 243: "Je vas me promener", as Poil de Carotte speaks
  ["dit", "dit\u00A0: ", 1], // page 247
]
/**
 * The transcription's departures from the print, each [section, its text, the print's, scan page]. The text is as the
 * rendering gives it (plain spaces, typographic apostrophes, the speakers in capitals).
 */
export const ERRATA = [
  ["C’est le chien", "sale chien ! Tais-toi donc", "sale chien ! tais-toi donc", 28],
  ["La Carabine", "La culotte de vrai chasseur traîne sur les talons", "La culotte du vrai chasseur traîne sur ses talons", 57],
  ["Le Bain", "demande monsieur Lepic.", "demande M. Lepic.", 92],
  ["Le Bain", "lui dit monsieur Lepic.", "lui dit M. Lepic.", 92],
  ["Le Bain", "Félix n’as pas mouillés", "Félix n’a pas mouillés", 95],
  ["Honorine", "Si, si, Honorine vous pouvez", "Si, si, Honorine, vous pouvez", 100],
  ["Honorine", "donné à monsieur Lepic un verre", "donné à M. Lepic un verre", 100],
  ["Honorine", "Monsieur Lepic, non plus", "M. Lepic, non plus", 100],
  ["Agathe", "Quand on change le plat", "Quand on change de plat", 114],
  ["Les Joues rouges, I", "de l’Institution Saint-Marc", "de l’institution Saint-Marc", 147],
  ["Les Joues rouges, I", "je ne vous ai pas vu.", "je ne vous ai pas vus.", 151],
  ["Les Joues rouges, III", "le Directeur demande", "le directeur demande", 157],
  ["Les Joues rouges, III", "chez monsieur le Directeur", "chez Monsieur le Directeur", 158],
  ["Les Joues rouges, IV", "pour le retrouver", "pour la retrouver", 161],
  ["Les Poux", "grand Frère Félix", "grand frère Félix", 165],
  ["Les Poux", "Il se racle furieusement", "Il se râcle furieusement", 168],
  ["Les Poux", "menace du doigt", "menace du poing", 168],
  ["Comme Brutus", "comme ce Romain qu’on", "comme ce romain qu’on", 176],
  ["Comme Brutus", "POIL DE CAROTTE, Il balbutie", "POIL DE CAROTTE. Il balbutie", 177],
  ["Comme Brutus", "Il les laisse tomber sur", "Il les laisse retomber sur", 177],
  ["Mathilde", "— Soleil ! Soleil !", "— Soleil ! soleil !", 226],
  ["La Pièce d’argent, II", "userait des genoux", "userait ses genoux", 272],
  ["Les Idées personnelles", "t’aime ! Or, je t’aime", "t’aime ! or, je t’aime", 281],
  ["Le Mot de la fin", "qu’on me dise que je boude", "qu’on dise que je boude", 299],
  ["Le Mot de la fin", "POIL DE CAROTTE, avec suffisance", "POIL DE CAROTTE avec suffisance", 300],
];

/** The part headings of the chapters the print parts: a numeral, or a scene of "Coup de théâtre". */
const PART = /^(?:[IVXL]+|SCÈNE (?:PREMIÈRE|[IVX]+))$/;

/**
 * The chapter pages' headings and blocks as read (markedBlocks), the transcription's marked corrections decided and the
 * speakers' names in capitals, checked against their pinned digest.
 */
export function readPages(pages) {
  if (pages.length !== PAGES.length) throw new Error(`${ID}: ${pages.length} pages, not ${PAGES.length}`);
  const met = new Map();
  let directions = 0;
  const read = pages.map((page, p) => {
    const html = decideCorrections(page.html, { id: ID, page: PAGES[p][0], misprints: MISPRINTS, printed: PRINTED, met })
      // The speakers' names, in small capitals.
      .replace(/<span class="personnage" style="">([^<]*)<\/span>/g, (_, name) => name.toUpperCase())
      // A stage direction under a speaker's name that the transcription sets in no block of its own (the last scene
      // of "Coup de théâtre"), set apart as the others are.
      .replace(/(<\/div>)<span class="didascalie" style="">([^<]*)<\/span>(\s*<p>)/g, (_, close, words, open) => {
        directions += 1;
        return `${close}<div class="didascalie">${words}</div>${open}`;
      });
    return markedBlocks(html, { id: ID, page: PAGES[p][0], styles: STYLES, classes: CLASSES, rules: RULES });
  });
  checkCorrections({ id: ID, misprints: MISPRINTS, printed: PRINTED, met });
  if (directions !== 1) throw new Error(`${ID}: ${directions} stage directions set in no block, not 1`);
  pinned(read.map(({ headings, blocks }) => [headings.map(({ title }) => title), blocks]), PARAGRAPHS_SHA256, `${ID}: the Wikisource pages`);
  return read;
}

/**
 * The chapters as sections [{ label, paragraphs }] (a chapter the print parts gives one section a part), their
 * errata applied and their scenes parted by BREAK.
 */
export function sectionsOf(pages) {
  const read = readPages(pages);
  const applied = new Set();
  const sections = [];
  const brokenLines = [];
  for (const [p, { headings, blocks }] of read.entries()) {
    const title = PAGES[p][2];
    // "Lettres choisies" carries the rest of its title as a heading.
    const parts = headings.filter(({ title: heading }) => !/^de Poil de Carotte à M\. Lepic/.test(heading));
    if (parts.some(({ title: heading }) => !PART.test(heading))) throw new Error(`${ID}: ${title} has the headings ${JSON.stringify(headings)}`);
    if (parts.length && blocks.slice(0, parts[0].index).some(({ mark }) => mark === null)) throw new Error(`${ID}: text before the first part of ${title}`);
    const cuts = parts.length ? parts.map(({ title: heading, index }) => [index, `${title}, ${heading.replace(/^SCÈNE /, "scène ").replace("PREMIÈRE", "première")}`]) : [[0, title]];
    for (const [k, [from, label]] of cuts.entries()) {
      const own = blocks.slice(from, cuts[k + 1]?.[0] ?? blocks.length);
      applyErrata(own, ERRATA, { id: ID, section: label, met: applied });
      sections.push({ label, paragraphs: paragraphsOf(own, label, brokenLines) });
    }
  }
  checkErrata(ERRATA, applied, ID);
  if (brokenLines.join("|") !== "— Y êtes-vous ?") throw new Error(`${ID}: lines set apart inside a paragraph: ${brokenLines.join(", ")}`);
  return carriedSections(sections, { id: ID, reopened: 0 });
}

/** A section's blocks as groupSection's paragraphs, with BREAK where a rule or a blank line parts two scenes. */
function paragraphsOf(blocks, label, brokenLines) {
  const paragraphs = [];
  const rest = blocks.filter(({ mark }) => mark !== MARK.PAD);
  // The rule under the first chapter's title, and the blanks and the rule that close a chapter.
  while (rest[0]?.mark === MARK.RULE || rest[0]?.mark === MARK.SPACE) rest.shift();
  while (rest.at(-1)?.mark === MARK.SPACE || rest.at(-1)?.mark === MARK.RULE) rest.pop();
  if (rest.at(-1)?.mark === MARK.CENTRE && rest.at(-1).text === "FIN") rest.pop();
  for (const { mark, text } of rest) {
    if (mark === MARK.SPACE || mark === MARK.RULE) {
      if (!paragraphs.length || paragraphs.at(-1) === BREAK) throw new Error(`${ID}: a break opens a scene in ${label}`);
      paragraphs.push(BREAK);
      continue;
    }
    // A line the print sets apart inside a paragraph, before the rest of its sentence ("— Y êtes-vous ?", in "Sauf
    // votre respect"): a line of its own, the prose after it opening a line.
    const lines = mark === null ? text.split("\n") : [text];
    if (lines.length > 1) brokenLines.push(lines[0]);
    for (const [i, line] of lines.entries()) {
      const kind = mark === null && i === lines.length - 1 ? "prose" : "lines";
      const previous = paragraphs.at(-1) === BREAK ? null : paragraphs.at(-1);
      paragraphs.push(paragraphOf(line, kind, previous));
    }
  }
  return paragraphs;
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Carrot Top",
  language: "fr",
  author: "Jules Renard",
  category: "novels",
  yearLabel: "1894",
  description: "Cadet roux de la famille Lepic, souffre-douleur de sa mère et ignoré de son père, Poil de Carotte grandit entre corvées et brimades, jusqu'au jour où il ose dire non.",
  books: [
    {
      title: TITLE,
      load: (helpers) => renderedChapters(helpers, { id: ID, root: ROOT, pages: PAGES.map(([page, revid]) => [page, revid]), titles: PAGES.map(([, , title]) => title) }),
      units: (pages, helpers) => {
        const bound = withAbbreviations(helpers);
        const units = sectionsOf(pages).flatMap(({ label, paragraphs }) => groupSection(paragraphs, bound, { id: ID, section: label }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

