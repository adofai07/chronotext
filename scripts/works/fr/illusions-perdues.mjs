// Illusions perdues, Honoré de Balzac (Les Deux Poètes, 1837; Un grand homme de province à Paris, 1839; Ève et David,
// 1843), in the text of La Comédie humaine.
//
// Source: Project Gutenberg #54723, "La Comédie humaine - Volume 08. Scènes de la vie de Province - Tome 04" (released
// 14 May 2017, produced by Claudine Corbasson, Hans Pieterse and the Online Distributed Proofreading Team from page
// images of The Internet Archive's Canadian Libraries), the file fetchText caches as .cache/gutenberg/54723.txt, pinned
// by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). It transcribes the eighth volume of the
// Houssiaux edition of La Comédie humaine (a printing of 1874), the reissue of the Furne edition of 1842–1848, the last
// Balzac revised himself, which it reprints page for page (set against the one Furne volume that has been transcribed,
// Le Père Goriot's of 1843, the Houssiaux text agrees word for word but for a misprint). Edition: Balzac's final
// printed text, not the "Furne corrigé" (his handwritten corrections on his own copy, found only in twentieth-century
// critical editions, whose editors' work is avoided). The whole volume is the novel. The transcribers mended the
// printer's slips, which they list at the end, and the punctuation here and there.
//
// What is taken: the dedication to Victor Hugo and the three parts, from "A l'époque où commence cette histoire" to "Il
// se dit persécuté par les républicains.", with Balzac's dates under it ("1835-1843."). Left out: the transcribers' "Au
// lecteur" note, the title pages, the [Illustration] lines with their captions, the table of contents and the
// transcribers' list of corrections.
//
// Cleaning, typography only: the transcribers' _underscores_ for italics and =signs= for bold go (the count's visiting
// card), and the dash is the print's (—); French spacing is set on every paragraph and line as it is read
// (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on
// each side of a dash, U+00A0 after one that opens a line or follows punctuation), in place of the transcription's
// unspaced marks and of the dashes it runs together with the words on either side. The print's own marks stay: the ⁂
// that opens a paragraph of a newspaper's gossip, "0/0" for per cent. The print's spelling stays ("privilége",
// "très-redoutable"). Two closing guillemets the print leaves out are put in (ERRATA), and the eight quotations it
// carries on by reopening them with « (a letter's heading, its text and its signature; the newspaper's paragraphs) are
// carried on with the guillemet de suite instead (REOPENED).
//
// Lines set apart, as the print sets them in small type or verse: Lucien's poems (the ode "A Elle", the sonnets of Les
// Marguerites under their titles, the sonnet the newspaper prints against him), the songs at the supper, the letters
// and documents (each paragraph on a line of its own, its signature and heading too), Lucien's article on the
// Panorama-Dramatique, the newspaper's paragraphs, the invitation and the visiting card, and the two accounts: the
// Cointets' "compte de retour" and the bill of costs of Métivier's suit. Each line of verse is kept on a line of its
// own, and the prose after them starts a line again. An account is set as lines, an item the transcription wraps over
// several lines on one line, its columns one space apart; the rules under its columns go, and so does the » it sets in
// the centimes column for none (NO_CENTIMES), which is table layout and no quotation mark ("Commandement 5 50",
// "Signification dudit 10").
//
// Sections: the dedication ("Dédicace") and the three parts, each by its number and its title as the table of contents
// prints it ("Première partie. Les deux poètes").
//
// Grouping: as for Le Père Goriot (readComedie and groupComedie in le-pere-goriot.mjs, the reader of the Comédie
// humaine volumes): groupCut, a sentence longer than a card cut at its clauses, nothing left out, no sentence ending
// inside a line set apart or a quotation inside another, and every passage read back against the text, character by
// character. "fr." is an abbreviation here ("1,037 fr. 45 c."), as French writes francs.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { DEDICATION, groupComedie, readComedie } from "./le-pere-goriot.mjs";

const ID = "illusions-perdues";
const GUTENBERG = 54723;
const SHA256 = "e9b279daccacfb16e2d331ae97f70fc122e760a18247410655f62e3b97884fbc";
const TITLE = "Illusions perdues";

