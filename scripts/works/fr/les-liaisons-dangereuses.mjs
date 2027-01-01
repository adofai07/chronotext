// Les Liaisons dangereuses, Pierre Choderlos de Laclos (Durand neveu, 1782): the editor's Avertissement, the
// Préface du rédacteur and the hundred and seventy-five letters. Its year is the first edition's: "1782".
//
// Printing: Les Liaisons dangereuses, ou Lettres recueillies dans une société, et publiées pour l'instruction de
// quelques autres, par C. de Laclos, Bruxelles, Librairie universelle de J. Rozez, 1869, two tomes (the Oxford copies
// Google scanned): tome I, pp. 5–299 (the Avertissement, the Préface and letters I to LXXXVIII), tome II, pp. 5–291
// (letters LXXXIX to CLXXV).
//
// Scans: archive.org bub_gb_6d4FAAAAQAAJ (tome I, the item's PDF, SHA-256
// d724511bf38ad476274b97cce9804d06b48968444ce560f8f3e52131f1781018, PDF pp. 10–304) and lesliaisonsdang02laclgoog (tome
// II, SHA-256 82853624c6db9fb6e6408d8971478b2e4b1d5a07b75159a7b3a6e168ec9701e4, PDF pp. 13–299), both pinned in
// scripts/ocr/queue.json, read with Surya 2.5 by scripts/ocr/ocr.py (jobs les-liaisons-dangereuses-1 and -2a to -2e:
// the copy of tome II is misbound, its pp. 121–144 bound in another order, and the five jobs read it in the order of
// the text) and corrected by the French rules of scripts/ocr/correct.mjs. The corrected texts and their page indexes
// are vendored as scripts/sources/les-liaisons-dangereuses/rozez-1869-ocr.zip, one text for each job in the order of
// the text, read with ocrSources (scripts/lib/sources/ocr.mjs) and pinned by its SHA-256 (SHA256 below).
//
// Witnesses of the same printing that the correction lined Surya's reading up with, each pinned by SHA-256: archive.org's
// own OCR of each scan (bub_gb_6d4FAAAAQAAJ_djvu.txt, 99a015037953a294af72491485f2355317496470075543412cfb3ca0998df232;
// lesliaisonsdang02laclgoog_djvu.txt, f77a19252b2921649c49392c2bfc7e718207d9d0512f63eb6a389f4a812b22b1) and the
// fr.wikisource transcription of this printing ("Les Liaisons dangereuses/Avertissement de l'éditeur", "/Préface du
// rédacteur", "/Lettre 1" to "/Lettre 175" and "/Suite de la lettre 40", at the revisions correct.mjs names; the
// witness texts made of them have SHA-256 47014584c4a797bbc97a2de721d0740c6b09f65cda4068aad972e7038192902f for tome I
// and 5e3a9916c901d04850e6b14b8e90a55daf755c7fa7676749f719f05532f4d10f for tome II). The transcription modernises some
// of the print's spelling and marks, so it decides nothing alone. Of the 6,423 places where a witness read otherwise
// than Surya (147,545 words), the rules took 552, kept 2,638 as Surya read them and left 3,233 to read on the page
// images; every one was read there.
//
// Settled on the page images: what the print sets otherwise than the text is in ERRATA (each found exactly once, or
// the build throws); where it reads as Surya does, the text stands. Among them: the long "f" Surya reads as "s"
// ("esset", "assaire", "sacrisé", "Ensin" for the print's "effet", "affaire", "sacrifié", "Enfin"), accents it adds,
// loses or turns ("étre", "honnéte", "prétez" for "être", "honnête", "prêtez"; "fit", "vint" where the print sets the
// subjunctive's "fît", "vînt"), the specks of the scan it reads as accents ("madamè", "Reprenéz", "quelquéfois", put
// back as the plain letters), the words the print sets close that it ran together ("vousai", "luia", "lesasravis",
// "mestorts"), the words a line's end broke that it joined with their hyphen ("tour-billon", "aujour-d'hui",
// "fi-dèle", "quelque-fois"), letters it lost or misread ("sacre", "potr", "Saînt", "ceté" for "fiacre", "pour",
// "Saint", "cette"), the first syllable of "rentrâmes" that the correction cut with a note at the page's foot, and the
// line of a note a page ran into the text ("4) Voyez lettre XXXV."). The print's own forms and slips stay: its "et"
// beside its "&", "long-temps", "collége", "piége", "emblême", "dénoûment", "remercîments", "Jé ne", "reveil",
// "Apprénez", "flérir", and the words its setting parts or joins ("surc ette lettre", "je lu ireprochais", "Aujourd
// hui").
//
// Quotations: the print sets a guillemet ("„") at the start of every line of a quotation, and the same mark to open and
// to close it; Surya reads them as « or » or not at all. Each mark's place was found on the page through archive.org's
// word boxes of the same scans (lesliaisonsdang02laclgoog_djvu.xml, bub_gb_6d4FAAAAQAAJ_djvu.xml), and where it opens
// a line inside a quotation the mark goes (QUOTES); the rest open or close the quotation, as today's typography sets
// them. QUOTE_FIXES puts right, each read on the page, the marks whose place the word boxes did not give; a quotation
// over several paragraphs (the letter the marquise sends Valmont in letter CXLI) is carried on with the guillemet de
// suite (REOPENED), and the one the print never closes there is closed before the narration takes up again
// (CLOSE_BEFORE).
//
// Measured after the errata, against the page images: ten runs of three passages drawn at random from the book as cut
// (passages 185–187, 372–374, 441–443, 527–529, 762–764, 958–960, 1233–1235, 1268–1270, 2270–2272 and 2445–2447;
// 1,204 words), each found through the page index on its pages (tome I, PDF pp. 47–48, 83–84, 95–96, 111, 153–154,
// 190–191, 240 and 246–247; tome II, PDF pp. 146–147 and 162) and read there word by word and mark by mark: no wrong
// word, accent or mark, against the bar of about 2 in 1,000. A scan of the whole book for a hyphen between a letter and
// a space then found two compound words a line's end broke before the guillemet de suite that opens the next line
// ("n'est-" / "„ il pas vrai", tome II, p. 146, PDF p. 154; "dites-" / "„ vous", p. 260, PDF p. 268), which the line's
// join had left open, put right since (ERRATA).
//
// Cleaning, by rule after the errata: the page numbers, running heads and Google's foot lines ocr.py dropped; the
// half-title over the letters of each tome ("LES LIAISONS", "DANGEREUSES.") and "FIN DU TOME PREMIER." go
// (FURNITURE); the paragraphs the misbound tome's parts cut are joined again (JOINS); Laclos's note calls ("(1)", "(I)")
// go (CALLS, counted); a line break Surya's layout pass left inside a paragraph of prose is a space. The print's
// apostrophe is set as ’, the space it sometimes leaves before a comma goes, its points stay ("....."), and French
// spacing is set on every line (frenchSpacing in scripts/lib/french-spacing.mjs).
//
// Left out: the title pages, the letters' numerals and superscriptions (the labels instead), and Laclos's notes, which
// the fiction gives to its editor (as the catalog leaves out footnotes: "Pensionnaire du même couvent.", "On a
// supprimé la lettre…", and the note on the last letter, "Des raisons particulières et des considérations…").
//
// Layout: each letter's place and date, its signature and salutation, and the lines that head some letters ("(Jointe
// à la précédente.)", "(Remise seulement le 14).") stand on lines of their own; the verse the letters quote ("Dans le
// simple appareil", "Le bon sens du maraud quelquefois m'épouvante.", seven places in all, VERSE) as verse, with the
// attributions the print sets under it.
//
// Sections: the Avertissement de l'éditeur, the Préface du rédacteur, and each letter by its number and its
// superscription, as the print sets it, in the case French titles take ("Lettre I. Cécile Volanges à Sophie Carnay,
// aux Ursulines de...", "Suite de la lettre XL. Du vicomte de Valmont à la marquise de Merteuil"); the letters are
// numbered in order, where Surya misread a numeral or an accent ("LETTRE LXXXXVI", "LÉTTRE CV").
//
// Grouping: madame-bovary.mjs's carriedSections and groupSection, as lettres-persanes.mjs groups its letters: each
// sentence longer than a card cut at its clauses, each fragment joined to a neighbour, every passage read back against
// the text, the guillemets grouping adds where it cuts a quotation recorded as the passage's `opens` and `closes`, so
// that a join can drop them. Nothing of the text is left out: the build throws if anything would be.

