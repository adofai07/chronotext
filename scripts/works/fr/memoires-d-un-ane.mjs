// Mémoires d'un âne, comtesse de Ségur (L. Hachette et Cie, Bibliothèque rose illustrée, 1860), in a later printing
// with Castelli's pictures: Paris, Hachette et Cie, 1894.
//
// Source: the BnF's copy (Gallica bpt6k64155q), as Commons holds it ("Ségur - Mémoires d’un âne.djvu"), read from
// Commons' renderings of its pages, 1920 pixels wide, DjVu pp. 7–382 (the dedication, the untitled opening, the
// twenty-six chapters and the conclusion; the table, pp. 383–384, is not read), saved as a folder of page images pinned
// by its sha256.txt in scripts/ocr/queue.json (job memoires-d-un-ane), read with Surya 2.5 by scripts/ocr/ocr.py and
// corrected by the French rules of scripts/ocr/correct.mjs against two witnesses of the same printing (see "French" in
// scripts/ocr/README.md), each pinned by SHA-256: the fr.wikisource transcription of this scan that was left out
// ("Mémoires d’un âne/Préface", "/0", "/1" to "/26" and "/Conclusion", revs 6897481, 12976984, 6897479 to 6897545 and
// 6897548; the witness text made of them has SHA-256 536094510dbf845c4c7560597c019261987be8aac9b57243b3f162b9107b476c)
// and archive.org's OCR of another copy of the same printing (the University of Toronto's, mmoiresdunne00sg_djvu.txt,
// SHA-256 d7658f9c1f30eace8fccfda82978e37f290e50f79c38217c5fe579456f689e95; that copy lacks leaves in six places, where
// it reads nothing). The corrected text and its page index are vendored as
// scripts/sources/memoires-d-un-ane/hachette-1894-ocr.zip, read with ocrSources (scripts/lib/sources/ocr.mjs) and pinned
// by its SHA-256 (SHA256 below). The correction cut the ends of two pictures' captions with the artists' signatures
// under them (pp. 237 and 339); the print sets no notes.
//
// Settled on the page images: of the 2,131 places where a witness read otherwise than Surya, the rules took 503 (most
// of them the e Surya reads as o in this worn print: "mo", "lo", "uno", "Jo" for me, le, une, Je), kept 784 and left
// 844 to be read; every one of the 844 was read on its page (crops of its lines), and what the print sets otherwise than
// the text is in ERRATA (page numbers in the comments are the DjVu file's). Among them: words Surya misread ("rouns",
// "corelo", "moiflours", "jouesse" for reins, cercle, meilleurs, jeunesse), the speakers' names it misread
// ("ÉLISADETH"), the words a line's end broke ("ras-" / "sasié"), and the circumflexes it lost or read as a grave
// ("maitresse", "diner", "chène", "prèt"), which the print sets, though its worn type often shows them as a dot: the
// rendering cannot tell them apart from it, and the print's own spelling has them ("maître", "dîner", "chêne", "prêt";
// "vît", "fît", "mît" where the subjunctive wants them), so they are put in as both witnesses read them. Where the print
// has what Surya read, nothing is changed: the transcription's departures ("Écoute", "Ôtez", "perdrix" for the print's
// "Ecoute", "Otez", "perdreaux"), and the print's own misprints ("HENRIETT", a heading with no stop, "allez chercher",
// "én donnons"). The guillemet the print repeats at the start of each line of some quotations ("« Bête / « comme un
// âne") goes, as today's typography reads it.
//
// Layout (LAYOUT, after the errata): the captions of Castelli's pictures, which Surya read where they stand on the
// page, often inside a sentence the picture parts ("Son / Ils parviennent avec peine à retirer le malheureux Charles. /
// poids entraîne"), go, sixty-odd, with the artists' and engravers' signatures it read as words ("CASTELL",
// "PARISE-MAURE"); so does what Surya made up on the blank page after the picture of p. 95 ("Folio 1 de 1, 2010
// (Revoluzione Milano)…") and on the picture's page of p. 376 ("THE WORLD IS A WORLD OF WORLDS…"), where the print has
// nothing but the picture; and the running head on p. 8 ("2 A MON PETIT MAÎTRE"). Each is found exactly once, or the
// build throws.
//
// Caution: the words are the OCR's as corrected and settled, and the text has not been proofread against the scan as a
// whole, so a few may still be wrong, which the reader is told (`caution: "ocr"`). Measured on the built book:
// forty passages drawn at random (seeds 1894, 1860 and 2027 of the drawing), each found through the page index on its
// pages and read there word by word and mark by mark, 1,647 words in the thirty-nine whose lines were found whole: no
// wrong word, accent or mark (the quotation marks grouping adds at a passage's edges aside), against the bar of about
// 2 in 1,000. The places read are the only ones put right; two witnesses of the printing agreeing with Surya elsewhere,
// an error they share would stand.
//
// Typography: dashes are "—", straight apostrophes "’"; French spacing is set on every line (frenchSpacing in
// scripts/lib/french-spacing.mjs). The print's own forms stay: "A la foire", "Ane savant", "grand'mère", "Ecoute".
//
// Layout of the book: the dedication's address ("M. HENRI DE SÉGUR") and its signature ("CADICHON, / Ane savant.") on
// lines of their own, and the children's song of chapter XIX as verse. A speech's heading, its speaker's name in small
// capitals centred over it and any direction after it ("CÉCILE, d'un air moqueur."), opens the speech's first paragraph,
// as _illustrated.mjs sets the speeches of the illustrated children's books ("CAROLINE. Comment es-tu tout seul ici,
// mon pauvre petit ?"). Words the print sets in small capitals in the text are in capitals (CADICHON, MIRLIFLORE).
//
// Sections: the dedication ("À mon petit maître"), the untitled opening under the book's title ("Mémoires d’un âne"),
// the twenty-six chapters, each by its numeral and its title as the table of contents sets it ("I. Le marché"), and the
// conclusion. Left out: the chapters' numerals (which the labels give), the closing "FIN", the captions, signatures
// and running head above, and the pages before the dedication.
//
// Grouping: _illustrated.mjs's illustratedUnits, the dialogue set in the play's form, each paragraph on a line of its
// own: the quotation an exchange opens in the narration and closes after its last reply is carried through the
// speeches, then each chapter is grouped with madame-bovary.mjs's groupSection, which records the quotation marks it
// adds at a passage's edges (`opens`, `closes`) so that a join can drop them, and reads the passages back against the
// text.
import { fileURLToPath } from "node:url";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { ocrSources } from "../../lib/sources/ocr.mjs";
import { ABBREVIATIONS, illustratedUnits } from "./_illustrated.mjs";

