// Cartas de relación (Letters from Mexico): the five letters in which the conquest of Mexico was reported to Charles V,
// from the Veracruz council's letter of 10 July 1519, which stands for Cortés' own first letter, now lost, through his
// second (Segura de la Frontera, 30 October 1520: the march inland, Tenochtitlan and Moctezuma, the Noche Triste), his
// third (Coyoacán, 15 May 1522: the siege and fall of the city), his fourth (Tenochtitlan, 15 October 1524: the
// rebuilding and the expeditions south) and his fifth (Tenochtitlan, 3 September 1526: the march to the Hibueras and
// back). Hernán Cortés is the author of the four that bear his name; the first is signed by the council of the Villa
// Rica de la Veracruz, as every edition since the Vienna codex's discovery prints it in place of his.
//
// Source: a scan of Pascual de Gayangos' edition, Cartas y relaciones de Hernan Cortés al emperador Carlos V (Paris,
// Imprenta Central de los Ferro-carriles, A. Chaix y Cª, 1866), archive.org's cartasyrelacione00cort (the University of
// Toronto's copy, 400 ppi; its PDF, SHA-256 48b57003b73c6e65f08626986d9bb748402594a40dee71320902e95166664206, is kept
// as .cache/ocr/dl/ia/cartasyrelacione00cort.pdf). Gayangos (died 1897) printed the first and fifth letters from their
// copies in the Vienna codex. scripts/ocr/ocr.py read the scan with Surya, which kept the footnotes out of the text,
// and scripts/ocr/correct.mjs corrected it against archive.org's own OCR of the same scan (scripts/ocr/README.md). The
// corrected text is vendored as scripts/sources/cartas-de-relacion/gayangos-1866-ocr.zip and read with ocrSources
// (scripts/works/es/_ocr.mjs), which checks the SHA-256 below; nothing is fetched. The five letters are complete:
// Gayangos' pages 1–34, 51–157, 161–272, 273–323 and 395–492, PDF pages 59–92, 109–215, 219–330, 331–381 and 453–550,
// every page read (the page index has no gap inside them).
// Caution: the words are the OCR's as corrected, and the text has not been proofread against the scan as a whole, so
// a few may still be wrong (the cleaning below measures how many), which the reader is told (`caution: "ocr"`).
//
// Taken: the five letters only (LETTERS). Left out, as not the work (scripts/works/README.md: only the work itself):
// Gayangos' title page, introduction and index (INDICE DE MATERIAS), his heading over each letter ("Segunda
// carta-relacion de Hernan Cortés al Emperador : fecha en …"), which each book's title replaces, his footnotes and
// their calls, and the 25 other documents of his edition (Cortés' shorter letters and memorials, the letters and
// relations of others: Pasamonte, Ayllón, Ocaña, the Mexico City council, Nuño de Guzmán); also, after the second
// letter's signature, the postscript of the Seville printing on the fall of Tenochtitlan ("Después de esta, en el mes
// de marzo …"), which Gayangos' own note says Cortés did not write, and after the first letter, the Vienna copyist's
// line on its reception at Valladolid ("Las cosas de suso nombradas …"). The first letter keeps the inventory of the
// gifts sent with it, which the letter says goes with it signed by the two procuradores ("va en esta memoria firmada"),
// down to their signatures.
//
// What the OCR left that is not the print, taken out or set right as follows (each change checked to apply exactly as
// often as listed):
// - Footnote calls. Surya read most of the edition's superscript calls as figures, set against the word before them
//   ("lo otro2,") or after a space ("veloz 1,"), and a few as † or +; it read a superscript 1 as a 4 as often as not.
//   The letters write their figures only in dates (days, months' days and years: "á 16 de julio", "á 10 dias del mes",
//   "año de 521", "año de 23 y deste de 24"), so every other figure of one or two digits is a call and goes, with the
//   space before it. Surya read some superscript 1s as a lone i instead ("Muteczuma i, que todavia", "darles-ya i
//   socorro"); this edition writes the conjunction as "y", so an i standing alone after a word is never a word of the
//   text, and it goes too, with the space before it (dropCalls, CALLS: how many of each kind in each letter). A few it
//   read as letters set against their words ("Culúai", "Uzumazintlant", "Mesicalsingo e."), which go by ERRATA.
// - Footnotes that ran into the text because Surya missed their numbers: the notes "Cuernabaca." and "Malinalco." and
//   "Hallase tambien escrito Cecoael y Lecoalt." and "E de Viena : « Coabata. »", and the end of a note on Texcoco's
//   ruins ("… hoy fragmentos de la casa del señor …"), each found by its type, smaller than the text's, on the page
//   images (ERRATA).
// - Misreadings, from the page images, archive.org's reading and each letter's own words (ERRATA, then the lists
//   below). The figure 1, which this type sets with a long flag, read as 4 in years and days (4520 for 1520, "á 46 de
//   julio" for 16, "á 40 dias" for 10); y read as v, which no Spanish word is alone: "v" for "y" (y), "vo" for "yo"
//   (every one), "va" for "ya" (all but the verb's, KEEP_VA), and inside 31 words (V_FOR_Y: "Revna", "jovas", "vendo"
//   for "yendo"); ll read as fl or H ("se flama", "Hegados"), f and t ("fierra"), c and e, b and h, g and q confused,
//   the tilde of an ñ lost, most often where the ñ opens a line ("espa- / ñoles" read as "espanoles"), and accents set
//   on a speck ("cósas", "ló"): the words in MISREAD, each a form Spanish has no use for, given the reading its
//   sentence asks for and, where archive.org's OCR could be lined up with it, the one that reading has; and words run
//   together or broken (SPACING: "conla", "nues tro"; a space is typography, whichever reading has it). A word both
//   readings agree on is the print's, a slip of its own kept as the other Spanish works keep theirs ("clacion",
//   "hastar", "sugun", "poniento", "tota", "volontad"), but for two letters the page images show broken in this copy
//   ("mdios" for indios, "jos" for los). Spellings of the print stay, however odd now ("haiga", "cuyes", "farta",
//   "vilos", "trujesen", "Muteczuma"). Surya also read specks as hyphens ("casi-noche", "se llegó-la tarde"), where
//   the print sets its own only in compounds and in a future or conditional split by its pronoun ("tierra-firme",
//   "carta-cuenta", "irme-ía", "darles-ya", "hacerse-hian"), each of the ten read on the page images; specks and a
//   stroke of ink as an apostrophe ("suceso'y", "ballesta, l'é"); "ni" with its dot broken off as "m"; and a comma as
//   a full stop where scripts/ocr/correct.mjs could not take archive.org's mark ("Santistéban4. que es"), most of
//   them after a call, and specks as one ("pelearon tan . reciamente"), each read on the page images (ERRATA). The
//   four full stops left before a word in lower case are the print's ("habia de llevar. y dióme", and "no á
//   derechas." at the end of a paragraph whose next opens in lower case).
// - Graves. The print accents the preposition á, and a word's last vowel, with an acute, but in 26 places with a
//   grave of its own, most of them in the first letter ("se dirà", "llevan à VV. AA."), and Surya read some acutes as
//   graves too: each of the 62 "à" it read was looked at on the page images, the 26 the print has are kept (GRAVES),
//   and the other 36 become "á" (and its one "È" is "E", ERRATA). Where wear has left only a dot of the accent, its
//   place over the letter tells which it was.
// - What is still wrong after all this, measured on the built book: read against the page images, passages picked at
//   random came to 2 wrong in 1,415 words, both of kinds since set right wherever a search finds them ("fierra" for
//   "tierra", a full stop for a comma), and a search of the whole text for each of the faults above found none left.
//   Misreadings that no rule or search finds will remain.
// - Typography only: the Paris print's French spacing before ; : ? ! and inside « », and the space after ¿ ¡, close up
//   (TYPOGRAPHY), as the other Spanish works print them; the » the print sets at the head of each line of a quoted
//   letter (Barrientos' in the third letter), which the OCR kept inside the lines, goes; a hyphen read for a dash
//   becomes one (" - " → " — "); the middle dots that are specks go.
// - The first letter's salutation ("Muy altos y muy poderosos … señores:"), a line of its own, keeps its line in the
//   passage it opens (LINE). The letters' forms of address do not end a sentence (ABBREVIATIONS: "V. Ces. M.").
//
// Books and sections: one book for each letter, in order, titled as the letters are known ("Primera carta de relación"
// to "Quinta carta de relación"), each one section labelled with the book's title, as a document with no parts is
// (bolivar.mjs); the citation then shows the title once.
//
// Grouping: groupCut (scripts/works/es/_long-sentences.mjs) per letter, which cuts each sentence longer than a card at
// its clauses, and at a comma where no ; or : will do (Cortés runs a period on with "y" and "é" over a page and more),
// then groups as groupProse does; a fragment too short for a card of its own joins the passage before it. Nothing may
// be left out: a passage groupProse would drop stops the build, and every word is checked to arrive.

