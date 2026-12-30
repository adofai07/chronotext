// Tartarin de Tarascon, Alphonse Daudet (as "Aventures prodigieuses de Tartarin de Tarascon", Dentu, 1872).
//
// Source: Project Gutenberg #10687 (https://www.gutenberg.org/ebooks/10687, released 1 January 2004, updated 28 October
// 2024, produced by Ted Garvin, Rénald Lévesque and the Distributed Proofreaders), the file fetchText caches as
// .cache/gutenberg/10687.txt, pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). It is Barry
// Cerf's school edition (University of Wisconsin), whose French text, his preface says, is "reprinted without
// alteration from that of the 'Collection Guillaume' (E. Flammarion, Paris, publisher)": the illustrated edition of
// 1887 (Marpon et Flammarion, Collection Guillaume), the text as Daudet last published it, with its shorter title, its
// dedication to Gonzague Privat and the epigraph "En France tout le monde est un peu de Tarascon", which the first
// edition of 1872 lacks. Edition: the final text, rather than the 1872 "Aventures prodigieuses" (fr.wikisource,
// revision 13636783, from Livre:Daudet - Aventures prodigieuses de Tartarin de Tarascon, 1872.djvu, validated), against
// which it was read: it settles the paragraphs, which the transcription cannot show where a page ends (below); where
// the words differ, the difference is Daudet's revision, and stays, or a letter the transcription misread ("an" for
// "au", "has" for "bas", "out" for "ont", "<" for a comma), which the context and the 1872 edition show and which is put
// right (ERRATA), as is a double space it types inside a sentence.
// Daudet died in 1897.
//
// What is taken: the novel with Daudet's own matter: the dedication, the epigraph, and the three episodes (A Tarascon,
// Chez les Teurs, Chez les Lions; 14, 12 and 8 chapters), from "Ma première visite à Tartarin de Tarascon" to "qu'un
// certain soir, en plein Sahara....»". Left out: everything Cerf adds, in English (his preface, the contents, the
// introduction and bibliographical note, the notes and the exercises), and the transcribers' note on the page and line
// numbers they keep for the notes.
//
// Cleaning: the transcription keeps the print's page numbers on lines of their own ("Page 12") and every fifth line's
// number at its start ("[5]", "[10]" … "[30]"), for Cerf's notes; both go. A page may end inside a paragraph, which the
// transcription cannot show, since it parts its pages with blank lines as it parts paragraphs: where the text before
// the page number ends no sentence or the text after it opens in lower case, the paragraph runs on; where the two read
// either way, the 1872 edition, whose paragraphs Daudet kept, says which (RUNS_ON lists the page breaks a paragraph
// runs on across, by the words that open the next page, and the module throws for one it does not list that must). The
// transcribers' _underscores_ for italics go, and their "--" is the dash the print sets (—); the .txt writes "oe" for
// the ligature, and so does the ebook's HTML, so œ is restored in the closed list of words the text spells with it
// (LIGATURES: cœur, œil, bœuf …), any other word with "oe" throwing. A capital I typed for the l of an elided article
// ("chez I'armurier", "I'ombre") is the l the print sets, and a control character typed after "lion" goes (ERRATA).
// French spacing is set at load (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «,
// U+00A0 before :, and a space on each side of a dash, U+00A0 after one that opens a line or follows punctuation),
// paragraph by paragraph and line by line, in place of the transcription's unspaced marks and of the dashes it runs
// together with the words on either side.
//
// Lines set apart, each on a line of its own: the dedication and the epigraph, the romances the Tarasconnais sing (the
// lines the print sets in the middle of a paragraph are set apart from it, LAYOUT), and the dialogue of the two
// Tartarins, each speaker's name and stage direction on a line over his words, as the print sets them; the prose after
// them starts a line again.
//
// Sections: "Dédicace", "Épigraphe", then the chapters of the three episodes, by the episode, the chapter's number and
// its title as the print sets it ("Premier épisode, chapitre II. Coup d'œil général jeté sur la bonne ville de Tarascon
// ; les chasseurs de casquettes").
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per chapter, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour. No
// sentence ends inside a block of lines set apart, and consecutive blocks are grouped together. Nothing of the novel is
// left out: the module throws if anything would be, and each passage is read back against the text, character by
// character, which proves that nothing is lost, repeated or changed. The only characters a passage may add are the
// guillemets grouping sets where it cuts a quotation, with their narrow no-break space, recorded as its `opens` and
// `closes`.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { carriedSections, groupSection, readWork, roman, typography } from "./madame-bovary.mjs";

