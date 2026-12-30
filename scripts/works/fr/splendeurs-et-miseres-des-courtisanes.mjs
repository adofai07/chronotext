// Splendeurs et misères des courtisanes, Honoré de Balzac (published in parts from 1838 to 1847, the fourth, La
// Dernière Incarnation de Vautrin, in 1847), in the text of La Comédie humaine.
//
// Source: three Project Gutenberg files, each a volume of the Houssiaux edition of La Comédie humaine, produced by
// Claudine Corbasson, Hans Pieterse and the Online Distributed Proofreading Team from page images of The Internet
// Archive's Canadian Libraries, the files fetchText caches as .cache/gutenberg/<id>.txt, each pinned by its SHA-256
// (gutenbergText in scripts/lib/sources/gutenberg.mjs):
//   - #60551, "Volume 11. Scènes de la vie parisienne - Tome 03" (released 22 October 2019; a printing of 1870): the
//     dedication and the first two parts, Esther heureuse and A combien l'amour revient aux vieillards;
//   - #67264, "Volume 12. Scènes de la vie parisienne et scènes de la vie politique" (released 28 January 2022; 1868):
//     the third part, Où mènent les mauvais chemins;
//   - #77519, "Volume 18" (released 21 December 2025; 1877): the fourth part, La Dernière Incarnation de Vautrin.
// Edition: the Houssiaux edition reissues the Furne edition of 1842–1848, the last Balzac revised himself, page for
// page (set against the one Furne volume that has been transcribed, Le Père Goriot's of 1843, the Houssiaux text agrees
// word for word but for a misprint), so the first three parts are Balzac's final printed text, not the "Furne corrigé"
// (his handwritten corrections on his own copy, found only in twentieth-century critical editions, whose editors' work
// is avoided). The fourth part, finished in 1847, entered La Comédie humaine only in Houssiaux's supplementary
// eighteenth volume (1855), its first collected text, of which #77519 is a later printing. The transcribers mended the
// printer's slips, which they list at the end of each volume, and the punctuation here and there.
//
// What is taken: the dedication to the prince Alfonso Serafino di Porcia and the four parts, from "En 1824, au dernier
// bal de l'Opéra" to "Jacques Collin s'est retiré vers 1845.", with Balzac's place and date at the end of the third
// part ("Paris, mars 1846."). The fourth part reprints Lucien's last letter to Carlos Herrera, which the third gives in
// full, as Jacques Collin reads it again: Balzac's own repetition, kept. Left out: the transcribers' notes, the title
// pages, the other works of the three volumes, the [Illustration] lines with their captions, the tables of contents,
// the transcribers' lists of corrections, and Balzac's one footnote, on the parricides in the bagnes (the corpus keeps
// no footnotes, the author's own included), with its call.
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—; the fourth part's transcription types the dash itself); French spacing is set on every paragraph and line as it
// is read (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a
// space on each side of a dash, U+00A0 after one that opens a line or follows punctuation), in place of the
// transcription's unspaced marks and of the dashes it runs together with the words on either side. The transcriptions'
// apostrophes (’) stay as they type them. The print's spelling stays ("long-temps", "complétement").
//
// Lines set apart, as the print sets them in small type: the letters (Esther's, Nucingen's, Lucien's last letters and
// his will, each paragraph on a line of its own, its heading and signature too), the reports on Carlos Herrera and on
// Lucien, and Georges d'Estourny's visiting card. The rows of asterisks in the third part part its scenes: no passage
// runs across one.
//
// Sections: the dedication ("Dédicace") and the four parts, each by its number and its title as the volumes' tables of
// contents print them ("Première partie. Esther heureuse"; the fourth, which has no table, as headed).
//
// Grouping: as for Le Père Goriot (readComedie and groupComedie in le-pere-goriot.mjs, the reader of the Comédie
// humaine volumes): groupCut, a sentence longer than a card cut at its clauses, nothing left out, no sentence ending
// inside a line set apart or a quotation inside another, and every passage read back against the text, character by
// character. The fourth part's copy of Lucien's letter is grouped by itself, in longer passages, so that none repeats a
// passage of the third part's copy word for word (LETTER). The seven closing guillemets the fourth part's print leaves
// out are put in, and so is the second of two it sets as one, as ERRATA says, each checked on the first collected
// printing.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { BREAK, DEDICATION, groupComedie, readComedie } from "./le-pere-goriot.mjs";

