// Le Roman de Tristan et Iseut, Joseph Bédier (Paris, H. Piazza, 1900): the legend of Tristan and Iseut told anew in
// French prose from the fragments of the twelfth-century poems (Béroul, Thomas) and their foreign versions.
//
// Source: Project Gutenberg #42256 (released 4 March 2013, updated 23 October 2024, produced by Claudine Corbasson,
// Hans Pieterse and the Online Distributed Proofreading Team), the file fetchText caches as .cache/gutenberg/42256.txt,
// pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). Its title page reads "Soixante-neuvième
// édition, H. Piazza, éditeur", and its colophon "Achevé d'imprimer le 15 mai 1918". Edition: the Piazza printing of
// 1918, a later printing of the book Bédier first published with Piazza in 1900, and the text as he left it after
// revising it: its own note on sources cites editions of 1903 to 1908, and against fr.wikisource's transcription of the
// 1900 printing it reads otherwise in many places, words and punctuation alike ("la tête d'une guivre" for "d'un ours",
// "Il y avait à la cour" for "Seigneurs, il y avait à la cour"), as an author's revision does, not as a transcriber's
// slips do. The transcribers mended a few obvious misprints and kept the printing's spelling ("A grand déconfort",
// "Etranger"), as their note says. Both printings are in the public domain at home (Bédier died in 1938) and in the US
// (published before 1931).
//
// What is taken: Bédier's dedication ("A mon cher Du Tertre, hommage filial"), then the nineteen chapters, from
// "Seigneurs, vous plaît-il d'entendre un beau conte d'amour et de mort ?" to "contre tous les maux d'amour !", each
// with the lines Bédier quotes over it from the old poems (Gottfried, Thomas, Béroul, Eilhart, the Folie Tristan …) and
// their attribution, which are his. Left out: the transcribers' note, the title pages and the notice of the copies on
// Japan paper, the publisher's note ("Ce travail de reconstitution … L'ÉDITEUR."), Gaston Paris's preface, Bédier's
// "Note additionnelle" on his sources with its footnote (a bibliographic note, not the tale), the book's title over the
// first chapter, the "Table des chapitres", the closing "FIN" and the colophon.
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—); French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation). The print quotes in the old way, and its marks are
// set in today's (carriedSections in madame-bovary.mjs): where it closes a quotation inside another with one mark that
// closes both ("…c'est mon lévrier.»", Husdent's mourners quoting Salomon; the chaplain reading out Tristan's letter),
// or leaves an exchange open after its last reply ("—Reine, dit Tristan, pourquoi m'avoir appelé seigneur ?…",
// "«Va-t'en ! … mauvais fou !"), the quotation is closed at the end of that paragraph, before the narration that
// follows (CLOSE_BEFORE), as French sets it now and as the corpus reads it.
//
// Lines set apart, as the print sets them: the dedication's lines, and the quotation over each chapter, its verse line
// by line and its attribution on a line of its own ("(Gottfried de Strasbourg.)"); the one in prose (from the prose
// Tristan, over chapter IX) is a paragraph. The chapter's text after it starts a line again.
//
// Sections: the dedication ("Dédicace"), then the chapters, cited by their numerals and their titles as the "Table des
// chapitres" gives them ("I. Les enfances de Tristan", "III. La quête de la Belle aux cheveux d'or").
//
// Scene breaks: the print leaves a wider space between the episodes of a chapter (35 of them; the 1900 printing has the
// same spaces, checked at several on its transcription), which the transcription marks with two blank lines. No passage
// runs across one, and the passage after it opens after a hard break (`breakBefore`), which no merge crosses
// (groupSection in madame-bovary.mjs). The same two blank lines after each chapter's quotation part nothing: the
// quotation stands over the chapter's first episode (EPIGRAPH_GAPS counts them).
//
// Grouping: groupSection (madame-bovary.mjs) per scene, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does, after cutting a sentence longer than a card at its
// clauses; no sentence ends inside a line set apart, so the quotation over a chapter and its attribution stay together,
// a fragment too short for a passage of its own joins a neighbour, and each passage is read back against the text,
// character by character, which proves that nothing is lost, repeated or changed. groupSection closes and reopens one
// quotation where a passage cuts it, and keeps a quotation inside another whole in its passage; Tristan's letter, which
// the chaplain reads out inside his own speech (chapter XI), is longer than a card, so that paragraph is cut at its
// sentences by groupNested instead, each passage closing and reopening both quotations ("« « Pourtant, à peine
// l'aviez-vous prise pour femme, … » »"), the marks added recorded as its `opens` and `closes`. Nothing of the tale is
// left out: the module throws if anything would be.

