// Les Malheurs de Sophie, comtesse de Ségur (L. Hachette et Cie, Bibliothèque des chemins de fer, 1858), in a later
// printing of the Bibliothèque rose illustrée with Castelli's pictures: Paris, Hachette, printed in 1929.
//
// Source: a copy scanned by archive.org (lesmalheursdesop00comt, the item's PDF, pinned in scripts/ocr/queue.json),
// read with Surya OCR by scripts/ocr/ocr.py (PDF pp. 11–256: the dedication and the twenty-two chapters) and corrected
// by scripts/ocr/correct.mjs against two witnesses of the same printing (see "French" in scripts/ocr/README.md), each
// pinned by SHA-256: archive.org's own OCR of the same scan (lesmalheursdesop00comt_djvu.txt, SHA-256
// bb33d9cbc6d1fa6d62ec01b6992d4e2436fe16e1fd3e81b8e26d8dd54978a99d) and the fr.wikisource transcription that was left
// out ("Les Malheurs de Sophie", rev 16061585, and its chapters /1 to /22, revs 2074745 to 2075553; the witness text
// made of them has SHA-256 8e6d9c506db517fb18ed896ad25c03cfcbe0a795f335cad7a250b13f9d6bf892). The transcription was set
// from an e-text of another printing and laid on the pages of another scan, so it departs from this print in its
// spelling ("essaie", "effraie" for the print's "essaye", "effraye"), its marks and some words; the correction keeps
// Surya's reading where the transcription departs so throughout and archive.org's OCR reads as Surya does. Gutenberg
// #15058, the same e-text, has no say. The corrected text and its page index are vendored as
// scripts/sources/les-malheurs-de-sophie/hachette-1929-ocr.zip, read with ocrSources (scripts/lib/sources/ocr.mjs) and
// pinned by its SHA-256 (SHA256 below). The correction cut the foot line of p. 165 ("DE SÉGUR. — Les Malheurs de
// Sophie.") and Ségur's own note on p. 173 ("Voir les Contes de fées du même auteur."), whose call this module takes
// out; the edition sets no other notes.
//
// Settled on the page images: the correction left 371 places to read, where the witnesses split or read otherwise than
// Surya by more than a known confusion, and each was looked up on the scan (a few compounds and names whose line the
// crop missed were settled as both witnesses read them); what the print sets otherwise than the text is in ERRATA (each
// found exactly once, or the build throws), and where it reads as Surya does the text stands. Among
// them: the circumflexes Surya loses or reads as a grave ("diner", "àne", "fète" for the print's "dîner", "âne",
// "fête"; the print has "diner" once, on its p. 64, and Surya's reading stays there), compounds whose hyphen fell at a
// line's end ("quelquesuns", "demiheure"), speakers' names misread ("PATIL", "PAHL", "SODHIE" for PAUL and SOPHIE), the
// guillemet the print repeats at the start of every line of a quotation inside another, which Surya keeps inside the
// lines (« madame, « capable), and the misprints the print has, which stay ("Assseyez-vous", "Réau", "voiei", "par
// embarrassée", "sauiant", "entants", "protondément", "j'aie eue raison", "Chêneau", "Paree que", the unaccented
// heading "MADAME DE REAN" on the print's p. 136 and "MADAME DE RÉAN" set without its stop on its p. 239). Three pages
// are printed twice over, a little apart (pp. 128, 129 and 133 of the print, PDF pp. 138, 139 and 143), and the ghost
// letters made Surya read marks that are not there ("hönteux", "pâs tênir tá"): p. 128 is given whole as the page
// prints it, its commas read through the ghost of the other printing ("les yeux, vit son visage"). The right edge of p.
// 181 (PDF p. 191) is faded, and the words there are read as far as they show and completed as the witnesses complete
// them ("ou-[vrant]", "sa bo[îte]", "la fouet[ta]", "Sophie e[ut]"). The page breaks and pictures ocr.py read as
// paragraphs' ends are joined again, and the paragraphs it ran together, or ran into a speaker's heading, are parted,
// as the page sets them.
//
// Left out: the pages before PDF p. 11 (the binding, the half-title and the title), the title over chapter I ("LES
// MALHEURS DE SOPHIE"), the chapters' numerals (I to XXII, which the labels give), the captions of the pictures ocr.py
// kept ("Ils plantèrent deux lilas.", "L'écureuil descendit, s'arrêta, regarda de tous côtés. (Page 91.)" and eight
// more), the foot lines and the page numbers, the artist's signatures ocr.py dropped with the pictures, and the table
// of contents after the text.
//
// Caution: the words are the OCR's as corrected and settled, and the text has not been proofread against the scan as a
// whole, so a few may still be wrong, which the reader is told (`caution: "ocr"`). Read word by word against the page
// images on twelve stretches drawn at random from the built book and found through the page index (1,923 words), it
// kept two faults: no stop after "faire de mal" (p. 20), which was among the places read but read on the wrong line,
// and "Parce que" where the print has the misprint "Paree que" (p. 19), which Surya and the transcription both read as
// the word it stands for. That is about 1 in 1,000; both are put right (ERRATA).
//
// Typography: dashes, which Surya reads as "-", are "—"; straight apostrophes are "’"; French spacing is set on every
// line (frenchSpacing in scripts/lib/french-spacing.mjs). The print's own forms stay: its spelling ("essaye",
// "grand'mère", "Etes-vous", "Ecoute"), its four points ("...."), "à quoi... ".
//
// Layout: the dedication's address ("ÉLISABETH FRESNEAU") and its signature ("COMTESSE DE SÉGUR, / née ROSTOPCHINE.")
// on lines of their own, and the song of chapter I as verse. A speech's heading, its speaker's name in small capitals
// centred over it and any direction after it ("SOPHIE, effrayée."), opens the speech's first paragraph, as
// _illustrated.mjs sets the speeches of the illustrated children's books ("SOPHIE. Oh non! maman…"); the names are in
// capitals, as the print's small capitals, where Surya read some in lower case. Words the print sets in small capitals
// in the text are in capitals too (the cat's names, BEAU-MINON, and the chapters Sophie names, POULET, ÉCUREUIL, CHAT,
// ÂNE).
//
// Sections: the dedication ("À ma petite-fille") and the twenty-two chapters, each by its numeral and its heading as
// the table of contents sets it ("I. La poupée de cire").
//
// Quotations: the print opens an exchange with « in the narration before its first speech and closes it with » after
// its last; three exchanges it never closes are closed at the end of the paragraph before the narration takes up again
// (QUOTATIONS.closeBefore), and five it closes but never opens are opened at their first speech (OPENED), as today's
// typography reads the print's marks. The letter Mme de Réan reads out (ch. XVIII) carries her speech on, its «
// becoming the guillemet de suite.
//
// Grouping: _illustrated.mjs's illustratedUnits, the dialogue set in the play's form, each paragraph on a line of its
// own: the quotation an exchange opens in the narration and closes after its last reply is carried through the
// speeches, then each chapter is grouped with madame-bovary.mjs's groupSection and read back against its text.
import { fileURLToPath } from "node:url";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { ocrSources } from "../../lib/sources/ocr.mjs";
import { ABBREVIATIONS, illustratedUnits } from "./_illustrated.mjs";

