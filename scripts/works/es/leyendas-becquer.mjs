// Leyendas, Gustavo Adolfo Bécquer (1836–1870), as the Obras de Gustavo A. Bécquer print them in their fourth edition
// (Madrid, Fernando Fé, 1885, two volumes): the twenty-one legends of the section the edition heads LEYENDAS.
//
// Source: the scans of the two volumes on archive.org, obrasdegustavoab01bc (tomo I) and obrasdegustavoab02bc (tomo
// II, the University of Toronto's copy), read with Surya OCR by scripts/ocr/ocr.py (tomo I pp. 57–346, tomo II pp.
// 13–198 of the PDFs) and corrected against archive.org's own OCR of the same scans by scripts/ocr/correct.mjs, which
// vendored the two texts, each with its page index, as scripts/sources/leyendas-becquer/fe-1885-ocr.zip (SOURCE,
// pinned by its SHA-256). They are read with ocrSources (scripts/works/es/_ocr.mjs); nothing is fetched. Read against
// the page images after the cleaning below, passages picked at random from the built book came to none wrong in 484
// words (224 from tomo I, 260 from tomo II); before it, on four sample pages of each volume, the corrected texts had
// 1.1 (tomo I) and 2.3 (tomo II) words in a thousand wrong. The spelling is the print's (á, ó and é as words, fué,
// dió, sér, oir, trasparente, monges).
// Caution: the words are the OCR's as corrected, and the text has not been proofread against the scans as a whole, so
// a few may still be wrong, which the reader is told (`caution: "ocr"`).
// Bécquer died in 1870.
//
// Scope: the legends in the edition's order, one book each (LEYENDAS): the eleven of tomo I, from La creación to La
// rosa de pasión, and the ten of tomo II, from Creed en Dios to La mujer de piedra, the eighteen of the first edition
// (1871) and the three later ones (¡Es raro!, Las hojas secas, La mujer de piedra). Left out: Bécquer's Introducción
// (the "Introducción sinfónica"), which this edition prints before the half-title LEYENDAS, among the front matter
// paged in Roman figures after Ramón Rodríguez Correa's prologue, and not as part of the Leyendas; "La arquitectura
// árabe en Toledo", an article the edition sets among the legends of tomo II; the half-title, the legends' titles
// and their subtitles ("POEMA INDIO", "TRADICIÓN INDIA", "CÁNTIGA PROVENZAL", "(FRAGMENTO)"), which head them as the
// titles do; the part numbers (see Sections); the running heads, page numbers and signature marks ("TOMO I 12",
// which ocr.py leaves in the text where it fell between the halves of a paragraph or a word: "pobre in- / TOMO I 13
// terrumpiendo"); the "FIN DEL TOMO PRIMERO"; and the rows of dots the print sets to break a scene, which ocr.py
// drops as rules. A smudge on tomo II p. 35 that the OCR reads as "L.," goes too.
//
// Cleaning, each mending checked against the page images (or, where both are clear, against archive.org's reading):
//   - Each legend opens with a decorated initial, which the OCR misses or misreads ("T os aéreos picos", "ACE mucho
//     tiempo", "I as muchachas"); the print sets the rest of the first word in capitals ("HACE"), and the first word
//     is written in upper and lower case, its initial restored (OPENINGS).
//   - Where the OCR lost a line ocr.py took for a repetition, it is put back from the page (tomo I p. 79, "Allí,
//     trasparentes y sombrías sus aguas, parecen"; tomo II p. 175, the leaf's "—¡Adiós!..."), with the other
//     misreadings of ERRATA: words the OCR misread ("vo" and "v" for yo and y, "va" for ya where the print has ya,
//     "cuva", "Oué", "iarana", "hav", "crlas" for orlas, "Misevere", "extrano"), the ¡ and ¿ it read as "j" or lost
//     ("Pero jay,", "jes natural!", "¿Reparásteis"), the full stop it lost at the end of eight paragraphs, a closing
//     mark it lost («...una copa de rubí.»), words it split or ran together ("pri mera", "Re. lámpago", "yoquiero",
//     and a hyphen at a line's end read as a full stop, "antepasa. dos"), and the commas and specks it read as a full
//     stop before a word in lower case where scripts/ocr/correct.mjs could not take archive.org's mark ("los que no.
//     subían"). Accents stay as the OCR read them, since the print drops many of its own ("traidas", "unico"),
//     but in a few words where archive.org's reading and the print's spelling of the word elsewhere agree on the
//     accent or ñ the OCR lost or misplaced ("paredon", "pequenuelos", "Andres", "súbterráneos"). The print's
//     own misprints stay ("abanbona", "religosa", "comaroa", "blenca", "exlamaron", "habital", "ordener", "vívía",
//     "Forcastell" beside Fortcastell); a damaged or turned sort does not ("cbeliscos" for obeliscos, and the ¡ set
//     for the ! of "¡Si yo tuviese una mujer!").
//   - The OCR reads the ¡ and ¿ that open a cry or a question as ";" or ":" ("-; Oué hay?", "Raimundo!; Gerardo!"):
//     right after a dialogue dash either is the mark the next ! or ? closes, and elsewhere a ; that opens a clause
//     running to a ! or ? that nothing before it in the sentence opens is that mark (invertedMarks). The space it
//     sets after ¡ and ¿ goes, and so does the one before a closing mark, and a speck read as an apostrophe before a
//     word ("un 'pabellón").
//   - Dashes: the print sets a dialogue dash (—) against the words on either side ("le preguntaron.—El barón de
//     Fortcastell"); the OCR reads most as "-", spaced or not, and each becomes "—" with the spaces round it gone.
//     A hyphen between two letters stays ("semi-artísticas", "Kian-gar", "Noche-Buena").
//   - Lines: ocr.py joins a page's lines into paragraphs and the paragraphs across pages, but keeps the lines of the
//     few that the print sets narrow beside an initial or in small type (the epitaph of Creed en Dios): those lines
//     are joined again, a word broken at a line end whole ("Mon- / tagut"), and a line of dialogue among them opens a
//     paragraph of its own. The verse of La promesa's cántiga keeps its lines, the last stanza whole again across the
//     page break that cut it.
//   - The spaced dots of a sentence that trails off (". . .") are written "...".
//
// Passages: each section's paragraphs are grouped with groupBlocks (scripts/works/es/_prose-verse.mjs), which groups
// them with groupCut, cutting a sentence longer than a card at its clauses (and after a comma where it has no ; or :,
// `commas`), and keeps the line breaks the blocks have: the cántiga's lines and stanzas, and the lines the print sets
// apart in the two dialogues of voices, each speaker's name on a line of its own before the speech (VOICES: LA VIRGEN
// and EL CAUDILLO in the song "La vuelta del combate", which El caudillo de las manos rojas heads with its title;
// EL AGUA, EL VIENTO, MARTA and MAGDALENA in El gnomo; the CORO of La corza blanca). Nothing is left out: groupBlocks
// throws if a character of a section goes missing.
//
// Sections: a legend is cited by its parts, numbered in Roman figures in the print and here "1", "2" …, so that the
// reader shows them as a grid; what comes before a legend's first part (an introduction, the epitaph of Creed en Dios)
// is cited by the legend's title, and so is Las hojas secas, which has no parts. El caudillo de las manos rojas
// numbers the parts of each of its six cantos, cited as "Canto primero, 1" … "Canto sexto, 12". Creed en Dios
// numbers its parts from I four times over (the invocations I–IV, then I–XI, I–X and I–IV, each run set apart with
// no heading); they are numbered on through the legend, 1 to 29, so that each label is the legend's own. The numbers
// of the stanzas of a song inside a part (La promesa's cántiga, the songs Siannah sings in El caudillo) are not parts,
// and go. The OCR loses the number of a legend's first part where the page opens with the decorated initial (La
// creación, El Cristo de la calavera, La promesa, El gnomo), and misreads the rest as lookalikes ("T", "TT", "Π",
// "Ш", "HIXX"): each legend's numbers are checked against the print's, in order (LEYENDAS).

