// Histoire de ma vie, George Sand (La Presse, October 1854 – August 1855; Victor Lecou, 1854–1855, in twenty volumes).
//
// Source: French Wikisource, "Histoire de ma vie (Sand, Calmann-Levy 1855)" (ROOT, pinned at revision 16006438), whose
// table lists the five parts, their chapters (one page per chapter), the Conclusion and an Appendice; the chapter pages
// and the Conclusion (PAGES) are each pinned to their revision and read as MediaWiki renders them (wsRenderedPages in
// scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module checks that the table
// lists those pages, in that order. The pages transclude the scans "Sand - Histoire de ma vie - tome 1.djvu" to "…
// tome 4.djvu", whose 1,900 pages taken are all proofread or validated (checkQuality throws for any page below
// proofread); the headings and blocks read are pinned by their digest (PARAGRAPHS_SHA256), so that a proofreader's
// later change to a scan page fails loudly. Sand's epigraph, which the root page sets itself, was read against the scan
// (tome 1, page 13).
//
// Edition: Calmann-Lévy, Œuvres complètes de George Sand, Histoire de ma vie, four volumes (undated printings of the
// 1890s), the complete text. Project Gutenberg's text (Leipzig, Gerhard, 1855) is rejected: a selection in thirteen
// parts, cut and rearranged.
//
// Checked against the scans: six pages drawn at random, one or two in each volume (about 2,340 words), were read whole
// on the page images: they hold two departures, "c'est à-dire" for the print's "c'est-à-dire" and "complètement" for
// "complétement", and one slip of the print the transcription mends ("l'atttacha"), about 1.3 in a thousand counting
// all three. The transcription also sets "très" apart where the print joins it to its word with a hyphen ("très-vide",
// "très-excellentes"), 662 times, which by itself would bring it over the corpus's bar of 2 in a thousand: the
// hyphen is given back as the print sets it (TRES), everywhere but before a preposition or in a set phrase (très en
// face, très à court, très au-dessous, très collet monté) and the two places the scans' text layer reads apart.
// Compared word by word, capitals included, with the scans' own text layer (the DjVu's OCR, from Commons), the
// transcription gives in places the capitals and stops of another edition ("la République" for the print's "la
// république", "la Dauphine", "propreté parfaite. Nous" for "propreté parfaite, nous"), and the decree of 1766 Sand
// quotes in chapter II in another source's words ("possessions d'icelui", "Saint-Gervais et Saint-Protais", "à la date de
// 19 octobre 1748 ;"); every place where the text layer reads cleanly against it was read on the page image (or, for
// the decree, on the text layer, which reads it whole), and the 35 departures found are put right here (ERRATA), each
// with its volume and scan page, among them a « the transcription drops ("pour le haïr. « Il m'a fort ennuyé"). Slips
// of the print that the transcription mends without saying so stay mended, as the author's words. The transcription's
// accents on capitals stay ("À propos" where the print sets "A propos"), as French typography sets them now.
//
// What is taken: Sand's epigraph (the lines dated 15 avril 1847 over the first part), the five parts and their chapters,
// and the Conclusion, from "Charité envers les autres ;" to "14 juin 1855.". Left out: the title pages; the parts' title
// pages (their headings and titles, "Histoire d'une famille, de Fontenoy à Marengo"); the summary the print sets under
// each chapter's number, a list of its subjects in the manner of a table of contents (chapter VI of the first part has a
// one-line summary, which the transcription sets as its heading); the lines that close a part or a volume ("FIN DU
// DEUXIÈME VOLUME", CLOSING_LINE); the tables of contents; the Appendice the publisher added after Sand's death (a note
// of its own and a letter of 1869 to Louis Ulbach, which is not part of the book); and the footnotes. The page of
// chapter VI of the fifth part runs on into chapter VII, which the next page holds whole: it stops there (OVERLAPS).
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), since the rendering gives its no-break spaces as
// spaces. Italics go, and the zero-width spaces the transcription sets to align lines. The transcription marks the
// print's misprints it corrects ({{corr}}, which renders the correction with the print's reading as its title); each
// is taken (MISPRINTS: "quil", "Balzac eu", "exdemlaire", a word cut short at a page's foot).
//
// Lines set apart, as the print sets them: the headings Sand gives the letters she copies ("LETTRE II", "LETTRES DE
// 1794", "(Sans date.)"), their datelines and signatures, each a line of its own; the verse she quotes, each line on a
// line of its own. Letters and documents are prose, each paragraph a paragraph; three the transcription runs together
// or breaks after the dots that mark words left out are set as the print sets them (SPLIT, RUN_ON).
//
// Quotations: the print opens a letter or a speech with « and may run it over several paragraphs, carry it on with a
// guillemet de suite, set narration between two of its paragraphs, or carry it on after narration with a » that opens
// a paragraph. They are read as madame-bovary.mjs's carriedSections reads them; where narration opens while a quotation
// is open, it is closed at the end of the paragraph before (a » with its narrow no-break space added), and a » that
// carries a quotation on after one was closed opens it again (settleQuotations; CLOSED, RESUMED). The decree of chapter
// II, whose inner quotation the print never closes, is read as one quotation, and one paragraph of a letter carries its
// quotation on with no mark (CONTINUES).
//
// Sections: each chapter, cited as "Première partie, chapitre I" to "Cinquième partie, chapitre XIII", then
// "Conclusion"; the four volumes of the print are the books ("Tome premier" to "Tome quatrième"). Inside a chapter, a
// short rule the print sets between two parts (a letter and the narrative after it) ends a passage, and the passage
// after it opens after a hard break (`breakBefore`), which no merge crosses; a rule under a heading the print sets over
// letters ("AN XI", "LETTRES DE 1794") parts the heading from them, and the break comes before the heading.
//
// Grouping: groupSection from madame-bovary.mjs, scene by scene, the sentence rules given the abbreviations the text
// uses (M. for monsieur, Mme, Mlle), so that no passage ends on one: groupCut (scripts/lib/sources/long-sentences.mjs)
// groups as groupProse does after cutting each sentence longer than a card at its clauses, after a comma where no ; or :
// will do, and a fragment too short for a passage of its own joins a neighbour. Nothing is left out: the module throws if
// anything would be. Each passage is then read back against the text, character by character, which proves that
// nothing is lost, repeated or changed. The only characters a passage may add are the guillemets grouping sets where it
// cuts a quotation, with their narrow no-break space, recorded as its `opens` and `closes`.

