// Le Fantôme de l'Opéra, Gaston Leroux (Le Gaulois, 1909–1910; Paris, Pierre Lafitte, 1910).
//
// Source: Project Gutenberg #62215 (released 24 May 2020, updated 18 October 2024, produced by Laura Natal Rodrigues
// at Free Literature from the Internet Archive's images, archive.org lefantomedelopera: the University of Michigan's
// copy of the first edition in book form, Pierre Lafitte, 1910), the file fetchText caches as
// .cache/gutenberg/62215.txt, pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs).
//
// Why this edition: the first edition in book form is the text the novel is known by. fr.wikisource's validated
// transcription is of a later printing (Société d'éditions et de publication, 1926) that rewrites some passages (Raoul
// a hussar from Saint-Cyr rather than a naval officer from the Borda), so it is not this text. The Gutenberg
// transcription was made from the Internet Archive's OCR of the 1910 scan and keeps some of its misreadings ("jeux
// pruneaux", "voirie coup", "dans les deux" for "dans les cieux"). It was collated word by word with the 1926 text,
// which is the 1910 one but for those rewritten passages (about 500 words in all) and its own spellings ("no 5" for "n°
// 5", "Mme Giry" for "Mame Giry"): each of the 215 other words where the two differ, and the 25 they accent otherwise,
// was read on the 1910 scan, and the transcription departs from the print at 54 of them, put right here (ERRATA),
// accents among them; the others are the 1926 printing's changes, or the 1910 print's own slips, which stay ("l'entrée
// des abandonnés", "Montcharmin", "fatal rocher").
//
// Caution (`unproofread`): the transcription was made from the OCR and never proofread against its printing, so it
// was measured against the 1910 scan itself: eight passages drawn at random from the built book were found on the scan
// and the whole page around each read against the transcription, 1,680 words, each word where the scan's own OCR or the
// 1926 printing departs from the transcription read on the page image. No slip was found beyond those put right above;
// capitals the transcription accents where the print sets none ("À ce moment" for "A ce moment") are not counted. The
// work ships with the caution, as its slips were found by collation, not by proofreading.
//
// Cleaning: the title page and the table of contents before the avant-propos go. Leroux's thirteen notes, set in the
// transcription as [Note n: …] (the first, signed "G. L.", thanks those who helped him), go with their calls, as the
// catalog leaves out footnotes, the author's own included. Typography only: the transcription's _underscores_ for
// italics go and its "--" is the dash the print sets (—); French spacing is set at load (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), paragraph by paragraph (readWork in
// scripts/works/fr/madame-bovary.mjs).
//
// Quotations, as the corpus reads them (carriedSections in scripts/works/fr/madame-bovary.mjs): the print sets a
// quotation of several paragraphs with a « at the head of each (the Fantôme's letters), each of which carries the
// quotation on with the guillemet de suite instead (REOPENED), or with none after the first (the cahier des charges,
// the Fantôme's first letter, whose paragraphs carry it on as printed: CONTINUES). Where the print leaves a quotation
// open at the end of a paragraph and the next one is narration or another speech, as both printings do in some
// twenty places (the inspector's report, the Persan's manuscript, which no mark closes), the quotation is closed at
// the end of the paragraph before the words CLOSE_BEFORE names, as grouping closes any quotation a passage cuts. Where
// the print leaves out a mark the quotation needs, or sets one where nothing is open, the mark is set as the 1926
// printing sets it (ERRATA): a closing mark after Raoul's "Je suis jaloux !" and Christine's "Venez !", an opening one
// for the cries of the crowd on the stage, and the « with which the 1926 printing reopens the Fantôme's letter and
// Christine's account.
//
// Sections: the avant-propos, the twenty-seven chapters and the épilogue, each chapter by its number and its title in
// the sentence case of the table of contents ("Chapitre I. Est-ce le fantôme ?"); the module checks each title against
// the heading over the chapter, whose words it follows where the two differ (chapter VIII's "qui en résulta", where the
// table has "résultera").
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per chapter, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour.
// Nothing of the novel is left out: the module throws if anything would be, and each passage is read back against the
// text, character by character.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { carriedSections, groupSection, readWork, roman } from "./madame-bovary.mjs";