import { fileURLToPath } from "node:url";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { ocrSources } from "../../lib/sources/ocr.mjs";
import { carriedSections, groupSection } from "./madame-bovary.mjs";

const ID = "les-liaisons-dangereuses";
const TITLE = "Les Liaisons dangereuses";
const SOURCE = fileURLToPath(new URL("../../sources/les-liaisons-dangereuses/rozez-1869-ocr.zip", import.meta.url));
const SHA256 = "aa0693c7b3a82b33613c0ce3226a291c4274a1bd7d0907f37e41f38a5e158950";

/** How many letters the work has (the rest of letter XL, after letter XLII, is a section of its own). */
const LETTERS = 175;

/** The paragraphs that are no part of the text, each met once: the half-title over each tome's letters and the end of tome I. */
const FURNITURE = ["LES LIAISONS", "DANGEREUSES.", "FIN DU TOME PREMIER.", "LES LIAISONS", "DANGEREUSES."];

/** The opening words of the paragraphs that carry on the one before across the misbound tome's parts (pp. 120/121, 136/137 and 144/145 of the print). */
export const JOINS = ["à me faire ! Mais chut !", "infectées du poison dangereux", "plusieurs fois que les scènes de désespoir"];

/** Laclos's note calls, "(1)" or "(I)" after a word, taken out with their notes (see the header): how many. */
const CALLS = 33;

/** The words of the superscriptions that are names, in their own case. */
const NAMES = ["Cécile", "Volanges", "Sophie", "Carnay", "Ursulines", "Merteuil", "Valmont", "Tourvel", "Rosemonde", "Danceny", "Gercourt", "Azolan", "Anselme", "Bertrand", "Paris"];
/** The print's slips in the superscriptions, and Surya's in reading them, as the labels cite the names. */
const LABEL_SLIPS = [
  ["AÙ ", "AU "],
  ["AÜ ", "AU "],
  ["VICOMÈTE", "VICOMTE"],
  ["VICOMËE", "VICOMTE"],
  ["WICOMTE", "VICOMTE"],
  ["VOLANGÈS", "VOLANGES"],
  ["MÉRTEUIL", "MERTEUIL"],
  ["CHATEAU", "CHÂTEAU"],
];

/** Lines of verse the letters quote, by their first words; and lines set apart that are prose (a quotation's source). */
const VERSE = [
  "Et si de l'obtenir je n'emporte le prix,",
  "Le bon sens du maraud quelquefois m'épouvante.",
  "..... Dans le simple appareil",
  "Ses bras s'ouvrent encor, quand son cœur est fermé.",
  "Ces tyrans détrônés devenus mes esclaves",
  "Les sots sont ici-bas pour nos menus plaisirs.",
  "Plus je vis l'étranger, plus j'aimai ma patrie",
];

