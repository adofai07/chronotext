// Le Ventre de Paris, Émile Zola (L'État, 1873; G. Charpentier, 1873).
//
// Source: French Wikisource, "Le Ventre de Paris" (ROOT, pinned at revision 9099965), whose table lists the six
// chapter pages (PAGES), each pinned to its revision and read as MediaWiki renders it (wsRenderedPages in
// scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module checks that the table
// lists those pages, in that order. The pages transclude the scan "Emile Zola - Le Ventre de Paris.djvu" (BnF ark
// bpt6k64585r), whose 358 pages are all validated, proofread twice (checkQuality throws for any page below
// proofread); the headings and paragraphs taken are pinned by their digest (PARAGRAPHS_SHA256), so that a
// proofreader's later change to a scan page fails loudly.
//
// Edition: G. Charpentier, Paris, 1878, a printing of the first edition in book form (1873), after the serial in
// L'État. Zola did not revise the text of his Charpentier editions, so it is also his final text. The validated
// transcription is chosen as the source; Project Gutenberg #6470, which Distributed Proofreaders made from the Gallica
// images of a Charpentier printing whose words and punctuation are this one's, served to check it.
//
// The transcription is less faithful to its scan than its status says: in places it gives the text of a later edition,
// in today's spelling and punctuation. So it was collated word by word with two witnesses read from the same print
// independently of it, the scan's own text layer (the BnF's OCR, in the DjVu file) and the Gutenberg text, and every
// word where both read otherwise was read on the page image; its commas and stops (, ; : ! ?) were collated with the
// Gutenberg text, whose marks 11 places sampled on the scan all bore out. The print's reading is restored where it
// differs (ERRATA, 180 places, each with its scan page): its spelling ("rhythmés", "contre-cœur", "roidissait",
// "Norwége", "abatage", "tablettière", "mic-mac"), its words ("Quenu renchérissait", "aux baquets", "d'une voix
// aiguë", "aucuns renseignements") and its punctuation ("à un tel point, qu'il", "le fourneau, dans lequel"), but
// where the Gutenberg text sets a comma no reading could hold ("d'un, rire nerveux") or the comparison could not place
// the mark (next to a stop, or in words met twice), about thirty places left as transcribed. Where the transcription
// mends a slip of the print without marking it ("qu'on chargeaient", "elle marchai", "presques roses"), the mended
// reading stays, as the marked corrections do; and the sculptor's name, which the print sets "Jean Gonjeon" and the
// transcription keeps, is read "Jean Goujon". Three pages read whole against the scan (108, 213 and 352, about 1,000
// words) differ from the text as built nowhere but in the print's own slips.
//
// What is taken: the six chapters, from "Au milieu du grand silence, et dans le désert de l'avenue" to "Quels gredins
// que les honnêtes gens !". The novel has no preface, and the print closes on its last line, with no "FIN". Left out:
// the table of contents (not part of the original work, as the page says) and Wikisource's header.
//
// Cleaning: French spacing is set on every paragraph as it is read (frenchSpacing in scripts/lib/french-spacing.mjs:
// U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a dash, U+00A0 after one that opens
// a line or follows punctuation), since the rendering gives its no-break spaces as spaces. Italics go, the print's
// hyphen after "très" stays ("très-élevée"), and the transcription's accents on capitals stay ("À" where the print sets
// "A", as French typography sets them now). A Roman numeral the transcription sets in capitals by its style is read in
// capitals ("Charles X", "Napoléon III"), and the shop's sign it sets in small capitals, typed in lower case, in
// capitals ("le nom de QUENU-GRADELLE"), as the print sets them (printedCase in la-bete-humaine.mjs). The
// transcription marks the print's misprints it corrects ({{corr}}): the two here mend a word that does not agree and
// are taken (MISPRINTS: "semblaient avoir garder la souplesse", "toute les chambres"). The module throws on a
// correction it has not decided.
//
// Sections: "Chapitre I" to "Chapitre VI", long chapters (the third runs over 80 pages of the scan) that the print
// parts by nothing but its paragraphs.
//
// Grouping: groupSection from madame-bovary.mjs, chapter by chapter (no chapter has a scene break), through the reader
// la-bete-humaine.mjs gives the Zola novels it reads from fr.wikisource (zolaPages, zolaChapters, zolaUnits): each
// sentence longer than a card cut at its clauses, after a comma where no ; or : will do, a fragment too short for a
// passage of its own joined to a neighbour, nothing left out, and every passage read back against the text, character
// by character, which proves that nothing is lost, repeated or changed. The only characters a passage may add are the
// guillemets grouping sets where it cuts a quotation, with their narrow no-break space, recorded as its `opens` and
// `closes`.