const ID = "le-fantome-de-l-opera";
const GUTENBERG = 62215;
const SHA256 = "2c44466084a22d23b79e0232b2e6d0df12558a537a5c06fab718ce7585da7229";
const TITLE = "Le Fantôme de l'Opéra";

/**
 * The chapters' titles, in the table of contents' sentence case and in the words of the heading over each, which the
 * module checks them against (the avant-propos's title is not part of its label).
 */
export const TITLES = [
  "Est-ce le fantôme?",
  "La Marguerite nouvelle",
  "Où, pour la première fois, MM. Debienne et Poligny donnent, en secret, aux nouveaux directeurs de l'Opéra, MM. Armand Moncharmin et Firmin Richard, la véritable et mystérieuse raison de leur départ de l'Académie nationale de musique",
  "La loge n° 5",
  "Suite de «la loge n° 5»",
  "Le violon enchanté",
  "Une visite à la loge n° 5",
  "Où MM. Firmin Richard et Armand Moncharmin ont l'audace de faire représenter «Faust» dans une salle «maudite» et de l'effroyable événement qui en résulta",
  "Le mystérieux coupé",
  "Au bal masqué",
  "Il faut oublier le nom de «la voix d'homme»",
  "Au-dessus des trappes",
  "La lyre d'Apollon",
  "Un coup de maître de l'amateur de trappes",
  "Singulière attitude d'une épingle de nourrice",
  "«Christine! Christine!»",
  "Révélations étonnantes de Mme Giry, relatives à ses relations personnelles avec le fantôme de l'Opéra",
  "Suite de la curieuse attitude d'une épingle de nourrice",
  "Le commissaire de police, le vicomte et le Persan",
  "Le vicomte et le Persan",
  "Dans les dessous de l'Opéra",
  "Intéressantes et instructives tribulations d'un Persan dans les dessous de l'Opéra",
  "Dans la chambre des supplices",
  "Les supplices commencent",
  "«Tonneaux, tonneaux, avez-vous des tonneaux à vendre?»",
  "Faut-il tourner le scorpion? Faut-il tourner la sauterelle?",
  "La fin des amours du fantôme",
];
/** The avant-propos's heading: its name and its title, as the transcription sets them. */
const FOREWORD = ["AVANT-PROPOS", "OÙ L'AUTEUR DE CE SINGULIER OUVRAGE RACONTE AU LECTEUR COMMENT IL FUT", "CONDUIT A ACQUÉRIR LA CERTITUDE QUE LE FANTÔME DE L'OPÉRA A RÉELLEMENT", "EXISTÉ"];

/** How many notes Leroux gives the novel. */
const NOTES = 13;
/** The line set after the text for readWork to end on (the transcription's file ends with the last notes). */
const END = "FIN DU TEXTE";

/**
 * [as the transcription has it, as it is read, how many times]: the transcription's misreadings of the 1910 print,
 * each read on the scan (archive.org lefantomedelopera, whose image the comment names).
 */
