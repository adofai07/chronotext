// Ley de Enjuiciamiento Criminal (Criminal Procedure Act), approved by the Real Decreto of 14 September 1882 and
// published in the Gaceta de Madrid núm. 260 of 17 September 1882: Spain's law of criminal procedure, in force since
// 3 January 1883, in two books: the Exposición de motivos with which the Minister presented it, as the Gaceta printed
// it, and the law in its current consolidated text.
//
// Licence: legal texts are not protected by copyright in Spain (Ley de Propiedad Intelectual, art. 13), the
// Exposición that presents a decree among them; its author, Manuel Alonso Martínez, died in 1891 in any case. The
// law's text comes from the Boletín Oficial del Estado, whose reuse terms (www.boe.es/informacion/aviso_legal) ask
// that a copy cite the source in these words, "Fuente de los datos: Agencia Estatal Boletín Oficial del Estado", and
// that a consolidated text say that it is one and of merely informative character, with the date of its last update:
// the work's `credit` says all three, and the module checks the date against BOE's metadata (UPDATED).
//
// Source: BOE's open-data API, BOE-A-1882-6036 (read with scripts/works/es/_boe.mjs, cached under
// .cache/web/es/boe/), every block in the version in force on AS_OF, which is every block's latest: the module
// throws if a block has a version that comes into force later, so the text is the consolidated text as it stands.
// BOE consolidated the law from its wording of 1 June 1997, not from the 1882 Gaceta, and the text holds every
// amendment since. The digest of what the module reads is pinned (SHA256), so that a refreshed cache bringing a later
// amendment fails loudly instead of changing the book quietly.
//
// What is kept: the Real Decreto that approves the law (its preamble, its five articles and its signature, 'Dado en
// San Ildefonso a 14 de septiembre de 1882' / 'ALFONSO' / 'El Ministro de Gracia y Justicia' / 'MANUEL ALONSO
// MARTÍNEZ'), then the law: its seven libros, the disposiciones adicionales a later act added, and the Disposición
// final of 1882. Left out: BOE's own notes (the opening nota inicial, 'Téngase en cuenta…', 'La primera versión
// consolidada…'; what amended each block and its former wording, which _boe.mjs keeps apart; and in art. 784 the
// '(*)' after a paragraph and the note it calls, '(*) La Ley Orgánica 19/2003… establece que el Libro V pasa a ser el
// Libro VII', BOE's and not the law's), the heading LEY DE ENJUICIAMIENTO CRIMINAL (the book's title), and every
// article the law no longer has: a block whose whole text is '(Derogado)', '(Derogados)', '(Suprimido)', '(Anulado)'
// or '(Sin contenido)' is left out, heading and all (DROPPED lists how many), and so is a chapter or section heading
// left with no article under it ('Capítulo II. De los recursos de casación por quebrantamiento de forma', whose
// arts. 910 to 933 were repealed in 1949). So are the blocks BOE marks as no longer part of the law (fecha_caducidad:
// the headings of the old Título III of Libro IV, which the Ley 38/2002 restructured, arts. 601 to 610 and 947 to 953,
// which a range block of its own replaced, and the disposición adicional of 2003), and the range blocks that stand for
// those articles ('Arts. 601 a 610.' / '(Sin contenido)').
//
// Typography: the text keeps BOE's wording and punctuation; the soft hyphens BOE sets in some long words go (boeLines
// in scripts/works/es/_statute.mjs), and two slips are put right (TYPOGRAPHY): the closing » of an amending law's
// quotation, which BOE left after the last paragraph of art. 281, and a middle dot set for a space ('apartado·3').
//
// The work's first book is the Exposición de motivos that Manuel Alonso Martínez, Minister of Gracia y Justicia,
// addressed to the King, printed in the same Gaceta (pp. 803–805) before the Real Decreto; BOE's text has only the
// Real Decreto, and no other clean copy exists. It is read from BOE's scan of the Gaceta
// (https://www.boe.es/datos/pdfs/BOE/1882/260/A00803-00806.pdf), read by OCR and corrected against the PDF's own
// text layer (scripts/ocr/README.md), vendored as scripts/sources/ley-de-enjuiciamiento-criminal/gaceta-1882-ocr.zip
// (SHA-256 c4af07756e196ce290325740a15faff0b41a99c2c932b47ef2171995f43ba2f6) and read with ocrSources
// (scripts/works/es/_ocr.mjs), which checks the digest on every build (EXPOSICION). The book takes its paragraphs
// from 'SEÑOR: La ejecucion de las dos leyes…' to the date and the signature, which keep the lines the Gaceta sets
// them in, as the Real Decreto's signature keeps BOE's ('San Ildefonso 14 de Setiembre de 1882.' / 'SEÑOR:' / 'A L.
// R. P. de V. M.,' / 'Manuel Alonso Martinez.', where the OCR ran the last three into one line); so not the heading
// 'Exposicion.', the Gaceta's mastheads, running heads and page numbers (which the OCR set apart), or the Real Decreto
// and the law after it.
//
// Every line of the Exposición was read against the scan, and what the OCR misread is put right (EXPOSICION.ocr, 54
// corrections, each of which must match once): the three lines it ran across two columns, at the head and the foot
// of p. 803 and the foot of p. 804, which put a line of the next column inside a sentence ('…una Corporacion que está
// | cejear inútilmente porque entra en el palenque ya vencido, á la cabeza…', 'no hace más que for- truccion y la
// conducta de los Jueces instructores. No es, ó por lo ménos desarmado', '…definiendo claramente los diccion, en vez
// de contestar con soltura y perfecta tran- la derechos…') and left a word without its end ('la insfinalmente', 'la
// menor contraouilidad'), and which are set back in their places; letters it misread ('degretos', 'flanzas', 'Es
// gualmente', 'difigencias', 'coadiciones', 'jaicio', 'saperior', 'per la ley', 'siguera', 'crificacion', 'dei la
// lógica', 'Gobiermo', 'libérimamente', 'fueral' and 'idea!' for 'fuera!' and 'ideal'), a figure ('45 de Setiembre
// de 1870' for 15), words it parted ('civiliza cion', 'Alema nia', 'persecu cion'), a stop for the Gaceta's comma
// ('redaccion. las'; the correction set back two more) and a missed one ('dificultades, siendo'), and accents, which it
// reads poorly on this print: 'a', 'o', 'e' and 'à' for the Gaceta's á, ó and é, 'si' for sí, 'fe' for fé, 'examen',
// 'crimen', 'proposito', 'intimamente', 'continua' and 'este' for its exámen, crímen, propósito, íntimamente, contínua
// and éste, and an accent the Gaceta does not set ('calificación', 'deliberación', 'ratificación', 'prolongación',
// 'sustanciación', 'administración', 'tráscendental'). Three specks the OCR read as marks go ('de los. Tribunales',
// 'víctima de, la impotencia', "la índole 'y naturaleza"). The rest is as the Gaceta prints it, in the spelling of its
// day ('ejecucion', 'podian', 'ántes', 'ménos', 'miéntras', 'Córtes', 'fé', 'tésis', 'exámen'), with its own slips
// ('somète', 'la sentencía', 'contentaran'), and without its italics ('absolucion de la instancia', 'in fraganti', 'non
// bis in idem').
// Caution: the Exposición, the work's first book, is the OCR's text as corrected, so the reader is told that a few
// words in part of the work may be wrong (`caution: "ocr-part"`), though every line of it was read against the scan.
//
// Passages: each section is grouped by groupArticles (scripts/works/es/_statute.mjs), which cuts between articles
// where it can, else before a paragraph, else between the items of a list, into passages near the Spanish budgets;
// every article, paragraph and heading starts a line, an article's label ('Artículo 588 ter a. Presupuestos.') and
// the chapter and section headings above it stay with its text, and a line that introduces a list stays with the
// list. A sentence longer than a card is cut at its clauses, at a comma where it has no semicolon or colon
// (CUT_LIMIT, the share of passages that may then end inside a sentence). The law gives some paragraphs to several
// articles word for word, and a passage that would repeat another is joined to a neighbour or cut again with it at
// another sentence end, so that each passage is unique and fits on a card (uniqueUnits). A passage ends on a sentence
// or a clause (PASSAGE_END); the Real Decreto's section ends on its signature.
//
// The Exposición is grouped by groupCut (scripts/works/es/_long-sentences.mjs) into one section of the same name: ten
// of its sentences run past a card, and are cut at their clauses, at a comma where no semicolon or colon will do (four
// of them, see CUT_LIMIT); groupCut throws if anything would be left out.
//
// Labels: the first book's one section 'Exposición de motivos'; in the second, the Real Decreto's section 'Real
// Decreto', then one section per título, '<Libro> · <Título>. <its name>' as BOE heads them ('Libro I · Título I.
// Preliminares', 'Libro II · Título X bis. De las especialidades en los delitos contra la Hacienda Pública'), or per
// libro where it has no títulos ('Libro VI. Del procedimiento para el juicio sobre delitos leves'); 'Disposiciones
// adicionales' and 'Disposición final'. Chapter and section headings are lines of the text ('Capítulo I' / 'Reglas
// generales', 'Sección 1.ª Disposiciones generales').