import { fileURLToPath } from "node:url";
import { ocrSources } from "./_ocr.mjs";
import { groupBlocks, proseBlock, verseBlock } from "./_prose-verse.mjs";

const ID = "leyendas-becquer";
const SOURCE = fileURLToPath(new URL("../../sources/leyendas-becquer/fe-1885-ocr.zip", import.meta.url));
const SOURCE_SHA256 = "752b9ab9a61b003debb9792fc60c89a84fe52fb1215671cee9f7db3ac0ba792f";
/** The two volumes in the ZIP, tomo I and tomo II. */
const VOLUMES = ["obrasdegustavoab01bc", "obrasdegustavoab02bc"];

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI"];
/** The part numbers I to the Roman figure of `to`, from `from`. */
const run = (to, from = 1) => ROMAN.slice(from - 1, to);
const ORDINALS = ["primero", "segundo", "tercero", "cuarto", "quinto", "sexto"];

/**
 * The legends in the edition's order: the title (as the catalog cites it), the volume, the heading as the OCR reads it,
 * the subtitle under it, whether text comes before the first part (`intro`), whether a paragraph whose lines ocr.py
 * kept is verse (`verse`) rather than prose set narrow, and the part numbers the print sets, in order: "+I" for a
 * first part whose number the OCR lost, "(I)" for the number of a song's stanza inside a part (see the header). El
 * caudillo de las manos rojas gives its cantos' headings and numbers instead.
 */
