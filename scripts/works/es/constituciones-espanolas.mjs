// Constitución Española (1978) y Constituciones Históricas (1812–1978): the eight constitutions the Congreso de los
// Diputados counts in Spain's constitutional history, one book each, in the order of their promulgation: the
// Constitución de 1812 (Cádiz), the Estatuto Real of 1834, and the constitutions of 1837, 1845, 1869, 1876, 1931 and
// 1978.
//
// Licence: legal texts are not protected by copyright in Spain (Ley de Propiedad Intelectual, art. 13). The 1978
// text comes from the Boletín Oficial del Estado, whose reuse terms (www.boe.es/informacion/aviso_legal) ask that a
// copy say where its data come from, in these words: the work's `credit`. The texts from Spanish Wikisource are
// public domain, and as with the works from Korean and Japanese Wikisource no credit is shown in the reader; the
// source is named here.
//
// Sources, each pinned (PAGES, BOE_1978) and checked against the digest of what the module reads, so that a
// refreshed cache bringing a proofreader's later change fails loudly instead of changing a book quietly:
//   - 1812 to 1876: Spanish Wikisource, one page each ("Constitución española de 1812", "Estatuto Real de 1834" …),
//     rendered at a pinned revision (wsRendered in scripts/works/es/_wikisource.mjs, cached as
//     .cache/web/es/ws/parse-<revid>.json). The pages are transcriptions with modern accents (no fué, á), typed
//     without a scan (those of 1812, 1834 and 1837 carry Wikisource's "A transcribir" notice).
//   - 1931: the same, its index page (the preamble and the closing line) and the ten pages of its títulos; and the
//     Gaceta de Madrid that promulgated it, núm. 344 of 10 December 1931, pp. 1578–1588 (BOE's scan,
//     https://www.boe.es/datos/pdfs/BOE//1931/344/A01578-01588.pdf), read by OCR and corrected against the PDF's
//     own text layer (scripts/ocr/README.md), vendored as scripts/sources/constituciones-espanolas/gaceta-1931-ocr.zip
//     (SHA-256 e03c9a808f89da757ef50a07ed37b5f16424f54c71ed06f312451d8ba957ee82, GACETA_1931) and read with
//     ocrSources (scripts/works/es/_ocr.mjs), which checks the digest on every build.
//   - 1978: BOE's open-data API (BOE-A-1978-31229, read with scripts/works/es/_boe.mjs, cached under
//     .cache/web/es/boe/), each block in its original wording, as published in BOE núm. 311 of 29 December 1978
//     (firstPublished: the version in force on the day it came into force; only arts. 13, 49, 69 and 135 were
//     amended later, and the later wordings are left out).
//
// What each book keeps: the whole text as the source gives it, from the decree or preamble to the promulgation and
// signatures where the source has them, and nothing an editor added. Left out: the 1834 page's title line ("Estatuto
// Real para la Convocación de las Cortes Generales del Reino", the book's title), the 1931 index page's table of
// títulos, and from the 1845 page everything after its signatures: Wikisource's note on the Constitution of 1856
// that was never promulgated ("Discutida y votada por las Cortes Constituyentes de 1854-56…"), the Acta adicional of
// 15 September 1856 and the Ley de 17 de julio de 1857, which amended the constitution of 1845 after it was
// promulgated (the Acta was annulled a month later) and were never part of its text. A constitution's title, where
// the decree that promulgates it ends on it ('…decretan y sancionan la siguiente' / 'CONSTITUCIÓN DE LA MONARQUÍA
// ESPAÑOLA'), stays as the line that ends the decree's sentence.
//
// The 1931 book takes from the Gaceta what the Wikisource transcription lacks (gaceta1931): the opening of the
// promulgation, Julián Besteiro's 'Como Presidente de las Cortes Constituyentes, y en su nombre, declaro
// solemnemente que éstas … han decretado y sancionado lo siguiente:', set before the preamble; the two Disposiciones
// transitorias, a section of their own after Título IX; and the close of the promulgation, 'Por tanto,' / 'En
// representación de las Cortes Constituyentes, mando a todos los españoles…' / 'Palacio de las Cortes Constituyentes
// a nueve de Diciembre de mil novecientos treinta y uno.—El Presidente, Julián Besteiro.', which stands in for the
// transcription's closing line ('…a 9 de Diciembre de 1931.'). Every word of these lines was read against the scan,
// and the OCR's misreadings in them are put right (GACETA_1931.ocr: 'soleinnemente', 'obtu♥iese', 'protlamado', 'Per
// tanto', '.-' for '.—'), as is one misprint of the Gaceta's ('las Cortes Constituyente'). They keep the Gaceta's
// accents ('le fué encomendada', 'éstas'). Nothing else of the Gaceta's OCR is taken: its worn print in three columns
// left some 25 words in 1,000 misread and lines run into the wrong column. GACETA_1931.ocr also takes out a comma the
// correction set for a speck in art. 4 ('en leyes, especiales', where the print has 'leyes especiales'), the one stop
// it changed wrongly: its other, art. 31's 'en su defecto, de', is the Gaceta's worn comma.
//
// The transcription of 1931 was read word for word against the Gaceta (its OCR, the PDF's text layer and, at every
// difference, the scan), and its slips are put right (ERRATA_1931, each of which must match as often as it says):
// words it changes ('fundamentos' for 'fundamento', 'dependiente' for 'dependientes', 'estarán' for 'están', 'notoria
// o inminente' for 'notoria e inminente', 'accidentes' for 'accidente', 'sobre la adaptación' for 'sobre su
// adaptación', 'máximo' for 'máximum', 'fuere' for 'fuese', 'legislativa' for 'legislativo', 'efectivamente' for
// 'electivamente'), adds ('cuantos otros surjan', 'resolver
// sobre la necesidad', the numbers 1. to 7. before the members of the Tribunal de Garantías Constitucionales in art.
// 122) or drops ('de uno y de otro sexo', 'y protección', 'los treinta días siguientes'); 'art.' where the Gaceta
// prints 'artículo' and the reverse, and 'Artículo' in capitals inside a sentence; capitals it lowers or raises
// ('alcaldes', 'jefe del Estado', 'justicia', 'jurado', 'extranjero', 'Tribunal de garantías Constitucionales',
// 'Tratados', 'Departamentos', 'Comisión Parlamentaria'); punctuation it drops or changes (the colons in 'bases:',
// 'regulará:', 'siguientes:' and 'ante el Congreso:', commas, semicolons); the ordinals it drops in arts. 119 and 123;
// compounds it parts ('político administrativos', 'político sociales' and 'económico-jurídica' for the Gaceta's
// 'políticoadministrativos', 'político-sociales' and 'económicojurídica'); 'CAPITULO' for 'CAPÍTULO'; and its
// paragraphs, seven of which it runs into the one before (in arts. 38, 47, 72, 80, 81, 82 and 96) and one of which it
// parts (in art. 76). Its labels from art. 86 on lack the full stop that the Gaceta and its own earlier labels set
// ('Artículo 86' for 'Artículo 86.'), which is put back (LABEL_STOPS_1931). Left as the transcription has them, and
// as the other transcriptions do: its modern accents and spellings (África, Órdenes, periodo, atribuido, incluidos,
// aquellos; sustituir, suscribir and injerencia for the Gaceta's substituir, subscribir and ingerencia), its
// ordinals ('Artículo 2º.', '1ª.' for the Gaceta's '2.º', '1.ª'), the preamble the Gaceta sets in small capitals, and
// the Gaceta's own misprints, which it puts right ('la facultan', 'afecte e intereses', 'valéndose', 'coresponde',
// 'arrglo', 'en la condiciones', 'los período de escolaridad', 'al Congreso, de los Diputados', 'fuere parte.
// registrados', a comma or no stop at all where an article or an item ends).
//
// Cleaning: the texts keep their spelling and punctuation, and only their typography is put right (each
// constitution's `fixes` in PAGES, each of which must match exactly as often as it says): a missing space
// ('Art.10.'), stray apostrophes the transcription left after a word ("y' si", "certificaciones',", "Rey' de"), a
// label's missing full stop ('Art. 129 Durante'), a hyphen set for a dash ('? - R. Sí juro.', '1834. -Francisco'), a
// space before a full stop ('1869 .—') and a title set in spaced letters ('C O N S T I T U C I Ó N'); and the
// straight double quotation marks of the 1812 and 1931 transcriptions ("Te Deum", the formulas of the deputies'
// powers and the King's oath, "referéndum") are set as “ ”, each pair on its line. The 1837 page breaks three
// paragraphs in the middle of a sentence ('…durante su menor edad, la' / 'Reina Viuda…', '…en uso de su soberanía,
// la' / 'Constitución política…', '…a 18 de Junio de 1837.—a' / 'D. José María Calatrava…'), which are joined
// again, sets arts. 34 and 35 in one paragraph, which are parted, and repeats the second sentence of art. 70 at the
// end of art. 71 ('Para el gobierno interior de los pueblos habrá Ayuntamientos…'), which is taken out: art. 71 of
// 1837 is one sentence. A few words the transcriptions misread are left as they are, since there is no scan to check
// them against: 1812 art. 80 'en cl do mingo segundo'; 1834 art. 14 'Procurador a Cortés', art. 39 'deben dudar sus
// poderes', art. 41 'de separarán'; 1845's decree 'los antiguos fueron y libertades'.
//
// Caution: the transcriptions of 1812 to 1876 have no scan to be read against, and keep the few misreadings listed
// above, so the reader is told that the text was not checked against the print and keeps errors
// (`caution: "unproofread"`). The 1931 lines taken from the Gaceta were read by OCR, but every word of them was
// read against the scan.
//
// Passages: each section is grouped by groupArticles (scripts/works/es/_statute.mjs), which cuts between articles
// where it can, else before a paragraph, else between the items of a list, into passages near the Spanish budgets;
// every article, paragraph and heading starts a line, a heading stays with the line after it, and a line that
// introduces a list ('Son españoles:') stays with the list. The chapter and section headings within a título are
// lines of the text ('CAPÍTULO II: De los españoles', 'Sección primera. De la celebración y facultades de las
// Cortes.'), and so is an article's label where the source sets it on a line of its own ('Art. 3.' in 1834,
// 'Artículo 25.' in 1931, 'Artículo 1' in BOE's 1978 text): such a line stays with the text after it, as a heading
// does. A passage ends on a sentence, or on a constitution's title where the decree ends on it (PASSAGE_END); the
// last passage of 1978 ends on its last signature.
//
// Labels: one section per título, labelled as the constitution numbers it, with its name in sentence case where the
// source sets it in capitals ('Título I. De la Nación española y de los españoles', 'Título primero. De los
// españoles', 'Título preliminar'), each checked against the source's heading; 'Preámbulo' for what comes before
// the first título; and the closing articles as the constitution heads them ('Artículos adicionales', 'Artículo
// adicional', 'Disposiciones transitorias', 'Artículo transitorio'; in 1978 'Disposiciones adicionales',
// 'Disposiciones transitorias', 'Disposición derogatoria' and 'Disposición final'). The promulgation and the
// signatures close the last section.