import { fileURLToPath } from "node:url";
import { boeMetadata, boeText, parseBoeText, versionAt } from "./_boe.mjs";
import { groupCut } from "./_long-sentences.mjs";
import { ocrSources } from "./_ocr.mjs";
import { PASSAGE_END, boeLines, expiredBlocks, groupArticles, uniqueUnits } from "./_statute.mjs";
import { pinned } from "./_pin.mjs";
import { applyErrata } from "../ko/_ko-text.mjs";

export { PASSAGE_END };

const ID = "ley-de-enjuiciamiento-criminal";

/**
 * The share of the work's passages that may end inside a sentence, for the corpus tests and
 * `node scripts/check-book.mjs ley-de-enjuiciamiento-criminal --lang=es --cut-limit=0.011`: a dozen of the law's
 * sentences run past a card with no semicolon or colon to cut at (art. 14's on the courts' competence runs to 1,376
 * characters), and are cut at a comma, and so are four of the Exposición's (its enumeration of the means of the new
 * procedure, 'Pues bien, Señor, hé aquí el conjunto de medios…', runs to 1,197 characters with one colon). With them,
 * the Real Decreto's signature, the first line of art. 588 bis a (cut at a comma so that it fits beside the 390
 * characters of its chapter's name) and an item of a list that ends on a comma where a passage must end, 21 of the
 * 2,078 passages (1.01%) end inside a sentence: 17 of the law's 1,969 and 4 of the Exposición's 109.
 */
