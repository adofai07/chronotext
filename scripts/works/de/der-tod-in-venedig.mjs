// Der Tod in Venedig, Thomas Mann (1875–1955): the novella in its first book edition, München: Hyperionverlag Hans von
// Weber, 1912, a private press edition that appeared after the novella's first printing in the Neue Rundschau (October
// and November 1912) and before S. Fischer's trade edition of 1913.
//
// Source: Project Gutenberg #12108 (released 2004, updated 28 October 2024, produced by Ari J Joki and the
// Distributed Proofreaders), the file the build fetches from Gutenberg's mirror (cache/epub/12108/pg12108.txt) and
// caches as .cache/gutenberg/12108.txt, pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs).
// It names its edition: "Die Texte folgen den Ausgaben: >Der Tod in Venedig< aus München, Hyperionverlag Hans von
// Weber 1912". Edition: the only proofread transcription of an old printing of the novella. The Hyperion text is not
// the one the Neue Rundschau and S. Fischer printed: collated with Fischer's edition of 1919 (archive.org
// dertodinvenedign00mannuoft) and looked up in the Rundschau (archive.org neuerundschau191212franuoft), it reads
// otherwise in places, most visibly in Aschenbach's vision in the first chapter ("feucht, üppig und ungesund, eine von
// Menschen gemiedene Urweltwildnis", where the two read "feucht, üppig und ungeheuer, eine Art Urweltwildnis"), and in
// spelling ("Polenser Handelsgehülfen"). It is taken as the Hyperion edition has it. Mann died in 1955: the novella is
// public domain in Germany from 2026, and in the US, published in 1912.
//
// Cleaning, typography only (`printed` in buddenbrooks.mjs, the reader shared with Mann's other works): the
// transcribers' marks for the print's italics (_…_) go, and their "--", which they run into the words on either side
// ("So--und vielleicht"), is the dash between spaces, as German prints set it (the Rundschau and Fischer's edition of
// 1919 do: "So — und vielleicht"). Errata (ERRATA), the transcription's slips where the lines of the print were joined:
// the space after a hyphen that stands for the end of a word, which it leaves out ("Vorwärts-und Rückwärtsarbeiten",
// eleven times; "Berggipfel und-wände"), and a hyphen it puts for a space ("Inbegriff-leitend-tätiger"); and the one
// name it quotes in straight marks, the Hotel "Excelsior", which it quotes elsewhere »Excelsior«. The quotation marks
// are kept as keyed, »…«: no page of the Hyperion edition could be reached to see the print's.
//
// Left out: the title lines and the transcribers' line naming the edition. The novella has no preface or notes.
//
// Sections: the five chapters, "Erstes Kapitel" … "Fünftes Kapitel", as the print heads them. The print parts two
// scenes of the fifth with a row of asterisks (after Aschenbach's musing speech to Phaidros): the passage after it
// opens after a hard break (`breakBefore`), which no merge crosses.
//
// Passages: each chapter grouped scene by scene with mannUnits (buddenbrooks.mjs: groupBlocks, which cuts a sentence
// longer than a card at its clauses, after a comma where no ; or : will do, joins a fragment too short for a passage to
// a neighbour, closes and reopens a quotation a passage cuts, and reads every passage back against the text, so that
// nothing is left out).

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { mannUnits, readGutenberg } from "./buddenbrooks.mjs";
import { ORDINALS } from "./effi-briest.mjs";

const ID = "der-tod-in-venedig";
export const GUTENBERG = 12108;
export const SHA256 = "511b1a94e82b65d16f037bf4ceb3e85a8c0cc6f311ef2ecb5a41a9503ecce98d";

/** The chapters' headings, "Erstes Kapitel" … "Fünftes Kapitel". */
export const LABELS = ORDINALS.slice(0, 5).map((ordinal) => `${ordinal} Kapitel`);

/** Errata, [as keyed, as read, times]: see the header. */
export const ERRATA = [
  ["Vorwärts-und Rückwärtsarbeiten", "Vorwärts- und Rückwärtsarbeiten"],
  ["fünfzehn-bis siebzehnjährig", "fünfzehn- bis siebzehnjährig"],
  ["Sommer-noch Winterquartier", "Sommer- noch Winterquartier"],
  ["Himmels-und Meeresstriche", "Himmels- und Meeresstriche"],
  ["Erkenntnis-und Austauschbedürfnisses", "Erkenntnis- und Austauschbedürfnisses"],
  ["Dank-und Abschiedsliede", "Dank- und Abschiedsliede"],
  ["Urwelt-und Inselwildnis", "Urwelt- und Inselwildnis"],
  ["Irr-und Sündenweg", "Irr- und Sündenweg"],
  ["Volks-und Jugenderziehung", "Volks- und Jugenderziehung"],
  ["Ausweg-und Aussichtslosigkeit", "Ausweg- und Aussichtslosigkeit"],
  ["eher ab-als zunähme", "eher ab- als zunähme"],
  ["Berggipfel und-wände", "Berggipfel und -wände"],
  ["Inbegriff-leitend-tätiger", "Inbegriff leitend-tätiger"],
  ['Hotel "Excelsior"', "Hotel »Excelsior«"],
];

/**
 * The share of the passages as cut that may open in lower case (the corpus tests' limit for this work): a sentence
 * longer than a card is cut at its clauses, and the clause after a semicolon, a colon or a comma goes on in lower
 * case, 5 of the 636 passages (0.79%).
 */
export const START_LIMIT = 0.008;

/** The novella as sections [{ label, book, scenes }] (readGutenberg), from the Gutenberg file's text. */
export const readNovella = (text) =>
  readGutenberg(text, {
    what: ID,
    headings: LABELS.map((label) => ({ lines: [label], label })),
    errata: ERRATA,
    breaks: 1,
    typography: { dashes: "spaced" },
  });

export default {
  id: ID,
  title: "Der Tod in Venedig",
  englishTitle: "Death in Venice",
  language: "de",
  author: "Thomas Mann",
  category: "novels",
  yearLabel: "1912",
  description:
    "Der alternde Schriftsteller Gustav von Aschenbach reist nach Venedig, verfällt dort der Schönheit des polnischen Knaben Tadzio, bleibt trotz der heimlich grassierenden Cholera in der Stadt und stirbt am Strand des Lido.",
  books: [
    {
      title: "Der Tod in Venedig",
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = mannUnits(readNovella(text), helpers, { what: ID, style: "reversed" });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