import { fileURLToPath } from "node:url";
import { boeMetadata, boeText, firstPublished, parseBoeText } from "./_boe.mjs";
import { ocrSources } from "./_ocr.mjs";
import { PASSAGE_END, TITLE_LINE, boeLines, curlyQuotes, expiredBlocks, fold, groupArticles } from "./_statute.mjs";
import { BREAK, pinned, renderedText, wsRenderedPages } from "./_wikisource.mjs";
import { applyErrata } from "../ko/_ko-text.mjs";

export { PASSAGE_END };

const ID = "constituciones-espanolas";

/** The 1978 Constitution in BOE's consolidated legislation. */
export const BOE_1978 = { id: "BOE-A-1978-31229", blocks: 210, sha256: "ec300677314700f58bca06703e6e9a3cf03ac195eaad8c0d66bbf4acc2082f99" };

/**
 * The constitutions from Wikisource: the book's title, its pages (revid and title, then the digest of what is read:
 * the headings and paragraphs as renderedText gives them), the section labels in order, how many articles it numbers
 * (and, in `ownCount`, how many a closing section numbers that counts from 1 again: the 1837 Artículos adicionales,
 * the 1869 Disposiciones transitorias), the typographic fixes (see the header), lines left out, where the
 * promulgation starts, and where the page stops being the constitution.
 */
