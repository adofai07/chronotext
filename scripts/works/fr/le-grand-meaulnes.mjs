// Le Grand Meaulnes, Alain-Fournier (Émile-Paul frères, 1913).
//
// Source: Project Gutenberg #5781 (https://www.gutenberg.org/ebooks/5781, released 1 May 2004, updated 5 December 2020,
// by Walter Debeuf, updated by Laurent Vogel from the page images of the Bibliothèque nationale de France on Gallica),
// the file fetchText caches as .cache/gutenberg/5781.txt, pinned by its SHA-256 (gutenbergText in
// scripts/lib/sources/gutenberg.mjs). Its title page reads "Alain-Fournier, Le Grand Meaulnes, Paris, Émile-Paul
// frères, éditeurs … 1913", with the line "Exemplaire tiré spécialement pour l'Auteur", and its printer's line
// "Imprimerie Chaix … 15822-9-13": the first edition, of September 1913, the only one in Alain-Fournier's lifetime. It
// was read against fr.wikisource's transcription (Le Grand Meaulnes, revision 13945634, from Livre:Le Grand
// Meaulnes.djvu, an Émile-Paul printing of 1948, its pages validated), and where the two differ, against three later
// printings read by OCR on archive.org: the transcription is not a proofread one, and keeps about a hundred slips, put
// right (ERRATA). Public domain: Alain-Fournier died on 22 September 1914, "mort pour la France", so the thirty years
// of L.123-10 CPI may be added to his term; on either reading of how they are counted his work has been free in France
// since 2015 at the latest, and a book of 1913 is free in the United States.
//
// Caution (`unproofread`): the transcription was never proofread against its printing, and no scan of the 1913 print
// can be reached by a script. It was measured against the same text in a later Émile-Paul printing whose scans can be
// (archive.org 30081000404446, 14 rue de l'Abbaye): eight passages drawn at random from the built book were found on
// those scans and the whole page around each read against the transcription, about 1,750 words, each word where the
// scan's own OCR departs from the transcription read on the page image. Where the printing departs from the
// transcription, the 1948 printing tells a later change ("entêté, colère, il reprenait", which the later printing drops)
// from a slip, which the two printings agree against. Two slips were found ("et toute sera fini", "le hisser dehors"
// for "du dehors"), 1.1 in 1,000 words, within the bar of 2; capitals the 1948 printing accents where this one and the
// transcription set none ("A l'extrémité") are not counted. The work ships with the caution, those slips put right
// (ERRATA).
//
// What is taken: the novel with the author's dedication ("A ma sœur Isabelle"), from "Il arriva chez nous un dimanche
// de novembre 189..." to "et partant avec elle pour de nouvelles aventures.", the three parts and the epilogue. Left
// out: the title page, the publisher's notices (the rights reserved, the copy printed for the author), the half-title,
// the closing "FIN", the table, the printer's line and the publisher's advertisement.
//
// Cleaning: the transcription's slips are put right (ERRATA: "lieus", "brui", "Elle c'est retournée", "une cheminée de
// nuit" for "chemise", "où se trouvaient quatre portes" for "s'ouvraient", a dropped word…). The rest is typography:
// the transcription's _underscores_ for italics go, and its "--" is the dash the print sets (—); where the .txt writes
// "oe" for the ligature (coeur, soeur, Moucheboeuf), the ebook's HTML, pinned by its SHA-256, gives œ, and each word is
// taken as the HTML spells it (restoreLigatures; moelles keeps its oe there, as French spells it). French spacing is
// set at load (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and
// a space on each side of a dash, U+00A0 after one that opens a line or follows punctuation), paragraph by paragraph
// and line by line, in place of the transcription's unspaced marks and of the dashes it runs together with the words on
// either side.
//
// Quotations, as the print sets them: Meaulnes's letters, and some long speeches, as French sets a quotation of several
// paragraphs now, each paragraph after the first carried on by a » (the guillemet de suite); a speech opened by its
// dash alone, as French sets dialogue now, its paragraphs carried on the same way and the last closed by nothing (Mme
// Moinel's tale, Yvonne's confession), which the module keeps as it is (carriedSpeeches); and some speeches in the old
// way, each paragraph after the first reopened with «. The print's slips in its marks are mended, as a later printing
// of 1948 mends some of them: a speech of several paragraphs in the old way that the print never closes is closed at
// its end (CLOSE_BEFORE, five times); a reply opened by a dash and closed by a », or a quotation closed and not opened,
// gets the « the closing mark answers (LAYOUT, five times); a quotation opened and not closed is closed (twice). One
// passage holds a guillemet de suite before an ellipsis ("» ... Wellington, c'était un Américain ?"), which it keeps as
// the print does (groupSection in madame-bovary.mjs) and the corpus does not read as one (UNREAD_SUITES).
//
// Lines set apart, each on a line of its own: the dedication, the songs and the verse quoted in the text, the lines of
// Frantz's note, the inscription on the knight's tomb and the notice on the door, and the salutations, dates, row of
// dots and signatures of Meaulnes's letters; the prose after them starts a line again. The letters themselves are
// prose, each paragraph a paragraph.
//
// Sections: "Dédicace", then the chapters of the three parts, by the part, the chapter as the print numbers it and the
// chapter's title, cited as the print's table sets it in lower case ("Première partie, chapitre premier. Le
// Pensionnaire"; "Deuxième partie, chapitre premier. Le grand Jeu"), but in the words of the heading over the chapter
// where the two differ ("Le Bohémien à l'école", "Je trahis..."), and "Épilogue". The print parts the scenes of a
// chapter with a row of asterisks, and three times with a row of dots across the page, where time passes or the
// narrator leaves out what he does not tell: no passage runs across one, and the passage after it opens after a hard
// break (`breakBefore`), which no merge crosses (reviewable in scripts/lib/review.mjs). The row of dots inside
// Meaulnes's third letter is the letter's, and a line of it.
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per scene, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour. No
// sentence ends inside a block of lines set apart, and consecutive blocks are grouped together (a letter's closing
// lines and signature). Nothing of the novel is left out: the module throws if anything would be, and each passage is
// read back against the text, character by character, which proves that nothing is lost, repeated or changed. The only
// characters a passage may add are the guillemets grouping sets where it cuts a quotation, with their narrow no-break
// space, recorded as its `opens` and `closes`.

