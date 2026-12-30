// Salammbô, Gustave Flaubert (Michel Lévy frères, 1862, dated 1863).
//
// Source: Project Gutenberg #48881, "Œuvres complètes de Gustave Flaubert, tome 2: Salammbô" (released 5 May 2015,
// produced by Claudine Corbasson and the Online Distributed Proofreading Team from page images of the Internet
// Archive's Canadian Libraries, archive.org oeuvrescomplte02flauuoft), the file fetchText caches as
// .cache/gutenberg/48881.txt, pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). Its title
// page reads "Édition définitive d'après les manuscrits originaux … Paris, A. Quantin, imprimeur-éditeur … 1885": the
// second volume of the Œuvres complètes, whose text Léon Dierx checked against Flaubert's manuscripts and the last
// editions he revised (Lemerre and Charpentier, 1879). Edition: as for Madame Bovary
// (scripts/works/fr/madame-bovary.mjs), the Quantin text, the posthumous edition collated with Flaubert's last and his
// manuscripts, no proofread transcription of a printing he revised having been found; fr.wikisource's validated Conard
// text (1910) would serve equally. The transcribers mended a few printer's slips, which they list at the end.
//
// What is taken: the novel's fifteen chapters, from "C'était à Mégara, faubourg de Carthage" to "Ainsi mourut la
// fille d'Hamilcar pour avoir touché au manteau de Tanit.". Left out: the transcribers' notes ("Au lecteur", and the
// list of their corrections), the title pages, the publisher's note on the volume's additions, the closing "FIN.",
// the publisher's "Glossaire alphabétique des mots peu connus cités dans l'ouvrage", the "Appendice" (the letters
// Flaubert exchanged with Sainte-Beuve and Frœhner over the novel, his own but not the novel) and the table of
// contents.
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—); French spacing is set on every paragraph as it is read (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F
// before ; ! ? » and after «, U+00A0 before :, and a space on each side of a dash, U+00A0 after one that opens a line
// or follows punctuation), in place of the transcription's unspaced marks and of the dashes it runs together with the
// words on either side. The print opens each paragraph of a speech that runs over several with a «, in the old way, and
// sets an exchange as one quotation, each reply opening its paragraph with « and a dash and the last closing it: each
// such mark becomes the » that carries a quotation on (the guillemet de suite), as French sets it now and as the corpus
// reads it. The print's slips in its quotation marks are mended (ERRATA, each checked on the scan of the volume and
// against the Conard edition): four quotations it never closes, one it never opens, one it opens but closes only inside
// it, and the transcription's hyphen for the print's dash in four replies; the second paragraph of Schahabarim's
// account of the origins carries his speech on without reopening it, as the print sets it (CONTINUES). One slip of the
// transcription is mended too ("tacher" for the print's "tâcher"). The print sets nothing apart: the novel is prose
// throughout.
//
// Sections: the fifteen chapters, each by its number and its title, the print's capitals in the case French titles
// take ("Chapitre I. Le Festin"; the print's unaccented capital is kept in "A Sicca", as the Quantin text sets a
// capital À everywhere).
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per scene (the print leaves a wider space between the
// scenes of a chapter, thirteen times, which the transcription marks with two blank lines), which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour. No
// sentence ends inside a quotation inside another (groupProse closes and reopens only the outer one). Nothing of the
// novel is left out: the module throws if anything would be, and each passage is read back against the text, character
// by character, which proves that nothing is lost, repeated or changed. The only characters a passage may add are the
// guillemets grouping sets where it cuts a quotation, with their narrow no-break space, recorded as its `opens` and
// `closes`.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { carriedSections, groupSection, readWork, roman } from "./madame-bovary.mjs";

const ID = "salammbo";
const GUTENBERG = 48881;
const SHA256 = "ea9e3d283e38dc22b37028c4c33c0f15f457539cc7c99f595c25b0634c0c322e";
const TITLE = "Salammbô";

/** The chapters' headings under their numerals, as printed, and the titles they are cited by. */
export const CHAPTERS = [
  ["LE FESTIN", "Le Festin"],
  ["A SICCA", "A Sicca"],
  ["SALAMMBÔ", "Salammbô"],
  ["SOUS LES MURS DE CARTHAGE.", "Sous les murs de Carthage"],
  ["TANIT", "Tanit"],
  ["HANNON", "Hannon"],
  ["HAMILCAR BARCA", "Hamilcar Barca"],
  ["LA BATAILLE DU MACAR", "La Bataille du Macar"],
  ["EN CAMPAGNE", "En campagne"],
  ["LE SERPENT", "Le Serpent"],
  ["SOUS LA TENTE", "Sous la tente"],
  ["L'AQUEDUC", "L'Aqueduc"],
  ["MOLOCH", "Moloch"],
  ["LE DÉFILÉ DE LA HACHE", "Le Défilé de la Hache"],
  ["MATHO", "Matho"],
];
/**
 * How many paragraphs reopen with « a speech the one before leaves open, each carried on with the guillemet de suite
 * instead: a speech of several paragraphs, and the exchanges the print sets as one quotation, each reply opening its
 * paragraph with « and a dash and the last closing it.
 */
const REOPENED = 84;
/**
 * The print's slips in its quotation marks, each checked on the scan of the volume (archive.org
 * oeuvrescomplte02flauuoft), [printed, read, times]: a quotation the print never closes, before the narration that
 * follows it (the closing mark is set where the print sets it elsewhere, at the end of the paragraph, or after the
 * words spoken before an incise, as in "«— Bois ! » dit-elle."); Hannon's taunt, which the print closes but never
 * opens; the transcription's hyphen for the print's dash after « in four replies ("« — Non !"); and the Libyen's
 * report, which closes the words of Hamilcar it quotes but not its own: its opening mark goes, as in the Conard edition
 * (1910), where his report is a line of dialogue opened by a dash alone.
 */
const ERRATA = [
  ["c'est qu'elle lui offre sa couche.\n", "c'est qu'elle lui offre sa couche.»\n", 1],
  ["ils vont accourir pour vous égorger tous.\n", "ils vont accourir pour vous égorger tous.»\n", 1],
  ["éclatant de rire:--Ah! ah! mes braves", "éclatant de rire: «--Ah! ah! mes braves", 1],
  ["«--Ah! tu veux mourir, fit dédaigneusement le suffète.\n", "«--Ah! tu veux mourir, fit dédaigneusement le suffète.»\n", 1],
  ["«--Va-t-en! cria-t-il; le maître des esclaves s'enfuit.", "«--Va-t-en!» cria-t-il; le maître des esclaves s'enfuit.", 1],
  ["Alors il a repris: «-Non! va-t'en!", "Alors il a repris: «--Non! va-t'en!", 1],
  ["«-Qu'as-tu donc, maîtresse?", "«--Qu'as-tu donc, maîtresse?", 1],
  ["en murmurant: «-Oui, faut-il", "en murmurant: «--Oui, faut-il", 1],
  ["«-Peut-être!» fit-elle", "«--Peut-être!» fit-elle", 1],
  ["«--Comme je restais devant lui, il m'a demandé", "--Comme je restais devant lui, il m'a demandé", 1],
  // A slip of the transcription: the print reads "tâcher" (checked on the scan).
  ["pour tacher d'atteindre Eziongaber", "pour tâcher d'atteindre Eziongaber", 1],
];
/**
 * The paragraphs that carry on a quotation without reopening it, as the print sets them: the second paragraph of
 * Schahabarim's account of the origins.
 */
const CONTINUES = ["Puis la Matière se condensa."];
/** The scene breaks inside the chapters, where the print leaves a wider space. */
const BREAKS = 13;

/** The novel as [label, paragraphs] in reading order. */
export function sectionsOf(text) {
  const sections = readWork(text, {
    id: ID,
    volume: `Gutenberg #${GUTENBERG}`,
    headings: CHAPTERS.map(([heading, title], i) => ({ lines: [roman(i + 1), heading], label: `Chapitre ${roman(i + 1)}. ${title}` })),
    end: ["FIN."],
    errata: ERRATA,
    breaks: BREAKS,
  });
  return carriedSections(sections, { id: ID, reopened: REOPENED, continues: CONTINUES }).map(({ label, paragraphs }) => [label, paragraphs]);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Salammbô",
  language: "fr",
  author: "Gustave Flaubert",
  category: "novels",
  yearLabel: "1862",
  description: "Après la première guerre punique, les mercenaires que Carthage ne paie pas se soulèvent, et le Libyen Matho, épris de Salammbô, fille d'Hamilcar, lui vole le voile sacré de Tanit.",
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