export const ERRATA = [
  // The transcription's misreadings of the print.
  ["des jeux pruneaux", "des yeux pruneaux", 1], // leaf 26
  ["et des\n_pyzzicati_", "et les\n_pyzzicati_", 1], // leaf 43
  ["par Mine Carvalho", "par Mme Carvalho", 1], // leaf 44
  ["devait se soutenir", "devait se souvenir", 1], // leaf 50
  ["venus pouf", "venus pour", 1], // leaf 55
  ["aux penseurs", "aux pensers", 1], // leaf 67
  ["an banquet", "au banquet", 1], // leaf 68
  ["celui-ci rie\nconnaissait", "celui-ci ne\nconnaissait", 1], // leaf 91
  ["par révocation", "par l'évocation", 1], // leaf 115
  ["Ici-bas, dans les deux,", "Ici-bas, dans les cieux,", 1], // leaf 97
  ["de range de la musique", "de l'ange de la musique", 1], // leaf 134
  ["musique c'était tue", "musique s'était tue", 1], // leaf 134
  ["vers rentrée", "vers l'entrée", 1], // leaf 159
  ["pure, oh la disait", "pure, on la disait", 1], // leaf 161
  ["voirie coup", "voir le coup", 1], // leaf 166
  ["nouveau lie vaisseau", "nouveau le vaisseau", 1], // leaf 169
  ["se prouva bien", "se trouva bien", 1], // leaf 190
  ["était prêta toutes", "était prêt à toutes", 1], // leaf 193
  ["porte die la loge", "porte de la loge", 1], // leaf 195
  ["fit-elle encore, entendant", "fit-elle encore, en tendant", 1], // leaf 219
  ["d'un nouveaux «couac»", "d'un nouveau «couac»", 1], // leaf 222
  ["quadrilles, compilées,", "quadrilles, coryphées,", 1], // leaf 227
  ["tolère adoptive", "mère adoptive", 1], // leaf 210
  ["quand elle repayait", "quand elle repartait", 1], // leaf 233
  ["moment qu'à noté de", "moment qu'à côté de", 1], // leaf 248
  ["non! je médisais:", "non! je me disais:", 1], // leaf 256
  ["barbouillé dénotés rouges", "barbouillé de notes rouges", 1], // leaf 266
  ["genoux, if me siffla", "genoux, il me siffla", 1], // leaf 270
  ["et le ce couac»", "et le «couac»", 1], // leaf 298
  ["au sein des deux!", "au sein des cieux!", 2], // leaf 299, 315
  ["Bref, je vais et je", "Bref, je vas et je", 1], // leaf 337
  ["--Quelle loge? demandé Raoul.", "--Quelle loge? demande Raoul.", 1], // leaf 368
  ["fout le monde à la porte", "tout le monde à la porte", 1], // leaf 354
  ["employés m'étaient", "employés n'étaient", 1], // leaf 381
  ["d'homme, saris corps", "d'homme, sans corps", 1], // leaf 394
  ["_la Voix sous Veau_", "_la Voix sous l'eau_", 1], // leaf 399
  ["soutenant tout rétablissement", "soutenant tout l'établissement", 1], // leaf 402
  ["m'avait tenu, me poussèrent", "m'avait tenus, me poussèrent", 1], // leaf 409
  ["Qu'est-ce gîte tu as fait", "Qu'est-ce que tu as fait", 1], // leaf 449
  ["à rapproche du soir", "à l'approche du soir", 1], // leaf 473
  ["promené sous les\ndeux", "promené sous les\ncieux", 1], // leaf 484
  ["venue l'éprouvante", "venue l'épouvante", 1], // leaf 496
  ["front... Ab! que", "front... Ah! que", 1], // leaf 512
  ["deux frappes d'un", "deux trappes d'un", 1], // leaf 525
  ["L'envelope, toute", "L'enveloppe, toute", 1], // leaf 187
  ["la porte\nsécrète", "la porte\nsecrète", 1], // leaf 424
  // Accents the OCR dropped, which the transcription kept.
  ["venue la\nsans", "venue là\nsans", 1], // leaf 125
  ["me reconnut. Je", "me reconnût. Je", 1], // leaf 131
  ["mon ami, a vous écrire", "mon ami, à vous écrire", 1], // leaf 245
  ["je lus a la première", "je lus à la première", 1], // leaf 266
  ["le soir ou il est", "le soir où il est", 1], // leaf 329
  ["moment ou tu as", "moment où tu as", 1], // leaf 344
  ["fit signe a Raoul", "fit signe à Raoul", 1], // leaf 384
  ["par ou vous\nêtes", "par où vous\nêtes", 1], // leaf 444
  // The print's slips in its quotation marks, set as the 1926 printing sets them: a closing mark it leaves out, an
  // opening one it leaves out or sets for a closing one, a closing one it sets where nothing is open; and the critic's
  // words, which the print carries on after his incise without reopening them.
  ["fois!_» Je suis peut-être indiscret", "fois!_» «Je suis peut-être indiscret", 1], // leaf 45
  ["Vous pouvez compter sur moi...»", "Vous pouvez compter sur moi...", 1], // leaf 176
  ["Je suis jaloux! Mais elle", "Je suis jaloux!» Mais elle", 1], // leaf 224
  ["Vite! Venez! Et elle", "Vite! Venez!» Et elle", 1], // leaf 223
  ["se vengera!.... Mon ami", "se vengera!....» Mon ami", 1], // leaf 286
  ["va-t-il finir? «Et, bien", "va-t-il finir?» Et, bien", 1], // leaf 423
  ["enlever!»--C'est le vicomte", "enlever!»--«C'est le vicomte", 1], // leaf 301
  ["coup!»--Non! c'est le fantôme!»", "coup!»--«Non! c'est le fantôme!»", 1], // leaf 301
  ["\n\nJe n'ai point protesté", "\n\n«Je n'ai point protesté", 1], // leaf 82
  ["\n\nAinsi, je fus conduite", "\n\n«Ainsi, je fus conduite", 1], // leaf 267
];