import { decodeEntities } from "../../lib/html.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { carriedSections, groupSection, readWork, roman } from "./madame-bovary.mjs";

const ID = "le-grand-meaulnes";
const GUTENBERG = 5781;
const SHA256 = "c859ab86025d92dcf6b1e10795a009a2fe86d4fd9ee821fa144af67554027125";
const TITLE = "Le Grand Meaulnes";
/** The ebook's HTML, for the ligature the .txt writes as "oe", and how many words of the text take œ from it. */
const HTML = {
  url: "https://gutenberg.pglaf.org/cache/epub/5781/pg5781-images.html",
  name: "fr/gutenberg/pg5781-images.html",
  sha256: "40ff48ff51d7dc4004c58f7dcc39619e59d6d7146ded454e5fe1cdb382e059e1",
  restored: 77,
};

/** The three parts: their headings and their chapters' titles, as printed over each chapter and as cited. */
export const PARTS = [
  {
    heading: "PREMIÈRE PARTIE",
    label: "Première partie",
    chapters: [
      ["LE PENSIONNAIRE", "Le Pensionnaire"],
      ["APRÈS QUATRE HEURES...", "Après quatre heures..."],
      ["«JE FRÉQUENTAIS LA BOUTIQUE D'UN VANNIER»", "«\u202FJe fréquentais la boutique d'un vannier\u202F»"],
      ["L'ÉVASION", "L'Évasion"],
      ["LA VOITURE QUI REVIENT", "La Voiture qui revient"],
      ["ON FRAPPE AU CARREAU", "On frappe au carreau"],
      ["LE GILET DE SOIE", "Le Gilet de soie"],
      ["L'AVENTURE", "L'Aventure"],
      ["UNE HALTE", "Une Halte"],
      ["LA BERGERIE", "La Bergerie"],
      ["LE DOMAINE MYSTÉRIEUX", "Le Domaine mystérieux"],
      ["LA CHAMBRE DE WELLINGTON", "La Chambre de Wellington"],
      ["LA FÊTE ÉTRANGE", "La Fête étrange"],
      ["LA FÊTE ÉTRANGE _(suite)_", "La Fête étrange (suite)"],
      ["LA RENCONTRE", "La Rencontre"],
      ["FRANTZ DE GALAIS", "Frantz de Galais"],
      ["LA FÊTE ÉTRANGE _(fin)_", "La Fête étrange (fin)"],
    ],
  },
  {
    heading: "DEUXIÈME PARTIE",
    label: "Deuxième partie",
    chapters: [
      ["LE GRAND JEU", "Le grand Jeu"],
      ["NOUS TOMBONS DANS UNE EMBUSCADE", "Nous tombons dans une embuscade"],
      ["LE BOHÉMIEN A L'ÉCOLE", "Le Bohémien à l'école"],
      ["OÙ IL EST QUESTION DU DOMAINE MYSTÉRIEUX", "Où il est question du Domaine mystérieux"],
      ["L'HOMME AUX ESPADRILLES", "L'Homme aux espadrilles"],
      ["UNE DISPUTE DANS LA COULISSE", "Une Dispute dans la coulisse"],
      ["LE BOHÉMIEN ENLÈVE SON BANDEAU", "Le Bohémien enlève son bandeau"],
      ["LES GENDARMES!", "Les Gendarmes\u202F!"],
      ["A LA RECHERCHE DU SENTIER PERDU", "A la recherche du sentier perdu"],
      ["LA LESSIVE", "La Lessive"],
      ["JE TRAHIS...", "Je trahis..."],
      ["LES TROIS LETTRES DE MEAULNES", "Les trois lettres de Meaulnes"],
    ],
  },
  {
    heading: "TROISIÈME PARTIE",
    label: "Troisième partie",
    chapters: [
      ["LA BAIGNADE", "La Baignade"],
      ["CHEZ FLORENTIN", "Chez Florentin"],
      ["UNE APPARITION", "Une Apparition"],
      ["LA GRANDE NOUVELLE", "La grande Nouvelle"],
      ["LA PARTIE DE PLAISIR", "La Partie de Plaisir"],
      ["LA PARTIE DE PLAISIR _(fin)_", "La Partie de Plaisir (fin)"],
      ["LE JOUR DES NOCES", "Le Jour des Noces"],
      ["L'APPEL DE FRANTZ", "L'Appel de Frantz"],
      ["LES GENS HEUREUX", "Les Gens heureux"],
      ["LA «MAISON DE FRANTZ»", "La «\u202FMaison de Frantz\u202F»"],
      ["CONVERSATION SOUS LA PLUIE", "Conversation sous la Pluie"],
      ["LE FARDEAU", "Le Fardeau"],
      ["LE CAHIER DE DEVOIRS MENSUELS", "Le Cahier de Devoirs mensuels"],
      ["LE SECRET", "Le Secret"],
      ["LE SECRET _(suite)_", "Le Secret (suite)"],
      ["LE SECRET _(fin)_", "Le Secret (fin)"],
    ],
  },
];
/** The dedication's section and the epilogue's. */
export const DEDICATION = "Dédicace";
export const EPILOGUE = "Épilogue";
/** A chapter's number as the print sets it in its heading, and as a section cites it. */
const chapterNumber = (n) => (n === 1 ? ["PREMIER", "premier"] : [roman(n), roman(n)]);
/** The section labels, in order. */
export const LABELS = [
  DEDICATION,
  ...PARTS.flatMap(({ label, chapters }) => chapters.map(([, title], c) => `${label}, chapitre ${chapterNumber(c + 1)[1]}. ${title}`)),
  EPILOGUE,
];

