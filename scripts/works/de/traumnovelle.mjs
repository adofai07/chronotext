// Traumnovelle, Arthur Schnitzler (1862–1931): the Novelle in its first book edition, Berlin: S. Fischer, 1926, after
// its first printing in the magazine Die Dame (December 1925 to March 1926); Schnitzler's final text.
//
// Source: German Wikisource, read from the Wikimedia dump of 1 December 2026 (scripts/lib/sources/wsdump.mjs): the page
// "Traumnovelle" (revision 4424317), transcluding the Seite: pages of the index "Schnitzler Traumnovelle.djvu", the ÖNB's
// scan of the book (ANNO-Buch 624, the DjVu on Wikimedia Commons). All 137 pages read are validated (quality 4); the
// [title, revid] pairs are pinned by their SHA-256 (REVISIONS). The DTA's import of an earlier state of this
// transcription (schnitzler_traumnovelle_1926, 2012, in its complete Belletristik ZIP) was read against it word by word:
// at each of the twenty places where they differ, the scan reads as the dump has it. Edition: the book edition is the
// author's final text; it is public domain at home (Schnitzler died in 1931) and in the US (published in 1926).
//
// Cleaning (the de.wikisource reader of das-schloss.mjs): the page's templates and furniture go, the letter-spaced words
// keep their letters; the print's spelling and punctuation stay ("Kostüm", "Centi Morphin", Nachtigall's "heechstens",
// "Jetzt äben?", the dots "nacht . . ."), and so does its slip "einer blutroter Mund". The print sets an em dash, which
// Wikisource's rules key as an en dash: each is the em dash (251); one apostrophe keyed straight is the curved one.
// Errata (ERRATA): though validated, the transcription departs from the print in places, as reading passages against
// the scans showed; so the whole text was read against an OCR witness, the scans read by scripts/ocr/ocr.py, and every
// word that differs, and every comma one has where the other has none, was looked up on the scan. Twenty-two places
// read otherwise on the scan and are put right: words a later edition has instead ("Herrn" for "Herren", "anderen" for
// "andern", "Mittagsstunde", "Überzieher" for the print's "Ueberzieher"), a word or a "zu" left out, the print's slip
// "einer" silently corrected, letters and commas, and five commas the print sets inside the closing mark („Neun Uhr,“
// sagte der Vater) keyed outside it. The witness reads the print's commas and full stops too unreliably to find every
// slip of punctuation; slips of words and letters it finds.
//
// Left out: the title page and its back (the woodcut's makers, the printing, the copyright), the half-title, and the
// "Ende" under the story.
//
// Sections: the seven chapters, labelled with their numbers as the print heads them ("1" to "7"). The print leaves no
// blank line between scenes inside a chapter: the line gaps were measured on every page image.
//
// Passages: each chapter grouped by storyUnits (bunte-steine.mjs), which groups with sectionUnits
// (die-elixiere-des-teufels.mjs: groupBlocks, which cuts a sentence longer than a card at its clauses, joins a fragment
// too short for a passage to a neighbour, closes and reopens a quotation a passage cuts, and reads every passage back
// against the text, so that nothing is left out).

import { storyUnits } from "./bunte-steine.mjs";
import { reading, scenesOfBlocks, wsBlocks, wsTexts } from "./das-schloss.mjs";

const ID = "traumnovelle";

/** The work's page, at the revision the dump holds. */
export const PAGE = { title: "Traumnovelle", revid: 4424317 };
/** The digest of the [title, revid] pairs of the page and the Seite: pages it transcludes. */
export const REVISIONS = "8437e148622a6e5f1d4fbf5fd3f9a21f34097d7e593c8e22c3adae983022f312";
/** What the book prints before the story (the title page, its back with the copyright, the half-title), left out. */
export const MATTER = [
  "TRAUMNOVELLE",
  "VON",
  "ARTHUR SCHNITZLER",
  "S. FISCHER VERLAG / BERLIN 1926",
  "TITELBILD VON HANS MEID / IN HOLZ GESCHNITTEN VON OSKAR BANGEMANN",
  "1. bis 25. Auflage / Alle Rechte vorbehalten Copyright 1926 by S. Fischer Verlag A.-G., Berlin",
  "TRAUMNOVELLE",
];
/** The chapters' headings, as printed. */
export const CHAPTERS = ["1", "2", "3", "4", "5", "6", "7"];
/** The print's dash: an em dash, which Wikisource's rules key as an en dash. */
const DASH = "—";
/** The print's typography where the transcription keys it otherwise (typography in das-schloss.mjs). */
const EXPECTED = { dashes: 251, apostrophes: 1 };
/**
 * Errata, [as transcribed, as printed], each read on the scan: where the transcription departs from the print, found by
 * reading passages against the scans and by an OCR witness (see the header).
 */