/**
 * The blocks the novel sets apart, by their first line, and how each is read: the Fantôme's signature under his letter
 * and the notice of Erik's death, on lines of their own, and the cry Christine's account ends on, set in capitals.
 */
const SET_APART = new Map([
  ["«F. DE L'O.»", "lines"],
  ["«ERIK EST MORT.»", "lines"],
  ["--PARCE QUE JE L'AVAIS VU!!!", "prose"],
  // The Faust the Carlotta sings, and the lines over the chapters of the Persan's account.
  ["Ah! je ris de me voir", "verse"],
  ["Laisse-moi, laisse-moi contempler ton visage", "verse"],
  ["Ô silence! Ô bonheur! ineffable mystère!", "verse"],
  ["_Récit du Persan._", "lines"],
  ["_Suite du récit du Persan._", "lines"],
  ["(_Suite du récit du Persan_)", "lines"],
  ["(_Fin du récit du Persan._)", "lines"],
]);

/** How many paragraphs reopen with « a quotation the one before leaves open, carried on with the guillemet de suite. */
const REOPENED = 18;
/** The paragraphs that carry a quotation on without a mark, as the print sets them, by their first words. */
const CONTINUES = ["1° Si le directeur contrevient", "La baignoire n° 20", "La deuxième loge n° 27", "Signé\u00A0: F. de l'Opéra."];
/** The paragraphs before which the quotation the print leaves open is closed, by their first words. */
const CLOSE_BEFORE = [
  "Pendant ces discours inattendus prononcé",
  "Le secrétaire, M. Rémy — vingt-quatre an",
  "M. Moncharmin ne put regarder M. Richard",
  "On ne saurait nier qu'il existe des chan",
  "Elle voulut refermer la porte mais Raoul",
  "Désolé, il ne répondait pas. Alors\u00A0:",
  "La jeune fille ajouta d'une voix sourde",
  "À ce moment de cette singulière conversa",
  "Elle rit\u202F! Elle éclate de rire\u202F! Raoul s",
  "Quant à Mifroid, il regardait tour à tou",
  "D'où il lui semblait logique de tirer ce",
  "Si j'avais été un esprit superstitieux o",
  "Car elle pensait bien que cette lumière,",
  "J'essaie ici de reproduire avec des phra",
  "L'émotion d'Erik était telle qu'il dut a",
  "Quand M. Poligny entendit une voix mysté",
  "C'est par là qu'étaient partis les quara",
  "Cette lettre était accompagnée",
  "Tout était noir autour de moi",
];
/** The paragraphs at whose head a quotation the print closes but never opens is opened, by their first words. */
const OPEN_AT = [];

/** Folds a heading or title for comparison: its letters alone, without accents, in capitals. */
const fold = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]/gu, "").toUpperCase();