import { fileURLToPath } from "node:url";
import { keepMarks } from "../../lib/chunker.mjs";
import { groupCut } from "./_long-sentences.mjs";
import { ocrSources } from "./_ocr.mjs";

const ID = "cartas-de-relacion";
export const SOURCE = fileURLToPath(new URL("../../sources/cartas-de-relacion/gayangos-1866-ocr.zip", import.meta.url));
export const SOURCE_SHA256 = "d5e7a3ea4a8b5a7bc96321903b7268cfeba3cc0f066813c0648cb6926362e773";

/** Abbreviations of the letters' forms of address that end in a full stop before a capital ("V. Ces. M.", "V. Cels."). */
const ABBREVIATIONS = new Set(["ces", "cels"]);

/**
 * The five letters, in order: the book's title, the PDF pages they run over (`first`, and `next`, the first page of
 * the document after them), Gayangos' heading over them as the OCR reads it (dropped), the words they open and close
 * with, what follows their close on their last page (`after`, dropped, or null), and the corrections of what the OCR
 * misread there: ERRATA as [read, print, count] (count 1 where not given), each to apply exactly as often.
 */
export const LETTERS = [
  {
    title: "Primera carta de relación",
    first: 59,
    next: 93,
    heading: "Carta de la Justicia y Regimiento de la Rica Villa de la Veracruz á la reina doña\n\nJuana y al emperador Carlos V, su hijo, á 10 de julio 1519.",
    opening: "Muy altos y muy poderosos, excelentisimos principes",
    closing: "Fecho á seis dias de julio de 1519 años —Puertocarrero Francisco de Montejo.",
    after: "Las cosas de suso nombradas en el dicho memorial",
    errata: [
      // From the page images: a full stop read as a hyphen, a call as a letter, specks as middle dots, ll as fl.
      ["que ellos comen-\n\nEstá sentado", "que ellos comen.\n\nEstá sentado"],
      ["su Santidad haiga t por bien", "su Santidad haiga por bien"],
      ["el dicho capitan. Fe nando. Cortés", "el dicho capitan Fernando Cortés"],
      ["el uno tiene trece\n\nItem", "el uno tiene trece.\n\nItem"],
      ["cubiertas de · oro", "cubiertas de oro"],
      ["Item · cuatro cueros", "Item : cuatro cueros"],
      ["Reves v Señores la Revna", "Reyes v Señores la Reyna"],
      ["se flama Lázaro, doude", "se llama Lázaro, donde"],
      // l read as f (PDF p. 61): "fuego" is a word too, so MISREAD cannot take it.
      ["despachó fuego un su", "despachó luego un su"],
    ],
  },
  {
    title: "Segunda carta de relación",
    first: 109,
    next: 217,
    heading: "Segunda carta-relación de Hernan Cortes al Emperador : fecha en Segura de la Sierra á 30 de octubre de 1520.",
    opening: "Muy alto y poderoso, y muy católico Príncipe",
    closing: "de V. A. besa. — Fernan Cortés",
    after: "Después de esta, en el mes de marzo primero que pasó",
    errata: [
      ["despaché á 46 de julio del año de 4549", "despaché á 16 de julio del año de 1519"],
      ["gasté desde 8 de noviembre de 4549", "gasté desde 8 de noviembre de 1519"],
      ["á 30 de octubre de 4520 años", "á 30 de octubre de 1520 años"],
      // The bracket the print sets in the margin beside a line the copy left unfinished.
      ["( y le daba crédito de mas amistad", "y le daba crédito de mas amistad"],
      ["ferná esta eindad de Iztapalapa doce ó quince aid vecinos i;", "Terná esta ciudad de Iztapalapa doce ó quince mil vecinos;"],
      ["y destro del alberea", "y dentro del alberca"],
      ["dos loguas, fa ta flegar á la gran", "dos leguas, fasta llegar á la gran"],
      ["y muy bie : obrada", "y muy bien obrada"],
      ["que son de piedea y cal", "que son de piedra y cal"],
      ['que se dice Mazalmaco";', "que se dice Mazalmaco;"],
      ["Yo me vov á ciras casas", "Yo me voy á otras casas"],
      ["hasta dos leguas de la ciadad", "hasta dos leguas de la ciudad"],
      // A stroke of ink between the comma and "é", and a speck between two words, not type; an E read with a grave the
      // print does not have.
      ["un tiro de ballesta, l'é por entre", "un tiro de ballesta, é por entre"],
      ["nuestro suceso'y desbarato", "nuestro suceso y desbarato"],
      ["lo que ficiesen. È como yo vi", "lo que ficiesen. E como yo vi"],
      // Calls read as letters against their words (PDF pp. 132, 141), and the commas after calls as full stops (141,
      // 151, 178).
      ["porque los de Culúai, que son", "porque los de Culúa, que son"],
      ["la una della e que se dice Mesicalsingo e. está", "la una della, que se dice Mesicalsingo, está"],
      ["se llama Coatelicamat3. v por", "se llama Coatelicamat3, v por"],
      ["se dice Chururtecal4. topé", "se dice Chururtecal4, topé"],
    ],
  },
  {
    title: "Tercera carta de relación",
    first: 219,
    next: 331,
    heading: "Tercera carta-relacion de Hernan Cortés al Emperador. Cuyoacan á 15 de mayo de 1522.",
    opening: "Muy alto y potentísimo Príncipe, Rey católico",
    closing: "que los muy reales piés y manos de V. M. besa. - Hernando Cortés 1.",
    after: null,
    errata: [
      // A word broken over a page, with a call between its halves.
      ["por todo el fierro y cla-\n\n1 vazon", "por todo el fierro y clavazon"],
      ['á la sazon " mas de ciento', "á la sazon mas de ciento"],
      // The end of a note on Texcoco's ruins, run into the foot of the page between "principales" and "della".
      [
        "con muchos de los principales hoy fragmentos de la casa del señor junto á la parroquia, y un grande estanque. En Huexothla se ven aun mayores, y una cerca ó muralla de admirable estructura, pero muy arruinada : era casa de recreo y al mismo tiempo fortificacion bien hecha, y la muralla mejor que algunas de las ciudades de España, muy alta, de mampostería, y en el último à cuerpo piedra labrada como bollos de chocolate; á la piedra llaman tesonthle, y toda es igual, como de un palmo de largo poco mas, metida la punta contra la muralla y á lo exterior solo sale la figura redonda.\n\ndella, se fueron",
        "con muchos de los principales della, se fueron",
      ],
      ["todavía algoespantados", "todavía algo espantados"],
      ["muy bien la dicha eindad -\n\nDende", "muy bien la dicha ciudad.\n\nDende"],
      ["se partieron de Tesáico á 40 dias del mes de mayo", "se partieron de Tesáico á 10 dias del mes de mayo"],
      ["habian de venir\n\nCuernabaca.\n\nMalinalco.\n\nsobre nosotros", "habian de venir sobre nosotros"],
      ["mas que cosa del mundo\n\nEntre tanto", "mas que cosa del mundo.\n\nEntre tanto"],
      ["los españoles yo yo estábamos", "los españoles y yo estábamos"],
      ["á 30 de octubre del año de 524", "á 30 de octubre del año de 521"],
      // "iba" broken into "i ha", which the lone i's rule would take for a call; "ni" with its dot broken off; specks
      // read as hyphens.
      ["el caballo en que yo i ha se dejó", "el caballo en que yo iba se dejó"],
      ["por tierra de los enemigos, m los españoles", "por tierra de los enemigos, ni los españoles"],
      ["no tenian sactas m almacen", "no tenian sactas ni almacen"],
      ["era ya casi-noche y sazon", "era ya casi noche y sazon"],
      ["con esto se llegó-la tarde", "con esto se llegó la tarde"],
      // An accent at a line's end lost (PDF p. 301), and commas read as full stops (296, 301).
      ["iria alla con los otros", "iria allá con los otros"],
      ["en que todos iban. y aun", "en que todos iban, y aun"],
      ["la hora de retraer. mandéles", "la hora de retraer, mandéles"],
    ],
  },
  {
    title: "Cuarta carta de relación",
    first: 331,
    next: 383,
    heading: "Carta de Hernan Cortés al Emperador; de Méjico á 15 de octubre de 1524.",
    opening: "Muy alto, muy poderoso y excelentísimo Príncipe",
    closing: "que los reales pies y manos de V. M. beso. — Hernando Cortés.",
    after: null,
    errata: [
      ["á 6 dias del mes de diciembre de 4523 años", "á 6 dias del mes de diciembre de 1523 años"],
      // o read as e (PDF p. 338), a speck as a full stop (342), l as f (343, as in the first letter), and a comma after
      // a call as a full stop (354).
      ["de ninguna cesa era sabidor", "de ninguna cosa era sabidor"],
      ["y pelearon tan . reciamente", "y pelearon tan reciamente"],
      ["reencuentro ninguno, y fuego, porque", "reencuentro ninguno, y luego, porque"],
      ["villa de Santistéban4. que es", "villa de Santistéban4, que es"],
    ],
  },
  {
    title: "Quinta carta de relación",
    first: 453,
    next: 551,
    heading: "Carta de Hernan Cortés al Emperador. Méjico 3 de setiembre de 1526.",
    opening: "S. C. Ces M. En 23 dias del mes de otubre",
    closing: "De la ciudad de Tenuxtitan, á 3 de setiembre de 1526 años.",
    after: null,
    errata: [
      ["del año pasado de 4525 despaché", "del año pasado de 1525 despaché"],
      ["del mes de otubre del año 4524 años. con", "del mes de otubre del año 1524 años, con"],
      ["á 45 dias del año de 4525", "á 15 dias del año de 1525"],
      ["á los mandamientos reales\n\nHallase tambien escrito Cecoael y Lecoalt.\n\nE de Viena : « Coabata. »\n\nde V. M.", "á los mandamientos reales de V. M."],
      ["aquellos enfermos · y gente", "aquellos enfermos y gente"],
      // Commas read as full stops (PDF pp. 454, 458, 467, 486, 497, 508), one after a call read as a t (470), and a
      // speck read as one (490).
      ["descubrir el camino. y descubierto", "descubrir el camino, y descubierto"],
      ["era la suya. pues creian", "era la suya, pues creian"],
      ["se llama Uzumazintlant. que le", "se llama Uzumazintlan, que le"],
      ["en la isleta. y está bien", "en la isleta, y está bien"],
      ["la tenia allí . para venta", "la tenia allí para venta"],
      ["de unos mercaderes. y tomada", "de unos mercaderes, y tomada"],
      ["no terniamos respuesta. y así", "no terniamos respuesta, y así"],
    ],
  },
];