export const PAGES = [
  {
    year: 1812,
    title: "Constitución de 1812",
    pages: [[1455980, "Constitución española de 1812", "6fea9c3ab35d5b14330788b44f62622cd7d1c8003b73180e7e9f6e48d84dc843"]],
    labels: [
      "Preámbulo",
      "Título I. De la Nación española y de los españoles",
      "Título II. Del territorio de las Españas, su religión y Gobierno y de los ciudadanos españoles",
      "Título III. De las Cortes",
      "Título IV. Del Rey",
      "Título V. De los tribunales y de la administración de justicia en lo civil y criminal",
      "Título VI. Del gobierno interior de las provincias y de los pueblos",
      "Título VII. De las contribuciones",
      "Título VIII. De la fuerza militar nacional",
      "Título IX. De la instrucción pública",
      "Título X. De la observancia de la Constitución y modo de proceder para hacer variaciones en ella",
    ],
    articles: 384,
    fixes: [
      ["Art.10. El territorio", "Art. 10. El territorio"],
      ["Art. 129 Durante", "Art. 129. Durante"],
      ["persona; y' si la hubiere", "persona; y si la hubiere"],
      ["certificaciones', y si", "certificaciones, y si"],
      ["Rey' de las Españas", "Rey de las Españas"],
      ["reino? - R. Sí juro.", "reino? —R. Sí juro."],
      ["doce? -R. Sí juro.", "doce? —R. Sí juro."],
      ["Nación? - R. Sí juro.", "Nación? —R. Sí juro."],
    ],
    closing: "Cádiz, dieciocho de marzo del año mil ochocientos doce.",
  },
  {
    year: 1834,
    title: "Estatuto Real de 1834",
    pages: [[1455989, "Estatuto Real de 1834", "dfdbd6140a6c601e0de87e631d05c4ef4f26045b9c21acfa1314d183a6430149"]],
    labels: [
      "Título I. De la convocación de las Cortes generales del Reino",
      "Título II. Del Estamento de Próceres del Reino",
      "Título III. Del Estamento de Procuradores del Reino",
      "Título IV. De la Reunión del Estamento de Procuradores del Reino",
      "Título V. Disposiciones generales",
    ],
    articles: 50,
    fixes: [["de 1834. -Francisco", "de 1834. —Francisco"]],
    drop: ["Estatuto Real para la Convocación de las Cortes Generales del Reino"],
    closing: "Aranjuez, 10 de Abril de 1834.",
  },
  {
    year: 1837,
    title: "Constitución de 1837",
    pages: [[1652743, "Constitución española de 1837", "8ed32e22ef8feaac9a633490c7e8c2eca26fcb19056c45b85aaf153616949fad"]],
    labels: [
      "Preámbulo",
      "Título primero. De los españoles",
      "Título II. De las Cortes",
      "Título III. Del Senado",
      "Título IV. Del Congreso de los Diputados",
      "Título V. De la celebración y facultades de las Cortes",
      "Título VI. Del Rey",
      "Título VII. De la sucesión de la Corona",
      "Título VIII. De la menor edad del Rey, y de la Regencia",
      "Título IX. De los Ministros",
      "Título X. Del poder judicial",
      "Título XI. De las Diputaciones provinciales y de los Ayuntamientos",
      "Título XII. De las contribuciones",
      "Título XIII. De la fuerza militar nacional",
      "Artículos adicionales",
    ],
    articles: 77,
    ownCount: { "Artículos adicionales": 2 },
    fixes: [
      ["durante su menor edad, la\nReina Viuda", "durante su menor edad, la Reina Viuda"],
      ["en uso de su soberanía, la\nConstitución política", "en uso de su soberanía, la Constitución política"],
      ["ni en presencia del Rey. Art. 35. Las sesiones", "ni en presencia del Rey.\nArt. 35. Las sesiones"],
      ["y de los Ayuntamientos. Para el gobierno interior de los pueblos habrá Ayuntamientos, nombrados por los vecinos, a quienes la ley conceda este derecho.", "y de los Ayuntamientos."],
      ["a 18 de Junio de 1837.—a\nD. José María Calatrava", "a 18 de Junio de 1837.—a D. José María Calatrava"],
    ],
    closing: "Palacio de la Cortes en Madrid a 8 de Junio del año de 1837.",
  },
  {
    year: 1845,
    title: "Constitución de 1845",
    pages: [[1281251, "Constitución española de 1845", "b7b5f6c9c02b89380e30391e1f37793493f9dc2efc890befb425a33cb92bd0e3"]],
    labels: [
      "Preámbulo",
      "Título primero. De los españoles",
      "Título II. De las Cortes",
      "Título III. Del Senado",
      "Título IV. Del Congreso de los Diputados",
      "Título V. De la celebración y facultades de las Cortes",
      "Título VI. Del Rey",
      "Título VII. De la sucesión a la Corona",
      "Título VIII. De la menor edad del Rey, y de la Regencia",
      "Título IX. De los Ministros",
      "Título X. De la administración de justicia",
      "Título XI. De las Diputaciones provinciales y de los Ayuntamientos",
      "Título XII. De las contribuciones",
      "Título XIII. De la fuerza militar",
      "Artículo adicional",
    ],
    articles: 80,
    fixes: [],
    closing: "Por tanto, mandamos a todos nuestros súbditos",
    stop: "Discutida y votada por las Cortes Constituyentes de 1854-56",
  },
  {
    year: 1869,
    title: "Constitución de 1869",
    pages: [[1281249, "Constitución española de 1869", "ac0456f08068805978121c126c0e2b0957ac88034378e22f45873b6105575106"]],
    labels: [
      "Preámbulo",
      "Título primero. De los españoles y sus derechos",
      "Título II. De los poderes públicos",
      "Título III. Del poder legislativo",
      "Título IV. Del Rey",
      "Título V. De la sucesión a la Corona y de la Regencia del Reino",
      "Título VI. De los Ministros",
      "Título VII. Del poder judicial",
      "Título VIII. De las Diputaciones provinciales y Ayuntamientos",
      "Título IX. De las contribuciones y de la fuerza pública",
      "Título X. De las provincias de Ultramar",
      "Título XI. De la reforma de la Constitución",
      "Disposiciones transitorias",
    ],
    articles: 112,
    ownCount: { "Disposiciones transitorias": 2 },
    fixes: [
      ["C O N S T I T U C I Ó N", "CONSTITUCIÓN"],
      ["de Junio de 1869 .—Nicolás", "de Junio de 1869.—Nicolás"],
    ],
    closing: "Palacio de las Cortes en Madrid a 1º. de Junio de 1869.",
  },
  {
    year: 1876,
    title: "Constitución de 1876",
    pages: [[1281253, "Constitución española de 1876", "17e7161a31865c581856fbb1b6006b389649a529850094fb4ed288c64c1f3115"]],
    labels: [
      "Preámbulo",
      "Título primero. De los españoles y sus derechos",
      "Título II. De las Cortes",
      "Título III. Del Senado",
      "Título IV. Del Congreso de los Diputados",
      "Título V. De la celebración y facultades de las Cortes",
      "Título VI. Del Rey y sus Ministros",
      "Título VII. De la sucesión a la Corona",
      "Título VIII. De la menor edad del Rey, y de la Regencia",
      "Título IX. De la administración de justicia",
      "Título X. De las Diputaciones provinciales y de los Ayuntamientos",
      "Título XI. De las contribuciones",
      "Título XII. De la fuerza militar",
      "Título XIII. Del gobierno de las provincias de Ultramar",
      "Artículo transitorio",
    ],
    articles: 89,
    fixes: [],
    closing: "Por tanto:",
  },
  {
    year: 1931,
    title: "Constitución de 1931",
    pages: [
      [1455971, "Constitución española de 1931", "bc3e3ecfda5f8f33b752a3d1d73476556072ed524b8304032eeb73dada94fcdb"],
      [1226044, "Constitución española de 1931/Título preliminar", "bc0b9cde623fac72d159772f1cd8f13b6ed6d7a493d1f1edd6d2985549bfe19f"],
      [1664306, "Constitución española de 1931/Título primero", "7181e2da5dfb586b816156dafba56f70ec0863e9a850bb7233cc401fe653b674"],
      [1226043, "Constitución española de 1931/Título II", "6d095a52432a1e77e0df302b57fc595e8e77b849981db8670bd49ce1cec0f4f4"],
      [1226042, "Constitución española de 1931/Título III", "d0e37b7bcee9abe3ddd6bee5322e1970b62468462f9a6fb5be8054033339b55b"],
      [1226041, "Constitución española de 1931/Título IV", "fcbc3d0a5a5d94d85ffa6aef00d788dc8e2e45b80abdf0bcaedaa17b9c723a6e"],
      [1226046, "Constitución española de 1931/Título V", "0d0755981ed2195b94ddf254e3404af750ade9dc93fb48fce14329844cede4fd"],
      [1226049, "Constitución española de 1931/Título VI", "f26408f1934d2f6f7fb1da9e00777fa192606c4a77817f7398e34a09a7425fcf"],
      [1226048, "Constitución española de 1931/Título VII", "ab1a630e204b843afb06c28e4cf5e860977ab6f4f0b7a0ed8da157db5751dd76"],
      [1226051, "Constitución española de 1931/Título VIII", "d19bd7eeadf7d8dac18de9c3546ac162d6418323ccef56078688d73e22d8ed0b"],
      [1226054, "Constitución española de 1931/Título IX", "afd5df84c7e9f354bf9a1b30dd499e4396bccf95dd3b4d9665a35ab6d1647c2d"],
    ],
    labels: [
      "Preámbulo",
      "Título preliminar. Disposiciones generales",
      "Título primero. Organización nacional",
      "Título II. Nacionalidad",
      "Título III. Derechos y deberes de los españoles",
      "Título IV. Las Cortes",
      "Título V. Presidencia de la República",
      "Título VI. Gobierno",
      "Título VII. Justicia",
      "Título VIII. Hacienda pública",
      "Título IX. Garantías y reforma de la Constitución",
    ],
    articles: 125,
    fixes: [],
    closing: "Palacio de las Cortes Constituyentes a 9 de Diciembre de 1931.",
  },
].map((c) => ({ ownCount: {}, drop: [], ...c, pages: c.pages.map(([revid, title, sha256]) => ({ revid, title, sha256 })) }));

