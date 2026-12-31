// Les Confessions, Jean-Jacques Rousseau (written 1765–1770; Part I, books I–VI, published in Geneva in 1782, Part II,
// books VII–XII, in 1789, both after his death).
//
// Source: French Wikisource, "Les Confessions (Rousseau)" (ROOT, pinned at revision 15270656), whose table lists a
// "Préface" and the twelve books, one page per book (PAGES), each pinned to its revision and read as MediaWiki renders
// it (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module
// checks that the table lists those pages, in that order. The pages transclude the scans "Rousseau - Les Confessions,
// Launette, 1889, tome 1.djvu" and "… tome 2.djvu", whose 700 pages taken are all proofread or validated (checkQuality
// throws for any page below proofread); the headings and blocks read are pinned by their digest (PARAGRAPHS_SHA256), so
// that a proofreader's later change to a scan page fails loudly.
//
// Edition: Paris, Librairie artistique H. Launette et Cie, 1889, two volumes illustrated by Maurice Leloir, the only
// complete proofread transcription of the French text found (Project Gutenberg has the Confessions in English only).
// It prints the twelve books without the editors' apparatus of the time beyond a date line under each book's heading.
//
// Checked against the scans: though every page is proofread, the transcription was not made from this printing alone.
// Eight pages drawn at random (about 3,500 words) were read whole on the page images: they hold three departures, a
// semicolon for the print's colon, a comma the transcription drops and a slip of the print it mends without saying so
// ("tourbillon." before a lower-case word), about 0.9 in a thousand, within the corpus's bar of 2. Compared word by
// word, capitals included, with the scans' own text layer (the DjVu's OCR, from Commons), the transcription also gives
// in places the wording, capitals and stops of another edition, which every place the text layer reads cleanly
// otherwise was read on the page image to settle: "dégénérait apparemment" for the print's "dégénérait probablement",
// "dont ils puissent en dire autant" for "dont ils puissent dire la même chose", "seul semblait pouvoir inspirer" for
// "seul pouvait inspirer", "de force bonnes leçons" for "de fort bonnes leçons", sentences parted where the print joins
// them ("enfin. Je la vis expirer" for "enfin, je la vis expirer"), capitals it does not set ("Monsieur le comte",
// "fontaine de Héron", "un Antonin") and others it does ("ma première Partie"), "aquae" for the print's "aquæ". All of
// these, 78 places, are put right here (ERRATA), each with its tome and scan page. Two slips of the print that the
// transcription mends without saying so stay mended, as the author's words: "tourbillon." before a lower-case word
// (tome 2, page 266) and the date of Voltaire's letter, "15 décembre 1755" for 1745 (tome 2, page 86). The
// transcription's accents on capitals stay ("À l'égard" where the print sets "A l'égard"), as French typography sets
// them now.
//
// What is taken: the twelve books, from "Je forme une entreprise qui n'eut jamais d'exemple" to "Tel fut le fruit que je
// tirai de cette lecture et de ma déclaration.". Left out: the Préface, by Jules Claretie (an editor's matter, not
// Rousseau's); the title pages; the date line the print sets under each book's heading ("1712-1728"), which is the
// editors' and not in Rousseau's manuscript; Maurice Leloir's illustrations and the captions set under forty-eight of
// them (CAPTIONS, each named, such as "Le Peigne cassé"); and the two footnotes. Rousseau's own lines stay: the labels
// he gives the letters he copies ("Billet de madame d'Épinay, liasse A, n° 44.", "réponse."), their datelines, and the
// songs and verse he quotes.
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), since the rendering gives its no-break spaces as
// spaces. Italics go, and the decorated initial that opens each book, a picture of its letter, is read as the letter
// (initialsAsLetters). The transcription marks the print's misprints it corrects ({{corr}}, which renders the
// correction with the print's reading as its title). A correction of a reading that was French in no period is taken
// (MISPRINTS: "meilleures chose," for "meilleures choses", "levis" for "lavis", "ressemblait" for "rassemblait", "ne"
// for "en"); one that changes Rousseau's wording is not (PRINTED: "un jeune abbé faucigneran", "seul d'homme").
//
// Lines set apart, as the print sets them: the songs and verse Rousseau quotes (centred, or set as a poem), each line
// on a line of its own; the Latin and French lines he sets apart, the labels of the letters he copies and their
// datelines (right-set), each a line of its own. Letters and notes he copies are prose, each paragraph a paragraph; the
// print opens each paragraph of a letter with «, which carries the quotation on (the guillemet de suite).
//
// Sections: the twelve books, as the print heads them: "Livre premier", "Livre second", "Livre troisième" … "Livre
// douzième". The print has no scene breaks inside a book.
//
// Grouping: groupSection from madame-bovary.mjs, book by book, the sentence rules given the abbreviations the text uses
// (M. for monsieur, P. for père), so that no passage ends on one: groupCut (scripts/lib/sources/long-sentences.mjs)
// groups as groupProse does after cutting each sentence longer than a card at its clauses, after a comma where no ; or
// : will do, and a fragment too short for a passage of its own joins a neighbour. Nothing is left out: the module
// throws if anything would be. Each passage is then read back against the text, character by character, which proves
// that nothing is lost, repeated or changed, and gives it the text's own whitespace and no-break spaces. The only
// characters a passage may add are the guillemets grouping sets where it cuts a quotation, with their narrow no-break
// space, recorded as its `opens` and `closes`.
//
// The reader of these transcriptions (initialsAsLetters, readMarked, kindOf, joinSplit, and styleMark, styleMarks and
// withoutHidden for pages laid out with many styles) is exported for the other memoirs read from the same wiki in the
// same way: histoire-de-ma-vie.

