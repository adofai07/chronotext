// Zum ewigen Frieden. Ein philosophischer Entwurf, Immanuel Kant (1724–1804): the first edition, Königsberg: Friedrich
// Nicolovius, 1795 (104 pages and a page of errata), the text as it first appeared.
//
// Source: Project Gutenberg #46873 (released 16 September 2014, updated 24 October 2024), produced by Norbert H.
// Langkau and the Online Distributed Proofreading Team from a scan of the 1795 print, read from the file the build's
// fetchText caches as .cache/gutenberg/46873.txt (from the mirror gutenberg.pglaf.org) and pinned by its SHA-256
// (SHA256; gutenbergText in scripts/lib/sources/gutenberg.mjs). Edition: Kant's final text is the "neue vermehrte
// Auflage" of 1796, which adds a second Zusatz ("Geheimer Artikel zum ewigen Frieden"); no transcription of it exists,
// and its print is in Fraktur, which the corpus does not read by OCR. So the 1795 text ships, whole, as the clean
// earlier edition by the author, and is labelled with its year. The transcription makes the corrections of the print's
// own list of errata (p. 105) and mends ten misprints, which it lists ("Verhältisse", "Völlern", a mark the print
// leaves out …): those corrections are taken, as errata are.
//
// Typography: the transcription sets the print's quotation marks „…“ as »…«, as the Distributed Proofreaders' German
// guidelines then asked; the print's own are „…“ (read on the scan of the 1795 print, archive.org 10926989bsb, p. 8),
// so they are set back (printMarks in der-golem.mjs), and the „ the print repeats at the start of each of a quotation's
// lines is not kept, as the transcription keeps none. Gutenberg's "--" is the print's dash (—). The transcription sets
// letter-spaced words between equals signs and the words in Antiqua (the Latin) between underscores, which go; it sets
// the words the print sets in bold in capitals ("FÖDERALISM"), which are set back in the print's case ("Föderalism",
// "Weltbürgerrecht", "Republikanism", "Beherrschung", "einander": BOLD). The print's spelling and punctuation stay
// ("seyn", "Beyspiel", "Gastwirths", "eilf", "Mishelligkeit", "transscendentalen").
//
// Left out: the title page, the transcription's notes, Kant's footnotes (sixteen, the corpus keeps no footnotes, the
// author's own among them) with their calls, the list of errata ("Verbesserungen zum ewigen Frieden", whose corrections
// the text already has), and the transcription's list of its corrections ("Änderungen im Text").
//
// Sections: the work's parts as the print heads them, the levels joined with a comma: the opening remark under the
// title ("Zum ewigen Frieden"), the "Erster Abschnitt, welcher die Präliminarartikel zum ewigen Frieden unter Staaten
// enthält", the "Zweyter Abschnitt" with its three Definitivartikel, the "Zusatz, Von der Garantie des ewigen Friedens"
// and the two parts of the "Anhang". The six Präliminarartikel and the formulas Kant sets apart are paragraphs of their
// own, indented in the print. A row of stars the print sets between two parts of a section (six of them) is a scene
// break, and the passage after it opens after a hard break (`breakBefore`), which no merge crosses.
//
// Passages: each section grouped with printUnits (der-golem.mjs: groupBlocks, which cuts a sentence longer than a card
// at its clauses, after a comma where no ; or : will do, joins a fragment too short for a passage to a neighbour,
// closes and reopens a quotation a passage cuts, and reads every passage back against the text, so that nothing is left
// out); the text's abbreviations (d. i., z. B., u. s. w., u. d. gl., Nr.) are among the German sentence rules' own, and
// no passage ends on one. A run-in heading that opens a paragraph ("1. Fac et excusa.", "2. Was das Völkerrecht
// betrifft.") stays with the sentence it heads (RUN_IN). Kant's periods run on clause after clause for half a page:
// those longer than a card are cut after a semicolon or a colon, or after a comma where neither serves, so that 12 of
// the 238 passages as cut end on a comma (CUT_LIMIT) and 24 open on a clause in lower case (START_LIMIT). At 238
// passages the work is a short work (the corpus tests' SHORT_WORKS: 9 sections).

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { printMarks, printUnits, readPrint } from "./der-golem.mjs";

const ID = "zum-ewigen-frieden";
const TITLE = "Zum ewigen Frieden";
export const GUTENBERG = 46873;
export const SHA256 = "1d97077c6fcc5acb243e4ca8db87bc934e4efc35e0bf1888b8af8bd49bb6ccc0";

