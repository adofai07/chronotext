// Les Dieux ont soif, Anatole France (Revue de Paris, 1911–1912; Calmann-Lévy, 1912).
//
// Source: French Wikisource, "Les dieux ont soif" (ROOT, pinned at revision 13636820), whose table lists the novel's
// twenty-nine chapter pages, one page per chapter (PAGES), each pinned to its revision and read as MediaWiki renders it
// (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module
// checks that the table lists those pages, in that order. The pages transclude the scan "Anatole France - Les dieux ont
// soif.djvu" (Calmann-Lévy, Paris, 1912), whose 360 pages taken are all validated (checkQuality throws for any page
// below proofread); the headings and paragraphs read are pinned by their digest (PARAGRAPHS_SHA256), so that a
// proofreader's later change to a scan page fails loudly.
//
// Edition: the first edition in book form (Calmann-Lévy, 1912), after the serial in the Revue de Paris, the only
// printing with a complete transcription on Wikisource. Project Gutenberg #36477 (Distributed Proofreaders Canada, from
// a later Calmann-Lévy printing on Gallica) served as a second witness.
//
// Checked against the scans: though every page is validated, the transcription was not made from this printing alone.
// Compared word by word, capitals and stops included, with the scan's own text layer (the DjVu's OCR) and with
// Gutenberg's text, it departs from the 1912 print at 124 places in some 72,000 words, about 1.7 in a thousand, within
// the corpus's bar of 2: words the print does not have or lacks ("deux fois par semaine" for "deux fois la semaine",
// "toits d'ardoises" for "toits d'ardoise", "l'un offrît" for "l'un l'offrît", "Piéton" for "Pétion"), readings of a
// later printing ("craignait" for "craignit", "tout entière" for "toute entière"), capitals the print does not set
// ("Monsieur Gamelin" for "monsieur Gamelin", "Ce n'est pas possible" after a question) and stops ("Hier, nous étions"
// for "Hier nous étions"). Every place where the two witnesses agree against the transcription is put right here
// (ERRATA), each with its scan page; on the 24 scan pages read, each such place had the two witnesses' reading.
// The transcription also mends a few slips of the print without marking them, and they stay mended, as the author's
// words: "un écritoire" (scan page 12), "les conseil intimes" (78), "tout à faits étrangers" (104), "Un fois" (221),
// "un auberge" (241).
//
// What is taken: the twenty-nine chapters, from "Évariste Gamelin, peintre, élève de David" to "sa tête heureuse et
// lasse.". The novel has no preface. Left out: the "FIN" that closes the print, the table of contents, Wikisource's
// header and its footer.
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), since the rendering gives its no-break spaces as
// spaces. Italics go, and the Roman numerals the transcription sets in small capitals are set in capitals ("Louis
// XIV"). The transcription's accents on capitals stay ("À ce moment" where the print sets "A ce moment"), as French
// typography sets them now, and so does its "…" for the print's three dots. The transcription marks the print's
// misprints it corrects ({{corr}}, which renders the correction with the print's reading as its title). A correction
// of a reading that was French in no period (a dropped apostrophe, a verb's wrong ending) is taken (MISPRINTS: "l'un
// deux" for "l'un d'eux", "Ne parles pas"); one that changes a spelling, a name, a capital or an agreement the print's
// day allowed is not, and the print's reading stays (PRINTED: "va querir", "le père Longuemare", "l'Amour Peintre",
// "Lesueur", "ses bras frémissants"). The module throws on a correction it has not decided.
//
// Lines set apart: the verse read and sung at the inn of Orangis (chapter X), each line on a line of its own, and the
// address of Maubel's letter with the place under it (chapter XVI), whose first line the transcription runs into the
// paragraph before it at a page's turn (RUN_IN). The letters and the notes the novel quotes are prose, each paragraph a
// paragraph.
//
// Sections: each chapter, "Chapitre I" to "Chapitre XXIX", as the print heads them with their numeral alone. Inside a
// chapter, the print leaves a blank line between two scenes: no passage runs across one, and the passage after it opens
// after a hard break (`breakBefore`), which no merge crosses (reviewable in scripts/lib/review.mjs). The blank lines the
// print also leaves around a letter it quotes (chapters XIII, XVI and XVII) part no scenes (AROUND_LETTERS).
//
// Quotations: the indictment the clerk reads in chapter XXIV is a speech the print opens with a dash and carries on
// over two more paragraphs with the guillemet de suite, the last » closing only the words of Brotteaux it quotes; its
// quotation is opened before the dash and closed before the narration after it (OPEN_AT, CLOSE_BEFORE), so that its
// marks pair as French sets them now. Every other quotation opens and closes in its paragraph.
//
// Grouping: groupSection from madame-bovary.mjs, scene by scene, the sentence rules given the abbreviations the text
// uses (ABBREVIATIONS: M., MM., Mme, Mlle, St, chap.), so that no passage ends on one: groupCut
// (scripts/lib/sources/long-sentences.mjs) groups as groupProse does after cutting each sentence longer than a card at
// its clauses, after a comma where no ; or : will do, and a fragment too short for a passage of its own joins a
// neighbour. Nothing is left out: the module
// throws if anything would be. Each passage is then read back against the text, character by character, which proves
// that nothing is lost, repeated or changed, and gives it the text's own whitespace and no-break spaces. The only
// characters a passage may add are the guillemets grouping sets where it cuts a quotation, with their narrow no-break
// space, recorded as its `opens` and `closes`.
//
// The reader of these transcriptions (renderedChapters, decideCorrections, checkCorrections, markedBlocks with its
// MARKs, applyErrata, checkErrata, paragraphOf, withAbbreviations) is exported for the other fr.wikisource works that
// read their pages the same way: poil-de-carotte.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { normalizeTitle, pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { BREAK, carriedSections, groupSection, roman } from "./madame-bovary.mjs";

