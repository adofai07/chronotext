// La Guerre des boutons, roman de ma douzième année, Louis Pergaud (Mercure de France, 1912).
//
// Source: Project Gutenberg #56646 (https://www.gutenberg.org/ebooks/56646, released 26 February 2018, produced by
// Claudine Corbasson and the Online Distributed Proofreading Team from the page images of the Bibliothèque nationale de
// France on Gallica), the file fetchText caches as .cache/gutenberg/56646.txt, pinned by its SHA-256 (gutenbergText in
// scripts/lib/sources/gutenberg.mjs). Its title page reads "Louis Pergaud, La Guerre des Boutons, roman de ma douzième
// année, Paris, Mercure de France, MCMXII", and its colophon "achevé d'imprimer le dix septembre mil neuf cent douze":
// the first edition, and the only one in Pergaud's lifetime. It was read against fr.wikisource's transcription of the
// same edition (La Guerre des boutons, revision 13945754, from Livre:Pergaud - La Guerre des boutons, 1912.djvu, its
// pages validated). Public domain: Pergaud died on 8 April 1915, "mort pour la France", so the thirty years of L.123-10
// CPI may be added to his term; on either reading of how they are counted his work has been free in France since 2016
// at the latest, and a book of 1912 is free in the United States.
//
// What is taken: the novel with Pergaud's own matter: the epigraph from Rabelais on its title page ("Cy n'entrez pas,
// hypocrites, bigotz", to which the preface refers), the dedication to Edmond Rocher, the preface signed "L. P.", and
// the three books, from "--Attends-moi, Grangibus!" to "--Dire que, quand nous serons grands, nous serons peut-être
// aussi bêtes qu'eux!", each chapter with the epigraphs the print sets under its title. Left out: the transcribers'
// note ("Au lecteur"), the list of Pergaud's other books, the title page, the notice of the copies printed on Holland
// paper, the closing "FIN", the table and the colophon; and Pergaud's 94 footnotes with their calls, most of them
// glosses of the Franc-Comtois words the boys speak ("Cotainer signifie muser…", "Quinze."), as the catalog leaves out
// footnotes.
//
// Cleaning: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets (—); French
// spacing is set at load (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0
// before :, and a space on each side of a dash, U+00A0 after one that opens a line or follows punctuation), paragraph
// by paragraph and line by line, in place of the transcription's unspaced marks and of the dashes it runs together with
// the words on either side. Where the transcription departs from the print, the print's reading is restored (ERRATA):
// the two transcriptions differ in some sixty words, and each place was read on the scans of the first edition
// (Commons, "Pergaud - La Guerre des boutons, 1912.djvu"); in all but a dozen the Gutenberg text has the print's
// reading. In those it misread three words (peux for veux, cacher for caler, si tôt for sitôt), set some of the boys'
// forms in standard French (rapias, calottins, Ouaie, aujord'hui, propre-à-rien, tout seul, quands) and changed a place
// name (Orlans); its corrections of the print's evident misprints stay ("leurs pères", "jabote", "propitiatoire",
// "monter le coup", "moman"), as do the misprints it keeps ("Qu'est-ce que vous vous voulez", "Il n'eurent"). The
// print's layout, where the transcription can only imitate it (LAYOUT): a brace that joins two lines of the song
// "Auprès de ma blonde" to the word "bis" is the "(bis)" the print sets after a line elsewhere ("Petit tambour s'en
// revenant de guerre (bis)"), at the end of the pair; the rule under the column of Tintin's budget goes; the columns of
// the budget are parted by a space; and the epigraphs in prose (Montaigne, Rabelais, Henri IV, Mme de Sévigné,
// Brantôme, Callet, the newspapers, the Vespers), the references that run over several lines, an item of Tintin's
// accounts and the heading of his spoils of Tuesday, and the paragraph of the farmer's note, which the print sets in
// narrow columns, run on as one line each (LAYOUT, JOINED). A quotation of several paragraphs that reopens each with «,
// as the print does (Lebrac's speeches, La Crique's tale of the Murie, the farmer's note), carries on with the » French
// sets now (the guillemet de suite), as the corpus reads it, and a reply inside the tale opened by a dash and « is set
// "» —" (REOPENED, DASH_REOPENED).
//
// Lines set apart, each on a line of its own: the epigraphs and their references, the dedication and the preface's
// signature, the songs and rhymes the boys sing and shout, the inscription on the church door, Tintin's budget and his
// accounts, the question mark that stands for the epigraph of "Cruelle énigme", and the note the father of Gambette is
// made to send; the stanzas of "Auprès de ma blonde" are parted by a blank line. The prose after them starts a line
// again.
//
// Sections: "Épigraphe", "Dédicace", "Préface" (the print's heading), then the chapters of the three books, by the
// book, the chapter as the print numbers it and the chapter's title in the case French titles take ("Livre I, chapitre
// premier. La Déclaration de guerre"; the print's unaccented capitals take their accents: "Le Traître châtié"). The
// print parts two scenes three times: with a star after Lebrac comes home in tatters, and with a row of dots across the
// page where time passes (the afternoon of the lines Tintin and Lebrac copy, and the days before the boys meet at the
// quarry): no passage runs across one, and the passage after it opens after a hard break (`breakBefore`), which no
// merge crosses (reviewable in scripts/lib/review.mjs).
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per scene, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour. No
// sentence ends inside a block of lines set apart, and consecutive blocks are grouped together (an epigraph with its
// reference). Nothing of the novel is left out: the module throws if anything would be, and each passage is read back
// against the text, character by character, which proves that nothing is lost, repeated or changed. The only characters
// a passage may add are the guillemets grouping sets where it cuts a quotation, with their narrow no-break space,
// recorded as its `opens` and `closes`.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { carriedSections, groupSection, readWork, roman } from "./madame-bovary.mjs";

