// Un fil à la patte, Georges Feydeau (1862–1921): the comedy in three acts, first played at the Théâtre du
// Palais-Royal on 9 January 1894 and first printed by Paul Ollendorff in 1899. Its year is the first printing's:
// "1899".
//
// Printing: Georges Feydeau, Un fil à la patte, comédie en trois actes, Paris, Société d'éditions littéraires et
// artistiques (Librairie Paul Ollendorff), 1903, the three acts (pp. 1–244); the publisher's Avis after them is not
// read.
//
// Scan: archive.org's unfillapatteco00feyd (the item's PDF, SHA-256
// bf2a96fbadb86143300999f6ebf3a9318ded7da57f880f61c3d838ac3f83fb0c), PDF pages 13–256, read with Surya 2.5 by
// scripts/ocr/ocr.py (job un-fil-a-la-patte in scripts/ocr/queue.json) and corrected by the French rules of
// scripts/ocr/correct.mjs. The corrected text and its page index are vendored as
// scripts/sources/un-fil-a-la-patte/sela-1903-ocr.zip, read with ocrSources (scripts/lib/sources/ocr.mjs) and pinned
// by its SHA-256 (SHA256 below).
//
// Witnesses of the same printing that the correction lined Surya's reading up with: archive.org's OCR of the same scan
// (unfillapatteco00feyd_djvu.txt, SHA-256 e87054e0314e65a820e4749ada8af715b910059729db82e46126fde01309927e) and the
// fr.wikisource transcription of this printing ("Un fil à la patte/Acte I", "/Acte II", "/Acte III" at revisions
// 3299967, 3299972 and 3299976; the witness text made of them has SHA-256
// addd500dac2ebdfbbd0678dafd34a7880ad9b60beadb025d3f7f0a13d8476344). The transcription was left out of the catalog
// for departing from its print (about 40 in 1,000 words), so it decides nothing alone. The notes the correction cut
// are Feydeau's own, on where each character stands (pp. 31, 106, 141, 175, 176, 178 and 196), which the book leaves
// out with the other directions. Of the 2,780 places in its 37,106 words where a witness read otherwise than Surya,
// the rules took 50, kept 1,904 and left 826 to be read on the page images; the 526 of them that fall in the speeches
// and the speakers' names were read on the scan (the rest fall in the settings and the directions, which the book
// leaves out), and what the print has is in ERRATA: words Surya misread ("troi", "manition", "Daine", "eile", "Incore",
// "1éflexions", "vras", "vcus" for the print's "moi", "inanition", "Dame", "elle", "Encore", "réflexions", "bras",
// "vous"), accents it misread ("pâs", "répête", "gène", "étes", "embétant", "connaitre" where the print sets "pas",
// "répète", "gêne", "êtes", "embêtant", "connaître"), words a line's end broke ("l'ai-merai", "misé-rable",
// "sin-ging"), the speakers' names it misread ("BCIS", "BGUZIN", "SAI RONNE", "SAITRI LENTERY") and the calls of
// Feydeau's notes after a name ("DE FONTANET, * entrant"), and the specks of the scan it read as marks ("Madame! .",
// "● FIRMIN", "LUCETTE.\n\n' Eh"). Where the print has what Surya read (its "Enghein", "ostacle", "pastile", "illuess",
// "Brugno", "remetuez-moi", "voici sa sa carte", "Buenos dies"), nothing is changed. The ERRATA also hold what the
// module found outside that list: the parentheses the print, or Surya, leaves open or closes without opening,
// set where the direction begins or ends; the speakers' names the print misprints ("BOIS-D'ENGHIÉN", "ENGHEIN",
// "BOIS D'ENGHIEN"), set as the speaker's name; and the running heads Surya ran into the text ("UN FIL A LA PATTE.",
// "ACTE II."). The scan is faded in places (pp. 14, 15, 30, 96, 105, 141, 151 and 170–172): where the print's letters can
// no longer be made out there, they are read as the transcription reads them where the traces agree ("Non, écoutez", "elle n'est pas
// capable", "(Minaudant.)", "on va servir tout de suite", "Oui! (Elle entre dans la salle à manger.)", "Voulez-vous",
// "LA BARONNE", "le notaire", "MAITRE LENTERY"). Each erratum is found exactly once, on its page, or the build throws.
//
// Measured after the errata, against the page images: eight runs of four passages drawn at random from the book as cut
// (passages 32–35, 117–120, 241–244, 373–376, 423–426, 477–480, 549–552 and 596–599; 1,149 words), each found through
// the page index on its pages (PDF pp. 26–27, 54–55, 100–102, 147–148, 166–168, 189–191, 218–220 and 236) and read
// there word by word and mark by mark: 2 faults, the guillemets grouping set around "Te souviens-tu...?" and its speech
// (it had cut a line after "prairie;", leaving its closing » to open a line, where it reads as a guillemet de suite),
// put right (feydeauScenes keeps such a guillemet against its mark while grouping); about 1.7 in 1,000, against the bar
// of about 2. Twelve passages drawn afterwards (about 370 words) kept no wrong word; a scan of the whole book then
// found fifteen stops the print sets after a direction in parentheses left behind when the direction went ("Alors, j'ai
// fait ça !. Tenez", "Oui ?.", "collaborateur...."), put right since by the reader (feydeauScenes), which keeps the
// print's own "!." ("Donnez-moi ça!. . donnez-moi ça!", "Madame!.", "Enlève-le!.", pp. 33, 173 and 191) and "même...."
// (p. 102); and the second half of Bouzin's refrain, after his spoken aside, run into one line, set as verse since
// (SPEC.verse).
//
// The structure, the cleaning and the passages: as in la-puce-a-l-oreille.mjs, whose reader of Feydeau's prints
// (feydeauLines, feydeauScenes, feydeauUnits) this module uses; its header says how a speech is told from a direction.
// The units the rule reads wrongly are listed (SPEC.spoken); read against the transcription, which marks its
// directions, the speeches so found hold its speech word for word, but for the words the print has and it lacks or
// changes, and each speech is the speaker the transcription gives it. Two speeches whose guillemets do not pair are
// closed or opened. The songs keep their lines (SPEC.verse: Bouzin's chanson, its refrain on either side of his spoken
// aside, the air of Magali that Viviane and Bois-d'Enghien sing, the servants' chorus). The print's spelling and
// accents, and the speech of its foreigners, stay as they are (the general's "yo souis", "dē francēss", Miss Betting's
// English).
//
// Left out, as in the other plays of the catalog: the settings of the acts, the act and scene headings (their labels
// instead), the cast line under each scene's heading, the stage directions (after a speaker's name, as paragraphs of
// their own, in parentheses inside a speech), Feydeau's notes on the staging, and the lines that close an act
// ("RIDEAU").
//
// Speakers: in capitals, as the print names them; two or more speaking together joined as the print joins them
// ("LUCETTE ET MARCELINE", "LA BARONNE et VIVIANE", "DE FONTANET, VIVIANE, BOIS-D’ENGHIEN").
//
// Sections: one for each scene, labelled with the act and the scene as the print heads them: "Acte premier, scène
// première" to "Acte III, scène IX" (twenty, eighteen and nine scenes).
//
// Caution: the words are the OCR's as corrected and settled on the scans, not a proofread text (`caution: "ocr"`).