export const LEYENDAS = [
  { title: "La creación", volume: 0, heading: "LA CREACIÓN", subtitle: "POEMA INDIO", parts: ["+I", ...run(19, 2)] },
  { title: "Maese Pérez el organista", volume: 0, heading: "MAESE PÉREZ EL ORGANISTA", intro: true, parts: run(4) },
  { title: "Los ojos verdes", volume: 0, heading: "LOS OJOS VERDES", intro: true, parts: run(3) },
  { title: "La ajorca de oro", volume: 0, heading: "LA AJORCA DE ORO", parts: run(3) },
  {
    title: "El caudillo de las manos rojas",
    volume: 0,
    heading: "EL CAUDILLO DE LAS MANOS ROJAS",
    subtitle: "TRADICIÓN INDIA",
    cantos: [
      ["CANTO PRIMERO", run(13)],
      ["CANTO SEGUNDO", run(17)],
      // Siannah's war song in XIII (two stanzas, the second broken off), and "La vuelta del combate" in XIV (three).
      ["CANTO TERCERO", [...run(13), "(I)", "(II)", "XIV", "(I)", "(II)", "(III)", "XV"]],
      ["CANTO CUARTO", run(26)],
      ["CANTO QUINTO", run(23)],
      ["CANTO SEXTO", run(12)],
    ],
  },
  { title: "El rayo de luna", volume: 0, heading: "EL RAYO DE LUNA", intro: true, parts: run(6) },
  { title: "La cruz del diablo", volume: 0, heading: "LA CRUZ DEL DIABLO", intro: true, parts: run(2) },
  { title: "Tres fechas", volume: 0, heading: "TRES FECHAS", intro: true, parts: run(3) },
  { title: "El Cristo de la calavera", volume: 0, heading: "EL CRISTO DE LA CALAVERA", parts: ["+I", ...run(3, 2)] },
  { title: "La corza blanca", volume: 0, heading: "LA CORZA BLANCA", parts: run(2) },
  { title: "La rosa de pasión", volume: 0, heading: "LA ROSA DE PASIÓN", intro: true, parts: run(4) },
  { title: "Creed en Dios", volume: 1, heading: "CREED EN DIOS", subtitle: "CÁNTIGA PROVENZAL", intro: true, parts: [...run(4), ...run(11), ...run(10), ...run(4)] },
  // The cántiga the juglar sings in IV, in four numbered stanzas, whose lines ocr.py keeps (`verse`).
  { title: "La promesa", volume: 1, heading: "LA PROMESA", verse: true, parts: ["+I", ...run(4, 2), "(I)", "(II)", "(III)", "(IV)", "V"] },
  { title: "El beso", volume: 1, heading: "EL BESO", parts: run(3) },
  { title: "El monte de las ánimas", volume: 1, heading: "EL MONTE DE LAS ÁNIMAS", intro: true, parts: run(4) },
  { title: "La cueva de la mora", volume: 1, heading: "LA CUEVA DE LA MORA", parts: run(3) },
  { title: "El gnomo", volume: 1, heading: "EL GNOMO", parts: ["+I", ...run(4, 2)] },
  { title: "El Miserere", volume: 1, heading: "EL MISERERE", intro: true, parts: run(3) },
  { title: "¡Es raro!", volume: 1, heading: "¡ES RARO!", intro: true, parts: run(4) },
  { title: "Las hojas secas", volume: 1, heading: "LAS HOJAS SECAS", parts: [] },
  { title: "La mujer de piedra", volume: 1, heading: "LA MUJER DE PIEDRA", subtitle: "(FRAGMENTO)", intro: true, parts: run(2) },
];
/** Headings of what is not a legend: where the text before them ends, and what follows them is left out. */
const NOT_LEGENDS = ["INTRODUCCIÓN", "LA ARQUITECTURA ÁRABE EN TOLEDO", "FIN DEL TOMO PRIMERO"];
/** The lines the print sets apart inside a part: a song's title and the speakers of the two dialogues of voices. */
const VOICES = new Set(["LA VUELTA DEL COMBATE", "LA VIRGEN", "EL CAUDILLO", "EL AGUA", "EL VIENTO", "MARTA", "MAGDALENA", "CORO"]);

/**
 * The first words of each legend, or of its first part where an introduction set without one comes before it (La cruz
 * del diablo, Creed en Dios), as the OCR reads them, with the initial the print sets as a decorated letter, and as
 * the book gives them (see the header).
 */
const OPENINGS = [
  ["T os aéreos picos del Himalaya", "Los aéreos picos del Himalaya"],
  ["N Sevilla, en el mismo atrio de Santa Inés", "En Sevilla, en el mismo atrio de Santa Inés"],
  ["ACE mucho tiempo que tenía ganas", "Hace mucho tiempo que tenía ganas"],
  ["LLA era hermosa, hermosa con esa hermosura", "Ella era hermosa, hermosa con esa hermosura"],
  ["A desaparecido el sol tras las cimas del", "Ha desaparecido el sol tras las cimas del"],
  ["o no sé si esto es una historia que parece cuento", "Yo no sé si esto es una historia que parece cuento"],
  ["L crepúsculo comenzaba á extender sus li-", "El crepúsculo comenzaba á extender sus li-"],
  ["n una cartera de dibujo que conservo", "En una cartera de dibujo que conservo"],
  ["T ь rey de Castilla marchaba á la guerra", "El rey de Castilla marchaba á la guerra"],
  ["N un pequeño lugar de Aragón", "En un pequeño lugar de Aragón"],
  ["NA tarde de verano, y en un jardín de Toledo", "Una tarde de verano, y en un jardín de Toledo"],
  ["OBLES aventureros, que puesta la lanza en", "Nobles aventureros, que puesta la lanza en"],
  ["argarita lloraba con el rostro oculto", "Margarita lloraba con el rostro oculto"],
  ["UANDO una parte del ejército francés", "Cuando una parte del ejército francés"],
  ["a noche de difuntos me despertó", "La noche de difuntos me despertó"],
  ["RENTE al establecimiento de baños de Fitero", "Frente al establecimiento de baños de Fitero"],
  ["I as muchachas del lugar volvían de la fuente", "Las muchachas del lugar volvían de la fuente"],
  ["ACE algunos meses, que visitando la célebre abadía", "Hace algunos meses, que visitando la célebre abadía"],
  // The OCR reads TOMÁBAMOS in Cyrillic letters, with a combining accent.
  ["\u043E\u043C\u0430\u0301\u0432\u0430\u043C\u043E" + "s el té en casa de una señora amiga mía", "Tomábamos el té en casa de una señora amiga mía"],
  ["L sol se había puesto: las nubes", "El sol se había puesto: las nubes"],
  ["o tengo una particular predilección", "Yo tengo una particular predilección"],
];