const ID = "les-malheurs-de-sophie";
const TITLE = "Les Malheurs de Sophie";
const SOURCE = fileURLToPath(new URL("../../sources/les-malheurs-de-sophie/hachette-1929-ocr.zip", import.meta.url));
const SHA256 = "aea8e164688676896dff2d89904c4359cc1b3ddad4b24f809b243e7d0c6ac3b3";

/** U+2060 WORD JOINER after a speech's heading while the text is grouped, as _illustrated.mjs sets it. */
const GLUE = "\u2060";

/** The chapters: each heading as the print sets it, in capitals, and as the table of contents sets it. */
export const CHAPTERS = [
  ["LA POUPÉE DE CIRE", "La poupée de cire"],
  ["L'ENTERREMENT", "L’enterrement"],
  ["LA CHAUX", "La chaux"],
  ["LES PETITS POISSONS", "Les petits poissons"],
  ["LE POULET NOIR", "Le poulet noir"],
  ["L'ABEILLE", "L’abeille"],
  ["LES CHEVEUX MOUILLÉS", "Les cheveux mouillés"],
  ["LES SOURCILS COUPES", "Les sourcils coupés"],
  ["LE PAIN DES CHEVAUX", "Le pain des chevaux"],
  ["LA CRÈME ET LE PAIN CHAUD", "La crème et le pain chaud"],
  ["L'ÉCUREUIL", "L’écureuil"],
  ["LE THÉ", "Le thé"],
  ["LES LOUPS", "Les loups"],
  ["LA JOUE ÉCORCHÉE", "La joue écorchée"],
  ["ÉLISABETH", "Élisabeth"],
  ["LES FRUITS CONFITS", "Les fruits confits"],
  ["LE CHAT ET LE BOUVREUIL", "Le chat et le bouvreuil"],
  ["LA BOÎTE A OUVRAGE", "La boîte à ouvrage"],
  ["L'ANE", "L’âne"],
  ["LA PETITE VOITURE", "La petite voiture"],
  ["LA TORTUE", "La tortue"],
  ["LE DÉPART", "Le départ"],
];
export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII"];

/** The paragraphs that are no part of the text, each met once: the title over chapter I and the chapters' numerals as Surya read them. */
const FURNITURE = ["LES", "MALHEURS DE SOPHIE", "\u041F", "\u0428", "\u03C7", "XTX", "HXX"];

/** The dedication: its heading, its address and its signature, as the print sets them. */
const DEDICATION = "A MA PETITE-FILLE";
const ADDRESS = "ÉLISABETH FRESNEAU";
const SIGNATURE = ["COMTESSE DE SÉGUR,", "née ROSTOPCHINE."];

/** The song of chapter I, set as verse. */
const SONG = ["Vive maman!", "De baisers je la mange.", "Vive maman!", "Elle est notre bon ange."];

