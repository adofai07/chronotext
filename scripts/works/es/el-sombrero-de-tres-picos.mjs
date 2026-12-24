// El sombrero de tres picos, Pedro Antonio de Alarcón (Madrid, 1874), in the eighth edition: Madrid, Imprenta de A.
// Pérez Dubrull, 1885 (title page: "El sombrero de tres picos. Historia verdadera de un sucedido que anda en romances,
// escrita ahora tal y como pasó por D. Pedro A. de Alarcon. Octava edición").
//
// Source: the University of Toronto's copy, scanned by archive.org (elsombrerodetr00alar, the item's PDF), read with
// Surya OCR by scripts/ocr/ocr.py and corrected against archive.org's own OCR of the same scan by
// scripts/ocr/correct.mjs (see scripts/ocr/README.md). The corrected text and its page index are vendored as
// scripts/sources/el-sombrero-de-tres-picos/alarcon-1885-ocr.zip, read with ocrSources (_ocr.mjs) and pinned by its
// SHA-256 (SHA256 below). Read against the scans, Surya's words are nearly all right (about 1.5 wrong in 1,000); what
// it gets wrong is the layout around the words, which this module puts right, every change checked on the page.
// Caution: the words are the OCR's as corrected, and the text has not been proofread against the scan as a whole, so
// a few may still be wrong, which the reader is told (`caution: "ocr"`).
//
// Scope: Alarcón's dedication (PDF p. 9: "Al señor D. José Salvador de Salvador dedicó esta obra P. A. de Alarcon"),
// his "Prefacio del autor" with its date (pp. 23–29, "Pocos españoles…" to "Julio de 1874."), and chapters I to XXXVI,
// to the last words before "FIN". Left out by page: the half-title and title pages and the publisher's notice of
// copyright (pp. 5–7) and the Toronto library's call number and stamps (p. 8); "Una opinión acerca de este libro"
// (pp. 11–21), a review by Luis Alfonso that the edition prints as a prologue, as its footnote says ("hemos elegido
// éste para insertarlo aquí por vía de Prólogo"), which is neither Alarcón's nor the novel; and after "FIN" the
// index and the library's card.
//
// Cleaning, by ERRATA (each found exactly once, or it throws), every one read on the scan:
//   - the chapter openings: the first letter of each chapter is a drop capital that Surya leaves out or misreads
//     ("omenzaba" for COMENZABA, "мава", in Cyrillic letters, for AMABA), and the rest of the first word is in small
//     capitals: the word is given back its letter and set as a sentence opens ("Comenzaba"), as the other Spanish
//     works open their chapters. Where the drop capital's lines came out as short lines of their own, they are joined
//     again, with the words a line end split ("mo- / lino"); and the opening lines Surya lost beside the capital are
//     put back as the page prints them (chapters XX, XXVI and XXXV), with the two lines of dialogue it lost in chapter
//     XXXIV;
//   - the chapter numbers Surya kept, misread ("Π.", "Χ.", "XΙ", in Greek letters, which ERRATA writes as escapes, as
//     it does the Cyrillic letters and the pictographs Surya put for pencil marks), and the headings run into the
//     text before them (chapters XXI and XXVIII), or with their ¡ lost (IX, XXVII) or misread ("PUES JY TÚ?");
//   - page furniture in the text: running heads ("EL SOMBRERO DE TRES PICOS. 189"), page and signature numbers, the
//     stray "1" before the first line of some pages, what a reader pencilled in the margins and across the lines (a
//     "Mot", a "XX", strokes read as "/", "ż", "é", "se" or "Lucio"), and specks the print left as a point in the
//     middle of a sentence ("é impidamos . que hable");
//   - paragraphs a page break cut in two, joined again, and paragraphs Surya ran together or into a heading, parted;
//   - words two lines ran together or a line end split ("recitarlos" for recitar los, "ha--bría", "he lo grado"),
//     and misread words, accents and marks ("Coonita" for bonita, "señorio" and "Luísa" for señorío and Luisa,
//     "nochel" for noche!, "jallá" and "įvaya" for ¡allá and ¡vaya, ¡ for ¿, and a ¡ or ¿ Surya left out).
// The print's own forms stay: its accents ("Alarcon", "crei", "Luís XIV"), its spellings ("esclamó", "robuzno",
// "nenesito"), its four points ("....") and its capitals (Corregidor, Molinera, Ciudad).
// On p. 72 a fold in the paper hides the words after "¡Mira lo q" in the tío Lucas's answer in chapter X, where Surya
// made up "q rek ere" from what shows of the letters. They are taken from two other printings, whose OCR texts on
// archive.org agree: the thirteenth edition (Madrid, Sucesores de Rivadeneyra, 1901; elsombrerodetr1901alar), which
// has the answer on its p. 72 too, and Benjamin P. Bourland's (New York, Henry Holt, 1907; elsombrerodetre00alar).
// Both read "¡Mira lo que no sé!....", which fits the hidden space.
//
// Typography, by rule, after ERRATA:
//   - ¡ and ¿, which Surya often reads as ";" or ":" ("-; Hay más!"): a ; or : right after the dash that opens a line
//     of dialogue or an incise, or after the « of a quotation, and a ; after a closing mark (! ? . ) ») before a
//     capital, is the ¡ or ¿ of the exclamation or question it opens, as the ! or ? that closes it shows
//     (invertedMarks).
//     Spanish sets no ; or : after a dash, nor, in this print, a ; after a closing mark before a capital; a ; before a
//     word in lower case is the print's own ("Bien.... sí....; pero...."), unless ERRATA says otherwise;
//   - the dash of dialogue, which Surya reads as "-", "--" or "—": every dash is "—", but a hyphen between two letters
//     (tragi-cómico, Carlo-Magno), and no space follows the dash that opens a paragraph (dashes);
//   - quotations in «», which the print carries over each of its lines by a » at the line's start, as Spanish
//     printers did ("«Para el mejor servicio de S. M. el Rey » Nuestro Señor…", "ve»cinos"): a » inside a quotation
//     that is not set after a sentence's or a clause's mark ("pide.»", "derribado,»") is one, and goes, but one that
//     opens a paragraph, the comillas de seguir of the order's signature, »Juan López.» (lineQuotes);
//   - spaces (spacing): the print's before ! ? ; : , . and inside ¡ ¿ « » ( ) go, as in the other Spanish works; one
//     goes between a ! or ? and the ¡ or ¿ that Surya set against it ("¡Ah!¡Son dos mujeres!"); and a dash that opens
//     a sentence after another, which the print sets with spaces or without ("vencida. — No se sabe",
//     "Varsovia....—Por lo demás"), is set as Spanish sets it today, after a space and against the sentence it opens
//     ("Varsovia.... —Por lo demás"), so that the Spanish rules end the sentence before it.
//
// Sections: the dedication ("Dedicatoria"), the prefacio ("Prefacio del autor") and the chapters, each by its number in
// Arabic digits and its heading in sentence case, as the index sets the headings ("1. De cuándo sucedió la cosa",
// "9. ¡Arre, burra!", "33. Pues ¿y tú?"). Lines the print sets apart keep a line of their own, with the text after
// them: the dedication's four lines (its small capitals in lower case, "Al señor"), the date that closes the
// prefacio, and the Alcalde's order in chapter XV, from its first line to its signature (»Juan López.»).
//
// Grouping: groupBlocks (_prose-verse.mjs) per section, which groups with groupCut, cutting a sentence longer than a
// card at its clauses, after a comma where no ; or : will do (two of chapter I and III's long periods); a fragment
// too short for a passage of its own joins the passage before it. Nothing is left out: groupBlocks throws if anything
// would be.