const ID = "tartarin-de-tarascon";
const GUTENBERG = 10687;
const SHA256 = "8a8489a08cd60599e5cbdf9e91d39b793f267b4a0301d1b3e61260d67f8ca594";
const TITLE = "Tartarin de Tarascon";

/** The novel's text in the file: from the dedication to the line the transcribers set after the last chapter. */
const START = "A MON AMI\nGONZAGUE PRIVAT\n";
const END = "\nEND OF THE TEXT\n";
/** The transcribers' note on the page and line numbers, between the dedication and the title. */
const NOTE = /\nNOTE: Although the whole book is a single page,[\s\S]*?DISTRIBUTED PROOFREADERS AND GUTENBERG PROJECT\.\n/;

/** The three episodes: the lines of each one's heading, its label, and its chapters' titles as printed. */
export const EPISODES = [
  {
    heading: ["PREMIER ÉPISODE", "A TARASCON"],
    label: "Premier épisode",
    chapters: [
      ["Le jardin du baobab."],
      ["_Coup d'oeil général", "jeté sur la bonne ville de Tarascon;", "les chasseurs de casquettes._"],
      ["_Nan! Nan! Nan!", "Suite du coup d'oeil général jeté sur la", "bonne ville de Tarascon._"],
      ["_Ils!!!_"],
      ["_Quand Tartarin allait au cercle._"],
      ["_Les deux Tartarins_."],
      ["_Les Européens à Shang-Haï.", "Le Haut Commerce. Les Tartares.", "Tartarin de Tarascon serait-il un imposteur?", "Le mirage._"],
      ["_La ménagerie Mitaine.", "Un lion de l'Atlas à Tarascon.", "Terrible et solennelle entrevue_."],
      ["_Singuliers effets du mirage_."],
      ["_Avant le départ_."],
      ["_Des coups d'épée, Messieurs, des coups d'épée....", "Mais pas de coups d'épingle!_"],
      ["_De ce qui fut dit dans la petite maison du baobab_."],
      ["_Le départ_."],
      ["_Le port de Marseille. Embarque! Embarque!_"],
    ],
  },
  {
    heading: ["DEUXIÈME ÉPISODE", "CHEZ LES TEURS"],
    label: "Deuxième épisode",
    chapters: [
      ["_La traversée. Les cinq positions de la chéchia.", "Le soir du troisième jour.", "Miséricorde._"],
      ["_Aux armes! Aux armes!_"],
      ["_Invocation à Cervantes. Débarquement.", "Où sont les Teurs? Pas de Teurs.", "Désillusion._"],
      ["_Le premier affût._"],
      ["_Pan! Pan!_"],
      ["_Arrivée de la femelle. Terrible combat.", "Le Rendez-vous des Lapins._"],
      ["_Histoire d'un omnibus, d'une Mauresque", "et d'un chapelet de fleurs de jasmin._"],
      ["_Lions de l'Atlas, dormez!_"],
      ["_Le prince Grégory du Monténégro._"],
      ["_Dis-moi le nom de ton père, et je te dirai", "le nom de cette fleur._"],
      ["_Sidi Tart'ri ben Tart'ri._"],
      ["_On nous écrit de Tarascon._"],
    ],
  },
  {
    // The transcription sets the heading without accents, and repeats the episode's title over its second chapter.
    heading: ["TROISIEME EPISODE", "CHEZ LES LIONS"],
    label: "Troisième épisode",
    repeated: "CHEZ LES LIONS",
    chapters: [
      ["_Les diligences déportées._"],
      ["_ Où l'on voit passer un petit monsieur._"],
      ["_Un couvent de lions._"],
      ["_La caravane en marche._"],
      ["_L'affût du soir dans un bois de lauriers-roses._"],
      ["_Enfin!..._"],
      ["_Catastrophes sur catastrophes._"],
      ["_Tarascon! Tarascon!_"],
    ],
  },
];
/** The sections before the novel. */
export const FRONT = ["Dédicace", "Épigraphe"];
/** The words the text spells with œ, which the transcription and its HTML write "oe" (any other "oe" throws). */
const LIGATURES = ["oeil", "coeur", "oeuvres", "oeuvre", "oeillet", "boeuf", "boeufs", "moeurs", "oeufs", "choeur", "choeurs", "noeuds", "manoeuvre", "écoeurante"];
/** How many words take œ. */
const LIGATURED = 49;

/**
 * A chapter's title as a section cites it: the printed lines run on, without the underscores and a closing full stop
 * (not an ellipsis's).
 */