/** [as the text has it, as the page prints it], each found exactly once (see the header). */
export const ERRATA = [
  [" l'é ", " le "],
  ["evénements", "événements"],
  ["public. En", "publie. En"],
  ["honnétes et", "honnêtes et"],
  [" rap-prochant ", " rapprochant "],
  ["fréserver", "préserver"],
  ["affuicrons", "appuierons"],
  ["ônt concouru", "ont concouru"],
  [" manqueraitpas ", " manquerait pas "],
  [", « me", ", » me"],
  ["mariage. « Si", "mariage. » Si"],
  ["potr qu", "pour qu"],
  ["lès pompons", "les pompons"],
  [" : \" Vraiment", " : « Vraiment"],
  ["***. \"\n\nEt", "***. »\n\nEt"],
  [" ! \" Madame", "! « Madame"],
  [", \" voilà", ", « voilà"],
  [" \" que", " « que"],
  [". \" A", ". » A"],
  ["disant : \" Eh", "disant : « Eh"],
  [", \" qu", ", « qu"],
  [" \" Monsieur. \" En", " « Monsieur. » En"],
  ["rassérêne", "rassérène"],
  ["autre : \" Il", "autre : « Il"],
  ["hiver. \" C", "hiver. » C"],
  ["encoré", "encore"],
  [" gau-cheries. ", " gaucheries. "],
  ["cœuvres", "œuvres"],
  ["sécrets", "secrets"],
  ["curosité", "curiosité"],
  ["encroûtte", "encroûtée"],
  [" qu'i ", " qui "],
  ["aú moindre", "au moindre"],
  [" : \" Je", " : « Je"],
  ["; \" elle", "; » elle"],
  ["de...., ce", "de..., ce"],
  ["acoutume", "accoutume"],
  [" quandil ", " quand il "],
  ["sceur", "sœur"],
  [" tour-billon ", " tourbillon "],
  [" les-quels ", " lesquels "],
  ["honnétes. Mais", "honnêtes. Mais"],
  ["fit sans", "fît sans"],
  ["souviènt", "souvient"],
  ["donnaît", "donnait"],
  ["sacre à", "fiacre à"],
  [" mén nager ", " ménager "],
  [". » Pardonne", ". « Pardonne"],
  ["fit même", "fît même"],
  ["temple. « C", "temple. » C"],
  ["tenir aujour-d'hui", "tenir aujourd'hui"],
  ["sacrificerais", "sacrifierais"],
  [" long-temps toute", " longtemps toute"],
  ["j avoue", "j'avoue"],
  ["rísquer", "risquer"],
  [".\n\n. A", ".\n\nA"],
  [" reposa sui ", " repos a fui "],
  ["coulèr", "couler"],
  [" : \" Ne", " : « Ne"],
  [", \" je", ", « je"],
  [". \" Sûrement", ". » Sûrement"],
  ["restour, oh", "retour, oh"],
  [" 'mauvaise", " mauvaise"],
  ["idée J", "idée. J"],
  ["cê spectacle", "ce spectacle"],
  ["; « & dans", "; » & dans"],
  ["remerciéments", "remercîments"],
  ["partit, si", "partît, si"],
  ["quandod", "quand"],
  [" long-temps le", " longtemps le"],
  ["resemblait", "ressemblait"],
  ["débiter, « dit", "débiter, » dit"],
  ["embrasse. « Je", "embrasse. » Je"],
  ["restourner", "retourner"],
  ["réveuse", "rêveuse"],
  ["paralait", "parlait"],
  [". \" Quand", ". « Quand"],
  [" \" dit", " « dit"],
  [" \" répondis", " « répondis"],
  [" \" conçois", " « conçois"],
  [", \" vous", ", « vous"],
  ["\n„ me", " « me"],
  ["\n„ pour", " « pour"],
  ["\n„ trouverez", " « trouverez"],
  ["\n„ malheureusement", " « malheureusement"],
  ["\n„ mœurs", " « mœurs"],
  ["de\n„ l'amour", "de « l'amour"],
  ["ici\n„ par", "ici « par"],
  ["\n„ atteindre", " « atteindre"],
  ["!\n„ peut", "! « peut"],
  ["\n„ perdrait", " « perdrait"],
  ["\n„ connaissiez", " « connaissiez"],
  ["\n„ belle", " « belle"],
  ["Ce\n„ n", "Ce « n"],
  ["\n„ ont", " « ont"],
  ["\n„ louable", " « louable"],
  ["Je\n„ n", "Je « n"],
  ["\n„ la", " « la"],
  ["'interrom-\n„ pre; ", "'interrompre; "],
  ["\n„ moment", " « moment"],
  ["\n„ que", " « que"],
  [";\n„ je", "; « je"],
  ["\n„ comme", " « comme"],
  [" igno-\n„ reriez ", " ignoreriez "],
  ["quand\n„ j", "quand « j"],
  ["je\n„ n", "je « n"],
  [" dissi-\n„ mulation ", " dissimulation "],
  ["outrage\n„ par", "outrage « par"],
  [",\n„ je", ", « je"],
  [";\n„ elles", "; « elles"],
  ["\n\" vos", " « vos"],
  ["\n\" mes", " « mes"],
  ["souffrir\n\" de", "souffrir « de"],
  [", &\n\" je", ", & « je"],
  [".\n\" O", ". « O"],
  [",\n\" secourez", ", « secourez"],
  [". \" Cependant", ". » Cependant"],
  ["désespoir: \" Ah", "désespoir: « Ah"],
  ["! \"\ns", "! » s"],
  [" occu-\npée ", " occupée "],
  [" char-\nmante ", " charmante "],
  ["entendimes", "entendîmes"],
  ["., 4", ".., 4"],
  ["faît", "fait"],
  ["prétez", "prêtez"],
  ["refusez-vous", "refuserez-vous"],
  ["retirant : \" Il", "retirant : « Il"],
  ["y \" a", "y « a"],
  ["émotion. \" Je", "émotion. » Je"],
  ["avait ou la", "avait eu la"],
  [", \"de", ", de"],
  ["!\" Eh", "! Eh"],
  [" jeserais ", " je serais "],
  [", made-moiselle.\n\n", ", mademoiselle.\n\n"],
  [" prêtera it ", " prêterait "],
  ["alais", "allais"],
  [" de-vantage. ", " davantage. "],
  ["aiamble", "aimable"],
  ["résoudré", "résoudre"],
  ["préche", "prêche"],
  ["Éssrayée", "Effrayée"],
  ["recherched", "recherché"],
  [" vousassurer ", " vous assurer "],
  ["honnéteté même", "honnêteté même"],
  ["lès jeunès", "les jeunes"],
  [" désie à présent ", " défie à présent "],
  ["Hilöise", "Héloïse"],
  ["qu's'y", "qui s'y"],
  ["côte", "côté"],
  ["Dijon, « dit", "Dijon, » dit"],
  [", « reprit", ", » reprit"],
  ["douleur. « La", "douleur. » La"],
  ["prudence. » Elle", "prudence. « Elle"],
  [", ré-» pondit-", ", répondit-"],
  ["'échappat - ", "'échappa-t-"],
  [" asfreux aux-quels ", " affreux auxquels "],
  [" présère donc ", " préfère donc "],
  [" ; Pautomne ", " ; l'automne "],
  ["salait", "fallait"],
  ["occupé, comme", "occupée, comme"],
  [" quelque-fois la", " quelquefois la"],
  ["femmelle", "femelle"],
  ["grâce. « En", "grâce. » En"],
  ["rentrer. « Et", "rentrer. » Et"],
  ["\n\n4) Voyez lettre XXXV. ", " "],
  ["honnétes n", "honnêtes n"],
  ["honnéte madame", "honnête madame"],
  ["honnêtetedé", "honnêteté"],
  ["dissérerez", "différerez"],
  ["il obtint de", "il obtînt de"],
  [" « il", "-il"],
  [".\n\n« Aussi", ". « Aussi"],
  [", » je", ", « je"],
  [".) » Quant", ".) « Quant"],
  [", » à", ", « à"],
  [", » & par", ", « par"],
  ["moï, je", "moi, je"],
  ["assaire aussi", "affaire aussi"],
  [" • hier", " « hier"],
  ["aigreur : \" Ah", "aigreur : « Ah"],
  [" \" livrer", " « livrer"],
  ["ici. \" Je", "ici. » Je"],
  ["génera : cependant", "gênera : cependant"],
  [" : \" Laissez", " : « Laissez"],
  [", \" laissez", ", « laissez"],
  [" \" Dieu", " « Dieu"],
  [". \" Cette", ". » Cette"],
  ["insufisante", "insuffisante"],
  ["août 47...\n\nLETTRE", "août 17...\n\nLETTRE"],
  ["péniténce", "pénitence"],
  ["quélquefois", "quelquefois"],
  [" merveil-leuse. ", " merveilleuse. "],
  ["usage que", "usagé que"],
  [", puis-qu'", ", puisqu'"],
  [" : bient-tôt ", " : bientôt "],
  ["mêne demain", "mène demain"],
  ["bontes", "bontés"],
  [" chezelle, ", " chez elle, "],
  ["étre instruite", "être instruite"],
  [", & que quelque-fois ", ", & que quelquefois "],
  ["rastemblent", "rassemblent"],
  [" ont tout sacrisié. ", " ont tout sacrifié. "],
  ["septembre 47...\n\nLETTRE LVII", "septembre 17...\n\nLETTRE LVII"],
  [" moimême, ", " moi-même, "],
  ["nécesaire", "nécessaire"],
  ["laiseront", "laisseront"],
  [" quelquesuns ", " quelques-uns "],
  [", revenude ", ", revenu de "],
  ["vouts", "vous"],
  [", \" son", ", « son"],
  [" \" conserve", " « conserve"],
  [" \" amis", " « amis"],
  [". \" Or", ". » Or"],
  ["pôur", "pour"],
  [", plainsta ", ", plains ta "],
  [" lar mes ", " larmes "],
  ["ôrage", "orage"],
  ["pêu de", "peu de"],
  [" quelquesois ", " quelquefois "],
  [", unde ", ", un de "],
  [" : „ S", " : « S"],
  [", „ lui", ", » lui"],
  [" fi-dèle ", " fidèle "],
  ["tint moins", "tînt moins"],
  ["vint, ou", "vînt, ou"],
  [" vossoins ", " vos soins "],
  ["sujèt", "sujet"],
  [". 'Pardon", ". Pardon"],
  [" retrouverensemble, ", " retrouver ensemble, "],
  ["aurèz", "aurez"],
  ["génant", "gênant"],
  ["'estil ", "'est-il "],
  [" auriezvous ", " auriez-vous "],
  [" mescraintes; ", " mes craintes; "],
  ["honnéte, que", "honnête, que"],
  [" désire ai ", " désirerai "],
  ["égarere", "égarer"],
  ["tranquillite", "tranquillité"],
  ["esfaceront", "effaceront"],
  ["'ose- « rais ", "'oserais "],
  [" , « en", ", « en"],
  ["'au- « tres ", "'autres "],
  ["eté possible", "été possible"],
  ["Sartout", "Surtout"],
  ["réchaussé", "réchauffé"],
  ["château : \" Eh", "château : « Eh"],
  [" \" consens", " « consens"],
  [" \" avec", " « avec"],
  ["-\" elle", "-elle"],
  [". \" Jusque", ". » Jusque"],
  ["sacrisé", "sacrifié"],
  ["sus tenté", "fus tenté"],
  ["rendrait aussi-tôt que", "rendrait aussitôt que"],
  ["RACINE", "Racine"],
  ["Briltannicus", "Britannicus"],
  ["aussitôt : \" Ah", "aussitôt : « Ah"],
  [". \" Il", ". » Il"],
  ["ensoncerais", "enfoncerais"],
  ["regardant : \" Il", "regardant : « Il"],
  [" \" beaucoup", " « beaucoup"],
  ["rendue \" de", "rendue « de"],
  [". \"\n\nJ", ". »\n\nJ"],
  [" bien-tôt ", " bientôt "],
  ["ceil plus", "œil plus"],
  ["remetre; & il", "remettre; & il"],
  ["vaînqueur", "vainqueur"],
  ["honnéte.\n\nJ", "honnête.\n\nJ"],
  ["Beleroche", "Belleroche"],
  ["mêne ici", "mène ici"],
  ["esfraierais", "effraierais"],
  ["-pourriez", " pourriez"],
  ["'ap peler ", "'appeler "],
  ["vous fit une", "vous fît une"],
  ["jatai", "jetai"],
  [", puis-que ", ", puisque "],
  ["mé croire", "me croire"],
  [" rigueursi ", " rigueur si "],
  ["bonhéur", "bonheur"],
  ["rensfermer", "renfermer"],
  ["prositâtes", "profitâtes"],
  ["nceuds", "nœuds"],
  [" mêmestalents, & ", " mêmes talents, & "],
  ["recherchea", "rechercha"],
  ["esfaroucherait", "effaroucherait"],
  [" atoujours ", " a toujours "],
  ["tint ici", "tînt ici"],
  [" plusaimable. ", " plus aimable. "],
  [" : \" En", " : « En"],
  [" \" offensés", " « offensés"],
  [" \" maîtresses", " « maîtresses"],
  [" \" offre", " « offre"],
  ["-m mêmes", "-mêmes"],
  [" \" chacun", " « chacun"],
  [", \" puis", ", « puis"],
  [" que-relle ", " querelle "],
  [" \" souper", " « souper"],
  [" ne pas dif- férer ", " ne pas différer "],
  [". \" On", ". » On"],
  [" : \" Mes-sieurs, ", " : « Messieurs, "],
  ["que \" j", "que « j"],
  [" \" moi", " « moi"],
  [" . \" Tous", ". » Tous"],
  ["conquétes", "conquêtes"],
  [" rendezvous ", " rendez-vous "],
  ["obstâcle", "obstacle"],
  ["ceil pénétrant", "œil pénétrant"],
  [" confian ce ", " confiance "],
  [", parcela seulque ", ", par cela seul que "],
  ["nvincible. Pour", "invincible. Pour"],
  [" brû ais ", " brûlais "],
  ["septembre 47...\n\nLETTRE LXXXII", "septembre 17...\n\nLETTRE LXXXII"],
  ["commencezie", "commenciez"],
  ["esfréné", "effréné"],
  ["votre ceur m", "votre cœur m"],
  [" voslettres ; ", " vos lettres ; "],
  ["pârvenir", "parvenir"],
  ["commençames", "commençâmes"],
  ["esset prodigieux", "effet prodigieux"],
  ["aiamable", "aimable"],
  ["***. Cenom me rendit ", "***. Ce nom me rendit "],
  [" changeat-", " changea-t-"],
  ["prositât de", "profitât de"],
  ["parcè", "parce"],
  ["sïen", "sien"],
  [" n'e ", " ne "],
  ["coñnaissance", "connaissance"],
  ["revinent", "revinrent"],
  [" : \" Écoutez", " : « Écoutez"],
  [" \" aurez", " « aurez"],
  [" \" deux", " « deux"],
  [" \" suis", " « suis"],
  [" \" fin", " « fin"],
  ["aventure. \" En", "aventure. » En"],
  [" : \" Sortez", " : « Sortez"],
  [", con- \" tinuai-", ", continuai-"],
  [". \" Là", ". » Là"],
  [" s'ortit ", " sortît "],
  ["vertuceuse", "vertueuse"],
  ["'arefusée. ", "'a refusée. "],
  ["LXXXXVI", "LXXXVI"],
  ["aiille", "aille"],
  ["vintes", "vîntes"],
  ["glorisfais", "glorifiais"],
  [" ! croyezmoi, ", " ! croyez-moi, "],
  [". . . .. Vous", "...... Vous"],
  [". . . . & elle", "..... & elle"],
  ["ennièrement", "entièrement"],
  ["awez", "avez"],
  [" quel-qu'", " quelqu'"],
  ["effle", "elle"],
  ["raméne", "ramène"],
  [" devenuela ", " devenue la "],
  ["esset fort", "effet fort"],
  [" amou reux ", " amoureux "],
  ["potr elle", "pour elle"],
  ["homme fit pour", "homme fît pour"],
  [".\n\n\" Que", ".\n\n« Que"],
  ["\n\" perdre", " « perdre"],
  ["'im-\n\" porte ? ", "'importe ? "],
  ["ici\n\" de", "ici « de"],
  ["\n\" le", " « le"],
  ["\n\" tiens", " « tiens"],
  [",\n\" vous", ", « vous"],
  [" ? \" Cette", " ? » Cette"],
  ["ensin que", "enfin que"],
  ["beaucôup", "beaucoup"],
  ["17e octobre", "1er octobre"],
  ["intérêt aujour-d'hui", "intérêt aujourd'hui"],
  ["Apprênez", "Apprénez"],
  ["serai le", "sens le"],
  ["revint ce", "revînt ce"],
  ["1re octobre", "1er octobre"],
  ["étousserais", "étoufferais"],
  ["sin naturel", "si naturel"],
  ["soussirirai", "souffrirai"],
  [" ceque ", " ce que "],
  ["vraîes", "vraies"],
  ["retiement", "retiennent"],
  ["iai ; & je", "ici ; & je"],
  [", là, calmez-", ", calmez-"],
  [" ! t'enez, ", " ! tenez, "],
  ["'at-", "'a-t-"],
  ["!\n\n« Et", "! » Et"],
  ["Ensin, quand", "Enfin, quand"],
  ["Ensin, ma", "Enfin, ma"],
  [" suisau ", " suis au "],
  [" merappelle ", " me rappelle "],
  [" vertutant ", " vertu tant "],
  ["? . . . . Je", "?..... Je"],
  [". . . . . Mais", "....... Mais"],
  ["faudraît", "faudrait"],
  [", & monsang ", ", & mon sang "],
  ["étaît la", "était la"],
  ["souffirir", "souffrir"],
  ["végête", "végète"],
  ["poûr", "pour"],
  ["17., à", "17.., à"],
  ["las tout", "lui tout"],
  ["honnéteté & de", "honnêteté & de"],
  [" : » Ma", " : « Ma"],
  [" & » sans", " & « sans"],
  ["pardomable", "pardonnable"],
  ["dèvinerait", "devinerait"],
  ["fortîfie", "fortifie"],
  ["LÉTTRE CV", "LETTRE CV"],
  ["home", "homme"],
  [" yaurait ", " y aurait "],
  [" votreaise ; & ", " votre aise ; & "],
  ["sâr, n", "sûr, n"],
  [" votreamie : ", " votre amie : "],
  ["démélé", "démêlé"],
  [" véritablebonheur. ", " véritable bonheur. "],
  ["elle vint à", "elle vînt à"],
  [" tousdeux. ", " tous deux. "],
  ["sagé, de", "sage, de"],
  ["votis", "vous"],
  ["remetrez", "remettrez"],
  ["bétise", "bêtise"],
  [" luiai ", " lui ai "],
  ["avaît", "avait"],
  ["Ca m", "Ça m"],
  ["ROUX", "Roux"],
  ["AZOLAN, chasseur", "Azolan, chasseur"],
  ["..., à", ".., à"],
  [" !.....\n\nQuand", " !....\n\nQuand"],
  [" achevéde ", " achevé de "],
  ["réchaussassent", "réchauffassent"],
  ["lettre..... mais", "lettre...... mais"],
  ["soïn", "soin"],
  [" êtesvous ", " êtes-vous "],
  ["Mamaîn", "Maman"],
  ["ressouvint", "ressouvînt"],
  ["'aujour-d'", "'aujourd'"],
  ["révant", "rêvant"],
  [" bienqu'", " bien qu'"],
  [" vouscache ", " vous cache "],
  ["convenâble", "convenable"],
  ["París", "Paris"],
  ["..... à", "....... à"],
  ["pêu que", "peu que"],
  [" II (I), & ", " 11 (1), & "],
  ["vcus", "vous"],
  ["saisaient", "faisaient"],
  [" femme s ", " femmes "],
  [" détromp er ", " détromper "],
  [" rieh... ", " rien... "],
  ["mièttes", "miettes"],
  [", quelque-fois ", ", quelquefois "],
  ["sèvères", "sévères"],
  [" quequand ", " que quand "],
  ["répête aussi", "répète aussi"],
  ["ventration", "vénération"],
  ["-lechamp, ", "-le-champ, "],
  ["manceuvre d", "manœuvre d"],
  ["empêne", "emmène"],
  ["amîtié", "amitié"],
  [" setrompe ", " se trompe "],
  ["aperçut de", "aperçût de"],
  ["'unqui ", "'un qui "],
  ["l'esset de mon", "l'effet de mon"],
  [", aussi-tôt ", ", aussitôt "],
  [" enriende ", " en rien de "],
  ["incesamment", "incessamment"],
  ["occupe. « Aussi, de", "occupe. » Aussi, de"],
  ["ensants. Laissez", "enfants. Laissez"],
  [" pre nez, ", " prenez, "],
  ["Saïs", "Sans"],
  ["jomissance", "jouissance"],
  [" d'oit ", " doit "],
  [" sonamant, & je l'", " son amant, & je l'"],
  ["!..... C", "!......... C"],
  ["'amourau ", "'amour au "],
  ["brúlante", "brûlante"],
  ["râssurerait", "rassurerait"],
  ["maîheur", "malheur"],
  [" mesoucie ", " me soucie "],
  ["retômber", "retomber"],
  ["6e 16", "ce 16"],
  ["Adelaide", "Adelaïde"],
  ["Saînt", "Saint"],
  ["dé votre", "de votre"],
  [", mestorts ", ", mes torts "],
  ["Apprence", "Apprenez"],
  [" aimer ai ", " aimerai "],
  ["ce-que", "ce que"],
  ["contenûée", "contentée"],
  ["qué je", "que je"],
  ["seulé", "seule"],
  ["il revint à", "il revînt à"],
  ["ensin consenti", "enfin consenti"],
  [". Jeferai ", ". Je ferai "],
  ["fouëe", "foule"],
  ["présix", "préfix"],
  [" vain-queur ", " vainqueur "],
  ["permisirent", "permirent"],
  ["remplimés", "remplîmes"],
  ["victoiré", "victoire"],
  ["esfroi", "effroi"],
  [" tran-\n« quillité, ", " tranquillité, "],
  [" pri x,\n« ", " prix,\n« "],
  [" félici-\n« terez ", " féliciterez "],
  ["entouré. Il", "entourée. Il"],
  [" fallait avanttout se ", " fallait avant tout se "],
  [" trou- « ble ", " trouble "],
  [" mouve- « ments. ", " mouvements. "],
  [" effa- rouchée, ", " effarouchée, "],
  [", n'est- il pas vrai,", ", n'est-il pas vrai,"],
  [", met- tre ", ", mettre "],
  [" ! puissentils ", " ! puissent-ils "],
  ["manceuvres", "manœuvres"],
  ["prèsent", "présent"],
  [" sesmembres ", " ses membres "],
  [" enfaire ", " en faire "],
  ["étre laissé", "être laissé"],
  ["cèleste", "céleste"],
  [". Jusquelà, ", ". Jusque-là, "],
  ["avilisement", "avilissement"],
  ["1re novembre", "1er novembre"],
  ["conclare", "conclure"],
  ["célst", "céleste"],
  [" ma jeuneamie ! ", " ma jeune amie ! "],
  ["assaiblirait", "affaiblirait"],
  [" vousserez ", " vous serez "],
  [", & pardessus ", ", & par-dessus "],
  [" contentede ", " contente de "],
  ["ensêmble", "ensemble"],
  [".\n\nVou's ", ".\n\nVous "],
  ["idêes", "idées"],
  ["sufiisait", "suffisait"],
  ["fit son", "fît son"],
  ["partit toujours", "partît toujours"],
  ["vêux", "veux"],
  ["câlme", "calme"],
  ["eñ aurai", "en aurai"],
  ["dlouter", "douter"],
  [" laprudence ? ", " la prudence ? "],
  ["répête plus", "répète plus"],
  ["assures", "assurés"],
  ["amout", "amour"],
  ["déscœuvré", "désœuvré"],
  [" mestourments ", " mes tourments "],
  [" souilleraientvos ", " souilleraient vos "],
  [" deprix ", " de prix "],
  ["déscœuvrement", "désœuvrement"],
  [" demiquart ", " demi-quart "],
  ["l'esset de cette", "l'effet de cette"],
  ["-t innocent", " innocent"],
  ["surcrôt", "surcroît"],
  [" : pupille", " pupille"],
  [" l'mière, ", " lumière, "],
  [" viv e. ", " vive. "],
  ["resentir", "ressentir"],
  ["consierais", "confierais"],
  [" médecina ", " médecin a "],
  [" medéfendre ? ", " me défendre? "],
  [" moimême ", " moi-même "],
  ["évênement", "événement"],
  [" en core ", " encore "],
  ["împitoyable", "impitoyable"],
  ["sacrifise", "sacrifie"],
  ["lovènement", "événement"],
  ["abrégent", "abrègent"],
  [". Cen'", ". Ce n'"],
  ["serai, & excusez", "ferai, & excusez"],
  ["mâdame", "madame"],
  ["§ dire", "s dire"],
  [" prési—dente? ", " présidente? "],
  ["qué naguère", "que naguère"],
  ["rívale", "rivale"],
  ["héroine", "héroïne"],
  ["indiscrèts", "indiscrets"],
  ["Ensin madame", "Enfin madame"],
  [" sixement, ", " fixement, "],
  ["échapés", "échappés"],
  [" detelivrer ", " de te livrer "],
  [" j'e ", " je "],
  ["saire aucune", "faire aucune"],
  [" remerci-ments ", " remercîments "],
  [" ; « & un", " ; » & un"],
  ["malheurs. « Comme", "malheurs. » Comme"],
  [" ? « Son", " ? » Son"],
  [" connais- « siez !..... « ", " connaissiez !..... » "],
  [". «\n\nAinsi", ". »\n\nAinsi"],
  ["ceté confidence", "cette confidence"],
  ["! « & puis", "! » & puis"],
  ["Reprenéz", "Reprenez"],
  ["la. « Elle", "la. » Elle"],
  ["défendît que", "défendit que"],
  ["luí dire", "lui dire"],
  ["'entiens ", "'en tiens "],
  ["dissérons", "différons"],
  ["lirè", "lire"],
  ["quelquéfois", "quelquefois"],
  [" vousai ", " vous ai "],
  ["Songèz", "Songez"],
  ["étes jaloux", "êtes jaloux"],
  [", metourmenter ", ", me tourmenter "],
  ["Mênechme", "Ménechme"],
  [" luia ", " lui a "],
  [" mepressant trop, ", " me pressant trop, "],
  ["dîre", "dire"],
  ["secrêts", "secrets"],
  [" génerait ", " gênerait "],
  ["lièu", "lieu"],
  ["usaget", "usagée"],
  [" peules ", " peu les "],
  [" quelque-fois aux", " quelquefois aux"],
  [" dequelques ", " de quelques "],
  ["trouvérai", "trouverai"],
  ["ressémble", "ressemble"],
  ["foi. « Je", "foi. » Je"],
  ["caur", "cœur"],
  ["persisle", "persifle"],
  ["amiè", "amie"],
  [" continuelle ment ", " continuellement "],
  [" tu me lesasravis, ", " tu me les as ravis, "],
  ["lès épouvante", "les épouvante"],
  [" prista ", " pris ta "],
  [". fait", " fait"],
  ["? Unemort si ", "? Une mort si "],
  ["méler", "mêler"],
  [" don c ", " donc "],
  ["võus", "vous"],
  ["esset, vous", "effet, vous"],
  ["que dites- vous?", "que dites-vous?"],
  ["? « Il", "? » Il"],
  ["amîe", "amie"],
  ["\n« mais", " « mais"],
  ["trâmes, la", "rentrâmes, la"],
  ["MONSIEUR", "Monsieur"],
  ["assaire que", "affaire que"],
  ["éclaircisséments", "éclaircissements"],
  [", & dechagrin ", ", & de chagrin "],
  [" putirer ", " pu tirer "],
  ["madamè", "madame"],
  ["embraser", "embrasser"],
  ["saiblèsse", "faiblesse"],
  ["Volangés", "Volanges"],
  ["Ensin, monsieur", "Enfin, monsieur"],
  [" beaucoup résléchi, ", " beaucoup réfléchi, "],
  ["esfrayant", "effrayant"],
  [". Ensin, ensupposant ", ". Enfin, en supposant "],
  [" descendreà ", " descendre à "],
  ["consluente", "confluente"],
  ["costerait", "coûterait"],
  ["hair", "haïr"],
  ["asfreusement", "affreusement"],
  ["cœil", "œil"],
  [" avanthier, & ", " avant-hier, & "],
  // Found outside the list and read on the scans: a word the line's end broke (p. 171 of tome II), a small capital, and
  // the eleven points the print sets after "s'éloigner" (p. 136 of tome II).
  ["rompue entre nous ? Este ce pour", "rompue entre nous ? Est-ce pour"],
  ["Signé ADELAïDE", "Signé ADELAÏDE"],
  ["s'éloigner..... s'éloigner pour jamais", "s'éloigner........... s'éloigner pour jamais"],
];

