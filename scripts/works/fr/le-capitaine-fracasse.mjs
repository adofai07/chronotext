// Le Capitaine Fracasse, Théophile Gautier (Revue nationale et étrangère, 1861–1863; Charpentier, 1863).
//
// Source: French Wikisource, "Le Capitaine Fracasse" (ROOT, pinned at revision 16094083), whose table lists the
// foreword's page and the twenty-two chapter pages (PAGES), each pinned to its revision and read as MediaWiki renders
// it (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module
// checks that the table lists those pages, in that order. The pages transclude the scans "Gautier - Le capitaine
// Fracasse, tome 1.djvu" and "tome 2.djvu" (G. Charpentier, Paris, 1889), whose 759 pages taken are all validated
// (checkQuality throws for any page below proofread); the headings and blocks read are pinned by their digest
// (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails loudly.
//
// Edition: G. Charpentier, 1889, two volumes, a printing of the text Charpentier published in 1863 and kept in print
// in Gautier's lifetime and after, the only printing with a complete validated transcription. Project Gutenberg #60746
// (the Charpentier-Fasquelle printing of 1913 with Doré's drawings) served as a second witness.
//
// Checked against the scans: though every page is validated, the transcription was not made from this printing alone.
// Compared word by word and mark by mark with the scans' own text layer (the DjVu's OCR) and with Gutenberg's text, it
// departs from the 1889 print at some 280 places in about 190,000 words, about 1.5 in a thousand: words the print
// does not have or has otherwise ("figurines" for "figulines", "brides" for "guides", "au-dessus" for "au-dessous",
// "compagne" for "campagne", "nous sommes fixés sur le talent" for "nous sommes sur le talent"), numbers and
// agreements ("de chou" for "de choux", "en ruine" for "en ruines"), commas the print has or lacks ("si triste qu'on"
// for "si triste, qu'on"), and spellings of today where the print has its own ("poète" for "poëte", "siège" for
// "siége", "complètement" for "complétement", "Dürer" for "Durer"). Every place where the two witnesses agree against
// the transcription is put right here (ERRATA), each with its scan page, and so are a few the text layer alone shows,
// read on the scans; each of the fifteen such places read on the scans had the witnesses' reading. Four pages read whole on the
// scans after the errata (tome 1, pages 57 and 266; tome 2, pages 208 and 301; some 1,100 words) differ from the text
// nowhere. The transcription keeps today's spelling of a few words where neither witness gives the print's (the 1913
// printing has today's too), at most a few dozen places.
//
// What is taken: Gautier's foreword ("Avant-propos", signed "Th. G." and dated October 1863) and the twenty-two
// chapters, from "Sur le revers d'une de ces collines décharnées" to "puisque vous m'apportez le bonheur.". Left out:
// the book's title over the first chapter, the subtitle "Épilogue." under the last chapter's heading, the table of
// contents, Wikisource's header and footer.
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), since the rendering gives its no-break spaces as
// spaces. Italics go, and the Roman numerals the transcription sets in small capitals are set in capitals ("Louis
// XIII"). The transcription's accents on capitals stay ("À l'exception" where the print sets "A l'exception"), as French
// typography sets them now. The transcription marks the print's misprints it corrects ({{corr}}, which renders the
// correction with the print's reading as its title). A correction of a reading that was French in no period (a turned,
// dropped or added letter, a word that does not agree, a word the print drops) is taken (MISPRINTS: "conrenable",
// "molleusement", "Car ce n'est pas le soleil"); one that changes a spelling or a form the print's day used is not, and
// the print's reading stays (PRINTED: "squammes", "raccolait", "Edgard Poë", "une duché"). The module throws on a
// correction it has not decided.
//
// Lines set apart, as the print sets them: the verse the novel quotes or sings (the drinking song of chapter XVI in its
// three stanzas, Chiquita's motto), the salutations and signatures of the letters (Sigognac's to Pierre, Vallombreuse's
// note), and the foreword's signature and date. A poem's stanzas, which the transcription sets in one paragraph, are
// parted again (stanzas).
//
// Quotations: the print opens an exchange with « and closes it with » after its last reply, and opens each paragraph of
// a letter or a long speech with «, as French did then: such a mark is read as the guillemet de suite that carries the
// quotation on (REOPENED). In places it leaves an exchange open over the narration after it, or opens a new speaker's
// words with « while the last speaker's are still open: the quotation is closed at the end of the paragraph before
// (CLOSE_BEFORE), as the print's marks read in today's typography. Verse quoted inside a speech is followed by the rest
// of the speech, which carries the quotation on (CONTINUES).
//
// Sections: the foreword ("Avant-propos"), then each chapter by its numeral and its title, "Chapitre I. Le château de
// la Misère" to "Chapitre XXII. Le château du Bonheur". The wider space the print leaves between two scenes (one, in
// chapter XI) parts them: no passage runs across it, and the passage after it opens after a hard break
// (`breakBefore`), which no merge crosses. The blank lines the transcription sets around verse and the letters part no
// scenes.
//
// Grouping: groupSection from madame-bovary.mjs, chapter by chapter and scene by scene, the sentence rules given the
// abbreviations the text uses (ABBREVIATIONS in les-dieux-ont-soif.mjs: M., MM., Mme, Mlle, St, chap.), so that no
// passage ends on one: groupCut (scripts/lib/sources/long-sentences.mjs) groups as groupProse does after cutting each
// sentence longer than a card at its clauses, after a comma where no ; or : will do, and a fragment too short for a
// passage of its own joins a neighbour. Nothing is left out: the module throws if anything would be. Each passage is
// then read back against the text, character by character, which proves that nothing is lost, repeated or changed.
//
// The reader of these transcriptions (readPages, paragraphsOf with its speakers and cuts, glueSpeeches, stanzas) is
// exported for the other fr.wikisource novels read the same way: mademoiselle-de-maupin and indiana.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { pinned } from "../../lib/sources/wikisource.mjs";
import { ABBREVIATIONS, applyErrata, checkCorrections, checkErrata, decideCorrections, MARK, markedBlocks, paragraphOf, renderedChapters, withAbbreviations } from "./les-dieux-ont-soif.mjs";
import { BREAK, carriedSections, groupSection } from "./madame-bovary.mjs";

const ID = "le-capitaine-fracasse";
const TITLE = "Le Capitaine Fracasse";

// ── The reader of these fr.wikisource novels (shared with the works named in the header) ─────────────────────────

/**
 * The pages' headings and blocks as read: each page's HTML made ready by `prepare(html, page)` where the module needs
 * it, its marked corrections decided (decideCorrections, against `misprints` and `printed`), and its blocks
 * marked (markedBlocks, with `styles`, `classes` and `rules`), the whole checked against its pinned digest (`sha256`,
 * textSha256 of [[headings, blocks], …]).
 */
export function readPages(pages, { id, names, styles, classes = new Map(), rules = [], misprints = [], printed = [], prepare = (html) => html, sha256 }) {
  if (pages.length !== names.length) throw new Error(`${id}: ${pages.length} pages, not ${names.length}`);
  const met = new Map();
  const read = pages.map((page, p) => {
    const html = decideCorrections(prepare(page.html, names[p]), { id, page: names[p], misprints, printed, met });
    return markedBlocks(html, { id, page: names[p], styles, classes, rules });
  });
  checkCorrections({ id, misprints, printed, met });
  pinned(read.map(({ headings, blocks }) => [headings.map(({ title }) => title), blocks]), sha256, `${id}: the Wikisource pages`);
  return read;
}