const ID = "les-dieux-ont-soif";
const TITLE = "Les Dieux ont soif";
const { checkQuality, pageLinks, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

// ── The reader of fr.wikisource pages (shared with poil-de-carotte) ─────────────────────────────────────────────────

/**
 * Private-use marks set at the start of a block before a page is read and taken off again (markedBlocks): SPACE for the
 * blank line the print leaves between two blocks (a paragraph holding a line break alone), PAD for the narrower space a
 * template pads with (an empty div), RULE for a rule the print sets between two parts, CENTRE for a block it centres,
 * RIGHT for one it sets to the right, LEFT for one it indents, POEM for a stanza of verse, SPEAKER for a speaker's name
 * over a speech, DIRECTION for a stage direction.
 */
export const MARK = {
  SPACE: "\uE012",
  PAD: "\uE017",
  RULE: "\uE018",
  CENTRE: "\uE011",
  RIGHT: "\uE013",
  LEFT: "\uE010",
  POEM: "\uE014",
  SPEAKER: "\uE015",
  DIRECTION: "\uE016",
};
const MARKS = new RegExp(`[${Object.values(MARK).join("")}]`, "g");
/** What renders as the print's blank line between two blocks, and as a template's padding. */
const BLANK = /<p><br \/>\s*(?:<br \/>&#32;\s*)?<\/p>/g;
const PADDING = /<div style="padding-bottom: ?[0-9.]+em;"> <\/div>/g;

/**
 * The work's chapter pages as rendered from their pinned revisions, after checking that the root's table lists them in
 * order (`listed`, the titles the table links to, may be given when the table links to more than the chapters), under
 * the words `titles` gives them where it is given, and that every scan page they take is proofread or validated
 * (checkQuality, its answers cached under `${id}-quality`, `accept` naming the pages without text that someone has
 * looked at).
 */
export async function renderedChapters(helpers, { id, root, pages, listed, titles, accept = [] }) {
  const [table, ...chapters] = await wsRenderedPages(helpers, [[root[1], root[0]], ...pages.map(([page, revid]) => [revid, `${root[0]}/${page}`])]);
  const links = pageLinks(table.html);
  const wanted = listed ?? pages.map(([page]) => normalizeTitle(`${root[0]}/${page}`));
  if (links.map(({ title }) => title).join("|") !== wanted.join("|")) throw new Error(`${id}: the table of "${root[0]}" lists ${links.map(({ title }) => title).join(", ")}`);
  if (titles && links.map(({ text }) => text).join("|") !== titles.join("|")) throw new Error(`${id}: the table of "${root[0]}" names its pages ${links.map(({ text }) => text).join(", ")}`);
  await checkQuality(helpers, [...new Set(chapters.flatMap((page) => scanPages(page.html)))], { what: id, name: `${id}-quality`, accept });
  return chapters;
}

/**
 * A page's HTML with the corrections the transcription marks (a span of class "coquille", the correction as its text
 * and the print's reading as its title) set as the module decides them: the correction where it mends a misprint
 * (`misprints`) and the print's reading where it changes the print's spelling (`printed`), each [print, correction,
 * times], counted in `met`. Throws on a correction neither list names.
 */
export function decideCorrections(html, { id, page, misprints = [], printed = [], met }) {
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
  const out = html.replace(/<span class="coquille" title="([^"]*)">([^<]*)<\/span>/g, (_, print, read) => {
    corrections += 1;
    return decide(decodeEntities(print), decodeEntities(read)).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  });
  if (corrections !== (html.match(/class="coquille"/g) ?? []).length) throw new Error(`${id}: ${page} has a correction the module cannot read`);
  return out;
}

/** Throws unless every correction each list names was met as many times as it says. */
export function checkCorrections({ id, misprints = [], printed = [], met }) {
  for (const [list, what] of [[misprints, "misprint"], [printed, "printed reading"]]) {
    for (const entry of list) if ((met.get(entry) ?? 0) !== entry[2]) throw new Error(`${id}: the ${what} "${entry[0]}" → "${entry[1]}" is met ${met.get(entry) ?? 0} times, not ${entry[2]}`);
  }
}

