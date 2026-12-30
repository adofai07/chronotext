// Bouvard et Pécuchet, Gustave Flaubert (unfinished; La Nouvelle Revue, 1880–1881; Alphonse Lemerre, 1881).
//
// Source: Project Gutenberg #66505, "Œuvres complètes de Gustave Flaubert, tome 7: Bouvard et Pécuchet" (released 10
// October 2021, by Claudine Corbasson and the Online Distributed Proofreading Team from page images of the Internet
// Archive's Canadian Libraries, archive.org oeuvrescomplt07flauuoft), the file fetchText caches as
// .cache/gutenberg/66505.txt, pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). Its title
// page reads "Édition définitive d'après les manuscrits originaux … Paris, A. Quantin, imprimeur-éditeur … 1885": the
// seventh volume of the Œuvres complètes, whose text Léon Dierx checked against Flaubert's manuscripts. Edition:
// Flaubert left the novel unfinished at his death, and it appeared only after it (Lemerre's first edition followed the
// Nouvelle Revue's text), so there is no text he revised; the Quantin text, the one of the other Flaubert novels in the
// corpus (scripts/works/fr/madame-bovary.mjs), was checked against his manuscripts. fr.wikisource's validated Conard
// text (1910) would serve equally. The transcribers mended the obvious slips.
//
// What is taken: the ten chapters Flaubert wrote, from "Comme il faisait une chaleur de trente-trois degrés" to "et ils
// étaient fort émus quand ils traversèrent le village et arrivèrent à l'hôtel de la Croix d'Or...", where the
// manuscript stops. Left out: the transcribers' note, the title pages, Guy de Maupassant's "Étude sur Gustave Flaubert"
// that opens the volume (his, and not this work), the novel's title over chapter I, the row of dots the print sets
// where the manuscript breaks off, the publisher's notice under it ("Ici s'arrête le manuscrit de Gustave Flaubert.
// Nous publions un extrait du plan, trouvé dans ses papiers…"), the extract of Flaubert's plan for the end that follows
// it ("Conférence": notes, not continuous text), the closing "FIN." and the table of contents. The Dictionnaire des
// idées reçues, which the Conard edition adds, is a separate work and not in this volume.
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—); French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), in place of the transcription's unspaced marks and
// of the dashes it runs together with the words on either side. The print opens each paragraph of a quotation that runs
// over several with a «, in the old way: each such mark becomes the » that carries a quotation on (the guillemet de
// suite), as French sets it now and as the corpus reads it. Where the print leaves a dialogue's quotation open over a
// line of narration, it is closed before the narration (CLOSE_BEFORE), and where a reply closes a quotation the print
// never opened, it is opened there (OPEN_AT), each place named and met once; the end of Bouvard's speech on the soul
// carries it on unreopened, as printed (CONTINUES). Three slips in the print's marks are mended (ERRATA, each read
// against the Conard edition): Bossuet's words in the professor's letter, which the print never closes, a « inside the
// letter where none opens, and a » that closes nothing after Mme de Noares's miracle.
//
// Lines set apart, as the print sets them: the notary's letter in chapter I (its place and date, his heading "Étude de
// Me Tardivel, notaire", the salutation, the closing formula and the signature, each line a line, and the letter's
// paragraph as prose); the verse the two friends declaim and quote (Racine, Hugo, Boileau, the gymnasts' song); the
// salutation of Mme Dumouchel's letter in chapter X; each is a line of its own, and the prose after them starts a line
// again.
//
// Sections: the ten chapters, cited as "Chapitre I".
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per chapter, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour. No
// sentence ends inside a line set apart, nor inside a quotation inside another (groupProse closes and reopens only the
// outer one). Nothing of the novel is left out: the module throws if anything would be, and each passage is read back
// against the text, character by character, which proves that nothing is lost, repeated or changed. The only characters
// a passage may add are the guillemets grouping sets where it cuts a quotation, with their narrow no-break space,
// recorded as its `opens` and `closes`.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { carriedSections, groupSection, readWork, roman } from "./madame-bovary.mjs";

const ID = "bouvard-et-pecuchet";
const GUTENBERG = 66505;
const SHA256 = "fc5834ed23d61d23d5c0d6b9b06d7208fab339da61a8794afde6150dd041ebb7";
const TITLE = "Bouvard et Pécuchet";

/** How many chapters Flaubert wrote. */
const CHAPTERS = 10;
/** The last line Flaubert wrote, and the row of dots the print sets under it where the manuscript breaks off. */
const LAST_LINE = "l'hôtel de la Croix d'Or...";
const DOTS = ". ".repeat(35) + ".";
/** The publisher's notice under the row of dots, which the work ends before. */
const NOTICE = "_Ici s'arrête le manuscrit de Gustave Flaubert._";