import { fileURLToPath } from "node:url";
import { ocrSources } from "./_ocr.mjs";
import { groupBlocks, proseBlock } from "./_prose-verse.mjs";

const ID = "el-sombrero-de-tres-picos";
const SOURCE = fileURLToPath(new URL("../../sources/el-sombrero-de-tres-picos/alarcon-1885-ocr.zip", import.meta.url));
const SHA256 = "f39f9bb5f87a492cb1d84558a00fb279446f570966740e3847ba3f021ff00ee6";
const TITLE = "El sombrero de tres picos";

/** The PDF pages: the dedication's, the prefacio's first, and the last, which ends with "FIN". */
const DEDICATION_PAGE = 9;
const PREFACE_PAGE = 23;
const LAST_PAGE = 242;
/** The dedication's lines, as the page sets them (in capitals and small capitals). */
export const DEDICATION = ["AL SEÑOR", "D. JOSÉ SALVADOR DE SALVADOR", "Dedicó esta obra", "P. A. DE ALARCON."];
/** The dedication as the book gives it, small capitals in lower case. */
const DEDICATION_LINES = ["Al señor", "D. José Salvador de Salvador", "Dedicó esta obra", "P. A. de Alarcon."];
const PREFACE = "PREFACIO DEL AUTOR.";