/**
 * A section's blocks as groupSection's paragraphs: each block of prose a paragraph of prose, a stanza (POEM) verse, and
 * a line the print sets apart (RIGHT, LEFT, CENTRE: a letter's salutation, signature or date) lines of their own; a
 * speaker's name the print sets over a speech (SPEAKER, with any stage direction after it) opens the speech's
 * paragraph, on a line of its own (`speaker`, its length, for glueSpeeches). The print's blank lines (SPACE) part two
 * scenes (BREAK), but those next to a block set apart (around verse, a letter's lines or a speech), those at the
 * section's start or end, and those `quiet` names ([section, the opening words of the block after the blank], each
 * met once: the blanks around a letter set as prose), which part none. `splits`, [section, words], parts a paragraph
 * of prose before the words given, the two halves joined by a space as the one paragraph was: a sentence longer than a
 * card that grouping cannot cut, its only clauses being inside a pair of dashes, is cut there (each met once, in
 * `met`). Returns the paragraphs.
 */
export function paragraphsOf(blocks, { id, section, quiet = [], splits = [], met }) {
  const rest = [];
  for (const block of blocks) {
    if (block.mark === MARK.PAD || block.mark === MARK.RULE) continue;
    const split = block.mark === null && splits.find(([where, words]) => where === section && block.text.includes(` ${words}`));
    if (!split) {
      rest.push(block);
      continue;
    }
    if (met.has(split) || block.text.split(` ${split[1]}`).length !== 2) throw new Error(`${id}: the cut before "${split[1]}" is not found once in ${section}`);
    met.add(split);
    const at = block.text.indexOf(` ${split[1]}`);
    rest.push({ mark: null, text: block.text.slice(0, at) }, { mark: null, text: block.text.slice(at + 1), runOn: true });
  }
  while (rest[0]?.mark === MARK.SPACE) rest.shift();
  while (rest.at(-1)?.mark === MARK.SPACE) rest.pop();
  const paragraphs = [];
  let speaker = null;
  for (const [b, { mark, text }] of rest.entries()) {
    if (mark === MARK.SPACE) {
      const before = rest[b - 1];
      const after = rest[b + 1];
      if (before.mark !== null || after.mark !== null) continue;
      const blank = quiet.find(([where, words]) => where === section && after.text.startsWith(words));
      if (blank) {
        if (met.has(blank)) throw new Error(`${id}: the blank before "${blank[1]}" is met twice in ${section}`);
        met.add(blank);
        continue;
      }
      if (paragraphs.at(-1) === BREAK) throw new Error(`${id}: two breaks in a row in ${section}`);
      paragraphs.push(BREAK);
      continue;
    }
    if (mark === MARK.SPEAKER) {
      if (speaker !== null || text.includes("\n")) throw new Error(`${id}: a speaker's name "${text}" in ${section} heads no speech`);
      speaker = frenchSpacing(text);
      continue;
    }
    const kind = mark === null ? "prose" : mark === MARK.POEM ? "verse" : [MARK.RIGHT, MARK.LEFT, MARK.CENTRE].includes(mark) ? "lines" : null;
    if (!kind) throw new Error(`${id}: a block marked ${mark.codePointAt(0).toString(16)} in ${section}: "${text.slice(0, 60)}"`);
    const previous = paragraphs.at(-1) === BREAK ? null : paragraphs.at(-1);
    const paragraph = paragraphOf(text, kind, previous);
    if (rest[b].runOn) paragraph.before = " ";
    if (speaker !== null) {
      if (kind !== "prose") throw new Error(`${id}: the speech after "${speaker}" in ${section} is not prose`);
      paragraph.text = `${speaker}\n${paragraph.text}`;
      paragraph.before = previous ? "\n" : " ";
      paragraph.speaker = speaker.length;
      speaker = null;
    }
    paragraphs.push(paragraph);
  }
  if (speaker !== null) throw new Error(`${id}: the speaker "${speaker}" ends ${section}`);
  return paragraphs;
}

/**
 * U+2060 WORD JOINER, set in the text grouping reads (`glued`) after a speaker's name, so that no passage ends on the
 * name: groupSection takes it out again (madame-bovary.mjs uses the same mark for the same purpose).
 */
const GLUE = "\u2060";

/**
 * The sections, their quotations carried (carriedSections), with each speech's name glued to its speech in the text
 * grouping reads: the name's line ends on a stop, which would otherwise end a sentence there.
 */
export function glueSpeeches(sections) {
  for (const { paragraphs } of sections) {
    for (const paragraph of paragraphs) {
      if (typeof paragraph !== "object" || !paragraph.speaker) continue;
      const at = paragraph.glued.indexOf("\n");
      if (at !== paragraph.speaker) throw new Error(`the speaker's line "${paragraph.text.slice(0, paragraph.speaker)}" is not where it was`);
      paragraph.glued = `${paragraph.glued.slice(0, at)}${GLUE}${paragraph.glued.slice(at)}`;
    }
  }
  return sections;
}

/**
 * A page's HTML with each stanza of a poem in a paragraph of its own: the transcription sets a poem's stanzas in one
 * paragraph, parted by an empty line (two line breaks), which the rendering would drop.
 */
export function stanzas(html) {
  return html.replace(/(<div[^>]*class="[^"]*\bpoem\b[^"]*"[^>]*>)([\s\S]*?)(<\/div>)/g, (_, open, inner, close) => `${open}${inner.replace(/<br \/>\s*<br \/>\s*/g, "</p><p>")}${close}`);
}

// ── Le Capitaine Fracasse ────────────────────────────────────────────────────────────────────────────────────────