const ID = "memoires-d-un-ane";
const TITLE = "Mémoires d'un âne";
/** The opening's label: the title, as the print heads the opening, in the typography of the labels. */
const OPENING_LABEL = "Mémoires d’un âne";
const SOURCE = fileURLToPath(new URL("../../sources/memoires-d-un-ane/hachette-1894-ocr.zip", import.meta.url));
const SHA256 = "3ed7d94ecca7bb4e6d5b5437a338570a8b604bf5f52c0b913106652497afcb27";

/** U+2060 WORD JOINER after a speech's heading while the text is grouped, as _illustrated.mjs sets it. */
const GLUE = "\u2060";

export const ROMAN = [
  "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII",
  "XXIII", "XXIV", "XXV", "XXVI",
];
/** The chapters: each heading as the print sets it, in capitals, and as the table of contents sets it. */
export const CHAPTERS = [
  ["LE MARCHÉ", "Le marché"],
  ["LA POURSUITE", "La poursuite"],
  ["LES NOUVEAUX MAÎTRES", "Les nouveaux maîtres"],
  ["LE PONT", "Le pont"],
  ["LE CIMETIÈRE", "Le cimetière"],
  ["LA CACHETTE", "La cachette"],
  ["LE MÉDAILLON", "Le médaillon"],
  ["L'INCENDIE", "L’incendie"],
  ["LA COURSE D'ÂNES", "La course d’ânes"],
  ["LES BONS MAITRES", "Les bons maîtres"],
  ["CADICHON MALADE", "Cadichon malade"],
  ["LES VOLEURS", "Les voleurs"],
  ["LES SOUTERRAINS", "Les souterrains"],
  ["THÉRÈSE", "Thérèse"],
  ["LA CHASSE", "La chasse"],
  ["MÉDOR", "Médor"],
  ["LES ENFANTS DE L'ÉCOLE", "Les enfants de l’école"],
  ["LE BAPTÊME", "Le baptême"],
  ["L'ANE SAVANT", "L’âne savant"],
  ["LA GRENOUILLE", "La grenouille"],
  ["LE PONEY", "Le poney"],
  ["LA PUNITION", "La punition"],
  ["LA CONVERSION", "La conversion"],
  ["LES VOLEURS", "Les voleurs"],
  ["LA RÉPARATION", "La réparation"],
  ["LE BATEAU", "Le bateau"],
];

/** The dedication: its heading, its address and its signature, as the print sets them. */
const DEDICATION = "A MON PETIT MAÎTRE";
const ADDRESS = "M. HENRI DE SÉGUR";
const SIGNATURE = "CADICHON,\nAne savant.";
/** The book's title over the opening, the conclusion's heading and the last word. */
const OPENING = "MÉMOIRES D'UN ANE";
const CONCLUSION = "CONCLUSION";
const END = "FIN";

/** The children's song of chapter XIX and Louis's rhyme of chapter XXVI, set as verse. */
const VERSE = [
  "Cadichon, Cadichon,\nA la foire tu viendras;\nL'âne savant tu verras;\nCe qu'il fait tu regarderas;\nPuis, comme lui tu feras;\nTout le monde t'honorera;\nTout le monde t'applaudira,\nEt nous serons fiers de toi.\nCadichon, Cadichon,\nJe te prie, distingue-toi.",
  "Très facile, comme tu vois;\nPas difficile, comme tu crois.",
];

/** The speakers, as the print sets their names in small capitals. */
export const SPEAKERS = [
  "PIERRE", "CAMILLE", "JACQUES", "HENRI", "AUGUSTE", "ÉLISABETH", "MADELEINE", "LA MAMAN", "PASSE-PARTOUT", "LOUIS", "FINOT", "LE BRIGADIER",
  "LA GRAND'MÈRE", "CAROLINE", "THÉRÈSE", "LE PAPA", "L'ENFANT", "HENRIETTE", "HENRIETT", "JEANNE", "LE COCHER", "JEANNOT", "LA PETITE",
  "MÈRE TRANCHET", "PAULINE", "LA BONNE", "L'HOMME", "LE PÈRE", "LE GARÇON", "GEORGET", "ANTOINE", "ANDRÉ", "LE CUISINIER", "LE PAPA DE PIERRE",
  "FERDINAND", "BOULAND", "LE VALET DE CHAMBRE", "CHARLES", "LES VOLEURS", "LA FILLE DE CUISINE", "MADAME JUIVET", "LA FEMME DE CHAMBRE",
  "LE PAPA DE JACQUES", "CÉCILE", "LE MAIRE", "LES DOMESTIQUES", "LE PREMIER DOMESTIQUE", "LA MARCHANDE", "LE PÈRE D'AUGUSTE", "LE GARDE",
  "LOUIS ET JACQUES", "LA FEMME", "LE JARDINIER", "M. TUDOUX",
];
/** The headings the print sets with no stop after the name. */
const STOPLESS = ["CAROLINE", "LE PAPA", "HENRI", "HENRIETTE", "HENRIETT", "LE BRIGADIER"];
/** A speech's heading: a speaker's name in capitals, and a direction after it ("CÉCILE, d'un air moqueur.", "LE PAPA de Louis."). */
const HEADING = new RegExp(`^(${[...SPEAKERS].sort((a, b) => b.length - a.length).map((name) => name.replace(/\./g, "\\.")).join("|")})(\\.|, \\S.*\\.| \\p{Ll}.*\\.)?$`, "u");