import { normalizeTitle, pinned } from "../../lib/sources/wikisource.mjs";
import { carriedSections, groupSection } from "./madame-bovary.mjs";
import {
  MARK,
  applyErrata,
  checkCorrections,
  checkErrata,
  decideCorrections,
  markedBlocks,
  paragraphOf,
  renderedChapters,
  withAbbreviations,
} from "./les-dieux-ont-soif.mjs";

const ID = "les-confessions";
const TITLE = "Les Confessions";

// ── The reader of these memoirs (shared with histoire-de-ma-vie) ───────────────────────────────────────────────────

/**
 * A page's HTML with each decorated initial set as a picture ({{Lettrine}}, a span of class "dropinitial" holding an
 * image whose alt text is the letter) read as its letter, which renderedText would otherwise drop.
 */
export function initialsAsLetters(html) {
  let met = 0;
  const out = html.replace(/<span class="dropinitial"[^>]*>(?:(?!<\/span>)[\s\S])*?<img alt="(\p{Lu})"[\s\S]*?<\/span> ?<\/span>/gu, (_, letter) => {
    met += 1;
    return letter;
  });
  if ((out.match(/class="dropinitial"[^>]*><span typeof/g) ?? []).length) throw new Error("a decorated initial the reader cannot read");
  return { html: out, initials: met };
}

/**
 * The rendered pages' headings and blocks as read (markedBlocks, its `styles` naming the mark each layout style
 * takes), each page's decorated initials read as letters (initialsAsLetters) and the transcription's marked
 * corrections decided (decideCorrections: `misprints` taken, `printed` refused), checked against their pinned digest.
 * `names` gives each page's name for errors; `styles` is a Map or a function of a page's HTML that gives one
 * (styleMarks); `classes` and `rules` go to markedBlocks; `prepare` is applied to each page's HTML first.
 * Returns [{ headings, blocks, initials }].
 */
export function readMarked(pages, { id, names, styles, classes, misprints = [], printed = [], sha256, rules = [], prepare = (html) => html }) {
  if (pages.length !== names.length) throw new Error(`${id}: ${pages.length} pages, not ${names.length}`);
  const met = new Map();
  const read = pages.map((page, p) => {
    const { html, initials } = initialsAsLetters(prepare(page.html));
    const decided = decideCorrections(html, { id, page: names[p], misprints, printed, met });
    const marks = typeof styles === "function" ? styles(decided) : styles;
    return { ...markedBlocks(decided, { id, page: names[p], styles: marks, classes, rules }), initials };
  });
  checkCorrections({ id, misprints, printed, met });
  pinned(read.map(({ headings, blocks }) => [headings.map(({ title }) => title), blocks]), sha256, `${id}: the Wikisource pages`);
  return read;
}

/**
 * The blocks with each paragraph that the transcription parts in two where a page's turn or an illustration's page
 * interrupts it joined again: a block of prose that opens in lower case continues the block of prose before it,
 * with a space (counted in `joins.count`).
 */
export function joinSplit(blocks, joins) {
  const out = [];
  for (const block of blocks) {
    const previous = out.at(-1);
    if (block.mark === null && previous?.mark === null && /^\p{Ll}/u.test(block.text)) {
      out[out.length - 1] = { ...previous, text: `${previous.text} ${block.text}` };
      joins.count += 1;
    } else out.push({ ...block });
  }
  return out;
}

