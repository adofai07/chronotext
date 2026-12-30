// Le Dernier Jour d'un condamné, Victor Hugo (Paris, Gosselin, 1829; the preface of 1832 and "Une comédie à propos
// d'une tragédie", the dialogue that came with the fourth edition).
//
// Source: French Wikisource, "Le Dernier Jour d'un Condamné", the text of Œuvres complètes de Victor Hugo, Roman, tome
// I (Paris, Imprimerie nationale, Ollendorff, 1910, edited by Gustave Simon), one page per piece (PAGES), each pinned
// to its revision and read as MediaWiki renders it (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as
// .cache/web/fr/ws/parse-<revid>.json); the paragraphs taken are pinned by their digest (PARAGRAPHS_SHA256), so that a
// proofreader's later change to a scan page fails loudly. Every one of the 122 scan pages the text is transcluded from
// is validated (ProofreadPage quality 4; checkQuality throws for any below 3).
//
// Why this edition: the closest to Hugo's final text is the Hetzel-Quantin "édition définitive" of 1881 (Roman II),
// and Project Gutenberg #6838 names it as its source, but #6838 is one person's typing, never checked against the
// print. Collated word by word with this 1910 text, and each difference settled on the 1881 print (archive.org
// uvrescompltesd19hugo, the Hetzel-Quantin Roman II), it departs from the 1881 print in 57 words of its 36,600, about
// 1.6 in 1,000: nineteen words and accents (Bacon for Bâcon, brahmanes for brahmines, embrassée for embrasée, singe for
// the slang sinvre, découvrîmes for découvrit, ça for çà eleven times, a date left out) and thirty-eight capitals (État,
// Hôtel de Ville, Le Dernier Jour, where the print has état, hôtel de ville, le Dernier Jour). Its encoding also lost
// every œ and æ (some sixty: coeur, hoereticorum) and the guillemets, which it types as straight quotation marks,
// closed where the print leaves a quotation open, which brings it to about 3.5 in 1,000; and it adds matter the print
// does not have: a "Préface de 1829" with a line of its own about that foreword, which the print gives only inside the
// preface of 1832, and two lines of the comedy's verse run into one. That is over the rate of 2 in 1,000 at which the
// corpus takes the validated 1910 text instead, and it is taken.
// It is Hugo's text as Simon established it from the manuscripts, with a few readings of its own where the 1881 print
// differs (volé for ôté, colère for rien dire, le gendarme for le geôlier).
//
// What is taken: the preface of 1832 (which quotes the foreword of 1829) with its date, "Une comédie à propos d'une
// tragédie", the forty-nine chapters, and Hugo's note on the slang song (NOTE, which presents the facsimile, not given
// here, of the condemned man's copy). Left out: the footnotes (the corpus keeps no footnotes, the author's own
// included: the note on the "parlement" of Otahiti, the glosses of the slang in chapter XXIII, the note of 1832 on the
// comedy), the comedy's list of characters and its heading, and the edition's own matter, which is Simon's: the
// manuscript, the history of the book, the review of the critics, the bibliographical and iconographical notices and
// the illustrations.
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), since the rendering gives its no-break spaces as
// spaces; the dashes, en dashes among them, keep the characters the transcription gives them. The comedy's speakers,
// set in small capitals, come from the rendering in lower case; each name is set in capitals, with the stage direction
// after it as printed ("LE POËTE ÉLÉGIAQUE, modestement."), on a line of its own over the speech, which a passage never
// leaves behind.
//
// Lines set apart: the songs (chapter XVI's slang song, the comedy's romance with the two rows of dots it opens on) keep
// their lines; the lines that open three chapters with the place they are written in (Bicêtre., De la Conciergerie.,
// D'une chambre de l'hôtel de ville.), the preface's date and the last line, QUATRE HEURES., stand on lines of their
// own, and so does every paragraph of the comedy. "Note de l'éditeur", which is all of chapter XLVII, is the novel's
// own fiction and stays.
//
// Sections: "Préface", "Une comédie à propos d'une tragédie", "Chapitre I" to "Chapitre XLIX", "Note".
//
// Grouping: groupCut (scripts/lib/sources/long-sentences.mjs) per section, which groups as groupProse does after
// cutting each sentence longer than a card at its clauses, after a comma where no ; or : will do; a fragment too short
// for a passage of its own joins a neighbour. Nothing is left out: the module throws if anything would be. Each
// passage is then read back against the text, character by character (readBack), which proves that nothing is lost,
// repeated or changed, and gives it the text's own whitespace: the line breaks, which grouping joins with spaces, and
// the no-break spaces French sets. The only characters a passage may add are the guillemets grouping sets where it cuts
// a quotation, with their narrow no-break space, recorded as its `opens` and `closes`, and inside a passage the » that
// closes a quotation before a paragraph that opens it again with « (the foreword the preface quotes).

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { groupCut } from "../../lib/sources/long-sentences.mjs";
import { pinned, textSha256, wikisource } from "../../lib/sources/wikisource.mjs";