export const CUT_LIMIT = 0.011;

/**
 * The share of the work's passages that may open in lower case, for the corpus tests: those after a cut at a comma
 * (CUT_LIMIT) and, in the Exposición, after a cut at the semicolon or colon of a sentence longer than a card, where
 * the next clause carries the sentence on ('y aun podria añadirse…', 'que por la naturaleza misma de las cosas…'). An
 * item of a lettered list ('b) Que lo acepten…') opens a line of the law and is not counted: 31 of the 2,078
 * passages (1.49%) open in lower case, 16 of the law's and 15 of the Exposición's.
 */
export const START_LIMIT = 0.016;

/** The law in BOE's consolidated legislation. */
export const BOE_ID = "BOE-A-1882-6036";
/** The day whose text is taken: every block in the version in force then (see the header). */
export const AS_OF = "20261223";
/** The day BOE last updated the consolidated text (its metadata's fecha_actualizacion), which the credit gives. */
export const UPDATED = "20260409";
/** The digest of what the module reads from BOE: each block's id and the version it takes, as parseBoeText gives it. */
export const SHA256 = "2fd037c204ce67b048ec8716833494be4ed946138a8cfea6110d0e277bd6b160";

/**
 * What is left out, by kind (see the header): blocks of BOE's notes, blocks BOE marks as expired, blocks whose text
 * is only '(Derogado)' and the like, and chapter or section headings left with no article.
 */