/** How many footnote calls dropCalls takes out of each letter: figures, then †, + and superscript figures, then lone i's. */
export const CALLS = [
  [10, 1, 0],
  [46, 4, 6],
  [45, 3, 6],
  [27, 1, 7],
  [31, 3, 1],
];

/** The » the print sets at the head of each line of the letter Barrientos wrote, quoted in the third letter. */
const LINE_QUOTES = { from: "« Nobles señores: dos ó tres cartas", to: "nando de Barrientos", glued: 2, spaced: 17 };

/** Where "va" is the verb, as the print has it: each context once in the letters. Every other "va" the OCR read is "ya". */
export const KEEP_VA = [
  "les hacen servicio, va en esta memoria",
  "aqui en esta memoria va, que era",
  "rio pequeño que va por él",
  "la una y la otra va el camino",
  "pared de la huerta, va todo labrado",
  "por una calzada que va por medio desta",
  "á las menguantes va la dulce",
  "un cuerpo de hombre, que va á dar al cuerpo",
  "El otro, que va vacio",
  "por toda la muralla va su pretil",
  "por otra mia, que va con la presente",
  "y siempre va todo poblado",
  "por medio della va una muy gentil ribera",
  "y la otra que va á dar á Iztapalapa",
  "por una calzada que va á unas poblaciones",
  "la calle que va del real",
  "calle principal que va á dar",
  "la calzada que va por lo mas hondo",
  "á la calle que va á salir á Tacuba",
  "al cabo de la calzada que va á dar al mercado",
  "de Tenuxtitan se va reparando",
  "dos torres va un cuerpo de casa",
  "tanto en esto va, y",
];
/**
 * Where the print sets a grave of its own, as the page images show it (PDF pages in the comments): each context once
 * in the letters as they read at the end. Every other "à" Surya read is the print's "á" (GRAVE_TO_ACUTE of them).
 */