/**
 * [the transcription's text, the text read, how many times]: the transcription's slips (letters, words, endings, a
 * dropped word), found where it departs from fr.wikisource's transcription of the 1948 printing and settled by three
 * later printings of the same text read by OCR on archive.org (in.ernet.dli.2015.80677, an Émile-Paul printing;
 * legrandmeaulnesp0000four and meaulneslegrand0000alai, two Livre de Poche printings): each reading here is the one the
 * 1948 printing and the OCR of at least one of the others give, where none gives the transcription's. Where any of
 * them gives the transcription's reading, it stays ("mademoiselle", "madame Florentin", "mon oncle Firmin", "Rien de
 * bougea", "par où commencer"). No scan of the 1913 printing can be reached by a script (Gallica refuses them).
 */
export const ERRATA = [
  ["sur la tête\ndes", "sur sa tête\ndes", 1],
  ["confus de jeunes gens", "confus des jeunes gens", 1],
  ["marchait le long en", "marchait de long en", 1],
  ["truie au\ntriple", "truie lancée au\ntriple", 1],
  ["dame de village, la", "dame du village, la", 1],
  ["des lieus de brouillard", "des lieues de brouillard", 1],
  ["manquera par de crier", "manquera pas de crier", 1],
  ["haie, un bande du", "haie, une bande du", 1],
  ["s'apercevait de l", "s'apercevrait de l", 1],
  ["eux ce\ndécide enfin", "eux se\ndécide enfin", 1],
  ["sur un chaise, ses", "sur une chaise, ses", 1],
  ["J'ai perdu beaucoup", "J'ai déjà perdu beaucoup", 1],
  ["se\ndonnait comme son", "se\ndonnât comme son", 1],
  ["nous fera sortir, tu", "nous feras sortir, tu", 1],
  ["vas te laisser! dit", "vas le laisser! dit", 1],
  ["toute le nuit, nous", "toute la nuit, nous", 1],
  ["ne par repartir sans", "ne pas repartir sans", 1],
  ["plus rien dire. Il", "plus rien lui dire. Il", 1],
  ["demi\nétourdit et les", "demi\nétourdi et les", 1],
  ["si sa jument ne\nn'était pas", "si la jument ne\ns'était pas", 1],
  ["découragement\nsoudain. A quoi", "découragement\nsoudains. A quoi", 1],
  ["d'hésitations, notre héros", "d'hésitation, notre héros", 1],
  ["s'approchèrent en parlant", "s'approchent en parlant", 1],
  ["aise le jeune fille", "aise la jeune fille", 1],
  ["un brui calme de", "un bruit calme de", 1],
  ["bons de invités, qui", "bons des invités, qui", 1],
  ["et cet autre encore", "et cette autre encore", 1],
  ["C'était Frantz Galais.", "C'était Frantz de Galais.", 1],
  ["Meaulnes. Le soir, aussitôt la", "Meaulnes. Les soirs, aussitôt la", 1],
  ["puis celle de la", "puis celles de la", 1],
  ["des chevaux. Tout d", "des chevreaux. Tout d", 1],
  ["le connaissons assez mal", "le connaissions assez mal", 1],
  ["jamais venu la nuit", "jamais venus la nuit", 1],
  ["nous craignons de les", "nous craignions de les", 1],
  ["ne connaissons pas et", "ne connaissions pas et", 1],
  ["dans notre chambre, à la lueur", "dans notre chambre, là-haut, à la lueur", 1],
  ["tourner le compas au", "tourner les compas au", 1],
  ["sur ces cuisses et", "sur ses cuisses et", 1],
  ["ne connaissons pas le", "ne connaissions pas le", 1],
  ["la fermer, par le", "la refermer, par le", 1],
  ["malin en\nfanfaron, il", "malin et\nfanfaron, il", 1],
  ["long\nprogramma des attractions", "long\nprogramme des attractions", 1],
  ["de conversation, les gens", "de conversations, les gens", 1],
  ["rires, de cris et", "rires, des cris et", 1],
  ["l'entre de la", "l'entrée de la", 1],
  ["sur les\népaules une", "sur ses\népaules une", 1],
  ["qu'il avait enlevé son bandage", "qu'il avait ainsi enlevé son bandage", 1],
  ["s'arrangeait, et la", "s'arrangerait, et la", 1],
  ["avait fuit avec son", "avait fui avec son", 1],
  ["Études Supérieurs, les autres", "Études Supérieures, les autres", 1],
  ["ni les orchis que", "ni des orchis que", 1],
  ["d'un\nficelle, puis", "d'une\nficelle, puis", 1],
  ["Elles ont\nencore chez", "Elles sont\nencore chez", 1],
  ["que loin en", "que de loin en", 1],
  ["le\nCour Supérieur que", "le\nCours Supérieur que", 1],
  ["nous appartenait, et nous", "nous appartenaient, et nous", 1],
  ["avec précocité les autres", "avec préciosité les autres", 1],
  ["J'écoutai attentivement, sentant", "J'écoutais attentivement, sentant", 1],
  ["en avons jamais vu", "en avions jamais vu", 1],
  ["me regardait vivement.\n\nA", "me regarda vivement.\n\nA", 1],
  ["une cheminée de\nnuit", "une chemise de\nnuit", 1],
  ["sa voix, qui disait", "sa voix douce, qui disait", 1],
  ["certainement en parce qu", "certainement et parce qu", 1],
  ["bien petit jolie", "bien jolie", 1],
  ["où se trouvaient quatre portes", "où s'ouvraient quatre portes", 1],
  ["me trouvait dans une", "me trouvai dans une", 1],
  ["comme une voile de", "comme un voile de", 1],
  ["mais qu'il n'allait", "mais qui n'allait", 1],
  ["de jeune gens ou", "de jeunes gens ou", 1],
  ["Mlle\nYvonne de", "Mlle\nde", 1],
  ["Nous avions fait quelques", "Nous avons fait quelques", 1],
  ["tout\nreviendra-t-il", "tout\nredeviendra-t-il", 1],
  ["Elle se tourna vers moi:", "Elle se retourna vers moi:", 1],
  ["rien pour lui", "rien faire pour lui", 1],
  ["passer, les chemin des", "passer, le chemin des", 1],
  ["dans le seule ferme", "dans la seule ferme", 1],
  ["Jasmin secoua la tête", "Jasmin secoue la tête", 1],
  ["J'attendis que cette", "J'attends que cette", 1],
  ["a\ntrouvé son amour", "a\nretrouvé son amour", 1],
  ["soudain,\ndescendue dans la", "soudain,\ndescendu dans la", 1],
  ["alors elles passa son", "alors elle passa son", 1],
  ["dirent rient ni l", "dirent rien ni l", 1],
  ["les lassai retourner tous", "les laissai retourner tous", 1],
  ["ne sait quand il", "ne savait quand il", 1],
  ["mais toute enfiévrée, au", "mais tout enfiévrée, au", 1],
  ["voir. Sauvent je causai", "voir. Souvent je causai", 1],
  ["là, se vieillard se", "là, le vieillard se", 1],
  ["avait eut un silence", "avait eu un silence", 1],
  ["il m'affirmait rien", "il n'affirmait rien", 1],
  ["que «le jeune dame", "que «la jeune dame", 1],
  ["un peu essoufflé. Agrippé", "un peu plus essoufflé. Agrippé", 1],
  ["Elle c'est retournée", "Elle s'est retournée", 1],
  ["elle dit: «Il", "elle a dit: «Il", 1],
  ["qui a\nperdu ma", "qui ai\nperdu ma", 1],
  ["raturés. Précaire\nfiançailles!... La", "raturés. Précaires\nfiançailles!... La", 1],
  ["ils étaient flanqués", "ils s'étaient flanqués", 1],
  ["le regarder toujours. C", "le garder toujours. C", 1],
  ["mettant des lettres dans", "mettant les lettres dans", 1],
  ["avez croire à", "avez voulu croire à", 1],
  ["le regardai venir avec", "le regardait venir avec", 1],
  ["on ferait suivre leurs", "on fera suivre leurs", 1],
  ["plus douleurs d", "plus pures douleurs d", 1],
  ["ne peut résister au", "ne put résister au", 1],
  ["lui avait apporté la", "lui avais apporté la", 1],
  // Two more, found where the transcription was measured against the page images (see the header).
  ["retrouvé et toute sera fini", "retrouvé et tout sera fini", 1],
  ["le\nhisser dehors par", "le\nhisser du dehors par", 1],
];