/**
 * The Gaceta de Madrid that promulgated the 1931 Constitution (see the header): the vendored OCR ZIP, its SHA-256,
 * the one source it holds, and the corrections to its OCR text, each read against the scan and each of which must
 * match once: the OCR's misreadings in the lines the book takes and the correction's comma in art. 4 (see the header),
 * in the order of the text, then the Gaceta's misprint.
 */
export const GACETA_1931 = {
  file: fileURLToPath(new URL("../../sources/constituciones-espanolas/gaceta-1931-ocr.zip", import.meta.url)),
  sha256: "e03c9a808f89da757ef50a07ed37b5f16424f54c71ed06f312451d8ba957ee82",
  source: "1931-344-A01578-01588",
  ocr: [
    ["las Cortes Conslituyente, y en su nombre, declaro soleinnemente", "las Cortes Constituyente, y en su nombre, declaro solemnemente"],
    ["en leyes, especiales, a nadie", "en leyes especiales, a nadie"],
    ["candidatos obtu\u2665iese la mayoría", "candidatos obtuviese la mayoría"],
    ["será protlamado el que", "será proclamado el que"],
    ["\nPer tanto,\n", "\nPor tanto,\n"],
    ["treinta y uno .- El Presidente, Julián Besteiro.", "treinta y uno.—El Presidente, Julián Besteiro."],
    ["las Cortes Constituyente, y en su nombre", "las Cortes Constituyentes, y en su nombre"],
  ],
};

/**
 * The slips of the 1931 transcription, put right from the Gaceta (see the header), applied to the título pages'
 * lines joined by line breaks, each [from, to] or [from, to, count], in the order of the text.
 */