/** The chapters: each heading as it stands in the text once ERRATA are applied, and its label. */
export const CHAPTERS = [
  ["DE CUÁNDO SUCEDIÓ LA COSA.", "De cuándo sucedió la cosa"],
  ["DE CÓMO VIVÍA ENTONCES LA GENTE.", "De cómo vivía entonces la gente"],
  ["DO UT DES.", "Do ut des"],
  ["UNA MUJER VISTA POR FUERA.", "Una mujer vista por fuera"],
  ["UN HOMBRE VISTO POR FUERA Y POR DENTRO.", "Un hombre visto por fuera y por dentro"],
  ["HABILIDADES DE LOS DOS CÓNYUGES.", "Habilidades de los dos cónyuges"],
  ["EL FONDO DE LA FELICIDAD.", "El fondo de la felicidad"],
  ["EL HOMBRE DEL SOMBRERO DE TRES PICOS.", "El hombre del sombrero de tres picos"],
  ["¡ARRE, BURRA!", "¡Arre, burra!"],
  ["DESDE LA PARRA.", "Desde la parra"],
  ["EL BOMBARDEO DE PAMPLONA.", "El bombardeo de Pamplona"],
  ["DIEZMOS Y PRIMICIAS.", "Diezmos y primicias"],
  ["LE DIJO EL GRAJO AL CUERVO.", "Le dijo el grajo al cuervo"],
  ["LOS CONSEJOS DE GARDUÑA.", "Los consejos de Garduña"],
  ["DESPEDIDA EN PROSA.", "Despedida en prosa"],
  ["UN AVE DE MAL AGÜERO.", "Un ave de mal agüero"],
  ["UN ALCALDE DE MONTERILLA.", "Un alcalde de monterilla"],
  ["DONDE SE VERÁ QUE EL TÍO LUCAS TENÍA EL SUEÑO MUY LIGERO.", "Donde se verá que el tío Lucas tenía el sueño muy ligero"],
  ["VOCES CLAMANTES IN DESERTO.", "Voces clamantes in deserto"],
  ["LA DUDA Y LA REALIDAD.", "La duda y la realidad"],
  ["¡EN GUARDIA, CABALLERO!", "¡En guardia, caballero!"],
  ["GARDUÑA SE MULTIPLICA.", "Garduña se multiplica"],
  ["OTRA VEZ EL DESIERTO Y LAS CONSABIDAS VOCES.", "Otra vez el desierto y las consabidas voces"],
  ["UN REY DE ENTONCES.", "Un rey de entonces"],
  ["LA ESTRELLA DE GARDUÑA.", "La estrella de Garduña"],
  ["REACCIÓN.", "Reacción"],
  ["¡FAVOR AL REY!", "¡Favor al Rey!"],
  ["¡AVE MARÍA PURÍSIMA! ¡LAS DOCE Y MEDIA Y SERENO!", "¡Ave María Purísima! ¡Las doce y media y sereno!"],
  ["POST NUBILA.... DIANA.", "Post nubila.... Diana"],
  ["UNA SEÑORA DE CLASE.", "Una señora de clase"],
  ["LA PENA DEL TALIÓN.", "La pena del Talión"],
  ["LA FE MUEVE LAS MONTAÑAS.", "La fe mueve las montañas"],
  ["PUES ¿Y TÚ?", "Pues ¿y tú?"],
  ["TAMBIÉN LA CORREGIDORA ES GUAPA.", "También la Corregidora es guapa"],
  ["DECRETO IMPERIAL.", "Decreto imperial"],
  ["CONCLUSIÓN, MORALEJA Y EPÍLOGO.", "Conclusión, moraleja y epílogo"],
];

/** Lines the print sets apart: each starts a line, and so does the text after it. */
const SET_APART = ["Julio de 1874.", "«Para el mejor servicio de S. M. el Rey Nuestro Señor", "»Juan López.»"];