/** Frantz's note, run on as one line (LAYOUT). */
const FRANTZ_NOTE = "_Ma fiancée a disparu, me faisant dire qu'elle ne pouvait pas être ma femme; qu'elle était une couturière et non pas une princesse. Je ne sais que devenir. Je m'en vais. Je n'ai plus envie de vivre. Qu'Yvonne me pardonne si je ne lui dis pas adieu, mais elle ne pourrait rien pour moi..._";
/** A row of asterisks, the print's usual scene break, as the transcription sets it. */
const ASTERISKS = /^[ \t]*\*(?:[ \t]+\*){4}[ \t]*$/gm;
/**
 * A row of dots across the page, set flush left: a scene break where time passes (not the indented one in a letter).
 */
const DOTS = /^\.(?: \.){20,}[ \t]*$/gm;
/** How many of each the text has, all scene breaks. */
const ROWS = { asterisks: 64, dots: 3 };
/** How many paragraphs carry on a speech no « opened with the guillemet de suite (carriedSpeeches). */
const SPEECH_SUITES = 32;
/**
 * How many paragraphs reopen with « a quotation the one before leaves open, each carried on with the guillemet de suite
 * instead.
 */
const REOPENED = 1;
/** The quotations the print leaves open, closed before the paragraph these words open (see carryQuotations). */
const CLOSE_BEFORE = [
  "\u2014\u00A0Ce sont précisément ces deux lieues-là",
  "\u2014\u00A0N'est-elle pas mariée",
  "Assis sur une chaise de l'estrade",
  "Un instant de silence",
  "Et nous sommes restés, tous les deux, interdits.",
];
/** The quotations the print closes but never opens, opened at the paragraph these words open. */
const OPEN_AT = [];
/** The paragraphs of narration the print sets inside a quotation that goes on after them. */
const CONTINUES = [];
/** What the text ends before: the closing "FIN". */
const END = ["FIN"];