export const GRAVES = [
  "y antes que à la dicha tierra", // 62
  "una bahia à la cual", // 64
  "el vino à cuatro pesos", // 65
  "envió luego à llamar", // 68
  "procuradores llevan à VV. AA.", // 71
  "para poder escribir à V. M.", // 72
  "que iba à aquel pueblo", // 72
  "para venir à estas partes", // 78
  "En todo suplicamos à VV. MM.", // 84
  "de que abajo se dirà.", // 89
  "y volví à nuestro real", // 123
  "en la primera relacion à V. M. hice", // 131
  "hastar llega à la tierra-firme", // 140
  "me llevó à una gran sala", // 143
  "mandar à vuestra voluntad", // 144
  "deseo de servir à V. A.", // 154
  "españoles y à todos los de Tascaltecal", // 230
  "placiendo à Dios, se verian", // 263
  "contra ellos à los que", // 278
  "de morir à los de la ciudad", // 285
  "diesen causa à que todos", // 313
  "hasta llegar à la dicha villa", // 359
  "conceda à V. M. los diezmos", // 377
  "gracias à Nuestro Señor", // 520
  "y fuí à pié", // 537
  "envié à suplicar", // 548
];
const GRAVE_TO_ACUTE = 36;

/** How many "va" become "ya", and how many "v" and "vo" alone become "y" and "yo". */
const VA_TO_YA = 70;
const V_TO_Y = 72;
const VO_TO_YO = 42;

/** Words with y read as v, and how many times each is in the letters. */
export const V_FOR_Y = [
  ["avudándonos", "ayudándonos", 1],
  ["avudarian", "ayudarian", 1],
  ["cavesen", "cayesen", 1],
  ["creveren", "creyeren", 1],
  ["creveron", "creyeron", 1],
  ["crevendo", "creyendo", 2],
  ["Cuvoacan", "Cuyoacan", 1],
  ["cuvo", "cuyo", 1],
  ["estov", "estoy", 1],
  ["huveron", "huyeron", 1],
  ["joveles", "joyeles", 1],
  ["joverías", "joyerías", 1],
  ["jovas", "joyas", 1],
  ["ovendo", "oyendo", 1],
  ["ovéndome", "oyéndome", 1],
  ["provevera", "proveyera", 1],
  ["proveveron", "proveyeron", 1],
  ["provevesen", "proveyesen", 1],
  ["provevéndonos", "proveyéndonos", 1],
  ["Rev", "Rey", 1],
  ["rev", "rey", 1],
  ["suva", "suya", 2],
  ["suvo", "suyo", 1],
  ["travéndolos", "trayéndolos", 1],
  ["vavan", "vayan", 1],
  ["vegua", "yegua", 1],
  ["vendo", "yendo", 11],
  ["verbas", "yerbas", 1],
  ["verro", "yerro", 1],
  ["verros", "yerros", 1],
  ["vuca", "yuca", 1],
];

