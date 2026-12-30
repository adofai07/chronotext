// Fräulein Else, Arthur Schnitzler (1862–1931): the Novelle in its first book edition, Berlin, Wien, Leipzig: Paul
// Zsolnay, 1924, the year it first appeared, in the October number of Die neue Rundschau.
//
// Source: German Wikisource, read from the Wikimedia dump of 1 December 2026 (scripts/lib/sources/wsdump.mjs): the page
// "Fräulein Else" (revision 4424330), transcluding the Seite: pages of the index "Fräulein Else", the ÖNB's scan of the
// book (ANNO-Buch 619, its pages on Wikimedia Commons). All 132 pages read are validated (quality 4, proofread twice);
// the [title, revid] pairs are pinned by their SHA-256 (REVISIONS). The DTA's import of an earlier state of this
// transcription (schnitzler_else_1924, 2012, in its complete Belletristik ZIP) was read against it word by word: the two
// places where they differ ("Sicher. Öfters.", "sympathisch ist er nicht.") read on the scans as the dump has them.
// Edition: the book edition is the author's final text; it is public domain at home (Schnitzler died in 1931) and in the
// US (published in 1924). Passages read against the scans showed no slip; the whole text was then read against an OCR
// witness, the page images read by scripts/ocr/ocr.py, and every word that differs was looked up on the scan: four
// places read otherwise and are put right (ERRATA): a letter left out where a word runs on over a page ("malen
// lassen"), the print's doubled "gar" and Else's "säh" keyed otherwise, and a full stop keyed as a comma. The witness,
// read from the small images Commons serves, reads the print's commas and full stops too unreliably to find every slip
// of punctuation.
//
// Cleaning (the de.wikisource reader of das-schloss.mjs): the page's templates and furniture go, and so do the italics
// the print sets the others' words in, against Else's own thoughts in roman ("„Du willst wirklich nicht mehr
// weiterspielen, Else?“ – „Nein, Paul, ich kann nicht mehr.“"); the speeches stay in their quotation marks and dashes,
// as printed. The print's spelling and punctuation stay ("telegraphieren", "Stubenmädel", "heut’", the dots of "ich
// flie ......"). The print sets its dash short, between spaces, which Wikisource's rules key as the en dash and the
// transcription five times as a hyphen ("Was will er –?", "Segeln –."): each is the en dash. The print sets a few bars of
// Schumann's Carnaval in music notation three times, while Else listens at the door of the music room (pp. 114, 115,
// 117); the transcription leaves a gap there. Twice the music stands between two paragraphs, which are read as they
// are; once it parts a sentence ("Alle Menschen / haben es gut"), and the paragraph is read on as one (MUSIC).
//
// Left out: the title page and its back (the printing, the copyright, the binding's designer), and the "Ende" under the
// story.
//
// Sections: the story has no parts of its own and is long (about 24,000 words), so its passages are cited by the stage
// of the story they fall in, the passages divided into five equal runs: Anfang, Erster Teil, Mitte, Letzter Teil,
// Schluss (TALE_STAGES.de in scripts/lib/corpus-rules.mjs). The print leaves no blank line between scenes: the line
// gaps were measured on every page image, and the only wide ones are the music's.
//
// Passages: grouped by singleQuoteUnits (das-schloss.mjs), which groups as storyUnits (bunte-steine.mjs) does with
// sectionUnits (die-elixiere-des-teufels.mjs: groupBlocks, which cuts a sentence longer than a card at its clauses,
// joins a fragment too short for a passage to a neighbour, closes and reopens a quotation a passage cuts, and reads every
// passage back against the text, so that nothing is left out), and follows the quotations the print sets in ‚…‘ on
// their own as well: the mother's letter, which Else reads in pieces between her thoughts, the telegrams and the
// speeches she remembers, closed where a passage cuts one and reopened in the next, as „…“ are.

import { taleStagesFor } from "../../lib/corpus-rules.mjs";
import { reading, scenesOfBlocks, singleQuoteUnits, wsBlocks, wsTexts } from "./das-schloss.mjs";

const ID = "fraeulein-else";