/**
 * The kind of paragraph a marked block is: "prose", "lines" (a line set apart, or several) or "verse" (a stanza). A
 * block with no layout of its own but several lines is verse the transcription sets with line breaks alone, which
 * `verse` must name by its opening words (each counted in `met`); any other throws.
 */
export function kindOf({ mark, text }, { verse = [], met = new Set() } = {}) {
  if (mark === null && text.includes("\n")) {
    const named = verse.find((words) => text.startsWith(words));
    if (!named) throw new Error(`lines with no layout of their own: "${text.slice(0, 60)}"`);
    met.add(named);
    return "verse";
  }
  if (mark === null) return "prose";
  if (mark === MARK.POEM) return "verse";
  if (mark === MARK.CENTRE) return text.includes("\n") ? "verse" : "lines";
  if (mark === MARK.RIGHT || mark === MARK.LEFT) return "lines";
  throw new Error(`a block marked ${mark.codePointAt(0).toString(16)} has no kind: "${text.slice(0, 60)}"`);
}

/** The style properties the memoirs' transcriptions set; a style with any other throws (styleMark). */
const STYLE_PROPERTIES = new Set(
  ("text-align text-align-last text-indent text-transform margin margin-left margin-right margin-top margin-bottom margin-inline-start " +
    "padding padding-left padding-right padding-top padding-bottom font-size font-variant font-weight font-style letter-spacing word-spacing " +
    "line-height width min-width max-width height max-height inline-size display position clear float border-bottom border-top " +
    "border-top-width border-top-style page-break-before color background vertical-align white-space overflow z-index cursor speak " +
    "visibility column-count -moz-column-count -webkit-column-count").split(" "),
);

/**
 * The mark a block laid out with `style` takes, read from its properties: CENTRE for a centred block, RIGHT for one set
 * to the right, LEFT for one indented (a left margin, padding or indent, but in a table, an inline box or a positioned
 * box, which lay out verse and spacing); "" for a style that lays nothing out apart (sizes, spacing, small capitals,
 * the page's furniture). Throws on a property it does not know.
 */
export function styleMark(style) {
  const props = new Map(
    style
      .split(";")
      .map((declaration) => declaration.trim())
      .filter(Boolean)
      .map((declaration) => {
        const colon = declaration.indexOf(":");
        return [declaration.slice(0, colon).trim().toLowerCase(), declaration.slice(colon + 1).trim()];
      }),
  );
  for (const name of props.keys()) if (!STYLE_PROPERTIES.has(name)) throw new Error(`a style property the reader does not know: "${style}"`);
  const align = props.get("text-align") ?? "";
  if (/^center/.test(align) && !props.has("float")) return MARK.CENTRE;
  if (/^right/.test(align) && !props.has("float")) return MARK.RIGHT;
  const indent = parseFloat(props.get("margin-left") ?? props.get("padding-left") ?? props.get("text-indent") ?? "0");
  if (indent > 0 && !/table|inline/.test(props.get("display") ?? "") && !props.has("position")) return MARK.LEFT;
  return "";
}

/** Every style of a page's transcluded text with the mark it takes (styleMark), as markedBlocks takes them. */
export function styleMarks(html) {
  const marks = new Map();
  for (const [, style] of html.slice(html.indexOf('class="prp-pages-output"')).matchAll(/style="([^"]*)"/g)) if (!marks.has(style)) marks.set(style, styleMark(style));
  return marks;
}

/** A page's HTML without the text the transcription hides to align a line (a span set visibility:hidden). */
export const withoutHidden = (html) => html.replace(/<span style="visibility:hidden; color:transparent;">[^<]*<\/span>/g, "");

// ── Les Confessions ──────────────────────────────────────────────────────────────────────────────────────────────