/**
 * The blocks of a page's text, [{ mark, text }] in order, and its headings: `styles`, Map(style attribute → the MARK
 * its block takes, or "" for a style that lays nothing out apart: an inline style, the furniture's), is applied to
 * every tag in the transcluded text with that style, and the module throws on any other style there, which it would
 * misread. A blank line the print leaves between blocks is a block of its own, marked SPACE with no text, and so is a
 * template's padding (PAD) and a rule whose style `rules` names (RULE); a poem's stanzas (div.poem) are marked POEM;
 * `classes`, Map(class → MARK), marks a block (a div) by its class (a stage direction), before its style.
 * The text the transcription sets in capitals with a style (text-transform:uppercase: small capitals typed in lower
 * case) is set in capitals. Each block keeps its line breaks ("\n"), its text as renderedText gives it otherwise.
 */
export function markedBlocks(html, { id, page, styles, classes = new Map(), rules = [] }) {
  const start = html.indexOf('class="prp-pages-output"');
  if (start < 0) throw new Error(`${id}: ${page} transcludes no scan pages`);
  let body = html.slice(start);
  for (const [, style] of body.matchAll(/style="([^"]*)"/g)) {
    if (!styles.has(style) && !/^display:\s*none|^padding-bottom: ?[0-9.]+em;$/.test(style)) throw new Error(`${id}: ${page} lays a block out as "${style}", which the module does not read`);
  }
  body = body
    .replace(/<span style="text-transform:uppercase;"[^>]*>([^<]*)<\/span>/g, (_, text) => text.toUpperCase())
    .replace(/<span title="[^"]*" style="text-transform:uppercase;">([^<]*)<\/span>/g, (_, text) => text.toUpperCase())
    .replace(BLANK, `<p>${MARK.SPACE}</p>`)
    .replace(PADDING, `<p>${MARK.PAD}</p>`)
    .replace(/<hr style="([^"]*)" \/>/g, (tag, style) => (rules.includes(style) ? `<p>${MARK.RULE}</p>` : tag))
    .replace(/(<div[^>]*class="[^"]*\bpoem\b[^"]*"[^>]*>)([\s\S]*?)(<\/div>)/g, (_, open, inner, close) => `${open}${inner.replace(/<p>/g, `<p>${MARK.POEM}`)}${close}`)
    .replace(/(<(div|p|span)\b([^>]*)>)/g, (tag, _, name, attrs) => {
      const byClass = name === "div" ? [...classes].find(([cls]) => new RegExp(`class="[^"]*\\b${cls}\\b`).test(attrs)) : null;
      if (byClass) return `${tag}${byClass[1]}`;
      const style = /\bstyle="([^"]*)"/.exec(attrs);
      return style ? `${tag}${styles.get(style[1]) ?? ""}` : tag;
    });
  const { headings, paragraphs, missingPages } = renderedText(html.slice(0, start) + body);
  if (missingPages.length) throw new Error(`${id}: ${page} lacks ${missingPages.join(", ")}`);
  const blocks = paragraphs.map((paragraph) => {
    if (typeof paragraph !== "string") throw new Error(`${id}: a row of asterisks in ${page}`);
    const marks = paragraph.match(MARKS) ?? [];
    const mark = marks[0] ?? null;
    if (marks.length > 1 || (mark && !paragraph.startsWith(mark))) throw new Error(`${id}: a block laid out inside another in ${page}: "${paragraph.slice(0, 60)}"`);
    return { mark, text: mark ? paragraph.slice(1).trim() : paragraph };
  });
  return { headings, blocks: blocks.filter(({ mark, text }) => text || mark === MARK.SPACE || mark === MARK.PAD || mark === MARK.RULE) };
}

/**
 * Applies errata to a section's blocks: each [section, read, printed, …] whose section is `section` replaces `read`, the
 * transcription's text, with `printed`, the print's, where `read` is found exactly once in the section's blocks (it
 * throws otherwise); each applied one is added to `met`.
 */
export function applyErrata(blocks, errata, { id, section, met }) {
  for (const erratum of errata) {
    const [where, read, printed] = erratum;
    if (where !== section) continue;
    const found = blocks.filter((block) => block.text.includes(read));
    const times = blocks.reduce((n, block) => n + block.text.split(read).length - 1, 0);
    if (times !== 1) throw new Error(`${id}: the erratum "${read}" is in ${section} ${times} times, not once`);
    found[0].text = found[0].text.replace(read, printed);
    met.add(erratum);
  }
  return blocks;
}

/** Throws unless every erratum was applied. */
export function checkErrata(errata, met, id) {
  const missed = errata.filter((erratum) => !met.has(erratum));
  if (missed.length) throw new Error(`${id}: errata not applied: ${missed.map(([section, read]) => `${section} "${read}"`).join(", ")}`);
}