/** The root page, whose table lists the chapter pages: [title, pinned revid]. */
const ROOT = ["Le Capitaine Fracasse", 16094083];
/** The pages, in order: [subpage, pinned revid, the heading it opens with, its label]. */
export const PAGES = [
  ["Avant-propos", 3903736, "AVANT-PROPOS", "Avant-propos"],
  ["Chapitre I", 3920117, "LE CHÂTEAU DE LA MISÈRE", "Chapitre I. Le château de la Misère"],
  ["Chapitre II", 3921279, "LE CHARIOT DE THESPIS", "Chapitre II. Le chariot de Thespis"],
  ["Chapitre III", 3921903, "L’AUBERGE DU SOLEIL BLEU", "Chapitre III. L’auberge du Soleil bleu"],
  ["Chapitre IV", 3921968, "BRIGANDS POUR LES OISEAUX", "Chapitre IV. Brigands pour les oiseaux"],
  ["Chapitre V", 3925889, "CHEZ MONSIEUR LE MARQUIS", "Chapitre V. Chez monsieur le marquis"],
  ["Chapitre VI", 3929958, "EFFET DE NEIGE", "Chapitre VI. Effet de neige"],
  ["Chapitre VII", 3933711, "OÙ LE ROMAN JUSTIFIE SON TITRE", "Chapitre VII. Où le roman justifie son titre"],
  ["Chapitre VIII", 3941956, "LES CHOSES SE COMPLIQUENT", "Chapitre VIII. Les choses se compliquent"],
  ["Chapitre IX", 3942345, "COUPS D’ÉPÉE, COUPS DE BÂTON ET AUTRES AVENTURES.", "Chapitre IX. Coups d’épée, coups de bâton et autres aventures"],
  ["Chapitre X", 3947541, "UNE TÊTE DANS UNE LUCARNE", "Chapitre X. Une tête dans une lucarne"],
  ["Chapitre XI", 3950839, "LE PONT-NEUF", "Chapitre XI. Le Pont-Neuf"],
  ["Chapitre XII", 3951341, "LE RADIS COURONNÉ", "Chapitre XII. Le Radis couronné"],
  ["Chapitre XIII", 3959416, "DOUBLE ATTAQUE", "Chapitre XIII. Double attaque"],
  ["Chapitre XIV", 3960478, "LES DÉLICATESSES DE LAMPOURDE", "Chapitre XIV. Les délicatesses de Lampourde"],
  ["Chapitre XV", 3961517, "MALARTIC À L’ŒUVRE", "Chapitre XV. Malartic à l’œuvre"],
  ["Chapitre XVI", 3962607, "VALLOMBREUSE", "Chapitre XVI. Vallombreuse"],
  ["Chapitre XVII", 3962860, "LA BAGUE D’AMÉTHYSTE", "Chapitre XVII. La bague d’améthyste"],
  ["Chapitre XVIII", 3963796, "EN FAMILLE", "Chapitre XVIII. En famille"],
  ["Chapitre XIX", 3967028, "ORTIES ET TOILES D’ARAIGNÉE", "Chapitre XIX. Orties et toiles d’araignée"],
  ["Chapitre XX", 3968166, "DÉCLARATION D’AMOUR DE CHIQUITA", "Chapitre XX. Déclaration d’amour de Chiquita"],
  ["Chapitre XXI", 3968482, "HYMEN, Ô HYMÉNÉE !", "Chapitre XXI. Hymen, ô hyménée\u202F!"],
  ["Chapitre XXII", 3968537, "LE CHÂTEAU DU BONHEUR", "Chapitre XXII. Le château du Bonheur"],
];
/** The SHA-256 of the pages' headings and blocks as read, before the errata (see readPages). */
const PARAGRAPHS_SHA256 = "8172f502a4aff5b36edbab2911cc8845fae1f9f476c48810e6ca424c42ba2973";

/** The layout styles of the transcluded text: the furniture's and inline ones (""), and the blocks set apart. */
const STYLES = new Map([
  ["width:100%;padding-left:0px;padding-right:0px", ""],
  ["text-align:center;margin-left:25%;margin-right:25%", ""],
  ["text-align:left;float:left;max-width:50%", ""],
  ["text-align:right;float:right;max-width:50%", ""],
  ["clear:both", ""],
  ["margin-bottom:1.5em", ""],
  ["text-transform:uppercase;", ""],
  ["font-weight: bold;", ""],
  ["border-bottom:0 none;", ""],
  ["font-size:90%;", ""],
  ["", ""],
  ["font-size:80%", ""],
  ["font-size:85%", ""],
  ["clear:both;margin:0em auto ;border-top-width:1px;border-top-style:solid;width:8em;height:0;page-break-before:avoid", ""],
  // The verse the print sets in small type, indented or centred (its stanzas are marked by their class, div.poem).
  ["margin-left:7em;font-size:90%", ""],
  ["font-size:90%;margin-left:7em", ""],
  ["font-isze:90%;margin-left:7em", ""],
  ["font-size:85%;margin-left:6em", ""],
  ["margin-left:5em;font-size:85%", ""],
  ["display:table; position:relative; margin: 0 auto ;", ""],
  ["margin-left:0; ", ""],
  ["display:inline-block;min-width:2em;max-width:2em;", ""],
  // A letter's salutation, its signatures, the date under the foreword.
  ["margin-left:4em;", MARK.LEFT],
  ["text-align:right; margin-right:3em;font-variant:small-caps;", MARK.RIGHT],
  ["float:right; margin:0 10% 0 0;", MARK.RIGHT],
  ["margin-left:4em;font-size:80%;", MARK.RIGHT],
  // The subtitle of the last chapter's heading.
  ["text-align:center;clear:both;", MARK.CENTRE],
]);
/** The rule under the foreword's heading and the book's title. */
const RULES = ["clear:both;margin:0em auto ;border-top-width:1px;border-top-style:solid;width:8em;height:0;page-break-before:avoid"];