import { normalizeTitle, wikisource } from "../../lib/sources/wikisource.mjs";
import { BREAK, carriedSections, groupSection, roman } from "./madame-bovary.mjs";
import { MARK, applyErrata, checkErrata, paragraphOf, withAbbreviations } from "./les-dieux-ont-soif.mjs";
import { joinSplit, kindOf, readMarked, styleMarks, withoutHidden } from "./les-confessions.mjs";

const ID = "histoire-de-ma-vie";
const TITLE = "Histoire de ma vie";
const { checkQuality, pageLinks, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

/** The root page, whose table lists the parts, their chapters, the Conclusion and the Appendice: [title, pinned revid]. */
const ROOT = ["Histoire de ma vie (Sand, Calmann-Levy 1855)", 16006438];
/** How many chapters each part has, and its label. */
const PARTS = [
  ["Première partie", 14],
  ["Deuxième partie", 16],
  ["Troisième partie", 14],
  ["Quatrième partie", 15],
  ["Cinquième partie", 13],
];
/** The chapter pages and the Conclusion, in order: [subpage, pinned revid]. */
export const PAGES = [
  ["1/01", 15881719], ["1/02", 15881813], ["1/03", 15881812], ["1/04", 15881809], ["1/05", 15881808], ["1/06", 15881807], ["1/07", 15881806],
  ["1/08", 15881805], ["1/09", 15881801], ["1/10", 15881800], ["1/11", 15879677], ["1/12", 15879680], ["1/13", 15879683], ["1/14", 15879685],
  ["2/01", 15878082], ["2/02", 15878090], ["2/03", 15878099], ["2/04", 15899889], ["2/05", 15881798], ["2/06", 15879711], ["2/07", 15879713],
  ["2/08", 15879714], ["2/09", 15879715], ["2/10", 15879719], ["2/11", 15879721], ["2/12", 15879724], ["2/13", 15879726], ["2/14", 15879728],
  ["2/15", 15879741], ["2/16", 15879744],
  ["3/01", 15879792], ["3/02", 15879795], ["3/03", 15879797], ["3/04", 15879801], ["3/05", 15879850], ["3/06", 15879862], ["3/07", 15881754],
  ["3/08", 15881790], ["3/09", 15880346], ["3/10", 15880351], ["3/11", 15880355], ["3/12", 15880358], ["3/13", 15880364], ["3/14", 15880366],
  ["4/01", 15880386], ["4/02", 15880389], ["4/03", 15880393], ["4/04", 15880398], ["4/05", 15880403], ["4/06", 15880409], ["4/07", 15880412],
  ["4/08", 15880420], ["4/09", 15881758], ["4/10", 15881764], ["4/11", 15880487], ["4/12", 15880490], ["4/13", 15880494], ["4/14", 15880499],
  ["4/15", 15880504],
  ["5/01", 15880520], ["5/02", 15880521], ["5/03", 15880522], ["5/04", 15880524], ["5/05", 15881622], ["5/06", 15881625], ["5/07", 15880546],
  ["5/08", 15880544], ["5/09", 15880543], ["5/10", 15880542], ["5/11", 15880539], ["5/12", 15880538], ["5/13", 15880537],
  ["Conclusion", 15879940],
];
/** The pages the root's table lists, in order: each part's title page, its chapters, then the Conclusion and Appendice. */
const LISTED = PARTS.flatMap(([, chapters], p) => [`${p + 1}`, ...Array.from({ length: chapters }, (_, c) => `${p + 1}/${String(c + 1).padStart(2, "0")}`)]).concat(["Conclusion", "Appendice"]);
/** The SHA-256 of the pages' headings and blocks as read, before the errata (see readMarked). */
const PARAGRAPHS_SHA256 = "cd0133bf08b84a5c63d6ccad384de29bad37d9abd18aee624494bbf6d788255a";

/** The four volumes of the print, the books, by the first chapter page of each. */
const VOLUMES = [
  ["Tome premier", "1/01"],
  ["Tome deuxième", "2/05"],
  ["Tome troisième", "3/08"],
  ["Tome quatrième", "4/10"],
];

/** The print's misprints the transcription corrects, each [print, correction, times], with the volume and scan page. */
export const MISPRINTS = [
  ["quil", "qu’il", 1], // 1/102
  ["eu", "eut", 1], // 4/139: "Balzac eut"
  ["exdemlaire", "exemplaire", 1], // 4/157
  ["s’allong", "s’allongeait", 1], // 4/165: the word cut short at the page's foot
];

/**
 * The transcription's departures from the print, each [section, its text, the print's, volume/scan page], found by
 * reading the page images and put right here. The text is as the rendering gives it (plain spaces, typographic
 * apostrophes).
 */
export const ERRATA = [
  // The decree of 1766 Sand quotes, which the transcription gives in another source's words.
  ["Première partie, chapitre II", "comte de Saxe, maréchal-général des camps et armées de France, avait été", "comte de Saxe, maréchal général des camps et armées de France, avait été", "1/45"],
  ["Première partie, chapitre II", "le Sieur de Montglas", "le sieur de Montglas", "1/45"],
  ["Première partie, chapitre II", "fille de Sieur la Rivière", "fille du sieur la Rivière", "1/45"],
  ["Première partie, chapitre II", "présenta requête à la cour, à l’effet", "présenta requête à la cour à l’effet", "1/46"],
  ["Première partie, chapitre II", "ledit état et possessions d’icelui", "ledit état et possession d’icelui", "1/46"],
  ["Première partie, chapitre II", "Saint-Gervais et Saint-Protais", "Saint-Gervais-et-Saint-Protais", "1/46"],
  ["Première partie, chapitre II", "à la date de 19 octobre 1748 ; ledit extrait contenant Marie-Aurore", "à la date du 19 octobre 1748, ledit extrait contenant : Marie-Aurore", "1/46"],
  ["Première partie, chapitre II", "Colbert, Marquis de Sourdis", "Colbert, marquis de Sourdis", "1/46"],
  ["Première partie, chapitre II", "il sera, après le nom", "il sera après le nom", "1/46"],
  ["Première partie, chapitre II", "maréchal-général des camps et armées de France, et de Marie Rinteau", "maréchal général des camps et armées de France, et de Marie Rinteau", "1/46"],
  // The print opens the words of the decree inside the jurisprudence it quotes and closes both with one mark: read as
  // one quotation, without the inner mark the print never closes.
  ["Première partie, chapitre II", "la déclara « en possession", "la déclara en possession", "1/46"],
  ["Deuxième partie, chapitre VI", "pour le haïr. Il m’a fort ennuyé", "pour le haïr. « Il m’a fort ennuyé", "2/43"],
  // The » that opens a line of the print to carry a quotation on, which the transcription keeps inside a paragraph.
  ["Deuxième partie, chapitre IX", "premières. » Les héritiers", "premières. Les héritiers", "2/122"],
  // A quotation the print leaves unopened (the dying nun's words), opened where they begin.
  ["Troisième partie, chapitre III", "Pauvre Dupin, dit-elle", "« Pauvre Dupin, dit-elle", "2/368"],
  ["Première partie, chapitre II", "fit d’elle la Dauphine, fille", "fit d’elle la dauphine, fille", "1/47"],
  ["Première partie, chapitre II", "en regard de Mademoiselle de Saxe", "en regard de mademoiselle de Saxe", "1/54"],
  ["Première partie, chapitre III", "me payer ! Tu ne veux pas", "me payer ! tu ne veux pas", "1/72"],
  ["Première partie, chapitre III", "reconnaissant ! Tu veux être quitte", "reconnaissant ! tu veux être quitte", "1/72"],
  ["Première partie, chapitre III", "au lit. Et tu seras bien obligé", "au lit et tu seras bien obligé", "1/72"],
  ["Première partie, chapitre III", "ce qu’elle m’en dit. Mais n’anticipons", "ce qu’elle m’en dit : mais n’anticipons", "1/81"],
  ["Première partie, chapitre V", "enfant de la Terreur", "enfant de la terreur", "1/152"],
  ["Première partie, chapitre V", "en puriste Berrichon", "en puriste berrichon", "1/152"],
  ["Première partie, chapitre V", "La République était moralement morte", "La république était moralement morte", "1/153"],
  ["Première partie, chapitre V", "tant à la République qu’à ma grand’mère", "tant à la république qu’à ma grand’mère", "1/154"],
  ["Première partie, chapitre V", "à partir de la Révolution, son revenu", "à partir de la révolution, son revenu", "1/154"],
  ["Première partie, chapitre V", "l’École des Pères", "l’École des pères", "1/175"],
  ["Première partie, chapitre VII", "le procès de la Montagne", "le procès de la montagne", "1/212"],
  ["Première partie, chapitre IX", "propreté parfaite. Nous l’avons visité", "propreté parfaite, nous l’avons visité", "1/280"],
  ["Première partie, chapitre XII", "d’Auvergne ! Il était avec le général", "d’Auvergne ! il était avec le général", "1/341"],
  ["Cinquième partie, chapitre III", "Les Italiens ont, ou avaient", "Les italiens ont, ou avaient", "4/209"],
  ["Quatrième partie, chapitre II", "c’est à-dire qu’elle voulut", "c’est-à-dire qu’elle voulut", "3/250"],
  ["Première partie, chapitre I", "c’est à dire qu’il vendit", "c’est-à-dire qu’il vendit", "1/26"],
  ["Quatrième partie, chapitre IX", "c’est-à dire au 24 juin", "c’est-à-dire au 24 juin", "3/447"], // broken at a line's end
  ["Cinquième partie, chapitre X", "c’est à-dire réelle", "c’est-à-dire réelle", "4/391"],
  ["Cinquième partie, chapitre II", "égoïsmes complètement barbares", "égoïsmes complétement barbares", "4/180"],
];

/** The opening words of the epigraph the root page sets over the first part. */
const EPIGRAPH = "Charité envers les autres";
/** The class of the summary the print sets under each chapter's number, marked so that it is left out. */
const SUMMARY = MARK.DIRECTION;
/** The rules the print sets between two parts of a chapter (a letter and the narrative after it). */
const RULES = [
  "clear:both;margin:2em auto ;border-top-width:1px;border-top-style:solid;width:8em;height:0;page-break-before:avoid",
  "clear:both;margin:2em auto ;border-top-width:1px;border-top-style:solid;width:4em;height:0;page-break-before:avoid",
  "clear:both;margin:2em auto ;border-top-width:1px;border-top-style:solid;width:2em;height:0;page-break-before:avoid",
];
/** The chapter whose one-line summary the transcription sets as its heading, in place of its number. */
const TITLED = new Map([["1/06", "Le Maréchal de Saxe."]]);
/** The chapters whose summary the transcription centres, where the others hang it. */
const CENTRED_SUMMARIES = ["1/14", "3/14", "5/04"];
/**
 * The pages whose range of scan pages runs on into the next chapter, which the next page holds whole, by the opening
 * words of that chapter's summary: the page stops there.
 */
const OVERLAPS = [["5/06", "Je reprends mon récit."]];
/**
 * The paragraphs the transcription runs together with a line break after the points or dots that mark words left out
 * of a letter Sand quotes, by their opening words: two paragraphs (SPLIT), or one whose row of dots ends it (RUN_ON).
 */
const SPLIT = ["J’ignore le sort de ma demande au premier consul", "« Les défenseurs des chrétiens tombèrent"];
const RUN_ON = ["« Tu me demandes si je versifie encore."];
/**
 * "Très" as the print sets it, with a hyphen before the word it qualifies ("très-vide", "très-excellentes"), where the
 * transcription drops it nearly everywhere: not before a preposition or in a set phrase (très en face, très à court,
 * très au-dessous, très collet monté), where the print leaves it apart, nor in the two places the scans' text layer reads
 * it so (très bruyamment, très bonne promenade).
 */
const TRES = /\btrès (?!en\b|à\b|au-|collet\b|bruyamment\b|bonne promenade\b)(\p{L})/gu;
/** How many "très" the transcription sets apart that are given their hyphen. */
const TRES_HYPHENED = 662;
/** The line the print sets at the end of a part or a volume ("FIN DE LA DEUXIÈME PARTIE", "FIN DU DEUXIÈME VOLUME"). */
const CLOSING_LINE = /^FIN (?:DE LA \p{Lu}+ PARTIE|DU \p{Lu}+ VOLUME)\.?$/u;
/** How many such lines the chapters end on. */
const CLOSINGS = 4;
/** How many paragraphs the transcription parts in two at a page's turn (joinSplit). */
const JOINED = 0;
/** The paragraphs of a letter that carry its quotation on with no mark of their own, by their opening words. */
const CONTINUES = ["J’ai grand besoin de me reposer après trois bals"];
/** How many quotations settleQuotations closes before narration, opens again, and closes at a scene's end. */
const CLOSED = 44;
const RESUMED = 13;
const ENDED = 0;
/** How many paragraphs and lines reopen with « a quotation the one before leaves open. */
const REOPENED = 89;

/** The section label of a chapter page ("Première partie, chapitre I"), or "Conclusion". */
function labelOf(page) {
  if (page === "Conclusion") return "Conclusion";
  const [part, chapter] = page.split("/").map(Number);
  return `${PARTS[part - 1][0]}, chapitre ${roman(chapter)}`;
}

/** The root page and the chapter pages, rendered, after checking the table and the scan pages' quality. */
async function load(helpers) {
  const [root, ...chapters] = await wsRenderedPages(helpers, [[ROOT[1], ROOT[0]], ...PAGES.map(([page, revid]) => [revid, `${ROOT[0]}/${page}`])]);
  const listed = pageLinks(root.html).map(({ title }) => title);
  const wanted = LISTED.map((page) => normalizeTitle(`${ROOT[0]}/${page}`));
  if (listed.join("|") !== wanted.join("|")) throw new Error(`${ID}: the table of "${ROOT[0]}" lists ${listed.join(", ")}`);
  await checkQuality(helpers, [...new Set(chapters.flatMap((page) => scanPages(page.html)))], { what: ID, name: `${ID}-quality` });
  return { root, chapters };
}

/** The chapter pages' headings and blocks as read (readMarked). */
export const readPages = (chapters) =>
  readMarked(chapters, {
    id: ID,
    names: PAGES.map(([page]) => page),
    styles: styleMarks,
    classes: new Map([["alineanegatif", SUMMARY]]),
    rules: RULES,
    prepare: withoutHidden,
    misprints: MISPRINTS,
    sha256: PARAGRAPHS_SHA256,
  });

/** The epigraph's lines, from the root page. */
export function epigraphOf(root) {
  const found = renderedText(root.html).paragraphs.filter((paragraph) => typeof paragraph === "string" && paragraph.startsWith(EPIGRAPH));
  if (found.length !== 1) throw new Error(`${ID}: the epigraph is found ${found.length} times on the root page`);
  return found[0];
}

/** The chapters as sections [{ label, book, paragraphs }], their errata applied, with their quotations carried. */
export function rawSections({ root, chapters }) {
  const read = readPages(chapters);
  const applied = new Set();
  const joins = { count: 0 };
  const runOn = new Set();
  const closings = [];
  const tres = { count: 0 };
  let book = null;
  const sections = read.map(({ headings: pageHeadings, blocks }, p) => {
    let headings = pageHeadings;
    const [page] = PAGES[p];
    const label = labelOf(page);
    book = VOLUMES.find(([, first]) => first === page)?.[0] ?? book;
    let kept = blocks.filter(({ mark }) => mark !== MARK.SPACE && mark !== MARK.PAD);
    const overlap = OVERLAPS.find(([name]) => name === page);
    if (overlap) {
      // The page runs on into the next chapter, which the next page holds whole: it stops at that chapter's summary.
      const at = kept.findIndex(({ mark, text }) => mark === SUMMARY && text.startsWith(overlap[1]));
      if (at < 0 || headings.length !== 2) throw new Error(`${ID}: ${page} does not run on into the next chapter`);
      const next = read[p + 1].blocks.find(({ mark }) => mark === SUMMARY);
      if (!next?.text.startsWith(overlap[1])) throw new Error(`${ID}: the page after ${page} does not open on the chapter it runs into`);
      kept = kept.slice(0, at);
      headings = headings.slice(0, 1);
    }
    if (page === "Conclusion") {
      if (headings.length || kept[0]?.mark !== MARK.CENTRE || kept[0].text !== "CONCLUSION") throw new Error(`${ID}: the Conclusion does not open on its heading`);
      kept.shift();
    } else if (TITLED.has(page)) {
      // A chapter whose one-line summary the transcription sets as its heading, in place of its number.
      if (headings.length !== 1 || headings[0].title !== TITLED.get(page)) throw new Error(`${ID}: ${page} is headed ${JSON.stringify(headings)}`);
    } else {
      const chapter = Number(page.split("/")[1]);
      if (headings.length !== 1 || headings[0].title !== roman(chapter)) throw new Error(`${ID}: ${page} is headed ${JSON.stringify(headings)}`);
      const summary = CENTRED_SUMMARIES.includes(page) ? MARK.CENTRE : SUMMARY;
      if (kept[0]?.mark !== summary) throw new Error(`${ID}: ${page} has no summary under its number`);
      kept.shift();
    }
    if (kept.some(({ mark }) => mark === SUMMARY)) throw new Error(`${ID}: a second summary in ${page}`);
    applyErrata(kept, ERRATA, { id: ID, section: label, met: applied });
    for (const block of kept) block.text = block.text.replace(TRES, (match, letter) => ((tres.count += 1), `très-${letter}`));
    const paragraphs = [];
    if (p === 0) paragraphs.push(paragraphOf(epigraphOf(root), "verse", null));
    // The paragraphs the transcription breaks after the dots or the points of suspension that mark words left out of a
    // letter Sand quotes: one paragraph each, the break a space.
    kept = kept.flatMap((block) => {
      if (block.mark !== null || !block.text.includes("\n")) return [block];
      const joined = RUN_ON.find((words) => block.text.startsWith(words));
      const split = SPLIT.find((words) => block.text.startsWith(words));
      if (!joined && !split) throw new Error(`${ID}: lines with no layout of their own in ${page}: "${block.text.slice(0, 60)}"`);
      runOn.add(joined ?? split);
      return joined ? [{ ...block, text: block.text.replace(/\n/g, " ") }] : block.text.split("\n").map((text) => ({ ...block, text }));
    });
    for (const block of joinSplit(kept, joins)) {
      if (block.mark === MARK.RULE) {
        if (!paragraphs.length || paragraphs.at(-1) === BREAK) throw new Error(`${ID}: a rule opens a scene in ${page}`);
        // A rule under a heading the print sets over letters ("AN XI", "LETTRES DE 1794") parts the heading from them:
        // the scene breaks before the heading, which opens the scene of the letters.
        const scene = paragraphs.slice(paragraphs.lastIndexOf(BREAK) + 1);
        if (scene.every(({ kind }) => kind === "lines")) continue;
        let at = paragraphs.length;
        while (paragraphs[at - 1]?.kind === "lines" && !/[.!?…»)]$/.test(paragraphs[at - 1].text)) at -= 1;
        paragraphs.splice(at, 0, BREAK);
        continue;
      }
      if (block.mark === MARK.CENTRE && CLOSING_LINE.test(block.text)) {
        closings.push(block.text);
        continue;
      }
      const previous = paragraphs.at(-1) === BREAK ? null : paragraphs.at(-1);
      paragraphs.push(paragraphOf(block.text, kindOf(block), previous));
    }
    if (paragraphs.at(-1) === BREAK) paragraphs.pop();
    return { label, book, paragraphs };
  });
  checkErrata(ERRATA, applied, ID);
  if (tres.count !== TRES_HYPHENED) throw new Error(`${ID}: ${tres.count} "très" given their hyphen, not ${TRES_HYPHENED}`);
  if (closings.length !== CLOSINGS) throw new Error(`${ID}: ${closings.length} closing lines of parts and volumes, not ${CLOSINGS}: ${closings.join(", ")}`);
  if (runOn.size !== RUN_ON.length + SPLIT.length) throw new Error(`${ID}: a paragraph broken after dots is not found`);
  if (joins.count !== JOINED) throw new Error(`${ID}: ${joins.count} paragraphs rejoined across a page, not ${JOINED}`);
  return sections;
}