export const DROPPED = { notes: 1, expired: 26, repealed: 23, emptyHeadings: 3 };
/** How many articles (and disposiciones) the law keeps, and the Real Decreto's own. */
export const KEPT = { decree: 5, law: 1046 };

/** The text a block that the law no longer has is reduced to. */
const REPEALED = /^\((?:Derogado|Derogados|Suprimido|Anulado|Sin contenido)\)\.?$/;
/**
 * Slips in BOE's typography, by block, each put right where it is found exactly once in its block: the closing » of
 * an amending law's quotation of the new wording, left after art. 281's last paragraph, and a middle dot set for a
 * space in art. 588 octies ('apartado·3').
 */
export const TYPOGRAPHY = { a281: [["reciprocidad.»", "reciprocidad."]], a588octies: [["apartado·3", "apartado 3"]] };
/** BOE's note in art. 784: the mark after a paragraph and the paragraph it calls. */
/**
 * U+E000 (private use): a line break inside a paragraph of the Exposición while it is grouped, so that groupCut keeps
 * the date and the signature's lines together, as one sentence, and the book gets them back as lines.
 */
const LINE = "\uE000";

const NOTE_784 = { mark: "(*)", note: /^\(\*\) La Ley Orgánica 19\/2003, de 23 de diciembre, .* el Libro V pasa a ser el Libro VII\.$/ };

/**
 * The Exposición de motivos (see the header): the vendored OCR ZIP of the Gaceta, its SHA-256 and the one source it
 * holds; the first and last of the paragraphs the book takes, as the OCR reads them, and how many there are once the
 * date and the signature, the OCR's last two, are one paragraph of the lines the Gaceta sets them in (closing); and
 * the corrections to what the OCR misread, each read against the scan, in the order of the text, each of which must
 * match once in the source.
 */