/**
 * The print repeats its guillemet at the start of every line of a quotation, and reads "„" for both marks: [as the
 * text has it after ERRATA, as today's typography sets it], each found exactly once (see the header).
 */
export const QUOTES = [
  ["rendre « un", "rendre un"],
  ["« jour", "jour"],
  ["« voilà", "voilà"],
  ["mieux « que", "mieux que"],
  ["bien, « qu", "bien, qu"],
  ["à « Monsieur", "à Monsieur"],
  ["de » t", "de t"],
  ["« Pardonne", "Pardonne"],
  ["force » d", "force d"],
  ["vous, « lui", "vous, lui"],
  ["maître; « c", "maître; c"],
  ["prie, « je", "prie, je"],
  ["pieds » de", "pieds de"],
  ["aussi « ma", "aussi ma"],
  ["me « dit", "me » dit"],
  ["« conçois", "conçois"],
  ["avez, « vous", "avez, vous"],
  ["confiance « me", "confiance me"],
  ["« pour", "pour"],
  ["« trouverez", "trouverez"],
  ["« malheureusement", "malheureusement"],
  ["« mœurs", "mœurs"],
  ["de « l'amour", "de l'amour"],
  ["ici « par", "ici par"],
  ["« atteindre", "atteindre"],
  ["« peut", "» peut"],
  ["« connaissiez", "connaissiez"],
  ["« belle", "belle"],
  ["Ce « n", "Ce n"],
  ["malheureux « ont", "malheureux ont"],
  ["« louable", "louable"],
  ["Je « n", "Je n"],
  ["de « la", "de la"],
  ["« moment", "moment"],
  ["échappe « que", "échappe que"],
  ["taire; « je", "taire; » je"],
  ["quand « j", "quand j"],
  ["je « n'aurai", "je n'aurai"],
  ["outrage « par", "outrage par"],
  ["malheureux, « je", "malheureux, je"],
  ["chères; « elles", "chères; elles"],
  ["à « vos", "à » vos"],
  ["souffrir « de", "souffrir de"],
  ["compatissante, & « je", "compatissante, & je"],
  ["plaint. « O", "plaint. O"],
  ["« secourez", "secourez"],
  ["y « a pas", "y a pas"],
  ["espérer » que", "espérer que"],
  ["étonnement » que", "étonnement que"],
  ["» suis", "suis"],
  ["» signée", "signée"],
  ["» lettre", "lettre"],
  ["On » m", "On m"],
  ["« faut", "faut"],
  ["faire « faire", "faire faire"],
  ["que « nous", "que nous"],
  ["il, « que", "il, » que"],
  ["« Aussi", "» Aussi"],
  ["encore, « à", "encore, à"],
  ["elle » ne", "elle ne"],
  ["» ferait", "ferait"],
  ["important, « par", "important, par"],
  ["à » sa", "à sa"],
  ["« hier", "hier"],
  ["« livrer", "livrer"],
  ["« laissez", "laissez"],
  ["de « Dieu", "de Dieu"],
  ["« conserve", "conserve"],
  ["« amis", "amis"],
  ["je « le", "je le"],
  ["doute « de", "doute de"],
  ["« principes", "principes"],
  ["suivre « que", "suivre que"],
  ["guère, « en", "guère, » en"],
  ["les « uns", "les uns"],
  ["autres « s", "autres s"],
  ["femme « de", "femme » de"],
  ["« femmes", "femmes"],
  ["« Merteuil", "» Merteuil"],
  ["« consens", "consens"],
  ["« avec", "avec"],
  ["« beaucoup", "beaucoup"],
  ["rendue « de", "rendue de"],
  ["« offensés", "offensés"],
  ["« maîtresses", "maîtresses"],
  ["« offre", "offre"],
  ["« chacun", "chacun"],
  ["« puis", "puis"],
  ["« souper", "souper"],
  ["que « j", "que j"],
  ["sur « moi", "sur moi"],
  ["« aurez", "aurez"],
  ["« deux", "deux"],
  ["je « suis", "je suis"],
  ["la « fin", "la fin"],
  ["« perdre", "perdre"],
  ["ici « de", "ici de"],
  ["fourni « le", "fourni le"],
  ["« tiens", "tiens"],
  ["vous, « vous", "vous, vous"],
  ["personne » au", "personne au"],
  ["« sauverez", "sauverez"],
  ["« sauvez", "sauvez"],
  ["« sans", "sans"],
  ["« siècle", "siècle"],
  ["« renonce", "renonce"],
  ["moi « de", "moi de"],
  ["je « l'avoue", "je l'avoue"],
  ["» aimez", "aimez"],
  ["» chérit", "chérit"],
  ["» troublez", "troublez"],
  ["» dont", "dont"],
  ["vous » m", "vous m"],
  ["» pardonnerez", "pardonnerez"],
  ["» espérer", "espérer"],
  ["» offensés", "offensés"],
  ["« Alors", "» Alors"],
  ["» Pardon", "« Pardon"],
  ["que » je", "que je"],
  ["» discours", "discours"],
  ["» profond", "profond"],
  ["» départ", "« départ"],
  ["« donc", "donc"],
  ["« profonde", "profonde"],
  ["sur\n« mon", "sur\nmon"],
  ["« rapprocher", "rapprocher"],
  ["vous\n« reproche", "vous\nreproche"],
  ["je\n« me", "je\nme"],
  ["« Comme", "» Comme"],
  ["« madame", "madame"],
  ["de\n« vous", "de\nvous"],
  ["afin\n« de", "afin\nde"],
  ["« depuis", "depuis"],
  ["«\n\nIci", "»\n\nIci"],
  ["« devoir", "devoir"],
  ["pas.... « Et", "pas.... » Et"],
  ["« avez", "avez"],
  ["que\n« vous", "que\nvous"],
  ["« toujours", "toujours"],
  ["dois. « Je", "dois. » Je"],
  ["« fermeté", "fermeté"],
  ["« bien", "bien"],
  ["« même", "même"],
  ["ouvrage. « Un", "ouvrage. » Un"],
  ["« résolution", "résolution"],
  ["que\n« l", "que\nl"],
  ["emportement.\n« Vous", "emportement.\nVous"],
  ["« prouverai", "prouverai"],
  ["« souhaits", "souhaits"],
  ["« répondit", "» répondit"],
  ["« cruelle", "» cruelle"],
  ["le\n« trouver", "le\ntrouver"],
  ["jamais! «\nJ", "jamais! »\nJ"],
  ["pieds; « vous", "pieds; vous"],
  ["mourir. « En", "mourir. » En"],
  ["« voulu", "voulu"],
  ["troublé. « Je", "troublé. » Je"],
  ["contraint : « Pardon", "contraint : Pardon"],
  ["orages « des", "orages des"],
  ["moins « que", "moins que"],
  ["« calmez", "calmez"],
  ["conjure. « Et", "conjure. » Et"],
  ["Si « vous", "Si vous"],
  ["» — Eh", "— Eh"],
  ["promets, « lui", "promets, » lui"],
  ["« grand", "grand"],
  ["Mais, « repris", "Mais, repris"],
  ["« daignez", "daignez"],
  ["« reste", "reste"],
  ["affaiblir « mon", "affaiblir mon"],
  ["courage. « Et", "courage. » Et"],
  ["« assurances", "assurances"],
  ["« reprenez", "reprenez"],
  ["« doit", "doit"],
  ["vous, & « que", "vous, & que"],
  ["« aujourd", "aujourd"],
  ["pas « le", "pas » le"],
  ["« nécessaire", "nécessaire"],
  ["je « repris", "je repris"],
  ["« — Le", "» — Le"],
  ["il ? — « Là", "il ? — Là"],
  ["« Femme", "» Femme"],
  ["amour « que", "amour que"],
  ["» quel", "quel"],
  ["force : » Non", "force : « Non"],
  ["elle... » A", "elle... « A"],
  ["que « vous", "que vous"],
  ["» Votre", "« Votre"],
  ["elle. « Vous", "elle. » Vous"],
  ["réponse. » Vous", "réponse. « Vous"],
  ["protestations. » Et", "protestations. « Et"],
  ["« soulage", "soulage"],
  ["» avez", "avez"],
  ["» plus", "plus"],
  ["» servira", "servira"],
  ["» entière", "entière"],
  ["vous » n", "vous n"],
  ["regrets. « Ce", "regrets. » Ce"],
  ["mal.\n\n» On", "mal.\n\n« On"],
  ["faute.\n\n» Si donc", "faute.\n\n« Si donc"],
  ["aventure\n» qui", "aventure\nqui"],
  ["» mois", "mois"],
  ["faute.\n\n» Si, par", "faute.\n\n« Si, par"],
  ["amour\n» que", "amour\nque"],
  ["dire,\n» il", "dire,\nil"],
  ["temps\n» que", "temps\nque"],
  ["faute.\n\n» Il", "faute.\n\n« Il"],
  ["» trompée", "trompée"],
  ["» forçait", "forçait"],
  ["» exige", "« exige"],
  ["faute.\n\n» Je", "faute.\n\n« Je"],
  ["crier\n» au", "crier\nau"],
  ["» hommes", "hommes"],
  ["» femmes", "femmes"],
  ["» Crois", "« Crois"],
  ["fait\n» une", "fait\nune"],
  ["» Adieu", "« Adieu"],
  ["» quitte", "quitte"],
  ["Ainsi\n» va", "Ainsi\nva"],
  ["on « me", "on me"],
  ["qui « me", "qui me"],
  ["« avoir", "avoir"],
  ["oui, « je", "oui, je"],
  ["amie, « mon", "amie, mon"],
  ["« malheurs", "malheurs"],
  ["Grand « Dieu", "Grand Dieu"],
  ["on « nous", "on nous"],
  ["« sûre", "sûre"],
  ["« survivre", "survivre"],
  ["qui « m'est", "qui m'est"],
  ["grand « Dieu", "grand » Dieu"],
  ["» & puis", "« & puis"],
  ["« Reprenez", "» Reprenez"],
  ["la. » Elle", "la. « Elle"],
  ["pour\n« vous", "pour\n» vous"],
  ["« sommes", "sommes"],
  ["ne\n« suis", "ne\nsuis"],
  ["» monsieur", "monsieur"],
  ["» galant", "galant"],
  ["» déjà", "déjà"],
  ["« mais", "mais"],
  ["« pardonne", "pardonne"],
  ["« reconnais", "reconnais"],
  ["de\n« reproche", "de\nreproche"],
  ["dont « j", "dont j"],
  ["« finir", "finir"],
];