/** The root page, whose table lists the Préface and the books: [title, pinned revid]. */
const ROOT = ["Les Confessions (Rousseau)", 15270656];
/** The pages the root's table lists, in order; the first (Claretie's Préface) is not taken. */
const LISTED = ["Préface", "Livre I", "Livre II", "Livre III", "Livre IV", "Livre V", "Livre VI", "Livre VII", "Livre VIII", "Livre IX", "Livre X", "Livre XI", "Livre XII"];
/** The books' pages, in order: [subpage, pinned revid]. */
export const PAGES = [
  ["Livre I", 12221798],
  ["Livre II", 12221804],
  ["Livre III", 12221809],
  ["Livre IV", 12221811],
  ["Livre V", 12221821],
  ["Livre VI", 12221826],
  ["Livre VII", 12221832],
  ["Livre VIII", 12231889],
  ["Livre IX", 12247551],
  ["Livre X", 12247487],
  ["Livre XI", 12247503],
  ["Livre XII", 12247454],
];
/** The SHA-256 of the pages' headings and blocks as read, before the errata (see readMarked). */
const PARAGRAPHS_SHA256 = "ed883a4bfba771645bf07b93bc77c276536dcc5b5f281a1ce6474d743eeee1c4";

/** The books: the heading the print sets over each and the label it is cited by. */
const BOOKS = ["PREMIER", "SECOND", "TROISIÈME", "QUATRIÈME", "CINQUIÈME", "SIXIÈME", "SEPTIÈME", "HUITIÈME", "NEUVIÈME", "DIXIÈME", "ONZIÈME", "DOUZIÈME"].map((ordinal) => ({
  heading: `LIVRE ${ordinal}`,
  label: `Livre ${ordinal.toLowerCase()}`,
}));

/** The layout styles of the transcluded text: the furniture's and inline ones (""), and the blocks set apart. */
export const STYLES = new Map([
  // The page's furniture: the header, its links, the footer, hidden blocks.
  ["width:100%;padding-left:0px;padding-right:0px", ""],
  ["text-align:center;margin-left:25%;margin-right:25%", ""],
  ["text-align:left;float:left;max-width:33%", ""],
  ["text-align:right;float:right;max-width:33%", ""],
  ["margin-bottom:1.5em", ""],
  ["display:none;speak:none", ""],
  ["display:none;", ""],
  ["clear:both", ""],
  // Inline styles: sizes, the letter spacing of the dots of a forgotten line, tooltips, small capitals, the spacer of
  // a decorated initial, the wrapper of a poem.
  ["font-size:150%", ""],
  ["font-size:90%", ""],
  ["font-size:70%", ""],
  ["font-size:70%;", ""],
  ["font-size: 70%", ""],
  ["font-size:0; line-height:0; display:block", ""],
  ["padding-bottom: 1em;", ""],
  ["padding-right:0.5em;", ""],
  ["cursor: help", ""],
  ["color:;", ""],
  ["white-space: nowrap", ""],
  ["display:inline-block;inline-size:2em", ""],
  ["text-transform:uppercase;", ""],
  ["display:table; position:relative; margin:0 auto; width:auto;", ""],
  // Centred: the books' headings and date lines, the captions, Rousseau's lines set apart and songs.
  ["text-align:center;clear:both;", MARK.CENTRE],
  ["text-align:center;clear:both;font-variant:small-caps;", MARK.CENTRE],
  ["text-align:center;clear:both;font-size:110%;font-variant:small-caps;", MARK.CENTRE],
  ["text-align:center;clear:both;font-size:120%;font-variant:small-caps;", MARK.CENTRE],
  ["text-align:center;clear:both;font-size:90%;", MARK.CENTRE],
  // Right-set: the datelines of the letters Rousseau copies, and the end of a line of Horace.
  ["text-align:right; margin-right:0em;", MARK.RIGHT],
  ["text-align:right; margin-right:2em;", MARK.RIGHT],
  ["text-align:right; margin-right:3em;", MARK.RIGHT],
  ["text-align:right; margin-right:5em;", MARK.RIGHT],
  ["text-align:right; margin-right:5em;font-size:90%;", MARK.RIGHT],
]);