export const ERRATA_1931 = [
  // Título preliminar and Título primero.
  ["\nLos alcaldes serán designados", "\nLos Alcaldes serán designados"],
  ["de sus fines político administrativos.", "de sus fines políticoadministrativos."],
  ["entrarán los propios municipios", "entrarán los propios Municipios"],
  ["un núcleo político administrativo,", "un núcleo políticoadministrativo,"],
  ["lo establecido en el Artículo 12.", "lo establecido en el art. 12."],
  ["la organización político administrativa", "la organización políticoadministrativa"],
  ["de la región autónoma se requieren", "de la región autónoma, se requieren"],
  ["el de los Tratados internacionales", "el de los tratados internacionales"],
  ["a la región autónoma se reputarán", "a la región autónoma, se reputarán"],
  ["establecido en este título.", "establecido en este Título."],
  // Título II.
  ["que residan en el extranjero.", "que residan en el Extranjero."],
  ["ni modifiquen, su ciudadanía", "ni modifiquen su ciudadanía"],
  // Título III.
  ["CAPITULO PRIMERO", "CAPÍTULO PRIMERO"],
  ["No podrán ser fundamentos de privilegio", "No podrán ser fundamento de privilegio"],
  ["a las siguientes bases\n", "a las siguientes bases:\n"],
  ["especial dependiente del Ministerio de justicia.", "especial dependientes del Ministerio de Justicia."],
  ["civil ni política salvo", "civil ni política, salvo"],
  ["infracción de este Artículo,", "infracción de este artículo,"],
  ["delincuentes político sociales.", "delincuentes político-sociales."],
  ["de ningún periódico sino", "de ningún periódico, sino"],
  ["Los ciudadanos de uno y otro sexo", "Los ciudadanos de uno y de otro sexo"],
  ["y sin armas. Una ley especial", "y sin armas.\nUna ley especial"],
  ["Asociaciones estarán obligados", "Asociaciones están obligados"],
  ["casos de notoria o inminente", "casos de notoria e inminente"],
  ["CAPITULO II", "CAPÍTULO II"],
  ["enfermos y ancianos, protección", "enfermos y ancianos, y protección"],
  ["social regulará los casos", "social regulará: los casos"],
  ["enfermedad, accidentes, paro", "enfermedad, accidente, paro"],
  ["obrero español en el extranjero;", "obrero español en el Extranjero;"],
  ["de cooperación, la relación económico-jurídica", "de cooperación; la relación económicojurídica"],
  ["de comunicación. La República protegerá", "de comunicación.\nLa República protegerá"],
  ["todos los centros de instrucción", "todos los Centros de instrucción"],
  ["enseñanza en el extranjero y", "enseñanza en el Extranjero y"],
  // Título IV.
  ["de los decretos, así dictados, para enjuiciar sobre la adaptación", "de los decretos así dictados, para enjuiciar sobre su adaptación"],
  ["compuesta, como máximo, de 21", "compuesta, como máximum, de 21"],
  ["se refiere el art. 80 de esta", "se refiere el artículo 80 de esta"],
  ["censura no fuere aprobado", "censura no fuese aprobado"],
  ["una proposición de ley, siempre", "una proposición de ley siempre"],
  // Título V.
  ["es el jefe del Estado", "es el Jefe del Estado"],
  ["Al Tribunal de garantías Constitucionales", "Al Tribunal de Garantías Constitucionales"],
  ["y a la Constitución. Prestada esta promesa", "y a la Constitución.\nPrestada esta promesa"],
  ["en el Artículo 68, y se celebrará dentro de los treinta siguientes", "en el artículo 68, y se celebrará dentro de los treinta días siguientes"],
  ["los requisitos del Artículo siguiente", "los requisitos del artículo siguiente"],
  ["medidas de orden legislativa,", "medidas de orden legislativo,"],
  ["hayan sido adoptados.\nUna vez aprobados", "hayan sido adoptados. Una vez aprobados"],
  ["de la Diputación permanente, podrá", "de la Diputación Permanente, podrá"],
  ["defensa de la República. Los decretos así dictados", "defensa de la República.\nLos decretos así dictados"],
  ["lo preceptuado en el art. 58.", "lo preceptuado en el artículo 58."],
  ["de sesenta días. En el caso de segunda disolución", "de sesenta días.\nEn el caso de segunda disolución"],
  ["examinar y resolver sobre la necesidad", "examinar y resolver la necesidad"],
  ["expire su mandato. La iniciativa", "expire su mandato.\nLa iniciativa"],
  // Título VI.
  ["establecidas en el art. 70 para", "establecidas en el artículo 70 para"],
  ["los diferentes Departamentos ministeriales", "los diferentes departamentos ministeriales"],
  ["responden ante el Congreso solidariamente", "responden ante el Congreso: solidariamente"],
  // Título VII.
  ["La justicia se administra", "La Justicia se administra"],
  ["la gratuidad de la justicia.", "la gratuidad de la Justicia."],
  ["La Administración de justicia comprenderá", "La Administración de Justicia comprenderá"],
  ["designado por el jefe del Estado", "designado por el Jefe del Estado"],
  ["licenciado en Derecho. Le comprenderán", "licenciado en Derecho.\nLe comprenderán"],
  ["sus facultades propias, las siguientes\n", "sus facultades propias, las siguientes:\n"],
  ["la Comisión Parlamentaria de justicia,", "la Comisión parlamentaria de Justicia,", 2],
  ["intervención de un jurado especial", "intervención de un Jurado especial"],
  ["Cuando un Tribunal de justicia haya", "Cuando un Tribunal de Justicia haya"],
  ["la institución del jurado,", "la institución del Jurado,"],
  ["independencia que la Administración de justicia.", "independencia que la Administración de Justicia."],
  // Título VIII.
  ["la promulgación del jefe del Estado.", "la promulgación del Jefe del Estado."],
  ["\n1. Otorgará a la Caja", "\n1ª. Otorgará a la Caja"],
  ["\n2. Designará concreta", "\n2ª. Designará concreta"],
  ["\n3. Fijará la Deuda", "\n3ª. Fijará la Deuda"],
  ["resolución del Tribunal de garantías Constitucionales.", "resolución del Tribunal de Garantías Constitucionales."],
  // Título IX.
  ["legislativa y cuantos otros surjan", "legislativa y cuantos surjan"],
  ["criminal del jefe del Estado,", "criminal del Jefe del Estado,"],
  ["\n1. Un presidente designado", "\nUn presidente designado"],
  ["\n2. El presidente del alto Cuerpo consultivo de la República a que se refiere el art. 93.", "\nEl presidente del alto Cuerpo consultivo de la República a que se refiere el artículo 93."],
  ["\n3. El presidente del Tribunal de Cuentas", "\nEl presidente del Tribunal de Cuentas"],
  ["\n4. Dos Diputados libremente", "\nDos Diputados libremente"],
  ["\n5. Un representante por cada", "\nUn representante por cada"],
  ["\n6. Dos miembros nombrados efectivamente", "\nDos miembros nombrados electivamente"],
  ["\n7. Cuatro profesores", "\nCuatro profesores"],
  ["\n1. El Ministerio fiscal.\n2. Los jueces y tribunales en el caso del art. 100.\n3. El Gobierno", "\n1º. El Ministerio Fiscal.\n2º. Los jueces y tribunales en el caso del artículo 100.\n3º. El Gobierno"],
  ["\n4. Las Regiones españolas.\n5. Toda persona", "\n4º. Las Regiones españolas.\n5º. Toda persona"],
  ["a que se refiere el art. 121.", "a que se refiere el artículo 121."],
  ["reformarse o adicionarse, seguirá", "reformarse o adicionarse; seguirá"],
];

/** How many of the 1931 transcription's labels lack their full stop ('Artículo 86' to 'Artículo 125', see the header). */
export const LABEL_STOPS_1931 = 40;

/** The 1978 Constitution's sections, in order. */
export const LABELS_1978 = [
  "Preámbulo",
  "Título preliminar",
  "Título I. De los derechos y deberes fundamentales",
  "Título II. De la Corona",
  "Título III. De las Cortes Generales",
  "Título IV. Del Gobierno y de la Administración",
  "Título V. De las relaciones entre el Gobierno y las Cortes Generales",
  "Título VI. Del Poder Judicial",
  "Título VII. Economía y Hacienda",
  "Título VIII. De la Organización Territorial del Estado",
  "Título IX. Del Tribunal Constitucional",
  "Título X. De la reforma constitucional",
  "Disposiciones adicionales",
  "Disposiciones transitorias",
  "Disposición derogatoria",
  "Disposición final",
];

/** The 1978 Constitution's disposiciones: what their labels open with, the section they go in, how many there are. */
const DISPOSICIONES_1978 = [
  [/^Disposición adicional /, "Disposiciones adicionales", 4],
  [/^Disposición transitoria /, "Disposiciones transitorias", 9],
  [/^Disposición derogatoria\.$/, "Disposición derogatoria", 1],
  [/^Disposición final\.$/, "Disposición final", 1],
];

// ── Wikisource ───────────────────────────────────────────────────────────────

/** A heading in the flattened text of a page: U+0001, its level, a tab, its title. */
const HEADING_MARK = "\u0001";
/** An article that opens with its label: 'Art. 1. La Nación…', 'Artículo 1º. Son españoles:', 'Art. 2º. Todos…'. */
const INLINE_ARTICLE = /^Art(?:ículo|\.) ?(\d+)º?\. +\S/;
/** An article's label on a line of its own: 'Art. 1.' (1834), 'Artículo primero.', 'Artículo 2º.', 'Artículo 86' (1931). */
const LABEL_LINE = /^Art(?:ículo|\.) ?(primero|\d+)º?\.?$/;
/** A chapter heading the source sets as a paragraph: 'CAPÍTULO ÚNICO' (1812), 'CAPITULO PRIMERO' and its title (1931). */
const CHAPTER_LINE = /^CAP[IÍ]TULO (?:ÚNICO|PRIMERO|II)$/;