/** The headings, as the print sets them (their trimmed lines), and the sections' labels. */
export const HEADINGS = [
  { lines: ["Zum ewigen Frieden."], label: "Zum ewigen Frieden" },
  {
    lines: ["Erster Abschnitt,", "welcher die Präliminarartikel zum ewigen Frieden unter Staaten enthält."],
    label: "Erster Abschnitt, welcher die Präliminarartikel zum ewigen Frieden unter Staaten enthält",
  },
  {
    lines: ["Zweyter Abschnitt,", "welcher die Definitivartikel zum ewigen Frieden unter Staaten enthält."],
    label: "Zweyter Abschnitt, welcher die Definitivartikel zum ewigen Frieden unter Staaten enthält",
  },
  ...["Erster", "Zweyter", "Dritter"].map((ordinal) => ({
    lines: [`${ordinal} Definitivartikel zum ewigen Frieden.`],
    label: `Zweyter Abschnitt, ${ordinal} Definitivartikel zum ewigen Frieden`,
  })),
  { lines: ["Zusatz.", "Von der Garantie des ewigen Friedens."], label: "Zusatz, Von der Garantie des ewigen Friedens" },
  {
    lines: ["Anhang.", "I.", "Ueber die Mishelligkeit zwischen der Moral und der Politik, in Absicht", "auf den ewigen Frieden."],
    label: "Anhang, I. Ueber die Mishelligkeit zwischen der Moral und der Politik, in Absicht auf den ewigen Frieden",
  },
  {
    lines: ["II.", "Von der Einhelligkeit der Politik mit der Moral nach dem", "transscendentalen Begriffe des öffentlichen Rechts."],
    label: "Anhang, II. Von der Einhelligkeit der Politik mit der Moral nach dem transscendentalen Begriffe des öffentlichen Rechts",
  },
];

/** The words the print sets in bold, which the transcription sets in capitals, in the print's case. */
export const BOLD = [
  ["=BEHERRSCHUNG=", "=Beherrschung="],
  ["=REPUBLIKANISM=", "=Republikanism="],
  ["=FÖDERALISM=", "=Föderalism="],
  ["=WELTBÜRGERRECHT=", "=Weltbürgerrecht="],
  ["=EINANDER=", "=einander="],
];

/** The indented paragraphs of long lines: the six Präliminarartikel, and a formula Kant sets apart. */
const KINDS = new Map(
  [
    "1. »Es soll kein Friedensschluß für einen solchen gelten, der",
    "2. »Es soll kein für sich bestehender Staat (klein oder",
    "3. »Stehende Heere (_miles perpetuus_) sollen mit der Zeit",
    "4. »Es sollen keine Staatsschulden in Beziehung auf äußere",
    "5. »Kein Staat soll sich in die Verfassung und Regierung",
    "6. »Es soll sich kein Staat im Kriege mit einem andern",
    "»Alle auf das Recht anderer Menschen bezogene Handlungen,",
  ].map((line) => [line, "prose"]),
);

/**
 * The share of passages that may end inside a sentence (check-book's --cut-limit, the corpus tests' limit for this
 * work): 12 of 238 as cut (5.04%), each a period longer than a card cut at a comma.
 */
export const CUT_LIMIT = 0.051;
/** The share of passages that may open in lower case (the corpus tests' limit): 24 of 238 as cut (10.08%). */
export const START_LIMIT = 0.102;

/**
 * The last words of the run-in headings that open four paragraphs, whose full stop ends no sentence, so that each
 * heading stays with the sentence it heads instead of ending the passage before: the three maxims of the sophists in
 * the Anhang ("1. Fac et excusa.", "2. Si fecisti nega.", "3. Diuide et impera.") and the second of the three heads of
 * public right ("2. Was das Völkerrecht betrifft.", the text's only "betrifft." before a capital). The sentence rules
 * take them as words a full stop ends no sentence after (runInHelpers).
 */
export const RUN_IN = ["excusa", "nega", "impera", "betrifft"];

/** The build's helpers with RUN_IN added to the words a full stop ends no sentence after. */
const runInHelpers = (helpers) => {
  const words = (more = []) => new Set([...more, ...RUN_IN]);
  return {
    ...helpers,
    splitSentences: (text, options = {}) => helpers.splitSentences(text, { ...options, abbreviations: words(options.abbreviations) }),
    groupProse: (paragraphs, options = {}) =>
      helpers.groupProse(paragraphs, { ...options, sentences: { ...options.sentences, abbreviations: words(options.sentences?.abbreviations) } }),
  };
};

/** The work as sections [{ label, scenes }] (readPrint). */
export const readFrieden = (text) =>
  readPrint(text, {
    what: ID,
    start: "Zum ewigen Frieden.",
    end: "Verbesserungen zum ewigen Frieden.",
    headings: HEADINGS,
    sceneBreak: /^\*(?:\s+\*){4}$/,
    // A footnote's block, after the paragraph that calls it, and the indented paragraphs that carry it on: any but the
    // next Präliminarartikel.
    notes: /^\[\d+\] /,
    continues: (line) => !/^\d\. »/.test(line),
    anchors: /\[\d+\]/g,
    marks: "=_",
    errata: BOLD,
    kinds: KINDS,
    typography: (text) => printMarks(text, { singles: "" }),
  });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Perpetual Peace: A Philosophical Sketch",
  language: "de",
  author: "Immanuel Kant",
  category: "history-documents",
  yearLabel: "1795",
  description:
    "Kant entwirft in der Form eines Friedensvertrags sechs Präliminarartikel und drei Definitivartikel für einen dauerhaften Frieden unter den Staaten, mit republikanischer Verfassung, einem Föderalism freier Staaten und dem Weltbürgerrecht der Hospitalität, und prüft im Anhang die Politik an der Moral.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => printUnits(readFrieden(text), runInHelpers(helpers), ID),
    },
  ],
};