// ── errata (generated from the places read) ──
/** [as the text has it, as the page prints it], each found exactly once (see the header): the places read on the scan. */
export const ERRATA = [
  // p. 8
  ["aura hu", "aura lu"],
  // p. 13
  ["des cœufs", "des œufs"],
  ["les cœufs que", "les œufs que"],
  // p. 14
  ["de neuds", "de nœuds"],
  ["en vennant", "en venant"],
  ["légumes maintennant", "légumes maintenant"],
  // p. 15
  ["marchera.\n\n— Vlau! vlau", "marchera.\n\n— Vlan! vlan"],
  ["les rouns", "les reins"],
  // p. 16
  ["me rafraichis", "me rafraîchis"],
  // p. 17
  ["ma maltresse", "ma maîtresse"],
  ["les lévres", "les lèvres"],
  // p. 18
  ["ma maitresse je", "ma maîtresse je"],
  // p. 19
  ["Mes maitres", "Mes maîtres"],
  ["de ma maitresse, j'étais", "de ma maîtresse, j'étais"],
  ["mon maitre", "mon maître"],
  // p. 21
  ["me reconnaitrait", "me reconnaîtrait"],
  // p. 24
  ["fort long-temps; ", "fort longtemps; "],
  // p. 25
  ["prairie. (Page 18.)\n\n— Dos ", "prairie. (Page 18.)\n\n— Des "],
  // p. 27
  ["me vit. L", "me vît. L"],
  ["la barriere, et", "la barrière, et"],
  // p. 28
  ["anciens maitres", "anciens maîtres"],
  // p. 29
  ["et dévenait", "et devenait"],
  // p. 30
  ["as sens", "as sans"],
  ["voix.\n\nÉt", "voix.\n\nEt"],
  // p. 31
  ["est pontêtre ", "est peut-être "],
  ["GEORGET.\n\nVats", "GEORGET.\n\nVais"],
  // p. 32
  ["nous revinmes", "nous revînmes"],
  ["GEORGET.\n\n• ", "GEORGET.\n\n"],
  ["le tc icher.\n\n", "le toucher.\n\n"],
  ["le leisser", "le laisser"],
  ["lui arrêver", "lui arriver"],
  // p. 43
  ["de lingo", "de linge"],
  ["nous repartimes", "nous repartîmes"],
  // p. 46
  ["Pourquoi pleurestu? »\n\n", "Pourquoi pleures-tu? »\n\n"],
  ["il pleureet ", "il pleure et "],
  ["l'en-\nfant ", "l'enfant "],
  // p. 47
  ["fut ras-\nsasié, ", "fut rassasié, "],
  ["veux at-\ntendre ", "veux attendre "],
  // p. 53
  ["encore quatrè", "encore quatre"],
  // p. 54
  ["m'ainne", "m'aime"],
  // p. 55
  ["devait bient-tôt finir. De", "devait bientôt finir. Le"],
  // p. 56
  ["petite charrotte", "petite charrette"],
  ["charrier des terros, ", "charrier des terres, "],
  ["les cœufs. Je", "les œufs. Je"],
  // p. 62
  ["la barriere.\n\n« Cette", "la barrière.\n\n« Cette"],
  // p. 64
  ["aux zens", "aux gens"],
  // p. 69
  ["surprise, effrâyée", "surprise, effrayée"],
  // p. 70
  ["malgré aux", "malgré eux"],
  // p. 72
  ["s'enmuyait", "s'ennuyait"],
  // p. 73
  ["je commenceais", "je commençais"],
  ["qui commenceait", "qui commençait"],
  // p. 76
  ["un ceil", "un œil"],
  ["a.... b castell\n\n", "a....\n\n"],
  // p. 81
  ["pour derneure", "pour demeure"],
  // p. 84
  ["Combien ètes", "Combien êtes"],
  // p. 85
  ["on commenceait", "on commençait"],
  // p. 88
  ["ne bougeaî", "ne bougeai"],
  // p. 90
  ["il prèt", "il prêt"],
  ["me restournais", "me retournais"],
  ["se barriere", "se barrer"],
  // p. 94
  ["maire, rassomblez", "maire, rassemblez"],
  // p. 97
  ["Après n", "Après m"],
  ["on n'abandonnait", "on m'abandonnait"],
  ["et partuit", "et partait"],
  // p. 99
  ["pas moiflours", "pas meilleurs"],
  // p. 100
  ["grand'môre", "grand'mère"],
  ["lui donra", "lui donna"],
  // p. 101
  ["s'emuie", "s'ennuie"],
  // p. 102
  ["BONNE.\n\nTart", "BONNE.\n\nTant"],
  ["me tournâjeyes ", "me tournai vers "],
  // p. 103
  ["grande jouesse", "grande jeunesse"],
  ["avais pus", "avais pas"],
  // p. 110
  ["regarda dolans", "regarda dedans"],
  // p. 111
  ["le vétérinuire", "le vétérinaire"],
  ["mesure ,", "mesure "],
  ["me cucillaient", "me cueillaient"],
  // p. 112
  ["la muit", "la nuit"],
  // p. 113
  ["villages vosins", "villages voisins"],
  ["de Jeanot", "de Jeannot"],
  ["farouche, tands", "farouche, tandis"],
  // p. 114
  ["ses vous", "ses yeux"],
  ["il apprit comme", "il apprît comme"],
  // p. 116
  ["l'emmêne", "l'emmène"],
  ["un mqoton", "un mouton"],
  // p. 118
  ["les trainards", "les traînards"],
  // p. 121
  ["pour alier", "pour aller"],
  // p. 122
  ["le diner", "le dîner"],
  // p. 124
  ["le côntraire", "le contraire"],
  // p. 125
  ["ma manouvre", "ma manœuvre"],
  ["des soutervains", "des souterrains"],
  // p. 126
  ["encore, jus-qu'", "encore, jusqu'"],
  ["le garrot-têrent ", "le garrottèrent "],
  // p. 129
  ["j'exécatai", "j'exécutai"],
  ["se reconnaitre. Je", "se reconnaître. Je"],
  // p. 130
  ["qui resteront", "qui restèrent"],
  ["autre.\n\n— Tas", "autre.\n\n— Tais"],
  // p. 141
  ["tu diné", "tu dîné"],
  // p. 144
  ["on voultût", "on voulût"],
  // p. 149
  ["la voilâ", "la voilà"],
  // p. 150
  ["CUISINE, piquèe", "CUISINE, piquée"],
  // p. 153
  ["en lurge", "en large"],
  // p. 154
  ["jeunes maitresses", "jeunes maîtresses"],
  // p. 156
  ["petites maitresses", "petites maîtresses"],
  // p. 157
  ["ses marchandiscos", "ses marchandises"],
  // p. 162
  ["le gar de ", "le garde "],
  // p. 163
  ["chien restardataire", "chien retardataire"],
  // p. 164
  ["voyais tirèr", "voyais tirer"],
  ["jeunes chaseurs", "jeunes chasseurs"],
  // p. 165
  ["à l'eur ", "à leur "],
  // p. 166
  ["vieux chène", "vieux chêne"],
  ["provisions restérent", "provisions restèrent"],
  // p. 170
  ["pas, puis-qu'", "pas, puisqu'"],
  ["arrêt;-", "arrêt; "],
  // p. 174
  ["là restournez", "là retournez"],
  // p. 175
  ["depuis lor gtemps; ", "depuis longtemps; "],
  ["jeune ence re ", "jeune encore "],
  // p. 180
  ["cruelle maitresse", "cruelle maîtresse"],
  ["le, « ", "le, "],
  ["Soyez « ", "Soyez "],
  ["main- « ", "main-"],
  ["faire « ", "faire "],
  ["Encore, en- « core! »\n\n— ", "Encore, encore! »\n\n— "],
  // p. 182
  ["épouvantable collère", "épouvantable colère"],
  // p. 185
  ["de vaieur, etait encnanté", "de valeur, était enchanté"],
  // p. 187
  ["faisant milie", "faisant mille"],
  // p. 188
  ["véritable grèle", "véritable grêle"],
  ["en continuaèrent", "en continuèrent"],
  ["maison, lors-qu'", "maison, lorsqu'"],
  // p. 191
  ["autres. Aîtrape", "autres. Attrape"],
  ["il restardait", "il retardait"],
  // p. 192
  ["y étre", "y être"],
  // p. 195
  ["elle jata", "elle jeta"],
  ["les «biens", "les chiens"],
  // p. 197
  ["LE BAPTÈME", "LE BAPTÊME"],
  // p. 198
  ["pas âtro marraine", "pas être marraine"],
  ["pas âtro parrain", "pas être parrain"],
  // p. 199
  ["petite filloule", "petite filleule"],
  // p. 200
  ["pour apé eler ", "pour appeler "],
  // p. 201
  ["demander.\nCamille", "demander.\n\nCamille"],
  // p. 202
  ["le baptème", "le baptême"],
  // p. 203
  ["enfants ocemme", "enfants comme"],
  ["Louis, Henricte", "Louis, Henriette"],
  // p. 204
  ["la calèchie", "la calèche"],
  // p. 205
  ["du baptème", "du baptême"],
  // p. 206
  ["comme loi", "comme toi"],
  // p. 209
  ["en cent-times, ", "en centimes, "],
  ["Pour étre", "Pour être"],
  // p. 211
  ["roulait, tombaît", "roulait, tombait"],
  // p. 212
  ["nous entendimes accourir", "nous entendîmes accourir"],
  ["savant?\n\nÉLISADETH", "savant?\n\nÉLISABETH"],
  ["n'on fera", "n'en fera"],
  ["HENRI.\n\nBas", "HENRI.\n\nBah"],
  ["foire.\n\nÉLISADETH", "foire.\n\nÉLISABETH"],
  // p. 213
  ["la foice tu vlendras;\nI", "la foire tu viendras;\nL"],
  ["monde l'honorera", "monde t'honorera"],
  // p. 215
  ["de Louia", "de Louis"],
  ["Mes securs", "Mes sœurs"],
  ["nous voundrions", "nous voudrions"],
  // p. 218
  ["je restournai", "je retournai"],
  // p. 221
  ["aussi reconnaitre", "aussi reconnaître"],
  // p. 222
  ["le hommet", "le bonnet"],
  ["de reconnaitre", "de reconnaître"],
  ["paroles insultantos", "paroles insultantes"],
  ["m'élangai", "m'élançai"],
  ["se reconnaitre, je", "se reconnaître, je"],
  // p. 223
  ["l'onfongai", "l'enfonçai"],
  // p. 224
  ["jamais àno", "jamais âne"],
  ["Le corelo", "Le cercle"],
  ["ma maitresse, je", "ma maîtresse, je"],
  ["étais élanoé", "étais élancé"],
  ["ma maitresse sur", "ma maîtresse sur"],
  ["ma maitresso", "ma maîtresse"],
  ["avaient enchainés", "avaient enchaînés"],
  // p. 229
  ["elle? pu", "elle pu"],
  // p. 234
  ["promène « ", "promène "],
  // p. 235
  ["même craindré", "même craindre"],
  ["dessus, lors-qu'", "dessus, lorsqu'"],
  ["supplie, ôte", "supplie, ôtez"],
  // p. 239
  ["gresset!\n\nÉLISADETH", "gresset!\n\nÉLISABETH"],
  // p. 248
  ["Nous reprimes", "Nous reprîmes"],
  // p. 249
  ["aux oreïlles", "aux oreilles"],
  // p. 250
  ["de bc ", "de "],
  ["odeur insuportable", "odeur insupportable"],
  ["du châ-\nteau, nous vimos", "du château, nous vîmes"],
  // p. 251
  ["nous entendimes des", "nous entendîmes des"],
  ["était des-\ncendu ", "était descendu "],
  // p. 252
  ["pauvre gargon", "pauvre garçon"],
  // p. 257
  ["Bête « ", "Bête "],
  ["têtu « ", "têtu "],
  // p. 262
  ["rentre quelque-fois ", "rentre quelquefois "],
  // p. 264
  ["cédais forcement", "cédais forcément"],
  // p. 265
  ["réfléchi, ot", "réfléchi, et"],
  // p. 271
  ["la vit", "la vît"],
  // p. 273
  ["même.\n\nNcn", "même.\n\nNon"],
  // p. 274
  ["trait jus-qu'", "trait jusqu'"],
  // p. 280
  ["te souvienstu ", "te souviens-tu "],
  // p. 281
  ["et continuaèrent", "et continuèrent"],
  ["méchant depuis", "méchant; depuis"],
  // p. 282
  ["depuis quelcque", "depuis quelque"],
  // p. 284
  ["nous continuaâmes", "nous continuâmes"],
  ["étais moimême, ", "étais moi-même, "],
  // p. 285
  ["la pâille", "la paille"],
  ["et mænan", "et maman"],
  // p. 286
  ["place, abimé", "place, abîmé"],
  // p. 287
  ["au dédans", "au dedans"],
  // p. 288
  ["a cété", "a été"],
  // p. 291
  ["derrière aux", "derrière eux"],
  ["lui plait", "lui plaît"],
  ["à diner et", "à dîner et"],
  ["un gite", "un gîte"],
  ["nous réguler", "nous régaler"],
  ["à diner à", "à dîner à"],
  // p. 292
  ["le cour gros", "le cœur gros"],
  ["le corelo", "le cercle"],
  ["qui génaient", "qui gênaient"],
  // p. 293
  ["d'hœnneur", "d'honneur"],
  ["de diner", "de dîner"],
  ["âne, réellement", "âne a réellement"],
  ["des legons", "des leçons"],
  // p. 294
  ["nos récaltes", "nos récoltes"],
  ["y mit son aumâne", "y mît son aumône"],
  ["le ceur", "le cœur"],
  ["le lendeumain", "le lendemain"],
  ["mon îomme", "mon homme"],
  // p. 295
  ["cela fuit", "cela fait"],
  ["ça fuit", "ça fait"],
  ["HOMME.\n\nInbécile", "HOMME.\n\nImbécile"],
  // p. 299
  ["bêtes, quoi-qu'", "bêtes, quoiqu'"],
  // p. 300
  ["travailler. Fuites", "travailler. Faites"],
  // p. 303
  ["s'élanga", "s'élança"],
  // p. 304
  ["courez, attrapoz", "courez, attrapez"],
  // p. 305
  ["bien. »\n\nLâ", "bien. »\n\nLa"],
  // p. 307
  ["assez muit", "assez nuit"],
  ["nous reconnaitre", "nous reconnaître"],
  // p. 308
  ["les cossos", "les cosses"],
  ["les carottos, en-lover ", "les carottes, enlever "],
  ["où encroras", "où entreras"],
  ["pour reconnaitre", "pour reconnaître"],
  // p. 313
  ["léger cluchotement", "léger chuchotement"],
  // p. 314
  ["je mon ter?... » ", "je monter?... » "],
  // p. 318
  ["seule à", "seule au"],
  // p. 319
  ["le postager", "le potager"],
  // p. 321
  ["on attendai", "on attendait"],
  ["petits maitres", "petits maîtres"],
  // p. 322
  ["Finot, éclappé", "Finot, échappé"],
  // p. 323
  ["partagé. Ca", "partagé. Ça"],
  // p. 324
  ["des vous", "des yeux"],
  ["brigadier scritit", "brigadier sortit"],
  ["qu'il dit de", "qu'il dît de"],
  ["et purvint", "et parvint"],
  // p. 331
  ["laisse sellere", "laisse seller"],
  // p. 333
  ["l'hiverdernier, ", "l'hiver dernier, "],
  ["quelle bâtise", "quelle bêtise"],
  ["recommencent, puis-qu'", "recommencent, puisqu'"],
  // p. 335
  ["dire.\n\nÉLISANETU", "dire.\n\nÉLISABETH"],
  // p. 338
  ["leur déje. er.\n\n« ", "leur déjeuner.\n\n« "],
  // p. 341
  ["des câtelettes", "des côtelettes"],
  ["une poèle", "une poêle"],
  ["allumer?\n\nÇAMILLE", "allumer?\n\nCAMILLE"],
  // p. 342
  ["vite, dépèchez", "vite, dépêchez"],
  ["omelette.\n\nAUGUSTÉ", "omelette.\n\nAUGUSTE"],
  // p. 344
  ["cela ra-\nfraîchit ", "cela rafraîchit "],
  ["est fati-\ngant ", "est fatigant "],
  ["notre se-\ncours.\n\n", "notre secours.\n\n"],
  // p. 346
  ["fut prèt", "fut prêt"],
  // p. 347
  ["un chène", "un chêne"],
  ["n'aariez", "n'auriez"],
  ["ce chène", "ce chêne"],
  // p. 353
  ["l'astu ", "l'as-tu "],
  // p. 354
  ["son invenioin", "son invention"],
  // p. 358
  ["au diner", "au dîner"],
  // p. 361
  ["je leur jet-terai ", "je leur jetterai "],
  // p. 364
  ["longtemps. ›\n\n", "longtemps. »\n\n"],
  // p. 365
  ["il fit semblant", "il fît semblant"],
  // p. 366
  ["filet, gèné", "filet, gêné"],
  ["qui gènait", "qui gênait"],
  // p. 368
  ["Auguste!\n\nÉLISADETH", "Auguste!\n\nÉLISABETH"],
  ["Cadichon.\n\nCASELLE\n\n« ", "Cadichon.\n\n« "],
  // p. 371
  ["superbe quando", "superbe quand"],
  // p. 372
  ["ait :fini", "ait fini"],
  // p. 374
  ["perdu comnaissance", "perdu connaissance"],
  // p. 381
  ["de plusiceurs", "de plusieurs"],
  // p. 382
  ["cœur pòur", "cœur pour"],
];