const ID = "la-guerre-des-boutons";
const GUTENBERG = 56646;
const SHA256 = "fbf7a310c08bc80dc1d04b1a058ba1f53d6e26b988f4872cd7209f859571655d";
const TITLE = "La Guerre des boutons";

/** The three books: the lines of each one's heading, and its chapters' titles as printed and as cited. */
export const BOOKS = [
  {
    heading: ["_LIVRE I_", "LA GUERRE"],
    chapters: [
      ["LA DÉCLARATION DE GUERRE", "La Déclaration de guerre"],
      ["TENSION DIPLOMATIQUE", "Tension diplomatique"],
      ["UNE GRANDE JOURNÉE", "Une grande journée"],
      ["PREMIERS REVERS", "Premiers revers"],
      ["LES CONSÉQUENCES D'UN DÉSASTRE", "Les Conséquences d'un désastre"],
      ["PLAN DE CAMPAGNE", "Plan de campagne"],
      ["NOUVELLES BATAILLES", "Nouvelles batailles"],
      ["JUSTES REPRÉSAILLES", "Justes représailles"],
    ],
  },
  {
    heading: ["_LIVRE II_", "DE L'ARGENT!"],
    chapters: [
      ["LE TRÉSOR DE GUERRE", "Le Trésor de guerre"],
      ["FAULTE D'ARGENT, C'EST DOLEUR NON PAREILLE", "Faulte d'argent, c'est doleur non pareille"],
      ["LA COMPTABILITÉ DE TINTIN", "La Comptabilité de Tintin"],
      ["LE RETOUR DES VICTOIRES", "Le Retour des victoires"],
      ["AU POTEAU D'EXÉCUTION", "Au poteau d'exécution"],
      ["CRUELLE ÉNIGME", "Cruelle énigme"],
      ["LES MALHEURS D'UN TRÉSORIER", "Les Malheurs d'un trésorier"],
      ["AUTRES COMBINAISONS", "Autres combinaisons"],
    ],
  },
  {
    heading: ["_LIVRE III_", "LA CABANE"],
    chapters: [
      ["LA CONSTRUCTION DE LA CABANE.", "La Construction de la cabane"],
      ["LES GRANDS JOURS DE LONGEVERNE", "Les Grands Jours de Longeverne"],
      ["LE FESTIN DANS LA FORÊT", "Le Festin dans la forêt"],
      ["RÉCITS DES TEMPS HÉROÏQUES", "Récits des temps héroïques"],
      ["QUERELLES INTESTINES", "Querelles intestines"],
      ["L'HONNEUR ET LA CULOTTE DE TINTIN", "L'Honneur et la culotte de Tintin"],
      ["LE TRÉSOR PILLÉ", "Le Trésor pillé"],
      ["LE TRAITRE CHATIÉ", "Le Traître châtié"],
      ["TRAGIQUES RENTRÉES", "Tragiques rentrées"],
      ["DERNIÈRES PAROLES", "Dernières paroles"],
    ],
  },
];
/** The sections before the novel, as the module cites them. */
export const FRONT = ["Épigraphe", "Dédicace", "Préface"];
/** A chapter's number as the print sets it in its heading, and as a section cites it. */
const chapterNumber = (n) => (n === 1 ? ["PREMIER", "premier"] : [roman(n), roman(n)]);
/** The section labels, in order. */
export const LABELS = [
  ...FRONT,
  ...BOOKS.flatMap(({ chapters }, b) => chapters.map(([, title], c) => `Livre ${roman(b + 1)}, chapitre ${chapterNumber(c + 1)[1]}. ${title}`)),
];