/** An article's number from its label. */
const articleNumber = (text) => {
  const m = INLINE_ARTICLE.exec(text) ?? LABEL_LINE.exec(text);
  return m ? (m[1] === "primero" ? 1 : Number(m[1])) : null;
};

/**
 * A rendered page as lines: each heading as HEADING_MARK, its level, a tab and its title, before the paragraph it
 * precedes, and each paragraph as its lines (a paragraph with line breaks, 1931's 'CAPITULO PRIMERO' and the
 * chapter's title, gives each its own), with the straight double quotation marks the transcriptions type set as
 * “ ” (curlyQuotes). Throws on a scan page nobody has typed and on a scene break, which no constitution has.
 */
export function pageLines({ headings, paragraphs, missingPages }, title) {
  if (missingPages.length) throw new Error(`${ID}: ${title}: scan pages not typed: ${missingPages.join(", ")}`);
  const lines = [];
  for (let i = 0; i <= paragraphs.length; i++) {
    for (const heading of headings.filter((h) => h.index === i)) lines.push(`${HEADING_MARK}${heading.level}\t${heading.title}`);
    if (i === paragraphs.length) break;
    if (paragraphs[i] === BREAK) throw new Error(`${ID}: ${title}: a scene break at paragraph ${i}`);
    lines.push(...paragraphs[i].split("\n").map((line) => curlyQuotes(line, `${ID}: ${title}`)));
  }
  return lines;
}

/** Reads a heading line: { level, title }, or null for a paragraph. */
const headingOf = (line) => {
  if (!line.startsWith(HEADING_MARK)) return null;
  const [level, title] = line.slice(1).split("\t");
  return { level: Number(level), title };
};

/**
 * One section's items (its lines, and its chapter headings as { heading }) as blocks for groupArticles: each article
 * a block, its label on a line of its own becoming the last of the block's headings, each chapter heading (and a
 * chapter's name on the line after a heading set as a paragraph) one of the headings of the article after it, a
 * TITLE_LINE the last line of the block before it, and any other line outside an article (a preamble's paragraphs)
 * a block of its own. `closing` lines (the promulgation and the signatures) are blocks of their own after the
 * articles. Returns { blocks, numbers }: `numbers` are the articles' numbers in order.
 */
function sectionBlocks(items, closing, where) {
  const blocks = [];
  const numbers = [];
  let pending = [];
  let article = null;
  let chapter = false;
  for (const item of items) {
    // A chapter heading set as a paragraph, and the chapter's name on the line after it (1931: 'CAPITULO PRIMERO' /
    // 'Garantías individuales y políticas.'), are headings of the article after them.
    const named = chapter && !LABEL_LINE.test(item.text) && !INLINE_ARTICLE.test(item.text);
    chapter = item.heading === undefined && CHAPTER_LINE.test(item.text);
    if (item.heading !== undefined || chapter || named) {
      pending.push(item.heading ?? item.text);
      article = null;
      continue;
    }
    const { text } = item;
    if (LABEL_LINE.test(text)) {
      article = { headings: [...pending, text], lines: [] };
      numbers.push(articleNumber(text));
    } else if (INLINE_ARTICLE.test(text)) {
      article = { headings: pending, lines: [text] };
      numbers.push(articleNumber(text));
    } else if (TITLE_LINE.test(text)) {
      if (!blocks.length || pending.length) throw new Error(`${where}: the title "${text}" ends no line before it`);
      blocks.at(-1).lines.push(text);
      continue;
    } else if (article) {
      article.lines.push(text);
      continue;
    } else {
      blocks.push({ headings: pending, lines: [text] });
      pending = [];
      continue;
    }
    blocks.push(article);
    pending = [];
  }
  if (pending.length) throw new Error(`${where}: headings with nothing after them: ${pending.join(" | ")}`);
  const empty = blocks.find((block) => !block.lines.length);
  if (empty) throw new Error(`${where}: an article with no text: ${empty.headings.join(" | ")}`);
  for (const line of closing) blocks.push({ headings: [], lines: [line] });
  return { blocks, numbers };
}

/** Checks that `numbers` count from 1 to `count` in order. */
function checkCount(numbers, count, where) {
  const expected = Array.from({ length: count }, (_, i) => i + 1);
  if (numbers.join() !== expected.join()) throw new Error(`${where}: articles ${numbers.join(" ")}, expected 1 to ${count}`);
}

/**
 * The sections of a constitution of 1812 to 1876 from its one page's lines (pageLines), as the header says:
 * [{ label, blocks }].
 */
export function wikisourceSections(lines, c) {
  const where = `${ID} ${c.year}`;
  let text = applyErrata(lines.join("\n"), c.fixes, where);
  if (c.stop) {
    const at = text.indexOf(`\n${c.stop}`);
    if (at < 0 || text.indexOf(`\n${c.stop}`, at + 1) >= 0) throw new Error(`${where}: the stop "${c.stop}" is not found once`);
    text = text.slice(0, at);
  }
  let kept = text.split("\n");
  for (const line of c.drop) {
    if (kept.filter((l) => l === line).length !== 1) throw new Error(`${where}: the line to drop "${line}" is not found once`);
    kept = kept.filter((l) => l !== line);
  }
  // The promulgation and the signatures: from the closing line to the end.
  const from = kept.findIndex((line) => line.startsWith(c.closing));
  if (from < 0 || kept.slice(from + 1).some((line) => line.startsWith(c.closing))) throw new Error(`${where}: the closing "${c.closing}" is not found once`);
  const closing = kept.slice(from);
  if (closing.some((line) => headingOf(line))) throw new Error(`${where}: a heading after the closing line`);
  kept = kept.slice(0, from);
  // Sections: what comes before the first título (the preamble), then one per título (a level-2 heading).
  const raw = [{ heading: null, items: [] }];
  for (const line of kept) {
    const heading = headingOf(line);
    if (heading?.level === 2) raw.push({ heading: heading.title, items: [] });
    else raw.at(-1).items.push(heading ? { heading: heading.title } : { text: line });
  }
  if (!raw[0].items.length) raw.shift();
  if (raw.length !== c.labels.length) throw new Error(`${where}: ${raw.length} sections, expected ${c.labels.length}`);
  const numbers = [];
  const sections = raw.map((section, i) => {
    const label = c.labels[i];
    if (section.heading === null ? label !== "Preámbulo" : fold(section.heading) !== fold(label)) {
      throw new Error(`${where}: section ${i} is headed "${section.heading}", labelled "${label}"`);
    }
    const last = i === raw.length - 1;
    const { blocks, numbers: own } = sectionBlocks(section.items, last ? closing : [], `${where} ${label}`);
    if (c.ownCount[label] !== undefined) checkCount(own, c.ownCount[label], `${where} ${label}`);
    else numbers.push(...own);
    return { label, blocks };
  });
  checkCount(numbers, c.articles, where);
  return sections;
}

