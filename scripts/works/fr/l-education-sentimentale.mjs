// L'Éducation sentimentale, Gustave Flaubert (Michel Lévy frères, 1869), the novel of 1869 (not the early novel of
// 1845 that bears the same title).
//
// Source: Project Gutenberg #49773, "Œuvres complètes de Gustave Flaubert, tome 3: L'Éducation sentimentale, v. 1"
// (released 24 August 2015), and #52893, "… tome 4: L'Éducation sentimentale, v. 2" (released 25 August 2016), both
// produced by Claudine Corbasson and the Online Distributed Proofreading Team from page images of the Internet
// Archive's Canadian Libraries (archive.org oeuvrescomplte03flauuoft and oeuvrescomplt04flauuoft), the files fetchText
// caches as .cache/gutenberg/49773.txt and 52893.txt, each pinned by its SHA-256 (gutenbergText in
// scripts/lib/sources/gutenberg.mjs). Their title pages read "Édition définitive d'après les manuscrits originaux …
// Paris, A. Quantin, imprimeur-éditeur … 1885": the third and fourth volumes of the Œuvres complètes, whose text Léon
// Dierx checked against Flaubert's manuscripts and the last edition he revised (Charpentier, 1880). Edition: as for
// Madame Bovary (scripts/works/fr/madame-bovary.mjs), the Quantin text, the posthumous edition collated with Flaubert's
// last and his manuscripts, no proofread transcription of a printing he revised having been found; fr.wikisource's
// validated Conard text (1910) would serve equally. The transcribers mended a few printer's slips, which they list at
// the end of each volume.
//
// What is taken: the novel's three parts, joined from the two volumes (the first ends after the third chapter of the
// second part, and the second takes it up again at the fourth, under "DEUXIÈME PARTIE (SUITE)"), from "Le 15 septembre
// 1840, vers six heures du matin" to "C'est là ce que nous avons eu de meilleur!» dit Deslauriers.". Left out: the
// transcribers' notes ("Au lecteur", and the lists of their corrections), the title pages, the novel's title over the
// first part, the closing lines of each volume ("FIN DU PREMIER VOLUME.") and their tables of contents.
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—); French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), in place of the transcription's unspaced marks and
// of the dashes it runs together with the words on either side. The print opens each paragraph or line of a quotation
// that runs over several (a letter, a speech, an exchange set as one quotation) with a «, in the old way: each such
// mark becomes the » that carries a quotation on (the guillemet de suite), as French sets it now and as the corpus
// reads it. The print also sets a whole exchange inside one pair of guillemets, its replies opened by dashes, and often
// leaves the quotation open over a line of narration set inside it, or closes an exchange it never opened after
// narration: such a quotation is closed before the narration (CLOSE_BEFORE) and opened at the replies that close it
// (OPEN_AT), as the print's own marks read in today's typography, each place named and met once; Hussonnet's speech
// goes on unreopened after the line he sings, as printed (CONTINUES). The print's slips in its marks where narration
// and dialogue share a paragraph, and three stray «, are mended (ERRATA, each read against the Conard edition), and so
// is one slip of the transcription ("boite" for the print's "boîte", checked on the scan).
//
// Lines set apart, as the print sets them: the sign over Arnoux's shop ("JACQUES ARNOUX."); the snatches of song and
// verse (Hussonnet's Béranger, Deslauriers's parody of Racine, the café-concert refrain, Barthélemy's lines, the
// pharmacist's "Deux grands bœufs", the club's "Casquette"); and the lines of the letters set on lines of their own
// (the justice of the peace's heading and salutation, Arnoux's "Quoi de neuf?" and "A vous.", Deslauriers's "Mon
// vieux,"); each is a line of its own, and the prose after them starts a line again. The letters' paragraphs the print
// sets in small type are prose.
//
// Sections: the chapters of the three parts, cited as French cites them, "Première partie, chapitre I".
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

const ID = "l-education-sentimentale";
const TITLE = "L'Éducation sentimentale";

/** The parts: their headings, labels and number of chapters. */
const PARTS = [
  { heading: "PREMIÈRE PARTIE", label: "Première partie", chapters: 6 },
  { heading: "DEUXIÈME PARTIE", label: "Deuxième partie", chapters: 6 },
  { heading: "TROISIÈME PARTIE", label: "Troisième partie", chapters: 7 },
];