/** Pergaud's footnotes, numbered 1 to 94 through the book, each a block set in after the paragraph that calls it. */
const NOTES = 94;
const NOTE_BLOCK = /\n\n {2}\[(\d+)\] [^\n]*(?:\n[^\n]+)*/g;
const NOTE_CALL = /\[(\d+)\]/g;
/**
 * What parts two scenes, alone on its line: a star, and a row of dots across the page where time passes (a short row
 * of dots after the song "Auprès de ma blonde", which goes on unsung, is the song's).
 */
const SCENE_BREAK = /^[ \t]*(?:★|\.(?:[ \t]*\.){14,})[ \t]*$/gm;
const BREAKS = 3;
/**
 * How many paragraphs and lines reopen with « a quotation the one before leaves open, each carried on with the
 * guillemet de suite instead.
 */
const REOPENED = 41;
/** How many replies inside a quotation open with a dash and « (La Crique's tale of the Murie), carried on so. */
const DASH_REOPENED = 6;

/**
 * [the transcription's text, the text read, how many times]: where the transcription departs from the print (read on
 * the scans of the first edition, Commons "Pergaud - La Guerre des boutons, 1912.djvu", at the pages given), the
 * print's reading: three words the transcription misread (pp. 210, 308, 361), the boys' forms it set in standard
 * French (pp. 145, 172, 229, 277, 282, 290, 332), a place name (p. 225), and a space it leaves after a hyphen
 * ("qu'est- ce"). Its corrections of the print's evident misprints stay (p. 41 "leurs père", p. 210 "jabotte", p. 225
 * "propiciatoire", p. 335 "monter le cou", p. 45 "momau"), and so do the misprints it keeps (p. 45 "vous vous voulez",
 * p. 353 "Il n'eurent").
 */
export const ERRATA = [
  ["ils sont si rapiats\n", "ils sont si rapias\n", 1],
  ["--crevures!--calotins!--sectaires!", "--crevures!--calottins!--sectaires!", 1],
  ["Tâche de les cacher", "Tâche de les caler", 1],
  ["comme la bossue d'Orsans.", "comme la bossue d'Orlans.", 1],
  ["--Ouais! ouais! oille!", "--Ouaie! ouais! oille!", 1],
  ["depuis ce temps-là au jour\nd'aujourd'hui.", "depuis ce temps-là au jour\nd'aujord'hui.", 1],
  ["vous n'êtes que des propres-à-rien", "vous n'êtes que des propre-à-rien", 1],
  ["tiré les poils, quand ils n'ont", "tiré les poils, quands ils n'ont", 1],
  ["Qu'est-ce que je\npeux dire?", "Qu'est-ce que je\nveux dire?", 1],
  ["que les Velrans aient fait ça tout\nseuls;", "que les Velrans aient fait ça tout\nseul;", 1],
  ["ils auront beau dire, si tôt qu'ils", "ils auront beau dire, sitôt qu'ils", 1],
  // A space the transcription leaves after the hyphen of a word the print breaks at a line's end (fr.wikisource's
  // validated transcription of the first edition reads "qu’est-ce").
  ["le bois qu'est- ce qu'ils voient?", "le bois qu'est-ce qu'ils voient?", 1],
];