import { fileURLToPath } from "node:url";
import { ocrSources } from "../../lib/sources/ocr.mjs";
import { ROMAN, pageErrata } from "./le-jeu-de-l-amour-et-du-hasard.mjs";
import { feydeauLines, feydeauScenes, feydeauUnits } from "./la-puce-a-l-oreille.mjs";

const ID = "un-fil-a-la-patte";
const SOURCE = fileURLToPath(new URL(`../../sources/${ID}/sela-1903-ocr.zip`, import.meta.url));
export const SHA256 = "560389140a845c2bc1ceec4b203e2f34d101063710cb4cce001fe166cf394032";

/** The speakers, as the print names them. */
export const SPEAKERS = [
  "BOIS-D’ENGHIEN",
  "LUCETTE",
  "LE GÉNÉRAL",
  "LA BARONNE",
  "BOUZIN",
  "VIVIANE",
  "DE CHENNEVIETTE",
  "CHENNEVIETTE",
  "DE FONTANET",
  "MARCELINE",
  "FIRMIN",
  "MADAME DUVERGER",
  "NINI",
  "JEAN",
  "MISS BETTING",
  "MISS",
  "ANTONIO",
  "ÉMILE",
  "LE MONSIEUR",
  "LA DAME",
  "LE CONCIERGE",
  "LE FLEURISTE",
  "MAITRE LENTERY",
  "LE BEAU-PÈRE",
  "LE GENDRE",
  "LA BELLE-MÈRE",
  "LES AGENTS",
  "TOUS LES DOMESTIQUES",
  "LES DOMESTIQUES",
  "TOUT LE MONDE",
  "TOUS",
  "VOIX DE BOIS-D’ENGHIEN",
  "VOIX DE LUCETTE",
  "VOIX DE LA BARONNE",
  "VOIX DE BOUZIN",
  "VOIX AU DEHORS",
];

