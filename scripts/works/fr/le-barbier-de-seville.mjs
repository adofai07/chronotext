// Le Barbier de Séville, ou la Précaution inutile, Pierre-Augustin Caron de Beaumarchais (1732–1799): the comedy in
// four acts, first played at the Comédie-Française on 23 February 1775 and printed that year by Ruault, with the
// "Lettre modérée sur la chute et la critique du Barbier de Séville" before it. Its year: "1775".
//
// Printing: Théâtre complet de Beaumarchais, réimpression des éditions princeps, edited by G. d'Heylli and F. de
// Marescot, Paris, Académie des bibliophiles, 1869–1871, the volume with Le Barbier de Séville, which reprints Ruault's
// edition of 1775 in its spelling ("croyois", "momens", "tems", "Poëte", "siége") and its punctuation, pp. 1–164
// (the Lettre modérée, the list of characters and the four acts); the editors' introduction, the approbation, the
// variants and the appendices are not read.
//
// Scan: a copy scanned by Google for archive.org (thtrecompletdeb01beaugoog, the item's PDF, SHA-256
// 5b6ef5bcbad4aac76f6ff18a7704b04580c73ae096acd6abe8adefc75820bd03), PDF pages 91–254, read with Surya OCR by
// scripts/ocr/ocr.py (job le-barbier-de-seville in scripts/ocr/queue.json) and corrected by the French rules of
// scripts/ocr/correct.mjs. The corrected text and its page index are vendored as
// scripts/sources/le-barbier-de-seville/heylli-1869-ocr.zip, read with ocrSources (scripts/lib/sources/ocr.mjs) and
// pinned by its SHA-256 (SHA256 below).
//
// Witnesses of the same printing that the correction lined Surya's reading up with: archive.org's OCR of the same scan
// (thtrecompletdeb01beaugoog_djvu.txt, SHA-256 619e312aa64f8aeeb79754e26205049aa0942f9f30e79089d97c6caf4efecf83) and
// Project Gutenberg's ebook #36826, a transcription of this reprint (pg36826-images.html, SHA-256
// 8aa60014e609ba59b6c3a009d214d278894a9787a74baf065c8095eeea6fd298), read without its notes and their calls. The
// transcription was left out of the catalog for departing from the print (accents of today, "attiraient" for the
// print's "attiroient", BARTOLO for BARTHOLO in every heading), so it decides nothing alone: where it departs in the
// same way five times or more and archive.org's OCR reads as Surya does, Surya's reading stands. Of the 1,808 places
// where a witness read otherwise than Surya, the rules took 37, kept 1,358, set aside 24 note calls and left 389 to be
// read on the page images. Every one of the 389 was read on the scan, and what the print has is in ERRATA: the note
// calls of d'Heylli's notes and variants, which Surya read as ', *, " or a figure ("Tissot'", "BARTHOLO 1."); the
// lines of those notes it ran into the text ("1. Variante 4.", "1. Imbroglio."), with a word they cut in two at a page's
// foot ("con-" / "vient", "Demoi-" / "selles"); small capitals it misread ("Le Coute", "LE CONTE", "BAZILE3"); the
// "«" the print sets at the head of each line of a quotation ("vo« racité"), read as "a" or "-"; a "!" read as "l",
// "I" or "|"; the print's "ï", "â", "ç" and "ê" where Surya lost them ("naïve", "Moïse", "âpreté", "effaçant",
// "Êtes-vous"); hyphens lost where a line broke a word that keeps one ("moi-même", "trop-tôt", "long-tems"); words it
// misread ("encome", "coissoit", "Solder", "fortunel"); lines it lost (a "Il se frappe et......." quoted in the
// Lettre, "impose quelquefois."); and the song of the soldier in Acte III, scène IV, set again in its lines. Where the
// print has what Surya read (its "diner", "vite", "légere", "particulieres", "éphémere", "Prophête", "caractéres",
// "fit", "meritez", "Derriere", "sixieme", "Éleve", "sur"), nothing is changed. Each erratum is found exactly once, on
// its page, or the build throws.
//
// Measured after the errata, against the page images: ten runs of three passages drawn at random from the book as cut
// (passages 6–8, 34–36, 38–40, 46–48, 102–104 of the letter, 300–302, 337–339, 366–368, 458–460 and 594–596 of the
// play; 1,174 words), each found through the page index on its pages (PDF pp. 92–93, 96–97, 105, 156–157, 168–169,
// 177–178, 205–206 and 251) and read there word by word and mark by mark: no wrong word, accent or mark, against the
// bar of about 2 in 1,000.
//
// Layout, by BREAKS after the errata: where Surya broke a paragraph that the print runs on (a page break, a block its
// layout pass cut in two) or ran together the lines of a song, the break is set as the print sets it, by the
// transcription's paragraphs and lines where both readings line up there (38 places). Each is found exactly once.
// Speakers' names in small capitals that Surya read in lower case ("Rosine, surprise.", 77) are set in capitals, but
// for three lines of speech that read like one ("Figaro ne vient point."); a direction that names who acts ("ROSINE
// tombe dans les bras du Comte.") is read as a speaker's name with its direction, the speech after it being that
// speaker's, as the print gives it.
//
// Cleaning, by rule: the note calls left after a word or a speaker's name (" 1", " 4"; CALLS, counted), the dash Surya
// read as a hyphen standing alone ("Pièce? - Elle eût"; DASHES, counted) and a running head Surya ran into a speech
// ("LE BARBIER DE SÉVILLE."); the print's apostrophe set as ’; French spacing on every
// line (frenchSpacing in scripts/lib/french-spacing.mjs). The print's spelling, accents and capitals stay.
//
// Left out: the title lines, d'Heylli's notes and the two of Beaumarchais' own (Bartholo's dislike of drames, the
// Ariette sung "le premier jour"), which the print sets at the foot of the page with the editors', and their calls;
// the list of characters with their costumes; the title before the first act; the act and scene headings (their labels
// instead) and the cast line under each scene's heading; the lines that close an act ("FIN DU PREMIER ACTE."); and, as
// in the other plays of the catalog, the stage directions: those after a speaker's name ("FIGARO, à part.", "BARTHOLO
// sort de la maison et cherche."), those in parentheses ("(Il chante.)"), and those set as lines of their own (SPEC.drop:
// the settings of the acts, the airs and couplets the songs are sung to, "Sans chanter.", "En chantant.").
//
// Sections: "Lettre modérée", Beaumarchais' letter, as prose with the lines it quotes and its closing lines set
// apart; then one for each scene, labelled with the act and the scene as the print heads them: "Acte premier, scène
// première" to "Acte IV, scène dernière" (six, fifteen, fourteen and eight scenes).
//
// Passages: the letter grouped with groupBlocks (scripts/lib/sources/prose-verse.mjs), a guillemet it adds to close a
// quotation at a passage's end set at the end of the passage's last line (letterUnits); the scenes with groupPlayLines
// (ocrPlayUnits in le-jeu-de-l-amour-et-du-hasard.mjs), every line of verse on a line of its own, a paragraph of prose
// cut at its sentences into pieces about a line of the print long, with the seams speechSeams records.
//
// Caution: the words are the OCR's as corrected and settled on the scans, not a proofread text (`caution: "ocr"`).

