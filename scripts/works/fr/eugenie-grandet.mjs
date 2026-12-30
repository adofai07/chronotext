// Eugénie Grandet, Honoré de Balzac (first published in 1833), in the text of La Comédie humaine.
//
// Source: Project Gutenberg #49482, "La Comédie humaine - Volume 05. Scènes de la vie de Province - Tome 01" (released
// 18 July 2015, produced by Claudine Corbasson, Hans Pieterse and the Online Distributed Proofreading Team from page
// images of The Internet Archive's Canadian Libraries), the file fetchText caches as .cache/gutenberg/49482.txt, pinned
// by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). It transcribes the fifth volume of the Houssiaux
// edition of La Comédie humaine (a printing of 1874), the reissue of the Furne edition of 1842–1848, the last Balzac
// revised himself, which it reprints page for page: no Furne printing of this volume has been transcribed, and set
// against the one that has (Le Père Goriot, Furne 1843, beside the Houssiaux 1855 text) the two agree word for word but
// for a misprint. Edition: Balzac's final printed text, not the "Furne corrigé" (his handwritten corrections on his own
// copy, found only in twentieth-century critical editions, whose editors' work is avoided). The transcribers mended the
// printer's slips, which they list at the end, and the punctuation here and there.
//
// What is taken: the dedication "A Maria" and the novel, from "Il se trouve dans certaines provinces des maisons" to
// "les corruptions du monde.", with Balzac's place and date under it ("Paris, septembre 1833."). Left out: the
// transcribers' "Au lecteur" note, the title pages, Ursule Mirouët (the volume's first work) and Pierrette (its last),
// the [Illustration] lines with their captions, the table of contents and the transcribers' list of corrections.
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—); French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), in place of the transcription's unspaced marks and
// of the dashes it runs together with the words on either side. The print's spelling stays ("cortége",
// "très-généreux").
//
// Lines set apart, as the print sets them in small type or verse: the letters (Guillaume Grandet's to his brother,
// Charles's to Eugénie, Eugénie's to Charles, each paragraph on a line of its own, its signature too), the notice in
// the newspaper and the scraps of song; each line of verse is kept on a line of its own, and the prose after them
// starts a line again.
//
// Quotations: the print breaks off the letters it reads out with the reader's words, set as narration inside the
// quotation, and carries the letter on after them with a guillemet de suite (Charles's song as he signs, "—Tan, ta,
// ta…, en signant: / »Votre dévoué cousin,"; Eugénie's words as she reads des Grassins's letter, "—Un mois! se dit
// Eugénie…"). Each such interlude (INTERLUDES) shares its passage with the quoted sentences on either side of it, so
// that no passage opens or closes it with a guillemet as quoted words. Two of des Grassins's paragraphs open with a
// guillemet de suite before the dots of words left out ("»..... Il m'a fallu"), which the corpus rules read as a
// closing mark (continuesAngle in scripts/lib/chunker.mjs knows a guillemet de suite by the word after it): the two
// passages that hold them look unpaired to those rules, as the print sets them.
//
// Sections: the dedication ("Dédicace"), then the novel, which has no divisions in this edition (Balzac took out the
// chapter titles of the earlier editions): each passage is cited by the stage of the novel it falls in, its passages in
// five equal runs, as a tale with no parts of its own is (Début, Première partie, Milieu, Dernière partie, Fin:
// TALE_STAGES.fr).
//
// Grouping: as for Le Père Goriot (readComedie and groupComedie in le-pere-goriot.mjs, the reader of the Comédie
// humaine volumes): groupCut, a sentence longer than a card cut at its clauses, nothing left out, no sentence ending
// inside a line set apart or a quotation inside another, and every passage read back against the text, character by
// character.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { DEDICATION, groupComedie, readComedie, stageUnits } from "./le-pere-goriot.mjs";

const ID = "eugenie-grandet";
const GUTENBERG = 49482;
const SHA256 = "65abb2f6f4becc8bb5263e881086a85fc68114e6b84325c78d892355b2581583";
const TITLE = "Eugénie Grandet";

/** Where the novel is in the volume: the heading it opens under, and the heading of the work after it. */
const VOLUME = { title: ["EUGÉNIE GRANDET."], end: ["LES CÉLIBATAIRES."] };

/**
 * The openings of the paragraphs of narration the print sets inside a letter read out, which it carries on after them
 * with a guillemet de suite (interludes, see quotationFaults in le-pere-goriot.mjs): Charles's song as he signs his
 * letter, and Eugénie's words as she reads des Grassins's.
 */
export const INTERLUDES = ["—\u00A0Tan, ta, ta.", "—\u00A0Un mois\u202F!", "Après une pause, elle reprit la lettre.", "—\u00A0Il m'écrivait donc au moment où"];

/**
 * How many paragraphs (or lines set apart) carry on with « a quotation still open, as the print sets a letter's heading,
 * its text and its signature; each becomes the guillemet de suite (reopenQuotations in le-pere-goriot.mjs).
 */
const REOPENED = 0;

/** The work as [label, paragraphs] in reading order: the dedication, and the novel (labelled null). */
export function sectionsOf(text) {
  const { sections, stats } = readComedie(text, { id: ID, volume: `Gutenberg #${GUTENBERG}`, ...VOLUME });
  if (sections.map(({ label }) => String(label)).join("|") !== `${DEDICATION}|null`) throw new Error(`${ID}: sections ${sections.map(({ label }) => label)}`);
  if (stats.illustrations !== 3) throw new Error(`${ID}: ${stats.illustrations} illustrations`);
  if (stats.reopened.length !== REOPENED) throw new Error(`${ID}: ${stats.reopened.length} quotations reopened with «, not ${REOPENED}:\n${stats.reopened.join("\n")}`);
  return sections.map(({ label, paragraphs }) => [label, paragraphs]);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Eugénie Grandet",
  language: "fr",
  author: "Honoré de Balzac",
  category: "novels",
  yearLabel: "1833",
  description: "À Saumur, la fille de l'avare Grandet, l'ancien tonnelier devenu millionnaire, donne son cœur et son or à son cousin Charles, qui part chercher fortune aux Indes.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const [[dedication, front], [, body]] = sectionsOf(text);
        const stats = {};
        const units = [
          ...groupComedie(front, helpers, { id: ID, section: dedication }).map((unit) => ({ section: dedication, ...unit })),
          ...stageUnits(groupComedie(body, helpers, { id: ID, section: "le roman", interludes: INTERLUDES, stats })),
        ];
        if (stats.interludes !== INTERLUDES.length) throw new Error(`${ID}: ${stats.interludes} interludes found, not ${INTERLUDES.length}`);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