/** [as the text has it, as the page prints it], each found exactly once in the pages kept (see the header). */
export const ERRATA = [
  // Prefacio del autor.
  ["ocos españoles, aun contando", "Pocos españoles, aun contando"],
  ["recitarlos Romances", "recitar los Romances"],
  ["de El Corregidor Y LA MOLINERA, Ó SEA dE EL MOLINERO Y LA Corregidora, que", "de El Corregidor y la Molinera, ó sea de El Molinero y la Corregidora, que"],
  ["de El Sombre-RO DE TRES PICOS.", "de El Sombrero de tres picos."],
  ["se pusie3 0 ron muy", "se pusieron muy"],
  ["hasta las: niñas", "hasta las niñas"],
  ["á serlo;\n\n1 ni queda", "á serlo; ni queda"],
  ["al finconsistorialmente", "al fin consistorialmente"],
  ["El Molinero y la Corre-GIDORA, siempre", "El Molinero y la Corregidora, siempre"],
  ["sacaran los ojos, —¡Á tal punto", "sacaran los ojos.—¡Á tal punto"],
  ["la Relación de EL CORREGIDOR Y LA MOLINERA, no", "la Relación de El Corregidor y la Molinera, no"],
  ["salido á luz.»\nJulio de 1874.", "salido á luz.»\n\nJulio de 1874."],
  // I. De cuándo sucedió la cosa.
  ["omenzaba este largo Siglo", "Comenzaba este largo Siglo"],
  ["tributos más. Luya nomenclatura", "tributos más, cuya nomenclatura"],
  // II. De cómo vivía entonces la gente.
  ["\u03A0.\n\nŧ DE CÓMO VIVÍA ENTONCES LA GENTE.\n\nN Andalucía", "DE CÓMO VIVÍA ENTONCES LA GENTE.\n\nEn Andalucía"],
  ["asistiendo blos muy encopetados á la tertulia del a Corregidor, del Deán, ó del Título que sidía en", "asistiendo los muy encopetados á la tertulia del Corregidor, del Deán, ó del Título que residía en"],
  ["un entremés, un\n\n1 sainete,", "un entremés, un sainete,"],
  ["Francesa!-Dichosísimo tiempo", "Francesa!—¡Dichosísimo tiempo"],
  // III. Do ut des.
  ["n aquel tiempo, pues, había cerca", "En aquel tiempo, pues, había cerca"],
  ["traicionero río.\n\nMot\n\n", "traicionero río.\n\n"],
  ["jamón alpujarreño\n\n-¿Tan rico era el Molinero, ó tan im-\n\n1 prudentes", "jamón alpujarreño.\n\n-¿Tan rico era el Molinero, ó tan imprudentes"],
  ["En'tercer lugar", "En tercer lugar"],
  // IV. Una mujer vista por fuera.
  ["A última y acaso la más poderosa razón que tenía el señorio de la\n\nCiudad", "La última y acaso la más poderosa razón que tenía el señorío de la Ciudad"],
  ["en el Trastevere, Pero", "en el Trastevere.—Pero"],
  ["la reina María Luísa", "la reina María Luisa"],
  // V. Un hombre visto por fuera y por dentro.
  ["L tío Lucas era más feo", "El tío Lucas era más feo"],
  ["cerca de cuarentaaños", "cerca de cuarenta años"],
  // VI. Habilidades de los dos cónyuges.
  ["\u043C\u0430\u0432\u0430, pues, locamente la señá\n\nFrasquita", "Amaba, pues, locamente la señá Frasquita"],
  ["según que y sabemos", "según que ya sabemos"],
  ["matrimonio/iba", "matrimonio iba"],
  ["una culebra, se y hecho", "una culebra, y hecho"],
  ["jaraizó lagar", "jaraiz ó lagar"],
  ["_taller de carpintería", "taller de carpintería"],
  // VII. El fondo de la felicidad.
  ["DORÁBANSE, sí", "Adorábanse, sí"],
  // VIII. El hombre del sombrero de tres picos.
  ["RAN las dos de una tarde", "Eran las dos de una tarde"],
  ["su joroba/\n\n", "su joroba.\n\n"],
  ["hebilla de oro.7 Pero", "hebilla de oro. Pero"],
  ["habitó Su Señoría torre destinada", "habitó Su Señoría (torre destinada"],
  ["se llamaba Su Señoria)", "se llamaba Su Señoría)"],
  ["leechóla vista", "le echó la vista"],
  // IX. ¡Arre, burra!
  [
    "ARRE, BURRA!\n\n\u043E\u043A donde quiera que pasaban el personaje y su apéndice, los labradores dejaban sus faenas y se\ndescubrían hasta los pies, con más miedo\nque respeto; después de lo cual se decían\nen voz baja:",
    "¡ARRE, BURRA!\n\nPor donde quiera que pasaban el personaje y su apéndice, los labradores dejaban sus faenas y se descubrían hasta los pies, con más miedo que respeto; después de lo cual se decían en voz baja:",
  ],
  ["-- Temprano va esta tarde", "—¡Temprano va esta tarde"],
  ["hija, jallá ellos!", "hija, ¡allá ellos!"],
  ["-Pero, en fin, si ve que le conviene!", "-Pero, en fin, ¡si ve que le conviene!"],
  // X. Desde la parra.
  ["\u03A7.\n\nDESDE LA PARRA.\n\nIENTRAS así", "DESDE LA PARRA.\n\nMientras así"],
  ["Pero I déjalo que pene!", "Pero ¡déjalo que pene!"],
  ["-Pues, oye....; fea y todo", "-Pues, oye.... ¡fea y todo"],
  ["- Por qué?\n\n-; Porque entonces", "—¿Por qué?\n\n-; Porque entonces"],
  // The words a fold in the paper hides on p. 72, where Surya made up "q rek ere", as the 1901 printing from the same
  // setting and Bourland's 1907 edition both print them (see the header).
  ["¡ Mira lo q rek ere!.... Porque. como entonces", "¡ Mira lo que no sé!.... Porque, como entonces"],
  ["escarbara/para", "escarbara para"],
  ["muy Coonita", "muy bonita"],
  ["hecho reirá un hipocondriaco", "hecho reir á un hipocondriaco"],
  ["Pero įvaya un gusto", "Pero ¡vaya un gusto"],
  ["-- Pues mira...; déjalo dormir!", "—Pues mira.... ¡déjalo dormir!"],
  ["parra. — Y cómo lo pasa", "parra.—¿Y cómo lo pasa"],
  // XI. El bombardeo de Pamplona.
  [
    "X\u0399\n\nEL BOMBARDEO DE PAMPLONA.\n\nios te guarde, Frasquita...-dijo el Corregidor á media voz , apa\u{1F90C} reciendo",
    "EL BOMBARDEO DE PAMPLONA.\n\nDios te guarde, Frasquita....-dijo el Corregidor á media voz, apareciendo",
  ],
  ["á la defensa./", "á la defensa."],
  ["un rato.\n\nDebemos advertir", "un rato.\n\n(Debemos advertir"],
  ["encontraba á la sená", "encontraba á la señá"],
  ["rostro entre\n\nXX los pámpanos", "rostro entre los pámpanos"],
  ["boca abaio", "boca abajo"],
  ["←Conque sí", "—Conque sí"],
  ["Pues įvaya, hombre!", "Pues ¡vaya, hombre!"],
  ["— Me la pagarás!", "—¡Me la pagarás!"],
  // XII. Diezmos y primicias.
  ["EPUESTO el Corregidor en su silla, la Molinera dirigió una rá- pida", "Repuesto el Corregidor en su silla, la Molinera dirigió una rápida"],
  ["- Pues no será porque", "—¡Pues no será porque"],
  ["- Eso es llamarme zorro", "—¡Eso es llamarme zorro"],
  ["ro -ciado", "rociado"],
  ["\n\n.- ¡Qué señor Obispo", "\n\n-¡Qué señor Obispo"],
  // XIII. Le dijo el grajo al cuervo.
  ["ora y media después", "Hora y media después"],
  ["sus devociones. El insigne Abogado (que era muy seco)\n\ny los dos Canónigos", "sus devociones.\n\nEl insigne Abogado (que era muy seco) y los dos Canónigos"],
  ["conyugal.\n\n27\n\n-Pues y mi sobrina?", "conyugal.\n\n-Pues ¿y mi sobrina?"],
  // XIV. Los consejos de Garduña.
  ["NTRE tanto, el Corregidor había", "Entre tanto, el Corregidor había"],
  ["parte delsalón\n\n", "parte del salón.\n\n"],
  ["más!; muchísimo más!; sin comparación", "más! ¡muchísimo más! ¡sin comparación"],
  ["esta misma nochel", "esta misma noche!"],
  ["¡A las ocho en punto estoy allí!-exclamó Garduña\n\n", "¡Á las ocho en punto estoy allí!-exclamó Garduña.\n\n"],
  ["mi presencia! 1\n\n", "mi presencia!\n\n"],
  ["señor....; buena suerte!", "señor.... ¡buena suerte!"],
  ["mirundo al techo", "mirando al techo"],
  // XV. Despedida en prosa.
  ["ERÍAN las nueve", "Serían las nueve"],
  ["; Tehe dicho", "; Te he dicho"],
  ["--¡Quieres un trago?", "—¿Quieres un trago?"],
  ["Frasquita! ; alumbra!", "Frasquita! ¡alumbra!"],
  ["--; Vaya, lee!\nLa orden", "--; Vaya, lee!\n\nLa orden"],
  ["-- Para qué?--interrogó", "—¿Para qué?—interrogó"],
  ["el tío Lu cas.)", "el tío Lucas.)"],
  ["ni más mirada.\n¿Para qué?", "ni más mirada.\n\n¿Para qué?"],
  // XVI. Un ave de mal agüero.
  ["IGAMOS por nuestra parte al tío\n\nLucas.", "Sigamos por nuestra parte al tío Lucas."],
  ["-Tonuelo, jaquel es Garduna,", "-Toñuelo, ¡aquel es Garduña,"],
  // XVII. Un alcalde de monterilla.
  ["L Sr. Juan López, que como", "El Sr. Juan López, que como"],
  ["y apremiante. ż\n\n", "y apremiante.\n\n"],
  ["Entonces....; venga otro trago!", "Entonces.... ¡venga otro trago!"],
  ["- Pues, por su salud!", "—¡Pues, por su salud!"],
  ["alumbren...-iToñuelo!", "alumbren...-¡Toñuelo!"],
  // XVIII. Donde se verá que el tío Lucas tenía el sueño muy ligero.
  ["TENÍA EL\n\nSUEÑO MUY LIGERO.\n\ninco minutos", "TENÍA EL SUEÑO MUY LIGERO.\n\nCinco minutos"],
  ["sexo débi!.", "sexo débil."],
  // XIX. Voces clamantes in deserto.
  ["LCALDES á mí", "Alcaldes á mí"],
  // XX. La duda y la realidad.
  [
    "LA DUDA Y LA REALIDAD.\n\nPor consiguiente",
    "LA DUDA Y LA REALIDAD.\n\nEstaba abierta.... ¡y él, al marcharse, había oído á su mujer cerrarla con llave, tranca y cerrojo!\n\nPor consiguiente",
  ],
  ["; Se ha--bría fugado", "; Se habría fugado"],
  ["ş Confirmada así", "Confirmada así"],
  ["la navarra.../", "la navarra..."],
  ["seña..../", "seña...."],
  ["tendría / lástima de ellos...; y á mí", "tendría lástima de ellos.... ¡y á mí"],
  ["Nada!; no! Lo que", "Nada! ¡no! Lo que"],
  ["poco á poco é en su semblante", "poco á poco en su semblante"],
  // XXI. ¡En guardia, caballero!
  [
    "guapa!! EN GUARDIA, CABALLERO!\n\nBANDONEMOS por ahora al tío Lucas, y enterémonos de lo que \u{1F58D} había ocurrido en el molino des-\nde que dejamos allí sola á la señá Frasqui-\nta hasta que su esposo volvió á él y se\nencontró",
    "guapa!!\n\n¡EN GUARDIA, CABALLERO!\n\nAbandonemos por ahora al tío Lucas, y enterémonos de lo que había ocurrido en el molino desde que dejamos allí sola á la señá Frasquita hasta que su esposo volvió á él y se encontró",
  ],
  ["acequia....\n\n1\n\n", "acequia....\n\n"],
  ["V. demi casa", "V. de mi casa"],
  ["¡pronto!...;que ya", "¡pronto!.... ¡que ya"],
  ["Pues, jen guardia", "Pues, ¡en guardia"],
  ["encender la lumbre,\n\nY, así", "encender la lumbre.\n\nY, así"],
  ["cuando llegó. á la cocina", "cuando llegó á la cocina"],
  ["señor, jesta es", "señor, ¡esta es"],
  // XXII. Garduña se multiplica.
  ["manera:\n\n158 EL SOMBRERO DE TRES PICOS.\n\n", "manera:\n\n"],
  ["uando Garduña llegó al molino", "Cuando Garduña llegó al molino"],
  ["parten de friol", "parten de frío!"],
  ["-- Por qué, señor?", "—¿Por qué, señor?"],
  ["¡Mañanamismo", "¡Mañana mismo"],
  ["he lo grado con", "he logrado con"],
  ["-- Por qué lo dices", "—¿Por qué lo dices"],
  ["Asídijo el Alguacil", "Así dijo el Alguacil"],
  // XXIII. Otra vez el desierto y las consabidas voces.
  [
    "Frasquita.\nOTRA VEZ EL DESIERTO Y LAS CONSABIDAS\n\nVOCES.\n\nA única aventura que le ocurrió á la navarra en su viaje desde el mo-\n\u{1F5FC} lino al pueblo, fué asustarse un\npoco al notar que alguien echaba yescas\nen medio de un sembrado.",
    "Frasquita.\n\nOTRA VEZ EL DESIERTO Y LAS CONSABIDAS VOCES.\n\nLa única aventura que le ocurrió á la navarra en su viaje desde el molino al pueblo, fué asustarse un poco al notar que alguien echaba yescas en medio de un sembrado.",
  ],
  ["no puede ser....- Qué haría", "no puede ser....—¿Qué haría"],
  ["otros sembrados\n\n", "otros sembrados.\n\n"],
  // XXIV. Un rey de entonces.
  ["ALLÁBASE ya durmiendo", "Hallábase ya durmiendo"],
  ["Y 1 en cuanto", "Y en cuanto"],
  ["¡Loque V. oye!", "¡Lo que V. oye!"],
  ["vamos....; cuénteme", "vamos.... ¡cuénteme"],
  ["-- Déjeme V.", "—¡Déjeme V."],
  ["Manuela!.... muchacha!....", "Manuela!.... ¡muchacha!...."],
  // XXV. La estrella de Garduña.
  ["RECEDÁMOSLES nosotros", "Precedámosles nosotros"],
  ["\n\n. Poco después llegaba", "\n\nPoco después llegaba"],
  ["Corregidor v vo hacemos", "Corregidor y yo hacemos"],
  ["piezas, y mucho ojo!", "piezas, y ¡mucho ojo!"],
  // XXVI. Reacción.
  [
    "REACCIÓN.\n\n-¡Qué bien sudo",
    "REACCIÓN.\n\nEl Corregidor seguía en la cama, tal y como acababa de verlo el tío Lucas por el ojo de la llave.\n\n-¡Qué bien sudo",
  ],
  ["—¡Y la señá Frasquita?", "—¿Y la señá Frasquita?"],
  ["para las\n\nX cárceles", "para las cárceles"],
  // XXVII. ¡Favor al Rey!
  ["FAVOR AL REY!\n\nNTRE tanto", "¡FAVOR AL REY!\n\nEntre tanto"],
  ["Corregidor): jalguna", "Corregidor): ¡alguna"],
  ["- Miente V.!", "—¡Miente V.!"],
  // XXVIII. ¡Ave María Purísima! ¡Las doce y media y sereno!
  [
    "Frasquita. ¡ AVE MARÍA PURÍSIMA! ¡ LAS DOCE Y MEDIA\n\nY SERENO!\n\nsí gritaba",
    "Frasquita.\n\n¡AVE MARÍA PURÍSIMA! ¡LAS DOCE Y MEDIA Y SERENO!\n\nAsí gritaba",
  ],
  ["manos. \u{1F5F8}\n\n", "manos.\n\n"],
  ["-Y inada!", "-Y ¡nada!"],
  ["-- Y quién es V.?", "—¿Y quién es V.?"],
  ["el rostro Me d con", "el rostro con"],
  ["gritos?\nLucio\n\n", "gritos?\n\n"],
  ["apartada de aquel\n\nEL SOMBRERO DE TRES PICOS. 189 laberinto", "apartada de aquel laberinto"],
  ["el caz / del molino", "el caz del molino"],
  // XXIX. Post nubila.... Diana.
  ["POST NUBILA... DIANA.\n\nué escándalo", "POST NUBILA.... DIANA.\n\nQué escándalo"],
  // XXX. Una señora de clase.
  ["A Corregidora recibió", "La Corregidora recibió"],
  ["del éincel", "del pincel"],
  ["\n\nÀ su paso", "\n\nÁ su paso"],
  // XXXI. La pena del Talión.
  ["ercedes! (exclamó", "Mercedes! (exclamó"],
  ["(dijola Corregidora", "(dijo la Corregidora"],
  ["Señora!; no estoy", "Señora! ¡no estoy"],
  ["de mi. honor", "de mi honor"],
  ["Merceditas!.../ ¿Quién", "Merceditas!... ¿Quién"],
  ["que tú?.... /\n\n", "que tú?....\n\n"],
  // XXXII. La fe mueve las montañas.
  ["ENGAN Vds. muy buenas noches", "Tengan Vds. muy buenas noches"],
  ["-- Conque tú eres", "—¿Conque tú eres"],
  ["¡Yonosoy ya", "¡Yo no soy ya"],
  ["un picaro! jun monstruo! jun calavera", "un pícaro! ¡un monstruo! ¡un calavera"],
  // XXXIII. Pues ¿y tú?
  [
    "PUES JY TÚ?\n\nL tío Lucas fué el primero que\nsalió á flote en aquel mar de lá-\ngrimas.",
    "PUES ¿Y TÚ?\n\nEl tío Lucas fué el primero que salió á flote en aquel mar de lágrimas.",
  ],
  ["-Pues ; y tú?", "-Pues ¿y tú?"],
  ["- Pues y tú?", "—¿Pues y tú?"],
  ["> —Las pobres", "—Las pobres"],
  [
    "por consiguien- - / te, nos cruzamos en el camino. Pero tú marchabas fuera de él, ó, por mejor decir,\n\nEL SOMBRERO DE TRES PICOS. (217 te habías",
    "por consiguiente, nos cruzamos en el camino. Pero tú marchabas fuera de él, ó, por mejor decir, te habías",
  ],
  ["tan inmotivada\n\n", "tan inmotivada.\n\n"],
  // XXXIV. También la Corregidora es guapa.
  ["ALIDO que hubieron de la sala el\n\nCorregidor", "Salido que hubieron de la sala el Corregidor"],
  ["jay, Virgen del Carmen", "¡ay, Virgen del Carmen"],
  ["mi senor, pero", "mi señor, pero"],
  ["acostado »con mi mujer.»\n\n", "acostado »con mi mujer.»\n\n—¡Pobre Lucas!—suspiró la señá Frasquita.\n\n—¡Pobre de mí!—murmuró la Corregidora tranquilamente.\n\n"],
  ["de que miseñor", "de que mi señor"],
  // XXXV. Decreto imperial.
  [
    "DECRETO IMPERIAL.\n\n-¡Ahora me toca",
    "DECRETO IMPERIAL.\n\nRegresaron en esto á la sala el Corregidor y el tío Lucas, vestido cada cuál con su propia ropa.\n\n-¡Ahora me toca",
  ],
  ["- Merceditas...., estoy", "—¡Merceditas...., estoy"],
  ["indescriptibles .\n\n", "indescriptibles:\n\n"],
  ["-¡A ver, hombre!", "-¡Á ver, hombre!"],
  // XXXVI. Conclusión, moraleja y epílogo.
  ["acomodo!\nCONCLUSIÓN, MORALEJA", "acomodo!\n\nCONCLUSIÓN, MORALEJA"],
  [
    "IABAN los pajarillos saludando el\nalba, cuando el tío Lucas y la señá\nFrasquita salían de la Ciudad con\ndirección á su molino.",
    "Piaban los pajarillos saludando el alba, cuando el tío Lucas y la señá Frasquita salían de la Ciudad con dirección á su molino.",
  ],
  ["montañas. 1\n\n", "montañas.\n\n"],
  ["molino más señorio que nunca", "molino más señorío que nunca"],
  ["tardè.-; En dos arrobas de uvas apreció el gasto el Molinerol", "tarde.—¡En dos arrobas de uvas apreció el gasto el Molinero!"],
  ["tierra jy que fumaban", "tierra ¡y que fumaban"],
  // Words split or run together, and misread, wherever they fall.
  ["Iudibrio", "ludibrio"],
  ["hacién. dole", "haciéndole"],
  ["dor mitorio", "dormitorio"],
  ["hacer esir á casa", "hacer es ir á casa"],
  ["ni ádormir", "ni á dormir"],
  ["punto y horaren que", "punto y hora en que"],
  ["mucho tiempe,", "mucho tiempo,"],
  ["Lucas cs hombre", "Lucas es hombre"],
  ["hacerle caeren el", "hacerle caer en el"],
  ["quéhombre de bien es misobrino", "qué hombre de bien es mi sobrino"],
  ["nide peligro", "ni de peligro"],
  ["un parde bostezos", "un par de bostezos"],
  ["en buscade aquel", "en busca de aquel"],
  ["en hacertodas", "en hacer todas"],
  ["arrestado hastaque", "arrestado hasta que"],
  ["misma lehe abierto", "misma le he abierto"],
  ["clavo, únicoadorno", "clavo, único adorno"],
  ["En fin, yono me", "En fin, yo no me"],
  ["..., éinjuriada", "..., é injuriada"],
  ["se destacó en érgicamente", "se destacó enérgicamente"],
  ["é impidamos. que", "é impidamos que"],
  ["metién -dose", "metiéndose"],
  ["las de -más personas", "las demás personas"],
];