import { fileURLToPath } from "node:url";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { ocrSources } from "../../lib/sources/ocr.mjs";
import { groupBlocks, proseBlock, verseBlock } from "../../lib/sources/prose-verse.mjs";
import { ROMAN, ocrPlayUnits, ocrScenes, pageErrata, playParagraphs } from "./le-jeu-de-l-amour-et-du-hasard.mjs";

const ID = "le-barbier-de-seville";
const SOURCE = fileURLToPath(new URL(`../../sources/${ID}/heylli-1869-ocr.zip`, import.meta.url));
export const SHA256 = "84decaf2864388749cb6493003fa69ba3c2a34bcc5ad618bb7c4a6f261046d4d";

/** The speakers, as the print names them in small capitals. */
export const SPEAKERS = ["LE COMTE", "FIGARO", "BARTHOLO", "ROSINE", "BAZILE", "LA JEUNESSE", "L’ÉVEILLÉ", "LE NOTAIRE", "L’ALCADE", "TOUS LES ACTEURS", "TOUS"];

/** The Lettre modérée's title, as the print sets it on five lines. */
const LETTER_TITLE = ["LETTRE MODÉRÉE", "SUR", "LA CHUTE ET LA CRITIQUE", "DU", "BARBIER DE SÉVILLE"];

export const SPEC = {
  id: ID,
  acts: [
    ["ACTE PREMIER.", "Acte premier"],
    ["ACTE II.", "Acte II"],
    ["ACTE III.", "Acte III"],
    ["ACTE IV.", "Acte IV"],
  ],
  scene: /^SCENE (?<number>PREMIERE|DERNIERE|[IVX]+)\.$/,
  sceneLabel: (act, n, last) => `${act}, scène ${last ? "dernière" : n === 1 ? "première" : ROMAN[n - 1]}`,
  first: "PREMIERE",
  last: "DERNIERE",
  scenes: [6, 15, 14, 8],
  names: SPEAKERS,
  // The monologues, which the print heads with the cast line alone ("BARTHOLO, seul et désolé.").
  sole: {
    "Acte premier, scène première": "LE COMTE",
    "Acte II, scène première": "ROSINE",
    "Acte II, scène III": "ROSINE",
    "Acte II, scène V": "BARTHOLO",
    "Acte II, scène IX": "FIGARO",
    "Acte III, scène première": "BARTHOLO",
    "Acte III, scène III": "LE COMTE",
    "Acte III, scène XIV": "BARTHOLO",
    "Acte IV, scène II": "ROSINE",
    "Acte IV, scène IV": "ROSINE",
  },
  keepLines: true,
  smallCaps: 77,
  notNames: ["Figaro va venir nous aider.", "Figaro ne vient point.", "Rosine, écoutez-moi."],
  ends: /^FIN DU .*ACTE\.$/,
  directions: 115,
  drop: [
    ["Le Théâtre représente une rue de Séville, où toutes les croisées sont grillées.", 1],
    ["Le Théâtre représente l’appartement de Rosine. La croisée dans le fond du Théâtre est fermée par une jalousie grillée.", 1],
    ["(Elle prend la lettre, qu’elle cache dans la petite poche de son tablier.", 1],
    ["Pendant l’Entracte, le Théâtre s’obscurcit; on entend un bruit d’orage, et l’Orchestre joue celui qui est gravé dans le Recueil de la Musique du Barbier.", 1],
    ["Le Théâtre est obscur.", 1],
    ["FIGARO allume toutes les bougies qui sont sur la table.", 1],
    ["PREMIER COUPLET .", 1],
    ["DEUXIÈME COUPLET.", 1],
    ["TROISIÈME COUPLET.", 1],
    ["AIR du Maître en droit.", 1],
    ["AIR : Vive le vin.", 1],
    ["MÊME Air.", 1],
    ["PETITE REPRISE.", 1],
    ["Sans chanter.", 1],
    ["En chantant.", 1],
  ],
};