const ID = "splendeurs-et-miseres-des-courtisanes";
const TITLE = "Splendeurs et misères des courtisanes";
/** The heading the novel opens under in each volume. */
const HEADING = ["SPLENDEURS ET MISÈRES", "DES COURTISANES."];

/**
 * The three volumes: the Gutenberg file, its pin, the heading of what follows the novel in it, its parts (as headed, and
 * the sections they are cited as), its illustrations inside the novel, and how many paragraphs carry on with « a
 * quotation still open (reopenQuotations in le-pere-goriot.mjs).
 */
export const VOLUMES = [
  {
    gutenberg: 60551,
    sha256: "3e2fbbf7bd482c94a4b24a0db5846912f9a63604067399737a18a1950ef84055",
    end: ["FIN DU ONZIÈME VOLUME."],
    parts: [
      [["PREMIÈRE PARTIE.", "ESTHER HEUREUSE."], "Première partie. Esther heureuse"],
      [["DEUXIÈME PARTIE.", "A COMBIEN L’AMOUR REVIENT AUX VIEILLARDS."], "Deuxième partie. A combien l’amour revient aux vieillards"],
    ],
    illustrations: 3,
    reopened: 0,
  },
  {
    gutenberg: 67264,
    sha256: "08d610072be8e92b5a4194512461573b1fe4b80de680753230b5bf71cf7b53a1",
    end: ["UN PRINCE DE LA BOHÊME."],
    parts: [[["TROISIÈME PARTIE.", "OÙ MÈNENT LES MAUVAIS CHEMINS."], "Troisième partie. Où mènent les mauvais chemins"]],
    illustrations: 0,
    reopened: 0,
  },
  {
    gutenberg: 77519,
    sha256: "41793bea13cd5fe0e13dd1baebfefabe2febaa5ac90685cb4a97dd21b4ff68fa",
    end: ["QUATRIÈME LIVRE", "SCÈNES DE LA VIE POLITIQUE."],
    parts: [[["QUATRIÈME PARTIE.", "LA DERNIÈRE INCARNATION DE VAUTRIN."], "Quatrième partie. La dernière incarnation de Vautrin"]],
    illustrations: 1,
    reopened: 0,
  },
];

/**
 * [the text as the transcription has it, as it is read, how many times], by volume. The fourth part's print leaves
 * quotations open that the corpus reads by their marks (each checked in its first collected printing, Houssiaux, 1855,
 * tome XVIII, through fr.wikisource's transcription, "Balzac - Œuvres complètes, éd. Houssiaux, 1855, tome 18.djvu",
 * pages 6, 44, 81, 100, 101 and 121, which has them as this print does):
 *   - the closing guillemet left out at the end of five speeches it opens with one, before the next speaker's dash
 *     (Popinot's, as Camusot reports it; the prison governor's and lord Durham's, where it closes only the last reply of
 *     their exchange; the procureur général's; Jacques Collin's, over three paragraphs), and at the end of the two
 *     paragraphs in which Collin's speech goes on after the narration with a guillemet de suite ("»Je tiens
 *     l'honneur…", which the 1855 printing opens with «; "»Adieu, mon cher…"): each is put in, as the transcribers
 *     mended the printer's other slips;
 *   - the duchesse de Maufrigneuse's words, which quote madame de Nucingen's cry ("…de la Méditerranée: —«Mon Dieu!
 *     sauvez-moi, et plus jamais!»"), the print closing both with one guillemet, as it then did: the second is put in,
 *     so that each quotation closes with its own ("» »").
 */
const ERRATA = {
  77519: [
    ["s’agirait alors de l’apoplexie de Pichegru...\n", "s’agirait alors de l’apoplexie de Pichegru...»\n", 1],
    ["des _tantes_...\n", "des _tantes_...»\n", 1],
    ["fit lord Durham, et qu’est-ce?\n", "fit lord Durham, et qu’est-ce?»\n", 1],
    ["plus jamais!» Certes, voici deux journées", "plus jamais!»» Certes, voici deux journées", 1],
    ["lègue trois cent mille\nfrancs...\n", "lègue trois cent mille\nfrancs...»\n", 1],
    ["que je vous dis est la vérité...\n", "que je vous dis est la vérité...»\n", 1],
    ["je suis plus fort que vous.\n", "je suis plus fort que vous.»\n", 1],
    ["l’exemple en vous embrassant...\n", "l’exemple en vous embrassant...»\n", 1],
  ],
};