/** Other words the OCR misread, given the reading the sentence asks for, and how many times each is in the letters. */
export const MISREAD = [
  ["acabalas", "acabadas", 1],
  ["aderczaba", "aderezaba", 1],
  ["afancearon", "alancearon", 1],
  ["afficcion", "afliccion", 1],
  ["aflí", "allí", 2],
  ["agóra", "agora", 1],
  ["aguí", "aquí", 1],
  ["aleayde", "alcayde", 1],
  ["alfí", "allí", 3],
  ["alguacif", "alguacil", 1],
  ["amanecicron", "amanecieron", 1],
  ["amiellas", "aquellas", 1],
  ["amígos", "amigos", 1],
  ["andave", "anduve", 1],
  ["anela", "ancla", 1],
  ["Antonió", "Antonio", 1],
  ["aparcjaba", "aparejaba", 1],
  ["aparciada", "aparejada", 1],
  ["ármas", "armas", 1],
  ["atgunos", "algunos", 1],
  ["audaba", "andaba", 1],
  ["aumque", "aunque", 1],
  ["babian", "habian", 1],
  ["bacer", "hacer", 1],
  ["baciendo", "haciendo", 1],
  ["baflesteros", "ballesteros", 1],
  ["balló", "halló", 1],
  ["barian", "harian", 1],
  ["bareas", "barcas", 1],
  ["bice", "hice", 1],
  ["bíen", "bien", 1],
  ["burta", "burla", 1],
  ["cabaflos", "caballos", 2],
  ["capitages", "capitanes", 1],
  ["carávelas", "caravelas", 1],
  ["cazaldilla", "calzadilla", 1],
  ["ceháronse", "echáronse", 1],
  ["cesas", "cosas", 1],
  ["chicó", "chico", 1],
  ["cierte", "cierto", 1],
  ["ciles", "ellos", 1],
  ["comaccanas", "comarcanas", 1],
  ["comó", "como", 1],
  ["compania", "compañia", 1],
  ["cómbates", "combates", 1],
  ["cósas", "cosas", 1],
  ["costrenir", "costreñir", 1],
  ["cra", "era", 1],
  ["cumpfidamente", "cumplidamente", 1],
  ["Cutúa", "Culúa", 1],
  ["dadó", "dado", 1],
  ["daho", "daño", 1],
  ["danada", "dañada", 2],
  ["dano", "daño", 4],
  ["décir", "decir", 1],
  ["descaba", "deseaba", 1],
  ["desemparqué", "desembarqué", 1],
  ["deservicío", "deservicio", 1],
  ["destrair", "destruir", 1],
  ["détuvimos", "detuvimos", 1],
  ["dieho", "dicho", 2],
  ["diesa", "diese", 1],
  ["difacion", "dilacion", 1],
  ["digho", "dicho", 1],
  ["diicron", "dijeron", 1],
  ["diueros", "dineros", 1],
  ["dondé", "donde", 1],
  ["dormímos", "dormimos", 1],
  ["easi", "casi", 1],
  ["eaudalosos", "caudalosos", 1],
  ["egales", "cuales", 1],
  ["einco", "cinco", 1],
  ["eMa", "ella", 1],
  ["emco", "cinco", 1],
  ["eno", "no", 1],
  ["entomes", "entonces", 1],
  ["entrometicse", "entrometiese", 1],
  ["envíaba", "enviaba", 1],
  ["eoger", "coger", 1],
  ["eosas", "cosas", 1],
  ["erecian", "crecian", 1],
  ["eshasen", "echasen", 1],
  ["españotes", "españoles", 1],
  ["espanol", "español", 1],
  ["espanoles", "españoles", 4],
  ["espanotes", "españoles", 1],
  ["espaidas", "espaldas", 1],
  ["estabámos", "estábamos", 1],
  ["estangues", "estanques", 1],
  ["estreba", "estaba", 1],
  ["ét", "él", 1],
  ["etros", "otros", 1],
  ["ettentas", "cuentas", 1],
  ["excelentisímo", "excelentísimo", 1],
  ["faimos", "fuimos", 1],
  ["fan", "tan", 2],
  ["fanto", "tanto", 1],
  ["fas", "las", 1],
  ["fierra", "tierra", 7],
  ["fiumos", "fuimos", 1],
  ["flama", "llama", 1],
  ["flegado", "llegado", 1],
  ["flegados", "llegados", 1],
  ["flegó", "llegó", 1],
  ["flegué", "llegué", 1],
  ["flevaba", "llevaba", 2],
  ["flevado", "llevado", 2],
  ["flevar", "llevar", 2],
  ["fodavía", "todavía", 1],
  ["fodo", "todo", 1],
  ["fortaeza", "fortaleza", 1],
  ["fos", "los", 1],
  ["frujesen", "trujesen", 1],
  ["fuimes", "fuimos", 1],
  ["fuímos", "fuimos", 1],
  ["Guácachula", "Guacachula", 1],
  ["guemada", "quemada", 1],
  ["guemado", "quemado", 2],
  ["gueman", "queman", 1],
  ["gueria", "queria", 2],
  ["guerian", "querian", 1],
  ["guerido", "querido", 1],
  ["habiado", "hablado", 1],
  ["halfaron", "hallaron", 1],
  ["hallamas", "hallamos", 1],
  ["hallumos", "hallamos", 1],
  ["haltó", "halló", 1],
  ["Haman", "llaman", 1],
  ["Hamaban", "llamaban", 1],
  ["hatlado", "hallado", 1],
  ["hebieron", "hobieron", 1],
  ["Hegados", "llegados", 1],
  ["Hegando", "llegando", 1],
  ["Hegar", "llegar", 1],
  ["Hevarian", "llevarian", 1],
  ["hocho", "hecho", 1],
  ["íba", "iba", 1],
  ["ídoles", "ídolos", 1],
  ["ieguas", "leguas", 1],
  ["ilegué", "llegué", 1],
  ["Ilorando", "llorando", 1],
  ["infitulaba", "intitulaba", 1],
  ["informaion", "informaron", 1],
  ["ír", "ir", 1],
  ["ista", "isla", 1],
  ["jámas", "jamás", 1],
  ["jos", "los", 1],
  ["lagunast", "lagunas", 1],
  ["lavaneos", "lavancos", 1],
  ["llegadó", "llegado", 1],
  ["ló", "lo", 1],
  ["maasen", "matasen", 1],
  ["mandámientos", "mandamientos", 1],
  ["manerá", "manera", 1],
  ["matdad", "maldad", 1],
  ["mdios", "indios", 1],
  ["meior", "mejor", 1],
  ["merçados", "mercados", 1],
  ["mereado", "mercado", 1],
  ["minguna", "ninguna", 1],
  ["minguno", "ninguno", 1],
  ["muecte", "muerte", 1],
  ["muelos", "muchas", 1],
  ["Mufeczuma", "Muteczuma", 1],
  ["múy", "muy", 1],
  ["navícs", "navíos", 1],
  ["navíes", "navíos", 1],
  ["nínguno", "ninguno", 1],
  ["ningua", "ningun", 1],
  ["nor", "por", 1],
  ["nuestres", "nuestros", 1],
  ["núestro", "nuestro", 1],
  ["palsas", "balsas", 1],
  ["parocerá", "parecerá", 1],
  ["pasedo", "pasado", 1],
  ["pegreria", "pedreria", 1],
  ["pequeno", "pequeño", 1],
  ["però", "pero", 1],
  ["perflase", "porfiase", 1],
  ["perpejidad", "perplejidad", 1],
  ["persando", "pensando", 1],
  ["peseándose", "paseándose", 1],
  ["petear", "pelear", 1],
  ["plumajos", "plumajes", 1],
  ["poniánse", "poníanse", 1],
  ["proniéndose", "poniéndose", 1],
  ["proveccia", "proveeria", 1],
  ["provejesen", "proveyesen", 1],
  ["Pucrto", "Puerto", 1],
  ["púeblo", "pueblo", 1],
  ["pudíesen", "pudiesen", 1],
  ["pulgo", "plugo", 1],
  ["punábamos", "puñábamos", 1],
  ["quemades", "quemados", 1],
  ["quíen", "quien", 1],
  ["quisicse", "quisiese", 1],
  ["razonamientes", "razonamientos", 1],
  ["reseatar", "rescatar", 1],
  ["resíden", "residen", 1],
  ["restruimos", "restrujimos", 1],
  ["rèsulta", "resulta", 1],
  ["retruieron", "retrujeron", 1],
  ["rogala", "rogaba", 1],
  ["ruerte", "muerte", 1],
  ["sactas", "saetas", 1],
  ["safiesen", "saliesen", 1],
  ["safir", "salir", 1],
  ["satí", "salí", 1],
  ["sefenta", "setenta", 1],
  ["sels", "seis", 1],
  ["senor", "señor", 1],
  ["seños", "señor", 1],
  ["servício", "servicio", 1],
  ["siempro", "siempre", 1],
  ["sírven", "sirven", 1],
  ["smo", "sino", 1],
  ["socerreria", "socorreria", 1],
  ["tacer", "facer", 1],
  ["Tampocó", "Tampoco", 1],
  ["tenja", "tenia", 1],
  ["teña", "leña", 1],
  ["tícnelos", "tiénelos", 1],
  ["tóda", "toda", 1],
  ["tornarón", "tornaron", 1],
  ["tracr", "traer", 1],
  ["tracria", "traeria", 1],
  ["tracriani", "traerian", 1],
  ["truieron", "trujeron", 1],
  ["um", "un", 1],
  ["uma", "una", 1],
  ["vasatlos", "vasallos", 1],
  ["veínte", "veinte", 1],
  ["venja", "venia", 1],
  ["venturuso", "venturoso", 1],
  ["Vetazquez", "Velazquez", 1],
  ["viaie", "viaje", 1],
  ["vieio", "viejo", 1],
  ["vimeron", "vinieron", 1],
  ["vinicron", "vinieron", 1],
  ["vínomolo", "vínomelo", 1],
  ["vísto", "visto", 1],
  ["volvéria", "volveria", 1],
  ["voluntao", "voluntad", 1],
];