export const SPEC = {
  id: ID,
  acts: [
    ["ACTE PREMIER", "Acte premier"],
    ["ACTE II", "Acte II"],
    ["ACTE III", "Acte III"],
  ],
  sceneLabel: (act, n) => `${act}, scène ${n === 1 ? "première" : ROMAN[n - 1]}`,
  scenes: [20, 18, 9],
  names: SPEAKERS,
  spoken: ["Monsieur de Bois-d’Enghien, Général", "(Parlé.) L’air n’est pas", "Quand ell’saura"],
  directed: [],
  directions: 543,
  quotes: 2,
  // The songs: Bouzin's chanson (its refrain in two parts, on either side of his spoken aside), Viviane's and
  // Bois-d'Enghien's to the air of Magali, the servants' chorus.
  verse: [
    "Moi, j’piqu’ des éping’",
    "Chacun sa façon de se divertir,",
    "Maman, j’y ai laissé un mot",
    "Si vot’maman dans sa colère",
    "Maman criera,",
    "Ell’ qui m’a flanqué",
    "Gais et contents",
    "Gais et contents",
  ],
};

/** [page, as the vendored text has it, as the page prints it]: see the header. */
export const ERRATA = [
  [13, "deux battants. A droite, premier plan", "deux battants.) A droite, premier plan"],
  [14, "Nou. écoutez, Firmin", "Non, écoutez, Firmin"],
  [15, "MARCELINE. avec", "MARCELINE, avec"],
  [15, "elle ne est", "elle n'est"],
  [15, "ne trait pas", "ne serait pas"],
  [15, "heure!... troiens, je", "heure!... (Minaudant.) je"],
  [15, "mariée, troi", "mariée, moi"],
  [15, "Ile serait el seulé canapé, FIRMIN.", "(Elle s'assied sur le canapé.)\n\nFIRMIN."],
  [17, "pensez! Firmin", "pensez! (Firmin"],
  [17, "remonte. (A", "remonte). (A"],
  [17, "soir! Prenant", "soir! (Prenant"],
  [17, "parle pâs", "parle pas"],
  [19, "manition", "inanition"],
  [21, "Madame! .\n\nVOIX", "Madame!\n\nVOIX"],
  [21, "à Marceline: Comment, il est revenu?", "à Marceline.) Comment, il est revenu?"],
  [21, "Daine", "Dame"],
  [22, "2)\n\n(Oui", "2)\n\nOui"],
  [23, "eile", "elle"],
  [23, "ENGHIEN.\n\n● FIRMIN.\n\nEntrez", "ENGHIEN.\n\nFIRMIN.\n\nEntrez"],
  [26, "est debout derrière le canapé.\n\nLUCETTE, à Nini.", "est debout derrière le canapé.)\n\nLUCETTE, à Nini."],
  [26, "les œufs!... Il eut pai loind.)", "les œufs!... (Elle sort par le fond.)"],
  [30, "servir le n° suité.", "servir tout de suite."],
  [31, "!\n\nIl enlant ce qui précède", "!\n\n(Pendant ce qui précède"],
  [31, "FONTANET, * entrant", "FONTANET, entrant"],
  [33, "dernier./ Donnez", "dernier.) Donnez"],
  [33, "Incore", "Encore"],
  [33, "bien ' qu", "bien ! qu"],
  [33, "(Présentant. Monsieur", "(Présentant.) Monsieur"],
  [33, "Monsieur'\n\nBOIS", "Monsieur!\n\nBOIS"],
  [34, "Monsieur! Ils", "Monsieur! (Ils"],
  [35, "tôt. Elle", "tôt. (Elle"],
  [35, "riant.\n\nNINI", "riant.)\n\nNINI"],
  [37, "remêttrai", "remettrai"],
  [37, "voleur FIRMIN", "voleur\n\nFIRMIN"],
  [39, "pour une lecture. Après un temps. Tiens, c'est vrai", "pour une lecture. Après un temps.\n\nTiens, c'est vrai"],
  [41, "pour Me", "pour Mlle"],
  [43, "que ca profite", "que ça profite"],
  [43, "épingues ! »\n\nMADAME", "épingues » !\n\nMADAME"],
  [45, "Este ce", "Est-ce"],
  [48, "embété", "embêté"],
  [48, "BOIS-D ENGHIEN.\n\nJe", "BOIS-D'ENGHIEN.\n\nJe"],
  [50, "faire. (Respirant le bouquet. Oh! il", "faire. (Respirant le bouquet.) Oh! il"],
  [50, "à son doigt.\n\nTOUS", "à son doigt.)\n\nTOUS"],
  [50, "faire es", "faire des"],
  [53, "vintes", "vîntes"],
  [60, "LUCETTE.\n\nEn bien", "LUCETTE.\n\nEh bien"],
  [63, "répête", "répète"],
  [64, "curieux!... Un", "curieux!... (Un"],
  [68, "va! Elle", "va! (Elle"],
  [70, "LUCETTE.\n\n' Eh", "LUCETTE.\n\nEh"],
  [71, "Merci ! (Se dégageant. Oh ! d", "Merci ! (Se dégageant.) Oh ! d"],
  [72, "marriage", "mariage"],
  [74, "ENGHIÉN", "ENGHIEN"],
  [76, "gènons", "gênons"],
  [76, "ma sœur. Ede descend entre l'yan et le canapé.)", "ma sœur. (Elle descend entre le piano et le canapé.)"],
  [82, "vous étes", "vous êtes"],
  [85, "l'ai-merai encore", "l'aimerai encore"],
  [85, "léçouns dè", "léçouns dē"],
  [85, "francèss", "francēss"],
  [85, "Dè français ? Vous", "Dē français ? Vous"],
  [85, "donc !\n\nUN FIL A LA PATTE.\n\nLE GÉNÉRAL", "donc !\n\nLE GÉNÉRAL"],
  [89, "GÉNÉRAL,' ahuri", "GÉNÉRAL, ahuri"],
  [94, "BCIS", "BOIS"],
  [96, "LUCETTE.\n\nsa la salle à manger.\n\nSCÈNE XVIII", "LUCETTE.\n\nOui! (Elle entre dans la salle à manger.)\n\nSCÈNE XVIII"],
  [97, "(A part.\nCré nom", "(A part.)\nCré nom"],
  [100, "le con-, naît ?\n\nBOIS", "le connaît ?\n\nBOIS"],
  [100, "(Haut. Vous voulez", "(Haut.) Vous voulez"],
  [105, "suppliant.\n\nGénéral ...", "suppliant.\n\nGénéral..."],
  [105, "lâcher ? Voulé !\nme", "lâcher ? Voulez-vous\nme"],
  [106, "secours!\n\n(Tamalte général: ris, etc.\n\nSCÈNE", "secours!\n\n(Tumulte général, cris, etc.)\n\nSCÈNE"],
  [110, "MISS. BETTING", "MISS BETTING"],
  [110, "VIVIANE*.\n\nais", "VIVIANE.\n\nMais"],
  [112, "regretté", "regrette"],
  [113, "conviction.) El", "conviction.) Et"],
  [116, "nom?...\n\nACTE II.\n\nVIVIANE", "nom?...\n\nVIVIANE"],
  [118, "ça. . 'n", "ça.. un"],
  [118, "tant ſ, utres", "tant d'autres"],
  [118, "les maitresses", "les maîtresses"],
  [118, "Les maitresses", "Les maîtresses"],
  [118, "penoncer", "prononcer"],
  [119, "(Changement de m.. Aussi", "(Changement de ton.) Aussi"],
  [119, "pésirent", "désirent"],
  [119, "de Frene!...\n\nLA", "de Frenel!...\n\nLA"],
  [123, "dessert.\n\n· LA", "dessert.\n\nLA"],
  [123, "épinglès", "épingles"],
  [124, "1éflexions", "réflexions"],
  [125, "Oh! cui", "Oh! oui"],
  [126, "ENGHEIN", "ENGHIEN"],
  [128, "est up", "est un"],
  [129, "FONTANET*.\n\nAh", "FONTANET.\n\nAh"],
  [130, "impair,' surtout", "impair, surtout"],
  [131, "ENGHIEN,\n\nL", "ENGHIEN.\n\nL"],
  [135, "(Il remonte.\n\nDE FONTANET *, furieux", "(Il remonte.)\n\nDE FONTANET, furieux"],
  [136, "il'sent", "il sent"],
  [136, "mauvais !\n\nTO US, retenant", "mauvais !\n\nTOUS, retenant"],
  [139, "Gauthier", "Gautier"],
  [141, "ouverts.)\n\n* LA BARONNE, à Lucette.\n\nVoilà", "ouverts.)\n\nLA BARONNE, à Lucette.\n\nVoilà"],
  [141, "parler! je... un carton", "parler! (Elle porte le carton"],
  [143, "au-dessus de la chaise longue.\n\nLA BARONNE.\n\nSur cette table", "au-dessus de la chaise longue.)\n\nLA BARONNE.\n\nSur cette table"],
  [147, "pas long-temps au", "pas longtemps au"],
  [147, "MARCELINE, ! allant", "MARCELINE, allant"],
  [148, "stridet\nAh", "strident.\n\nAh"],
  [151, "chambre ! FLESS.\n\nLUCETTE", "chambre ! (Elle sort.)\n\nLUCETTE"],
  [153, "de connaitre", "de connaître"],
  [162, "m'a-vertir !\n\nVIVIANE", "m'avertir !\n\nVIVIANE"],
  [163, "embétant", "embêtant"],
  [163, "gène", "gêne"],
  [166, "trouve çà", "trouve ça"],
  [170, "Lentery !\n\nSAI RONNE", "Lentery !\n\nLA BARONNE"],
  [171, "daire", "notaire"],
  [171, "SAITRI", "MAITRE"],
  [172, "BOIS-D H 1967 ET.\n\nMais", "BOIS-D'ENGHIEN.\n\nMais"],
  [172, "Cheviotte ! (Il continue de causer avec Lucette.\n\nLA", "Cheviotte ! (Il continue de causer avec Lucette.)\n\nLA"],
  [175, "demande!\n\nTout", "demande!\n\n(Tout"],
  [175, "BARONNE. *\n\nEh", "BARONNE.\n\nEh"],
  [176, "\n\nPendant ce dialogue très rapide", "\n\n(Pendant ce dialogue très rapide"],
  [176, "LUCETTE, * prise", "LUCETTE, prise"],
  [178, "ENGHIEN, * quittant", "ENGHIEN, quittant"],
  [181, "Enghien...\n\n. DE", "Enghien...\n\nDE"],
  [184, "rouvre le veux", "rouvre les yeux"],
  [185, "Ah! misé-\nrable!\n\nBOIS", "Ah! misérable!\n\nBOIS"],
  [192, "puis redescendant. Si on vient", "puis redescendant.) Si on vient"],
  [193, "Et moimême je", "Et moi-même je"],
  [194, "Ah'! te", "Ah! te"],
  [195, "pas !... Elle", "pas !... (Elle"],
  [196, "donc!\n\nLa", "donc!\n\n(La"],
  [196, "MONDE*.\n\nOh", "MONDE.\n\nOh"],
  [200, "le mariage Brugno JEAN, avec humeur.", "le mariage Brugno\n\nJEAN, avec humeur."],
  [205, "Monsieur. (Il remonte pour sortir par le fond.\n\nBOIS", "Monsieur. (Il remonte pour sortir par le fond.)\n\nBOIS"],
  [205, "sur le palier et descend.\n\nSCÈNE III", "sur le palier et descend.)\n\nSCÈNE III"],
  [206, "BOIS D'ENGHIEN, du fond, la figure", "BOIS-D'ENGHIEN, du fond, la figure"],
  [210, "Tout'est", "Tout est"],
  [211, "pour ouvri", "pour ouvrir"],
  [211, "lui indiquant la porte du fond.)\n\nNon. Tenez", "lui indiquant la porte du fond.\n\nNon. Tenez"],
  [212, "ici?\n\nBOIS D", "ici?\n\nBOIS-D"],
  [213, "devant Bois-d'Enghien sans s'arrêter.)\n\n", "devant Bois-d'Enghien sans s'arrêter.\n\n"],
  [214, "ENGHIÈN", "ENGHIEN"],
  [217, "BGUZIN", "BOUZIN"],
  [226, "Dieu! quel-qu'un", "Dieu! quelqu'un"],
  [229, "Bueno ... c'est oune", "Bueno... c'est oune"],
  [233, "scândale", "scàndale"],
  [233, "vcus", "vous"],
  [235, "vous p'ie !\n\nBOIS", "vous prie !\n\nBOIS"],
  [236, "comprends!.. Ah", "comprends!..- Ah"],
  [236, "plous! (Il le regarde partir.\n\nSCÈNE", "plous! (Il le regarde partir.)\n\nSCÈNE"],
  [239, "dépéchons", "dépêchons"],
  [241, "je voustue!\n\nBOIS", "je vous tue!\n\nBOIS"],
  [243, "ENGHIEN. (I", "ENGHIEN. (1"],
  [243, "maison. Ils", "maison. (Ils"],
  [245, "vouis", "vous"],
  [247, "his sin-\nging lessons", "his singing lessons"],
  [248, "tu! tu! il", "tu! il"],
  [250, "gaiment", "gaîment"],
  [252, "Mille", "Mlle"],
];

/** The scenes of the play from the vendored source. */
export function sceneList(source) {
  const units = feydeauLines(pageErrata(source, ERRATA, ID), { id: ID, runIn: 0, verse: SPEC.verse });
  return feydeauScenes(units, SPEC).scenes;
}

export default {
  id: ID,
  title: "Un fil à la patte",
  englishTitle: "Cat Among the Pigeons",
  language: "fr",
  author: "Georges Feydeau",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1899",
  description:
    "Décidé à rompre avec la chanteuse Lucette Gautier pour épouser Viviane, la fille de la baronne Duverger, Bois-d'Enghien n'ose pas lui annoncer son mariage, que Bouzin, un clerc de notaire auteur de chansons, et le général Irrigua, amoureux jaloux de Lucette, menacent sans cesse de trahir, la comédie en trois actes de Feydeau.",
  caution: "ocr",
  // The lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: "Un fil à la patte",
      load: () => ocrSources(SOURCE, SHA256)[0],
      units: (source, helpers) => feydeauUnits(sceneList(source), helpers, ID),
    },
  ],
};