const chapterTitle = (lines) => frenchSpacing(restoreLigatures(typography(lines.map((line) => line.trim()).join(" ")).trim()).replace(/(?<!\.)\.$/, ""));
/** The section labels, in order. */
export const LABELS = [
  ...FRONT,
  ...EPISODES.flatMap(({ label, chapters }) => chapters.map((title, c) => `${label}, chapitre ${roman(c + 1)}. ${chapterTitle(title)}`)),
];

/** A page's number, alone on its line, the blank lines around it, and whatever line number opens the next line. */
const PAGE = /\n\n+Page (\d+)\.?\n\n+/g;
const PAGES = 95;
/** A line's number, every fifth line of a page, mostly at the line's start. */
const LINE_NUMBER = /\[(?:5|10|15|20|25|30)\]/g;
const LINE_NUMBERS = 530;
/**
 * The page breaks a paragraph runs on across, by the words that open the page after it (the transcription numbers two
 * pages 30 and none 25, so the numbers would not name them): where the text before the page number ends no sentence or
 * the text after it opens in lower case, and four where the two read either way, which the 1872 edition runs on
 * ("Les voix devenaient distinctes....", "Il ne dit pas", "Tout à fait comme", "Le pauvre homme, atterré,").
 */
export const RUNS_ON = [
  "palmiers, un baobab, des", "soit très peu superstitieux", "fond le code du", "on sentait qu'il allait",
  "l'étouffait. Le grand homme", "ce qui griffe, tout", "lourde porte de fer.", "Les voix devenaient distinctes....",
  "de vent, il est", "hissait le drapeau consulaire,", "Il ne dit pas", "grandes pages de son", "son où le boa",
  "que l'annonce de son", "longue main à supporter", "les mouches cantharides séchaient",
  "cannes belliqueusement, et, dans", "sont les conserves ...", "fois vers la maison",
  "_chéchia_, l'héroïque _chéchia_ du", "cultiver sa connaissance.... Tout", "ce qu'il savait.... Peine",
  "dans un coin comme", "montagne, l'Atlas peut-être!... A", "aux aguets, le revolver", "réclamant son âne à",
  "courage d'aller à pied", "quelque chose de terrible!...", "--caisses d'armes, pharmacie, tente-abri,",
  "Tout à fait comme", "un scintillement d'yeux hébraïques", "philosophe.... Coïncidence singulière! Le",
  "ans fumait des cigarettes.", "jardin qu'il avait acheté", "descendaient en s'échelonnant jusqu'à",
  "brave figure tannée de", "ressorts; les chevaux trottaient,", "voyez comme on me", "champs, au bord de",
  "nègres tapaient, les femmes", "galonné d'or, avec une", "par les dorures des", "de l'Ancien Testament racontée",
  "par la terreur et", "passent avec des cris", "et notre héros en", "Le pauvre homme, atterré,",
];

/**
 * [the transcription's text, the text read, how many times]: the control character typed after "lion" (the ebook's
 * HTML has none), and a page's lines the print sets in the middle of a paragraph, the titles of the romances the
 * Tarasconnais sing (LAYOUT): set apart from the prose around them, each a block of its own.
 */