/**
 * The misreadings that run words together or break one (a space lost or read where the print has none), and the
 * few the context fixes only with the words around them, as [read, print, count].
 */
export const SPACING = [
  ["ytambien", "y tambien", 1],
  ["nues tro", "nuestro", 1],
  ["piedradellos", "piedra dellos", 1],
  ["conla", "con la", 1],
  ["ycasas", "y casas", 1],
  ["ellosque", "ellos que", 1],
  ["aque!", "aquel", 1],
  ["alberca? de agua dules", "alberca de agua dulce", 1],
  ["otra parted el anden", "otra parte del anden", 1],
  ["llegué me pard,", "llegué me partí,", 1],
  ["luego se talé diez", "luego señalé diez", 1],
  ["noson", "no son", 1],
  ["yver", "y ver", 1],
  ["hablé a dicho", "hablé al dicho", 1],
  ["nome acuerdo", "no me acuerdo", 1],
  ["ast en el grano", "así en el grano", 1],
  ["marcuanto", "mar cuanto", 1],
  ["granlaguna", "gran laguna", 1],
  ["pez ligros", "peligros", 1],
  ["algoá", "algo á", 1],
  ["tablazont", "tablazon", 1],
  ["habiandado", "habian dado", 1],
  ["altiempo", "al tiempo", 1],
  ["fueradella", "fuera della", 1],
  ["mily", "mil y", 1],
  ["ciu ades", "ciudades", 1],
  ["algomenores", "algo menores", 1],
  ["mediadel", "media del", 1],
  ["mañanaa cordé", "mañana acordé", 1],
  ["dejadocomo", "dejado como", 1],
  ["Matal cingo", "Matalcingo", 1],
  ["tuviesenaderezado", "tuviesen aderezado", 1],
  ["sebautizó", "se bautizó", 1],
  ["nose nos", "no se nos", 1],
  ["crevendoque", "creyendo que", 1],
  ["elloque", "ello que", 1],
  ["enque", "en que", 1],
  ["cosasque", "cosas que", 1],
  ["vácabo", "y á cabo", 1],
  ["algose", "algo se", 1],
  ["estotravez", "estotra vez", 1],
  ["losr emediase", "los remediase", 1],
  ["desherrados las caballos", "desherrados los caballos", 1],
  ["algodon' porque", "algodon porque", 1],
  // Calls read as marks, a lost ¡ read as ";", a comma as a full stop, l as t.
  ["sierra comarcana! á", "sierra comarcana á", 1],
  ["de fuera parecia!. E otra", "de fuera parecia. E otra", 1],
  ["se llama Casulci !. se habian", "se llama Casulci, se habian", 1],
  ["los haria volver.; Plega Dios", "los haria volver. ¡Plega Dios", 1],
  ["en la relacion que et dicho Juan", "en la relacion que el dicho Juan", 1],
  ["escribí á V.- M. que", "escribí á V. M. que", 1],
];