/** The blocks the novel sets apart, by their first line, and how each is read. */
const SET_APART = new Map([
  // The notary's letter in chapter I.
  ["Savigny-en-Septaine, 14 janvier 1839.", "lines"],
  ["ÉTUDE", "lines"],
  ["MONSIEUR,", "lines"],
  ["Agréez, monsieur, l'assurance de mes respects.", "lines"],
  ["TARDIVEL,", "lines"],
  ["Notaire.", "lines"],
  // Verse.
  ["Oui, prince, je languis, je brûle pour Thésée,", "verse"],
  ["Des flammes de tes yeux inonde ma paupière.", "verse"],
  ["Soyons heureux! buvons! car la coupe est remplie,", "verse"],
  ["N'est-ce pas qu'il est doux", "verse"],
  ["Oh! laisse-moi dormir et rêver sur ton sein,", "verse"],
  ["Inventez des ressorts qui puissent m'attacher,", "verse"],
  ["Que dans tous vos discours la passion émue", "verse"],
  ["A nous l'animal timide!", "verse"],
  // Mme Dumouchel's letter in chapter X.
  ["«MONSIEUR,", "lines"],
]);
/**
 * How many paragraphs and lines reopen with « a quotation the one before leaves open, each carried on with the
 * guillemet de suite instead.
 */
const REOPENED = 15;
/**
 * The print's slips in its quotation marks, each read against the Conard edition (1910), [printed, read, times]: the
 * words of Bossuet the professor's letter quotes, which the print never closes (the Conard edition closes them after
 * "image": "« Il est son image », écrit Bossuet"); a « inside the letter where none opens ("d'un tyran. « Il est même,
 * dit Jurieu…", which the Conard edition does not have, the letter closing after it); and a » that closes nothing after
 * Mme de Noares's miracle of the prunes (none in the Conard edition either).
 */
const ERRATA = [
  [`${LAST_LINE}\n${DOTS}\n`, `${LAST_LINE}\n`, 1],
  ["«Il est son image, écrit Bossuet.", "«Il est son image», écrit Bossuet.", 1],
  ["d'un tyran. «Il\nest même, dit Jurieu", "d'un tyran. Il\nest même, dit Jurieu", 1],
  ["formant la\ncroix.»", "formant la\ncroix.", 1],
];
/** The paragraphs that carry on a quotation without reopening it: the end of Bouvard's speech on the soul. */
const CONTINUES = ["Pour en rendre compte, Leibniz"];
/**
 * The print leaves a dialogue's quotation open over a paragraph of narration set inside it: the quotation is closed
 * before the paragraphs these words open (see carryQuotations in scripts/works/fr/madame-bovary.mjs).
 */
const CLOSE_BEFORE = ["Les deux petits, pour toute réponse", "Bouvard l'assura qu'il s'humiliait", "Et il allait prononcer son jugement"];
/**
 * The replies that close a quotation the print never opened (the line before them closes its own, or narration comes
 * between): the quotation is opened at the start of the replies these words open, which run on to the closing mark.
 */
const OPEN_AT = ["—\u00A0Comme vous êtes drôle", "—\u00A0Un peu de patience", "—\u00A0Vous m'affligez, reprit Barberou", "—\u00A0Olympe DUMOUCHEL"];

/** The novel's chapters as readWork gives them, before their quotations are carried. */
export function rawSections(text) {
  return readWork(text, {
    id: ID,
    volume: `Gutenberg #${GUTENBERG}`,
    headings: Array.from({ length: CHAPTERS }, (_, i) => ({ lines: [...(i === 0 ? ["BOUVARD ET PÉCUCHET"] : []), roman(i + 1)], label: `Chapitre ${roman(i + 1)}` })),
    end: [NOTICE],
    setApart: SET_APART,
    errata: ERRATA,
  });
}

/** The novel as [label, paragraphs] in reading order. */
export function sectionsOf(text) {
  return carriedSections(rawSections(text), { id: ID, reopened: REOPENED, continues: CONTINUES, closeBefore: CLOSE_BEFORE, openAt: OPEN_AT }).map(({ label, paragraphs }) => [label, paragraphs]);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Bouvard and Pécuchet",
  language: "fr",
  author: "Gustave Flaubert",
  category: "novels",
  yearLabel: "1881 / 1885",
  description: "Deux copistes parisiens, Bouvard et Pécuchet, retirés à Chavignolles grâce à un héritage, essaient tour à tour l'agriculture, la chimie, l'histoire, la politique, l'amour et la religion, et échouent en tout.",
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