/** The captions the print sets under the illustrations, in order, each the book it is in. */
export const CAPTIONS = [
  ["Livre premier", "Le Peigne cassé"],
  ["Livre premier", "L’Aqueduc"],
  ["Livre premier", "Adieu Rôti"],
  ["Livre premier", "Le Vol des Pommes"],
  ["Livre second", "Entrevue de J. J. Rousseau et Mme de Warens"],
  ["Livre second", "L’hospice des Catéchumènes"],
  ["Livre second", "J. J. Rousseau chez Mme Basile"],
  ["Livre second", "Le Ruban volé"],
  ["Livre troisième", "J. J. Rousseau et les vieilles"],
  ["Livre troisième", "Explication de la devise"],
  ["Livre troisième", "La Fontaine de Héron"],
  ["Livre troisième", "Dans le laboratoire"],
  ["Livre quatrième", "En Croupe"],
  ["Livre quatrième", "Le Cerisier"],
  ["Livre quatrième", "Le Charivari"],
  ["Livre quatrième", "L’Archimandrite"],
  ["Livre cinquième", "Les drogues brûlées"],
  ["Livre cinquième", "Le Concert"],
  ["Livre cinquième", "Le Rat de Mme de Warens"],
  ["Livre cinquième", "Entretien de Rousseau avec Mme de Warens"],
  ["Livre sixième", "Les Pervenches"],
  ["Livre sixième", "Aux Charmettes"],
  ["Livre sixième", "Déclaration de Mme de Larnage"],
  ["Livre sixième", "Retour de J. J. Rousseau aux Charmettes"],
  ["Livre septième", "Rousseau chez Mme Dupin"],
  ["Livre septième", "J. J. Rousseau verbalisant à Venise"],
  ["Livre septième", "Le Dîner à bord du Vaisseau"],
  ["Livre septième", "J.-J. Rousseau enseignant les heures à Thérèse"],
  ["Livre huitième", "Jean-Jacques et Thérèse à la fenêtre"],
  ["Livre huitième", "J. J. Rousseau au clavecin"],
  ["Livre huitième", "Le devin de Village"],
  ["Livre huitième", "Le Jardin de l’ermitage"],
  ["Livre neuvième", "Mme d’Houtetot à l’Ermitage"],
  ["Livre neuvième", "Tête à tête au clair de lune"],
  ["Livre neuvième", "Grimm et Rousseau chez Mme d’Épinay"],
  ["Livre neuvième", "Jean-Jacques quitte l’Ermitage"],
  ["Livre dixième", "Visite au donjon de Mont-Louis"],
  ["Livre dixième", "Rousseau lit la Julie à la Maréchale"],
  ["Livre dixième", "Jean-Jacques embrassant Melle de Boufflers"],
  ["Livre dixième", "Partie d’échecs avec le Prince de Conti"],
  ["Livre onzième", "Le portrait de la Maréchale"],
  ["Livre onzième", "Rousseau averti du danger qui le menace"],
  ["Livre onzième", "Séparation de Rousseau et de Thérèse"],
  ["Livre onzième", "Adieux de Rousseau au Maréchal"],
  ["Livre douzième", "Rousseau chez Milord Maréchal"],
  ["Livre douzième", "Occupations de Rousseau à Motiers"],
  ["Livre douzième", "Jean-Jacques menacé"],
  ["Livre douzième", "Réception dans l’île St Pierre"],
];

/** The print's misprints the transcription corrects, each [print, correction, times], with the scan page. */
export const MISPRINTS = [
  ["chose,", "choses", 1], // tome 1, page 117: "Beaucoup d'autres meilleures choses étaient à ma portée"
  ["levis", "lavis", 1], // tome 1, page 287: a drawing "au lavis"
  ["ressemblait", "rassemblait", 1], // tome 2, page 280: "le choix du monde qui s'y rassemblait"
  ["ne", "en", 1], // tome 2, page 346: "des demi-talents en tout", the turned word at a page's foot
];
/** The corrections refused, each [print, correction, times]: the print's reading stays, Rousseau's own. */
export const PRINTED = [
  ["faucigneran", "faucignerand", 1], // tome 1, page 166: "un jeune abbé faucigneran", Rousseau's spelling
  ["d’homme", "homme", 1], // tome 2, page 136: "Environné de dames, et seul d'homme sur le devant de la loge"
];

/**
 * The transcription's departures from the 1889 print, each [book, its text, the print's, tome/scan page], found by
 * comparing it word by word with the scans' text layer and by reading the page images, and put right here: wording,
 * capitals and stops of another edition. The text is as the rendering gives it (plain spaces, typographic apostrophes).
 */