/**
 * Typography, as [pattern, replacement]: the Paris print's French spacing closed up (before ; : ? ! and the space a call
 * leaves before , and ., inside « », after ¿ ¡, and after the » that carries a quotation on at a paragraph's head), and
 * a hyphen read for a dash made one.
 */
const TYPOGRAPHY = [
  [/ +([;:?!,.])/g, "$1"],
  [/([¿¡«]) +/g, "$1"],
  [/ +»/g, "»"],
  [/(^|\n)» +/g, "$1»"],
  [/ - /g, " — "],
];
/** U+E000 (private use): a line break between the first letter's salutation and its text, while the text is grouped. */
const LINE = "\uE000";

const MONTHS = "enero|febrero|hebrero|marzo|abril|mayo|junio|julio|agosto|setiembre|septiembre|otubre|octubre|octobre|noviembre|diciembre";
/** What follows a day of the month: "de julio", "del mes de mayo", "dias". */
const DATE_AFTER = new RegExp(`^\\s+(?:d[ií]as\\b|(?:de|del mes de)\\s+(?:${MONTHS})\\b)`, "u");
/** What comes before a year written in two digits: "año de 23", "deste de 24". */
const YEAR_BEFORE = /(?:\baño(?: pasado)?(?: de)?|\bdeste de)\s$/u;

/** `count` exact occurrences of `from` in `text` replaced with `to`; throws when there are not exactly that many. */
function replaceExactly(text, from, to, count, what) {
  const found = text.split(from).length - 1;
  if (found !== count) throw new Error(`${ID}: ${what}: "${from.slice(0, 50)}" found ${found} times, not ${count}`);
  return text.split(from).join(to);
}

/** Every whole-word `from` in `text` replaced with `to`, throwing unless there are `count`. */
function replaceWord(text, from, to, count, what) {
  const re = new RegExp(`(?<![\\p{L}\\p{N}])${from}(?![\\p{L}\\p{N}])`, "gu");
  const found = (text.match(re) ?? []).length;
  if (found !== count) throw new Error(`${ID}: ${what}: "${from}" found ${found} times, not ${count}`);
  return text.replace(re, to);
}

/**
 * The footnote calls taken out of a letter (see the header): every figure of one or two digits that is not a day of
 * the month or a year written short, with the space before it, then every †, + and superscript figure, then every i
 * standing alone after a word, before a word or a stop, with the space before it. Returns [text, figures, marks, i's].
 */
export function dropCalls(text) {
  let figures = 0;
  let out = text.replace(/(\s?)(\d+)/g, (match, space, digits, offset, whole) => {
    if (digits.length >= 3) return match;
    if (DATE_AFTER.test(whole.slice(offset + match.length)) || YEAR_BEFORE.test(whole.slice(0, offset + space.length))) return match;
    figures++;
    return "";
  });
  let marks = 0;
  out = out.replace(/ ?[†+¹²³⁴⁵⁶⁷⁸⁹⁰]/g, () => {
    marks++;
    return "";
  });
  let lone = 0;
  out = out.replace(/(?<=\p{L}) i(?=[ ,.;:!?])/gu, () => {
    lone++;
    return "";
  });
  return [out, figures, marks, lone];
}

/** The quoted letter's line-head » taken out: glued to the half of a word broken over a line, or between words. */
function dropLineQuotes(text) {
  const from = text.indexOf(LINE_QUOTES.from);
  const to = text.indexOf(LINE_QUOTES.to, from);
  if (from < 0 || to < 0) throw new Error(`${ID}: the quoted letter of Barrientos not found`);
  let quoted = text.slice(from, to + LINE_QUOTES.to.length);
  const glued = (quoted.match(/\p{L}» \p{L}/gu) ?? []).length;
  quoted = quoted.replace(/(\p{L})» (\p{L})/gu, "$1$2");
  const spaced = (quoted.match(/ » /g) ?? []).length;
  if (glued !== LINE_QUOTES.glued || spaced !== LINE_QUOTES.spaced) throw new Error(`${ID}: Barrientos' letter: ${glued} and ${spaced} line-head », not ${LINE_QUOTES.glued} and ${LINE_QUOTES.spaced}`);
  quoted = quoted.replace(/ » /g, " ");
  return text.slice(0, from) + quoted + text.slice(to + LINE_QUOTES.to.length);
}

/** A letter's text as the OCR gives it: from its first page to the next document's, without Gayangos' heading. */
export function letterText({ text, pages }, letter) {
  const first = pages.find((p) => p.page >= letter.first);
  const next = pages.find((p) => p.page >= letter.next);
  if (first?.page !== letter.first || next?.page !== letter.next) throw new Error(`${ID}: ${letter.title}: its pages not found`);
  let body = text.slice(first.start, next.start).trim();
  if (!body.startsWith(letter.heading)) throw new Error(`${ID}: ${letter.title}: Gayangos' heading not found`);
  body = body.slice(letter.heading.length).trimStart();
  if (letter.after) {
    const at = body.indexOf(`\n\n${letter.after}`);
    if (at < 0) throw new Error(`${ID}: ${letter.title}: "${letter.after}" not found`);
    body = body.slice(0, at);
  }
  return body;
}