/**
 * [the OCR's text, the print's], each found exactly once in its volume (see the header). Short contexts keep each
 * one unique; the volume is the first element's index in ERRATA_BY_VOLUME.
 */
const ERRATA_BY_VOLUME = [
  [
    // The headings the OCR misread.
    ["\n\nCANTO CHARTO\n\n", "\n\nCANTO CUARTO\n\n"],
    // Lines ocr.py dropped as a repetition (p. 79).
    ["sirve de taza á estas olas en su nacimiento.\n\ndormir sin que", "sirve de taza á estas olas en su nacimiento. Allí, trasparentes y sombrías sus aguas, parecen dormir sin que"],
    // Words, marks and lines (see the header).
    ["Pero jay, que entre el mundo", "Pero ¡ay, que entre el mundo"],
    ["vamos á tener iarana; vo me refugio", "vamos á tener jarana; yo me refugio"],
    ["tantos siglos como vo deseo de vida", "tantos siglos como yo deseo de vida"],
    ["-¡No os lo dije vo una v mil veces", "-¡No os lo dije yo una y mil veces"],
    ["no os lo dije vo!...; Aquí hav busilis!", "no os lo dije yo!...; Aquí hay busilis!"],
    ["-: Oué ha sido eso?", "-: Qué ha sido eso?"],
    ["-; Oué hay?", "-; Qué hay?"],
    ["en todas direcciones; va se habían apagado", "en todas direcciones; ya se habían apagado"],
    ["Pero va la temible fiera", "Pero ya la temible fiera"],
    ["astillas de madera va casi hechas polvo", "astillas de madera ya casi hechas polvo"],
    ["objeto va de mis ensueños", "objeto ya de mis ensueños"],
    ["y pues va estás provisto", "y pues ya estás provisto"],
    ["diez y seis años, y va se veía", "diez y seis años, y ya se veía"],
    ["besaban sus manos y las crlas de sus vestiduras", "besaban sus manos y las orlas de sus vestiduras"],
    ["se cansó de contem. plarse", "se cansó de contemplarse"],
    ["muy ras. gados y adormidos", "muy rasgados y adormidos"],
    ["elefantes en Laho. rre y perlas", "elefantes en Lahorre y perlas"],
    ["¡Sus! ¡ Re. lámpago!", "¡Sus! ¡Relámpago!"],
    ["un globo candente que allanzarse comenzaba", "un globo candente que al lanzarse comenzaba"],
    ["en la pri mera cuart", "en la primera cuart"],
    ["mientras permanecí en Toledol...", "mientras permanecí en Toledo!..."],
    ["Ya no me queda ningún género de duda, exclamá;", "Ya no me queda ningún género de duda, exclamó;"],
    ["sino friyéndose en las calderas", "sino friéndose en las calderas"],
    ["Háblame: yoquiero saber si me amas", "Háblame: yo quiero saber si me amas"],
    ["¡ Dies ivæ dies illa!", "¡Dies iræ dies illa!"],
    ["mariposas negras, įvenid!", "mariposas negras, ¡venid!"],
    ["el aire. Pero cuál no sería", "el aire. ¿Pero cuál no sería"],
    ["\n\nReparásteis, al desembozarse", "\n\n¿Reparásteis, al desembozarse"],
    ["y le preguntó:-Por qué lloras?", "y le preguntó:-¿Por qué lloras?"],
    ["¡Tiene esposo?", "¿Tiene esposo?"],
    ["Esteban... joh, entonces", "Esteban... ¡oh, entonces"],
    ["lo hará? ¡[é! ¡jé!", "lo hará? ¡Jé! ¡jé!"],
    ["enemigos?...;[é!;jé!;jé!¿Crees", "enemigos?... ¡Jé! ¡jé! ¡jé! ¿Crees"],
    ["salpicados\naguí y allá", "salpicados\naquí y allá"],
    ["partían los arrangues de", "partían los arranques de"],
    ["la brisa del crepúspulo comenzaba", "la brisa del crepúsculo comenzaba"],
    ["hay una casa, dorde pasada", "hay una casa, donde pasada"],
    ["y hoy he ensavado, aunque", "y hoy he ensayado, aunque"],
    ["de un bufón, ó ensavando en", "de un bufón, ó ensayando en"],
    ["pintarlo del meior modo", "pintarlo del mejor modo"],
    ["imperceptible, pero iusto.", "imperceptible, pero justo."],
    ["grieteado paredon de la casa", "grieteado paredón de la casa"],
    ["en que sus tabernacúlos se cubren", "en que sus tabernáculos se cubren"],
    ["conjunto.\n\nFigurãos un palacio", "conjunto.\n\nFiguráos un palacio"],
    ["se lo narró à mi padre", "se lo narró á mi padre"],
    ["me he entretenidò en formar", "me he entretenido en formar"],
    ["- ¿Dónde vivíà?", "- ¿Dónde vivía?"],
    ["Era estè judío", "Era este judío"],
    ["luz comience á palidecer-Esperemos", "luz comience á palidecer—Esperemos"],
    ["por aquí, por aquí va-exclamó", "por aquí, por aquí va—exclamó"],
    ["\n\n-: Sacerdotes, caudillos, siervos", "\n\n-¡Sacerdotes, caudillos, siervos"],
    ["levantados hacia el firmamento\n\n", "levantados hacia el firmamento.\n\n"],
    // The full stops the OCR lost at the end of a paragraph.
    ["bastante á detenerle en el lecho\n\n", "bastante á detenerle en el lecho.\n\n"],
    ["doblaban la esquina del callejón y desaparecian\n\n", "doblaban la esquina del callejón y desaparecian.\n\n"],
    ["una trocha que conducía á la fuente\n\n", "una trocha que conducía á la fuente.\n\n"],
    ["os ha encanijado con sus hechizos\n\n", "os ha encanijado con sus hechizos.\n\n"],
    ["ha caído sobre nuestas cabezas\n\n", "ha caído sobre nuestas cabezas.\n\n"],
    ["nunca los había encerrado al escribirles\n\n", "nunca los había encerrado al escribirlos.\n\n"],
    ["como si despertara de una pesadilla\n\n", "como si despertara de una pesadilla.\n\n"],
    ["de los infinitos círculos de luz de las ondas\n\n", "de los infinitos círculos de luz de las ondas.\n\n"],
    ["por más que qui1 sieran evitarse", "por más que quisieran evitarse"],
    ["creyó percibir un extrano rumor", "creyó percibir un extraño rumor"],
    ["y otros cien y cien obietos sin forma", "y otros cien y cien objetos sin forma"],
    ["en una copa de rubin\n\n", "en una copa de rubí.»\n\n"],
    // A line-end hyphen read as a full stop (pp. 161, 187), and commas (pp. 175, 251) and a speck (p. 211) read as one.
    ["en que sus antepasa. dos colgaron", "en que sus antepasados colgaron"],
    ["dorado y churrigueres. co, su", "dorado y churrigueresco, su"],
    ["entre los circunstantes. al oir", "entre los circunstantes, al oir"],
    ["y de. campanada á campanada", "y de campanada á campanada"],
    ["distraída y silenciosa. y retirada", "distraída y silenciosa, y retirada"],
  ],
  [
    ["mi sepultura, cree en Dios,\ncomo vo he creido, y ruégale por mis.", "mi sepultura, cree en Dios,\ncomo yo he creido, y ruégale por mí»."],
    ["Si es un secreto, vo sabré guardarlo", "Si es un secreto, yo sabré guardarlo"],
    ["¡ Oué hermoso estaría", "¡Qué hermoso estaría"],
    ["; ni un criado!-¡Oué diantres", "; ni un criado!-¡Qué diantres"],
    ["de longaminidad v mansedumbre, v á mi vez", "de longaminidad y mansedumbre, y á mi vez"],
    ["hacían señales de ojeo, v gritos de", "hacían señales de ojeo, y gritos de"],
    ["V hablaban así:", "Y hablaban así:"],
    ["ni una lágrima, v cavó al suelo", "ni una lágrima, y cayó al suelo"],
    ["y va comenzaba á interpretarse", "y ya comenzaba á interpretarse"],
    ["creo que va lo habría hecho", "creo que ya lo habría hecho"],
    ["cuando nos hagan falta va nos los dará", "cuando nos hagan falta ya nos los dará"],
    ["va nos iremos acostumbrando", "ya nos iremos acostumbrando"],
    ["Era un Misevere.", "Era un Miserere."],
    ["Sea de ello lo que guiera,", "Sea de ello lo que quiera,"],
    ["me dijeron, ípais solo,", "me dijeron, ibais solo,"],
    // The leaf's farewell, which ocr.py dropped as a repetition (p. 175), and the ¡ the OCR lost before it.
    ["seguir con él. Adiós, hermana!\n\nSilbó el aire", "seguir con él. ¡Adiós, hermana!\n\n-¡Adiós!...\n\nSilbó el aire"],
    ["dice que oyó, maravillaos del suceso!", "dice que oyó, ¡maravillaos del suceso!"],
    ["- Sabéis qué es esto?", "- ¿Sabéis qué es esto?"],
    ["terrores, jes tan hermosa", "terrores, ¡es tan hermosa"],
    ["- Déjame en paz, viejo loco!", "- ¡Déjame en paz, viejo loco!"],
    ["cuerpo, sus vios se desencajaron", "cuerpo, sus ojos se desencajaron"],
    ["para mí mismo...- jes natural!", "para mí mismo...-¡es natural!"],
    ["salió Andres de la casa", "salió Andrés de la casa"],
    // A turned sort: the print sets ¡ for the ! that ends the cry.
    ["Si yo tuviese una mujer; Pero para", "Si yo tuviese una mujer! Pero para"],
    ["y atravéndole hacia sí", "y atrayéndole hacia sí"],
    ["diesen paso y avuda á sus huestes", "diesen paso y ayuda á sus huestes"],
    ["las ánimas! cuva sola vista", "las ánimas! cuya sola vista"],
    ["si estahan huecos", "si estaban huecos"],
    ["para tí el amor es fodo,", "para tí el amor es todo,"],
    ["como si guisiera adivinar", "como si quisiera adivinar"],
    ["legar á su hiio. al cual", "legar á su hijo, al cual"],
    ["las sombras impenctrables.", "las sombras impenetrables."],
    ["que dominaba ios contornos", "que dominaba los contornos"],
    ["del pueblo ismaclita,", "del pueblo ismaelita,"],
    ["picarescos con levendas de Santos", "picarescos con leyendas de Santos"],
    ["rico en levendas y piadosas", "rico en leyendas y piadosas"],
    ["compañeros de armas, mandóllamar á", "compañeros de armas, mandó llamar á"],
    ["á la basura de pequenuelos.", "á la basura de pequeñuelos."],
    ["en lo más renido del combate", "en lo más reñido del combate"],
    ["las quejas del ruisenor,", "las quejas del ruiseñor,"],
    ["á aquella scciedad que", "á aquella sociedad que"],
    ["llenas de visiones terribies,", "llenas de visiones terribles,"],
    ["conocen sus caminos súbterráneos,", "conocen sus caminos subterráneos,"],
    ["su amante, que vacía en el suelo", "su amante, que yacía en el suelo"],
    ["moribundo, y tomandole en sus brazos", "moribundo, y tomándole en sus brazos"],
    ["los egipcios en sus cheliscos,", "los egipcios en sus obeliscos,"],
    ["trozos de molauras compuestas", "trozos de molduras compuestas"],
    ["-; Ay de mí, que se va el conde\ny se lleva", "-¡Ay de mí, que se va el conde\ny se lleva"],
    // The last stanza of the cántiga, which a page break cut after its seventh line.
    ["De noche sobre la tumba\n\ndiz que el viento repetía: ¡ Mal haya", "De noche sobre la tumba\ndiz que el viento repetía:\n¡ Mal haya"],
    // The ¡ of the title, which the OCR lost.
    ["\n\nES RARO!\n\n", "\n\n¡ES RARO!\n\n"],
    // Creed en Dios's V, which the OCR reads with a comma.
    ["\n\nſ,\n\n", "\n\nV\n\n"],
    // The smudge on p. 35.
    ["\n\nL.,\n\n", "\n\n"],
    // The fragment breaks off in a row of dots, which ocr.py dropped with the dots before it.
    ["pasaba días enteros.", "pasaba días enteros..."],
    // A comma read as a full stop (p. 21).
    ["los que no. subían cantando", "los que no, subían cantando"],
    // The dialogue dash the OCR lost at a line's end (p. 109).
    ["rey á la pastorcita: Pídeme", "rey á la pastorcita: —Pídeme"],
  ],
];