/** Applies ERRATA, each of which must be found exactly once. */
function applyErrata(text) {
  let out = text;
  for (const [from, to] of ERRATA) {
    const found = out.split(from).length - 1;
    if (found !== 1) throw new Error(`${ID}: erratum ${JSON.stringify(from)} found ${found} times`);
    out = out.replace(from, () => to);
  }
  return out;
}

/** The marks that close a sentence or a clause, after which a » closes a quotation (see the header). */
const CLOSES_QUOTE = /[.,;:!?…]\s*$/;

/**
 * The » a print sets at the start of each line of a quotation taken out, but the one that opens a paragraph inside a
 * quotation (see the header). Quotations do not nest in this text.
 */
export function lineQuotes(text) {
  let out = "";
  let open = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "«") open = true;
    if (ch === "»" && open) {
      const startsParagraph = /(^|\n\n)$/.test(out);
      const closes = CLOSES_QUOTE.test(out) && !/^\p{L}/u.test(text.slice(i + 1));
      if (closes) open = false;
      else if (!startsParagraph) {
        // The mark and the space Surya may set on one side of it go: "Rey » Nuestro", "ve»cinos".
        if (text[i + 1] === " " && / $/.test(out)) i++;
        continue;
      }
    }
    out += ch;
  }
  return out;
}