/** [as the text has it, as the book sets it], each found exactly once, after ERRATA: captions, signatures and what is no part of the text. */
export const LAYOUT = [
  // the running head of p. 2
  ["l'amitié\n\n2 A MON PETIT MAÎTRE\n\nde mes camarades", "l'amitié de mes camarades"],
  // the page number of p. 22
  ["lendemain.\n\n16\n\nII\n\nLA POURSUITE", "lendemain.\n\nII\n\nLA POURSUITE"],
  // the signature on two lines; the artists' signatures of the frontispiece
  ["serviteur.\n\nCADICHON,\n\nAne savant.\n\nBAMBLEMAIRE\n\nCASTELL\n\nMÉMOIRES D'UN ANE\n\n", "serviteur.\n\nCADICHON,\nAne savant.\n\nMÉMOIRES D'UN ANE\n\n"],
  // caption
  ["je trottais,\n\nCette méchante femme s'asseyait encore au-dessus des paniers.\n\nje galopais", "je trottais, je galopais"],
  // caption
  ["après\n\nCAS elle\n\nElle prit son bâton. (Page 11.)\n\nm'avoir", "après m'avoir"],
  // caption; the print's comma, read on p. 18
  ["rougir.\n\nOn emporta ma maîtresse je ne sais où. (Page 12.)\n\ntout âne", "rougir, tout âne"],
  // caption
  ["bêtise?\n\nVers le soir, deux hommes entrent dans la prairie. (Page 18.)\n\n— Des gens", "bêtise?\n\n— Des gens"],
  // caption
  ["la saisit. Son\n\nIls parviennent avec peine à retirer le malheureux Charles.\n\npoids", "la saisit. Son poids"],
  // caption
  ["rentrer à la CAPITAL\n\n• I ne perché ! une perche ! • disait-j. maison", "rentrer à la maison"],
  // caption
  ["rentrer?\n\nLe petit garçon s'étendit : d'alie et se mit à fêter. (Page 41.)\n\nCAROLINE.", "rentrer?\n\nCAROLINE."],
  // caption
  ["du matin on\nIL FAILAIT ATTENDRE\nQUE MOM MAÎTRE EUT DIT DONJOUR\nAUX AMIS QUI LUI\nFAISAIENT DOIRE LA GOUTTE.\ndevait", "du matin on devait"],
  // caption
  ["autour\n\nLes voilà tous partis dans les champs. (Page 53.)\n\nde moi", "autour de moi"],
  // caption
  ["mon re-\n\nLes pauvres gens revinrent essoufflés. (Page 53.)\n\ntour,", "mon retour,"],
  // caption
  ["Depuis ce temps,\n\nElle lança à terre le médaillon et piétina dessus. (Page 63.)\n\nPauline", "Depuis ce temps, Pauline"],
  // caption
  ["m'a....\n\nLa fièvre la prit dans la journée. (Page 73.)\n\n— Tais-toi", "m'a....\n\n— Tais-toi"],
  // caption
  ["continuai à\n\n« On les a bien nourris cet hiver. » (Page 76.)\n\nécouter", "continuai à écouter"],
  // caption
  ["aussi,\n\n« Voici una piece. »\n\nquand André", "aussi, quand André"],
  // caption
  ["dernier.\n\nJ'approchai de la mère Tranchet. (Page 80.)\n\nQuand je parus", "dernier.\n\nQuand je parus"],
  // caption
  ["un morceau Au moment même il me sàissa par la queue. (Page 84.) de ma queue", "un morceau de ma queue"],
  // caption
  ["Je me remis à braire; cette fois, personne ne me répondit; je devinai que les voleurs,\n\nJe me remis à braire.\n\npour", "Je me remis à braire; cette fois, personne ne me répondit; je devinai que les voleurs, pour"],
  // caption
  ["ne pou-Je vis un homme me regarder avec précaution. (Page 119.) vant", "ne pouvant"],
  // caption
  ["Après le\n\nJe vis apparaître une nouvelle tête. (Page 120.)\n\nsixième", "Après le sixième"],
  // caption
  ["de ces\n\nLes six voleurs déjà faits prisonniers. (Page 124.)\n\nvoleurs;", "de ces voleurs;"],
  // caption
  ["blessés.\n\nLes trois derniers et leur capitaine s'élancèrent avec fureur sur les gendarmes. (Page 126.)\n\nPendant", "blessés.\n\nPendant"],
  // caption
  ["n'importe où.\n\nUne petite fille vint leur demander la charité. (Page 131.)\n\nTHÉRÈSE.", "n'importe où.\n\nTHÉRÈSE."],
  // caption
  ["et lui\n\nElle fit asseoir la petite sur l'herbe.\n\ncoupa", "et lui coupa"],
  // caption
  ["toutes quatre\n\nElle lui lava la tête.\n\ndans la salle", "toutes quatre dans la salle"],
  // caption
  ["domes-\n\nElles la frottèrent jusqu'à lui faire rougir la peau.\n\ntique;", "domestique;"],
  // caption
  ["l'écurie.\n\nAllons, allons , dît le cuisinier (Page 144.)\n\nLE CUISINIER.", "l'écurie.\n\nLE CUISINIER."],
  // caption
  ["entre-tuer. »\n\n« Tirons devant nous. »\n\nLes perdrix", "entre-tuer. »\n\nLes perdrix"],
  // caption
  ["et alors...\n\nON S'ASSIT PARTERRE\nSOUS UN VIEUX CHÈNE; ON ÉTALA\nLE CONTENU DES PANIERS.\n\nLE PÈRE", "et alors...\n\nLE PÈRE"],
  // caption
  ["très\n\n« Ils n'ont pas trop l'air de triomphateurs! »\n\nsouvent", "très souvent"],
  // caption
  ["charretier.\n\n« Je me jetai sur Jules. »\n\nJe m'élançai", "charretier.\n\nJe m'élançai"],
  // caption
  ["vous pou-\n\nLa méchante femme était rendue. (Page 174.)\n\nvez bien", "vous pouvez bien"],
  // caption
  ["un chien CHSTELLI\n\nElle se mit dans une épouvantable colère, elle batit sa servante. de peu de valeur", "un chien de peu de valeur"],
  // caption
  ["s'écria :\n\nLe chat se sauva au haut de l'arbre.\n\n« Faisons", "s'écria :\n\n« Faisons"],
  // caption
  ["la ficelle qui Ils les fouetteront avec des cordes. l'étranglait", "la ficelle qui l'étranglait"],
  // caption; what Surya read on the blank page after the picture is cut below
  ["C'était Je saisis la montre et le saç. avec mes dents. (Page 88.)\n\n", "C'était "],
  // caption
  ["les Là commencea une véritable bataille. (l'age 199.) enfants", "les enfants"],
  // caption
  ["ce Castell\n\n• Messieurs et mesdames (Page 211.) qui est", "ce qui est"],
  // caption
  ["prenez ce\n\nJe déposai le bouquet sur les genoux de Camille. (Page 212.)\n\nbonnet", "prenez ce bonnet"],
  // caption
  ["lui:\n\nCASFell.\n\nJe profitai de sa chute pour enfoncer le bonnet sur sa tête.\n\nj'interrompais", "lui: j'interrompais"],
  // caption
  ["répandaient, Les gendarmes furcat objet de faire écarter la foule. (P.age 311.) l'admiration", "répandaient, l'admiration"],
  // caption
  ["effrayé,\nC. L'ENGINE FST EN\nFUTE P,\nDIT CAMILLE EN effaré", "effrayé, effaré"],
  // caption
  ["mauvais\n\nIls appelèrent les garçons de ferme.\n\ndes deux.", "mauvais des deux."],
  // caption
  ["visages\ncurieux, nous entendîmes des cris et un mouye-\n\nOn retira la perche avec Auguste au bout.\n\nment extraordinaire. Peu d'instants après, tout le\nmonde", "visages curieux, nous entendîmes des cris et un mouvement extraordinaire. Peu d'instants après, tout le monde"],
  // caption
  ["d'Auguste.\n\nTout le monde faisait cercle autour de nous.\n\nSuis-moi", "d'Auguste. Suis-moi"],
  // caption
  ["J'y C. Stellit\n\nFRAGEMMER\n\nCette boue tenait à la peau. (Page 249.) courus", "J'y courus"],
  // caption
  ["la corde\n\nPlus nous tirions, plus la corde m'étranglait.\n\nqui m'étranglait", "la corde qui m'étranglait"],
  // caption
  ["par la\n\nIl se saisit d'un fouet de charretie:\n\ncrainte", "par la crainte"],
  // caption
  ["tous les\n« II. CROIT\nTOUJOURS VOIR\nCADICHON\nQUI VEUT\nSE JETER SUR LUI. »\n\nAUDDINER h.castella enfants", "tous les enfants"],
  // caption
  ["quelques mois. » b. castell\n\nPanners\n\n« Comment va Auguste ? » (Page 267.)\n\n", "quelques mois. »\n\n"],
  // caption
  ["voyant toub. CASLELL\n\nLe pauvre mattre de Mirliflore, sa femme et son fils. jours", "voyant toujours"],
  // caption
  ["ne me b. CASTÉIL\n\n• Ah mam'zelle, je n'ai point dit que vous étiez un singe. •\n\n(Page 231.) connaissait", "ne me connaissait"],
  // caption
  ["pain.\n\n• ET SI ON TE VOIT\nQU'EST CE\nQUE TU DIRAS ? •\n\nPINENMER.\n\nPASSE-PARTOUT.", "pain.\n\nPASSE-PARTOUT."],
  // caption
  ["pas\n\nJe le saisis par la jambe. (Page 307.)\n\nétendu", "pas étendu"],
  // caption
  ["de l'herbe, PARISE-MAURE\n\nLe brigadier, à cheval, rechait à côté de la carriole. et attendant", "de l'herbe, et attendant"],
  // caption
  ["brisé et\n\n« Je vis accourir les deux gros chiens de la ferme. »\n\nsaignant", "brisé et saignant"],
  // caption
  ["amis? »\n\n« L'AUTRE\nSAUTA APRÈS MOL. »\n(Page 343.)\n\nJe répondis", "amis? »\n\nJe répondis"],
  // caption
  ["à la\n\nIls se mirent à laver la vaisselle.\n\ncuisine", "à la cuisine"],
  // caption
  ["Camille\n\nIl lança l'épervier.\n\net Madeleine", "Camille et Madeleine"],
  // caption
  ["Cadichon.\n\n« Je l'amenai jusque sur l'herbe. » (Page 361.)\n\nJEANNE.", "Cadichon.\n\nJEANNE."],
  // caption
  ["d'Au-\n\n....Eux devaient en laisser pour les petits oiseaux.\n\nguste;", "d'Auguste;"],
  // caption, and what Surya made up on the picture's page
  ["Cadichon, Voilà mon sauveur.\n\nTHE WORLD IS A WORLD OF WORLDS. WHOLE MEN, FRANCISHING WORLDS, EXCELLENT WORLDS, WHO ARE WORLDS. ayant", "Cadichon, ayant"],
  // caption
  ["MADELEINE.\n\nMoi, une crème au café.\n\nAUGUSTE ET PIERRE\nAPPORTÉRENT ÉLISABETH.", "MADELEINE.\n\nMoi, une crème au café.\n\nÉLISABETH."],
  // caption
  ["fait courir.\n\nAuguste rapportait le gril.\n\nÉLISABETH.", "fait courir.\n\nÉLISABETH."],
  // a paragraph Surya ran into the one before
  ["être parrain. »\nCamille accourut", "être parrain. »\n\nCamille accourut"],
  // a paragraph Surya ran into the one before
  ["revint bientôt.\n« Pierre", "revint bientôt.\n\n« Pierre"],
  // the dash Surya read as two hyphens
  ["-- Un homme? dit Finot", "— Un homme? dit Finot"],
  // caption
  ["pour voler;\n\nOn retira de sa poche un gros paquet de clefs.\n\nCadichon", "pour voler; Cadichon"],
  // a paragraph a page break parts (pp. 286–287)
  ["malheureuse.\n\nAprès vous avoir perdue", "malheureuse. Après vous avoir perdue"],
  // a paragraph a page break parts (pp. 294–295)
  ["répondit l'homme.\n\nAide-moi;", "répondit l'homme. Aide-moi;"],
];
// ── end of errata ──