/** An OCR line that stands for a part number: Roman figures and the shapes the OCR reads them as. */
const NUMERAL = /^[IVXLTΠПШΙΧХHΗĬĪſŢ1]{1,5}$/u;
/** The Roman figure an OCR numeral stands for, its lookalikes read as figures. */
const asRoman = (numeral) => numeral.replace(/[TΙĬĪſŢ1]/gu, "I").replace(/[ΧХ]/gu, "X").replace(/[ΠП]/gu, "II").replace(/Ш/gu, "III");
/** Whether an OCR numeral may be `expected`: "H" is two or three strokes run together, so one with an H passes. */
const matches = (numeral, expected) => /[HΗ]/u.test(numeral) || asRoman(numeral) === expected;
/** A signature mark at the foot of a page ("TOMO I 12", "TOMO II"), and the space after it. */
const SIGNATURE = /^TOMO II?(?: [\dΙI]{1,2})?(?: |$)/u;
/** A dash: "--", an en or em dash, or a "-" that is not a hyphen between two letters, with the spaces round it. */
const DASH = /\s*(?:--+|[–—]|(?<!\p{L})-|-(?!\p{L}))\s*/gu;

/** Replaces `from` with `to` in `text`, throwing unless `from` is there exactly once. */
function once(text, from, to, what) {
  const at = text.indexOf(from);
  if (at < 0 || text.indexOf(from, at + 1) >= 0) throw new Error(`${ID}: ${what} "${from.slice(0, 50)}" is not found exactly once`);
  return text.slice(0, at) + to + text.slice(at + from.length);
}