export const EXPOSICION = {
  file: fileURLToPath(new URL("../../sources/ley-de-enjuiciamiento-criminal/gaceta-1882-ocr.zip", import.meta.url)),
  sha256: "c4af07756e196ce290325740a15faff0b41a99c2c932b47ef2171995f43ba2f6",
  source: "1882-260-A00803-00806",
  first: "SEÑOR: La ejecucion de las dos leyes promulgadas",
  last: "SEÑOR: A L. R. P. de V. M., Manuel Alonso Martinez.",
  closing: ["San Ildefonso 14 de Setiembre de 1882.", "SEÑOR:", "A L. R. P. de V. M.,", "Manuel Alonso Martinez."],
  paragraphs: 35,
  ocr: [
    // Page 803.
    ["en virtud de Reales degretos de 22", "en virtud de Reales decretos de 22"],
    ["Poder judicial de 45 de Setiembre", "Poder judicial de 15 de Setiembre"],
    ["residencia de los. Tribunales", "residencia de los Tribunales"],
    ["por modo más o ménos directo", "por modo más ó ménos directo"],
    ["Corporacion que está | cejear inútilmente porque entra en el palenque ya vencido, á la cabeza", "Corporacion que está á la cabeza"],
    ["podria anadirse,", "podria añadirse,"],
    ["ni ser víctima de, la impotencia", "ni ser víctima de la impotencia"],
    ["no hace más que for- truccion y la conducta de los Jueces instructores. No es, ó por lo ménos", "no hace más que forcejear inútilmente porque entra en el palenque ya vencido, ó por lo ménos"],
    ["que lo fueral Pero", "que lo fuera! Pero"],
    ["de la civiliza cion y cultura", "de la civilizacion y cultura"],
    ["la inspeccion continua y", "la inspeccion contínua y"],
    // Page 804.
    ["en el período de la insfinalmente, para echado", "en el período de la instruccion y la conducta de los Jueces instructores. No es, finalmente, para echado"],
    ["referente à la prision", "referente á la prision"],
    ["materia de flanzas, tan intimamente ligada", "materia de fianzas, tan íntimamente ligada"],
    ["Es gualmente inútil", "Es igualmente inútil"],
    ["la prolongación indefinida", "la prolongacion indefinida"],
    ["concurrir por si ó debidamente", "concurrir por sí ó debidamente"],
    ["en las difigencias sumariales", "en las diligencias sumariales"],
    ["sino con la calificación provisional", "sino con la calificacion provisional"],
    ["La calificación jurídica provisional", "La calificacion jurídica provisional"],
    ["ejerza libérimamente", "ejerza libérrimamente"],
    ["madura deliberación, ha optado", "madura deliberacion, ha optado"],
    ["con la índole 'y naturaleza", "con la índole y naturaleza"],
    ["á la menor contraouilidad à las preguntas", "á la menor contradiccion, en vez de contestar con soltura y perfecta tranquilidad á las preguntas"],
    ["entónces su examen en el acto", "entónces su exámen en el acto"],
    ["analizar las coadiciones del", "analizar las condiciones del"],
    ["testigos del sumario a ratificarse", "testigos del sumario á ratificarse"],
    ["en la diligencia de ratificación de lo", "en la diligencia de ratificacion de lo"],
    ["el sumario era el alma. de todo", "el sumario era el alma de todo"],
    ["á una persecu cion originada", "á una persecucion originada"],
    ["los altos fines del jaicio público", "los altos fines del juicio público"],
    ["principio de libertad, que a una parte", "principio de libertad, que á una parte"],
    ["contradiccion e igualdad que", "contradiccion é igualdad que"],
    ["forma el proposito deliberado", "forma el propósito deliberado"],
    ["los vestigios del crimen y los indicios", "los vestigios del crímen y los indicios"],
    ["realizarse aquel idea!.", "realizarse aquel ideal."],
    ["ni siquiera la Alema nia,", "ni siquiera la Alemania,"],
    ["definiendo claramente los diccion, en vez de contestar con soltura y perfecta tran- la derechos de la acusacion", "definiendo claramente los derechos de la acusacion"],
    // Page 805.
    ["en una síntesis saperior.", "en una síntesis superior."],
    ["obligado per la ley", "obligado por la ley"],
    ["sin la coaccion, siguiera sea moral", "sin la coaccion, siquiera sea moral"],
    ["perjudica la crificacion jurídica", "perjudica la calificacion jurídica"],
    ["neutrales, a semejanza", "neutrales, á semejanza"],
    ["en la administración de justicia. Proscrita", "en la administracion de justicia. Proscrita"],
    ["buena ó mala fe, que no sólo", "buena ó mala fé, que no sólo"],
    ["en brazos dei la lógica", "en brazos de la lógica"],
    ["el Gobiermo de V. M.", "el Gobierno de V. M."],
    ["durante la sustanciación como", "durante la sustanciacion como"],
    ["al término de este, cuando ya", "al término de éste, cuando ya"],
    ["la ejecucion del crimen, quedando", "la ejecucion del crímen, quedando"],
    ["la austriaca dejan a éste", "la austriaca dejan á éste"],
    ["y la redaccion. las novedades", "y la redaccion, las novedades"],
    ["con graves dificultades siendo", "con graves dificultades, siendo"],
    ["importante y tráscendental coadyuvarán", "importante y trascendental coadyuvarán"],
  ],
};

/** A heading from BOE's capitals in sentence case: 'LIBRO I' → 'Libro I', 'TÍTULO X BIS' → 'Título X bis'. */
export const headingCase = (text) =>
  text
    .split(" ")
    .map((word, i) => (i === 0 ? `${word.charAt(0)}${word.slice(1).toLowerCase()}` : /^[IVXLC]+$/.test(word) ? word : word.toLowerCase()))
    .join(" ");

/** A section's label from its libro and título headings ({ number, name }), as the header says. */
const labelOf = (libro, titulo) => {
  const part = ({ number, name }) => `${headingCase(number)}. ${name.replace(/\.$/, "")}`;
  return titulo ? `${headingCase(libro.number)} · ${part(titulo)}` : part(libro);
};

/**
 * The work's sections from BOE's /texto XML and its metadata, as the header says: { sections: [{ label, blocks }],
 * dropped, kept, source }, the Real Decreto's sections and then the law's, the counts of what is left out and kept,
 * and in `source` each block read with the version taken (all but the expired ones), for the pin.
 */