/**
 * What Surya made up where the print has no text, cut from its first characters to its last, each found once: the
 * blank page after the picture of p. 95 (p. 96), which it read as some four thousand characters of figures in brackets
 * and Italian ("Folio 1 de 1, 2010 (Revoluzione Milano), Bilanco General, …").
 */
export const CUTS = [["<|350|><|340|><|375|><|414|>", "Bilanco General è stato precedeto. "]];

/** Applies ERRATA, then LAYOUT, each of which must be found exactly once, then CUTS. */
export function applyErrata(text) {
  let out = text;
  for (const [list, what] of [[ERRATA, "erratum"], [LAYOUT, "layout fix"]]) {
    for (const [from, to] of list) {
      const found = out.split(from).length - 1;
      if (found !== 1) throw new Error(`${ID}: ${what} ${JSON.stringify(from)} found ${found} times`);
      out = out.replace(from, () => to);
    }
  }
  for (const [first, last] of CUTS) {
    const start = out.indexOf(first);
    const end = out.indexOf(last, start);
    if (start < 0 || end < 0 || out.indexOf(first, start + 1) >= 0 || out.indexOf(last, end + 1) >= 0) throw new Error(`${ID}: the cut from ${JSON.stringify(first)} is not found once`);
    out = out.slice(0, start) + out.slice(end + last.length);
  }
  return out;
}