/** The text of the Gaceta of 1931, from its vendored OCR ZIP (ocrSources checks the digest). */
function gacetaText() {
  const sources = ocrSources(GACETA_1931.file, GACETA_1931.sha256);
  if (sources.length !== 1 || sources[0].source !== GACETA_1931.source) throw new Error(`${ID}: the Gaceta's ZIP holds ${sources.map((s) => s.source).join(", ")}`);
  return sources[0].text;
}

/**
 * What the 1931 book takes from the Gaceta (see the header), from its OCR text with GACETA_1931.ocr applied:
 * { opening, transitorias, closing }. `opening` is the promulgation's first sentence, up to its 'lo siguiente:' (the
 * rest of its paragraph is the preamble in small capitals, which the transcription gives); `transitorias` are the
 * paragraphs under the heading 'Disposiciones transitorias' (its OCR sets a comma for its stop), up to 'Por tanto,';
 * `closing` is 'Por tanto,' and the paragraphs after it, to the date and the President's signature. Throws unless
 * each is found once and the disposiciones are the two the Gaceta prints.
 */
export function gaceta1931(text = gacetaText()) {
  const where = `${ID} 1931: the Gaceta`;
  const paragraphs = applyErrata(text, GACETA_1931.ocr, where)
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const find = (test, what) => {
    const found = paragraphs.flatMap((paragraph, i) => (test(paragraph) ? [i] : []));
    if (found.length !== 1) throw new Error(`${where}: ${found.length} paragraphs ${what}, expected 1`);
    return found[0];
  };
  const formula = paragraphs[find((p) => p.startsWith("Como Presidente de las Cortes Constituyentes, y en su nombre,"), "open the promulgation")];
  const end = formula.indexOf(" lo siguiente: ");
  if (end < 0 || !formula.slice(end).startsWith(" lo siguiente: ESPAÑA, EN USO DE SU SOBERANÍA")) throw new Error(`${where}: the promulgation does not run into the preamble`);
  const opening = formula.slice(0, end + " lo siguiente:".length);
  const heading = find((p) => /^Disposiciones transitorias[.,]$/.test(p), "head the Disposiciones transitorias");
  const por = find((p) => p === "Por tanto,", "read 'Por tanto,'");
  const date = find((p) => p.startsWith("Palacio de las Cortes Constituyentes a nueve de Diciembre"), "give the date");
  if (!(heading < por && por < date) || !paragraphs[date].endsWith("—El Presidente, Julián Besteiro.")) throw new Error(`${where}: the close is not in order`);
  const transitorias = paragraphs.slice(heading + 1, por);
  if (!/^Primera\. \S/.test(transitorias[0]) || transitorias.filter((p) => /^(?:Primera|Segunda|Tercera)\. \S/.test(p)).length !== 2 || !/^Segunda\. \S/.test(transitorias.at(-1))) {
    throw new Error(`${where}: the Disposiciones transitorias are not 'Primera.' and 'Segunda.'`);
  }
  return { opening, transitorias, closing: paragraphs.slice(por, date + 1) };
}

/**
 * The sections of the 1931 Constitution from its pages' lines, in PAGES order (the index page, then the títulos),
 * and what the book takes from the Gaceta (gaceta1931): the preamble, after the promulgation's opening; a section per
 * título page, its first two lines the título's number and name, its lines put right with ERRATA_1931 and its labels
 * given back their full stop; and the section "Disposiciones transitorias", a block per disposición, closed by the
 * promulgation's close. The transcription's closing line, which ends the Título IX page and repeats the index page's,
 * gives way to the Gaceta's.
 */
export function sections1931(pages, c, gaceta = gaceta1931()) {
  const where = `${ID} ${c.year}`;
  const [index, ...pageLines] = pages;
  const preamble = "España, en uso de su soberanía, y representada por las Cortes Constituyentes, decreta y sanciona esta Constitución.";
  if (index.filter((line) => line === preamble).length !== 1 || index.filter((line) => line === c.closing).length !== 1) {
    throw new Error(`${where}: the index page has not the preamble and the closing line once each`);
  }
  // The título pages put right: their lines joined, a form feed between pages, so that an erratum stays on its page.
  let stops = 0;
  const titulos = applyErrata(pageLines.map((lines) => lines.join("\n")).join("\n\u000C\n"), ERRATA_1931, `${where} errata`)
    .split("\n\u000C\n")
    .map((page) =>
      page.split("\n").map((line) => {
        if (!/^Artículo \d+$/.test(line)) return line;
        stops++;
        return `${line}.`;
      }),
    );
  if (stops !== LABEL_STOPS_1931) throw new Error(`${where}: ${stops} labels without a full stop, expected ${LABEL_STOPS_1931}`);
  const labels = [...c.labels, "Disposiciones transitorias"];
  const sections = [{ label: labels[0], blocks: [{ headings: [], lines: [gaceta.opening] }, { headings: [], lines: [preamble] }] }];
  const numbers = [];
  titulos.forEach((lines, i) => {
    const label = labels[i + 1];
    const [number, name, ...rest] = lines;
    if (lines.some((line) => headingOf(line))) throw new Error(`${where}: a heading on the page of ${label}`);
    if (fold(`${number} ${name}`) !== fold(label)) throw new Error(`${where}: the page is headed "${number} ${name}", labelled "${label}"`);
    let items = rest;
    if (i === titulos.length - 1) {
      if (rest.at(-1) !== c.closing) throw new Error(`${where}: the page of ${label} does not end on the closing line`);
      items = rest.slice(0, -1);
    }
    const { blocks, numbers: own } = sectionBlocks(items.map((text) => ({ text })), [], `${where} ${label}`);
    numbers.push(...own);
    sections.push({ label, blocks });
  });
  checkCount(numbers, c.articles, where);
  // A block per disposición, its second paragraph with it; then the promulgation's close, a block per line.
  const blocks = [];
  for (const line of gaceta.transitorias) {
    if (/^(?:Primera|Segunda)\. \S/.test(line)) blocks.push({ headings: [], lines: [line] });
    else if (blocks.length) blocks.at(-1).lines.push(line);
    else throw new Error(`${where}: the transitorias open with "${line.slice(0, 40)}", not with 'Primera.'`);
  }
  if (blocks.length !== 2) throw new Error(`${where}: ${blocks.length} disposiciones transitorias, expected 2`);
  for (const line of gaceta.closing) blocks.push({ headings: [], lines: [line] });
  sections.push({ label: labels.at(-1), blocks });
  if (sections.length !== labels.length) throw new Error(`${where}: ${sections.length} sections, expected ${labels.length}`);
  return sections;
}

/** A Wikisource constitution's pages, rendered and pinned: their lines, in order. */
async function loadPages(helpers, c) {
  const rendered = await wsRenderedPages(helpers, c.pages.map(({ revid, title }) => [revid, title]));
  return rendered.map((page, i) => {
    const { revid, title, sha256 } = c.pages[i];
    const text = renderedText(page.html);
    pinned({ headings: text.headings, paragraphs: text.paragraphs }, sha256, `${ID}: ${title} (revision ${revid})`);
    return pageLines(text, title);
  });
}