/** The abbreviations these texts use, in lower case without their full stop: M. (monsieur), MM., Mme, Mlle, St, chap. */
export const ABBREVIATIONS = ["m", "mm", "mme", "mlle", "st", "chap"];

/**
 * The build's helpers with the sentence rules given `abbreviations` (words that never end a sentence, in lower case
 * without their full stop), for groupSection, so that no passage ends on one.
 */
export function withAbbreviations(helpers, abbreviations = ABBREVIATIONS) {
  const words = new Set(abbreviations);
  return {
    ...helpers,
    splitSentences: (text, options = {}) => helpers.splitSentences(text, { ...options, abbreviations: new Set([...(options.abbreviations ?? []), ...words]) }),
    groupProse: (paragraphs, options = {}) => helpers.groupProse(paragraphs, { ...options, sentences: { ...options.sentences, abbreviations: new Set([...(options.sentences?.abbreviations ?? []), ...words]) } }),
  };
}

/**
 * A paragraph of the text as groupSection takes it, `kind` "prose" (French spacing set), "lines" (set apart, each line
 * on a line of its own) or "verse" (a stanza), and `before`, what parts it from the paragraph before it: " ", "\n" for
 * a block set apart or the prose after one, "\n\n" for a stanza after another.
 */
export function paragraphOf(text, kind, previous) {
  const spaced = text.split("\n").map((line) => frenchSpacing(line)).join("\n");
  if (kind === "prose" && spaced.includes("\n")) throw new Error(`a paragraph of prose with a line break: "${text.slice(0, 60)}"`);
  const before = kind === "prose" ? (previous && previous.kind !== "prose" ? "\n" : " ") : previous?.kind === "verse" && kind === "verse" ? "\n\n" : "\n";
  return { text: spaced, kind, before };
}

// ── Les Dieux ont soif ───────────────────────────────────────────────────────────────────────────────────────────

/** The root page, whose table lists the chapter pages: [title, pinned revid]. */
const ROOT = ["Les dieux ont soif", 13636820];
/** The chapter pages, in order: [subpage, pinned revid]. */
export const PAGES = [
  ["Chapitre I", 1958554],
  ["Chapitre II", 1958637],
  ["Chapitre III", 4103478],
  ["Chapitre IV", 4103477],
  ["Chapitre V", 4103474],
  ["Chapitre VI", 4103473],
  ["Chapitre VII", 4103472],
  ["Chapitre VIII", 4103471],
  ["Chapitre IX", 4103470],
  ["Chapitre X", 4103468],
  ["Chapitre XI", 4103465],
  ["Chapitre XII", 4103464],
  ["Chapitre XIII", 4103463],
  ["Chapitre XIV", 4103461],
  ["Chapitre XV", 4103460],
  ["Chapitre XVI", 4103458],
  ["Chapitre XVII", 4103456],
  ["Chapitre XVIII", 4103455],
  ["Chapitre XIX", 4103454],
  ["Chapitre XX", 4103452],
  ["Chapitre XXI", 4103451],
  ["Chapitre XXII", 4103450],
  ["Chapitre XXIII", 4103448],
  ["Chapitre XXIV", 4103447],
  ["Chapitre XXV", 4103446],
  ["Chapitre XXVI", 4103445],
  ["Chapitre XXVII", 4103443],
  ["Chapitre XXVIII", 4103442],
  ["Chapitre XXIX", 4103439],
];
/** The SHA-256 of the pages' headings and blocks as read, before the errata (see sectionsOf). */
const PARAGRAPHS_SHA256 = "8989b7d3397c3e9ac3838803203e1b50a8cfcc4b10ab95514488d2671d404ecb";

/** The layout styles of the transcluded text: the furniture's and inline ones (""), and the blocks set apart. */
export const STYLES = new Map([
  ["width:100%;padding-left:0px;padding-right:0px", ""],
  ["text-align:center;margin-left:25%;margin-right:25%", ""],
  ["text-align:left;float:left;max-width:33%", ""],
  ["text-align:right;float:right;max-width:33%", ""],
  ["clear:both", ""],
  ["text-transform:uppercase;", ""],
  ["border-bottom:0 none; margin: 2em 0em;", ""],
  ["margin-bottom:1.5em", ""],
  // The verse of chapter X, and the indent of its short lines.
  ["display:table; position:relative; margin:0 auto; width:auto;", ""],
  ["font-size:90%;margin-left:0em", ""],
  ["display: inline-block; margin-inline-start: 2em;", ""],
  // The place under the address of Maubel's letter (chapter XVI), and the print's closing "FIN".
  ["text-align:right; margin-right:5em;", MARK.RIGHT],
  ["text-align:center;clear:both;", MARK.CENTRE],
]);