/** The transcription without its notes and their calls, and with the closing line readWork ends on. */
function withoutNotes(raw) {
  let text = raw.replace(/\r\n?/g, "\n");
  const notes = [...text.matchAll(/^\[Note (\d+):[^\]]*\]$/gm)].map((m) => Number(m[1]));
  if (notes.join(",") !== Array.from({ length: NOTES }, (_, i) => i + 1).join(",")) throw new Error(`${ID}: notes ${notes.join(",")}`);
  text = text.replace(/^\[Note \d+:[^\]]*\](?:\n|$)/gm, "");
  for (let n = 1; n <= NOTES; n++) {
    const call = `[${n}]`;
    if (text.split(call).length !== 2) throw new Error(`${ID}: the call of note ${n} is not found once`);
    text = text.replace(call, "");
  }
  if (/[[\]{}^]/.test(text)) throw new Error(`${ID}: a mark of the transcription is left: "${text.match(/.{0,40}[[\]{}^].{0,40}/)[0]}"`);
  // The transcription sets two blank lines where one parts the paragraphs, around the letters and the verse: the print
  // has no scene breaks there, so they are read as one.
  text = text.replace(/\n{3,}/g, "\n\n");
  return `${text.trimEnd()}\n\n${END}\n`;
}

/**
 * The chapters' headings as the transcription sets them: [{ lines, label }], each numeral's line and the lines of the
 * title under it, checked against TITLES.
 */
function chapterHeadings(text) {
  const lines = text.split("\n");
  const headings = [];
  for (let n = 1; n <= TITLES.length; n++) {
    const at = lines.findIndex((line, i) => line === roman(n) && lines[i - 1] === "" && lines[i + 1] === "" && i > (headings.at(-1)?.at ?? 0));
    if (at < 0) throw new Error(`${ID}: chapter ${roman(n)} is not found`);
    let i = at + 1;
    while (lines[i] === "") i++;
    const title = [];
    for (; lines[i] !== ""; i++) title.push(lines[i].trim());
    if (fold(title.join(" ")) !== fold(TITLES[n - 1])) throw new Error(`${ID}: chapter ${roman(n)} is headed "${title.join(" ")}", not "${TITLES[n - 1]}"`);
    headings.push({ at, lines: [roman(n), ...title], label: `Chapitre ${roman(n)}. ${frenchSpacing(TITLES[n - 1].replace(/«/g, "« ").replace(/»/g, " »"))}` });
  }
  return headings;
}

/** The novel as [label, paragraphs] in reading order: the avant-propos, the chapters and the épilogue. */
export function sectionsOf(raw) {
  let text = raw.replace(/\r\n?/g, "\n");
  const start = text.indexOf(`\n${FOREWORD[0]}\n\n\n${FOREWORD[1]}`);
  if (start < 0) throw new Error(`${ID}: the avant-propos is not found`);
  text = withoutNotes(text.slice(start + 1));
  const headings = [
    { lines: FOREWORD, label: "Avant-propos" },
    ...chapterHeadings(text).map(({ lines, label }) => ({ lines, label })),
    { lines: ["ÉPILOGUE"], label: "Épilogue" },
  ];
  const sections = readWork(text, { id: ID, volume: `Gutenberg #${GUTENBERG}`, headings, end: [END], setApart: SET_APART, errata: ERRATA });
  return carriedSections(sections, { id: ID, reopened: REOPENED, continues: CONTINUES, closeBefore: CLOSE_BEFORE, openAt: OPEN_AT }).map(({ label, paragraphs }) => [label, paragraphs]);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Phantom of the Opera",
  language: "fr",
  author: "Gaston Leroux",
  category: "novels",
  // The book's year: a novel printed in a periodical before its book is dated by the book (Le Gaulois, 23 September
  // 1909 to 8 January 1910; Pierre Lafitte's book, 1910).
  yearLabel: "1910",
  caution: "unproofread",
  description: "Des apparitions qui hantent l'Opéra de Paris jusqu'à la demeure du Lac, l'amour d'Erik, le fantôme au visage de mort, pour la cantatrice Christine Daaé, que lui dispute le vicomte Raoul de Chagny.",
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