export const ERRATA = [
  // Words and letters (pp. 52, 53, 59, 62, 68, 73, 77, 89, 92, 96, 117, 120, 126, 133, 136).
  ["„Dieses entspricht Ihrer Größe", "„Diese entspricht Ihrer Größe"],
  ["zwei schlanke junge Herrn in Frack", "zwei schlanke junge Herren in Frack"],
  ["leuchtete ein blutroter Mund", "leuchtete einer blutroter Mund"],
  ["und geradewegs zu Fridolin", "und geradeswegs zu Fridolin"],
  ["Die ändern männlichen Masken", "Die andern männlichen Masken"],
  [", was ihr bevorstand, was sie nun", ", was ihr nun bevorstand, was sie nun"],
  ["Er schwor sich, nicht zu ruhen", "Er schwor sich zu, nicht zu ruhen"],
  ["mit einem streng fragenden Blick", "mit einem strenge fragenden Blick"],
  ["und er schwor sich, sie alle zu Ende", "und er schwor sich zu, sie alle zu Ende"],
  ["wegen ihres Fräulein Tochter", "wegen Ihres Fräulein Tochter"],
  ["in dunklem Überzieher", "in dunklem Ueberzieher"],
  ["um die Mittagsstunde", "um die Mittagstunde"],
  ["Leichentischen war nur die geringere", "Leichentischen waren nur die geringere"],
  ["über die anderen waren Leinentücher", "über die andern waren Leinentücher"],
  ["durchdrang seine Herz", "durchdrang sein Herz"],
  ["an die Zimmertür klopfte und mit den gewohnten Geräuschen", "an die Zimmertür klopfte, und, mit den gewohnten Geräuschen"],
  // The comma the print sets inside the closing mark, before the words that name the speaker (pp. 1, 7, 51, 52, 54).
  ["„Neun Uhr“, sagte der Vater", "„Neun Uhr,“ sagte der Vater"],
  ["des Morgens gesehen“, erwiderte", "des Morgens gesehen,“ erwiderte"],
  ["„Meine Herren“, rief Gibiser", "„Meine Herren,“ rief Gibiser"],
  ["„Nein“, sagte die Pierrette", "„Nein,“ sagte die Pierrette"],
  ["„Nun, mein Herr“, entgegnete Gibiser", "„Nun, mein Herr,“ entgegnete Gibiser"],
  // A comma left out before a dash (p. 47).
  ["‚gefährlich‘ ist — vielleicht", "‚gefährlich‘ ist, — vielleicht"],
];

/** The novella as [{ label, blocks }], a chapter each, labelled with its number as printed; the "Ende" under it left out. */
export function chapters(wikitext) {
  const blocks = wsBlocks(wikitext, { from: "{{BlockSatzStart}}", to: "{{BlockSatzEnd}}", what: ID });
  const first = blocks.findIndex((block) => block.kind === "centred" && block.text === CHAPTERS[0]);
  const matter = blocks.slice(0, first).map((block) => block.text);
  if (JSON.stringify(matter) !== JSON.stringify(MATTER)) throw new Error(`${ID}: the front matter reads ${JSON.stringify(matter)}`);
  const end = blocks.at(-1);
  if (end.kind !== "centred" || end.text !== "Ende") throw new Error(`${ID}: the text ends on ${JSON.stringify(end)}`);
  const out = [];
  for (const block of blocks.slice(first, -1)) {
    if (block.kind === "centred") {
      if (block.text !== CHAPTERS[out.length]) throw new Error(`${ID}: the heading "${block.text}" after chapter ${out.length}`);
      out.push({ label: block.text, blocks: [] });
    } else out.at(-1).blocks.push(block);
  }
  if (out.length !== CHAPTERS.length) throw new Error(`${ID}: ${out.length} chapters`);
  return out;
}

/** The work's units: each chapter grouped by storyUnits (bunte-steine.mjs). */
export function workUnits([wikitext], helpers) {
  const text = reading({ errata: ERRATA, expected: EXPECTED, dash: DASH, what: ID });
  const sections = chapters(wikitext).map(({ label, blocks }) => ({ label, scenes: scenesOfBlocks(blocks, text.read, { what: `${ID}: ${label}` }) }));
  text.check();
  return sections.flatMap(({ label, scenes }) => storyUnits(scenes, helpers, { section: label, what: ID }));
}

export default {
  id: ID,
  title: "Traumnovelle",
  englishTitle: "Dream Story",
  language: "de",
  author: "Arthur Schnitzler",
  category: "novels",
  yearLabel: "1926",
  description:
    "Nach einer Redoute gestehen sich der Wiener Arzt Fridolin und seine Frau Albertine heimliche Begierden, und Fridolin irrt eine Nacht lang durch die Stadt bis in eine geheime Maskengesellschaft, aus der ihn eine Unbekannte um den Preis ihres Lebens auslöst, während Albertine im Traum ihren Verrat an ihm erlebt.",
  books: [
    {
      title: "Traumnovelle",
      load: () => wsTexts([PAGE], { sha256: REVISIONS, what: ID }),
      units: (wikitexts, helpers) => {
        const units = workUnits(wikitexts, helpers);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