export const ERRATA = [
  ["le lion\u0016!", "le lion!", 1],
  // The transcription's misreadings of the print, a letter for another (an for au, has for bas, out for ont, pen for
  // peu, son for sou), each a word the 1872 edition reads as the context does.
  ["prononce _an mouain_", "prononce _au mouain_", 1],
  ["\nan bord du Rhône", "\nau bord du Rhône", 1],
  ["\nan bout du canon", "\nau bout du canon", 1],
  ["tout has les uns", "tout bas les uns", 1],
  ["\nan milieu de ses glaives", "\nau milieu de ses glaives", 1],
  ["Branle-has de combat", "Branle-bas de combat", 1],
  ["\nlà-has. Il disait", "\nlà-bas. Il disait", 1],
  ["d'un pen trop farouche", "d'un peu trop farouche", 1],
  ["Là-has, le quai au blé", "Là-bas, le quai au blé", 1],
  ["D'autres là-has, bien loin", "D'autres là-bas, bien loin", 1],
  ["jusqu'an bout", "jusqu'au bout", 1],
  ["\nan cimetière d'Abd-el-Kader", "\nau cimetière d'Abd-el-Kader", 1],
  ["Les hommes out le costume", "Les hommes ont le costume", 1],
  ["\nan premier rang, joyeux", "\nau premier rang, joyeux", 1],
  ["existences out des côtés", "existences ont des côtés", 1],
  ["qui out le diable au corps", "qui ont le diable au corps", 1],
  ["jusqu'an jour où", "jusqu'au jour où", 1],
  ["qu'ils out la conviction", "qu'ils ont la conviction", 1],
  ["là-has à Tarascon", "là-bas à Tarascon", 1],
  ["Mustapha, an\nmilieu", "Mustapha, au\nmilieu", 1],
  ["là-has, dans le", "là-bas, dans le", 1],
  ["En has, la rade", "En bas, la rade", 1],
  ["hommage an\nJardin", "hommage au\nJardin", 1],
  ["Pas le son, pas de lions", "Pas le sou, pas de lions", 1],
  // A comma the transcription reads as "<", which the 1872 edition prints ("tant que la partie dure, un
  // scintillement"), and a double space it types inside a sentence.
  ["la partie dure<", "la partie dure,", 1],
  ["étaient là.  Déjà Tartarin", "étaient là. Déjà Tartarin", 1],
];
export const LAYOUT = [
  [
    "c'est:\n      Toi, blanche étoile que j'adore;\nCelle de l'armurier Costecalde:\n          Veux-tu venir au pays des cabanes?\nCelle du receveur de l'enregistrement:\n          Si j'étais-t-invisible, personne n'me verrait.\n               (_Chansonnette comique_)",
    "c'est:\n\n      Toi, blanche étoile que j'adore;\n\nCelle de l'armurier Costecalde:\n\n          Veux-tu venir au pays des cabanes?\n\nCelle du receveur de l'enregistrement:\n\n          Si j'étais-t-invisible, personne n'me verrait.\n          (_Chansonnette comique_)",
    1,
  ],
  // The speeches of the two Tartarins that the transcription wraps over two lines.
  ["les lazos, les\nmocassins!", "les lazos, les mocassins!", 1],
  ["les bonnes genouillères bien\nchaudes!", "les bonnes genouillères bien chaudes!", 1],
];
/** A capital I typed for the l of an elided article or pronoun, and how many times. */
const ELIDED_I = /(?<=[\s(«])I'(?=\p{L})/gu;
const ELIDED_IS = 12;

/**
 * How many paragraphs reopen with « a quotation the one before leaves open, carried on with the guillemet de suite
 * instead.
 */
const REOPENED = 0;
/**
 * The paragraphs that carry a quotation on without reopening it, as the print sets them: the old diligence's lament,
 * which the print opens once and closes once, over four paragraphs.
 */
const CONTINUES = ["Quelle belle route, monsieur Tartarin", "Maintenant c'est une autre histoire", "Quelquefois ce polisson-là"];
/**
 * The replies opened by a dash alone and closed by a » (the prince's, after Tartarin's interruption; Tartarin's refusal
 * of the donkeys): the « the closing mark answers is set before the dash, as a reply that opens an exchange sets it in
 * the prints of the time.
 */
const OPEN_AT = ["\u2014\u00A0Tartarin, Barbarin", "\u2014\u00A0Non\u202F!..."];

/** The blocks set apart, by their first line, each line a line of its own. */
const SET_APART = new Map([
  ["A MON AMI", "lines"],
  ["_En France tout le monde", "lines"],
  ["Toi, blanche étoile que j'adore;", "lines"],
  ["Veux-tu venir au pays des cabanes?", "lines"],
  ["Si j'étais-t-invisible, personne n'me verrait.", "lines"],
  ["Robert, toi que j'aime", "lines"],
  ["Grâce pour toi-même", "lines"],
  ["TARTARIN-QUICHOTTE, très exalté:", "lines"],
  ["TARTARIN-SANCHO, très calme:", "lines"],
  ["TARTARIN-QUICHOTTE, de plus en plus exalté:", "lines"],
  ["TARTARIN-SANCHO, de plus en plus calme:", "lines"],
  ["TARTARIN-QUICHOTTE, hors de lui:", "lines"],
  ["TARTARIN-SANCHO, sonnant la bonne:", "lines"],
  // What the people of Tarascon say of him, the plate on his trunks, the inn's sign.
  ["DOUBLES MUSCLES!", "lines"],
  ["TARTARIN DE TARASCON", "lines"],
  ["AU RENDEZ-VOUS DES LAPINS", "lines"],
]);

/** `text` with œ in the words of LIGATURES; returns [text, how many]. */
function ligatures(text) {
  let restored = 0;
  const out = text.replace(/\p{L}*(?:oe|Oe|OE)\p{L}*/gu, (word) => {
    if (!LIGATURES.includes(word.toLowerCase())) throw new Error(`${ID}: "${word}" is spelled with oe, and is not a word LIGATURES names`);
    restored++;
    return word.replace(/oe/g, "œ").replace(/Oe/g, "Œ");
  });
  return [out, restored];
}
/** `text` with œ in the words of LIGATURES. */
function restoreLigatures(text) {
  return ligatures(text)[0];
}

/**
 * The novel's text as readWork reads it: the novel alone, its page numbers and line numbers gone and its paragraphs
 * run on across a page where they do (RUNS_ON), the errata and layout applied, and œ restored.
 */
export function novelText(text) {
  let body = text.replace(/\r\n?/g, "\n");
  const start = body.indexOf(START);
  const end = body.indexOf(END, start);
  if (start < 0 || end < 0) throw new Error(`${ID}: the novel's bounds are not found`);
  body = `${body.slice(start, end)}\n`;
  if (!NOTE.test(body)) throw new Error(`${ID}: the transcribers' note is not found`);
  body = body.replace(NOTE, "\n");
  const numbers = body.match(LINE_NUMBER)?.length ?? 0;
  if (numbers !== LINE_NUMBERS) throw new Error(`${ID}: ${numbers} line numbers, not ${LINE_NUMBERS}`);
  body = body.replace(LINE_NUMBER, "");
  let pages = 0;
  const used = new Map(RUNS_ON.map((words) => [words, 0]));
  body = body.replace(PAGE, (whole, page, offset, all) => {
    pages++;
    const before = all.slice(0, offset).trimEnd();
    const after = all.slice(offset + whole.length);
    const runsOn = RUNS_ON.find((words) => after.startsWith(words));
    const must = !/[.!?:»)_]$/.test(before) || /^\p{Ll}/u.test(after);
    if (must && !runsOn) throw new Error(`${ID}: the paragraph runs on across page ${page}, which RUNS_ON does not list`);
    if (runsOn) used.set(runsOn, used.get(runsOn) + 1);
    return runsOn ? "\n" : "\n\n";
  });
  if (pages !== PAGES) throw new Error(`${ID}: ${pages} page numbers, not ${PAGES}`);
  for (const [words, times] of used) if (times !== 1) throw new Error(`${ID}: a page opens "${words}" ${times} times, not once`);
  for (const [printed, read, times] of [...ERRATA, ...LAYOUT]) {
    const found = body.split(printed).length - 1;
    if (found !== times) throw new Error(`${ID}: "${printed.slice(0, 40)}" is in the text ${found} times, not ${times}`);
    body = body.replaceAll(printed, read);
  }
  const elided = body.match(ELIDED_I)?.length ?? 0;
  if (elided !== ELIDED_IS) throw new Error(`${ID}: ${elided} capitals I for an elided l, not ${ELIDED_IS}`);
  body = body.replace(ELIDED_I, "l'");
  const [out, restored] = ligatures(body);
  if (restored !== LIGATURED) throw new Error(`${ID}: ${restored} words take œ, not ${LIGATURED}`);
  return out;
}