/**
 * [the transcription's text, the text read, how many times]: the print's layout where the transcription imitates it
 * (see the header): the braces of "Auprès de ma blonde", the rule under the budget's column of figures, and an item of
 * Tintin's accounts that runs over two lines.
 */
export const LAYOUT = [
  ["  Au jardin de mon père     } _bis_\n  Les lauriers sont fleuris }\n", "  Au jardin de mon père\n  Les lauriers sont fleuris (_bis_)\n", 1],
  ["  Tous les oiseaux du monde } _bis_\n  Viennent faire leur nid,  }\n", "  Tous les oiseaux du monde\n  Viennent faire leur nid, (_bis_)\n", 1],
  ["  La caille, la tourterelle } _bis_\n  Et la jolie perdrix       }\n", "  La caille, la tourterelle\n  Et la jolie perdrix (_bis_)\n", 1],
  ["  Et la blanche colombe   } _bis_\n  Qui chante jour et nuit }\n", "  Et la blanche colombe\n  Qui chante jour et nuit (_bis_)\n", 1],
  ["\n                                                -------\n", "\n", 1],
  ["  Une vieille jarretière de sa mère pour en faire une\n    paire de rechange.\n", "  Une vieille jarretière de sa mère pour en faire une paire de rechange.\n", 1],
];

/**
 * The blocks set apart in prose, by their first line, which run on as one line each: the epigraphs in prose and the
 * references that run over several lines, the heading of Tintin's spoils of Tuesday, and the farmer's note.
 */
const JOINED = [
  "Quant à la guerre.... il est plaisant",
  "Les ambassadeurs des deux puissances",
  "Ils m'ont entouré comme la beste et",
  "HENRI IV (_Lettre à M. de Batz,",
  "Panurge soubdain leva en l'air la",
  "Donec ponam inimicos tuos, scabellum",
  "Toustefois il avait soixante et trois",
  "Il est vrai que j'ai donné, depuis",
  "_Lettre de Mme de Sévigné à Mme de",
  "CONQUIS A LA BATAILLE DE LA SAUTE SUR LE PRISONNIER L'AZTEC DES GUÉS,",
  "... Qui considérera aussi la grande",
  "BRANTOME (_Grands capitaines",
  "En ces temps, époque lointaine,",
  "«Je vous envoi sé deux mots pour vous dire que j'ai gardé Léon à la",
];
/** The stanzas of "Auprès de ma blonde", by their first lines: a blank line parts each from the one before. */
const STANZAS = ["Au jardin de mon père", "Tous les oiseaux du monde", "La caille, la tourterelle", "Et la blanche colombe"];
/** The blocks set flush left that are lines set apart: the dedication. */
const FLUSH_LINES = ["A MON AMI", "EDMOND ROCHER"];

/** The text as blocks between blank lines, each its lines. */
const blocksOf = (text) => text.split(/\n(?:[ \t]*\n)+/).map((block) => block.split("\n")).filter((lines) => lines.some((line) => line.trim()));

/**
 * The transcription made ready for readWork: the footnotes and their calls gone (each numbered in turn), the blocks of
 * JOINED run on as one line, the blank lines collapsed to one (the transcription sets two between a chapter's epigraphs
 * and its text, which would read as a scene break), and the star and the rows of dots made the wider space of a scene
 * break; and the blocks set apart, by their first lines, with the kind each is read as.
 */