/** The parts, as headed, and the sections they are cited as, with their titles as the table of contents prints them. */
export const PARTS = [
  [["PREMIÈRE PARTIE.", "LES DEUX POÈTES."], "Première partie. Les deux poètes"],
  [["DEUXIÈME PARTIE.", "UN GRAND HOMME DE PROVINCE A PARIS."], "Deuxième partie. Un grand homme de province à Paris"],
  [["TROISIÈME PARTIE.", "ÈVE ET DAVID."], "Troisième partie. Ève et David"],
];

/** Where the novel is in the volume: the heading it opens under, and the line the volume's own matter opens with. */
const VOLUME = { title: ["ILLUSIONS PERDUES"], end: ["FIN DU HUITIÈME VOLUME."], parts: PARTS };

/**
 * [the text as the transcription has it, as it is read, how many times]: the two closing guillemets the print leaves out
 * (after Louise's note to Lucien, and after Lucien's thoughts at the supper), each checked on the scan through
 * fr.wikisource's validated transcription of the same Houssiaux volume (pages 125 and 266 of "Balzac - Œuvres
 * complètes, éd. Houssiaux, 1874, tome 8.djvu"), whose proofreaders add them as corrections too.
 */
const ERRATA = [
  ["mille choses à vous dire?\n", "mille choses à vous dire?»\n", 1],
  ["surtout quand je n'aime encore personne.\n", "surtout quand je n'aime encore personne.»\n", 1],
];

/** The first lines of the two accounts, each read as lines (accountLines in le-pere-goriot.mjs). */
const ACCOUNTS = ["_Principal_                                  1,000", "_Billet du 30 avril dernier, souscrit par Séchard"];
/** How many » the accounts set in the centimes column for none. */
const NO_CENTIMES = 15;
/** How many illustrations the volume has inside the novel. */
const ILLUSTRATIONS = 7;

/** The sentence rules' own words: "fr." for francs before the centimes. */
const SENTENCES = { abbreviations: new Set(["fr"]) };

/**
 * How many paragraphs (or lines set apart) carry on with « a quotation still open, as the print sets a letter's heading,
 * its text and its signature; each becomes the guillemet de suite (reopenQuotations in le-pere-goriot.mjs).
 */
const REOPENED = 8;

/** The work as [label, paragraphs] in reading order: the dedication and the three parts. */
export function sectionsOf(text) {
  const { sections, stats } = readComedie(text, { id: ID, volume: `Gutenberg #${GUTENBERG}`, ...VOLUME, accounts: ACCOUNTS, errata: ERRATA });
  const labels = [DEDICATION, ...PARTS.map(([, label]) => label)];
  if (sections.map(({ label }) => label).join("|") !== labels.join("|")) throw new Error(`${ID}: sections ${sections.map(({ label }) => label)}`);
  if (stats.noCentimes !== NO_CENTIMES) throw new Error(`${ID}: ${stats.noCentimes} » for no centimes, not ${NO_CENTIMES}`);
  if (stats.illustrations !== ILLUSTRATIONS) throw new Error(`${ID}: ${stats.illustrations} illustrations, not ${ILLUSTRATIONS}`);
  if (stats.reopened.length !== REOPENED) throw new Error(`${ID}: ${stats.reopened.length} quotations reopened with «, not ${REOPENED}:\n${stats.reopened.join("\n")}`);
  return sections.map(({ label, paragraphs }) => [label, paragraphs]);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Lost Illusions",
  language: "fr",
  author: "Honoré de Balzac",
  category: "novels",
  yearLabel: "1837–1843",
  description: "Le jeune poète Lucien de Rubempré quitte Angoulême pour Paris, où le journalisme et la librairie le corrompent, tandis que son ami l'imprimeur David Séchard s'épuise à inventer un papier nouveau.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = sectionsOf(text).flatMap(([section, paragraphs]) =>
          groupComedie(paragraphs, helpers, { id: ID, section, sentences: SENTENCES }).map((unit) => ({ section, ...unit })),
        );
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