const ID = "le-dernier-jour-d-un-condamne";
const TITLE = "Le Dernier Jour d'un condamné";
const { checkQuality, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

/** The work's pages on fr.wikisource, each a subpage of this one. */
const ROOT = "Le Dernier Jour d’un Condamné";
/** The pieces, in order: [section label, subpage, pinned revid]. */
export const PAGES = [
  ["Préface", "Préface", 15951835],
  ["Une comédie à propos d’une tragédie", "Une Comédie à propos d’une tragédie", 15951838],
  ["Chapitre I", "01", 16326552],
  ["Chapitre II", "02", 15951844],
  ["Chapitre III", "03", 15951865],
  ["Chapitre IV", "04", 15953411],
  ["Chapitre V", "05", 15953888],
  ["Chapitre VI", "06", 15954180],
  ["Chapitre VII", "07", 15955773],
  ["Chapitre VIII", "08", 15956473],
  ["Chapitre IX", "09", 15956646],
  ["Chapitre X", "10", 15956726],
  ["Chapitre XI", "11", 15958845],
  ["Chapitre XII", "12", 15958866],
  ["Chapitre XIII", "13", 15958867],
  ["Chapitre XIV", "14", 15958916],
  ["Chapitre XV", "15", 15958948],
  ["Chapitre XVI", "16", 15959367],
  ["Chapitre XVII", "17", 15961193],
  ["Chapitre XVIII", "18", 15961254],
  ["Chapitre XIX", "19", 15961268],
  ["Chapitre XX", "20", 15961272],
  ["Chapitre XXI", "21", 15961461],
  ["Chapitre XXII", "22", 15961535],
  ["Chapitre XXIII", "23", 15961663],
  ["Chapitre XXIV", "24", 15961846],
  ["Chapitre XXV", "25", 15962477],
  ["Chapitre XXVI", "26", 15962554],
  ["Chapitre XXVII", "27", 15963177],
  ["Chapitre XXVIII", "28", 15963178],
  ["Chapitre XXIX", "29", 15963179],
  ["Chapitre XXX", "30", 15963180],
  ["Chapitre XXXI", "31", 15963182],
  ["Chapitre XXXII", "32", 15963183],
  ["Chapitre XXXIII", "33", 15963184],
  ["Chapitre XXXIV", "34", 15963185],
  ["Chapitre XXXV", "35", 15963186],
  ["Chapitre XXXVI", "36", 15963187],
  ["Chapitre XXXVII", "37", 15963188],
  ["Chapitre XXXVIII", "38", 15963189],
  ["Chapitre XXXIX", "39", 15963190],
  ["Chapitre XL", "40", 15963191],
  ["Chapitre XLI", "41", 15963192],
  ["Chapitre XLII", "42", 15963193],
  ["Chapitre XLIII", "43", 15963194],
  ["Chapitre XLIV", "44", 15963195],
  ["Chapitre XLV", "45", 15963196],
  ["Chapitre XLVI", "46", 15963197],
  ["Chapitre XLVII", "47", 15963198],
  ["Chapitre XLVIII", "48", 15963199],
  ["Chapitre XLIX", "49", 15963202],
  ["Note", "Note", 15963203],
];
/** The SHA-256 of the pages' headings and paragraphs as read (textSha256 of [[headings, paragraphs], …]). */
const PARAGRAPHS_SHA256 = "aa6bec653dc4ff4377d03fae7606563a08f622d5e4314b8445f99a3232c0782c";

/** The headings each page renders, in order: the work's title over chapter I, each chapter's numeral (XLVII its title). */
const HEADINGS = {
  "Une comédie à propos d’une tragédie": ["UNE COMÉDIE À PROPOS D’UNE TRAGÉDIE"],
  "Chapitre I": ["LE DERNIER JOUR D’UN CONDAMNÉ", "I"],
  "Chapitre XLVII": ["MON HISTOIRE."],
  Note: ["NOTE."],
};
/** The comedy's list of characters and its heading, which open its page, and are left out. */
const CAST = [
  "PERSONNAGES",
  "MADAME DE BLINVAL.",
  "LE CHEVALIER.",
  "ERGASTE.",
  "UN POËTE ÉLÉGIAQUE.",
  "Un PHILOSOPHE.",
  "UN GROS MONSIEUR.",
  "UN MONSIEUR MAIGRE.",
  "DES FEMMES.",
  "UN LAQUAIS.",
  "UNE COMÉDIE",
  "À PROPOS D’UNE TRAGÉDIE.",
];
/** The comedy's speakers, as the rendering gives their small capitals, in lower case. */
const SPEAKERS = [
  "madame de blinval",
  "le chevalier",
  "ergaste",
  "un poëte élégiaque",
  "le poëte élégiaque",
  "le poëte",
  "un philosophe",
  "le philosophe",
  "un gros monsieur",
  "le gros monsieur",
  "un monsieur maigre",
  "le monsieur maigre",
  "tout l’auditoire",
  "quelqu’un",
  "le quelqu’un",
  "les dames",
  "une femme",
  "la jeune femme",
  "un laquais",
];
/** A row of dots, which the comedy's romance opens on (it is quoted from its middle). */
const DOTS = /^(?:\. ){8,}\.$/;
/** The lines that stand on a line of their own after the paragraph before them, or before the paragraph after them. */
const OPENING_LINES = ["Bicêtre.", "De la Conciergerie.", "D’une chambre de l’hôtel de ville."];
const CLOSING_LINES = ["15 mars 1832.", "QUATRE HEURES."];

/** U+001F UNIT SEPARATOR, where two paragraphs meet in the text the passages are read back against. */
const SEAM = "\u001F";
/**
 * U+2063 INVISIBLE SEPARATOR, the line break between a speaker's name and the speech in the comedy, which grouping
 * must not take as a sentence's end (a passage never ends on a name); read back as "\n".
 */
const GLUE = "\u2063";

/**
 * One page's paragraphs as { text, before } (with French spacing set; `before`, what parts a paragraph from the one
 * before it: " ", or "\n" for one that starts a line). Throws where a page is not laid out as checked.
 */
function piecesOf(label, { headings, paragraphs, missingPages }) {
  if (missingPages.length) throw new Error(`${ID}: ${label} lacks ${missingPages.join(", ")}`);
  const expected = HEADINGS[label] ?? (label.startsWith("Chapitre ") ? [label.slice("Chapitre ".length)] : []);
  if (headings.map(({ title }) => title).join("|") !== expected.join("|") || headings.some(({ index }) => index !== 0)) {
    throw new Error(`${ID}: ${label} has headings ${headings.map(({ title }) => title).join(" | ")}`);
  }
  const spaced = (text) => text.split("\n").map(frenchSpacing).join("\n");
  if (label.startsWith("Une comédie")) return comedyOf(paragraphs, spaced);
  const pieces = [];
  for (const [i, paragraph] of paragraphs.entries()) {
    const verse = paragraph.includes("\n");
    const previous = paragraphs[i - 1];
    const apart = verse || previous?.includes("\n") || OPENING_LINES.includes(previous) || CLOSING_LINES.includes(paragraph);
    pieces.push({ text: spaced(paragraph), before: i > 0 && apart ? "\n" : " " });
  }
  return pieces;
}

/**
 * The comedy's paragraphs as pieces: its list of characters and heading left out, each speaker's name in capitals
 * (the stage direction after it as printed) glued to the speech it heads, the rows of dots to the romance they open,
 * and every piece on a line of its own.
 */
function comedyOf(paragraphs, spaced) {
  if (paragraphs.slice(0, CAST.length).join("|") !== CAST.join("|")) throw new Error(`${ID}: the comedy does not open on its list of characters`);
  const pieces = [];
  let pending = "";
  for (const paragraph of paragraphs.slice(CAST.length)) {
    const speaker = SPEAKERS.find((name) => paragraph === `${name}.` || paragraph.startsWith(`${name}, `));
    if (/^\p{Ll}/u.test(paragraph) && !speaker) throw new Error(`${ID}: an unknown speaker in the comedy: "${paragraph}"`);
    if (speaker) {
      if (pending) throw new Error(`${ID}: a speaker without a speech in the comedy: "${pending}"`);
      pending = `${speaker.toUpperCase()}${paragraph.slice(speaker.length)}`;
    } else if (DOTS.test(paragraph)) {
      pending += `${pending ? GLUE : ""}${paragraph}`;
    } else {
      pieces.push({ text: spaced(`${pending}${pending ? GLUE : ""}${paragraph}`), before: "\n" });
      pending = "";
    }
  }
  if (pending) throw new Error(`${ID}: the comedy ends on "${pending}"`);
  return pieces;
}

/** The work as [label, pieces] in reading order, from the rendered pages (in the order of PAGES). */
export function sectionsOf(pages) {
  if (pages.length !== PAGES.length) throw new Error(`${ID}: ${pages.length} pages`);
  const read = pages.map((page) => renderedText(page.html));
  pinned(
    read.map(({ headings, paragraphs }) => [headings.map(({ title }) => title), paragraphs]),
    PARAGRAPHS_SHA256,
    `${ID}: the Wikisource pages`,
  );
  return PAGES.map(([label], i) => [label, piecesOf(label, read[i])]);
}

/**
 * The passages of one section read back against its pieces, character by character, whitespace aside: every
 * character of the text must arrive, in order, once, or it throws. Each passage gets the text's own whitespace between
 * its characters (a piece's `before` where two meet, and inside a piece its own spaces and line breaks, GLUE read as
 * one), and the whitespace before it as `joinBefore` where that is not a space. The only characters a passage may add
 * are the guillemets grouping sets where it cuts a quotation: a « at its start and a » at its end, given the narrow
 * no-break space French sets inside them and recorded as `opens` and `closes`, and inside it a » closing a quotation
 * before a paragraph that opens it again with « (listed in `inner`).
 */
function readBack(passages, paragraphs, section, inner) {
  const source = paragraphs.map(({ text }) => text).join(SEAM);
  const befores = paragraphs.map(({ before }) => before);
  const blank = (ch) => ch === SEAM || ch === GLUE || /\s/.test(ch);
  let s = 0; // where the rest of the text starts in `source`
  let seams = 0; // paragraphs met so far
  /** The text's whitespace from `s` to its next character (a paragraph's `before` where two meet), and that character's place. */
  const gap = () => {
    let i = s;
    let space = "";
    let met = 0;
    for (; i < source.length && blank(source[i]); i++) {
      if (source[i] === SEAM) {
        met += 1;
        space = befores[seams + met];
      } else if (!met) space += source[i] === GLUE ? "\n" : source[i];
    }
    return { space, next: i, met };
  };
  const units = passages.map((passage, p) => {
    let text = "";
    let joinBefore = " ";
    let started = false;
    let opens = "";
    let closes = "";
    for (const [k, ch] of [...passage].entries()) {
      if (blank(ch)) continue;
      const found = gap();
      if (source[found.next] === ch) {
        if (closes) {
          // A » added inside the passage: only before a paragraph that opens the quotation again.
          if (ch !== "«" || !found.met) throw new Error(`${ID}: a » added inside a passage of ${section}: "${passage.slice(0, 80)}…"`);
          inner.push(passage);
          closes = "";
        }
        if (started) text += found.space;
        else if (p > 0) joinBefore = found.space;
        text += ch;
        s = found.next + 1;
        seams += found.met;
        started = true;
      } else if (ch === "«" && !started && !opens) {
        opens = "«\u202F";
        text += opens;
      } else if (ch === "»" && started && !closes) {
        closes = "\u202F»";
        text += closes;
      } else {
        throw new Error(`${ID}: a passage of ${section} does not follow the text at "${passage.slice(Math.max(0, k - 30), k + 10)}" (the text goes on "${source.slice(found.next, found.next + 30)}")`);
      }
    }
    if (!started) throw new Error(`${ID}: a passage of ${section} holds none of the text: "${passage}"`);
    return { text, ...(joinBefore !== " " ? { joinBefore } : {}), ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
  });
  const rest = source.slice(s).replace(/[\s\u001F\u2063]/g, "");
  if (rest) throw new Error(`${ID}: the passages of ${section} leave out "${rest.slice(0, 60)}…"`);
  return units;
}

/**
 * One section's pieces as units: each sentence longer than a card cut at its clauses and each fragment joined to a
 * neighbour; throws if anything would be left out, and reads the passages back against the text.
 */
function groupSection(pieces, helpers, section, inner) {
  const onDrop = (text) => {
    throw new Error(`${ID}: "${text.slice(0, 80)}…" in ${section} would be left out`);
  };
  const passages = groupCut(
    pieces.map(({ text }) => text),
    helpers,
    { quoteStyle: "frenchAngle", commas: true, fragments: "before", onDrop },
  );
  return readBack(passages, pieces, section, inner).map((unit) => ({ section, ...unit }));
}

export default {
  id: ID,
  title: "Le Dernier Jour d'un condamné",
  englishTitle: "The Last Day of a Condemned Man",
  language: "fr",
  author: "Victor Hugo",
  category: "novels",
  yearLabel: "1829",
  description: "De Bicêtre à la place de Grève, les dernières semaines puis les dernières heures d'un condamné à mort, écrites de sa main jusqu'à l'heure de l'exécution.",
  books: [
    {
      title: TITLE,
      load: async (helpers) => {
        const pages = await wsRenderedPages(
          helpers,
          PAGES.map(([, page, revid]) => [revid, `${ROOT}/${page}`]),
        );
        // Every scan page the text is transcluded from is proofread or validated.
        await checkQuality(helpers, [...new Set(pages.flatMap((page) => scanPages(page.html)))], { what: ID, name: `${ID}-quality` });
        return pages;
      },
      units: (pages, helpers) => {
        const inner = [];
        const units = sectionsOf(pages).flatMap(([section, pieces]) => groupSection(pieces, helpers, section, inner));
        console.log(`${ID}: ${units.length} passages, ${inner.length} closing a quotation before a paragraph that opens it again`);
        return units;
      },
    },
  ],
};