import { scaled } from "../../lib/languages.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { cutLimits, cutSentence } from "../../lib/sources/long-sentences.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { BREAK, carriedSections, groupSection, readWork, typography, wordsOf } from "./madame-bovary.mjs";

const ID = "le-roman-de-tristan-et-iseut";
const GUTENBERG = 42256;
const SHA256 = "c8f2d988e2b7393a14d03fd46ec3eadc0a9dd274ebd8d0636063989d21cb8cbd";
const TITLE = "Le Roman de Tristan et Iseut";

/** The chapters: the numeral and the lines of the heading as printed, and the title the table of chapters gives. */
export const CHAPTERS = [
  ["I", ["LES ENFANCES DE TRISTAN"], "Les enfances de Tristan"],
  ["II", ["LE MORHOLT D’IRLANDE"], "Le Morholt d’Irlande"],
  ["III", ["LA QUÊTE", "DE LA", "BELLE AUX CHEVEUX D’OR"], "La quête de la Belle aux cheveux d’or"],
  ["IV", ["LE PHILTRE"], "Le philtre"],
  ["V", ["BRANGIEN LIVRÉE AUX SERFS"], "Brangien livrée aux serfs"],
  ["VI", ["LE GRAND PIN"], "Le grand pin"],
  ["VII", ["LE NAIN FROCIN"], "Le nain Frocin"],
  ["VIII", ["LE SAUT DE LA CHAPELLE"], "Le saut de la chapelle"],
  ["IX", ["LA FORÊT DU MOROIS"], "La forêt du Morois"],
  ["X", ["L’ERMITE OGRIN"], "L’ermite Ogrin"],
  ["XI", ["LE GUÉ AVENTUREUX"], "Le gué Aventureux"],
  ["XII", ["LE JUGEMENT PAR LE FER ROUGE"], "Le jugement par le fer rouge"],
  ["XIII", ["LA VOIX DU ROSSIGNOL"], "La voix du rossignol"],
  ["XIV", ["LE GRELOT MERVEILLEUX"], "Le grelot merveilleux"],
  ["XV", ["ISEUT AUX BLANCHES MAINS"], "Iseut aux Blanches Mains"],
  ["XVI", ["KAHERDIN"], "Kaherdin"],
  ["XVII", ["DINAS DE LIDAN"], "Dinas de Lidan"],
  ["XVIII", ["TRISTAN FOU"], "Tristan fou"],
  ["XIX", ["LA MORT"], "La mort"],
];
/** The section of the dedication, and its lines as printed. */
export const DEDICATION = "Dédicace";
const DEDICATION_LINES = ["A", "MON CHER DU TERTRE", "HOMMAGE FILIAL", "JOSEPH BÉDIER"];
/** The book's title the print sets over the first chapter. */
const BOOK_TITLE = ["LE ROMAN DE", "TRISTAN ET ISEUT"];

/**
 * The quotations over the chapters, by the first line of each block (the verse, or the prose of the prose Tristan, and
 * the attribution), and how each is read.
 */