/**
 * The sections' quotations settled as the corpus reads them, where the print leaves one open over narration: Sand's
 * print opens a letter or a speech with « and may run it over several paragraphs, set narration between two of its
 * paragraphs, or carry it on after narration with a » that opens a paragraph. Read as carryQuotations in
 * madame-bovary.mjs reads them (a paragraph that opens with «, », or a reply's dash while a quotation is open carries
 * it on): where a paragraph of narration opens while a quotation is still open, the quotation is closed at the end of
 * the paragraph before (a » with its narrow no-break space added, counted in `stats.closed`); where a paragraph opens
 * with a » while none is open, the quotation it carries on is opened again (the » becomes «, counted in
 * `stats.resumed`); and one still open at a scene's or a section's end is closed there (`stats.ended`).
 */
export function settleQuotations(sections, { continues = [] } = {}, stats = { closed: 0, resumed: 0, ended: 0 }) {
  for (const { paragraphs } of sections) {
    let depth = 0;
    let previous = null;
    const close = () => {
      previous.text += "\u202F»";
      depth = 0;
    };
    for (const paragraph of paragraphs) {
      if (paragraph === BREAK) {
        if (depth > 0 && previous) {
          close();
          stats.ended += 1;
        }
        depth = 0;
        previous = null;
        continue;
      }
      if (depth > 0 && previous && paragraph.kind === "prose" && !/^[«»—]/.test(paragraph.text) && !continues.some((words) => paragraph.text.startsWith(words))) {
        close();
        stats.closed += 1;
      }
      if (depth === 0 && paragraph.text.startsWith("»")) {
        paragraph.text = `«${paragraph.text.slice(1)}`;
        stats.resumed += 1;
      }
      for (const line of paragraph.text.split("\n")) {
        for (const [k, ch] of [...line].entries()) {
          if (ch === "«" && !(k === 0 && depth > 0)) depth += 1;
          else if (ch === "»" && !(k === 0 && depth > 0)) depth = Math.max(0, depth - 1);
        }
      }
      previous = paragraph;
    }
    if (depth > 0 && previous) {
      close();
      stats.ended += 1;
    }
  }
  return stats;
}