export const ERRATA = [
  ["Livre second", "milord Maréchal me voulut mettre", "milord Maréchal voulut me mettre", "1/104"],
  ["Livre second", "aller à l’Inquisition recevoir", "aller à l’inquisition recevoir", "1/119"],
  ["Livre second", "son mari était piémontais", "son mari était Piémontais", "1/132"],
  ["Livre second", "Nous la perdîmes enfin. Je la vis expirer.", "Nous la perdîmes enfin, je la vis expirer.", "1/137"],
  ["Livre second", "la honte seule fit mon impudence", "la honte seule fit mon imprudence", "1/140"],
  ["Livre troisième", "remonter à leur principe", "remonter à leurs principes", "1/151"],
  ["Livre troisième", "de tout mon temps dans la journée", "de tout mon temps dans toute la journée", "1/153"],
  ["Livre troisième", "il ne fallait point de", "il ne fallait pas de", "1/154"],
  ["Livre troisième", "de la part de Monsieur le comte", "de la part de monsieur le comte", "1/161"],
  ["Livre troisième", "remercier Monsieur l’abbé", "remercier monsieur l’abbé", "1/162"],
  ["Livre troisième", "fontaine de Héron fort jolie", "fontaine de héron fort jolie", "1/162"],
  ["Livre troisième", "fontaine de Héron ?", "fontaine de héron ?", "1/162"],
  ["Livre troisième", "m’avait amené l’année", "m’avait animé l’année", "1/165"],
  ["Livre troisième", "seul semblait pouvoir inspirer", "seul pouvait inspirer", "1/171"],
  ["Livre troisième", "on n’en est revenu", "on n’en était revenu", "1/172"],
  ["Livre troisième", "tout entier à ces polissonneries", "tout entier à toutes ces polissonneries", "1/175"],
  ["Livre troisième", "n’empêchait pas qu’elle connût", "n’empêchait pas qu’elle ne connût", "1/176"],
  ["Livre troisième", "le cœur de ces traîtres", "le cœur de ses traîtres", "1/176"],
  ["Livre troisième", "Heureusement que ce n’était pas", "Heureusement ce n’était pas", "1/177"],
  ["Livre troisième", "sans avoir rien à dire", "sans trouver rien à dire", "1/181"],
  ["Livre troisième", "oisif. Il l’emmena", "oisif : il l’emmena", "1/185"],
  ["Livre troisième", "traces dans les lieux", "traces dans tous les lieux", "1/194"],
  ["Livre troisième", "celui-là. Je ne m’en rappelle", "celui-là, je ne m’en rappelle", "1/195"],
  ["Livre quatrième", "à mon aise ! Cela n’a pas", "à mon aise ! cela n’a pas", "1/214"],
  ["Livre quatrième", "de toutes ces amours-là", "de tous ces amours-là", "1/215"],
  ["Livre quatrième", "l’un, il n’y a rien", "l’un, Il n’y a rien", "1/220"],
  ["Livre quatrième", "un autre, quelle musique enragée", "un autre, Quelle musique enragée", "1/220"],
  ["Livre quatrième", "un autre, quel diable", "un autre, Quel diable", "1/220"],
  ["Livre quatrième", "à demi-voix : quels sons", "à demi-voix, Quels sons", "1/220"],
  ["Livre quatrième", "Je me disais : elle saura", "Je me disais : Elle saura", "1/224"],
  ["Livre quatrième", "de force bonnes leçons", "de fort bonnes leçons", "1/233"],
  ["Livre quatrième", "il n’osa m’en proposer", "il n’osait m’en proposer", "1/241"],
  ["Livre quatrième", "je craignis, en faisant", "je craignais, en faisant", "1/241"],
  ["Livre quatrième", "dégénérait apparemment en fureur", "dégénérait probablement en fureur", "1/244"],
  ["Livre quatrième", "un Antonin qui", "un antonin qui", "1/244"],
  ["Livre quatrième", "Cet Antonin s’appelait", "Cet antonin s’appelait", "1/244"],
  ["Livre quatrième", "ont souvent été fort courtes", "ont été souvent fort courtes", "1/245"],
  ["Livre quatrième", "que je lui disse : tel est", "que je lui disse, Tel est", "1/249"],
  ["Livre quatrième", "que je me trompe. Mais en lui", "que je me trompe : mais en lui", "1/249"],
  ["Livre cinquième", "dont ils puissent en dire autant", "dont ils puissent dire la même chose", "1/256"],
  ["Livre cinquième", "quand on y veut mettre", "quand on veut y mettre", "1/257"],
  ["Livre sixième", "jugis aquae fons", "jugis aquæ fons", "1/313"],
  ["Livre sixième", "paulum sylvae super", "paulum sylvæ super", "1/313"],
  ["Livre sixième", "Di melius fecere : ;", "Di melius fecere ;", "1/313"],
  ["Livre sixième", "le plaisir j’y prenais", "le plaisir que j’y prenais", "1/324"],
  ["Livre sixième", "et même plus tôt que", "et même plutôt que", "1/340"],
  ["Livre sixième", "n’y avait pas de regret", "n’y avait pas regret", "1/346"],
  ["Livre sixième", "ma fontaine de Héron.", "ma fontaine de héron.", "1/367"],
  ["Livre septième", "il en prit une autre. Il n’eut pas honte", "il en prit une autre, il n’eut pas honte", "2/44"],
  ["Livre septième", "un droit de passeport", "un droit de passe-port", "2/51"],
  ["Livre septième", "quelle extase", "quel extase", "2/61"],
  ["Livre septième", "de tous ces laiderons", "de toutes ces laiderons", "2/63"],
  ["Livre septième", "il entendait la raillerie", "il entendait raillerie", "2/78"],
  ["Livre septième", "liasse A, n° i.", "liasse A, n° 1.", "2/86"],
  ["Livre septième", "faire en un clin d’œil", "faire dans un clin d’œil", "2/86"],
  ["Livre huitième", "c’étaient, avec mes amis", "c’était, avec mes amis", "2/124"],
  ["Livre huitième", "résulta le Discours sur", "résulta le discours sur", "2/148"],
  ["Livre neuvième", "aux yeux des lecteurs ; je sais", "aux yeux des lecteurs : je sais", "2/170"],
  ["Livre neuvième", "Quel changement ! Tout Paris", "Quel changement ! tout Paris", "2/181"],
  ["Livre neuvième", "mystérieuse ; Que devais-je", "mystérieuse ? que devais-je", "2/183"],
  ["Livre neuvième", "à sa fille ? Quelle monstrueuse", "à sa fille ? quelle monstrueuse", "2/183"],
  ["Livre neuvième", "leur sincérité. Cependant cette", "leur sincérité : cependant cette", "2/188"],
  ["Livre neuvième", "mon ouvrage ou non car je", "mon ouvrage ou non : car je", "2/200"],
  ["Livre neuvième", "plaisait fort à l’Ermitage", "plaisait fort à l’ermitage", "2/224"],
  ["Livre neuvième", "avec plaisir ! Mais j’en pris", "avec plaisir ! mais j’en pris", "2/229"],
  ["Livre neuvième", "mon Mécène ? Comment étais-je", "mon Mécène ? comment étais-je", "2/236"],
  ["Livre neuvième", "l’éblouissement qui me gagnaient", "l’éblouissement qui me gagnait", "2/245"],
  ["Livre dixième", "l’Ecclésiaste (Il se trompe", "l’Ecclésiaste (il se trompe", "2/272"],
  ["Livre dixième", "Au rez-de-chaussée étaient la cuisine", "Au rez-de-chaussée était la cuisine", "2/304"],
  ["Livre dixième", "dans ma première partie : l’autre", "dans ma première Partie : l’autre", "2/309"],
  ["Livre dixième", "Luxembourg ! Est-ce là qu’on", "Luxembourg ! est-ce là qu’on", "2/310"],
  ["Livre dixième", "Jean-Jacques ? Est-ce là qu’un", "Jean-Jacques ? est-ce là qu’un", "2/310"],
  ["Livre dixième", "mon cher Philosophe", "mon cher philosophe", "2/318"],
  ["Livre onzième", "sa quatrième partie à côté", "sa quatrième Partie à côté", "2/330"],
  ["Livre douzième", "réussit point ! Je vis", "réussit point ! je vis", "2/405"],
  ["Livre douzième", "j’ai parlé dans ma première partie.", "j’ai parlé dans ma première Partie.", "2/417"],
  ["Livre douzième", "si bête et se comporta", "si bête, et se comporta", "2/430"],
  ["Livre douzième", "que Ô ! Il lui dit", "que Ô ! il lui dit", "2/443"],
];