/** The speakers, as the print sets their names in small capitals. */
const SPEAKERS = [
  "SOPHIE ET PAUL", "SOPHIE et PAUL", "SOPHIE", "PAUL", "LA BONNE", "LA MAMAN", "MADAME DE RÉAN", "MADAME DE REAN", "MADAME D'AUBERT",
  "MADAME DE FLEURVILLE", "M. DE RÉAN", "CAMILLE", "MADELEINE", "LAMBERT", "L'HOMME", "LE JARDINIER", "LE CUISINIER", "LA DAME", "ANDRÉ",
];
/** A speech's heading: a speaker's name in capitals (or as Surya read some small capitals, in lower case), and a direction after it. */
const HEADING = new RegExp(`^(${SPEAKERS.map((name) => name.replace(/[.]/g, "\\.")).join("|")})(\\.|, \\S.*\\.| \\p{Ll}.*\\.)?$`, "iu");

/**
 * The exchanges the print closes with » after their last speech but never opens (it opens most with « in the narration
 * before their first speech): each opened with « at its first speech's first words, after the speaker's heading, as
 * today's typography reads the print's closing mark. Each is met once.
 */
export const OPENED = [
  "Camille, explique-nous le sujet de cette bataille.",
  "Comment appellerons-nous notre chat?",
  "Qu'est-ce que cela veut dire? Comment cette épingle",
  "C'est ennuyeux d'avoir ma bonne, dit-elle;",
  "Ah! mamzelle, si vous voulez le faire marcher",
];