import { zolaChapters, zolaPages, zolaUnits } from "./la-bete-humaine.mjs";

const ID = "le-ventre-de-paris";
const TITLE = "Le Ventre de Paris";

/** The root page, whose table lists the chapter pages: [title, pinned revid]. */
const ROOT = ["Le Ventre de Paris", 9099965];
/** The chapter pages, in order: [subpage, pinned revid]. */
export const PAGES = [
  ["I", 5745578],
  ["II", 5745579],
  ["III", 5745580],
  ["IV", 5745581],
  ["V", 5745582],
  ["VI", 5745583],
];
/** The SHA-256 of the pages' headings and paragraphs as read (see zolaChapters in la-bete-humaine.mjs). */
const PARAGRAPHS_SHA256 = "b7e6b3ab079fad85c22f307b76b7b572d684428a98138883ec3c2d87c7f43812";

/** The print's misprints the transcription corrects, each [print, correction, times], with its scan page. */
export const MISPRINTS = [
  ["garder", "gardé", 1], // scan page 273: "dont ses doigts déliés semblaient avoir gardé la souplesse"
  ["toute", "toutes", 1], // scan page 311: "D’abord, toutes les chambres, en face, à droite, à gauche"
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [];
/**
 * Where the transcription departs from the scan, each read on the page image of the scan page given: [subpage, the
 * transcription's words, the print's] (see corrected in la-bete-humaine.mjs). The transcription modernises the print's
 * spelling in places ("rythmés", "contrecœur", "raidissait", "Norvège", "abattage", "micmac" for the print's
 * "rhythmés", "contre-cœur", "roidissait", "Norwége", "abatage", "mic-mac") and takes readings from another edition
 * ("réfléchissait", "haquets", "une voie aiguë" for the print's "renchérissait", "baquets", "une voix aiguë"), and sets
 * its commas as they are set today ("à un tel point qu'il" for the print's "à un tel point, qu'il"). One is a misprint
 * of the print's own, the sculptor's name set "Gonjeon", which the transcription keeps.
 */
export const ERRATA = [
["I", "cahots rythmés", "cahots rhythmés"], // scan page 1
["I", "ses légumes reprit de", "ses légumes, reprit de"], // scan page 2
  ["I", "d’une voiture butant contre", "d’une voiture buttant contre"], // scan page 8
  ["I", "le bourraient de coups de poing.", "le bourraient de coups de poings."], // scan page 11
  ["I", "une centaine, parqués au", "une centaine parqués au"], // scan page 12
  ["I", "arrivaient toujours, les cris", "arrivaient toujours ; les cris"], // scan page 14
  ["I", "les marchands de vin ôtaient", "les marchands de vins ôtaient"], // scan page 16
  ["I", "flammes bleue et rose", "flammes bleues et roses"], // scan page 22
  ["I", "deux étages de toiture", "deux étages de toitures"], // scan page 28
  ["I", "des roses teintés de lait", "des roses teintées de lait"], // scan page 30
  ["I", "de la police le mettaient au supplice", "de la police, le mettait au supplice"], // scan page 33
  ["I", "de navets, recommençait.", "de navets, recommençaient."], // scan page 34
  ["I", "flancs craquaient partaient pour", "flancs craquaient, partaient pour"], // scan page 34
  ["I", "fût sec ; des tas", "fût sec : des tas"], // scan page 34
  ["I", "perdit Lacaille, rue Vauvilliers", "perdit Lacaille rue Vauvilliers"], // scan page 34
  ["I", "veaux entiers, emmaillotés d’une nappe", "veaux entiers, emmaillottés d’une nappe"], // scan page 35
  ["I", "Certains tas étaient si hauts,", "Certains tas étaient si haut,"], // scan page 36
  ["I", "la coiffure, et les", "la coiffure ; et les"], // scan page 36
  ["I", "tandis que les boueux jetaient", "tandis que des boueux jetaient"], // scan page 41
  ["I", "la boutique, qui était", "la boutique qui était"], // scan page 43
  ["II", "la maison creusa un", "la maison, creusa un"], // scan page 49
  ["II", "tel point qu’il", "tel point, qu’il"], // scan page 49
  ["II", "dans un état à contrecœur", "dans un état à contre-cœur"], // scan page 50
  ["II", "après avoir essayé tous les métiers", "après avoir essayé de tous les métiers"], // scan page 51
  ["II", "son père, le cadet", "son père ; le cadet"], // scan page 51
  ["II", "Quenu réfléchissait.", "Quenu renchérissait."], // scan page 57
  ["II", "suite ; puis il n", "suite ; puis, il n"], // scan page 69
  ["II", "apprenti, Léon, n’avait", "apprenti, Léon n’avait"], // scan page 70
  ["II", "Des rais de soleil", "Des raies de soleil"], // scan page 74
  ["II", "on ne l’appela bientôt plus que la Sarriette", "on ne l’appela bientôt que la Sarriette"], // scan page 76
  ["II", "si je te revois encore avec ce petit torchon", "si je te revois avec ce petit torchon"], // scan page 78
  ["II", "lui apparaissait au-dessus", "lui apparaissait, au-dessus"], // scan page 79
  ["II", "le côté des andouilles, de saucisses", "le côté des andouilles, des saucisses"], // scan page 81
  ["II", "matin même, le pauvre", "matin même le pauvre"], // scan page 82
  ["II", "elle coupait les bardes", "elle coupait des bardes"], // scan page 83
  ["II", "ses paupières annonçait quelque", "ses paupières, annonçait quelque"], // scan page 86
  ["II", "prendre un vermouth chez", "prendre un vermout chez"], // scan page 90
  ["II", "quel micmac il y a", "quel mic-mac il y a"], // scan page 91
  ["II", "d’une voie aiguë", "d’une voix aiguë"], // scan page 93
  ["II", "— Et ! c’est l’amant", "— Eh ! c’est l’amant"], // scan page 93
  ["II", "été insolente ; c’est", "été insolente, c’est"], // scan page 93
  ["II", "l’envoyer au collége", "l’envoyer au collège"], // scan page 96
  ["II", "pierres d’abattage des resserres", "pierres d’abatage des resserres"], // scan page 97
  ["II", "par moments, pour ramener", "par moments pour ramener"], // scan page 103
  ["II", "le fourneau dans lequel", "le fourneau, dans lequel"], // scan page 108
  ["III", "emmailloté de flanelle", "emmaillotté de flanelle"], // scan page 115
  ["III", "des revendeuses tandis que", "des revendeuses, tandis que"], // scan page 116
  ["III", "par la vague, irisée et fondues", "par la vague, irisées et fondues"], // scan page 118
  ["III", "le matin achevaient longuement", "le matin, achevaient longuement"], // scan page 119
  ["III", "tandis que la tabletière, au-dessus", "tandis que la tablettière, au-dessus"], // scan page 120
  ["III", "Il regardait la tabletière", "Il regardait la tablettière"], // scan page 120
  ["III", "la grande tabletière brune, sur", "la grande tablettière brune, sur"], // scan page 122
  ["III", "coupée des histoires de quartier", "coupée des histoires du quartier"], // scan page 125
  ["III", "pins de Norvège", "pins de Norwége"], // scan page 126
  ["III", "ses preuves, il le", "ses preuves ; il le"], // scan page 129
  ["III", "la grande tabletière brune qui", "la grande tablettière brune qui"], // scan page 131
  ["III", "dans une poignée de main, lui glissa", "dans une poignée de mains, lui glissa"], // scan page 134
  ["III", "coups de poing échangés", "coups de poings échangés"], // scan page 137
  ["III", "de police des récits", "de police, des récits"], // scan page 137
  ["III", "se raidissait, dépassait", "se roidissait, dépassait"], // scan page 139
  ["III", "les cornes de sa marmotte", "les cornes de sa marmote"], // scan page 140
  ["III", "Florent songeait à quitter sa place", "Florent songeait à quitter la place"], // scan page 144
  ["III", "de doigt, avait vidé", "de doigt avait vidé"], // scan page 145
  ["III", "dormir debout sur les", "dormir debout, sur les"], // scan page 148
  ["III", "grossier comme un routier.", "grossier comme un roulier."], // scan page 149
  ["III", "toute gonflée et tout empourprée", "toute gonflée et toute empourprée"], // scan page 152
  ["III", "marbre. Là il regardait", "marbre. Là, il regardait"], // scan page 154
  ["III", "disait-elle, c’est", "disait-elle c’est"], // scan page 157
  ["III", "comme ça aux premières", "comme ça, aux premières"], // scan page 158
  ["III", "grande flamme, la lampe", "grande flamme ; la lampe"], // scan page 160
  ["III", "en demi-gros, des mots très-longs", "en demi-gros, les mots très-longs"], // scan page 164
  ["III", "si étroitement qu’on", "si étroitement, qu’on"], // scan page 165
  ["III", "voir. Partout, il vantait", "voir. Partout il vantait"], // scan page 172
  ["III", "les voix le plus écoutées", "les voix les plus écoutées"], // scan page 176
  ["III", "des poignées de main à lui démancher", "des poignées de mains à lui démancher"], // scan page 178
  ["III", "pinçait fortement au gras", "pinçait fortement, au gras"], // scan page 180
  ["III", "donnait des poignées de main plus rudes", "donnait des poignées de mains plus rudes"], // scan page 181
  ["III", "cette heure, sait que", "cette heure sait que"], // scan page 188
  ["III", "le corps, à Pauline", "le corps à Pauline"], // scan page 192
  ["IV", "se donnaient des coups de pied, sous les couvertures", "se donnaient des coups de pieds, sous les couvertures"], // scan page 197
  ["IV", "aux haquets, aux camions", "aux baquets, aux camions"], // scan page 198
  ["IV", "des Halles, avec un", "des Halles avec un"], // scan page 201
  ["IV", "qui arrivent par douzaines", "qui arrivent par douzaine"], // scan page 204
  ["IV", "c’était avec des précautions infinies", "c’était avec de précautions infinies"], // scan page 204
  ["IV", "là surtout dans ta", "là surtout, dans ta"], // scan page 206
  ["IV", "près des tables d’abattage", "près des tables d’abatage"], // scan page 207
  ["IV", "d’eux n’avaient", "d’eux, n’avaient"], // scan page 207
  ["IV", "paquets de pieds de mouton qu’on", "paquets de pieds de moutons qu’on"], // scan page 211
  ["IV", "les têtes de moutons, d’un coup", "les têtes de mouton, d’un coup"], // scan page 211
  ["IV", "yeux fermés rien qu", "yeux fermés, rien qu"], // scan page 213
  ["IV", "épanouissait, lorsque, cédant à", "épanouissait, lorsque cédant à"], // scan page 216
  ["IV", "des tablettes des franges", "des tablettes, des franges"], // scan page 217
  ["IV", "des cache-peigne à trois étages", "des cache-peignes à trois étages"], // scan page 217
  ["IV", "fille crevée, ramassée à", "fille crevée ramassée à"], // scan page 218
  ["IV", "une nuit entre deux", "une nuit, entre deux"], // scan page 222
  ["IV", "bon ordre, je t", "bon ordre ; je t"], // scan page 224
  ["IV", "Il se sentit traité en parent", "Il se sentit traiter en parent"], // scan page 225
  ["IV", "Ah ? dit-elle en riant, ce sont", "Ah ! dit-elle en riant, ce sont"], // scan page 229
  ["IV", "aux pierres d’abattage…", "aux pierres d’abatage…"], // scan page 232
  ["IV", "de Marjolin, qui lui", "de Marjolin ; qui lui"], // scan page 232
  ["IV", "aux pierres d’abattage, dans la clarté", "aux pierres d’abatage, dans la clarté"], // scan page 233
  ["IV", "il lui expliqua l’abattage", "il lui expliqua l’abatage"], // scan page 234
  ["IV", "grisait. Maintenant, il n", "grisait. Maintenant il n"], // scan page ?
  ["IV", "pierre d’abattage. À ce moment", "pierre d’abatage. À ce moment"], // scan page 235
  ["IV", "une des tables d’abattage, un de ses jeux", "une des tables d’abatage, un de ses jeux"], // scan page 238
  ["IV", "qui serrait la main de Florent", "qui serrait la main à Florent"], // scan page 238
  ["IV", "pas de l’art avec la science", "pas de l’art avec de la science"], // scan page 241
  ["IV", "panés, me donnaient des gris", "panés, me donnait des gris"], // scan page 242
  ["IV", "si indécente qu’elle", "si indécente, qu’elle"], // scan page 242
  ["IV", "si démesurément que leurs", "si démesurément, que leurs"], // scan page 246
  ["IV", "ou à coups de pied. C’est pourquoi", "ou à coups de pieds. C’est pourquoi"], // scan page 248
  ["IV", "les Méhudin sont des Gras", "les Méhudins sont des Gras"], // scan page 248
  ["IV", "— Et madame François ?", "— Eh madame François ?"], // scan page 249
  ["IV", "l’horizon que leurs", "l’horizon, que leurs"], // scan page 249
  ["IV", "les odeurs était suffocantes", "les odeurs étaient suffocantes"], // scan page 249
  ["V", "soie noire avec son", "soie noire, avec son"], // scan page 250
  ["V", "En 93, ça s’est passé", "En 93, ça c’est passé"], // scan page 251
  ["V", "laissa doucement tomber la double porte", "laissa doucement retomber la double porte"], // scan page 251
  ["V", "que ce serait plus gai avec des lumières", "que cela serait plus gai avec des lumières"], // scan page 253
  ["V", "la sacristie où il", "la sacristie, où il"], // scan page 254
  ["V", "bien choisis que l", "bien choisis, que l"], // scan page 255
  ["V", "par arrondissement, ayant chacune", "par arrondissement ayant chacune"], // scan page 257
  ["V", "se rengorgea, dit que", "se rengorgea ; dit que"], // scan page 260
  ["V", "si étroites qu’elles", "si étroites, qu’elles"], // scan page 261
  ["V", "Jean Gonjeon", "Jean Goujon"], // scan page 262: the print's misprint, which the transcription keeps
  ["V", "tel saisissement qu’elle", "tel saisissement, qu’elle"], // scan page 267
  ["V", "À votre place, je la regarderais.", "À votre place, je regarderais."], // scan page 268
  ["V", "qui était tout égayée", "qui était toute égayée"], // scan page 268
  ["V", "les canadas sanguines, les châtaigniers couperosées", "les canada sanguines, les châtaignier couperosées"], // scan page 270
  ["V", "celle de son menton, celles des coins", "celle de son menton, celle des coins"], // scan page 271
  ["V", "auprès de l’arôme de vie", "auprès de l’arome de vie"], // scan page 271
  ["V", "En bas, la cave était très-sombre", "En bas, la cave est très-sombre"], // scan page 272
  ["V", "ai fini, qu’elle", "ai fini ; qu’elle"], // scan page 272
  ["V", "il faut bien tout faire passer", "il faut tout faire passer"], // scan page 273
  ["V", "Trois bries, sur des planches", "Trois brie, sur des planches"], // scan page 275
  ["V", "Les roqueforts, eux aussi", "Les roquefort, eux aussi"], // scan page 275
  ["V", "les camemberts, d’un fumet", "les camembert, d’un fumet"], // scan page 275
  ["V", "la peau des olivets", "la peau des olivet"], // scan page 276
  ["V", "infection telle que des", "infection telle, que des"], // scan page 276
  ["V", "elles rapprochèrent leurs têtes", "elles rapprochèrent leur tête"], // scan page 278
  ["V", "tandis que les bries y mettaient", "tandis que les brie y mettaient"], // scan page 279
  ["V", "une reprise suffocante du livarot", "une reprise suffoquante du livarot"], // scan page 279
  ["V", "tous les mercredis soir,", "tous les mercredis soirs,"], // scan page 279
  ["V", "fut partie, seulement il", "fut partie ; seulement il"], // scan page 283
  ["V", "d’elle que la", "d’elle, que la"], // scan page 288
  ["V", "tel point qu’elle", "tel point, qu’elle"], // scan page 290
  ["V", "l’empereur étaient pour", "l’empereur, étaient pour"], // scan page 293
  ["V", "fourni aucun renseignement précis", "fourni aucuns renseignements précis"], // scan page 296
  ["V", "son rival le mettait", "son rival, le mettait"], // scan page 297
  ["V", "En tout cas, ce n’est pas encore", "En tous cas, ce n’est pas encore"], // scan page 298
  ["V", "de baronnes vendues à", "de baronnes, vendues à"], // scan page 298
  ["V", "paroles. Charvet, qui rencontrait", "paroles. Charvet qui rencontrait"], // scan page 300
  ["V", "grand poète que vous êtes", "grand poëte que vous êtes"], // scan page 302
  ["V", "cédant à une tristesse maternelle", "cédant à une tendresse maternelle"], // scan page 308
  ["V", "Un soir le dénoûment", "Un soir, le dénoûment"], // scan page 312
  ["V", "aux cadeaux qu’elle", "aux cadeaux, qu’elle"], // scan page 313
  ["V", "Je marquerai les acomptes en marge", "Je marquerai les à-compte en marge"], // scan page 314
  ["V", "toute tachée de gros bâtons", "toute tachée des gros bâtons"], // scan page 319
  ["V", "vint brusquement l’étonna", "vint brusquement, l’étonna"], // scan page 320
  ["V", "si navré qu’il", "si navré, qu’il"], // scan page 323
  ["V", "Les temps froids les raidissaient", "Les temps froids les roidissaient"], // scan page 324
  ["V", "des baies de Norvège", "des baies de Norwége"], // scan page 324
  ["V", "c’était la boucherie et la triperie", "c’étaient la boucherie et la triperie"], // scan page 325
  ["V", "de verdure jetées au fumier", "de verdures jetées au fumier"], // scan page 325
  ["VI", "la nuque avait des", "la nuque, avait des"], // scan page 327
  ["VI", "cheveux blonds, allait derrière", "cheveux blonds allait derrière"], // scan page 328
  ["VI", "tellement pâle qu’il", "tellement pâle, qu’il"], // scan page 330
  ["VI", "les ramiers des Tuileries", "les ramiers des Tuilleries"], // scan page 331
  ["VI", "à Cayenne sont encore", "à Cayenne, sont encore"], // scan page 331
  ["VI", "quelqu’un les yeux", "quelqu’un, les yeux"], // scan page 331
  ["VI", "deux hommes, vint secouer", "deux hommes vint secouer"], // scan page 333
  ["VI", "si violemment qu’elles", "si violemment, qu’elles"], // scan page 336
  ["VI", "grand’chose, mais ce", "grand’chose mais ce"], // scan page 340
  ["VI", "elles s’examinèrent à nouveau", "elles s’examinèrent de nouveau"], // scan page 343
  ["VI", "ouvrait un robinet", "ouvrait son robinet"], // scan page 348
  ["VI", "Le commissaire qui l", "Le commissaire, qui l"], // scan page 351
  ["VI", "dire ça à cette", "dire ça, à cette"], // scan page 353
  ["VI", "se regardèrent serrés dans", "se regardèrent, serrés dans"], // scan page 354
  ["VI", "sa gauche lui porta", "sa gauche, lui porta"], // scan page 357
  ["VI", "venaient leur acheter leurs cigares", "venaient lui acheter leurs cigares"], // scan page 357
];

/** The chapters as sections (see zolaChapters in la-bete-humaine.mjs). */
export const sectionsOf = (pages) =>
  zolaChapters(pages, {
    id: ID,
    pages: PAGES,
    parts: [{ heading: null, label: null, chapters: PAGES.length }],
    errata: ERRATA,
    numerals: 3,
    smallCaps: 1,
    misprints: MISPRINTS,
    printed: PRINTED,
    sha256: PARAGRAPHS_SHA256,
  });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Belly of Paris",
  language: "fr",
  author: "Émile Zola",
  category: "novels",
  yearLabel: "1873",
  description: "Évadé du bagne de Cayenne, Florent revient à Paris chez son frère Quenu, charcutier prospère au bord des Halles, se fait inspecteur à la marée et complote contre l'Empire, jusqu'à ce que sa belle-sœur, la belle Lisa, le dénonce.",
  books: [
    {
      title: TITLE,
      load: (helpers) => zolaPages(helpers, { id: ID, root: ROOT, pages: PAGES }),
      units: (pages, helpers) => {
        const units = zolaUnits(sectionsOf(pages), helpers, { id: ID });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