/**
 * The verse Rousseau quotes that the transcription sets with line breaks alone, by its opening words: a psalm's two
 * lines (book V), Horace's lines over book VI, Tasso's two (book XI).
 */
const UNMARKED_VERSE = ["La terre, l’enfer, le ciel même,", "Hoc erat in votis", "La terra molle e lieta e dilettosa"];

/** The line of Horace the transcription sets in an indented block of its own (book VI). */
const UNMARKED_LINES = ["Di melius fecere ;"];

/**
 * How many paragraphs the transcription parts in two where an illustration's page, or a page's turn, interrupts them,
 * each half a paragraph of its own: rejoined (joinSplit).
 */
const JOINED = 43;

/** A date line the print sets under a book's heading ("1712-1728", "1741"), the editors' and not Rousseau's. */
const DATE_LINE = /^\d{4}(?:-\d{4})?$/;

/** The books' pages' headings and blocks as read (readMarked). */
export const readPages = (pages) =>
  readMarked(pages, { id: ID, names: PAGES.map(([page]) => page), styles: STYLES, misprints: MISPRINTS, printed: PRINTED, sha256: PARAGRAPHS_SHA256 });

/** The books as sections [{ label, paragraphs }], their errata applied, with their quotations carried. */
export function sectionsOf(pages) {
  const read = readPages(pages);
  const applied = new Set();
  const captions = new Set();
  const verse = new Set();
  const lines = new Set();
  const joins = { count: 0 };
  const sections = read.map(({ headings, blocks, initials }, p) => {
    const { heading, label } = BOOKS[p];
    if (headings.length) throw new Error(`${ID}: ${PAGES[p][0]} has headings ${JSON.stringify(headings)}`);
    if (initials !== 1) throw new Error(`${ID}: ${PAGES[p][0]} has ${initials} decorated initials, not one`);
    const kept = blocks.filter(({ mark }) => mark !== MARK.SPACE && mark !== MARK.PAD);
    const [head, date] = kept;
    if (head?.mark !== MARK.CENTRE || head.text !== heading) throw new Error(`${ID}: ${PAGES[p][0]} opens on "${head?.text}", not "${heading}"`);
    if (date?.mark !== MARK.CENTRE || !DATE_LINE.test(date.text)) throw new Error(`${ID}: ${PAGES[p][0]} has no date line under its heading`);
    const body = kept.slice(2).filter((block) => {
      const caption = block.mark === MARK.CENTRE && CAPTIONS.find(([book, text]) => book === label && text === block.text);
      if (caption) {
        if (captions.has(caption)) throw new Error(`${ID}: the caption "${caption[1]}" is met twice`);
        captions.add(caption);
      }
      return !caption;
    });
    applyErrata(body, ERRATA, { id: ID, section: label, met: applied });
    const paragraphs = [];
    // The line of Horace the transcription indents in a block of its own is a line set apart, as the print sets it.
    const marked = body.map((block) => (block.mark === null && UNMARKED_LINES.includes(block.text) ? (lines.add(block.text), { ...block, mark: MARK.LEFT }) : block));
    for (const block of joinSplit(marked, joins)) paragraphs.push(paragraphOf(block.text, kindOf(block, { verse: UNMARKED_VERSE, met: verse }), paragraphs.at(-1)));
    return { label, paragraphs };
  });
  if (joins.count !== JOINED) throw new Error(`${ID}: ${joins.count} paragraphs rejoined across a page, not ${JOINED}`);
  if (lines.size !== UNMARKED_LINES.length) throw new Error(`${ID}: a line set apart is not found`);
  checkErrata(ERRATA, applied, ID);
  if (verse.size !== UNMARKED_VERSE.length) throw new Error(`${ID}: verse not found: ${UNMARKED_VERSE.filter((v) => !verse.has(v)).join(", ")}`);
  if (captions.size !== CAPTIONS.length) throw new Error(`${ID}: captions not found: ${CAPTIONS.filter((c) => !captions.has(c)).map(([, t]) => t).join(", ")}`);
  return carriedSections(sections, { id: ID, reopened: REOPENED });
}