export function lawSections(xml, metadata) {
  if (metadata.identificador !== BOE_ID) throw new Error(`${ID}: the BOE metadata is of ${metadata.identificador}`);
  if (metadata.fecha_actualizacion?.slice(0, 8) !== UPDATED) throw new Error(`${ID}: BOE last updated the text on ${metadata.fecha_actualizacion}, not ${UPDATED} as the credit says`);
  const expired = expiredBlocks(xml);
  const dropped = { notes: 0, expired: 0, repealed: 0, emptyHeadings: 0 };
  const kept = { decree: 0, law: 0 };
  const sections = [];
  const source = [];
  let inLaw = false;
  let libro = null;
  let titulo = null;
  /** The headings waiting for the next article: a chapter's lines, then a section's. */
  let chapter = [];
  let part = [];
  /** The section the next article goes in, opened at its first article. */
  const sectionFor = (label) => {
    if (sections.at(-1)?.label !== label) {
      if (sections.some((section) => section.label === label)) throw new Error(`${ID}: the section "${label}" comes twice`);
      sections.push({ label, blocks: [] });
    }
    return sections.at(-1);
  };
  const dropPending = () => {
    if (chapter.length || part.length) dropped.emptyHeadings++;
    chapter = [];
    part = [];
  };
  for (const block of parseBoeText(xml)) {
    const { id, tipo } = block;
    const where = `${ID} ${id}`;
    if (block.versions.some((v) => v.inForce > AS_OF)) throw new Error(`${where}: a version comes into force after ${AS_OF}`);
    if (expired.has(id) && expired.get(id) <= AS_OF) {
      dropped.expired++;
      continue;
    }
    if (tipo === "nota_inicial") {
      dropped.notes++;
      continue;
    }
    const version = versionAt(block, AS_OF);
    if (!version) throw new Error(`${where}: no version in force on ${AS_OF}`);
    source.push({ id, version });
    let paragraphs = version.paragraphs;
    if (id === "a784") {
      // BOE's note, not the law's: its mark after a paragraph and the paragraph it calls (see the header).
      const notes = paragraphs.filter((p) => p.class === "cita_con_pleca");
      const marked = paragraphs.filter((p) => p.text.endsWith(NOTE_784.mark));
      if (notes.length !== 1 || !NOTE_784.note.test(notes[0].text) || marked.length !== 1) throw new Error(`${where}: BOE's note is not as expected`);
      paragraphs = paragraphs.filter((p) => p !== notes[0]).map((p) => (p === marked[0] ? { ...p, text: p.text.slice(0, -NOTE_784.mark.length).trimEnd() } : p));
    }
    for (const [from, to] of TYPOGRAPHY[id] ?? []) {
      if (paragraphs.filter((p) => p.text.includes(from)).length !== 1 || paragraphs.find((p) => p.text.includes(from)).text.split(from).length !== 2) {
        throw new Error(`${where}: "${from}" is not found once`);
      }
      paragraphs = paragraphs.map((p) => (p.text.includes(from) ? { ...p, text: p.text.replace(from, to) } : p));
    }
    const lines = boeLines({ paragraphs }, where);
    const texts = (kind) => lines.filter((line) => line.kind === kind).map((line) => line.text);
    if (tipo === "preambulo" || tipo === "firma" || (tipo === "precepto" && !inLaw)) {
      // The Real Decreto: its preamble, its articles and its signature, before the law's heading.
      if (inLaw) throw new Error(`${where}: a ${tipo} inside the law`);
      const section = sectionFor("Real Decreto");
      if (tipo === "precepto") {
        const [label, ...rest] = lines;
        if (label.class !== "articulo" || !/^Artículo [1-5]º\.$/.test(label.text) || rest.some((line) => line.kind !== "text")) throw new Error(`${where}: not one of the Real Decreto's articles`);
        section.blocks.push({ headings: [label.text], lines: rest.map((line) => line.text) });
        kept.decree++;
      } else {
        if (lines.some((line) => line.kind === "heading")) throw new Error(`${where}: a heading in the Real Decreto's ${tipo}`);
        // Each paragraph of the preamble a block of its own; the date and the signatures one block.
        if (tipo === "preambulo") section.blocks.push(...lines.map((line) => ({ headings: [], lines: [line.text] })));
        else section.blocks.push({ headings: [], lines: lines.map((line) => line.text) });
      }
      continue;
    }
    if (tipo === "encabezado") {
      // A heading is known by its words, not its class: BOE sets some names and numbers with another level's class
      // (Título IV of Libro I's name as capitulo_tit; the chapters the Ley 38/2002 gave Libro IV as titulo_num and
      // titulo_tit). A libro, título or chapter heading is its number and its name; a section's is one line.
      const words = texts("heading");
      if (words.length !== lines.length) throw new Error(`${where}: a heading with text lines`);
      const [number, name] = words;
      if (words.length === 1 && number === "LEY DE ENJUICIAMIENTO CRIMINAL") inLaw = true;
      else if (!inLaw) throw new Error(`${where}: a heading before the law's`);
      else if (words.length === 2 && /^LIBRO [IVX]+$/.test(number)) {
        dropPending();
        libro = { number, name };
        titulo = null;
      } else if (words.length === 2 && /^TÍTULO [IVX]+(?: (?:BIS|bis|ter))?$/.test(number)) {
        dropPending();
        titulo = { number, name };
      } else if (words.length === 2 && /^Cap[íi]tulo [IVX]+(?: bis)?$|^CAPÍTULO (?:PRIMERO|[IVX]+)$/.test(number)) {
        dropPending();
        chapter = words;
      } else if (words.length === 1 && /^Sección \d+\.ª \S/.test(number)) {
        if (part.length) dropped.emptyHeadings++;
        part = words;
      } else throw new Error(`${where}: an unexpected heading "${words.join(" | ")}"`);
      continue;
    }
    if (tipo !== "precepto") throw new Error(`${where}: a block of type "${tipo}"`);
    const [label, ...rest] = lines;
    if (label.class !== "articulo" || !rest.length || rest.some((line) => line.kind !== "text")) throw new Error(`${where}: not a label and its text`);
    if (rest.length === 1 && REPEALED.test(rest[0].text)) {
      dropped.repealed++;
      continue;
    }
    let sectionLabel;
    if (/^Art(?:ículo|s\.) \d/.test(label.text)) {
      if (!libro) throw new Error(`${where}: an article before the first libro`);
      sectionLabel = labelOf(libro, titulo);
    } else if (/^Disposición adicional [a-zé]+(?:\. \S.*)?$/.test(label.text)) sectionLabel = "Disposiciones adicionales";
    else if (label.text === "Disposición final") sectionLabel = "Disposición final";
    else throw new Error(`${where}: an unexpected label "${label.text}"`);
    sectionFor(sectionLabel).blocks.push({ headings: [...chapter, ...part, label.text], lines: rest.map((line) => line.text) });
    chapter = [];
    part = [];
    kept.law++;
  }
  dropPending();
  return { sections, dropped, kept, source };
}