/** The dash of dialogue for Surya's "-", "--" and "—", but a hyphen between two letters. */
export function dashes(text) {
  return text
    .replace(/[-—–]{2,}/g, "—")
    .replace(/(?<!\p{L})-|-(?!\p{L})/gu, "—")
    .replace(/^— +/gm, "—");
}

/**
 * ¡ and ¿ for the ; and : Surya read for them (see the header): which of the two by the first ! or ? after it in the
 * paragraph, with the space a sentence's mark is set after where Surya read the ; against the mark before it
 * ("muchachas.); Diga" → "muchachas.) ¡Diga"). Throws when neither follows.
 */
export function invertedMarks(text) {
  const marks = /(?<=(?:^|[—«]) ?)[;:] ?(?=\S)|(?<=[!?.…)»] ?); ?(?=\p{Lu})/gmu;
  return text.replace(marks, (match, at, whole) => {
    const rest = whole.slice(at + match.length);
    const end = rest.search(/[!?]|\n\n/);
    if (end < 0 || rest[end] === "\n") throw new Error(`${ID}: no ! or ? closes the mark at "${whole.slice(Math.max(0, at - 30), at + 30)}"`);
    const space = /[!?.…)»]$/.test(whole.slice(0, at)) ? " " : "";
    return space + (rest[end] === "!" ? "¡" : "¿");
  });
}