/** The blocks set apart, by their first line (after œ is restored), each line a line of its own. */
const SET_APART = new Map([
  ["_A ma sœur Isabelle_", "lines"],
  ["de tant de mal, de tant de bien,", "lines"],
  ["D'où donc que tu reviens, petite libertine?", "lines"],
  ["Mes souliers sont rouges...", "lines"],
  [FRANTZ_NOTE, "lines"],
  ["«Mon cher François,", "lines"],
  ["AUGUSTIN.»", "lines"],
  ["«Juin 189...", "lines"],
  ["»Mon cher ami,", "lines"],
  [". . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .", "lines"],
  ["A. M.»", "lines"],
  ["_Ci-gît le chevalier Galois", "lines"],
  ["_Prière de ne pas sonner._", "lines"],
]);
/**
 * [the transcription's text, the text read, how many times]: the print's slips in its quotation marks, mended (see the
 * header), and Frantz's note, which the print sets as prose in a narrow column, its line ends being the column's, run
 * on as one paragraph.
 */
export const LAYOUT = [
  // Replies opened by a dash alone and closed by a » (quotation marks): the « the closing one answers is set after the
  // dash.
  ["--Je n'en sais rien»", "--«Je n'en sais rien»", 1],
  ["--Dites! Dites vite!»", "--«Dites! Dites vite!»", 1],
  ["--Venez dans la «salle à manger», vous serez en paix»", "--«Venez dans la «salle à manger», vous serez en paix»", 1],
  ["»--Je suis plus heureuse de mon sacrifice", "»--«Je suis plus heureuse de mon sacrifice", 1],
  // The words Yvonne says she and François said to Meaulnes, and those she thought, each closed but not opened, or
  // opened but not closed, by the print.
  ["la fin de\ntous tes rêves!\n", "la fin de\ntous tes rêves!»\n", 1],
  ["je pensais: Puisqu'il m'a tant cherchée", "je pensais: «Puisqu'il m'a tant cherchée", 1],
  // Meaulnes's first note, before the row of asterisks that parts it from the second, which the print closes.
  ["Frantz et Valentine mariés.\n", "Frantz et Valentine mariés.»\n", 1],
  [
    "  _Ma fiancée a disparu, me faisant dire qu'elle ne pouvait pas être ma\n  femme; qu'elle était une couturière et non pas une princesse. Je ne\n  sais que devenir. Je m'en vais. Je n'ai plus envie de vivre. Qu'Yvonne\n  me pardonne si je ne lui dis pas adieu, mais elle ne pourrait rien\n  pour moi..._",
    `  ${FRANTZ_NOTE}`,
    1,
  ],
];