export function prepare(text) {
  let body = text.replace(/\r\n?/g, "\n");
  for (const [printed, read, times] of [...ERRATA, ...LAYOUT]) {
    const found = body.split(printed).length - 1;
    if (found !== times) throw new Error(`${ID}: "${printed.trim()}" is in the text ${found} times, not ${times}`);
    body = body.replaceAll(printed, read);
  }
  const notes = [...body.matchAll(NOTE_BLOCK)].map((m) => Number(m[1]));
  body = body.replace(NOTE_BLOCK, "");
  const calls = [...body.matchAll(NOTE_CALL)].map((m) => Number(m[1]));
  body = body.replace(NOTE_CALL, "");
  for (const [what, list] of [["footnotes", notes], ["note calls", calls]]) {
    if (list.length !== NOTES || list.some((n, i) => n !== i + 1)) throw new Error(`${ID}: the ${what} are not numbered 1 to ${NOTES}`);
  }
  const joined = new Set();
  body = blocksOf(body)
    .map((lines) => {
      const first = lines[0].trim();
      if (!JOINED.includes(first)) return lines.join("\n");
      joined.add(first);
      return `  ${lines.map((line) => line.trim()).join(" ")}`;
    })
    .join("\n\n");
  for (const first of JOINED) if (!joined.has(first)) throw new Error(`${ID}: no block opens "${first}"`);
  const breaks = body.match(SCENE_BREAK)?.length ?? 0;
  if (breaks !== BREAKS) throw new Error(`${ID}: ${breaks} scene breaks, not ${BREAKS}`);
  body = body.replace(SCENE_BREAK, "\n");
  // Every block set in (indented) after the preface's heading is set apart.
  const setApart = new Map(FLUSH_LINES.map((line) => [line, "lines"]));
  const preface = body.indexOf("\n_PREFACE_\n");
  const front = body.slice(0, preface);
  const epigraph = front.slice(front.indexOf("ROMAN DE MA DOUZIÈME ANNÉE"), front.indexOf("\n  PARIS\n"));
  for (const lines of [...blocksOf(epigraph).slice(1), ...blocksOf(body.slice(preface, body.indexOf("\nFIN\n")))]) {
    if (!/^\s/.test(lines[0])) continue;
    const first = lines[0].trim();
    setApart.set(first, STANZAS.includes(first) ? "verse" : "lines");
  }
  return { body, setApart };
}

/** The novel as [label, paragraphs] in reading order. */
export function sectionsOf(text) {
  const { body, setApart } = prepare(text);
  const headings = [
    { lines: ["ROMAN DE MA DOUZIÈME ANNÉE"], label: FRONT[0] },
    // The rest of the title page and the notice of the copies printed: no section's.
    { lines: ["PARIS", "MERCVRE DE FRANCE", "XXVI, RVE DE CONDÉ, XXVI", "MCMXII", "IL A ÉTÉ TIRÉ DE CET OUVRAGE:", "_Dix-neuf exemplaires sur Hollande Van Gelder numérotés_"], label: null },
    { lines: FLUSH_LINES, label: FRONT[1], keep: true },
    { lines: ["_PREFACE_"], label: FRONT[2] },
  ];
  for (const [b, book] of BOOKS.entries()) {
    for (const [c, [heading]] of book.chapters.entries()) {
      const [printed] = chapterNumber(c + 1);
      headings.push({ lines: [...(c === 0 ? book.heading : []), `CHAPITRE ${printed}`, heading], label: LABELS[FRONT.length + BOOKS.slice(0, b).reduce((n, { chapters }) => n + chapters.length, 0) + c] });
    }
  }
  const sections = readWork(body, { id: ID, volume: `Gutenberg #${GUTENBERG}`, headings, end: ["FIN"], setApart, breaks: BREAKS });
  return carriedSections(sections, { id: ID, reopened: REOPENED, dashReopened: DASH_REOPENED }).map(({ label, paragraphs }) => [label, paragraphs]);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "War of the Buttons",
  language: "fr",
  author: "Louis Pergaud",
  category: "novels",
  yearLabel: "1912",
  description: "Les garçons de Longeverne et ceux de Velrans, deux villages voisins du Doubs, se font une guerre sans merci où chaque prisonnier est dépouillé de ses boutons, et Lebrac, chef des Longevernes, lève un trésor de guerre et bâtit une cabane dans la forêt.",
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