/** [as the text has it, as the page prints it], each found exactly once (see the header). */
export const ERRATA = [
  // The dedication.
  ["Oh! grand'-mère", "Oh! grand'mère"],
  // I. La poupée de cire.
  // A caption of the plate p. 25 between the two halves of "ter-mina".
  ["se ter-Ils plantèrent deux lilas.\n\nmina gaiement", "se termina gaiement"],
  // II. L'enterrement.
  ["ne vit pas la tête", "ne vît pas la tête"],
  // III. La chaux.
  ["Parce que les maçons lancent", "Paree que les maçons lancent"],
  ["faire de mal\n\nLA MAMAN", "faire de mal.\n\nLA MAMAN"],
  ["SOPHIE\n\nMais, maman....", "SOPHIE.\n\nMais, maman...."],
  ["songealent", "songeaient"],
  ["comme de la crème\n\n« Comme", "comme de la crème.\n\n« Comme"],
  ["nupieds", "nu-pieds"],
  ["repondait", "répondait"],
  ["else aui", "elle lui"],
  ["fète", "fête"],
  // IV. Les petits poissons.
  ["quelquesuns", "quelques-uns"],
  // The caption of the plate p. 41.
  ["vont et viennent; Mme de Réan appelait les domestiques.\n\nSophie tremble", "vont et viennent; Sophie tremble"],
  ["pu cu n'a", "pu ou n'a"],
  ["dinette", "dînette"],
  // The guillemet the print repeats at the start of each line of the conversation the bonne tells.
  [
    "parié que « c'est Sophie qui a fait ce beau coup. — Ôh! « madame, lui ai-je répondu, Sophie n'est pas « capable d'avoir fait une chose si méchante. —« Tant mieux, dit votre maman, car je l'aurais « sévèrement punie. C'est heureux pour elle que « vous ne l'ayez pas quittée et que vous m'assuriez « qu'elle ne peut pas avoir fait mourir mes pauvres « poissons. — Oh! quant à cela, madame, j'en « suis bien certaine »",
    "parié que c'est Sophie qui a fait ce beau coup. — Oh! madame, lui ai-je répondu, Sophie n'est pas capable d'avoir fait une chose si méchante. — Tant mieux, dit votre maman, car je l'aurais sévèrement punie. C'est heureux pour elle que vous ne l'ayez pas quittée et que vous m'assuriez qu'elle ne peut pas avoir fait mourir mes pauvres poissons. — Oh! quant à cela, madame, j'en suis bien certaine »",
  ],
  ["bientôt diner", "bientôt dîner"],
  ["Oui, maman\n\nMADAME", "Oui, maman.\n\nMADAME"],
  ["deviendrat-il", "deviendra-t-il"],
  ["qu'a-. vouer", "qu'avouer"],
  // V. Le poulet noir.
  ["cogs", "coqs"],
  ["RÉAN\n\nRegarde", "RÉAN.\n\nRegarde"],
  ["Ecoutez, maman, mettez-le", "Écoutez, maman, mettez-le"],
  ["RÉAN.\n\nle crois", "RÉAN.\n\nJe crois"],
  ["mèla", "mêla"],
  ["buppe", "huppe"],
  ["vous dinerez", "vous dînerez"],
  ["elle dina", "elle dîna"],
  // VI. L'abeille.
  ["fatsaient", "faisaient"],
  ["quelquesunes", "quelques-unes"],
  ["relèvent....\n\nLaisse", "relèvent....\n\n— Laisse"],
  ["fàcha", "fâcha"],
  ["demandat-il", "demanda-t-il"],
  ["ètes une", "êtes une"],
  // VII. Les cheveux mouillés.
  ["coquette, elle aimait", "coquette; elle aimait"],
  // The caption of the plate p. 65.
  ["l'air Et voilà Sophie qui se met la tête sous la gouttière.\n\neffaré", "l'air effaré"],
  ["va diner", "va dîner"],
  ["ne dinerez", "ne dînerez"],
  // The foot line and the caption of the plate p. 69.
  ["mettez-lui....\n\nDE SÉGUR. - Les Malheurs de Sophie.\n\nSes cheveux ébourillés et ses vêtements mou'll is lui donnaient un air risible, (Page 57.)\n\n", "mettez-lui....\n\n"],
  ["cheveny.", "cheveux."],
  // VIII. Les sourcils coupés.
  ["Paul.\n\nC'est étonnant", "Paul.\n\n— C'est étonnant"],
  ["Paul.\n\nJe n'ai jamais vu", "Paul.\n\n— Je n'ai jamais vu"],
  ["and the second IX\n\n", ""],
  // IX. Le pain des chevaux.
  ["Maman... c'est... de mon doigt.", "Maman... c'est... c'est... de mon doigt."],
  ["MADAME DE BÉAN.\n\nComment", "MADAME DE RÉAN.\n\nComment"],
  ["grand'-faim", "grand'faim"],
  ["påle", "pâle"],
  ["fàché", "fâché"],
  ["venir diner", "venir dîner"],
  ["faiteslui", "faites-lui"],
  ["le diner de sa tante", "le dîner de sa tante"],
  // XI. L'écureuil.
  ["DATE.", "PAUL."],
  ["gourmandise. „", "gourmandise. »"],
  // The caption of the plate p. 103.
  ["L'écureuil descendit, s'arrêta, regarda de tous côtés. (Page 91.)\n\n", ""],
  ["Le sucre\n\n-0\nlui gâtera", "Le sucre lui gâtera"],
  ["pauvré", "pauvre"],
  // The caption of the picture p. 107, between "Sophie et" and "Paul courent".
  ["Sophie et\n\nL'écureuil se mit à courir dans la chambre. (Page 95.)\n\nPaul courent", "Sophie et Paul courent"],
  // XII. Le thé.
  ["LE THÊ", "LE THÉ"],
  ["disaitelle", "disait-elle"],
  ["tout seuls;\n\ncelui-ci", "tout seuls; celui-ci"],
  ["contente\n\n« A quoi", "contente.\n\n« A quoi"],
  ["menage", "ménage"],
  ["pourriezvous", "pourriez-vous"],
  ["demiheure", "demi-heure"],
  ["Asssevez", "Assseyez"],
  ["CAMILLE goûte le thé et le rejette avec dégoût. Ah!", "CAMILLE goûte le thé et le rejette avec dégoût.\nAh!"],
  ["Mèle bien", "Mêle bien"],
  ["détesable", "détestable"],
  ["ton the", "ton thé"],
  ["demanda Paul. sophie, embarrassée.", "demanda Paul.\n\nsophie, embarrassée."],
  ["difficiles. sophie, se débattant.", "difficiles.\n\nsophie, se débattant."],
  ["« Cre se", "« Que se"],
  ["MADAME DE FLEURVILLE, avec un demi-sourire. Jouer!", "MADAME DE FLEURVILLE, avec un demi-sourire.\nJouer!"],
  ["te nais", "tenais"],
  ["de... jouer", "de.... de.... jouer"],
  ["aurant", "auront"],
  ["AUBEBT", "AUBERT"],
  ["dù", "dû"],
  // XIII. Les loups.
  ["à quoi. sert-il", "à quoi sert-il"],
  ["forèt", "forêt"],
  ["yeax", "yeux"],
  ["seches", "sèches"],
  ["Mme de Réar", "Mme de Réan"],
  ["les chiens, làcha Sophie et", "les chiens, lâcha Sophie et"],
  // The captions of the plates p. 131 and p. 133.
  ["Le loup, se sentant mordu par les chiens, làcha Sophie. (Page 110).\n\n", ""],
  ["Elle poussa des cris de frayeur en voyant entrer un Turc. (Page 124.)\n\n", ""],
  ["restes de viande\n\n", "restes de viande.\n\n"],
  // XIV. La joue écorchée.
  ["Sophie; 'e t'ai", "Sophie; je t'ai"],
  // P. 138, printed twice over: the page as it prints it.
  [
    "« Pauvre Paul, pensa=t-élle, comme j'ai été méchante pour lui! Comment faire pour qu'il ne soit plus fâché? Je ne voudrais pas demander pardon; c'est ennuyeux de dire : « Pardonne-moi... ». Pourtant, ajouta-t-elle après avoir un peu réfléchi, c'est bien plus hönteux d'être méchant! Et comment Paul nie pardonnera-t-il, si je ne lui demande pas pardon.\n\nAprès avoir un peu réfléchi, Sophie se leva, alla frapper à la porte du cabinet où s'était enfermé Paul, mais cette fois pas avec colère, ni en donnant de grands coups de poing, mais doucement; elle appela d'une voix bien humble : « Paul, Paul! » Mals Paul ne répondit pas. « Paul, ajoutat-elle, tôujours d'une voix douce, mon cher Paul, pardonne-fitoi, je suis blen fâchée d'avoir été méchante. Paul, je t'assure (fue je ne recommencerai pas. »\n\nLa porte s'entr'ouvrit tout doucement, et la tête de Paul parut. Il regarda Sophie avec méfiance :\n\n« Tu n'es plus en colère? Bien vrai? lui dit-il.\n\n- Oh flon! nơn; bien súr, cher Paul, repondit Sophie; je stris bien triste d'avoir été si mééliánte. »\n\nPaul ouvilt tout à fait la porte, et Sophie, levant les yeux; vit son visage tout écorché; elle poussa un cri et se jeta au cou de Paul.\n\nk Oh! môn pauvre Paul, comme je t'ai fait mal! comine je t'ai griffé! que faire pour te guerir?\n\n- Ce ne sera rien, répondit Paul, celà passera",
    "« Pauvre Paul, pensa-t-elle, comme j'ai été méchante pour lui! Comment faire pour qu'il ne soit plus fâché? Je ne voudrais pas demander pardon; c'est ennuyeux de dire : « Pardonne-moi... ». Pourtant, ajouta-t-elle après avoir un peu réfléchi, c'est bien plus honteux d'être méchant! Et comment Paul me pardonnera-t-il, si je ne lui demande pas pardon.\n\nAprès avoir un peu réfléchi, Sophie se leva, alla frapper à la porte du cabinet où s'était enfermé Paul, mais cette fois pas avec colère, ni en donnant de grands coups de poing, mais doucement; elle appela d'une voix bien humble : « Paul, Paul! » Mais Paul ne répondit pas. « Paul, ajouta-t-elle, toujours d'une voix douce, mon cher Paul, pardonne-moi, je suis bien fâchée d'avoir été méchante. Paul, je t'assure que je ne recommencerai pas. »\n\nLa porte s'entr'ouvrit tout doucement, et la tête de Paul parut. Il regarda Sophie avec méfiance :\n\n« Tu n'es plus en colère? Bien vrai? lui dit-il.\n\n- Oh non! non; bien sûr, cher Paul, répondit Sophie; je suis bien triste d'avoir été si méchante. »\n\nPaul ouvrit tout à fait la porte, et Sophie, levant les yeux, vit son visage tout écorché; elle poussa un cri et se jeta au cou de Paul.\n\n« Oh! mon pauvre Paul, comme je t'ai fait mal! comme je t'ai griffé! que faire pour te guérir?\n\n- Ce ne sera rien, répondit Paul, cela passera",
  ],
  // P. 139, printed twice over too.
  ["rien du totit. »", "rien du tout. »"],
  ["d'éau", "d'eau"],
  ["« Je né peux", "« Je ne peux"],
  ["sérait", "serait"],
  ["SOPHIE, les larmes aux yeux et la voix tremblante. Je n'ai rien", "SOPHIE, les larmes aux yeux et la voix tremblante.\nJe n'ai rien"],
  ["promis...\n\nà Paul.", "promis... à Paul."],
  // P. 143, printed twice over too.
  ["pâs tênir tá", "pas tenir ta"],
  ["gronderal", "gronderai"],
  ["Ét toi", "Et toi"],
  // XV. Élisabeth.
  ["Tais« toi", "Tais-toi"],
  ["MADAME DE BEAN.", "MADAME DE REAN."],
  ["s'écriat-elle", "s'écria-t-elle"],
  // XVI. Les fruits confits.
  ["LHOMME\n\n", "L'HOMME.\n\n"],
  ["lu veux", "tu veux"],
  ["Si to", "Si tu"],
  ["franchement : \" Maman, j'ai « envie de voir les fruits confits, permettez-moi « de défaire", "franchement : « Maman, j'ai envie de voir les fruits confits, permettez-moi de défaire"],
  ["toucher.\n\nSophie, confuse", "toucher. »\n\nSophie, confuse"],
  ["'amourpropre", "'amour-propre"],
  ["SOPHIE. Tembrassant.", "SOPHIE, l'embrassant."],
  ["Nón", "Non"],
  ["Après le diner, Mme", "Après le dîner, Mme"],
  ["vovait", "voyait"],
  ["fauteuit", "fauteuil"],
  ["rendit la pelle et dit\n\n«", "rendit la pelle et dit :\n\n«"],
  ["PAUL, viant.", "PAUL, riant."],
  // The caption of the plate p. 161, between "au jardin" and "de délices".
  ["au jardin « Ce jardia est le jardin du mal. Laisse-moi te mener dans le jardin du bien. de délices", "au jardin de délices"],
  ["petne", "peine"],
  ["maman\n\n« Comment as-tu", "maman.\n\n« Comment as-tu"],
  // XVII. Le chat et le bouvreuil.
  ["Allens", "Allons"],
  ["esle", "elle"],
  ["quelques instants.\n\nViens voir", "quelques instants. Viens voir"],
  ["cachée. « Il faut appeler", "cachée.\n\n« Il faut appeler"],
  ["tremble! — Et comme", "tremble!\n\n— Et comme"],
  ["« L'espère", "« J'espère"],
  ["Appelons-le Chéri.", "Appelons-le CHÉRI."],
  ["Appelons-le plutôt\n\nCHARMANT.", "Appelons-le plutôt CHARMANT."],
  ["nom? Beau-\n\nMinon.", "nom? BEAU-MINON."],
  // The call of Ségur's note, which the correction cut.
  ["conte de BLONDINE1. C'est vrai : appelons-le Beau-Mixon.", "conte de BLONDINE. C'est vrai : appelons-le BEAU-MINON."],
  ["tout autour Beau-Minon. »", "tout autour BEAU-MINON. »"],
  ["meramenât", "me ramenât"],
  ["dans ane", "dans une"],
  ["des cuie, cuie", "des cuic, cuic"],
  ["Allons diner", "Allons dîner"],
  ["le diner on", "le dîner on"],
  ["le diner fut", "le dîner fut"],
  ["làcher", "lâcher"],
  ["par la faute!", "par ta faute!"],
  // XVIII. La boîte à ouvrage.
  ["toi.\n\nC'est à moi", "toi.\n\n— C'est à moi"],
  ["désolee", "désolée"],
  ["la boite,", "la boîte,"],
  ["écrirals", "écrirais"],
  ["maman;\n\nj'aime beaucoup", "maman; j'aime beaucoup"],
  [".... » Sophie réfléchit", ".... »\n\nSophie réfléchit"],
  ["moi! » Sophie, enchantée", "moi! »\n\nSophie, enchantée"],
  ["cât fini", "eût fini"],
  ["ellemême", "elle-même"],
  // P. 191, faded at its right edge.
  ["maman, or vrant", "maman, ouvrant"],
  ["de sa bot à ouvrage", "de sa boîte à ouvrage"],
  ["la fouct comme", "la fouetta comme"],
  ["Sophie cui ń beau", "Sophie eut beau"],
  ["fouet do la", "fouet de la"],
  ["pour diner;", "pour dîner;"],
  // The letter, the guillemet repeated at the start of its lines.
  [
    "une char« mante boîte à ouvrage que je vous envoie. Elle « est pour Sophie, mais ne le lui dites pas et ne « la lui donnez pas encore. Que ce soit la récom« pense de huit jours de sagesse. Faites-lui voir « la boîte, mais ne lui dites pas que je l'ai achetée « pour elle. Je ne veux pas qu'elle soit sage par « intérèt, pour gagner un beau présent; je veux « qu",
    "une charmante boîte à ouvrage que je vous envoie. Elle est pour Sophie, mais ne le lui dites pas et ne la lui donnez pas encore. Que ce soit la récompense de huit jours de sagesse. Faites-lui voir la boîte, mais ne lui dites pas que je l'ai achetée pour elle. Je ne veux pas qu'elle soit sage par intérêt, pour gagner un beau présent; je veux qu",
  ],
  // XIX. L'âne.
  ["c'est tres peu", "c'est très peu"],
  ["ici;\n\nc'est à notre retour", "ici; c'est à notre retour"],
  ["l'àne il", "l'âne il"],
  ["possible. SOPHIE, sauiant", "possible.\n\nSOPHIE, sauiant"],
  ["bonne.... Paul,\n\nPaul! ajouta-t-elle", "bonne.... Paul, Paul! ajouta-t-elle"],
  ["votre ane", "votre âne"],
  ["expligua", "expliqua"],
  ["notre ane", "notre âne"],
  ["de diner.", "de dîner."],
  ["DE BÉAN.\n\nLaissez", "DE RÉAN.\n\nLaissez"],
  ["je no m'amuse", "je ne m'amuse"],
  ["(il bâille)...\n\nc'est bien ennuyeux", "(il bâille)... c'est bien ennuyeux"],
  ["tape;\n\nmais Paul", "tape; mais Paul"],
  ["pour vois", "pour voir"],
  ["mon ane", "mon âne"],
  ["Et l'ane, et l'ane?", "Et l'âne, et l'âne?"],
  ["d'ane", "d'âne"],
  ["attendre l'àne.", "attendre l'âne."],
  ["Entendstu", "Entends-tu"],
  ["grand'-route", "grand'route"],
  ["SOPHIE.\n. Mais si", "SOPHIE.\nMais si"],
  ["fenètres", "fenêtres"],
  ["voir l'àne.", "voir l'âne."],
  ["et l'ane fut", "et l'âne fut"],
  ["suivants, l'ane fut", "suivants, l'âne fut"],
  ["charron fit", "charron fît"],
  ["l'ane, à", "l'âne, à"],
  ["l'ane : Paul", "l'âne : Paul"],
  ["en dehors.\n\nTiens, mais", "en dehors.\n\nPAUL.\n\nTiens, mais"],
  ["grondàt", "grondât"],
  ["l'àne mangera", "l'âne mangera"],
  ["l'ane; plus", "l'âne; plus"],
  ["épingle? de ne", "épingle? Je ne"],
  ["l'ane a rué", "l'âne a rué"],
  ["fût arrive", "fût arrivé"],
  ["mademois lle,", "mademoiselle,"],
  ["ja1 3is.", "jamais."],
  ["fait.» Mme de Réan laissa", "fait. »\n\nMme de Réan laissa"],
  ["pleurant. Quand\n\nPaul la revit", "pleurant. Quand Paul la revit"],
  ["dire : « Je te l'avais", "dire :\n\n« Je te l'avais"],
  ["à n rien", "à ne rien"],
  // XX. La petite voiture.
  ["m'sieur! dit l'aîné", "m'sieur? dit l'aîné"],
  ["Paul .\n\n«", "Paul :\n\n«"],
  ["tàcherai", "tâcherai"],
  ["l'àne.\n\nMADAME", "l'âne.\n\nMADAME"],
  ["cet ane", "cet âne"],
  ["racontenous", "raconte-nous"],
  // The caption of the plate p. 231, between "se décida à" and "dire la vérité".
  ["se décida à\n\n« Mademoiselle, il est arrivé malheur à votre âne. »\n\ndire", "se décida à dire"],
  ["bète", "bête"],
  // XXI. La tortue.
  ["déjà en un POULET, UN ÉCUREUL, UN CHAT, UN ÂNE;", "déjà eu un POULET, un ÉCUREUIL, un CHAT, un ÂNE;"],
  ["ne devint enragé", "ne devînt enragé"],
  ["avoir? demandat-elle", "avoir? demanda-t-elle"],
  ["surais", "aurais"],
  ["MADANE", "MADAME"],
  ["envié", "envie"],
  ["sur l'herbe;\n\nnous nous amuserons", "sur l'herbe; nous nous amuserons"],
  ["elle *st laide", "elle est laide"],
  ["rassurait. « Il faut la laisser", "rassurait.\n\n« Il faut la laisser"],
  [" », ajoutat-elle en se baissant", " », ajouta-t-elle en se baissant"],
  ["mauvais. » Ils étaient", "mauvais. »\n\nIls étaient"],
  ["toimême", "toi-même"],
  // XXII. Le départ.
  ["parents, « nos amis", "parents, nos amis"],
  ["répondu:\n\n« Surtout", "répondu: « Surtout"],
  ["la Sibylle,", "la SIBYLLE,"],
  ["perroque's", "perroquets"],
  ["pleurezvous", "pleurez-vous"],
  ["crois tu", "crois-tu"],
  ["ieurs enfants", "leurs enfants"],
  ["demanda\n\nCamille.", "demanda Camille."],
  ["je lu disais", "je lui disais"],
  ["Sophie et æ.\n\nPaul", "Sophie et Paul"],
];