/**
 * `text` with each word the .txt spells with "oe" spelled as the ebook's HTML spells it, where the HTML has it with œ;
 * throws unless `expected` words change, or where the HTML spells one word both ways. `id` names the work in errors.
 */
export function restoreLigatures(text, html, expected, id) {
  const words = new Set(decodeEntities(html.replace(/<[^>]+>/g, " ")).normalize("NFC").match(/\p{L}+/gu));
  let restored = 0;
  const out = text.replace(/\p{L}*(?:oe|Oe|OE)\p{L}*/gu, (word) => {
    const ligature = word.replace(/oe/g, "œ").replace(/Oe/g, "Œ").replace(/OE/g, "Œ");
    if (!words.has(ligature)) return word;
    if (words.has(word)) throw new Error(`${id}: the HTML spells "${word}" both ways`);
    restored++;
    return ligature;
  });
  if (restored !== expected) throw new Error(`${id}: ${restored} words take œ from the HTML, not ${expected}`);
  return out;
}

/**
 * U+E000 (private use), in place of a guillemet de suite that continues a speech no « opened, while quotations are
 * carried.
 */
const SUITE = "\uE000";

/**
 * The sections with their quotations carried (carriedSections in scripts/works/fr/madame-bovary.mjs), where the print
 * may also set a speech in the way French sets dialogue now: a reply opened by its dash alone, each paragraph after the
 * first opened by the guillemet de suite (» Je prends le bras de Moinel…), and the last closed by nothing. Such a »
 * opens a paragraph where no quotation is open, so it continues the speech rather than closing a quotation: it is kept
 * from carriedSections, which would read it as a closing mark, and put back after (`speechSuites` of them). Passages
 * that carry one are closed at their end by grouping, as any quotation a passage cuts (recorded as their `closes`).
 */