/** The novel as [label, paragraphs] in reading order. */
export function sectionsOf(text) {
  const body = `${novelText(text)}\n\n\u0000END\n`;
  const headings = [
    { lines: ["A MON AMI", "GONZAGUE PRIVAT"], label: FRONT[0], keep: true },
    { lines: ["TARTARIN DE TARASCON"], label: FRONT[1] },
  ];
  let s = FRONT.length;
  for (const episode of EPISODES) {
    for (const [c, title] of episode.chapters.entries()) {
      const before = c === 0 ? episode.heading : c === 1 && episode.repeated ? [episode.repeated] : [];
      headings.push({ lines: [...before, roman(c + 1), ...restoreLigatures(title.join("\n")).split("\n").map((line) => line.trim())], label: LABELS[s++] });
    }
  }
  const sections = readWork(body, { id: ID, volume: `Gutenberg #${GUTENBERG}`, headings, end: ["\u0000END"], setApart: SET_APART });
  return carriedSections(sections, { id: ID, reopened: REOPENED, continues: CONTINUES, openAt: OPEN_AT }).map(({ label, paragraphs }) => [label, paragraphs]);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Tartarin of Tarascon",
  language: "fr",
  author: "Alphonse Daudet",
  category: "novels",
  yearLabel: "1872",
  description: "Tartarin, rentier de Tarascon nourri de récits de chasse, part pour l'Algérie tuer des lions afin de tenir parole devant sa ville, se fait dépouiller par un faux prince monténégrin et n'abat qu'un vieux lion aveugle et apprivoisé.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = sectionsOf(`${text}\n`).flatMap(([section, paragraphs]) => groupSection(paragraphs, helpers, { id: ID, section }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