/** Each volume: its Gutenberg file and pin, its first chapter and the one after its last, and its closing line. */
const VOLUMES = [
  { gutenberg: 49773, sha256: "33772ca5e94dba6c7c1d614069d2269ac1ecee13a4e59ce5eeb90a48fe9a0c79", from: [0, 1], to: [1, 4], end: "FIN DU PREMIER VOLUME." },
  { gutenberg: 52893, sha256: "de47c91a53ffcfadf4a703fe104f0ce69de1c3222c17b8627f02f5eed5abd87f", from: [1, 4], to: [3, 1], end: "FIN DU DEUXIÈME VOLUME." },
];

/** The blocks the novel sets apart, by their first line, and how each is read. */
const SET_APART = [
  new Map([
    ["JACQUES ARNOUX.", "lines"],
    ["Coulez, bons vins; femmes, daignez sourire!", "verse"],
    ["Toujours lui! lui partout! ou brûlante ou glacée,", "verse"],
    ["Ah! j'ai t'y ri, j'ai t'y ri,", "verse"],
    ["«Justice de paix du Havre, 3e arrondissement.", "lines"],
    ["«Monsieur,", "lines"],
    ["«M. Moreau, votre oncle, étant mort _ab intestat_...»", "lines"],
    ["Elle reparaîtra, la terrible Assemblée", "verse"],
    ["«Quoi de neuf?", "lines"],
    ["«Ma femme se joint à moi, cher ami, dans l'espérance, etc.", "lines"],
    ["«A vous.»", "lines"],
  ]),
  new Map([
    ["J'ai deux grands bœufs dans mon étable,", "verse"],
    ["«Mon vieux,", "lines"],
    ["Chapeau bas devant ma casquette,", "verse"],
  ]),
];
/**
 * How many paragraphs and lines reopen with « a quotation the one before leaves open (a letter, an exchange set as one
 * quotation), each carried on with the guillemet de suite instead.
 */
const REOPENED = 12;
/**
 * The print's slips in its quotation marks, in each volume, each read against the Conard edition (1910), [printed,
 * read, times]: a closing mark set where a line of dialogue gives way to the narration of the same paragraph ("a-t-elle
 * toujours d'aussi jolies jambes ? » prouvant par ce mot…"), and an opening one before the line of dialogue that
 * follows narration in the same paragraph ("Frédéric se taisait. « Une commission…"), where the print sets none; and
 * the « the print sets inside a quotation where none opens (Rosanette's "« La table était couverte", the Maréchale's
 * "« votre bonne avait raison" after her incise, Mme Arnoux's "« Mais « il m'aime"), which goes, as in the Conard
 * edition.
 */
const ERRATA = [
  [["taisait. Une commission dont j'étais chargé", "taisait. «Une commission dont j'étais chargé", 1]],
  [
    ["jolies jambes? prouvant", "jolies jambes?» prouvant", 1],
    ["appartenant à sa femme. (Cela", "appartenant à sa femme.» (Cela", 1],
    ["d'ailleurs..., Mlle Roque", "d'ailleurs...», Mlle Roque", 1],
    ["approche; et, une minute après: «Elle", "approche;» et, une minute après: «Elle", 1],
    ["m'a quittée. «La table", "m'a quittée. La table", 1],
    ["Maréchale, «votre bonne", "Maréchale, votre bonne", 1],
    ["«Mais «il m'aime", "«Mais il m'aime", 1],
    // A slip of the transcription: the print reads "boîte" (checked on the scan).
    ["marmotte dans une boite lui", "marmotte dans une boîte lui", 1],
  ],
];
/**
 * The print leaves a dialogue's quotation open over a paragraph of narration set inside it: the quotation is closed
 * before the paragraphs these words open (see carryQuotations in scripts/works/fr/madame-bovary.mjs).
 */