/** [page, as the vendored text has it, as the page prints it]: see the header. */
export const ERRATA = [
  [91, "CRITIQUE\n\nDΙ.\n\nBARBIER DE", "CRITIQUE\n\nDU\n\nBARBIER DE"],
  [91, "MONSIEUR.\n\ni l'honneur", "MONSIEUR,\n\nJ'ai l'honneur"],
  [91, "content 🚧 de", "content de"],
  [91, "Tissot'\n\nsur", "Tissot sur"],
  [92, "Bouillon' avec", "Bouillon avec"],
  [93, "de Moise y", "de Moïse y"],
  [93, "Drames', productions", "Drames, productions"],
  [93, "au Théatre une", "au Théâtre une"],
  [94, "Mémoires', que", "Mémoires, que"],
  [94, "oreille d'un Opéra , dont les", "oreille d'un Opéra, dont les"],
  [94, "bonne-foi naive avec", "bonne-foi naïve avec"],
  [94, "plus naif encore", "plus naïf encore"],
  [94, "est a bien", "est bien"],
  [95, "que a lorsqu'on", "que lorsqu'on"],
  [95, "restera - plus", "restera plus"],
  [95, "sa vo« racité. »\n\nPuisqu'en", "sa voracité. »\n\nPuisqu'en"],
  [95, "principes audessous de", "principes au-dessous de"],
  [95, "ces Mossieurs ayant", "ces Messieurs ayant"],
  [97, "première représenta-tion des", "première représentation des"],
  [97, "Théâtre : Nous", "Théâtre? Nous"],
  [98, "autre effacant cette", "autre effaçant cette"],
  [98, "Plaideurs.... qui", "Plaideurs..... qui"],
  [98, "ses jeuxmon esprit", "ses jeux mon esprit"],
  [99, "d'Imbroille', il", "d'Imbroille, il"],
  [99, "intrigans.\n\n1. Imbroglio.\n\nAu", "intrigans.\n\nAu"],
  [100, "dramique', imagine-t-on", "dramique, imagine-t-on"],
  [100, "qui coissoit le", "qui coiffoit le"],
  [100, "Barbier. et", "Barbier, et"],
  [100, "transport : a Mon", "transport : « Mon"],
  [100, "crime.\nIl", "crime,\nIl"],
  [101, "crime,\n\nQuel", "crime,\nIl se frappe et........\n\nQuel"],
  [101, "leçon...\n\n. . . . Devient", "leçon...\n\n..... Devient"],
  [102, "depuis longtems l'honneur", "depuis long-tems\nl'honneur"],
  [102, "devenu moimême. Son", "devenu moi-même. Son"],
  [102, "selon vousmême, épousoit", "selon vous-même,\népousoit"],
  [102, "falloit '. » Va-t-on", "falloit. » Va-t-on"],
  [103, "pas ren« contré M", "pas rencontré M"],
  [103, " mauvais Poete, hardi", " mauvais Poëte, hardi"],
  [103, "fringueneur' de", "fringueneur de"],
  [103, "Phlébotôme * et", "Phlébotôme et"],
  [104, "à s'aliarmer, ce", "à s'allarmer, ce"],
  [105, "Le naif Barbier", "Le naïf Barbier"],
  [106, "pas roir expirer", "pas voir expirer"],
  [106, "enfant épousat le", "enfant épousât le"],
  [106, "fille mai élevée", "fille mal élevée"],
  [106, "Espagnoles.\n\nEhl qui sait ", "Espagnoles.\n\nEh! qui sait "],
  [107, " le 3c, le", " le 3e, le"],
  [108, "ce 4º Acte", "ce 4e Acte"],
  [108, " l'apreté du", " l'âpreté du"],
  [108, " s'égayat sur", " s'égayât sur"],
  [109, "en vit d'autant", "en rit d'autant"],
  [109, "Médecins « Monsieur", "Médecins. «Monsieur"],
  [109, "Monsieur, reprisje avec", "Monsieur, repris-je avec"],
  [110, "au 25° Couplet,", "au 25e Couplet,"],
  [110, "le 26° amende ", "le 26e amende "],
  [111, " poitrine que j'ai « traitées cet Automne, un", " poitrine que j'ai traitées cet Automne, un"],
  [111, "moi, j'ai prêté mes « secours à plus de ", "moi, j'ai prêté mes secours à plus de "],
  [111, "; hélas! je n'en ai pu sauver « qu'un seul. » Tel", "; hélas! je n'en ai pu sauver qu'un seul. » Tel"],
  [112, "répéter? N'es- tu pas assez ", "répéter? N'es-tu pas assez "],
  [113, "Le Poête se", "Le Poëte se"],
  [113, "Vestris' ou", "Vestris ou"],
  [113, "d'Auberval' engager", "d'Auberval engager"],
  [114, "mon siège et", "mon siége et"],
  [114, " une grace, une", " une grâce, une"],
  [114, "efforts. les", "efforts les"],
  [115, "L'AUTEUR.\n\nPERSONN AGES.\n\n(Les", "L'AUTEUR.\n\nPERSONNAGES.\n\n(Les"],
  [117, "Au 2º Acte", "Au 2e Acte"],
  [117, "Au 3º habillé", "Au 3e habillé"],
  [117, "Au 4º Acte", "Au 4e Acte"],
  [117, "FIGARO!, Barbier", "FIGARO, Barbier"],
  [117, "\nDON BAZILE3, Organiste", "\nDON BAZILE, Organiste"],
  [119, "PREMIERE.\n\nLe Coute, seul, en ", "PREMIERE.\n\nLE COMTE, seul, en "],
  [119, "arriver troptôt que", "arriver trop-tôt que"],
  [120, "d'Isabelle'. - Pourquoi", "d'Isabelle. — Pourquoi"],
  [120, "bientôt.\n\nJusques-là , ceci ne va", "bientôt.\n\nJusques-là, ceci ne va"],
  [121, "brillant', de", "brillant, de"],
  [121, " n'est pas ca... Il", " n'est pas ça... Il"],
  [121, "antithèse:\n\n٠.\n\nSi", "antithèse:\n\nSi"],
  [121, "serviteur.\n\n٤.\nFort", "serviteur.\n\nFort"],
  [121, "cœur;\n1. Variante 4.\nSi", "cœur;\nSi"],
  [122, "accompagnemens' là-dessous", "accompagnemens là-dessous"],
  [122, " verrons encome, Messieurs", " verrons encore, Messieurs"],
  [122, "cet Abbélà quelque", "cet Abbé-là quelque"],
  [122, "Monseigneur.\n\n1. Variante 5.\nLE CONTE.\n\nMaraud", "Monseigneur.\n\nLE COMTE.\n\nMaraud"],
  [123, "autrefois recommande dans", "autrefois recommandé dans"],
  [123, "pas', à", "pas, à"],
  [123, "hommes\n\nVariante 6.\n\nqui", "hommes qui"],
  [124, "FIGARO'.\n\nLe", "FIGARO.\n\nLe"],
  [126, "Domestique', votre", "Domestique, votre"],
  [126, "suite *.\n\nLe", "suite.\n\nLe"],
  [127, "..\n\nLE CONTE.\n\nAh! ", "..\n\nLE COMTE.\n\nAh! "],
  [127, "rassembler... .\n\nLE", "rassembler...\n\nLE"],
  [127, "\n\nLE CONTE.\n\nTu", "\n\nLE COMTE.\n\nTu"],
  [128, "loups*, toujours", "loups, toujours"],
  [128, "Maringouins*, les", "Maringouins, les"],
  [128, "Feuillistes*, les", "Feuillistes, les"],
  [128, "fin*, convaincu", "fin, convaincu"],
  [129, "COMTE'.\n\nQui", "COMTE.\n\nQui"],
  [129, "cachent.)\n1. Variante 17.\n\nSCENE", "cachent.)\n\nSCENE"],
  [130, "genre'\n\nROSINE", "genre!\n\nROSINE"],
  [131, "drames'.\n\nRosine", "drames.\n\nRosine"],
  [131, "rentre.)\n\nBartholo sort de ", "rentre.)\n\nBARTHOLO sort de "],
  [131, "rien.\n\n1. Variante 18.\n\nROSINE", "rien.\n\nROSINE"],
  [132, "BARTHOLO'.\n\nVous", "BARTHOLO.\n\nVous"],
  [132, "clé.)\n\n1. Variante 19.\n\nSCENE", "clé.)\n\nSCENE"],
  [133, "renfermé '. C'est", "renfermé. C'est"],
  [133, "indifféremment sur l'air connu « de ces couplets quelque", "indifféremment sur l'air connu de ces couplets quelque"],
  [133, "qui m'apprenne enfin le « nom, l'état et", "qui m'apprenne enfin le nom, l'état et"],
  [133, "qui paroît s'attacher « si obstinément à", "qui paroît s'attacher si obstinément à"],
  [133, "FIGARO*, contrefaisant", "FIGARO, contrefaisant"],
  [133, " ah! O ", " ah! ah! O "],
  [133, "Rosine*!\n\nFIGARO", "Rosine!\n\nFIGARO"],
  [134, "etc.... '.\n\nLE", "etc.....\n\nLE"],
  [134, "FIGARO\".\n\nJoli", "FIGARO.\n\nJoli"],
  [135, "Nuls.\n\n1. Variante 25.\nLE", "Nuls.\n\nLE"],
  [136, "particulier : chefd'œuvre", "particulier : chef-d'œuvre"],
  [136, "COMTE'.\n\nTu", "COMTE.\n\nTu"],
  [137, "moi '? Pussiez-vous", "moi ? Pussiez-vous"],
  [137, "place!\n\n1. Variante 28.\nLE", "place!\n\nLE"],
  [138, "\nFIGARO, révant.\n\nJe", "\nFIGARO, rêvant.\n\nJe"],
  [139, "lui.\n\n1. Variante 29.\n\nLE", "lui.\n\nLE"],
  [140, "oui, moil Nous serons", "oui, moi! Nous serons"],
  [140, "moi '! (Prenant", "moi ! (Prenant"],
  [140, "s'ouvre *.\n\nFIGARO", "s'ouvre.\n\nFIGARO"],
  [141, ". Éloignons-nous jusqu' à ce qu'il soit parti.\n\nSCENE", ". Éloignons-nous jusqu'à ce qu'il soit parti.\n\nSCENE"],
  [141, "qui ne vient · pas! Il", "qui ne vient pas! Il"],
  [141, "\n\nLE CONTE.\n\nQu'ai-je", "\n\nLE COMTE.\n\nQu'ai-je"],
  [141, "Rosine 'en", "Rosine en"],
  [141, "secret!\n\n1. Variante 32.\n\nFIGARO", "secret!\n\nFIGARO"],
  [142, "friponneau besoineux , à genoux ", "friponneau besoineux, à genoux "],
  [142, "c'est-àdire chantez", "c'est-à-dire chantez"],
  [142, "\n\nLE CONTE.\n\nPuisque", "\n\nLE COMTE.\n\nPuisque"],
  [143, "balcon.)\n\nLE Comte chante en se promenant et s'accompagnant ", "balcon.)\n\nLE COMTE chante en se promenant et s'accompagnant "],
  [144, "d'un simple Bachelier ;\nQue", "d'un simple Bâchelier ;\nQue"],
  [144, "COMTE.\n\nTROISIÈMB COUPLET.\n", "COMTE.\n\nTROISIÈME COUPLET.\n"],
  [144, "mes plaisira à", "mes plaisirs à"],
  [145, "chante.\nAin du ", "chante.\nAIR du "],
  [145, "d'y manquer.\n1. Variante 37.\n\nLE BARBIER DE SÉVILLE.\n58\n\nLE ", "d'y manquer.\n\nLE "],
  [146, "ici', où", "ici, où"],
  [147, "s'enfuit.)\n\nPIN DU PREMIER ", "s'enfuit.)\n\nFIN DU PREMIER "],
  [148, "parler longtemps au", "parler long-temps au"],
  [149, "surprise.\n\nAhl Monsieur Figaro,", "surprise.\n\nAh! Monsieur Figaro,"],
  [150, "injuste '! Et", "injuste ! Et"],
  [150, "curiosité...\n\n1. Variante 39.\n\nFIGARO", "curiosité...\n\nFIGARO"],
  [151, "infiniment.... dites", "infiniment..... dites"],
  [151, "donc ' .....\n\nFIGARO", "donc.....\n\nFIGARO"],
  [151, "nommée?\n\n1. Variante 40.\n\nRosine", "nommée?\n\nRosine"],
  [152, "demain.\n\n1. Variante 41.\n\nROSINE", "demain.\n\nROSINE"],
  [154, "soi. Tudieu l l'Amour a", "soi. Tudieu ! l'Amour a"],
  [154, "entendez-vous'? Je", "entendez-vous? Je"],
  [154, "enfiévré * de", "enfiévré de"],
  [155, "dehors... '. Que", "dehors.... Que"],
  [155, "ROSINE.\n\nBartholo, en ", "ROSINE.\n\nBARTHOLO, en "],
  [155, "main *. Il", "main. Il"],
  [155, "à l'Eveillé, un\n\n1. Variante 43. - Variante 44.\n\nsternutatoire à", "à l'Eveillé, un sternutatoire à"],
  [157, "part '.\n\nOh", "part.\n\nOh"],
  [157, "mal*... Ce", "mal... Ce"],
  [158, "dépit'!\n\n(Elle", "dépit!\n\n(Elle"],
  [158, "sort.) 1. Variante 48.\n\nSCENE", "sort.)\n\nSCENE"],
  [159, "\nL'Éveille arrive", "\nL'ÉVEILLÉ arrive"],
  [160, "douloir ' dans", "douloir dans"],
  [160, "Jeunesse *? Droguer", "Jeunesse ? Droguer"],
  [161, " me dites pas que ce\n\nBarbier ...\n\nL'ÉVEILLE, continuant", " me dites pas que ce\n\nBarbier...\n\nL'ÉVEILLÉ, continuant"],
  [161, "ah...\n\nBARTHOLO 1.\n\nJe", "ah...\n\nBARTHOLO.\n\nJe"],
  [161, "justice?\n\nBARTHOLO 1.\n\nDe", "justice?\n\nBARTHOLO.\n\nDe"],
  [164, "BAZILE'.\n\nLa", "BAZILE.\n\nLa"],
  [165, "Pupille.\n\n1. Variante 54.\n\nBARTHOLO.\n\nFiez-vous-en", "Pupille.\n\nBARTHOLO.\n\nFiez-vous-en"],
  [167, "Mais savezvous que", "Mais savez-vous que"],
  [168, "ROSINE.\n\n۰\n\nCela", "ROSINE.\n\nCela"],
  [169, "droite'.\n\nMoi", "droite.\n\nMoi"],
  [169, "homme!\n\n1. Variante 55.\n\nBARTHOLO, lui", "homme!\n\nBARTHOLO, lui"],
  [171, "Rosine', à", "Rosine, à"],
  [171, "enfant, ) il", "enfant, il"],
  [171, "vous.\n\n1. Variante 56,\n\nSCENE", "vous.\n\nSCENE"],
  [172, "ROSINE.\n\nLe Conte, en uniforme de", "ROSINE.\n\nLE COMTE, en uniforme de"],
  [172, "papier.) ' Prenez", "papier.) Prenez"],
  [172, "vin.\n\n1. Variante 57.\n\nROSINE", "vin.\n\nROSINE"],
  [173, "en\n\nBARTHOLO.\n\nRentrez", "en impose quelquefois.\n\nBARTHOLO.\n\nRentrez"],
  [174, "algonquin 1 ...\n\nBARTHOLO.\n\nQu'est-ce", "algonquin...\n\nBARTHOLO.\n\nQu'est-ce"],
  [174, "dire! Étes-vous ici", "dire! Êtes-vous ici"],
  [174, "COMTE. .\n\nDéloger", "COMTE.\n\nDéloger"],
  [174, "un confrère.\n\n1. Variante 38.\n\nBARTHOLO 1.\n\nOser", "un confrère.\n\nBARTHOLO.\n\nOser"],
  [175, "COMTE.\n\nAin: Vive le vin.,\nSans chanter. Non, Docteur, je ne prétends pas Que notre art obtienne le pas Sur Hypocrate et sa brigade.\nEn chantant. Votre savoir, mon camarade, Est d'un succès plus général; Car, s'il n'emporte point le mal, Il emporte au moins le malade.\nC'est-il poli,", "COMTE.\n\nAIR : Vive le vin.\n\nSans chanter.\n\nNon, Docteur, je ne prétends pas\n\nQue notre art obtienne le pas\n\nSur Hypocrate et sa brigade.\n\nEn chantant.\n\nVotre savoir, mon camarade,\n\nEst d'un succès plus général :\n\nCar, s'il n'emporte point le mal,\n\nIl emporte au moins le malade.\n\nC'est-il poli,"],
  [175, "bévues *.\n\nBARTHOLO", "bévues.\n\nBARTHOLO"],
  [176, "Docteur ', pour", "Docteur, pour"],
  [176, "dit 1.\n\nBARTHOLO.\nQui", "dit.\n\nBARTHOLO.\nQui"],
  [177, "jolie'... enfin", "jolie... enfin"],
  [178, "\n\nLE CONTE.\n\nPas", "\n\nLE COMTE.\n\nPas"],
  [178, "Bartholo recevra, nour« rira, hébergera", "Bartholo recevra, nourrira, hébergera"],
  [178, "l'Éco« lier, Cavalier", "l'Écolier, Cavalier"],
  [179, "que', depuis", "que, depuis"],
  [179, "temps 1!\n\nBARTHOLO.\n\nAh", "temps!\n\nBARTHOLO.\n\nAh"],
  [179, "\nLE Coute, pendant", "\nLE COMTE, pendant"],
  [180, "SÉVILLE.\n\nQ2\n\nLE", "SÉVILLE.\n\nLE"],
  [180, "vous'.\n\nBARTHOLO", "vous.\n\nBARTHOLO"],
  [180, "qui nous ont été « rendus.... »\n\nLE Coute donne", "qui nous ont été rendus..... »\n\nLE COMTE donne"],
  [180, "verbiage?\n\nBARTHOLO 1.\n\nSavez-vous", "verbiage?\n\nBARTHOLO.\n\nSavez-vous"],
  [181, "Ah | ah | ...\n\nLE", "Ah ! ah !...\n\nLE"],
  [181, "Ne voilàt-il", "Ne voilà-t-il"],
  [181, "poche :?\n\nBARTHOLO", "poche ?\n\nBARTHOLO"],
  [182, "Ah I je", "Ah ! je"],
  [182, " Monsieur le Solder.\n\n(Elle", " Monsieur le Soldat.\n\n(Elle"],
  [182, "tablier 1.\n\nBARTHOLO.\nSortez-vous", "tablier.\n\nBARTHOLO.\nSortez-vous"],
  [182, "Dissimulons.\n\n1. Variante 72.\n\nROSINE", "Dissimulons.\n\nROSINE"],
  [184, "Monsieur? Estce encore", "Monsieur? Est-ce encore"],
  [184, "me déplait excessivement", "me déplaît excessivement"],
  [185, "BARTHOLO\n\nDe", "BARTHOLO.\n\nDe"],
  [185, "quelqu'amant l mais", "quelqu'amant ! mais"],
  [186, "fort '.\n\nt. Variante 73.\nROSINE", "fort.\n\nROSINE"],
  [187, "meurs.\n\n1 Variante 74.\n\nBARTHOLO, à", "meurs.\n\nBARTHOLO, à"],
  [188, "renversée. .\n\nInfortunée", "renversée.\n\nInfortunée"],
  [188, "Rosine!\n\nBARTHOLO 1.\n\nL'usage", "Rosine!\n\nBARTHOLO.\n\nL'usage"],
  [188, "Ah!...\n\n1. Variante 75.\n\nBARTHOLO.\n\nEh", "Ah!...\n\nBARTHOLO.\n\nEh"],
  [189, "bien '!\n\nBARTHOLO", "bien!\n\nBARTHOLO"],
  [189, "laissez-moi.\n\nBARTHOLO 1.\n\nJe", "laissez-moi.\n\nBARTHOLO.\n\nJe"],
  [190, "retire.\n\n١ A", "retire.\n\nA"],
  [191, "échapper '. En", "échapper. En"],
  [191, "l'innocence même.\n\n1. Variante 78.\n\nACTE III.\n\nSCENE", "l'innocence même.\n\nACTE III.\n\nSCENE"],
  [192, "seul .. . (On", "seul... (On"],
  [192, "céans l\n\nBARTHOLO, brusquement", "céans !\n\nBARTHOLO, brusquement"],
  [193, "\n\nLE CONTE.\n\nMonsieur", "\n\nLE COMTE.\n\nMonsieur"],
  [193, "de Précepteur.\n\nLE CONTE.\n\n... Éleve", "de Précepteur.\n\nLE COMTE.\n\n... Éleve"],
  [194, "COMTE ', embarrassé", "COMTE, embarrassé"],
  [194, "prie.\n\n1. Variante 70.\n\nLE", "prie.\n\nLE"],
  [195, "la \" maniere", "la maniere"],
  [196, "Il ya ouvrir", "Il va ouvrir"],
  [197, "\n\nLE CONTE.\n\nSans", "\n\nLE COMTE.\n\nSans"],
  [197, "demain *. Alors", "demain. Alors"],
  [197, "résistera.\n\nLE Comte veut reprendre la lettre, Bartholo ", "résistera.\n\nLE COMTE veut reprendre la lettre, Bartholo "],
  [197, "calomnie I mon", "calomnie ! mon"],
  [197, "LE Coute réprime", "LE COMTE réprime"],
  [197, "reste...\n\nBARTHOLO 1.\n\nJe", "reste...\n\nBARTHOLO.\n\nJe"],
  [199, "seul '.\n\nMe", "seul.\n\nMe"],
  [199, "ciel I on", "ciel ! on"],
  [199, "Écoutons.... Elle", "Écoutons..... Elle"],
  [199, "Musique.\n\n1. Variante 84.\n\nBARTHOLO.\n\nÉcoute-donc", "Musique.\n\nBARTHOLO.\n\nÉcoute-donc"],
  [200, "Alonzo '?\n\nROSINE", "Alonzo?\n\nROSINE"],
  [200, "Ah l...\n\nLE", "Ah !...\n\nLE"],
  [200, "horrible.\n\n1. Variante 85.\n\nLE CONTE.\n\nJe", "horrible.\n\nLE COMTE.\n\nJe"],
  [201, "BARTHOLO'.\n\nUn siège, un siège. Et", "BARTHOLO.\n\nUn siége, un siége. Et"],
  [201, "BARTHOLO* apporte", "BARTHOLO apporte"],
  [203, "Rosine', au", "Rosine, au"],
  [203, "\nLE Coute, prenant", "\nLE COMTE, prenant"],
  [203, "sentez-vous l'application?\n\n1 Variante 88.\n\nBARTHOLO.\n\nParbleul (Il ", "sentez-vous l'application?\n\nBARTHOLO.\n\nParbleu! (Il "],
  [204, "Bergère.\n\nMêne Air.\n", "Bergère.\n\nMÊME Air.\n"],
  [205, "retraite,\n\nLindor la guette; ٠ Elle s'avance;\nLindor s'élance", "retraite,\n\nLindor la guette;\nElle s'avance;\nLindor s'élance"],
  [206, "s'aime.\nLa", "s'aime,\nLa"],
  [206, "même,\n\n(En", "même.\n\n(En"],
  [206, "\nBARTHOLO, baillant.\n\nMoi", "\nBARTHOLO, bâillant.\n\nMoi"],
  [206, "toupille', et", "toupille, et"],
  [206, "\n\nLE CONTE.\n\nFilons", "\n\nLE COMTE.\n\nFilons"],
  [207, " a, et ", " a, a, et "],
  [208, "Figaro.)' Ah", "Figaro.) Ah"],
  [208, " l'æil inquiet", " l'œil inquiet"],
  [211, "faites là", "faites-là"],
  [213, "BARTHOLO:\n\nMe", "BARTHOLO.\n\nMe"],
  [213, "jour '?\n\nBARTHOLO", "jour?\n\nBARTHOLO"],
  [213, " prend médecine de-\n\n1. Variante 91.\n\nmain matin; j'en", " prend médecine demain matin; j'en"],
  [214, "Monsieur passet-il", "Monsieur passe-t-il"],
  [214, "mais.... qui", "mais..... qui"],
  [214, "dédain'.\n\nVous", "dédain.\n\nVous"],
  [214, "d'ici l (Haut", "d'ici ! (Haut"],
  [214, "dehors.\n\n1. Variante 92.\n\nBartholo détache", "dehors.\n\nBARTHOLO détache"],
  [218, "X'.\n\nROSINE", "X.\n\nROSINE"],
  [218, "trompé*; tout", "trompé; tout"],
  [220, "ah'!\n\n1. Variante 95.\nBARTHOLO, haut", "ah!\n\nBARTHOLO, haut"],
  [222, "Bazile'.) Mais", "Bazile.) Mais"],
  [222, "pas\n\nLE Conte lui", "pas.\n\nLE COMTE lui"],
  [222, "êtes?\n\n1. Variante 96.\n\nFIGARO", "êtes?\n\nFIGARO"],
  [223, "COMTE'.\n\nAllez", "COMTE.\n\nAllez"],
  [223, "étonnement\nQue", "étonnement.\n\nQue"],
  [223, "coucher?\n\nTous les Acteurs ensemble.\n\nEhl sans ", "coucher?\n\nTOUS LES ACTEURS ensemble.\n\nEh! sans "],
  [223, "de\n\n1. Variante 97.\n\nme", "de me"],
  [224, "Bazile l je", "Bazile ! je"],
  [224, "très-bonne-heure '.\n\nFIGARO", "très-bonne-heure.\n\nFIGARO"],
  [224, "riant.)\n1. Variante 98.\n\nSCENE", "riant.)\n\nSCENE"],
  [226, "fort?\n\nBartholo prend la", "fort?\n\nBARTHOLO prend la"],
  [227, ".\nPerfide Alonzo1!\n\nLE", ".\nPerfide Alonzo!\n\nLE"],
  [227, "vieux\n\n1. Variante 99.\n\njaloux", "vieux jaloux"],
  [228, "\n\nLE CONTE.\n\nEn", "\n\nLE COMTE.\n\nEn"],
  [233, "d'elle.\n\nt\n\nBAZILE", "d'elle.\n\nBAZILE"],
  [235, "trompée'! Quel", "trompée! Quel"],
  [235, "Rentrons*.\n\nSCENE", "Rentrons.\n\nSCENE"],
  [236, "grâce '.\n\n1 Variante 103.\n\nROSINE", "grâce.\n\nROSINE"],
  [237, "L'inexŀ périence, Rosine", "L'inexpérience, Rosine"],
  [238, "vous'.\n\n1. Variante 103.\n\nBARTHOLO.\n\nEh", "vous.\n\nBARTHOLO.\n\nEh"],
  [239, "vengeance'. Monte", "vengeance. Monte"],
  [239, "sort.)\n1. Variante 104.\n\nSCENE", "sort.)\n\nSCENE"],
  [240, "noble | air", "noble ! air"],
  [240, "tendre '!.. et", "tendre!.. et"],
  [241, "bonne fortunel Monseigneur,", "bonne fortune! Monseigneur,"],
  [241, "crainte.\n\nLe Conte regarde dans l'obscurité", "crainte.\n\nLE COMTE regarde dans l'obscurité"],
  [242, "cruelles'. Au", "cruelles. Au"],
  [242, "inquiétude 1... Mademoiselle, il ne me\n\nvient point d'abuser ", "inquiétude !... Mademoiselle, il ne me convient point d'abuser "],
  [243, "moi'; j'attendois", "moi; j'attendois"],
  [244, "FIGARO'.\n\nMonseigneur", "FIGARO.\n\nMonseigneur"],
  [244, "Monseigneur I que", "Monseigneur ! que"],
  [244, "Ah!...\n\n1. Variante 109.\n\nLE", "Ah!...\n\nLE"],
  [245, "Lindor!... Ah", "Lindor!.... Ah"],
  [245, " de hair, quand", " de haïr, quand"],
  [246, "fermeté.\n\n' Rosine", "fermeté.\n\nRosine"],
  [246, "femme '. J'aurai", "femme. J'aurai"],
  [247, "part'.\n\nSi", "part.\n\nSi"],
  [247, "aussi. Les Demoi-\n\n1. Variante 111.\n\nselles apparemment ", "aussi. Les Demoiselles apparemment "],
  [248, "bourse'.\n\nIl", "bourse.\n\nIl"],
  [248, "signe*.)\n\nSCENE", "signe.)\n\nSCENE"],
  [249, "PRÉCÉDENS.\n\nBartholo voit le", "PRÉCÉDENS.\n\nBARTHOLO voit le"],
  [249, "gorge'.\n\nRosine", "gorge.\n\nRosine"],
  [249, "pas ??\n\nL'Alcade", "pas ?\n\nL'Alcade"],
  [250, "ROSINE'.\n\nIl", "ROSINE.\n\nIl"],
  [250, "suis.\n\n1. Variante 116.\n\nBAZILE", "suis.\n\nBAZILE"],
  [251, "perdue', en", "perdue, en"],
  [251, "de s'émanciper.\n\n1. Variante 117.\n\nBARTHOLO 1.\n\nQui", "de s'émanciper.\n\nBARTHOLO.\n\nQui"],
  [252, "disputer*?\n\nBARTHOLO", "disputer?\n\nBARTHOLO"],
  [252, "amené vousmême, la", "amené vous-même, la"],
  [252, "compte.\n\nLE CONTE.\n\nAh! ", "compte.\n\nLE COMTE.\n\nAh! "],
  [253, "famille'.\n\nLE", "famille.\n\nLE"],
  [253, "qu'une 1.\n\nBARTHOLO, se", "qu'une.\n\nBARTHOLO,se"],
];