/** The print's misprints the transcription corrects, each [print, correction, times], with the scan page. */
export const MISPRINTS = [
  ["deux", "d’eux", 1], // page 96: "en s'attaquant à l'un d'eux"
  ["parles", "parle", 1], // page 270: "Ne parle pas ainsi, maman", the imperative
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [
  ["frémissants", "frémissant", 1], // page 27: "ses bras frémissants du désir de peindre"
  ["et", "et des", 1], // page 35: "des grands et petits"
  ["cela", "cela,", 1], // page 47: the print's punctuation
  ["voyaient", "voyait", 1], // page 136: "la foule des citoyens … voyaient"
  ["lune", "Lune", 1], // page 151
  ["Lesueur", "Le Sueur", 1], // page 151: the painter's name as the print spells it
  ["Hubert-Robert", "Hubert Robert", 1], // page 155
  ["querir", "quérir", 1], // page 161: "va querir de l'eau", the period's spelling
  ["n’excitait", "n’excitaient", 1], // page 166: "la violence et l'incertitude du temps n'excitait pas"
  ["Et", "Eh", 1], // page 246: "Et bien ?…", as the later printings keep it
  ["empruntés", "emprunté", 1], // page 274: "un passeport ou un certificat empruntés"
  ["père", "Père", 5], // pages 321–323: "le père Longuemare"
  ["Foucher", "Fouché", 1], // page 333: "les Foucher", as the later printings keep it
  ["Peintre", "peintre", 3], // pages 358–368: "l'Amour Peintre", as the print sets the sign's name there
];

/**
 * The transcription's departures from the print, each [chapter, its text, the print's, scan page], found by comparing
 * it word by word with the scan's text layer and with Gutenberg's text and put right where the two agree against it or
 * the scan was read. The text is as the rendering gives it (plain spaces, typographic apostrophes).
 */
export const ERRATA = [
  ["Chapitre I", "deux fois par semaine", "deux fois la semaine", 12],
  ["Chapitre I", "Hier, nous étions", "Hier nous étions", 13],
  ["Chapitre I", "mots, accompagnés", "mots accompagnés", 13],
  ["Chapitre I", "Beauvisage, du comité de surveillance", "Beauvisage, du Comité de surveillance", 16],
  ["Chapitre I", "ceux, qui", "ceux qui", 18],
  ["Chapitre II", "toits d’ardoises", "toits d’ardoise", 19],
  ["Chapitre II", "soleil enivrants", "soleil, enivrants", 20],
  ["Chapitre II", "Nation ! Vivre libre", "Nation ! vivre libre", 28],
  ["Chapitre II", "mère, ayant", "mère ayant", 31],
  ["Chapitre III", "goût, Monsieur Gamelin", "goût, monsieur Gamelin", 43],
  ["Chapitre III", "il craignait d’avoir offensé", "il craignit d’avoir offensé", 44],
  ["Chapitre III", "l’intéressât à la maison", "l’intéressât dans la maison", 47],
  ["Chapitre III", "que l’un offrît, que l’autre acceptât", "que l’un l’offrît, que l’autre l’acceptât", 47],
  ["Chapitre III", "les Libertés, des Égalités, les Fraternités", "les Libertés, les Égalités, les Fraternités", 50],
  ["Chapitre III", "haïr, Monsieur Gamelin", "haïr, monsieur Gamelin", 50],
  ["Chapitre III", "Gamelin : faut", "Gamelin, faut", 50],
  ["Chapitre IV", "dix heures du matin, le soleil", "dix heures du matin. Le soleil", 60],
  ["Chapitre IV", "culotte rayées", "culotte rayés", 62],
  ["Chapitre IV", "tint pour bon signe", "tint pour un bon signe", 65],
  ["Chapitre V", "à ne pas le satisfaire", "à ne pas la satisfaire", 77],
  ["Chapitre VI", "air, c’était le mois", "air. C’était le mois", 84],
  ["Chapitre VI", "râtissons-nous", "ratissons-nous", 86],
  ["Chapitre VI", "M. De Choiseul", "M. de Choiseul", 88],
  ["Chapitre VI", "Brotteaux et je fus jadis", "Brotteaux et fus jadis", 95],
  ["Chapitre VI", "langage ? Et pouvez", "langage ? et pouvez", 97],
  ["Chapitre VI", "avancer, mais", "avancer mais", 99],
  ["Chapitre VI", "regarda étonnée", "regarda, étonnée", 102],
  ["Chapitre VII", "prier Monsieur Gail", "prier monsieur Gail", 105],
  ["Chapitre VII", "cuivre, garni", "cuivre garni", 109],
  ["Chapitre VII", "Leclerc ! Vous êtes", "Leclerc ! vous êtes", 114],
  ["Chapitre VII", "ce Monsieur Marat", "ce monsieur Marat", 120],
  ["Chapitre VIII", "au tribunal rapportaient", "au Tribunal rapportaient", 130],
  ["Chapitre IX", "Palais, avec", "Palais avec", 134],
  ["Chapitre IX", "Et, tirant", "Et tirant", 135],
  ["Chapitre IX", "Quentin. Toulon", "Quentin, Toulon", 138],
  ["Chapitre X", "donc Monsieur Brotteaux", "donc monsieur Brotteaux", 147],
  ["Chapitre X", "et Madame Lebrun", "et madame Lebrun", 151],
  ["Chapitre X", "de La Reynière", "de la Reynière", 164],
  ["Chapitre X", "Tronche. » ils devraient", "Tronche. » Ils devraient", 165],
  ["Chapitre X", "métier.\nJ", "métier,\nJ", 166],
  ["Chapitre X", "grenier était entre-bâillée", "grenier était entrebâillée", 170],
  ["Chapitre X", "disparu. Dubois", "disparu, Dubois", 170],
  ["Chapitre XI", "le cas de Madame de", "le cas de madame de", 172],
  ["Chapitre XI", "réuniront et", "réuniront, et", 176],
  ["Chapitre XI", "chez Madame de Rochemaure, la trouva", "chez madame de Rochemaure, la trouva", 177],
  ["Chapitre XI", "le courrier de Madame de", "le courrier de madame de", 178],
  ["Chapitre XI", "qui, blondes", "qui blondes", 182],
  ["Chapitre XI", "du tribunal allait", "du Tribunal allait", 183],
  ["Chapitre XI", "me traversait tout entière", "me traversait toute entière", 187],
  ["Chapitre XI", "légers, qu", "légers qu", 188],
  ["Chapitre XII", "à Monsieur Colin", "à monsieur Colin", 195],
  ["Chapitre XIII", "terrible : les armées", "terrible. Les armées", 199],
  ["Chapitre XIII", "partagé. Gamelin, d’une", "partagé. Gamelin d’une", 201],
  ["Chapitre XIII", "du tribunal commençaient", "du Tribunal commençaient", 202],
  ["Chapitre XIII", "traiter comme des hommes", "traiter comme les hommes", 210],
  ["Chapitre XIV", "physique, et", "physique et", 216],
  ["Chapitre XIV", "à Monsieur Chauvel", "à monsieur Chauvel", 220],
  ["Chapitre XIV", "envie, innocente", "envie innocente", 220],
  ["Chapitre XIV", "réglé, sur", "réglé sur", 221],
  ["Chapitre XIV", "Scaramouche, sa", "Scaramouche sa", 221],
  ["Chapitre XIV", "nous avons d’autres malfaiteurs", "nous avons vu d’autres malfaiteurs", 222],
  ["Chapitre XIV", "dit : ou Dieu", "dit : Ou Dieu", 222],
  ["Chapitre XIV", "pied… ils viennent", "pied… Ils viennent", 227],
  ["Chapitre XIV", "je ? Et, pour", "je ? et, pour", 229],
  ["Chapitre XIV", "servante, Monsieur Maurice", "servante, monsieur Maurice", 233],
  ["Chapitre XV", "à L’Europe", "à l’Europe", 236],
  ["Chapitre XV", "il reçut l’avis", "il reçut avis", 239],
  ["Chapitre XV", "juge qui", "juge, qui", 240],
  ["Chapitre XVI", "Dieu, Monsieur Combalot", "Dieu, monsieur Combalot", 244],
  ["Chapitre XVI", "infecte, qui", "infecte qui", 245],
  ["Chapitre XVI", "coings rendait", "coings, rendait", 245],
  ["Chapitre XVI", "dedans ! Des fadaises", "dedans ! des fadaises", 248],
  ["Chapitre XVI", "France, il", "France il", 249],
  ["Chapitre XVII", "un ci-devant devant des Ilettes", "un ci-devant des Ilettes", 255],
  ["Chapitre XVII", "M. Des Ilettes", "M. des Ilettes", 256],
  ["Chapitre XVII", "Demourmel", "Delourmel", 259],
  ["Chapitre XVII", "pas ? Ce n’est", "pas ? ce n’est", 263],
  ["Chapitre XVII", "roi ! Vive le", "roi ! vive le", 263],
  ["Chapitre XVIII", "Évariste : c’est", "Évariste ; c’est", 269],
  ["Chapitre XVIII", "tranquille ! Il est", "tranquille ! il est", 270],
  ["Chapitre XVIII", "Elle nous a écrit", "Elle vous a écrit", 277],
  ["Chapitre XVIII", "France… puisqu’ils", "France… Puisqu’ils", 277],
  ["Chapitre XIX", "bouteilles des", "bouteilles, des", 279],
  ["Chapitre XIX", "sacrilège ; le", "sacrilège, le", 284],
  ["Chapitre XIX", "vain, Brotteaux", "vain Brotteaux", 286],
  ["Chapitre XIX", "discrètement, se", "discrètement se", 290],
  ["Chapitre XIX", "gouttière, Brotteaux", "gouttière. Brotteaux", 292],
  ["Chapitre XIX", "traitant, qui", "traitant qui", 293],
  ["Chapitre XIX", "délicieuse qu", "délicieuse, qu", 293],
  ["Chapitre XIX", "ami… je ne", "ami… Je ne", 295],
  ["Chapitre XX", "du tribunal, à", "du Tribunal, à", 296],
  ["Chapitre XX", "de Piéton", "de Pétion", 299],
  ["Chapitre XX", "Quoi ! Pour trahir", "Quoi ! pour trahir", 299],
  ["Chapitre XX", "perfides que des fédéralistes", "perfides que les fédéralistes", 300],
  ["Chapitre XX", "XVII ! Quoi", "XVII. Quoi", 300],
  ["Chapitre XX", "Mais, parmi", "Mais parmi", 300],
  ["Chapitre XXI", "Mais, au son", "Mais au son", 303],
  ["Chapitre XXIV", "Marceline Descourtis", "Marcelline Descourtis", 324],
  ["Chapitre XXIV", "fille ! Vous êtes", "fille ! vous êtes", 328],
  ["Chapitre XXV", "Hélas ! Les destins", "Hélas ! les destins", 333],
  ["Chapitre XXV", "à l’Amour peintre dans", "à l’Amour Peintre, dans", 334],
  ["Chapitre XXV", "puissance ? Noyons", "puissance ! Noyons", 334],
  ["Chapitre XXV", "non ! Tu ne", "non ! tu ne", 336],
  ["Chapitre XXVI", "scélérat ! La roche", "scélérat ! la roche", 341],
  ["Chapitre XXVII", "coupables que des fédéralistes", "coupables que les fédéralistes", 342],
  ["Chapitre XXVII", "offrait des dentelles", "offrait ses dentelles", 345],
  ["Chapitre XXVII", "viens à l’Amour peintre.", "viens à l’Amour Peintre.", 346],
  ["Chapitre XXVII", "nouvelle ?… l’Opéra", "nouvelle ?… L’Opéra", 346],
  ["Chapitre XXVII", "cédé, et", "cédé et", 351],
  ["Chapitre XXVII", "Commune fut porté", "Commune, fut porté", 351],
  ["Chapitre XXVIII", "Seuls, une", "Seuls une", 352],
  ["Chapitre XXVIII", "fit un effort", "fit effort", 355],
  ["Chapitre XXVIII", "périsse ! Je l’ai", "périsse ! je l’ai", 356],
  ["Chapitre XXIX", "garçon ! Il était", "garçon ! il était", 360],
  ["Chapitre XXIX", "maison de l’Amour peintre.", "maison de l’Amour Peintre.", 361],
  ["Chapitre XXIX", "perruques, à", "perruques à", 364],
  ["Chapitre XXIX", "époque, faisaient", "époque faisaient", 364],
  ["Chapitre XXIX", "désolant… Je voulais", "désolant… je voulais", 365],
  ["Chapitre XXIX", "semaine, mais", "semaine ; mais", 365],
  ["Chapitre XXIX", "seconde fois, l", "seconde fois l", 366],
  ["Chapitre XXIX", "Blaise à l’Amour peintre.", "Blaise à l’Amour Peintre.", 367],
  ["Chapitre XXIX", "Panthéon ! » cependant l", "Panthéon ! » Cependant l", 368],
  ["Chapitre XXIX", "une bague d’argent où", "une petite bague d’argent où", 369],
  ["Chapitre XXIX", "Alors, brillante", "Alors brillante", 369],
];

/**
 * Blank lines the print leaves around a letter or a note it quotes, which part no scenes: each [chapter, the opening
 * words of the block after the blank].
 */
const AROUND_LETTERS = [
  ["Chapitre XIII", "Tu fouilleras toutes les caves"],
  ["Chapitre XIII", "À ce moment, l’accusé fut introduit"],
  ["Chapitre XVI", "Ma chère sœur, le tribunal"],
  ["Chapitre XVI", "Il se coupa une mèche"],
  ["Chapitre XVI", "Il donna tout ce qu’il avait"],
  ["Chapitre XVII", "Je sors de chez M."],
  ["Chapitre XVII", "— Le sieur des Ilettes"],
];

/**
 * Lines the print sets apart that the transcription runs into the paragraph before them, at a page's turn: each
 * [chapter, the line], set on a line of its own (the address of Maubel's letter, at the top of page 242, over "La
 * Réole.").
 */
const RUN_IN = [["Chapitre XVI", "À la citoyenne Clémence Dezeimeries, née Maubel."]];

/**
 * The indictment the clerk reads in chapter XXIV, a speech the print opens with a dash and carries on over two more
 * paragraphs with the guillemet de suite, the last closing only the words of Brotteaux it quotes: its quotation is
 * opened before the dash and closed before the narration that follows, as French sets the speech's marks now.
 */
const OPEN_AT = ["—\u00A0L’un des plus pernicieux auteurs"];
const CLOSE_BEFORE = ["Et l’acte d’accusation poursuivait"];

/**
 * The chapter pages' headings and blocks as read (markedBlocks), the transcription's marked corrections decided,
 * checked against their pinned digest.
 */
export function readPages(pages) {
  if (pages.length !== PAGES.length) throw new Error(`${ID}: ${pages.length} pages, not ${PAGES.length}`);
  const met = new Map();
  const read = pages.map((page, p) => markedBlocks(decideCorrections(page.html, { id: ID, page: PAGES[p][0], misprints: MISPRINTS, printed: PRINTED, met }), { id: ID, page: PAGES[p][0], styles: STYLES }));
  checkCorrections({ id: ID, misprints: MISPRINTS, printed: PRINTED, met });
  pinned(read.map(({ headings, blocks }) => [headings.map(({ title }) => title), blocks]), PARAGRAPHS_SHA256, `${ID}: the Wikisource pages`);
  return read;
}

/** The chapters as sections [{ label, paragraphs }], their errata applied and their scenes parted by BREAK. */
export function sectionsOf(pages) {
  const read = readPages(pages);
  const applied = new Set();
  const letters = new Set();
  const runIn = new Set();
  const sections = read.map(({ headings, blocks }, p) => {
    const label = `Chapitre ${roman(p + 1)}`;
    if (headings.length !== 1 || headings[0].title !== roman(p + 1) || headings[0].index !== 0) throw new Error(`${ID}: ${PAGES[p][0]} is headed ${JSON.stringify(headings)}`);
    applyErrata(blocks, ERRATA, { id: ID, section: label, met: applied });
    for (const line of RUN_IN) {
      if (line[0] !== label) continue;
      const b = blocks.findIndex(({ text }) => text.endsWith(` ${line[1]}`));
      if (b < 0) throw new Error(`${ID}: the line "${line[1]}" is not found at a paragraph's end in ${label}`);
      blocks.splice(b, 1, { mark: null, text: blocks[b].text.slice(0, -line[1].length - 1) }, { mark: MARK.RIGHT, text: line[1] });
      runIn.add(line);
    }
    if (p === pages.length - 1) {
      const end = blocks.at(-1);
      if (end.mark !== MARK.CENTRE || end.text !== "FIN") throw new Error(`${ID}: the text does not end on the print's "FIN"`);
      blocks.pop();
    }
    // The padding the verse template sets round each poem (chapter X) is no blank of the print's.
    for (let b = blocks.length - 1; b >= 0; b--) if (blocks[b].mark === MARK.PAD) blocks.splice(b, 1);
    while (blocks.at(-1)?.mark === MARK.SPACE) blocks.pop();
    const paragraphs = [];
    for (const [b, { mark, text }] of blocks.entries()) {
      if (mark === MARK.SPACE) {
        const next = blocks[b + 1];
        const previous = paragraphs.at(-1);
        // A blank around verse, or around a letter or note the print quotes, parts no scenes.
        if (!next) continue;
        const letter = AROUND_LETTERS.find(([chapter, words]) => chapter === label && next.text.startsWith(words));
        if (letter) {
          letters.add(letter);
          continue;
        }
        if (previous === BREAK || !previous) throw new Error(`${ID}: a blank opens a scene in ${label}`);
        paragraphs.push(BREAK);
        continue;
      }
      if (mark !== null && mark !== MARK.POEM && mark !== MARK.RIGHT) throw new Error(`${ID}: a block laid out as ${mark.codePointAt(0).toString(16)} in ${label}: "${text}"`);
      const kind = mark === MARK.POEM ? "verse" : mark === MARK.RIGHT ? "lines" : "prose";
      const previous = paragraphs.findLast((paragraph) => paragraph !== BREAK);
      paragraphs.push(paragraphOf(text, kind, paragraphs.at(-1) === BREAK ? null : previous));
    }
    return { label, paragraphs };
  });
  checkErrata(ERRATA, applied, ID);
  if (runIn.size !== RUN_IN.length) throw new Error(`${ID}: a line set apart is not found`);
  const unused = AROUND_LETTERS.filter((letter) => !letters.has(letter));
  if (unused.length) throw new Error(`${ID}: no blank before ${unused.map(([chapter, words]) => `"${words}" (${chapter})`).join(", ")}`);
  return carriedSections(sections, { id: ID, reopened: 0, openAt: OPEN_AT, closeBefore: CLOSE_BEFORE });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Gods Will Have Blood",
  language: "fr",
  author: "Anatole France",
  category: "novels",
  yearLabel: "1912",
  description: "Sous la Terreur, le peintre Évariste Gamelin, devenu juré au Tribunal révolutionnaire, envoie à l'échafaud le vieux Brotteaux et l'émigré Maubel, qu'il croit le séducteur d'Élodie, puis y monte à son tour avec Robespierre après Thermidor.",
  books: [
    {
      title: TITLE,
      load: (helpers) => renderedChapters(helpers, { id: ID, root: ROOT, pages: PAGES }),
      units: (pages, helpers) => {
        const bound = withAbbreviations(helpers);
        const units = sectionsOf(pages).flatMap(({ label, paragraphs }) => groupSection(paragraphs, bound, { id: ID, section: label }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