/**
 * The print's spaces before ! ? ; : , . and inside ¡ ¿ « » ( ) taken out, a space put between a ! or ? and the ¡ or ¿
 * of the next exclamation or question, which Surya often sets against it ("¡Ah!¡Son dos mujeres!"), a dash that opens
 * a sentence after another set as Spanish sets it today, after a space and before the sentence ("Varsovia....—Por lo
 * demás" and "vencida. — No se sabe" → "Varsovia.... —Por lo demás", "vencida. —No se sabe"; the print spaces it
 * either way), so that the Spanish rules end the sentence before it, and runs of spaces made one.
 */
export function spacing(text) {
  return text
    .replace(/[ \t]+(?=[!?;:,.)»])/g, "")
    .replace(/(?<=[¡¿«(]) +/g, "")
    .replace(/(?<=[!?])(?=[¡¿])/g, " ")
    .replace(/(?<=[.!?…]["”’»)\]]*) *— *(?=[¿¡«“(\p{Lu}])/gu, " —")
    .replace(/ {2,}/g, " ");
}

/** The text of the pages kept, cleaned: ERRATA, then the typography rules. */
export function cleanText(source) {
  const page = (n) => {
    const found = source.pages.find((p) => p.page === n);
    if (!found) throw new Error(`${ID}: no page ${n}`);
    return found;
  };
  const dedication = source.text.slice(page(DEDICATION_PAGE).start, page(DEDICATION_PAGE).end);
  const body = source.text.slice(page(PREFACE_PAGE).start, page(LAST_PAGE).end);
  if (!body.startsWith(`${PREFACE}\n\n`)) throw new Error(`${ID}: page ${PREFACE_PAGE} does not open the prefacio`);
  if (!body.endsWith("\n\nFIN")) throw new Error(`${ID}: page ${LAST_PAGE} does not end with FIN`);
  return { dedication, body: spacing(invertedMarks(dashes(lineQuotes(applyErrata(body.slice(0, -"\n\nFIN".length)))))) };
}

/** The book's sections, [{ label, blocks }], in reading order (blocks as groupBlocks takes them). */
export function sectionsOf(source) {
  const { dedication, body } = cleanText(source);
  if (dedication.split("\n").filter((line) => line.trim()).join("|") !== DEDICATION.join("|")) throw new Error(`${ID}: unexpected dedication ${JSON.stringify(dedication)}`);
  const sections = [{ label: "Dedicatoria", blocks: DEDICATION_LINES.map((line, i) => proseBlock(line, i ? "\n" : " ")) }];
  const paragraphs = body.split(/\n\n+/).map((p) => p.trim());
  if (paragraphs.some((p) => p.includes("\n"))) throw new Error(`${ID}: a line break inside a paragraph: ${JSON.stringify(paragraphs.find((p) => p.includes("\n")))}`);
  let chapter = 0;
  let apart = false;
  for (const paragraph of paragraphs) {
    if (paragraph === PREFACE) {
      sections.push({ label: "Prefacio del autor", blocks: [] });
      continue;
    }
    if (paragraph === CHAPTERS[chapter]?.[0]) {
      sections.push({ label: `${chapter + 1}. ${CHAPTERS[chapter][1]}`, blocks: [] });
      chapter++;
      continue;
    }
    if (/^[^\p{Ll}]+$/u.test(paragraph) && /\p{Lu}{3}/u.test(paragraph)) throw new Error(`${ID}: an unknown heading ${JSON.stringify(paragraph)}`);
    const { blocks } = sections.at(-1);
    const setApart = SET_APART.some((line) => paragraph.startsWith(line));
    blocks.push(proseBlock(paragraph, blocks.length && (setApart || apart) ? "\n" : " "));
    apart = setApart;
  }
  if (chapter !== CHAPTERS.length) throw new Error(`${ID}: found ${chapter} of ${CHAPTERS.length} chapters`);
  return sections;
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Three-Cornered Hat",
  language: "es",
  author: "Pedro Antonio de Alarcón",
  category: "novels",
  yearLabel: "1874",
  description: "Desde el cabrero que contaba la historia en una cortijada hasta los esposos que vuelven a su molino, el Corregidor enamorado de la molinera señá Frasquita y la venganza del tío Lucas.",
  caution: "ocr",
  books: [
    {
      title: TITLE,
      load: () => ocrSources(SOURCE, SHA256)[0],
      units: (source, helpers) => {
        const units = sectionsOf(source).flatMap(({ label, blocks }) =>
          groupBlocks(blocks, helpers, { what: `${ID}: ${label}`, quoteStyle: "angle", commas: true, fragments: "before" }).map((unit) => ({ section: label, ...unit })),
        );
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
