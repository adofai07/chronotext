// L'Immoraliste, André Gide (Mercure de France, 1902).
//
// Source: Project Gutenberg #73058 (https://www.gutenberg.org/ebooks/73058, released 27 February 2024, prepared by
// Ebooks libres et gratuits and Laurent Vogel from the page images of Google Books), the file fetchText caches as
// .cache/gutenberg/73058.txt, pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). Its title
// page reads "Œuvres de André Gide, II: L'Immoraliste, Paris, Mercure de France, MCMXXVIII", a limited edition of 639
// copies: a printing of 1928, in Gide's lifetime, of the novel he published in 1902, with his preface. Edition: a
// lifetime printing, the best transcription the research found. It was read against two other printings, which give two
// states of Gide's text. fr.wikisource's (L'Immoraliste, revision 13957957, from Livre:Gide - L'Immoraliste.djvu, a
// Mercure printing labelled 1930, its pages proofread) gives one in which the boy is "Lassif", the meal a "salmis", and
// Marceline refuses the quinine for three days (p. 173 of its scan); a post-war Livre de Poche printing (archive.org
// limmoraliste0000andr_s7c5, read by its OCR) gives the one this transcription gives ("Lossif", "potage", no refusal),
// but for some fifteen small readings where it agrees with the 1930 printing against the transcription ("D'abord, vous
// aviez été malade", "Je n'en sais rien", "m'avait pu troubler"). No scan of the 1928 printing can be reached by a
// script, so those readings stay as transcribed: they may be the 1928 printing's own. Gide died in 1951, so his work
// has been free in France since 2022, and a book of 1902 is free in the United States.
//
// What is taken: the novel, with Gide's own matter: the epigraph from the Psalms, his preface, the dedication to Henri
// Ghéon, the letter to Monsieur D. R. in which the narrator sends Michel's story to his brother, and the three parts of
// the story Michel tells his friends, from "Mes chers amis, je vous savais fidèles." to "Peut-être a-t-elle un peu
// raison...". Left out: the title page, the notice of the copies printed ("Il a été tiré…", the publisher's), and
// Gide's one footnote with its call (on the first edition of 1902), as the catalog leaves out footnotes.
//
// Cleaning, typography only: the transcription's _underscores_ for italics go, and its "--" is the dash the print sets
// (—); French spacing is set at load (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after
// «, U+00A0 before :, and a space on each side of a dash, U+00A0 after one that opens a line or follows punctuation),
// paragraph by paragraph and line by line, in place of the transcription's unspaced marks and of the dashes it runs
// together with the words on either side. The transcription's apostrophe (’) and its œ are kept. The epigraph, which
// the transcription wraps over two lines, is one line, as the print sets it.
//
// Lines set apart, each on a line of its own: the epigraph and its reference, the dedication, and the address, place
// and date that head the letter.
//
// Sections: "Épigraphe", "Préface" (the print's heading), "Dédicace", "Lettre à Monsieur D. R." (the letter has no
// heading of its own; it is addressed so in its first line), then the chapters of the first two parts, cited as French
// cites them ("Première partie, chapitre I"), and the third part, which has no chapters ("Troisième partie"). The print
// parts the scenes of a chapter with a row of asterisks, and once, before the friends' closing words, with a wider
// space: no passage runs across one, and the passage after it opens after a hard break (`breakBefore`), which no merge
// crosses (reviewable in scripts/lib/review.mjs).
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per scene, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour.
// Nothing of the novel is left out: the module throws if anything would be, and each passage is read back against the
// text, character by character, which proves that nothing is lost, repeated or changed. The only characters a passage
// may add are the guillemets grouping sets where it cuts a quotation, with their narrow no-break space, recorded as its
// `opens` and `closes`.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { carriedSections, groupSection, readWork, roman } from "./madame-bovary.mjs";

const ID = "l-immoraliste";
const GUTENBERG = 73058;
const SHA256 = "93b10c6a721f90b8c912935a7892d9a41d800921f06336bb11d80f3efebd2ac0";
const TITLE = "L'Immoraliste";