export function carriedSpeeches(sections, { id, speechSuites, ...options }) {
  let found = 0;
  for (const { paragraphs } of sections) {
    let depth = 0;
    for (const paragraph of paragraphs) {
      if (typeof paragraph === "symbol") {
        depth = 0;
        continue;
      }
      paragraph.text = paragraph.text
        .split("\n")
        .map((line, i) => {
          let text = line;
          if (depth === 0 && text.startsWith("»")) {
            found++;
            text = SUITE + text.slice(1);
          }
          for (const [k, ch] of [...text].entries()) {
            if (ch === "«") depth++;
            else if (ch === "»" && !(k === 0 && depth > 0)) depth = Math.max(0, depth - 1);
          }
          return text;
        })
        .join("\n");
    }
  }
  if (found !== speechSuites) throw new Error(`${id}: ${found} speeches carried on by a guillemet de suite no « opened, not ${speechSuites}`);
  const carried = carriedSections(sections, { id, ...options });
  for (const { paragraphs } of carried) {
    for (const paragraph of paragraphs) {
      if (typeof paragraph === "symbol") continue;
      paragraph.text = paragraph.text.replaceAll(SUITE, "»");
      paragraph.glued = paragraph.glued.replaceAll(SUITE, "»");
    }
  }
  return carried;
}