/** The chapters as sections [{ label, book, paragraphs }], their errata applied, with their quotations carried. */
export function sectionsOf(pages) {
  const sections = rawSections(pages);
  const stats = settleQuotations(sections, { continues: CONTINUES });
  if (stats.closed !== CLOSED || stats.resumed !== RESUMED || stats.ended !== ENDED) {
    throw new Error(`${ID}: quotations closed before narration ${stats.closed}, opened again ${stats.resumed}, closed at a scene's end ${stats.ended}`);
  }
  return carriedSections(sections, { id: ID, reopened: REOPENED, continues: CONTINUES });
}

/** The root page's pinned revid. */
export const ROOT_REVID = ROOT[1];

/** The abbreviations the text uses, in lower case without their full stop: M. (monsieur), MM., Mme, Mlle. */
export const ABBREVIATIONS = ["m", "mm", "mme", "mlle", "mgr", "st"];

/** The units of one volume, from the work's sections. */
function volumeUnits(sections, volume, helpers) {
  const bound = withAbbreviations(helpers, ABBREVIATIONS);
  return sections.filter(({ book }) => book === volume).flatMap(({ label, paragraphs }) => groupSection(paragraphs, bound, { id: ID, section: label }));
}

/** The sections, read once for the four books. */
let readSections = null;

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Story of My Life",
  language: "fr",
  author: "George Sand",
  category: "memoirs-letters",
  yearLabel: "1854–1855",
  description: "Des lettres de son père, l'officier Maurice Dupin, à l'enfance à Nohant auprès de sa grand-mère, au couvent des Anglaises, au mariage et à la vie littéraire à Paris, George Sand raconte sa famille et sa vie jusqu'en 1848.",
  books: VOLUMES.map(([volume]) => ({
    title: volume,
    load: async (helpers) => {
      readSections ??= load(helpers).then(sectionsOf);
      return readSections;
    },
    units: (sections, helpers) => {
      const units = volumeUnits(sections, volume, helpers);
      console.log(`${ID}: ${volume}, ${units.length} passages`);
      return units;
    },
  })),
};