const SET_APART = new Map([
  ["Du wærest zwâre baz genant:", "verse"],
  ["Tristrem seyd: «Ywis,", "verse"],
  ["En po d’ore vos oi paiée", "verse"],
  ["Nein, ezn was niht mit wine,", "verse"],
  ["Sobre toz avrai gran valor,", "verse"],
  ["Isot ma drue, Isot m’amie,", "verse"],
  ["Wê dem selbin getwerge,", "verse"],
  ["Qui voit son cors et sa façon,", "verse"],
  ["«Nous avons perdu le monde, et le monde nous; que vous en", "prose"],
  ["Aspre vie meinent et dure:", "verse"],
  ["Oyez, vous tous qui passez par la voie,", "verse"],
  ["Dieu i a fait vertuz.", "verse"],
  ["Tristran defors e chante e gient", "verse"],
  ["Ne membre vus, ma belle amie,", "verse"],
  ["Ire de femme est a duter;", "verse"],
  ["La dame chante dulcement,", "verse"],
  ["Bele amie, si est de nus:", "verse"],
  ["El beivre fu la nostre mort.", "verse"],
  ["Amor condusse noi ad una morte.", "verse"],
  ["(_Gottfried de Strasbourg._)", "lines"],
  ["(_Sir Tristrem._)", "lines"],
  ["(_Lai de la Folie Tristan._)", "lines"],
  ["(_Rambaut, comte d’Orange._)", "lines"],
  ["(_Eilhart d’Oberg._)", "lines"],
  ["(_Béroul._)", "lines"],
  ["(_Roman en prose de_ Tristan.)", "lines"],
  ["(_Le Lai mortel._)", "lines"],
  ["(_Le Domnei des amanz._)", "lines"],
  ["(_La Folie Tristan._)", "lines"],
  ["(_Thomas._)", "lines"],
  ["(_Marie de France._)", "lines"],
  ["(_Dante_, Inf., _ch. V_.)", "lines"],
]);
/** The wider spaces inside the chapters (see the header), and those after the chapters' quotations, which part nothing. */
const BREAKS = 35;
const EPIGRAPH_GAPS = CHAPTERS.length;
/**
 * The paragraphs before which the print leaves a quotation open, by their opening words: a quotation inside another
 * closed with one mark for both, or an exchange left open after its last reply (see the header).
 */
const CLOSE_BEFORE = ["Iseut répondit", "Et le roi Marc, se rappelant les jours passés", "Quand les barons cornouaillais entendirent", "Le fou remarqua sa colère"];

/**
 * The paragraphs that hold a quotation inside another longer than a card, by their opening words: Tristan's letter,
 * which the chaplain reads out to Marc's barons, quoting Tristan's own words inside his reading (see groupNested).
 */
const NESTED = ["«Seigneurs, dit-il, Tristan mande d’abord salut"];

const OPEN = "«\u202F";
const CLOSE = "\u202F»";

/**
 * The units of one paragraph whose quotation inside another is longer than a card, so that a passage must be cut
 * inside both: groupSection closes and reopens one quotation where it cuts, and this closes and reopens each that is
 * open there. The paragraph is cut at its sentences (a sentence longer than a card at its clauses, cutSentence),
 * packed into passages as groupProse aims (`min` to `max`, never over its `hardMax` with the marks added), and each
 * passage opens with a « for each quotation open at its start and closes with a » for each open at its end, with their
 * narrow no-break spaces, recorded as its `opens` and `closes`. Throws unless the passages, without those marks, are
 * the paragraph's text again.
 */