/**
 * A volume's paragraphs, its errata applied, the signature marks out, and a paragraph that a signature mark cut in
 * two (one that then opens in lower case) whole again, a word broken at the cut too.
 */
function volumeParagraphs(text, volume) {
  for (const [from, to] of ERRATA_BY_VOLUME[volume]) text = once(text, from, to, "erratum");
  const paragraphs = [];
  for (let paragraph of text.split(/\n{2,}/)) {
    const signed = SIGNATURE.exec(paragraph);
    if (signed) {
      paragraph = paragraph.slice(signed[0].length).trim();
      if (!paragraph) continue;
      if (!/^\p{Ll}/u.test(paragraph)) throw new Error(`${ID}: a signature mark before "${paragraph.slice(0, 40)}"`);
      const before = paragraphs.pop();
      paragraphs.push(/\p{L}-$/u.test(before) ? `${before.slice(0, -1)}${paragraph}` : `${before} ${paragraph}`);
      continue;
    }
    if (paragraph.trim()) paragraphs.push(paragraph.trim());
  }
  return paragraphs;
}

/** The volumes' paragraphs, each legend's opening mended (OPENINGS, each found once in the two). */
function bothVolumes(sources) {
  let texts = sources.map((source) => source.text);
  for (const [from, to] of OPENINGS) {
    const holders = texts.filter((text) => text.includes(from));
    if (holders.length !== 1) throw new Error(`${ID}: the opening "${from}" is in ${holders.length} volumes`);
    texts = texts.map((text) => (text.includes(from) ? once(text, from, to, "opening") : text));
  }
  return texts.map((text, v) => volumeParagraphs(text, v));
}

