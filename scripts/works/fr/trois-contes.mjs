// Trois Contes, Gustave Flaubert (G. Charpentier, 1877): Un cœur simple, La Légende de saint Julien l'Hospitalier,
// Hérodias.
//
// Source: Project Gutenberg #12065, "Trois contes" (released 1 April 2004, updated 28 October 2024, produced by Tonya
// Allen, Renald Levesque and the Online Distributed Proofreading Team from the Bibliothèque nationale de France's
// images), the file fetchText caches as .cache/gutenberg/12065.txt, pinned by its SHA-256 (gutenbergText in
// scripts/lib/sources/gutenberg.mjs). Its title page reads "Cinquième édition, 1877": a printing of Charpentier's first
// edition of 1877, the only edition of the three tales Flaubert saw through the press. Edition: Flaubert's own text, as
// he published it. It keeps the printing's readings, among them the rents of "8,000 francs" in Un cœur simple, which
// the posthumous editions (Quantin 1885, Conard 1910) give as 5,000 from the manuscript, and the hyphen of
// "très-jeunes".
//
// What is taken: the three tales, whole, from "Pendant un demi-siècle, les bourgeoises de Pont-l'Évêque" to "Comme elle
// était très lourde, ils la portaient alternativement.". Left out: the title page and the closing "FIN".
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—); French spacing is set on every paragraph as it is read (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F
// before ; ! ? » and after «, U+00A0 before :, and a space on each side of a dash, U+00A0 after one that opens a line
// or follows punctuation), in place of the transcription's unspaced marks and of the dashes it runs together with the
// words on either side. The transcription spells out the ligatures the print sets (and its HTML file too, so they
// cannot be taken from there): each word written with "oe" or "ae" is given back its œ or æ (LIGATURES), as the 1877
// printing sets every one of them (checked on its scan, archive.org troiscontesuncu00flaugoog: "cœur", "œil",
// "Machærous", "Mira-Cœti"…), and "Mannaeï", one of the print's two spellings of the name (with "Mannaëi"), stays as it
// is. The print opens each paragraph of a quotation that runs over several with a «, in the old way, and in Hérodias
// each reply of an exchange it sets as one quotation with a dash and a « ("— « Et pour toi !"): such a mark becomes the
// » that carries a quotation on (the guillemet de suite), set before the reply's dash ("» — Et pour toi !"), as French
// sets it now and as the corpus reads it. Two slips in the print's marks in Hérodias are mended (ERRATA): the
// Samaritan's report, which it never closes, is a line of dialogue opened by its dash alone, as in the Conard edition
// (1910), and Hérodias's account of her humiliation gets the « the Quantin edition (1885) sets where it turns to her
// own words. The transcription, older than the others, keeps slips of its own: it is put right where the Quantin text
// (Gutenberg #57525) and the OCR of a copy of the 1877 printing (archive.org troiscontesuncu00flaugoog) agree against
// it (SLIPS: "bleuets" for the print's "bluets", "donnaient" for "dormaient", "un peu" for "un à un", names misspelt,
// and marks of punctuation left out, added or changed; thirty-five in all), a comma it has that the other two lack only
// once that copy's page image shows none (an OCR drops commas: one such, "Mais, quand", is the print's and stays).
//
// Books and sections: each tale is a book, under its title ("Un cœur simple", "La Légende de saint Julien
// l'Hospitalier", "Hérodias"), and its numbered parts are its sections, by their numerals as printed ("I").
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per part, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour. No
// sentence ends inside a quotation inside another (groupProse closes and reopens only the outer one). Nothing of the
// tales is left out: the module throws if anything would be, and each passage is read back against the text, character
// by character, which proves that nothing is lost, repeated or changed. The only characters a passage may add are the
// guillemets grouping sets where it cuts a quotation, with their narrow no-break space, recorded as its `opens` and
// `closes`.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { carriedSections, groupSection, readWork, roman } from "./madame-bovary.mjs";

const ID = "trois-contes";
const GUTENBERG = 12065;
const SHA256 = "7f82586956f4a8f4185ef7ff056692660f46dce70038a1380b6d9ffba38d63b4";

/** The tales: their headings as printed (after the ligatures are set), their titles, and how many parts each has. */
export const TALES = [
  { heading: ["UN CŒUR SIMPLE"], title: "Un cœur simple", parts: 5 },
  { heading: ["LA LÉGENDE", "DE", "SAINT JULIEN L'HOSPITALIER"], title: "La Légende de saint Julien l'Hospitalier", parts: 3 },
  { heading: ["HÉRODIAS"], title: "Hérodias", parts: 3 },
];

/**
 * The words the transcription spells with "oe" or "ae" where the print sets the ligature, and how many times each is in
 * the text: [as transcribed, as printed, times].
 */
export const LIGATURES = [
  ["COEUR", "CŒUR", 2],
  ["coeur", "cœur", 15],
  ["coeurs", "cœurs", 1],
  ["oeil", "œil", 9],
  ["soeur", "sœur", 7],
  ["soeurs", "sœurs", 2],
  ["boeuf", "bœuf", 4],
  ["boeufs", "bœufs", 3],
  ["choeur", "chœur", 2],
  ["oeuvre", "œuvre", 1],
  ["noeuds", "nœuds", 1],
  ["moeurs", "mœurs", 1],
  ["manoeuvraient", "manœuvraient", 1],
  ["désoeuvrement", "désœuvrement", 1],
  ["Coeti", "Cœti", 1],
  ["Machaerous", "Machærous", 9],
];
/** The words with "oe" or "ae" the print sets so: the city, and one of the print's spellings of Mannaëi. */
const KEPT = new Set(["Caen", "Mannaeï"]);

/**
 * How many paragraphs reopen with « a quotation the one before leaves open, and how many replies reopen it with a dash
 * and a «, each carried on with the guillemet de suite instead.
 */
const REOPENED = 5;
const DASH_REOPENED = 10;
/**
 * The print's slips in its quotation marks in Hérodias, [printed, read, times]: the Samaritan's report, whose « the
 * print never closes (it closes only the words of Iaokanann the report quotes), is a line of dialogue opened by its
 * dash alone, as in the Conard edition (1910); and Hérodias's account of her humiliation turns from narration to her
 * own words without the « that the Quantin edition (1885), checked against the manuscripts, sets before "Des gens",
 * and that the print's closing mark after "pluie d'orage" asks for.
 */
export const ERRATA = [
  ["--«Par moments il s'agite", "--Par moments il s'agite", 1],
  ["pour la récolte du baume. Des gens, au bord du fleuve,", "pour la récolte du baume. «Des gens, au bord du fleuve,", 1],
];
/**
 * The transcription's slips, [as transcribed, as printed, times]: where it departs from the printing, found where the
 * Quantin text (Gutenberg #57525) and the OCR of a copy of the 1877 printing (archive.org troiscontesuncu00flaugoog)
 * agree against it (a comma only the transcription has, once that copy's page image shows none): a word misread or
 * modernised ("bleuets" for the print's "bluets", "donnaient" for "dormaient", "un peu" for "un à un", "tachetés" for
 * "tiquetés"), a name misspelt ("Absalom", "Vitelius", "Engeddi"), and a mark of punctuation left out, added or
 * changed.
 */
export const SLIPS = [
  ["cueillir des\nbleuets,", "cueillir des\nbluets,", 1],
  ["en ajoutant;\n", "en ajoutant:\n", 1],
  ["d'Équemauville", "d'Ecquemauville", 1],
  ["ralentirent un peu, plus vagues", "ralentirent un à un, plus vagues", 1],
  ["chiens bretons, tachetés de blanc", "chiens bretons, tiquetés de blanc", 1],
  ["Son genet danois", "Son genêt danois", 1],
  ["Elle répondait a chacune", "Elle répondait à chacune", 1],
  ["raboteuses et grises, Engeddi, au milieu", "raboteuses et grises. Engaddi, au milieu", 1],
  ["\ndonnaient contre les murs;", "\ndormaient contre les murs;", 1],
  ["Depuis ce temps-là, il me déchire", "Depuis ce temps-là il me déchire", 1],
  ["Mais dans l'avenir, plus de craintes", "Mais dans l'avenir plus de craintes", 1],
  ["sa toge, avec, ses deux coudes", "sa toge, avec ses deux coudes", 1],
  ["Absalom a couché", "Absalon a couché", 1],
  ["Alors les Pharisiens, les fils des proscrits", "Alors, les Pharisiens, les fils des proscrits", 1],
  ["qui les haranguait pendant que", "qui les haranguait, pendant que", 1],
  ["ragoût chéri de Mécène: de l'âne", "ragoût chéri de Mécène, de l'âne", 1],
  ["étant vulgaires point déguisés", "étant vulgaires, point déguisés", 1],
  ["il entendait le syriaque. Son", "il entendait le syriaque; son", 1],
  ["l'observant avec\ntremblement il la présentait", "l'observant avec\ntremblement, il la présentait", 1],
  ["festons d'anémones,", "festons d'anémone,", 1],
  ["trésor des Atrides se dressant", "trésor des Atrides, se dressant", 1],
  ["comme une âme vagabonde et semblait", "comme une âme vagabonde, et semblait", 1],
  ["était sûre, maintenant.\n\nPuis ce fut", "était sûre, maintenant!\n\nPuis, ce fut", 1],
  ["il lui disait--«Viens!", "il lui disait:--«Viens!", 1],
  ["criait plus fort «Viens!", "criait plus fort: «Viens!", 1],
  ["et s'arrêta brusquement.", "et s'arrêta, brusquement.", 1],
  ["d'un air enfantin.\n", "d'un air enfantin:\n", 1],
  ["dans un plat... la tête", "dans un plat, la tête", 1],
  ["véritablement Elie,", "véritablement Élie,", 1],
  ["Vitelius le rappela", "Vitellius le rappela", 1],
  ["Joseph et Antipater, et il n'osait", "Joseph et Antipater; et il n'osait", 1],
  ["glaive, rouge et dentelé", "glaive, rouge, et dentelé", 1],
  ["précipité sur\neux et qui", "précipité sur\neux, et qui", 1],
  ["dans la tribune: plusieurs", "dans la tribune; plusieurs", 1],
  ["coquilles; et des candélabres", "coquilles; et les candélabres", 1],
];

/** The text with the print's ligatures (LIGATURES); throws on a word with "oe" or "ae" it does not know. */
export function withLigatures(text) {
  const found = new Map();
  const out = text.replace(/[\p{L}]*(?:oe|OE|ae|AE)[\p{L}]*/gu, (word) => {
    const ligature = LIGATURES.find(([transcribed]) => transcribed === word);
    if (!ligature) {
      if (KEPT.has(word)) return word;
      throw new Error(`${ID}: "${word}" has "oe" or "ae" and is not known`);
    }
    found.set(word, (found.get(word) ?? 0) + 1);
    return ligature[1];
  });
  for (const [transcribed, , times] of LIGATURES) {
    if ((found.get(transcribed) ?? 0) !== times) throw new Error(`${ID}: "${transcribed}" is in the text ${found.get(transcribed) ?? 0} times, not ${times}`);
  }
  return out;
}

/** The tales' parts as readWork gives them, before their quotations are carried. */
export function rawSections(text) {
  const headings = TALES.flatMap((tale) =>
    Array.from({ length: tale.parts }, (_, i) => ({ lines: [...(i === 0 ? tale.heading : []), roman(i + 1)], label: roman(i + 1), book: tale.title })),
  );
  return readWork(withLigatures(text), { id: ID, volume: `Gutenberg #${GUTENBERG}`, headings, end: ["FIN"], errata: [...SLIPS, ...ERRATA] });
}

/** The tales as [label, paragraphs, book] in reading order. */
export function sectionsOf(text) {
  return carriedSections(rawSections(text), { id: ID, reopened: REOPENED, dashReopened: DASH_REOPENED }).map(({ label, paragraphs, book }) => [label, paragraphs, book]);
}

/** The units of one tale. */
const taleUnits = (title) => (text, helpers) => {
  const units = sectionsOf(text)
    .filter(([, , book]) => book === title)
    .flatMap(([section, paragraphs]) => groupSection(paragraphs, helpers, { id: ID, section }));
  console.log(`${ID}: ${title}, ${units.length} passages`);
  return units;
};

export default {
  id: ID,
  title: "Trois Contes",
  englishTitle: "Three Tales",
  language: "fr",
  author: "Gustave Flaubert",
  category: "series-canons",
  yearLabel: "1877",
  description: "La servante Félicité et son perroquet Loulou, Julien le chasseur maudit qui tue ses parents puis porte le lépreux, et Hérodias qui obtient la tête de Iaokanann par la danse de Salomé.",
  books: TALES.map(({ title }) => ({
    title,
    load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
    units: taleUnits(title),
  })),
};