/**
 * Lucien's last letter to Carlos Herrera, which the third part gives in full and the fourth again, as Jacques Collin
 * reads it: its heading, and its signature. The fourth part's copy, a little different in its wording, its punctuation
 * and its paragraphs (it has one paragraph more), is grouped by itself, its paragraphs as one, in longer passages than
 * the rest (these budgets, groupProse's, for English and scaled for French), so that its passages run on from one
 * paragraph into the next where the third part's end with theirs, and none repeats a passage of the third part's word
 * for word: a passage that stood twice in a work could not be placed by its text.
 */
const LETTER = { heading: "A L’ABBÉ CARLOS HERRERA.", signature: "»\u202FLUCIEN.\u202F»" };
const REPEATED_LETTER = { min: 320, target: 450, max: 600, maxSentences: 8 };

/** Where the letter is in a part's paragraphs: [its heading, after its signature]. */
function letterIn(paragraphs) {
  const from = paragraphs.findIndex((p) => p.text === LETTER.heading);
  const to = paragraphs.findIndex((p, i) => i > from && p.text === LETTER.signature) + 1;
  if (from < 0 || to <= from || paragraphs.slice(from, to).includes(BREAK)) throw new Error(`${ID}: Lucien's letter is not found in the fourth part`);
  return [from, to];
}

/** The work as [label, paragraphs] in reading order: the dedication and the four parts. */
export function sectionsOf(volumes) {
  const sections = VOLUMES.flatMap((volume, v) => {
    const read = readComedie(volumes[v], { id: ID, volume: `Gutenberg #${volume.gutenberg}`, title: HEADING, end: volume.end, parts: volume.parts, errata: ERRATA[volume.gutenberg] ?? [] });
    if (read.stats.illustrations !== volume.illustrations) throw new Error(`${ID}: ${read.stats.illustrations} illustrations in #${volume.gutenberg}, not ${volume.illustrations}`);
    if (read.stats.reopened.length !== volume.reopened) throw new Error(`${ID}: ${read.stats.reopened.length} quotations reopened with « in #${volume.gutenberg}, not ${volume.reopened}:\n${read.stats.reopened.join("\n")}`);
    return read.sections;
  });
  const labels = [DEDICATION, ...VOLUMES.flatMap(({ parts }) => parts.map(([, label]) => label))];
  if (sections.map(({ label }) => label).join("|") !== labels.join("|")) throw new Error(`${ID}: sections ${sections.map(({ label }) => label)}`);
  return sections.map(({ label, paragraphs }) => [label, paragraphs]);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Splendors and Miseries of Courtesans",
  language: "fr",
  author: "Honoré de Balzac",
  category: "novels",
  yearLabel: "1838–1847",
  description: "Sous la soutane de l'abbé Carlos Herrera, le forçat Vautrin pousse Lucien de Rubempré vers un grand mariage, en vendant au baron de Nucingen la courtisane Esther, qui aime Lucien.",
  books: [
    {
      title: TITLE,
      load: (helpers) => Promise.all(VOLUMES.map(({ gutenberg, sha256 }) => gutenbergText(helpers, gutenberg, sha256))),
      units: (volumes, helpers) => {
        const units = sectionsOf(volumes).flatMap(([section, paragraphs], s) => {
          // The fourth part's copy of Lucien's letter is grouped by itself, in longer passages (REPEATED_LETTER).
          const [from, to] = s === 4 ? letterIn(paragraphs) : [paragraphs.length, paragraphs.length];
          return [
            ...groupComedie(paragraphs.slice(0, from), helpers, { id: ID, section }),
            ...(from < to ? groupComedie(paragraphs.slice(from, to), helpers, { id: ID, section, prose: REPEATED_LETTER, after: true, join: true }) : []),
            ...(to < paragraphs.length ? groupComedie(paragraphs.slice(to), helpers, { id: ID, section, after: true }) : []),
          ].map((unit) => ({ section, ...unit }));
        });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