/**
 * The ¡ and ¿ the OCR reads as ";" or ":". Right after a dialogue dash (or at a paragraph's start) neither can be a
 * semicolon or a colon, and the mark is the one the next ! or ? closes. Elsewhere a ";" before a word is a ¡ or ¿
 * when it opens a clause that runs, through words, commas, dots and spaces alone, to a ! or ? which nothing before it
 * in its sentence opens (read as mended so far, from left to right); a ":" there stays a colon.
 */
function invertedMarks(paragraph) {
  const CANDIDATE = /(^|—|.)\s*([;:])\s*(?=\p{L})/gu;
  let done = "";
  let from = 0;
  for (const match of paragraph.matchAll(CANDIDATE)) {
    const [whole, before, mark] = match;
    const rest = paragraph.slice(match.index + whole.length);
    let open = null;
    if (before === "—" || match.index === 0) {
      const closing = /[!?]/u.exec(rest);
      if (closing) open = closing[0] === "!" ? "¡" : "¿";
    } else if (mark === ";") {
      const clause = /^[\p{L}\s,.…]*?([!?])/u.exec(rest);
      if (clause && !/\.\s+\p{Lu}/u.test(clause[0])) {
        // The sentence before the mark, as mended so far: from the last sentence end before it, or from the start.
        const head = done + paragraph.slice(from, match.index + before.length);
        const sentence = head.slice(Math.max(0, ...[...head.matchAll(/[.!?…»]\s+(?=[¡¿—«\p{Lu}])/gu)].map((m) => m.index + m[0].length)));
        const [opener, closer] = clause[1] === "!" ? ["¡", "!"] : ["¿", "?"];
        if (sentence.split(opener).length <= sentence.split(closer).length) open = opener;
      }
    }
    if (!open) continue;
    const space = before === "—" || before === "" || /\s/.test(before) ? "" : " ";
    done += `${paragraph.slice(from, match.index)}${before}${space}${open}`;
    from = match.index + whole.length;
  }
  return done + paragraph.slice(from);
}