/** The novel as [label, paragraphs] in reading order, from the transcription with its œ restored. */
export function sectionsOf(text) {
  let body = text.replace(/\r\n?/g, "\n");
  for (const [what, re] of [["rows of asterisks", ASTERISKS], ["rows of dots", DOTS]]) {
    const found = body.match(re)?.length ?? 0;
    const want = what === "rows of dots" ? ROWS.dots : ROWS.asterisks;
    if (found !== want) throw new Error(`${ID}: ${found} ${what}, not ${want}`);
    // Each becomes a blank line, which readWork reads as the wider space of a scene break.
    body = body.replace(re, "");
  }
  const headings = [{ lines: ["_A ma sœur Isabelle_"], label: DEDICATION, keep: true }];
  for (const [p, part] of PARTS.entries()) {
    for (const [c, [heading]] of part.chapters.entries()) {
      const before = c > 0 ? [] : p === 0 ? ["LE GRAND MEAULNES", part.heading] : [part.heading];
      headings.push({ lines: [...before, `CHAPITRE ${chapterNumber(c + 1)[0]}`, heading], label: LABELS[1 + PARTS.slice(0, p).reduce((n, { chapters }) => n + chapters.length, 0) + c] });
    }
  }
  headings.push({ lines: ["ÉPILOGUE"], label: EPILOGUE });
  const sections = readWork(body, {
    id: ID,
    volume: `Gutenberg #${GUTENBERG}`,
    headings,
    end: END,
    setApart: SET_APART,
    errata: [...ERRATA, ...LAYOUT],
    breaks: ROWS.asterisks + ROWS.dots,
  });
  return carriedSpeeches(sections, { id: ID, speechSuites: SPEECH_SUITES, reopened: REOPENED, closeBefore: CLOSE_BEFORE, openAt: OPEN_AT, continues: CONTINUES }).map(({ label, paragraphs }) => [label, paragraphs]);
}

/**
 * How many passages hold a guillemet de suite before an ellipsis, as the print sets one ("» ... Wellington, c'était un
 * Américain ?", the chief of the bohemians going on after a silence), at a passage's start or after the space that
 * joins two paragraphs. Grouping reads it as one and sets no « before it (groupSection and readBack in
 * madame-bovary.mjs), but the corpus checks read a guillemet de suite only before a word or a mark that opens one
 * (continuesAngle in scripts/lib/chunker.mjs), so the passage reads as unpaired to them, within their allowance.
 */
export const UNREAD_SUITES = 1;
function checkSuitesBeforeDots(units) {
  const found = units.filter((unit) => /(?:^| )»\u202F[.…]/.test(unit.text)).length;
  if (found !== UNREAD_SUITES) throw new Error(`${ID}: ${found} passages open on a guillemet de suite before an ellipsis, not ${UNREAD_SUITES}`);
  return units;
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Lost Estate (The Wanderer)",
  language: "fr",
  author: "Alain-Fournier",
  category: "novels",
  yearLabel: "1913",
  caution: "unproofread",
  description: "Pensionnaire au cours de M. Seurel à Sainte-Agathe, Augustin Meaulnes s'égare un soir d'hiver dans un domaine mystérieux où se donne une fête étrange, y rencontre Yvonne de Galais et passe sa jeunesse à chercher le chemin perdu, que raconte son ami François.",
  books: [
    {
      title: TITLE,
      load: async (helpers) => {
        const text = await gutenbergText(helpers, GUTENBERG, SHA256);
        const html = pinned(await helpers.fetchWeb(HTML.url, HTML.name), HTML.sha256, `${ID}: the HTML of Gutenberg #${GUTENBERG}`);
        return restoreLigatures(text, html, HTML.restored, ID);
      },
      units: (text, helpers) => {
        const units = checkSuitesBeforeDots(sectionsOf(text).flatMap(([section, paragraphs]) => groupSection(paragraphs, helpers, { id: ID, section })));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