/** A line's typography: the dash Surya reads as "-" is "—", a straight apostrophe "’", then French spacing. */
export function typography(line) {
  return frenchSpacing(line.replace(/^- /, "— ").replace(/ - /g, " — ").replace(/'/g, "’"));
}

/** A speech's heading as the print sets it, or null. */
function heading(paragraph) {
  const m = HEADING.exec(paragraph);
  if (!m) return null;
  if (!m[2] && !STOPLESS.includes(m[1])) return null;
  return typography(paragraph);
}

/**
 * The work's sections, [{ label, paragraphs }], each paragraph { text, glued, kind, before, speaker? } as
 * _illustrated.mjs's illustratedUnits takes them (see the header).
 */
export function sectionsOf(source) {
  const paragraphs = applyErrata(source.text)
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const line = (text, kind = "lines") => ({ text: typography(text), glued: typography(text), kind, before: "\n" });
  const [head, address, ...rest] = paragraphs;
  if (head !== DEDICATION || address !== ADDRESS) throw new Error(`${ID}: unexpected dedication ${JSON.stringify(paragraphs.slice(0, 2))}`);
  const sections = [{ label: "À mon petit maître", paragraphs: [line(ADDRESS)] }];
  let chapter = 0;
  let speaker = null;
  let done = false;
  const opened = new Set();
  for (let i = 0; i < rest.length; i++) {
    const paragraph = rest[i];
    if (done) throw new Error(`${ID}: text after the end: ${JSON.stringify(paragraph.slice(0, 60))}`);
    if (paragraph === END) {
      done = true;
      continue;
    }
    if (paragraph === OPENING) {
      sections.push({ label: OPENING_LABEL, paragraphs: [] });
      continue;
    }
    if (paragraph === ROMAN[chapter] && rest[i + 1] === CHAPTERS[chapter][0]) {
      if (speaker) throw new Error(`${ID}: a heading with no speech: ${speaker}`);
      sections.push({ label: `${ROMAN[chapter]}. ${CHAPTERS[chapter][1]}`, paragraphs: [] });
      chapter++;
      i++;
      continue;
    }
    if (paragraph === CONCLUSION && chapter === CHAPTERS.length) {
      sections.push({ label: "Conclusion", paragraphs: [] });
      continue;
    }
    const out = sections.at(-1).paragraphs;
    if (paragraph === SIGNATURE) {
      const signature = paragraph.split("\n").map(typography).join("\n");
      out.push({ text: signature, glued: signature, kind: "lines", before: "\n" });
      continue;
    }
    const head = heading(paragraph);
    if (head) {
      if (speaker) throw new Error(`${ID}: two headings in a row: ${speaker}, ${head}`);
      speaker = head;
      continue;
    }
    if (/^[^\p{Ll}]+$/u.test(paragraph) && /\p{Lu}{3}/u.test(paragraph)) throw new Error(`${ID}: an unknown heading ${JSON.stringify(paragraph)}`);
    if (VERSE.includes(paragraph)) {
      const verse = paragraph.split("\n").map(typography).join("\n");
      if (speaker) {
        out.push({ text: `${speaker} ${verse}`, glued: `${speaker}${GLUE} ${verse}`, kind: "verse", before: "\n", speaker });
        speaker = null;
      } else out.push({ text: verse, glued: verse, kind: "verse", before: "\n" });
      continue;
    }
    // A line break Surya kept inside a paragraph of prose is a space.
    const open = speaker && OPENED.find((words) => paragraph.startsWith(words));
    if (open) opened.add(open);
    const spaced = typography(`${open ? "« " : ""}${paragraph.replace(/\n/g, " ")}`);
    if (speaker) {
      out.push({ text: `${speaker} ${spaced}`, glued: `${speaker}${GLUE} ${spaced}`, kind: "prose", before: "\n", speaker });
      speaker = null;
    } else out.push({ text: spaced, glued: spaced, kind: "prose", before: "\n" });
  }
  if (speaker) throw new Error(`${ID}: the text ends on a heading`);
  if (!done) throw new Error(`${ID}: no closing "${END}"`);
  for (const words of OPENED) if (!opened.has(words)) throw new Error(`${ID}: no speech opens with "${words}"`);
  if (chapter !== CHAPTERS.length || sections.at(-1).label !== "Conclusion") throw new Error(`${ID}: found ${chapter} of ${CHAPTERS.length} chapters`);
  return sections;
}

/**
 * The exchanges the print closes with » after their last speech but never opens (it opens most with « in the narration
 * before their first speech): each opened with « at its first speech’s first words, after the speaker’s heading, as
 * today’s typography reads the print’s closing mark. Each is met once.
 */
export const OPENED = [
  "Ce serait abominable d'abandonner",
  "Qu'y a-t-il donc, Michaud?",
  "Pour quoi faire tous ces centimes?",
  "Quel dommage qu'on ne puisse pas faire",
];

/** What the quotations of the dialogue must meet (illustratedUnits). */
const QUOTATIONS = {
  speeches: 577,
  reopened: 4,
  // The exchange the print opens with « in the narration and leaves open where the narration takes up again: closed at
  // the end of the paragraph before it, as today’s typography sets it.
  closeBefore: ["Jacques s’approcha de mon oreille"],
  // Louis’s speech, which runs on after his two lines of verse.
  continues: ["Vois-tu\u202F? en voilà encore."],
};

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Memoirs of a Donkey",
  language: "fr",
  author: "Comtesse de Ségur",
  category: "fairy-tales-kids",
  yearLabel: "1860",
  description:
    "L'âne Cadichon raconte lui-même sa vie, des mauvais tours qu'il joua à ses premiers maîtres jusqu'à la famille où, devenu sage et savant, il finit ses jours aimé du petit Jacques.",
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