/** A paragraph of prose as the book gives it (see the header): its dashes, inverted marks, spaces and dots. */
function prose(paragraph) {
  const dashed = paragraph.replace(/\s?(?:\.\s){2,}\./gu, "...").replace(DASH, "—");
  return invertedMarks(dashed)
    .replace(/([¡¿«])\s+/gu, "$1")
    .replace(/^»\s+/u, "»")
    .replace(/\s+([,.;:!?])/gu, "$1")
    .replace(/\s+»(?!\p{L})/gu, "»")
    // A speck the OCR reads as an apostrophe before a word ("un 'pabellón de verdura").
    .replace(/(?<=\s)'(?=\p{L})/gu, "")
    .replace(/\s{2,}/gu, " ")
    .trim();
}

/**
 * The paragraphs of an OCR paragraph whose lines ocr.py kept (see the header): a line opening with a dash starts a
 * paragraph, the others run on, a word broken at a line end whole.
 */
const joinLines = (paragraph) => paragraph.split(/\n(?=\s*[-–—])/u).map((part) => part.replace(/(\p{L})-\n(?=\p{Ll})/gu, "$1").replace(/\n/g, " "));

/**
 * The numbers a legend's text holds, in order (see LEYENDAS): { token, label } for a part (label the section it
 * opens), a canto's heading (label null) or a song's stanza (label null, `stanza`), and whether the OCR lost it.
 */
function numbersOf(leyenda) {
  const entry = (token, label) => ({ token: token.replace(/[+()]/g, ""), label, lost: token.startsWith("+"), stanza: token.startsWith("(") });
  if (!leyenda.cantos) {
    let n = 0;
    return leyenda.parts.map((token) => entry(token, token.startsWith("(") ? null : `${++n}`));
  }
  return leyenda.cantos.flatMap(([heading, numbers], c) => {
    const canto = `Canto ${ORDINALS[c]}`;
    let n = 0;
    return [{ token: heading, label: null, canto: true }, ...numbers.map((token) => entry(token, token.startsWith("(") ? null : `${canto}, ${++n}`))];
  });
}

/**
 * One legend's sections from its paragraphs (see LEYENDAS and the header): [{ label, blocks }], the blocks those of
 * groupBlocks, each with what parts it from the block before.
 */
function legendSections(leyenda, body) {
  const { title } = leyenda;
  const numbers = numbersOf(leyenda);
  const sections = [];
  let section = null;
  // The kind of the block before ("prose", "verse" for a stanza, "voice" for a line set apart), and whether a
  // stanza's number has come since.
  let last = null;
  let stanzaBreak = false;
  const open = (label) => {
    sections.push((section = { label, blocks: [] }));
    last = null;
  };
  const add = (kind, block) => {
    if (!section) throw new Error(`${ID}: ${title} has text before its first part: "${block.text.slice(0, 50)}"`);
    section.blocks.push(block);
    last = kind;
    stanzaBreak = false;
  };
  if (leyenda.intro || leyenda.parts?.length === 0) open(title);
  let next = 0;
  const pass = () => {
    const number = numbers[next++];
    if (number.label) open(number.label);
    if (number.stanza) stanzaBreak = true;
    // A first part whose number the OCR lost opens where the text after the legend's (or canto's) heading does.
    if (numbers[next]?.lost) pass();
  };
  if (numbers[0]?.lost) pass();
  for (const paragraph of body) {
    const due = numbers[next];
    if (due && (due.canto ? paragraph === due.token : NUMERAL.test(paragraph) && matches(paragraph, due.token))) {
      pass();
      continue;
    }
    if (NUMERAL.test(paragraph)) throw new Error(`${ID}: ${title}: the number "${paragraph}" where ${due?.token ?? "no number"} was due`);
    if (!/\p{Ll}/u.test(paragraph)) {
      if (!VOICES.has(paragraph)) throw new Error(`${ID}: ${title}: an unknown line in capitals "${paragraph}"`);
      add("voice", verseBlock([paragraph], "\n"));
      continue;
    }
    if (paragraph.includes("\n") && leyenda.verse) {
      // A stanza of the cántiga, its lines kept.
      add("verse", verseBlock(paragraph.split("\n").map(prose), last === "verse" && stanzaBreak ? "\n\n" : "\n"));
      continue;
    }
    joinLines(paragraph).forEach((part, i) => add("prose", proseBlock(prose(part), i === 0 && (last === "voice" || last === "verse") ? "\n" : " ")));
  }
  if (next !== numbers.length) throw new Error(`${ID}: ${title}: ${numbers.length - next} numbers not found, the first "${numbers[next].token}"`);
  for (const s of sections) if (!s.blocks.length) throw new Error(`${ID}: ${title}, ${s.label} is empty`);
  return sections;
}

/**
 * The legends from the ZIP's two texts as ocrSources gives them: [{ title, sections: [{ label, blocks }] }], each
 * section's blocks ready for groupBlocks.
 */
export function leyendas(sources) {
  if (sources.map((s) => s.source).join() !== VOLUMES.join()) throw new Error(`${ID}: the ZIP holds ${sources.map((s) => s.source).join(", ")}`);
  const volumes = bothVolumes(sources);
  const headings = new Set([...LEYENDAS.map((l) => l.heading), ...NOT_LEGENDS]);
  return LEYENDAS.map((leyenda) => {
    const paragraphs = volumes[leyenda.volume];
    const start = paragraphs.indexOf(leyenda.heading);
    if (start < 0 || paragraphs.indexOf(leyenda.heading, start + 1) >= 0) throw new Error(`${ID}: the heading "${leyenda.heading}" is not found exactly once`);
    let end = start + 1;
    while (end < paragraphs.length && !headings.has(paragraphs[end])) end++;
    let body = paragraphs.slice(start + 1, end);
    if (leyenda.subtitle) {
      if (body[0] !== leyenda.subtitle) throw new Error(`${ID}: ${leyenda.title} lacks its subtitle`);
      body = body.slice(1);
    }
    return { title: leyenda.title, sections: legendSections(leyenda, body) };
  });
}

/** The legends from the vendored ZIP, read and parsed once per run of the build. */
let parsed;
export const loadLeyendas = () => (parsed ??= leyendas(ocrSources(SOURCE, SOURCE_SHA256)));

/** One legend's units, section by section; groupBlocks throws if any text is left out. */
function leyendaUnits({ title, sections }, helpers, quoteStyle) {
  return sections.flatMap(({ label, blocks }) =>
    groupBlocks(blocks.map((block, i) => (i === 0 ? { ...block, before: " " } : block)), helpers, { what: `${ID}: ${title}, ${label}`, quoteStyle, commas: true, fragments: "before" }).map(
      (unit) => ({ section: label, ...unit }),
    ),
  );
}

/** The edition's quotation style, from all its legends. */
const quoteStyleOf = (legends, helpers) => helpers.detectQuoteStyle(legends.flatMap((l) => l.sections.flatMap((s) => s.blocks.map((b) => b.text))).join(" "));

export default {
  id: ID,
  title: "Leyendas",
  englishTitle: "Legends",
  language: "es",
  author: "Gustavo Adolfo Bécquer",
  category: "series-canons",
  // From El caudillo de las manos rojas (1858), the first published, to the first edition of the Obras (1871).
  yearLabel: "1858–1871",
  description: "Desde el mundo que los chiquillos de Brahma crean jugando hasta la estatua de una dama en el pórtico de una iglesia castellana, las veintiuna leyendas de las Obras de 1885.",
  caution: "ocr",
  books: LEYENDAS.map(({ title }, t) => ({
    title,
    load: () => loadLeyendas(),
    units: (legends, helpers) => leyendaUnits(legends[t], helpers, quoteStyleOf(legends, helpers)),
  })),
};