/** The two parts told in chapters, their headings and how many chapters each has. */
const PARTS = [
  { heading: "PREMIÈRE PARTIE", label: "Première partie", chapters: 9 },
  { heading: "DEUXIÈME PARTIE", label: "Deuxième partie", chapters: 3 },
];
/** The sections before the story, as the module cites them. */
export const FRONT = ["Épigraphe", "Préface", "Dédicace", "Lettre à Monsieur D. R."];
/** The third part, which the print does not divide. */
const LAST_PART = "Troisième partie";
/** The section labels, in order. */
export const LABELS = [...FRONT, ...PARTS.flatMap(({ label, chapters }) => Array.from({ length: chapters }, (_, i) => `${label}, chapitre ${roman(i + 1)}`)), LAST_PART];

/** A row of asterisks, the print's scene break, as the transcription sets it. */
const ASTERISKS = /^[ \t]*\*(?:[ \t]+\*){4}[ \t]*$/gm;
/** The scene breaks: the rows of asterisks, and the wider space before the friends' closing words. */
const BREAKS = 25;
/** What the text ends before: a line set after it, so that the last heading has an end to look for. */
const END = "\u0000END";

/**
 * [the transcription's text, the text read, how many times]: Gide's footnote and its call, the epigraph's wrapped
 * line, and the extra blank line the transcription sets between the letter's address and its place and date (the
 * print sets the two together; two blank lines would read as a scene break).
 */
export const ERRATA = [
  ["j’aurais bien mal réussi[1];", "j’aurais bien mal réussi;", 1],
  ["\n\n  [1] Il a paru en juin 1902 une édition petit in-8º de ce livre, tirée\n    à 300 exemplaires sur vergé d’Arches.\n", "\n", 1],
  ["créature si\n        admirable.", "créature si admirable.", 1],
  ["(A Monsieur D. R., président du conseil.)\n\n\nSidi b. M.", "(A Monsieur D. R., président du conseil.)\n\nSidi b. M.", 1],
];

/** The blocks set apart, by their first line, each line a line of its own. */
const SET_APART = new Map([
  ["Je te loue, ô mon Dieu! de ce que tu m’as fait créature si admirable.", "lines"],
  ["PSAUMES, CXXXIX, 14.", "lines"],
  ["A HENRI GHÉON", "lines"],
  ["son franc camarade A. G.", "lines"],
  ["(A Monsieur D. R., président du conseil.)", "lines"],
  ["Sidi b. M. 30 juillet 189.", "lines"],
]);

/** The novel as [label, paragraphs] in reading order. */
export function sectionsOf(text) {
  const rows = text.match(ASTERISKS)?.length ?? 0;
  if (rows !== BREAKS - 1) throw new Error(`${ID}: ${rows} rows of asterisks, not ${BREAKS - 1}`);
  // A row of asterisks becomes a blank line, which readWork reads as the wider space of a scene break.
  const body = `${text.replace(ASTERISKS, "")}\n\n\n${END}\n`;
  const headings = [
    { lines: ["L’IMMORALISTE"], label: FRONT[0] },
    { lines: ["PRÉFACE"], label: FRONT[1] },
    { lines: ["A HENRI GHÉON"], label: FRONT[2], keep: true },
    { lines: ["(A Monsieur D. R., président du conseil.)"], label: FRONT[3], keep: true },
  ];
  for (const part of PARTS) {
    for (let n = 1; n <= part.chapters; n++) {
      headings.push({ lines: [...(n === 1 ? [part.heading] : []), roman(n)], label: `${part.label}, chapitre ${roman(n)}` });
    }
  }
  headings.push({ lines: ["TROISIÈME PARTIE"], label: LAST_PART });
  const sections = readWork(body, { id: ID, volume: `Gutenberg #${GUTENBERG}`, headings, end: [END], setApart: SET_APART, errata: ERRATA, breaks: BREAKS });
  return carriedSections(sections, { id: ID, reopened: 0 }).map(({ label, paragraphs }) => [label, paragraphs]);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Immoralist",
  language: "fr",
  author: "André Gide",
  category: "novels",
  yearLabel: "1902",
  description: "Jeune érudit tout juste marié à Marceline, Michel guérit de la tuberculose à Biskra, s'éveille à la sensualité et à une liberté sans morale, et entraîne sa femme malade jusqu'à Touggourt, où elle meurt.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = sectionsOf(text).flatMap(([section, paragraphs]) => groupSection(paragraphs, helpers, { id: ID, section }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