/** The speakers' names Surya misread, each as often as it says, every place read on the scan. */
export const NAMES = [
  ["PATIL.", "PAUL.", 7],
  ["PAHL.", "PAUL.", 4],
  ["SODHIE.", "SOPHIE.", 2],
  ["PAEL.", "PAUL.", 1],
  ["DAUL.", "PAUL.", 1],
  ["PAPIL.", "PAUL.", 1],
  ["PAIIL.", "PAUL.", 1],
  ["PAÚL.", "PAUL.", 1],
  ["GAMILLE.", "CAMILLE.", 1],
  ["LE CHISINIER.", "LE CUISINIER.", 1],
];

/** Applies ERRATA, each of which must be found exactly once, and NAMES, each as often as it says. */
export function applyErrata(text) {
  let out = text;
  for (const [from, to] of ERRATA) {
    const found = out.split(from).length - 1;
    if (found !== 1) throw new Error(`${ID}: erratum ${JSON.stringify(from)} found ${found} times`);
    out = out.replace(from, () => to);
  }
  for (const [from, to, times] of NAMES) {
    const found = out.split(`\n${from}\n`).length - 1;
    if (found !== times) throw new Error(`${ID}: the name ${JSON.stringify(from)} found ${found} times, not ${times}`);
    out = out.replaceAll(`\n${from}\n`, `\n${to}\n`);
  }
  return out;
}