// ── BOE (1978) ───────────────────────────────────────────────────────────────

/** The label of a título from BOE's heading lines: 'TÍTULO I' and 'De los derechos…' → 'Título I. De los derechos…'. */
const tituloLabel = (number, name) => `${number.charAt(0)}${number.slice(1).toLowerCase().replace(/ ([ivx]+)$/, (m) => m.toUpperCase())}${name ? `. ${name}` : ""}`;

/**
 * The sections of the 1978 Constitution from BOE's blocks as first published (firstPublished): [{ label, blocks }],
 * as the header says. The preamble's King's formula is a block, and the PREÁMBULO heading opens the block of the
 * preamble proper, which ends on the title CONSTITUCIÓN; each título opens a section, its chapters and sections are
 * headings of the article after them, each article and disposición is a block under its label, and the
 * promulgation and the signatures are a block after the Disposición final.
 */
export function sections1978(blocks) {
  const where = `${ID} 1978`;
  if (blocks.length !== BOE_1978.blocks) throw new Error(`${where}: ${blocks.length} blocks, expected ${BOE_1978.blocks}`);
  const sections = [];
  const numbers = [];
  const disposiciones = new Map(DISPOSICIONES_1978.map(([, label]) => [label, 0]));
  let pending = [];
  for (const { id, tipo, version } of blocks) {
    const lines = boeLines(version, `${where} ${id}`);
    if (tipo === "preambulo") {
      const at = lines.findIndex((line) => line.class === "centro_redonda" && line.text === "PREÁMBULO");
      const title = lines.at(-1);
      if (sections.length || at !== 2 || title.class !== "centro_negrita" || !TITLE_LINE.test(title.text) || lines.some((line, i) => i !== at && i !== lines.length - 1 && line.kind !== "text")) {
        throw new Error(`${where}: the preamble is not the King's formula, PREÁMBULO, its text and the title`);
      }
      sections.push({
        label: "Preámbulo",
        blocks: [
          { headings: [], lines: lines.slice(0, at).map((line) => line.text) },
          { headings: ["PREÁMBULO"], lines: lines.slice(at + 1).map((line) => line.text) },
        ],
      });
    } else if (tipo === "encabezado") {
      const titulo = lines.filter((line) => line.class.startsWith("titulo"));
      if (titulo.length) {
        if (pending.length || titulo.length !== lines.length) throw new Error(`${where} ${id}: a título heading with other headings`);
        sections.push({ label: tituloLabel(titulo[0].text, titulo[1]?.text), blocks: [] });
      } else {
        if (lines.some((line) => !/^(?:capitulo_num|capitulo_tit|seccion)$/.test(line.class))) throw new Error(`${where} ${id}: an unexpected heading`);
        pending.push(...lines.map((line) => line.text));
      }
    } else if (tipo === "precepto") {
      const [label, ...text] = lines;
      if (label.class !== "articulo" || !text.length || text.some((line) => line.kind !== "text")) throw new Error(`${where} ${id}: not a label and its text`);
      const article = /^Artículo (\d+)$/.exec(label.text);
      if (article) numbers.push(Number(article[1]));
      else {
        const [, sectionLabel] = DISPOSICIONES_1978.find(([re]) => re.test(label.text)) ?? [];
        if (!sectionLabel) throw new Error(`${where} ${id}: an unexpected label "${label.text}"`);
        if (sections.at(-1).label !== sectionLabel) sections.push({ label: sectionLabel, blocks: [] });
        disposiciones.set(sectionLabel, disposiciones.get(sectionLabel) + 1);
      }
      sections.at(-1).blocks.push({ headings: [...pending, label.text], lines: text.map((line) => line.text) });
      pending = [];
    } else if (tipo === "firma") {
      if (sections.at(-1).label !== "Disposición final" || lines.some((line) => line.kind === "heading")) throw new Error(`${where}: the signatures do not follow the Disposición final`);
      sections.at(-1).blocks.push({ headings: [], lines: lines.map((line) => line.text) });
    } else throw new Error(`${where} ${id}: a block of type "${tipo}"`);
  }
  checkCount(numbers, 169, where);
  for (const [, label, count] of DISPOSICIONES_1978) if (disposiciones.get(label) !== count) throw new Error(`${where}: ${disposiciones.get(label)} in ${label}, expected ${count}`);
  const labels = sections.map((section) => section.label);
  if (labels.map(fold).join("|") !== LABELS_1978.map(fold).join("|")) throw new Error(`${where}: sections ${labels.join(" | ")}`);
  return sections.map((section, i) => ({ ...section, label: LABELS_1978[i] }));
}

/** The 1978 Constitution's blocks as first published, read from BOE and pinned. */
export function blocks1978({ xml, metadata }) {
  if (metadata.identificador !== BOE_1978.id) throw new Error(`${ID}: the BOE metadata is of ${metadata.identificador}`);
  if (expiredBlocks(xml).size) throw new Error(`${ID}: BOE marks blocks of the 1978 text as expired`);
  const blocks = firstPublished(parseBoeText(xml), metadata);
  pinned(
    blocks.map(({ id, version }) => ({ id, norma: version.norma, paragraphs: version.paragraphs })),
    BOE_1978.sha256,
    `${ID}: ${BOE_1978.id} as first published`,
  );
  return blocks;
}

// ── Books ────────────────────────────────────────────────────────────────────

/** A book's units: each section grouped by groupArticles, in the section of its label. */
const unitsOf = (sections, helpers, year) =>
  sections.flatMap(({ label, blocks }) => groupArticles(blocks, helpers, `${ID} ${year} ${label}`).map((unit) => ({ section: label, ...unit })));

export default {
  id: ID,
  title: "Constitución Española (1978) y Constituciones Históricas (1812–1978)",
  englishTitle: "The Spanish Constitution (1978) and the Historical Constitutions (1812–1978)",
  language: "es",
  author: "España",
  category: "history-documents",
  yearLabel: "1812–1978",
  description:
    "Desde el decreto que promulga la Constitución de Cádiz hasta las firmas de la de 1978, las ocho constituciones de la historia de España.",
  credit: { text: "Fuente de los datos: Agencia Estatal Boletín Oficial del Estado (Constitución de 1978)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229" },
  caution: "unproofread",
  joiner: "\n",
  books: [
    ...PAGES.map((c) => ({
      title: c.title,
      load: (helpers) => loadPages(helpers, c),
      units: (pages, helpers) => unitsOf(c.year === 1931 ? sections1931(pages, c) : wikisourceSections(pages[0], c), helpers, c.year),
    })),
    {
      title: "Constitución de 1978",
      load: async (helpers) => ({ xml: await boeText(helpers, BOE_1978.id), metadata: await boeMetadata(helpers, BOE_1978.id) }),
      units: (source, helpers) => unitsOf(sections1978(blocks1978(source)), helpers, 1978),
    },
  ],
};