/** The print's misprints the transcription corrects, each [print, correction, times], with the scan page. */
export const MISPRINTS = [
  ["conrenable", "convenable", 1], // tome 1, page 10
  ["chenêts", "chenets", 1], // tome 1, page 164
  ["Séraphine", "Sérafine", 1], // tome 1, page 247: the actress is "la Sérafine" everywhere else
  ["quoi, qu’il", "quoiqu’il", 1], // tome 1, page 254
  ["molleusement", "moelleusement", 1], // tome 1, page 374: "mol-leusement", a letter dropped
  ["fai", "fait", 1], // tome 2, page 30
  ["fallût", "fallut", 1], // tome 2, page 36: "peu s'en fallut qu'il ne tombât"
  ["parasiies", "parasites", 1], // tome 2, page 76
  ["peur", "pour", 1], // tome 2, page 143: "plus respectueuse pour une reine"
  ["Car", "Car ce", 1], // tome 2, page 181: "— Car ce n'est pas le soleil", the word the print drops
  ["marinesques", "marinesque", 1], // tome 2, page 181: "en style marinesque"
  ["A", "Au", 1], // tome 2, page 195: "Au revoir, mademoiselle"
  ["qui", "que", 1], // tome 2, page 262: "non plus de bruit que si"
  ["symbolisé", "symbolisée", 1], // tome 2, page 325: "la famille qu'elles avaient symbolisée"
  ["ronronant", "ronronnant", 1], // tome 2, page 325
  ["Merci,", "Merci.", 1], // tome 2, page 352: Agostin's last word, before Chiquita's lines
  ["«", "—", 1], // tome 2, page 368: the duke's reply, opened with a dash as every other reply of the exchange
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [
  ["Edgard Poë", "Edgar Poe", 1], // tome 1, page 6: the name as French wrote it then
  ["squammes", "squames", 1], // tome 1, page 10: the period's spelling
  ["callemande", "calmande", 1], // tome 1, page 47: the period's spelling
  ["Silvie", "Sylvie", 1], // tome 1, page 322: the print spells the part both ways
  ["raccolait", "racolait", 1], // tome 1, page 49: the period's spelling
  ["petillants", "pétillants", 1], // tome 2, page 58: the period's spelling, which the print also sets on page 263
  ["pepin", "pépins", 1], // tome 2, page 114: the print has "pepins" (an erratum below sets the s)
  ["d’une duché", "d’un duché", 1], // tome 2, page 271: "duché", feminine of old
];
/** The transcription's departures from the print, each [section, its text, the print's, scan page]. */
export const ERRATA = [
  ["Chapitre I. Le château de la Misère", "pointes", "pointes,", "tome 1, page 12"],
  ["Chapitre I. Le château de la Misère", "lieu qu’il", "lieu, qu’il", "tome 1, page 15"],
  ["Chapitre I. Le château de la Misère", "géographié", "géographie", "tome 1, page 16"],
  ["Chapitre I. Le château de la Misère", "disparu que", "disparu, que", "tome 1, page 16"],
  ["Chapitre I. Le château de la Misère", "figurines", "figulines", "tome 1, page 18"],
  ["Chapitre I. Le château de la Misère", "montaient", "montait", "tome 1, page 22"],
  ["Chapitre I. Le château de la Misère", "de chou", "de choux", "tome 1, page 23"],
  ["Chapitre I. Le château de la Misère", "chaussures", "chaussure", "tome 1, page 27"],
  ["Chapitre I. Le château de la Misère", "triste qu’on", "triste, qu’on", "tome 1, page 28"],
  ["Chapitre I. Le château de la Misère", "d’Albert Dürer", "d’Albert Durer", "tome 1, page 31"],
  ["Chapitre II. Le chariot de Thespis", "dame et", "dame, et", "tome 1, page 46"],
  ["Chapitre II. Le chariot de Thespis", "petillaient", "pétillaient", "tome 1, page 48"],
  ["Chapitre II. Le chariot de Thespis", "peintre qu’il", "peintre, qu’il", "tome 1, page 54"],
  ["Chapitre II. Le chariot de Thespis", "devant la Sérafina et", "devant la Sérafine et", "tome 1, page 55"],
  ["Chapitre II. Le chariot de Thespis", "aplati", "aplati,", "tome 1, page 56"],
  ["Chapitre II. Le chariot de Thespis", "Léandre pour", "Léandre, pour", "tome 1, page 58"],
  ["Chapitre II. Le chariot de Thespis", "dents, et, s’il", "dents, et s’il", "tome 1, page 59"],
  ["Chapitre II. Le chariot de Thespis", "la Duègne pour", "la duègne pour", "tome 1, page 60"],
  ["Chapitre II. Le chariot de Thespis", "Tyran, qui", "Tyran qui", "tome 1, page 61"],
  ["Chapitre II. Le chariot de Thespis", "réveilla", "éveilla", "tome 1, page 65"],
  ["Chapitre II. Le chariot de Thespis", "piteuse ;", "piteuse,", "tome 1, page 74"],
  ["Chapitre II. Le chariot de Thespis", "pénétrant arôme", "pénétrant arome", "tome 1, page 79"],
  ["Chapitre II. Le chariot de Thespis", "intelligible", "intelligible,", "tome 1, page 79"],
  ["Chapitre II. Le chariot de Thespis", "ville ni", "ville, ni", "tome 1, page 83"],
  ["Chapitre II. Le chariot de Thespis", "brides", "guides", "tome 1, page 83"],
  ["Chapitre III. L’auberge du Soleil bleu", "Sérafina,", "Sérafina", "tome 1, page 91"],
  ["Chapitre III. L’auberge du Soleil bleu", "de sapin plantés", "de sapins plantés", "tome 1, page 93"],
  ["Chapitre III. L’auberge du Soleil bleu", "vaisselles", "vaisselles,", "tome 1, page 94"],
  ["Chapitre III. L’auberge du Soleil bleu", "une gaine", "une gaîne", "tome 1, page 95"],
  ["Chapitre III. L’auberge du Soleil bleu", "bois tempéraient", "bois, tempéraient", "tome 1, page 95"],
  ["Chapitre III. L’auberge du Soleil bleu", "dégustation", "dégustation,", "tome 1, page 99"],
  ["Chapitre III. L’auberge du Soleil bleu", "opiniâtrément", "opiniâtrement", "tome 1, page 105"],
  ["Chapitre III. L’auberge du Soleil bleu", "Venise", "Venise,", "tome 1, page 105"],
  ["Chapitre III. L’auberge du Soleil bleu", "table lorsque", "table, lorsque", "tome 1, page 106"],
  ["Chapitre III. L’auberge du Soleil bleu", "au-dessus du", "au-dessous du", "tome 1, page 108"],
  ["Chapitre III. L’auberge du Soleil bleu", "Soubrette, qui ne", "Soubrette qui ne", "tome 1, page 111"],
  ["Chapitre IV. Brigands pour les oiseaux", "lumière ni", "lumière, ni", "tome 1, page 123"],
  ["Chapitre IV. Brigands pour les oiseaux", "d’être vivants", "d’êtres vivants", "tome 1, page 124"],
  ["Chapitre IV. Brigands pour les oiseaux", "violente", "violente,", "tome 1, page 129"],
  ["Chapitre IV. Brigands pour les oiseaux", "fantoches,", "fantoches", "tome 1, page 130"],
  ["Chapitre V. Chez monsieur le marquis", "le poète", "le poëte", "tome 1, page 147"],
  ["Chapitre V. Chez monsieur le marquis", "refrognée", "renfrognée", "tome 1, page 149"],
  ["Chapitre V. Chez monsieur le marquis", "laver il", "laver, il", "tome 1, page 159"],
  ["Chapitre V. Chez monsieur le marquis", "comité", "Comite", "tome 1, page 162"],
  ["Chapitre V. Chez monsieur le marquis", "joues, qu’elles", "joues qu’elles", "tome 1, page 166"],
  ["Chapitre V. Chez monsieur le marquis", "que Madame", "que madame", "tome 1, page 170"],
  ["Chapitre V. Chez monsieur le marquis", "sa gaine", "sa gaîne", "tome 1, page 189"],
  ["Chapitre V. Chez monsieur le marquis", "garder le", "garder les", "tome 1, page 189"],
  ["Chapitre V. Chez monsieur le marquis", "Raminagrobis", "Rominagrobis", "tome 1, page 192"],
  ["Chapitre V. Chez monsieur le marquis", "crâne que", "crâne, que", "tome 1, page 192"],
  ["Chapitre V. Chez monsieur le marquis", "Sigognac, qui", "Sigognac qui", "tome 1, page 198"],
  ["Chapitre V. Chez monsieur le marquis", "étrange que", "étrange, que", "tome 1, page 200"],
  ["Chapitre VI. Effet de neige", "longue que", "longue, que", "tome 1, page 211"],
  ["Chapitre VI. Effet de neige", "nutations des", "nutations de", "tome 1, page 212"],
  ["Chapitre VI. Effet de neige", "violente", "violente,", "tome 1, page 225"],
  ["Chapitre VI. Effet de neige", "choir tant", "choir, tant", "tome 1, page 230"],
  ["Chapitre VI. Effet de neige", "du cortège.", "du cortége.", "tome 1, page 233"],
  ["Chapitre VI. Effet de neige", "gravelle", "gravelle,", "tome 1, page 233"],
  ["Chapitre VI. Effet de neige", "de buter", "de butter", "tome 1, page 235"],
  ["Chapitre VI. Effet de neige", "et courut à ces", "et courut sus à ces", "tome 1, page 240"],
  ["Chapitre VII. Où le roman justifie son titre", "Matamore j’en", "Matamore, j’en", "tome 1, page 244"],
  ["Chapitre VII. Où le roman justifie son titre", "comédiens, qu’il", "comédiens qu’il", "tome 1, page 248"],
  ["Chapitre VII. Où le roman justifie son titre", "s’abattit", "s’abattit,", "tome 1, page 256"],
  ["Chapitre VII. Où le roman justifie son titre", "et, lançant", "et lançant", "tome 1, page 256"],
  ["Chapitre VII. Où le roman justifie son titre", "délire", "délire,", "tome 1, page 259"],
  ["Chapitre VII. Où le roman justifie son titre", "pétille", "petille", "tome 1, page 263"],
  ["Chapitre VII. Où le roman justifie son titre", "compagne", "campagne", "tome 1, page 266"],
  ["Chapitre VII. Où le roman justifie son titre", "Chiquita, qui avait", "Chiquita qui avait", "tome 1, page 269"],
  ["Chapitre VII. Où le roman justifie son titre", "Chiquita, qui ne", "Chiquita qui ne", "tome 1, page 271"],
  ["Chapitre VII. Où le roman justifie son titre", "Chiquita, qui n’était", "Chiquita qui n’était", "tome 1, page 272"],
  ["Chapitre VII. Où le roman justifie son titre", "matin à", "matin, à", "tome 1, page 272"],
  ["Chapitre VII. Où le roman justifie son titre", "ferme, sous", "ferme sous", "tome 1, page 273"],
  ["Chapitre VII. Où le roman justifie son titre", "comique intitulée", "comique, intitulée", "tome 1, page 275"],
  ["Chapitre VII. Où le roman justifie son titre", "de pied rapides", "de pieds rapides", "tome 1, page 280"],
  ["Chapitre VIII. Les choses se compliquent", "dépenses", "dépense", "tome 1, page 285"],
  ["Chapitre VIII. Les choses se compliquent", "avant misogyne,", "avant, misogyne,", "tome 1, page 289"],
  ["Chapitre VIII. Les choses se compliquent", "Malpeste,", "Malpeste !", "tome 1, page 290"],
  ["Chapitre VIII. Les choses se compliquent", "aurore", "Aurore", "tome 1, page 291"],
  ["Chapitre VIII. Les choses se compliquent", "Isabelle ni", "Isabelle, ni", "tome 1, page 293"],
  ["Chapitre VIII. Les choses se compliquent", "en coupe", "en coupes", "tome 1, page 297"],
  ["Chapitre VIII. Les choses se compliquent", "pouce à", "pouce, à", "tome 1, page 298"],
  ["Chapitre VIII. Les choses se compliquent", "consonance", "consonnance", "tome 1, page 298"],
  ["Chapitre VIII. Les choses se compliquent", "en ruine", "en ruines", "tome 1, page 300"],
  ["Chapitre VIII. Les choses se compliquent", "Doralices", "Doralices,", "tome 1, page 301"],
  ["Chapitre VIII. Les choses se compliquent", "passants", "passants,", "tome 1, page 301"],
  ["Chapitre VIII. Les choses se compliquent", "la Soubrette qu’il", "la soubrette qu’il", "tome 1, page 304"],
  ["Chapitre VIII. Les choses se compliquent", "Sigognac, peu", "Sigognac peu", "tome 1, page 307"],
  ["Chapitre VIII. Les choses se compliquent", "sentît", "sentit", "tome 1, page 317"],
  ["Chapitre VIII. Les choses se compliquent", "Sigognac prît", "Sigognac prit", "tome 1, page 318"],
  ["Chapitre VIII. Les choses se compliquent", "lune rendaient", "lune, rendaient", "tome 1, page 319"],
  ["Chapitre VIII. Les choses se compliquent", "outrageux et provocant", "outrageux et provoquant", "tome 1, page 323"],
  ["Chapitre VIII. Les choses se compliquent", "Blazius, qui jouait", "Blazius qui jouait", "tome 1, page 327"],
  ["Chapitre VIII. Les choses se compliquent", "sommes fixés sur le talent", "sommes sur le talent", "tome 1, page 328"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "aux guets", "aux guet", "tome 1, page 333"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "assenait", "assénait", "tome 1, page 334"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "embarrassé", "embarrassée", "tome 1, page 336"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "hémorrhagies", "hémorragies", "tome 1, page 338"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "tempêtueuses", "tempétueuses", "tome 1, page 338"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "de plat d’épée,", "de plats d’épée,", "tome 1, page 344"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "au baron", "au Baron", "tome 1, page 346"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "conversion", "conversation", "tome 1, page 346"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "Entrer", "entrer", "tome 1, page 351"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "les Matamore", "les Matamores", "tome 1, page 355"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "laquais, qui", "laquais qui", "tome 1, page 355"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "France, de", "France de", "tome 1, page 357"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "légués", "léguées", "tome 1, page 360"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "acteur,", "acteur ;", "tome 1, page 363"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "étincelantes. Sérafine", "étincelantes. Sérafina", "tome 1, page 364"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "nez un", "nez, un", "tome 1, page 366"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "assis que", "assis, que", "tome 1, page 371"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "chevaux, qui", "chevaux qui", "tome 1, page 371"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "pavillon, qui", "pavillon qui", "tome 1, page 373"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "tendre et", "tendre, et", "tome 1, page 375"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "Léandre, qui s’était", "Léandre qui s’était", "tome 1, page 377"],
  ["Chapitre IX. Coups d’épée, coups de bâton et autres aventures", "Sigognac, qui,", "Sigognac qui,", "tome 1, page 380"],
  ["Chapitre X. Une tête dans une lucarne", "reconstruit", "reconstruit,", "tome 2, page 26"],
  ["Chapitre X. Une tête dans une lucarne", "», avec", "» avec", "tome 2, page 27"],
  ["Chapitre X. Une tête dans une lucarne", "galant comme", "galant, comme", "tome 2, page 29"],
  ["Chapitre X. Une tête dans une lucarne", "endiablée", "endiablée,", "tome 2, page 37"],
  ["Chapitre X. Une tête dans une lucarne", "excite", "excitent", "tome 2, page 39"],
  ["Chapitre X. Une tête dans une lucarne", "s’acheva", "s’acheva,", "tome 2, page 39"],
  ["Chapitre X. Une tête dans une lucarne", "Soubrette,", "Soubrette", "tome 2, page 43"],
  ["Chapitre X. Une tête dans une lucarne", "Hélas !", "« Hélas !", "tome 2, page 44"],
  ["Chapitre X. Une tête dans une lucarne", "Bilot, qui n’était", "Bilot qui n’était", "tome 2, page 45"],
  ["Chapitre X. Une tête dans une lucarne", "Oh ! non,", "Oh non,", "tome 2, page 49"],
  ["Chapitre XI. Le Pont-Neuf", "Hérode, plus", "Hérode plus", "tome 2, page 53"],
  ["Chapitre XI. Le Pont-Neuf", "de mur ou", "de murs ou", "tome 2, page 54"],
  ["Chapitre XI. Le Pont-Neuf", "humbles,", "humbles", "tome 2, page 55"],
  ["Chapitre XI. Le Pont-Neuf", "dessinèrent", "dessina", "tome 2, page 56"],
  ["Chapitre XI. Le Pont-Neuf", "pâtisserie", "pâtisseries", "tome 2, page 58"],
  ["Chapitre XI. Le Pont-Neuf", "endroit ni", "endroit, ni", "tome 2, page 61"],
  ["Chapitre XI. Le Pont-Neuf", "concombre", "concombres", "tome 2, page 65"],
  ["Chapitre XI. Le Pont-Neuf", "quoique à vrai dire", "quoiqu’à vrai dire", "tome 2, page 66"],
  ["Chapitre XI. Le Pont-Neuf", "désertes,", "désertes", "tome 2, page 67"],
  ["Chapitre XI. Le Pont-Neuf", "éteignit la", "éteignit sa", "tome 2, page 69"],
  ["Chapitre XI. Le Pont-Neuf", "L’ombre qui", "L’ombre que", "tome 2, page 69"],
  ["Chapitre XI. Le Pont-Neuf", "triomphante que", "triomphante, que", "tome 2, page 71"],
  ["Chapitre XI. Le Pont-Neuf", "Pont-Neuf étant", "Pont-neuf étant", "tome 2, page 72"],
  ["Chapitre XI. Le Pont-Neuf", "une tour", "une cour", "tome 2, page 76"],
  ["Chapitre XI. Le Pont-Neuf", "Médéric", "Méderic", "tome 2, page 78"],
  ["Chapitre XI. Le Pont-Neuf", "accrêté", "accrété", "tome 2, page 83"],
  ["Chapitre XI. Le Pont-Neuf", "jadis avaient", "jadis avait", "tome 2, page 83"],
  ["Chapitre XI. Le Pont-Neuf", "singe,", "singe", "tome 2, page 85"],
  ["Chapitre XI. Le Pont-Neuf", "cruauté", "cruauté,", "tome 2, page 89"],
  ["Chapitre XI. Le Pont-Neuf", "— Humph", "« Humph", "tome 2, page 90"],
  ["Chapitre XI. Le Pont-Neuf", "comme celle de", "comme celles de", "tome 2, page 92"],
  ["Chapitre XI. Le Pont-Neuf", "orgueilleusement,", "orgueilleusement ;", "tome 2, page 93"],
  ["Chapitre XI. Le Pont-Neuf", "à ces pieds", "à ses pieds", "tome 2, page 93"],
  ["Chapitre XI. Le Pont-Neuf", "froids éclairs annonçant", "froids éclairs d’acier annonçant", "tome 2, page 100"],
  ["Chapitre XI. Le Pont-Neuf", "Pont-Neuf, au", "Pont-Neuf au", "tome 2, page 101"],
  ["Chapitre XI. Le Pont-Neuf", "parfois que", "parfois, que", "tome 2, page 102"],
  ["Chapitre XI. Le Pont-Neuf", "Après les", "Après des", "tome 2, page 102"],
  ["Chapitre XII. Le Radis couronné", "araignée", "araignées", "tome 2, page 104"],
  ["Chapitre XII. Le Radis couronné", "vif qu’il", "vif, qu’il", "tome 2, page 104"],
  ["Chapitre XII. Le Radis couronné", "griserai", "griserai,", "tome 2, page 106"],
  ["Chapitre XII. Le Radis couronné", "», dit", "» dit", "tome 2, page 106"],
  ["Chapitre XII. Le Radis couronné", "appuyaient", "appuyaient,", "tome 2, page 108"],
  ["Chapitre XII. Le Radis couronné", "« oui » ; puis", "« oui ; » puis", "tome 2, page 111"],
  ["Chapitre XII. Le Radis couronné", "deux pepin", "deux pepins", "tome 2, page 114"],
  ["Chapitre XII. Le Radis couronné", "mais, bientôt", "mais bientôt", "tome 2, page 117"],
  ["Chapitre XII. Le Radis couronné", "le liège", "le liége", "tome 2, page 118"],
  ["Chapitre XII. Le Radis couronné", "prunelles", "prunelles,", "tome 2, page 121"],
  ["Chapitre XII. Le Radis couronné", "drôlatique", "drolatique", "tome 2, page 122"],
  ["Chapitre XII. Le Radis couronné", "résolûment", "résolument", "tome 2, page 127"],
  ["Chapitre XII. Le Radis couronné", "près que", "près, que", "tome 2, page 127"],
  ["Chapitre XII. Le Radis couronné", "cabaretier, qui", "cabaretier qui", "tome 2, page 128"],
  ["Chapitre XII. Le Radis couronné", "le tic-tac d’une", "le tictac d’une", "tome 2, page 128"],
  ["Chapitre XIII. Double attaque", "brunes,", "brunes ;", "tome 2, page 132"],
  ["Chapitre XIII. Double attaque", "les charmes par", "les charme par", "tome 2, page 136"],
  ["Chapitre XIII. Double attaque", "de brocarts", "de brocart", "tome 2, page 138"],
  ["Chapitre XIII. Double attaque", "huit ou les dix", "huit ou dix", "tome 2, page 141"],
  ["Chapitre XIII. Double attaque", "de charmes", "de charme", "tome 2, page 144"],
  ["Chapitre XIII. Double attaque", "Paris,", "Paris", "tome 2, page 146"],
  ["Chapitre XIII. Double attaque", "fille,", "fille", "tome 2, page 146"],
  ["Chapitre XIII. Double attaque", "s’y opposerait point,", "s’y opposerait pas,", "tome 2, page 146"],
  ["Chapitre XIII. Double attaque", "heure soufflant", "heure, soufflant", "tome 2, page 149"],
  ["Chapitre XIII. Double attaque", "brusque", "brusque,", "tome 2, page 149"],
  ["Chapitre XIII. Double attaque", "dégaîner", "dégainer", "tome 2, page 150"],
  ["Chapitre XIV. Les délicatesses de Lampourde", "j’ai besoin", "j’aie besoin", "tome 2, page 157"],
  ["Chapitre XIV. Les délicatesses de Lampourde", "faire que", "faire, que", "tome 2, page 158"],
  ["Chapitre XIV. Les délicatesses de Lampourde", "faisaient", "faisait", "tome 2, page 160"],
  ["Chapitre XIV. Les délicatesses de Lampourde", "Jacquemin que", "Jacquemin, que", "tome 2, page 161"],
  ["Chapitre XIV. Les délicatesses de Lampourde", "service", "service,", "tome 2, page 161"],
  ["Chapitre XIV. Les délicatesses de Lampourde", "manuel, aucun", "manuel, aucuns", "tome 2, page 162"],
  ["Chapitre XIV. Les délicatesses de Lampourde", "fond que", "fond, que", "tome 2, page 164"],
  ["Chapitre XIV. Les délicatesses de Lampourde", "que Girolamo lui-même", "que Giralomo lui-même", "tome 2, page 164"],
  ["Chapitre XIV. Les délicatesses de Lampourde", "ferme qu’il", "ferme, qu’il", "tome 2, page 164"],
  ["Chapitre XIV. Les délicatesses de Lampourde", "mignardises", "mignardises,", "tome 2, page 169"],
  ["Chapitre XV. Malartic à l’œuvre", "détaillés", "détaillés,", "tome 2, page 175"],
  ["Chapitre XV. Malartic à l’œuvre", "timbre", "timbre,", "tome 2, page 176"],
  ["Chapitre XV. Malartic à l’œuvre", "discours, »", "discours,", "tome 2, page 180"],
  ["Chapitre XV. Malartic à l’œuvre", "froideur ne rebutait.", "froideur ne rebutait. »", "tome 2, page 180"],
  ["Chapitre XV. Malartic à l’œuvre", "chemin il", "chemin, il", "tome 2, page 181"],
  ["Chapitre XV. Malartic à l’œuvre", "au loin croasser", "au coin croasser", "tome 2, page 182"],
  ["Chapitre XV. Malartic à l’œuvre", "blanc et,", "blanc, et,", "tome 2, page 183"],
  ["Chapitre XV. Malartic à l’œuvre", "et, sur", "et sur", "tome 2, page 183"],
  ["Chapitre XV. Malartic à l’œuvre", "ridée,", "ridée", "tome 2, page 183"],
  ["Chapitre XV. Malartic à l’œuvre", "ni chaussures sur", "ni chaussure sur", "tome 2, page 184"],
  ["Chapitre XV. Malartic à l’œuvre", "gauche afin", "gauche, afin", "tome 2, page 186"],
  ["Chapitre XV. Malartic à l’œuvre", "en ses mouvements", "en ces mouvements", "tome 2, page 188"],
  ["Chapitre XV. Malartic à l’œuvre", "jour étaient", "jour, étaient", "tome 2, page 197"],
  ["Chapitre XV. Malartic à l’œuvre", "son siège", "son siége", "tome 2, page 200"],
  ["Chapitre XV. Malartic à l’œuvre", "manoir,", "manoir", "tome 2, page 200"],
  ["Chapitre XV. Malartic à l’œuvre", "complètement", "complétement", "tome 2, page 200"],
  ["Chapitre XVI. Vallombreuse", "démesurés", "démesurés,", "tome 2, page 209"],
  ["Chapitre XVI. Vallombreuse", "Tordgueule, La", "Tordgueule, la", "tome 2, page 211"],
  ["Chapitre XVI. Vallombreuse", "Bringuenarilles, La", "Bringuenarilles, la", "tome 2, page 212"],
  ["Chapitre XVI. Vallombreuse", "; La Râpée", "; la Râpée", "tome 2, page 213"],
  ["Chapitre XVI. Vallombreuse", "Isabelle, qui la", "Isabelle qui la", "tome 2, page 218"],
  ["Chapitre XVI. Vallombreuse", "actrice,", "actrice", "tome 2, page 221"],
  ["Chapitre XVI. Vallombreuse", "assise que", "assise, que", "tome 2, page 223"],
  ["Chapitre XVI. Vallombreuse", "protège", "protége", "tome 2, page 227"],
  ["Chapitre XVI. Vallombreuse", "heure, que", "heure que", "tome 2, page 227"],
  ["Chapitre XVI. Vallombreuse", "car, dans", "car dans", "tome 2, page 232"],
  ["Chapitre XVI. Vallombreuse", "Je vous envoie", "« Je vous envoie", "tome 2, page 232"],
  ["Chapitre XVI. Vallombreuse", "Chiquita, qui lui", "Chiquita qui lui", "tome 2, page 235"],
  ["Chapitre XVI. Vallombreuse", "fenêtre, qu’elle", "fenêtre qu’elle", "tome 2, page 236"],
  ["Chapitre XVI. Vallombreuse", "sur sa", "sur la", "tome 2, page 237"],
  ["Chapitre XVI. Vallombreuse", "fade :", "fade", "tome 2, page 243"],
  ["Chapitre XVI. Vallombreuse", "Et, sans", "Et sans", "tome 2, page 244"],
  ["Chapitre XVII. La bague d’améthyste", "compagnon », dit-il", "compagnon, » dit-il", "tome 2, page 249"],
  ["Chapitre XVII. La bague d’améthyste", "manège", "manége", "tome 2, page 250"],
  ["Chapitre XVII. La bague d’améthyste", "Tordgueule, qui s’avançait", "Tordgueule qui s’avançait", "tome 2, page 251"],
  ["Chapitre XVII. La bague d’améthyste", "tué sans", "tué, sans", "tome 2, page 251"],
  ["Chapitre XVII. La bague d’améthyste", "corps, brisant", "corps brisant", "tome 2, page 252"],
  ["Chapitre XVII. La bague d’améthyste", "venu, avisant", "venu avisant", "tome 2, page 252"],
  ["Chapitre XVII. La bague d’améthyste", "peau, qui", "peau qui", "tome 2, page 253"],
  ["Chapitre XVII. La bague d’améthyste", "d’araignée", "d’araignée,", "tome 2, page 255"],
  ["Chapitre XVII. La bague d’améthyste", "petit, répondit Hérode", "petit, répond Hérode", "tome 2, page 257"],
  ["Chapitre XVII. La bague d’améthyste", "assena", "asséna", "tome 2, page 262"],
  ["Chapitre XVII. La bague d’améthyste", "ablette", "ablettes", "tome 2, page 263"],
  ["Chapitre XVII. La bague d’améthyste", "Sigognac, qui se", "Sigognac qui se", "tome 2, page 264"],
  ["Chapitre XVII. La bague d’améthyste", "l’un et l’autre avec", "l’un de l’autre avec", "tome 2, page 267"],
  ["Chapitre XVII. La bague d’améthyste", "façon qu’ils", "façon, qu’ils", "tome 2, page 271"],
  ["Chapitre XVII. La bague d’améthyste", "bague dont", "bague, dont", "tome 2, page 272"],
  ["Chapitre XVII. La bague d’améthyste", "articulée…,", "articulée…", "tome 2, page 276"],
  ["Chapitre XVII. La bague d’améthyste", "colère", "colère,", "tome 2, page 277"],
  ["Chapitre XVII. La bague d’améthyste", "prince, qui n’était", "prince qui n’était", "tome 2, page 281"],
  ["Chapitre XVII. La bague d’améthyste", "fille qu’il", "fille, qu’il", "tome 2, page 281"],
  ["Chapitre XVII. La bague d’améthyste", "prince, qui maintenant", "prince qui maintenant", "tome 2, page 282"],
  ["Chapitre XVII. La bague d’améthyste", "à balai", "à balais", "tome 2, page 284"],
  ["Chapitre XVII. La bague d’améthyste", "Cependant, comme", "Cependant comme", "tome 2, page 288"],
  ["Chapitre XVII. La bague d’améthyste", "La sève", "La séve", "tome 2, page 288"],
  ["Chapitre XVIII. En famille", "avait retrouvé", "avait trouvé", "tome 2, page 293"],
  ["Chapitre XVIII. En famille", "dents,", "dents", "tome 2, page 294"],
  ["Chapitre XVIII. En famille", "ressuscité !", "ressuscité.", "tome 2, page 296"],
  ["Chapitre XVIII. En famille", "majordome,", "majordome", "tome 2, page 298"],
  ["Chapitre XVIII. En famille", "bonne que", "bonne, que", "tome 2, page 301"],
  ["Chapitre XVIII. En famille", "à sa mère", "à la mère", "tome 2, page 303"],
  ["Chapitre XVIII. En famille", "jouais pour", "jouais, pour", "tome 2, page 314"],
  ["Chapitre XVIII. En famille", "XIII, qui", "XIII qui", "tome 2, page 315"],
  ["Chapitre XVIII. En famille", "beauté non pareille qu’il", "beauté nonpareille, qu’il", "tome 2, page 315"],
  ["Chapitre XVIII. En famille", "Encore,", "Encore", "tome 2, page 316"],
  ["Chapitre XIX. Orties et toiles d’araignée", "désespérances", "désespérances,", "tome 2, page 321"],
  ["Chapitre XIX. Orties et toiles d’araignée", "castel en ruine,", "castel en ruines,", "tome 2, page 322"],
  ["Chapitre XIX. Orties et toiles d’araignée", "rainettes", "reinettes", "tome 2, page 323"],
  ["Chapitre XIX. Orties et toiles d’araignée", "temps, qui,", "temps qui,", "tome 2, page 327"],
  ["Chapitre XIX. Orties et toiles d’araignée", "résonances", "résonnances", "tome 2, page 331"],
  ["Chapitre XIX. Orties et toiles d’araignée", "touchés", "touchées", "tome 2, page 337"],
  ["Chapitre XIX. Orties et toiles d’araignée", "de tigre qu’il était, agneau", "de tigre qu’il était, un agneau", "tome 2, page 339"],
  ["Chapitre XX. Déclaration d’amour de Chiquita", "Grève, où,", "Grève où,", "tome 2, page 343"],
  ["Chapitre XX. Déclaration d’amour de Chiquita", "montagne", "montagnes", "tome 2, page 345"],
  ["Chapitre XX. Déclaration d’amour de Chiquita", "ballote", "ballotte", "tome 2, page 350"],
  ["Chapitre XX. Déclaration d’amour de Chiquita", "arrivée au pied de", "arrivée aux pieds de", "tome 2, page 350"],
  ["Chapitre XX. Déclaration d’amour de Chiquita", "« Ôte-toi", "« Ote-toi", "tome 2, page 351"],
  ["Chapitre XXI. Hymen, ô hyménée\u202F!", "cher baron", "cher Baron", "tome 2, page 362"],
  ["Chapitre XXI. Hymen, ô hyménée\u202F!", "ôtait secrètement une", "ôtait indiscrètement une", "tome 2, page 370"],
  ["Chapitre XXII. Le château du Bonheur", "complètement", "complétement", "tome 2, page 374"],
  ["Chapitre XXII. Le château du Bonheur", "j’ai rien", "j’aie rien", "tome 2, page 375"],
  ["Chapitre XXII. Le château du Bonheur", "château dont", "château, dont", "tome 2, page 375"],
  ["Chapitre XXII. Le château du Bonheur", "condamnées", "condamnées,", "tome 2, page 377"],
  ["Chapitre XXII. Le château du Bonheur", "reconstituer,", "reconstituer", "tome 2, page 378"],
  ["Chapitre XXII. Le château du Bonheur", "moulue", "moulue,", "tome 2, page 379"],
  ["Chapitre XXII. Le château du Bonheur", "Bruyères, près", "Bruyères près", "tome 2, page 382"],
  ["Chapitre XXII. Le château du Bonheur", "accoutumée", "accoutumée,", "tome 2, page 384"],
  ["Chapitre XXII. Le château du Bonheur", "s’il eût", "s’il eut", "tome 2, page 387"],
];
/**
 * The blanks the print leaves around a letter it sets as prose, which part no scenes: [section, the opening words of
 * the block after the blank] (Marie's letter in chapter X, Sigognac's in chapter XI).
 */
const QUIET = [
  ["Chapitre X. Une tête dans une lucarne", "« Cher Léandre"],
  ["Chapitre X. Une tête dans une lucarne", "« Hélas ! voilà mon beau roman fini"],
  ["Chapitre XI. Le Pont-Neuf", "« Mon bon Pierre"],
];
/** The scene breaks: the wider space before "Au déjeuner, Hérode dit à Sigognac" (chapter XI). */
const BREAKS = 1;

/**
 * Paragraphs that carry on a quotation without opening with a mark of their own: the signature of Marie's letter
 * (chapter X), and speeches going on after the lines of verse they quote.
 */
const CONTINUES = ["Celle qui, pour vous, n’est que Marie.", "Vois-tu, on tourne la virole", "Retenez cela, galopin."];
/**
 * The quotations the print leaves open over the paragraph these words open: two exchanges whose last reply ends on
 * narration (chapters V and IX), and two speeches followed by a new speaker's, opened with « (chapters VI and XI). Each
 * is closed at the end of the paragraph before.
 */
/**
 * The paragraphs that open with « while a quotation is open, the print's way of carrying it on, read as the guillemet
 * de suite: the signature of Sigognac's letter (chapter XI), the body of Vallombreuse's note after its salutation
 * (chapter XVI), and the prince's story going on (chapter XVIII).
 */
const REOPENED = 3;
const CLOSE_BEFORE = ["Pendant cette scène, Isabelle et Zerbine", "Avant que Léandre étonné", "«\u202FCela, dit galamment Sigognac", "«\u202FHumph"];

/** The chapters' blocks as read, [{ label, blocks }], before the errata. */
export function sectionBlocks(pages) {
  const read = readPages(pages, { id: ID, names: PAGES.map(([page]) => page), styles: STYLES, rules: RULES, misprints: MISPRINTS, printed: PRINTED, prepare: stanzas, sha256: PARAGRAPHS_SHA256 });
  return read.map(({ headings, blocks }, p) => {
    const [, , heading, label] = PAGES[p];
    const titles = headings.map(({ title }) => title);
    const expected = p === 1 ? ["LE", "CAPITAINE FRACASSE", heading] : [heading];
    if (titles.join("|") !== expected.join("|")) throw new Error(`${ID}: ${PAGES[p][0]} is headed ${titles.join(" / ")}`);
    if (blocks.slice(0, headings.at(-1).index).some(({ mark }) => mark !== MARK.SPACE && mark !== MARK.RULE)) throw new Error(`${ID}: text before the heading of ${label}`);
    const own = blocks.slice(headings.at(-1).index);
    // The last chapter's subtitle, under its heading.
    if (p === PAGES.length - 1) {
      if (own[0].mark !== MARK.CENTRE || own[0].text !== "ÉPILOGUE.") throw new Error(`${ID}: the last chapter opens on "${own[0].text}"`);
      own.shift();
    }
    return { label, blocks: own };
  });
}

/** The chapters as sections [{ label, paragraphs }]. */
export function sectionsOf(pages) {
  const applied = new Set();
  const quiet = new Set();
  const sections = sectionBlocks(pages).map(({ label, blocks }) => {
    applyErrata(blocks, ERRATA, { id: ID, section: label, met: applied });
    return { label, paragraphs: paragraphsOf(blocks, { id: ID, section: label, quiet: QUIET, met: quiet }) };
  });
  checkErrata(ERRATA, applied, ID);
  const breaks = sections.reduce((n, { paragraphs }) => n + paragraphs.filter((paragraph) => paragraph === BREAK).length, 0);
  if (breaks !== BREAKS) throw new Error(`${ID}: ${breaks} scene breaks, not ${BREAKS}`);
  const unused = QUIET.filter((blank) => !quiet.has(blank));
  if (unused.length) throw new Error(`${ID}: no blank before ${unused.map(([section, words]) => `"${words}" (${section})`).join(", ")}`);
  return carriedSections(sections, { id: ID, reopened: REOPENED, continues: CONTINUES, closeBefore: CLOSE_BEFORE });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Captain Fracasse",
  language: "fr",
  author: "Théophile Gautier",
  category: "novels",
  yearLabel: "1863",
  description: "Sous Louis XIII, le baron de Sigognac quitte son château en ruine pour suivre une troupe de comédiens ambulants, joue les Matamores sous le nom de capitaine Fracasse et dispute la jeune Isabelle au duc de Vallombreuse.",
  books: [
    {
      title: TITLE,
      load: (helpers) => renderedChapters(helpers, { id: ID, root: ROOT, pages: PAGES.map(([page, revid]) => [page, revid]) }),
      units: (pages, helpers) => {
        const bound = withAbbreviations(helpers, ABBREVIATIONS);
        const units = sectionsOf(pages).flatMap(({ label, paragraphs }) => groupSection(paragraphs, bound, { id: ID, section: label }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