/** How many paragraphs and lines reopen with « a quotation the one before leaves open (the letters Rousseau copies). */
const REOPENED = 42;

/** The abbreviations the text uses, in lower case without their full stop: M. (monsieur), P. (père). */
export const ABBREVIATIONS = ["m", "p", "mm", "mme", "mlle", "st"];

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Confessions",
  language: "fr",
  author: "Jean-Jacques Rousseau",
  category: "memoirs-letters",
  yearLabel: "1782–1789 / 1889",
  description: "De son enfance à Genève à sa fuite de l'île Saint-Pierre, Rousseau raconte sa vie sans rien taire : le ruban volé, madame de Warens et les Charmettes, Thérèse, Diderot et Grimm, madame d'Houdetot et l'Ermitage, et les persécutions qui suivirent l'Émile.",
  books: [
    {
      title: TITLE,
      load: (helpers) =>
        renderedChapters(helpers, {
          id: ID,
          root: ROOT,
          pages: PAGES,
          listed: LISTED.map((page) => normalizeTitle(`${ROOT[0]}/${page}`)),
        }),
      units: (pages, helpers) => {
        const bound = withAbbreviations(helpers, ABBREVIATIONS);
        const units = sectionsOf(pages).flatMap(({ label, paragraphs }) => groupSection(paragraphs, bound, { id: ID, section: label }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