/**
 * A line's typography: the dash Surya reads as "-" (opening a line, or with a space on either side) or sets against the
 * word after it ("—« ", "-Ah") is "—", a straight apostrophe "’", then French spacing.
 */
export function typography(line) {
  return frenchSpacing(
    line
      .replace(/^- /, "— ")
      .replace(/ - /g, " — ")
      .replace(/'/g, "’"),
  );
}

/** A speech's heading as the print sets it: the name in capitals, the direction as read. */
function heading(line) {
  const m = HEADING.exec(line);
  if (!m) return null;
  const [, name, rest = ""] = m;
  if (!SPEAKERS.includes(name) && name !== name.toLowerCase()) return null;
  // One heading the print sets without its stop (p. 239).
  if (!rest && line !== "MADAME DE RÉAN") return null;
  return typography(`${SPEAKERS.includes(name) ? name : name.toUpperCase()}${rest}`);
}

/**
 * The work's sections, [{ label, paragraphs }], each paragraph { text, glued, kind, before, speaker? } as
 * _illustrated.mjs's illustratedUnits takes them (see the header).
 */
export function sectionsOf(source) {
  const paragraphs = applyErrata(source.text).split(/\n\n+/).map((p) => p.trim()).filter(Boolean);
  const furniture = new Set();
  const kept = paragraphs.filter((p) => {
    const k = FURNITURE.findIndex((f, i) => f === p && !furniture.has(i));
    if (k >= 0) furniture.add(k);
    return k < 0;
  });
  if (furniture.size !== FURNITURE.length) throw new Error(`${ID}: furniture not found: ${FURNITURE.filter((_, i) => !furniture.has(i)).join(", ")}`);
  // The dedication: heading, address, the letter and the signature.
  const [head, address, letter, signature, ...rest] = kept;
  if (head !== DEDICATION || address !== ADDRESS || signature !== SIGNATURE.join(" ")) throw new Error(`${ID}: unexpected dedication ${JSON.stringify(kept.slice(0, 4))}`);
  const line = (text, kind = "lines") => ({ text: typography(text), glued: typography(text), kind, before: "\n" });
  const sections = [
    {
      label: "À ma petite-fille",
      paragraphs: [line(ADDRESS), line(letter, "prose"), { ...line(SIGNATURE[0]), text: SIGNATURE.map(typography).join("\n"), glued: SIGNATURE.map(typography).join("\n") }],
    },
  ];
  let chapter = 0;
  let speaker = null;
  const opened = new Set();
  for (const paragraph of rest) {
    if (paragraph === CHAPTERS[chapter]?.[0]) {
      if (speaker) throw new Error(`${ID}: a heading with no speech: ${speaker}`);
      sections.push({ label: `${ROMAN[chapter]}. ${CHAPTERS[chapter][1]}`, paragraphs: [] });
      chapter++;
      continue;
    }
    if (!chapter) throw new Error(`${ID}: text before chapter I: ${JSON.stringify(paragraph.slice(0, 60))}`);
    if (/^[^\p{Ll}]+$/u.test(paragraph) && /\p{Lu}{4}/u.test(paragraph) && !heading(paragraph)) throw new Error(`${ID}: an unknown heading ${JSON.stringify(paragraph)}`);
    const out = sections.at(-1).paragraphs;
    if (paragraph === SONG.join("\n")) {
      if (speaker) throw new Error(`${ID}: a heading over the song`);
      out.push(line(paragraph, "verse"));
      continue;
    }
    for (const text of paragraph.split("\n")) {
      const head = heading(text);
      if (head) {
        if (speaker) throw new Error(`${ID}: two headings in a row: ${speaker}, ${head}`);
        speaker = head;
        continue;
      }
      const open = OPENED.find((words) => text.startsWith(words));
      if (open) opened.add(open);
      const spaced = typography(open ? `« ${text}` : text);
      if (speaker) {
        out.push({ text: `${speaker} ${spaced}`, glued: `${speaker}${GLUE} ${spaced}`, kind: "prose", before: "\n", speaker });
        speaker = null;
      } else out.push({ text: spaced, glued: spaced, kind: "prose", before: "\n" });
    }
  }
  if (speaker) throw new Error(`${ID}: the text ends on a heading`);
  for (const words of OPENED) if (!opened.has(words)) throw new Error(`${ID}: no speech opens with "${words}"`);
  if (chapter !== CHAPTERS.length) throw new Error(`${ID}: found ${chapter} of ${CHAPTERS.length} chapters`);
  return sections;
}

/** What the quotations of the dialogue must meet (illustratedUnits). */
const QUOTATIONS = {
  speeches: 380,
  reopened: 1,
  // The exchanges the print opens with « in the narration and leaves open where the narration takes up again: closed
  // at the end of the paragraph before it, as today's typography sets them.
  closeBefore: ["Sophie ne disait rien", "Sophie ne répondit rien.", "Après avoir un peu réfléchi, Sophie se leva"],
};

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Sophie's Misfortunes",
  language: "fr",
  author: "Comtesse de Ségur",
  category: "fairy-tales-kids",
  yearLabel: "1858",
  description:
    "Gourmande, coléreuse et désobéissante, la petite Sophie de Réan fait fondre sa poupée de cire, sale les poissons de sa mère et mange en cachette les fruits confits, jusqu'au jour où elle part pour l'Amérique avec son cousin Paul.",
  caution: "ocr",
  books: [
    {
      title: TITLE,
      load: () => ocrSources(SOURCE, SHA256)[0],
      units: (source, helpers) => {
        const units = illustratedUnits(sectionsOf(source), helpers, { id: ID, abbreviations: ABBREVIATIONS, quotations: QUOTATIONS });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