/** The work's page, at the revision the dump holds. */
export const PAGE = { title: "Fräulein Else", revid: 4424330 };
/** The digest of the [title, revid] pairs of the page and the Seite: pages it transcludes. */
export const REVISIONS = "28a662d8e17ed5dd6820a0a42445af9d18aba414753a2b9bb2ea57c65146276d";
/** What the book prints before the story (the title page, its back with the copyright), left out. */
export const MATTER = [
  "ARTHUR SCHNITZLER",
  "FRÄULEIN ELSE",
  "NOVELLE",
  "1924",
  "PAUL ZSOLNAY VERLAG",
  "BERLIN · WIEN · LEIPZIG",
  "Erstes bis elftes Tausend",
  "Alle Rechte vorbehalten Copyright 1924 by Paul Zsolnay Verlag, Berlin, Wien, Leipzig Druck der Gesellschaft für graphische Industrie, Wien VI Einbandentwurf Rudolf Geyer",
];
/**
 * Where the print sets a few bars of Schumann's Carnaval in music notation, which the transcription leaves as a gap
 * that parts the paragraph: [the words before it, the words after it], the paragraph read on as one.
 */
export const MUSIC = [["Alle Menschen", "haben es gut"]];
/** The print's typography where the transcription keys it otherwise (typography in das-schloss.mjs). */
const EXPECTED = { hyphens: 5 };
/**
 * Errata, [as transcribed, as printed], each read on the scan: where the transcription departs from the print, found by
 * an OCR witness (see the header).
 */
export const ERRATA = [
  // A letter left out where a word runs on from one page to the next (pp. 104–105).
  ["so malen assen.", "so malen lassen."],
  // Words as the print has them: its doubled "gar", Else's "säh" (pp. 97, 100).
  ["Wenn es mich gar zu sehr grausen", "Wenn es mich gar gar zu sehr grausen"],
  ["Da sah ich aus wie eine Verrückte", "Da säh ich aus wie eine Verrückte"],
  // A full stop keyed as a comma, the word after it then in lower case (p. 74).
  ["Guten Morgen, meine Herren, öffnen Sie das Tor", "Guten Morgen, meine Herren. Öffnen Sie das Tor"],
];

export const STAGES = taleStagesFor("de");

/** The story's blocks, without the front matter and the "Ende" under it, each paragraph the music parts read as one. */
export function story(wikitext) {
  const blocks = wsBlocks(wikitext, { from: "{{BlockSatzStart}}", to: "{{BlockSatzEnd}}", what: ID });
  const matter = blocks.slice(0, MATTER.length).map((block) => block.text);
  if (JSON.stringify(matter) !== JSON.stringify(MATTER)) throw new Error(`${ID}: the front matter reads ${JSON.stringify(matter)}`);
  const text = blocks.slice(MATTER.length);
  const end = text.pop();
  if (end?.kind !== "centred" || end.text !== "Ende") throw new Error(`${ID}: the text ends on ${JSON.stringify(end)}`);
  for (const [before, after] of MUSIC) {
    const k = text.findIndex((block, i) => block.text?.endsWith(before) && text[i + 1]?.text?.startsWith(after));
    if (k < 0 || text.findIndex((block, i) => i > k && block.text?.endsWith(before)) >= 0) throw new Error(`${ID}: the music after "${before}" is not found once`);
    text.splice(k, 2, { kind: "p", text: `${text[k].text} ${text[k + 1].text}` });
  }
  return text;
}

/**
 * The work's units: the story grouped by singleQuoteUnits (das-schloss.mjs), which follows the quotations in ‚…‘ as well
 * as those in „…“, cited by the stage of the story they fall in.
 */
export function workUnits([wikitext], helpers) {
  const text = reading({ errata: ERRATA, expected: EXPECTED, what: ID });
  const scenes = scenesOfBlocks(story(wikitext), text.read, { what: ID });
  text.check();
  const units = singleQuoteUnits(scenes, helpers, { section: ID, what: ID });
  return units.map((unit, i) => ({ ...unit, section: STAGES[Math.floor((i * STAGES.length) / units.length)] }));
}

export default {
  id: ID,
  title: "Fräulein Else",
  englishTitle: "Fräulein Else",
  language: "de",
  author: "Arthur Schnitzler",
  category: "novels",
  yearLabel: "1924",
  description:
    "Die neunzehnjährige Else soll in einem Hotel in San Martino den Kunsthändler Dorsday um das Geld für ihren verschuldeten Vater bitten, und als er verlangt, sie dafür nackt zu sehen, entblößt sie sich vor allen im Musiksalon des Hotels und nimmt Veronal, ganz in ihrem inneren Monolog erzählt.",
  books: [
    {
      title: "Fräulein Else",
      load: () => wsTexts([PAGE], { sha256: REVISIONS, what: ID }),
      units: (wikitexts, helpers) => {
        const units = workUnits(wikitexts, helpers);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