/** [as read, as the print breaks it]: the line and paragraph breaks set as the print sets them (see the header). */
export const BREAKS = [
  ["glissois\n\nsur", "glissois sur"],
  ["homme\n\na", "homme a"],
  ["long-tems\nl'honneur", "long-tems l'honneur"],
  ["vous-même,\népousoit", "vous-même, épousoit"],
  ["costume\n\nEspagnol.)", "costume Espagnol.)"],
  ["rabattu.\n\nIl", "rabattu. Il"],
  ["promene.\n\nAyons", "promene. Ayons"],
  ["au\n\nPalais", "au Palais"],
  ["sauvez-vous. (Le", "sauvez-vous.\n(Le"],
  ["mon\n\n«", "mon «"],
  ["Madrid,\n\npour", "Madrid, pour"],
  ["voir!\n\nConçois-tu", "voir! Conçois-tu"],
  ["pas\nd'ici,", "pas d'ici,"],
  ["en\nl'air,", "en l'air,"],
  ["parent.\n\nEt", "parent. Et"],
  ["ce\n\nBarbier...", "ce Barbier..."],
  [":\n\nvous", ": vous"],
  ["lire,\n\nDocteur...", "lire, Docteur..."],
  ["place. Ah!", "place.\nAh!"],
  ["nous. LE", "nous.\nLE"],
  ["mal. Ah!", "mal.\nAh!"],
  ["main.\n\nSi", "main. Si"],
  ["d'amitié.\n\nVous", "d'amitié. Vous"],
  ["»\n\nAh!", "» Ah!"],
  ["faire?\n\nIl", "faire? Il"],
  ["ne\n\nfaut", "ne faut"],
  ["pupitre. Est-ce", "pupitre.\nEst-ce"],
  ["BARTHOLO,\n\nLE", "BARTHOLO, LE"],
  ["Barbier;\n\navancez,", "Barbier; avancez,"],
  ["la\n\nJeunesse;", "la Jeunesse;"],
  ["clé!\n\nL'habile", "clé! L'habile"],
  ["main. Oui", "main.\nOui"],
  ["gagne.\n\nAllez", "gagne. Allez"],
  ["Loix. (Rosine", "Loix.\n(Rosine"],
  ["année.\n\nJe", "année. Je"],
  ["frayeur. Ah", "frayeur.\nAh"],
  ["poids... (Il", "poids...\n(Il"],
  ["calculez,\n\nDocteur,", "calculez, Docteur,"],
];