/**
 * The quotations QUOTES leaves wrong, where the print's repeated guillemets were read otherwise, each read on the
 * page: [as the text has it after QUOTES, as today's typography sets it], each found exactly once.
 */
export const QUOTE_FIXES = [
  // Line-start repeats the word boxes did not place (tome I, letters XXIII, XXXVII, XLIV, LXXIX, LXXVI; tome II).
  ["si digne de faire le bien, me » dit-elle", "si digne de faire le bien, me dit-elle"],
  ["Je ne mérite, lui « répondis-je", "Je ne mérite, lui répondis-je"],
  ["vous suivre. Eh ! » peut-être", "vous suivre. Eh ! peut-être"],
  ["vous le taire ; » je me faisais", "vous le taire ; je me faisais"],
  ["celle-ci, ajouta-t-il, » que j'ai lieu", "celle-ci, ajouta-t-il, que j'ai lieu"],
  ["de la campagne. » Aussi, sans mon zèle", "de la campagne. Aussi, sans mon zèle"],
  ["louez aujourd'hui « perdrait-elle", "louez aujourd'hui perdrait-elle"],
  ["rendre à vos vertus « comme à vos appas", "rendre à vos vertus comme à vos appas"],
  ["c'est à » vos pieds, c'est dans votre sein que je déposerai « mes peines", "c'est à vos pieds, c'est dans votre sein que je déposerai mes peines"],
  ["& que je « ne la dois", "& que je ne la dois"],
  ["service de monsieur, « je n'aurais eu", "service de monsieur, je n'aurais eu"],
  ["on ne manque guère, » en courant", "on ne manque guère, en courant"],
  ["à tout prendre , ces « autres-là", "à tout prendre , ces autres-là"],
  ["a-t-il ajouté, » d'aller vous en renouveler", "a-t-il ajouté, d'aller vous en renouveler"],
  ["la femme » de Paris qui a eu le moins", "la femme de Paris qui a eu le moins"],
  ["Pour moi, « ajouta-t-il", "Pour moi, ajouta-t-il"],
  ["la vertu de madame de » Merteuil, qu'après avoir crevé six chevaux à lui « faire ma cour", "la vertu de madame de Merteuil, qu'après avoir crevé six chevaux à lui faire ma cour"],
  ["l'hommage avant mon « départ", "l'hommage avant mon départ"],
  ["il a pour » vous l'amitié la plus tendre ; l'amitié unie au désir « ressemble", "il a pour vous l'amitié la plus tendre ; l'amitié unie au désir ressemble"],
  // Letter CXXV (pp. 222–229 of tome II).
  ["« Ah ! » cruelle, me suis-je écrié, peut-il exister pour moi un « bonheur", "« Ah ! cruelle, me suis-je écrié, peut-il exister pour moi un bonheur"],
  ["& je l'ai troublé. » Je me dévoue pour votre tranquillité, & je la trouble encore. « Ensuite", "& je l'ai troublé. Je me dévoue pour votre tranquillité, & je la trouble encore. » Ensuite"],
  ["mais contraint : Pardon, madame", "mais contraint : « Pardon, madame"],
  ["n'est-ce pas » le fruit de vos propres réflexions ? & ne sont-ce pas « elles", "n'est-ce pas le fruit de vos propres réflexions ? & ne sont-ce pas elles"],
  ["Et quel est-il ? » — Le seul", "Et quel est-il ? — Le seul"],
  ["répondez-moi, « quel est-il ? — Là je la", "répondez-moi, quel est-il ? — » Là je la"],
  ["forte & puissante : » Femme adorable, lui dis-je en risquant « l'enthousiasme", "forte & puissante : « Femme adorable, lui dis-je en risquant l'enthousiasme"],
  ["il le faut ! » — Non, s'écria-t-elle... « A ce dernier", "il le faut ! — Non, s'écria-t-elle... » A ce dernier"],
  // Letter CXLI: the letter the marquise sends Valmont to copy, each of its lines opened by the print's guillemet.
  ["c'est une loi de » la nature", "c'est une loi de la nature"],
  ["Ce n'est pas ma faute. » Aujourd hui, une femme que j'aime éperdument, « exige", "Ce n'est pas ma faute. Aujourd hui, une femme que j'aime éperdument, exige"],
  ["très-bon ; » si tu le trouves", "très-bon ; si tu le trouves"],
  // Letter CXLIX (p. 231 of tome II).
  ["grand » Dieu ! « & puis d'une voix forte, mais oppressée : » Reprenez-la ! reprenez-la. « Elle", "grand Dieu ! » & puis d'une voix forte, mais oppressée : « Reprenez-la ! reprenez-la. » Elle"],
];