/**
 * The sections, checked against what the module pins: the digest of the blocks read (all but the expired ones, the
 * nota inicial included), and the counts of what is kept and left out.
 */
export function checkedSections(xml, metadata) {
  const { sections, dropped, kept, source } = lawSections(xml, metadata);
  pinned(source, SHA256, `${ID}: ${BOE_ID} as of ${AS_OF}`);
  for (const [what, expected] of [[dropped, DROPPED], [kept, KEPT]]) {
    if (JSON.stringify(what) !== JSON.stringify(expected)) throw new Error(`${ID}: ${JSON.stringify(what)}, expected ${JSON.stringify(expected)}`);
  }
  return sections;
}

/**
 * The law's units: each section grouped by groupArticles, in the section of its label, and the passages that would
 * repeat another word for word cut again so that each is unique and fits on a card (uniqueUnits: the law gives the
 * same paragraph to several articles).
 */
export function lawUnits(sections, helpers) {
  const units = sections.flatMap(({ label, blocks }) => groupArticles(blocks, helpers, `${ID} ${label}`).map((unit) => ({ section: label, ...unit })));
  const headings = new Set(sections.flatMap(({ blocks }) => blocks.flatMap((block) => block.headings)));
  return uniqueUnits(units, { headings, splitSentences: helpers.splitSentences });
}