export function groupNested(paragraph, helpers, { id, section }) {
  const { text } = paragraph;
  const [min, max] = [scaled(120, "fr"), scaled(320, "fr")];
  const card = cutLimits("fr").card;
  const sentences = helpers.splitSentences(text).flatMap((sentence) => (sentence.length > card - 4 * OPEN.length ? cutSentence(sentence, { lang: "fr", commas: true }) : [sentence]));
  const pieces = [];
  for (const sentence of sentences) {
    const last = pieces.at(-1);
    if (last !== undefined && (last.length < min || last.length + 1 + sentence.length <= max) && last.length + 1 + sentence.length <= card - 4 * OPEN.length) pieces[pieces.length - 1] = `${last} ${sentence}`;
    else pieces.push(sentence);
  }
  if (pieces.join(" ") !== text) throw new Error(`${id}: the passages of a paragraph of ${section} are not its text again`);
  let depth = 0;
  return pieces.map((piece) => {
    const opens = OPEN.repeat(depth);
    for (const [mark] of piece.matchAll(/[«»]/g)) depth += mark === "«" ? 1 : -1;
    if (depth < 0) throw new Error(`${id}: a passage of ${section} closes a quotation it never opens`);
    const closes = CLOSE.repeat(depth);
    return { section, text: `${opens}${piece}${closes}`, ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
  });
}

/**
 * One section's paragraphs as units: groupSection's, but for a paragraph NESTED names, grouped by groupNested between
 * the runs before and after it. A run that opens after a scene break opens after a hard break (`breakBefore`).
 */
function groupChapter(paragraphs, helpers, section) {
  const units = [];
  let run = [];
  const flush = () => {
    if (!run.length) return;
    const broken = run[0] === BREAK;
    const grouped = groupSection(broken ? run.slice(1) : run, helpers, { id: ID, section });
    if (broken) grouped[0] = { ...grouped[0], breakBefore: true };
    units.push(...grouped);
    run = [];
  };
  for (const paragraph of paragraphs) {
    if (paragraph !== BREAK && NESTED.some((words) => paragraph.text.startsWith(frenchSpacing(words)))) {
      flush();
      units.push(...groupNested(paragraph, helpers, { id: ID, section }));
    } else run.push(paragraph);
  }
  flush();
  const nested = paragraphs.filter((p) => p !== BREAK);
  if (wordsOf(units.map((unit) => unit.text).join(" ")) !== wordsOf(nested.map((p) => p.text).join(" "))) throw new Error(`${ID}: the units of ${section} are not its text`);
  return units;
}

/**
 * The dedication's paragraph: its lines, each a line of its own, as the print sets them on the page after the title
 * (the file sets them over two blocks, before the publisher's note); throws unless they are there.
 */
function dedication(text) {
  const printed = `  ${DEDICATION_LINES.slice(0, 3).join("\n  ")}\n\n  ${DEDICATION_LINES[3]}\n`;
  if (text.split(printed).length !== 2) throw new Error(`${ID}: the dedication is not found once`);
  return { label: DEDICATION, book: null, paragraphs: [{ text: DEDICATION_LINES.map((line) => frenchSpacing(typography(line))).join("\n"), kind: "lines", before: " " }] };
}

/**
 * The tale as [label, paragraphs] in reading order: the dedication, then the chapters, with their quotations carried
 * (carriedSections) and BREAK at each scene break.
 */
export function sectionsOf(text) {
  const start = text.indexOf(`${BOOK_TITLE[0]}\n\n${BOOK_TITLE[1]}\n`);
  if (start < 0) throw new Error(`${ID}: the book's title over the first chapter is not found`);
  const chapters = readWork(text.slice(start), {
    id: ID,
    volume: `Gutenberg #${GUTENBERG}`,
    headings: CHAPTERS.map(([numeral, lines, title], i) => ({ lines: [...(i === 0 ? BOOK_TITLE : []), numeral, ...lines], label: `${numeral}. ${title}` })),
    end: ["TABLE DES CHAPITRES"],
    setApart: SET_APART,
    breaks: BREAKS + EPIGRAPH_GAPS,
  });
  // The two blank lines after a chapter's quotation and its attribution part no scenes.
  for (const chapter of chapters) {
    const at = chapter.paragraphs.indexOf(BREAK);
    const attribution = chapter.paragraphs[at - 1];
    if (at < 2 || !/^\(.*\)$/.test(attribution.text) || chapter.paragraphs.slice(0, at).some((p) => p.kind === "prose" && !p.text.startsWith("«"))) {
      throw new Error(`${ID}: ${chapter.label} does not open with a quotation and its attribution before a wider space`);
    }
    chapter.paragraphs.splice(at, 1);
  }
  const sections = carriedSections([dedication(text), ...chapters], { id: ID, reopened: 0, closeBefore: CLOSE_BEFORE });
  return sections.map(({ label, paragraphs }) => [label, paragraphs]);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Romance of Tristan and Iseult",
  language: "fr",
  author: "Joseph Bédier",
  category: "novels",
  yearLabel: "1900",
  description: "Neveu du roi Marc de Cornouailles, Tristan ramène d'Irlande Iseut la Blonde, promise à son oncle, mais tous deux boivent en mer le philtre qui les lie d'un amour plus fort que la loi, l'exil et la mort.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = sectionsOf(text).flatMap(([section, paragraphs]) => groupChapter(paragraphs, helpers, section));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