/** Applies a list of [from, to], each of which must be found exactly once. */
function applyAll(text, list, what) {
  let out = text;
  for (const [from, to] of list) {
    const found = out.split(from).length - 1;
    if (found !== 1) throw new Error(`${ID}: ${what} ${JSON.stringify(from)} found ${found} times`);
    out = out.replace(from, () => to);
  }
  return out;
}

/** A line's typography: a straight apostrophe is ’, no space before a comma (the print's loose setting), then French spacing. */
const typography = (line) => frenchSpacing(line.replace(/'/g, "’").replace(/\s+,/g, ","));

/** A superscription as a label's words: lower case, the names in their own case, the print's capital A that stands for À as "à". */
function superscription(lines) {
  let text = lines.join(" ").replace(/\s+/g, " ").trim();
  for (const [slip, word] of LABEL_SLIPS) text = text.replaceAll(slip, word);
  text = text.replace(/\.$/, "").replace(/\.{2,}$/, "...");
  const names = new Map(NAMES.map((name) => [name.toLowerCase(), name]));
  const cased = text
    .toLowerCase()
    .replace(/[\p{L}]+/gu, (word) => names.get(word) ?? (word === "a" ? "à" : word))
    .replace(/\bm\. /g, "M. ");
  return typography(cased[0].toUpperCase() + cased.slice(1));
}

/** A roman numeral. */
export function roman(n) {
  const table = [["C", 100], ["XC", 90], ["L", 50], ["XL", 40], ["X", 10], ["IX", 9], ["V", 5], ["IV", 4], ["I", 1]];
  let out = "";
  for (const [letter, value] of table) while (n >= value) (out += letter), (n -= value);
  return out;
}

/** The text as paragraphs: the sources joined, ERRATA and QUOTES applied, the note calls and the furniture taken out. */
export function paragraphsOf(sources) {
  let text = applyAll(sources.map((s) => s.text.trim()).join("\n\n"), ERRATA, "erratum");
  text = applyAll(text, QUOTES, "quotation");
  // The prose lines Surya kept inside these paragraphs, and its spacing of the marks, are any space or none here.
  for (const [from, to] of QUOTE_FIXES) {
    const pattern = new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s*"), "g");
    const found = text.match(pattern)?.length ?? 0;
    if (found !== 1) throw new Error(`${ID}: quotation ${JSON.stringify(from)} found ${found} times`);
    text = text.replace(pattern, () => to);
  }
  let calls = 0;
  text = text.replace(/ ?\((?:1|2|I|i)\)/g, () => {
    calls++;
    return "";
  });
  if (calls !== CALLS) throw new Error(`${ID}: ${calls} note calls, not ${CALLS}`);
  const out = [];
  const furniture = new Set();
  const joined = new Set();
  for (const paragraph of text.split(/\n\n+/).map((p) => p.trim()).filter(Boolean)) {
    const f = FURNITURE.findIndex((line, i) => line === paragraph && !furniture.has(i));
    if (f >= 0) {
      furniture.add(f);
      continue;
    }
    const join = JOINS.find((words) => paragraph.startsWith(words));
    if (join) {
      joined.add(join);
      out[out.length - 1] += ` ${paragraph}`;
      continue;
    }
    out.push(paragraph);
  }
  if (furniture.size !== FURNITURE.length) throw new Error(`${ID}: furniture not found: ${FURNITURE.filter((_, i) => !furniture.has(i)).join(", ")}`);
  for (const words of JOINS) if (!joined.has(words)) throw new Error(`${ID}: no paragraph opens with "${words}"`);
  return out;
}

/** A letter's heading: "PREMIÈRE LETTRE.", "LETTRE XLI.", "SUITE DE LA LETTRE XL." (Surya's misreadings of the numerals aside). */
const HEADING = /^(?:PREMIÈRE LETTRE|L[EÉ]TTRE [CLXVI]+|SUITE DE LA LETTRE [CLXVI]+)\.?(?: \.)?$/;
/** A letter's place and date, on a line of its own. */
const DATE = /^(?:De|Du château|Au château|Toujours du château|Paris|Bastia|Écrite de)\b.{0,40}\b(?:17|1er|\d{1,2}) ?(?:[a-zéû]+ )?17\.*.*$|^De[ .]*,? ?ce \d/;

/**
 * The work's sections, [{ label, paragraphs }]: the Avertissement, the Préface and each letter, each paragraph
 * { text, kind, before } as madame-bovary.mjs's carriedSections and groupSection take them (see the header).
 */
export function sectionsOf(sources) {
  const paragraphs = paragraphsOf(sources);
  const sections = [];
  let letter = 0;
  let suite = false;
  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i];
    if (p === "AVERTISSEMENT" && paragraphs[i + 1] === "DE L'ÉDITEUR.") {
      sections.push({ label: "Avertissement de l’éditeur", paragraphs: [] });
      i++;
      continue;
    }
    if (p === "PRÉFACE" && paragraphs[i + 1] === "DU RÉDACTEUR.") {
      sections.push({ label: "Préface du rédacteur", paragraphs: [] });
      i++;
      continue;
    }
    if (HEADING.test(p)) {
      const sup = paragraphs[++i];
      if (/\p{Ll}/u.test(sup)) throw new Error(`${ID}: no superscription after ${p}: ${JSON.stringify(sup)}`);
      const isSuite = p.startsWith("SUITE");
      if (isSuite) suite = true;
      else letter++;
      const number = isSuite ? "XL" : roman(letter);
      sections.push({ label: `${isSuite ? "Suite de la lettre" : "Lettre"} ${number}. ${superscription(sup.split("\n"))}`, paragraphs: [] });
      continue;
    }
    if (!sections.length) throw new Error(`${ID}: text before the Avertissement: ${JSON.stringify(p.slice(0, 60))}`);
    const out = sections.at(-1).paragraphs;
    const previous = out.at(-1);
    const verse = VERSE.find((first) => p.startsWith(first));
    const lines = verse || DATE.test(p) || !/\p{Ll}{2}/u.test(p) || /^\(.*\)\.?$/s.test(p) || /^(?:MADAME|Monsieur|MONSIEUR),$/.test(p);
    if (lines) {
      const text = p.split("\n").map((line) => typography(line.trim())).join("\n");
      const kind = verse ? "verse" : "lines";
      out.push({ text, kind, before: "\n" });
      continue;
    }
    const text = typography(p.replace(/\s*\n\s*/g, " "));
    out.push({ text, kind: "prose", before: !previous || previous.kind !== "prose" ? "\n" : " " });
  }
  if (letter !== LETTERS || !suite) throw new Error(`${ID}: found ${letter} letters${suite ? "" : " and no rest of letter XL"}`);
  return sections;
}

/** The paragraphs before which the print leaves a quotation open, closed at the end of the paragraph before (the letter copied in letter CXLI). */
const CLOSE_BEFORE = ["De vous dire, vicomte"];

/** The paragraphs and lines that reopen with « a quotation the one before leaves open (a letter a letter copies). */
const REOPENED = 6;

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Dangerous Liaisons",
  language: "fr",
  author: "Pierre Choderlos de Laclos",
  category: "novels",
  yearLabel: "1782",
  description:
    "Par jeu, par vengeance et par vanité, la marquise de Merteuil et le vicomte de Valmont entreprennent de perdre la jeune Cécile Volanges et la vertueuse présidente de Tourvel, roman par lettres dont les libertins finissent eux-mêmes ruinés et déshonorés.",
  caution: "ocr",
  books: [
    {
      title: TITLE,
      load: () => ocrSources(SOURCE, SHA256),
      units: (sources, helpers) => {
        const sections = carriedSections(sectionsOf(sources), { id: ID, reopened: REOPENED, closeBefore: CLOSE_BEFORE });
        const units = sections.flatMap(({ label, paragraphs }) => groupSection(paragraphs, helpers, { id: ID, section: label }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