/**
 * The Exposición de motivos's paragraphs (see EXPOSICION), from the vendored OCR of the Gaceta (ocrSources checks its
 * digest), its misreadings put right: from the one paragraph that opens with `first` to the one that is `last`, the
 * last two (the date and the signature) one paragraph of the `closing` lines, with a line break between them.
 * Throws unless both are found once, in order, the last two read as the closing lines do, with `paragraphs`
 * paragraphs from one to the other.
 */
export function exposicionParagraphs(exposicion = EXPOSICION) {
  const where = `${ID}: the Exposición de motivos`;
  const sources = ocrSources(exposicion.file, exposicion.sha256);
  if (sources.length !== 1 || sources[0].source !== exposicion.source) throw new Error(`${where}: the ZIP holds ${sources.map((s) => s.source).join(", ")}`);
  const paragraphs = applyErrata(sources[0].text, exposicion.ocr, where)
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);
  const first = paragraphs.flatMap((paragraph, i) => (paragraph.startsWith(exposicion.first) ? [i] : []));
  const last = paragraphs.flatMap((paragraph, i) => (paragraph === exposicion.last ? [i] : []));
  if (first.length !== 1 || last.length !== 1 || last[0] < first[0]) throw new Error(`${where}: its first and last paragraphs are not found once each, in order`);
  const taken = paragraphs.slice(first[0], last[0] + 1);
  const close = taken.splice(-2);
  if (close.join(" ") !== exposicion.closing.join(" ")) throw new Error(`${where}: its date and signature read "${close.join(" ")}"`);
  taken.push(exposicion.closing.join("\n"));
  if (taken.length !== exposicion.paragraphs) throw new Error(`${where}: ${taken.length} paragraphs, expected ${exposicion.paragraphs}`);
  return taken;
}

/**
 * The book of the Exposición de motivos (see EXPOSICION): one section, grouped by groupCut, which cuts a sentence
 * longer than a card at a comma where no semicolon or colon will do, and leaves out nothing.
 */
export const exposicionBooks = (exposicion = EXPOSICION) => [
  {
    title: "Exposición de motivos",
    load: () => exposicionParagraphs(exposicion),
    units: (paragraphs, helpers) =>
      groupCut(
        paragraphs.map((paragraph) => paragraph.replaceAll("\n", LINE)),
        helpers,
        {
          commas: true,
          onDrop: (text) => {
            throw new Error(`${ID}: the Exposición de motivos would leave out "${text.slice(0, 60)}…"`);
          },
        },
      ).map((text) => ({ section: "Exposición de motivos", text: text.replaceAll(LINE, "\n") })),
  },
];

export default {
  id: ID,
  title: "Ley de Enjuiciamiento Criminal",
  englishTitle: "Criminal Procedure Act",
  language: "es",
  author: "España",
  category: "history-documents",
  yearLabel: "1882",
  description:
    "Desde la Exposición de motivos de Alonso Martínez y el Real Decreto de 1882 que la aprueba hasta su disposición final, la ley del proceso penal español en su texto vigente, del sumario al juicio oral.",
  credit: {
    text: "Fuente de los datos: Agencia Estatal Boletín Oficial del Estado. Texto consolidado, de carácter meramente informativo; última actualización publicada el 09/04/2026",
    url: "https://www.boe.es/buscar/act.php?id=BOE-A-1882-6036",
  },
  caution: "ocr-part",
  joiner: "\n",
  books: [
    ...exposicionBooks(),
    {
      title: "Ley de Enjuiciamiento Criminal",
      load: async (helpers) => ({ xml: await boeText(helpers, BOE_ID), metadata: await boeMetadata(helpers, BOE_ID) }),
      units: ({ xml, metadata }, helpers) => lawUnits(checkedSections(xml, metadata), helpers),
    },
  ],
};