/** The note calls left after a word or a name: a figure from 1 to 4 standing alone before a mark, a space or a line's end. */
const CALL = /(?<=[\p{L}.!?…»)]) ?[1-4](?=[.,;:!?)»]|\s|$)/gmu;
/** How many: see the header. */
const CALLS = 23;
/** The dash of a dialogue or an aside, which Surya reads as a hyphen standing alone ("Pièce? - Elle eût"): how many. */
const DASHES = 19;

/** The text with its errata and breaks, the letter and the play apart (the list of characters and the title between them left out). */
export function cleanText(source) {
  let text = pageErrata(source, ERRATA, ID);
  for (const [wrong, right] of BREAKS) {
    if (text.split(wrong).length !== 2) throw new Error(`${ID}: the break ${JSON.stringify(wrong)} is not found exactly once`);
    text = text.replace(wrong, () => right);
  }
  const cast = text.indexOf("\n\nPERSONNAGES.\n\n");
  const play = text.indexOf("\n\nACTE PREMIER.\n\n");
  if (cast < 0 || play < cast) throw new Error(`${ID}: no list of characters before the first act`);
  let calls = 0;
  const uncall = (part) =>
    part.replace(CALL, () => {
      calls++;
      return "";
    });
  const letter = uncall(text.slice(0, cast));
  let acts = uncall(text.slice(play + 2));
  const heads = acts.split("\nLE BARBIER DE SÉVILLE.\n").length - 1;
  if (heads !== 1) throw new Error(`${ID}: ${heads} running heads in a speech, not 1`);
  acts = acts.replace("\nLE BARBIER DE SÉVILLE.\n", "\n");
  if (calls !== CALLS) throw new Error(`${ID}: ${calls} note calls, not ${CALLS}`);
  let dashes = 0;
  const dash = (part) =>
    part.replace(/(?<=^|\s|[«(])-(?=\s)/gm, () => {
      dashes++;
      return "—";
    });
  const out = { letter: dash(letter), acts: dash(acts) };
  if (dashes !== DASHES) throw new Error(`${ID}: ${dashes} hyphens read for a dash, not ${DASHES}`);
  return out;
}

/** The letter's blocks: its paragraphs as prose, a paragraph of several lines (lines it quotes, its closing) as verse. */
export function letterBlocks(letter) {
  const paragraphs = letter
    .replace(/'/g, "’")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (JSON.stringify(paragraphs.slice(0, LETTER_TITLE.length)) !== JSON.stringify(LETTER_TITLE)) throw new Error(`${ID}: the letter's title is ${JSON.stringify(paragraphs.slice(0, 5))}`);
  return paragraphs.slice(LETTER_TITLE.length).map((p, i) => {
    if (/\n/.test(p)) return verseBlock(p.split("\n").map((line) => frenchSpacing(line.trim())), "\n");
    return proseBlock(frenchSpacing(p), i === 0 ? " " : "\n");
  });
}

/** The scenes of the play from the vendored source. */
export function sceneList(source) {
  const { acts } = cleanText(source);
  const paragraphs = playParagraphs(acts, { id: ID, heads: /^$/, headCount: 0, names: SPEAKERS, tails: 0, runIn: 1 });
  return ocrScenes(paragraphs, SPEC).scenes;
}

/**
 * A passage of the letter with the guillemets grouping added where it cut a quotation (bare, `opens` and `closes`)
 * given French spacing, as the letter's own have it: the passage's lines set again with frenchSpacing, and the marks
 * it records set as they now read. A closing guillemet grouping set after the line break that ends a paragraph (the
 * letter's paragraphs each open a line) goes at the end of the paragraph's last line, since a » that opens a line is a
 * guillemet de suite, which carries a quotation on.
 */
function respaced(unit) {
  if (!unit.opens && !unit.closes) return unit;
  let text = unit.text.split("\n").map(frenchSpacing).join("\n");
  if (unit.closes && /\n»$/.test(unit.closes)) text = text.replace(/\n»$/, "\u202F»");
  const out = { ...unit, text };
  if (unit.opens) out.opens = text.slice(0, unit.opens.length + (/^«\u202F/.test(text) && !/^«\u202F/.test(unit.text) ? 1 : 0));
  if (unit.closes) {
    const bare = unit.closes.replace(/^[ \u202F\n]/, "");
    out.closes = text.endsWith(`\u202F${bare}`) ? `\u202F${bare}` : unit.closes;
  }
  return out;
}

/**
 * The letter's units (groupBlocks), each passage given French spacing where grouping added a guillemet (respaced), and
 * what parted it from the passage before (`joinBefore`) for a later merge: a line break where it opens a paragraph, a
 * space where it goes on with one (where groupBlocks leaves joinBefore out, the book's joiner being a line break), and
 * a line break where the passage before took it with the guillemet it closes with.
 */
export function letterUnits(source, helpers) {
  const units = groupBlocks(letterBlocks(cleanText(source).letter), helpers, { what: `${ID}: Lettre modérée`, commas: true, fragments: "next" });
  return units.map((unit, i) => {
    const after = /^\n/.test(units[i - 1]?.closes ?? "") ? "\n" : " ";
    return { section: "Lettre modérée", ...respaced(unit), ...(i > 0 ? { joinBefore: unit.joinBefore ?? after } : {}) };
  });
}

const TITLE = "Le Barbier de Séville";

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Barber of Seville",
  language: "fr",
  author: "Pierre-Augustin Caron de Beaumarchais",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1775",
  description:
    "Déguisé en bachelier Lindor, en soldat ivre puis en maître de musique, le comte Almaviva s'introduit chez le docteur Bartholo avec l'aide du barbier Figaro pour enlever Rosine, que son tuteur veut épouser, la comédie en quatre actes de Beaumarchais.",
  caution: "ocr",
  // The lines of a speech, and of verse, stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: TITLE,
      load: () => ocrSources(SOURCE, SHA256)[0],
      units: (source, helpers) => [...letterUnits(source, helpers), ...ocrPlayUnits(sceneList(source), helpers, ID)],
    },
  ],
};