/** The five letters' paragraphs, cleaned as the header says: [{ title, paragraphs }]. Each source is cleaned once. */
const cleaned = new WeakMap();
export function letterParagraphs(sources) {
  if (cleaned.has(sources)) return cleaned.get(sources);
  if (sources.length !== 1) throw new Error(`${ID}: one source expected, not ${sources.length}`);
  let texts = LETTERS.map((letter, i) => {
    let body = letterText(sources[0], letter);
    for (const [from, to, count = 1] of letter.errata) body = replaceExactly(body, from, to, count, letter.title);
    if (i === 2) body = dropLineQuotes(body);
    const [out, ...calls] = dropCalls(body);
    if (calls.join() !== CALLS[i].join()) throw new Error(`${ID}: ${letter.title}: ${calls.join(", ")} calls, not ${CALLS[i].join(", ")}`);
    return out;
  });
  // The readings are counted over the five letters together, joined by a mark no letter has.
  const JOIN = "\n\n\uE000\n\n";
  let all = texts.join(JOIN);
  // A v alone where no full stop makes it an initial ("Carlos V" keeps its capital).
  const LONE_V = /(?<![\p{L}\p{N}.])v(?![\p{L}\p{N}.])/gu;
  const LONE_VO = /(?<![\p{L}\p{N}])([Vv])o(?![\p{L}\p{N}])/gu;
  const lone = [(all.match(LONE_V) ?? []).length, (all.match(LONE_VO) ?? []).length];
  if (lone[0] !== V_TO_Y || lone[1] !== VO_TO_YO) throw new Error(`${ID}: ${lone.join(" and ")} "v" and "vo" read for "y" and "yo", not ${V_TO_Y} and ${VO_TO_YO}`);
  all = all.replace(LONE_V, "y");
  all = all.replace(LONE_VO, (_, v) => (v === "V" ? "Yo" : "yo"));
  const keep = KEEP_VA.map((context) => {
    const at = all.indexOf(context);
    if (at < 0 || all.indexOf(context, at + 1) >= 0) throw new Error(`${ID}: "${context}" not found once`);
    return at + context.search(/(?<![\p{L}])va(?![\p{L}])/u);
  });
  let changed = 0;
  all = all.replace(/(?<![\p{L}\p{N}])va(?![\p{L}\p{N}])/gu, (match, offset) => {
    if (keep.includes(offset)) return match;
    changed++;
    return "ya";
  });
  if (changed !== VA_TO_YA) throw new Error(`${ID}: ${changed} "va" read as "ya", not ${VA_TO_YA}`);
  for (const [from, to, count] of [...V_FOR_Y, ...MISREAD]) all = replaceWord(all, from, to, count, "readings");
  for (const [from, to, count] of SPACING) all = replaceExactly(all, from, to, count, "readings");
  for (const [pattern, to] of TYPOGRAPHY) all = all.replace(pattern, to);
  const graves = GRAVES.map((context) => {
    const at = all.indexOf(context);
    if (at < 0 || all.indexOf(context, at + 1) >= 0) throw new Error(`${ID}: "${context}" not found once`);
    return at + context.indexOf("à");
  });
  let acutes = 0;
  all = all.replace(/à/g, (match, offset) => {
    if (graves.includes(offset)) return match;
    acutes++;
    return "á";
  });
  if (acutes !== GRAVE_TO_ACUTE) throw new Error(`${ID}: ${acutes} "à" read for "á", not ${GRAVE_TO_ACUTE}`);
  texts = all.split(JOIN);
  const letters = LETTERS.map((letter, i) => {
    const paragraphs = texts[i].split(/\n{2,}/).map((p) => p.trim());
    // The first letter's salutation, a line of its own, stays with the text it opens.
    if (i === 0) paragraphs.splice(0, 2, `${paragraphs[0]}${LINE}${paragraphs[1]}`);
    if (!paragraphs[0].startsWith(letter.opening)) throw new Error(`${ID}: ${letter.title} does not open with "${letter.opening}"`);
    const closing = letter.closing.replace(/ +([;:?!,.])/g, "$1").replace(/ - /g, " — ").replace(/ \d+\./, ".");
    if (!paragraphs.at(-1).endsWith(closing)) throw new Error(`${ID}: ${letter.title} does not close with "${closing}": …${paragraphs.at(-1).slice(-60)}`);
    for (const p of paragraphs) if (!p || /[\n†+·"'È¹²³⁴⁵⁶⁷⁸⁹⁰]/.test(p) || (i > 0 && p.includes(LINE))) throw new Error(`${ID}: ${letter.title}: left in "${p.slice(0, 60)}…"`);
    return { title: letter.title, paragraphs };
  });
  cleaned.set(sources, letters);
  return letters;
}

/** The text without blanks and the quotation marks a cut may add, to compare coverage. */
const bare = (text) => text.replace(/[«»\s\uE000]+/g, "");

/** One letter grouped with groupCut, nothing left out: [{ section, text, opens?, closes? }], with the marks a cut added (keepMarks). */
export function letterUnits({ title, paragraphs }, helpers) {
  const passages = groupCut(paragraphs, helpers, {
    commas: true,
    fragments: "before",
    sentences: { abbreviations: ABBREVIATIONS },
    onDrop: (text) => {
      throw new Error(`${ID}: ${title}: a passage would be left out: ${text.slice(0, 80)}…`);
    },
    marks: true,
  });
  if (bare(passages.map((passage) => passage.text).join("")) !== bare(paragraphs.join(""))) throw new Error(`${ID}: ${title}: the passages do not hold the text`);
  return passages.map((passage) => {
    const text = passage.text.replaceAll(LINE, "\n");
    return { section: title, text, ...keepMarks(passage, text) };
  });
}

export default {
  id: ID,
  title: "Cartas de relación",
  englishTitle: "Letters from Mexico",
  language: "es",
  author: "Hernán Cortés",
  category: "history-documents",
  yearLabel: "1519–1526",
  description:
    "Desde la carta de la Villa Rica de la Veracruz en 1519 hasta la expedición a las Hibueras, la conquista de México contada a Carlos V en cinco cartas.",
  caution: "ocr",
  books: LETTERS.map((letter, i) => ({
    title: letter.title,
    load: () => ocrSources(SOURCE, SOURCE_SHA256),
    units: (sources, helpers) => letterUnits(letterParagraphs(sources)[i], helpers),
  })),
};