const CLOSE_BEFORE = [
  "C'était le nom du jeune homme à moustaches.",
  "Puis, d'un air enjoué",
  "Et il voulut l'embrasser.",
  "Et il se mit à baiser les femmes",
  "Ils s'exécutèrent, et tous applaudirent",
  "Le cercle fut contraint",
  "Un grand bruit de pas et de voix",
  "Elle l'avait relancé vers lui.",
  "Tous ricanèrent amèrement.",
  "Des applaudissements éclatèrent",
  "Elle se mit à rougir, moitié riante",
  "Frédéric, qui arrangeait alors sa cravate",
  "Frédéric lui serra la main, et le brave garçon",
  "Il ne répondit pas et disparut.",
];
/**
 * The replies that close a quotation the print never opened (the line before them closes its own, or narration comes
 * between): the quotation is opened at the start of the replies these words open, which run on to the closing mark.
 */
const OPEN_AT = [
  "—\u00A0Mais elles sont gangrenées",
  "—\u00A0Bah\u202F! qu'est-ce que cela fait",
  "—\u00A0Ah\u202F! j'oubliais\u202F! Mille félicitations",
  "—\u00A0Mon Dieu, oui\u202F! D'abord",
  "—\u00A0Parbleu\u202F! Sophie Arnoux",
  "—\u00A0Tout le monde connaît ça",
  "—\u00A0Vous paraissiez même vous intéresser",
  "—\u00A0Entrez",
  "—\u00A0A charge de revanche",
  "—\u00A0Plus d'académies",
  "—\u00A0Moi\u202F! dit Dussardier.",
  "—\u00A0Quelle chance pour elle",
  "—\u00A0Oui, peut-être bien, dit-elle",
  "—\u00A0Pourvu que ce soit ressemblant",
  "—\u00A0Cela vous fâche",
];
/** The paragraphs that carry on a quotation without reopening it: Hussonnet's speech after the line he sings. */
const CONTINUES = ["Il faut passer de la brune à la blonde"];

/** The headings of one volume, from chapter `from` ([part, chapter]) to the one before `to`. */
function headingsOf([fromPart, fromChapter], [toPart, toChapter]) {
  const headings = [];
  for (let p = fromPart; p < PARTS.length && (p < toPart || (p === toPart && toChapter > 1)); p++) {
    const part = PARTS[p];
    for (let n = p === fromPart ? fromChapter : 1; n <= part.chapters && !(p === toPart && n >= toChapter); n++) {
      const lines = [roman(n)];
      if (n === 1) lines.unshift(part.heading, ...(p === 0 ? ["L'ÉDUCATION SENTIMENTALE"] : []));
      else if (p === fromPart && n === fromChapter) lines.unshift(part.heading, "(SUITE)");
      headings.push({ lines, label: `${part.label}, chapitre ${roman(n)}` });
    }
  }
  return headings;
}

/** The novel's sections as readWork gives them, from the two volumes' texts, before their quotations are carried. */
export function rawSections(texts) {
  return VOLUMES.flatMap((volume, v) =>
    readWork(texts[v], {
      id: ID,
      volume: `Gutenberg #${volume.gutenberg}`,
      headings: headingsOf(volume.from, volume.to),
      end: [volume.end],
      setApart: SET_APART[v],
      errata: ERRATA[v],
    }),
  );
}

/** The novel as [label, paragraphs] in reading order, from the two volumes' texts. */
export function sectionsOf(texts) {
  return carriedSections(rawSections(texts), { id: ID, reopened: REOPENED, continues: CONTINUES, closeBefore: CLOSE_BEFORE, openAt: OPEN_AT }).map(({ label, paragraphs }) => [label, paragraphs]);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Sentimental Education",
  language: "fr",
  author: "Gustave Flaubert",
  category: "novels",
  yearLabel: "1869",
  description: "De 1840 au coup d'État de 1851, Frédéric Moreau aime en vain Mme Arnoux, entre Rosanette, Mme Dambreuse, ses amis Deslauriers et Sénécal et la révolution de 1848.",
  books: [
    {
      title: TITLE,
      load: (helpers) => Promise.all(VOLUMES.map(({ gutenberg, sha256 }) => gutenbergText(helpers, gutenberg, sha256))),
      units: (texts, helpers) => {
        const units = sectionsOf(texts).flatMap(([section, paragraphs]) => groupSection(paragraphs, helpers, { id: ID, section }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
