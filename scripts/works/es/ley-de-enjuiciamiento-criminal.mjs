// Ley de Enjuiciamiento Criminal (Criminal Procedure Act), approved by the Real Decreto of 14 September 1882 and
// published in the Gaceta de Madrid núm. 260 of 17 September 1882: Spain's law of criminal procedure, in force since
// 3 January 1883, in its current consolidated text.
//
// Licence: legal texts are not protected by copyright in Spain (Ley de Propiedad Intelectual, art. 13). The text comes
// from the Boletín Oficial del Estado, whose reuse terms (www.boe.es/informacion/aviso_legal) ask that a copy cite
// the source in these words, "Fuente de los datos: Agencia Estatal Boletín Oficial del Estado", and that a
// consolidated text say that it is one and of merely informative character, with the date of its last update: the
// work's `credit` says all three, and the module checks the date against BOE's metadata (UPDATED).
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
// The Exposición de motivos that Manuel Alonso Martínez addressed to the King, printed in the same Gaceta (pp.
// 803–806) before the Real Decreto, is to be the work's first book once its text is read from the Gaceta's scan
// (no clean copy exists: BOE's text has only the Real Decreto). EXPOSICION is where it goes.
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
// Labels: the Real Decreto's section 'Real Decreto'; then one section per título, '<Libro> · <Título>. <its name>' as
// BOE heads them ('Libro I · Título I. Preliminares', 'Libro II · Título X bis. De las especialidades en los delitos
// contra la Hacienda Pública'), or per libro where it has no títulos ('Libro VI. Del procedimiento para el juicio
// sobre delitos leves'); 'Disposiciones adicionales' and 'Disposición final'. Chapter and section headings are lines
// of the text ('Capítulo I' / 'Reglas generales', 'Sección 1.ª Disposiciones generales').

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { boeMetadata, boeText, parseBoeText, versionAt } from "./_boe.mjs";
import { groupCut } from "./_long-sentences.mjs";
import { PASSAGE_END, boeLines, expiredBlocks, groupArticles, uniqueUnits } from "./_statute.mjs";
import { pinned, textSha256 } from "./_pin.mjs";
import { ROOT } from "../ko/_http.mjs";

export { PASSAGE_END };

const ID = "ley-de-enjuiciamiento-criminal";

/**
 * The share of the law's passages that may end inside a sentence, for the corpus tests and
 * `node scripts/check-book.mjs ley-de-enjuiciamiento-criminal --lang=es --cut-limit=0.01`: a dozen of its sentences
 * run past a card with no semicolon or colon to cut at (art. 14's on the courts' competence runs to 1,376
 * characters), and are cut at a comma. With them, the Real Decreto's signature, the first line of art. 588 bis a
 * (cut at a comma so that it fits beside the 390 characters of its chapter's name) and an item of a list that ends
 * on a comma where a passage must end, 17 of the 1,970 passages (0.86%) end inside a sentence.
 */
export const CUT_LIMIT = 0.01;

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
const NOTE_784 = { mark: "(*)", note: /^\(\*\) La Ley Orgánica 19\/2003, de 23 de diciembre, .* el Libro V pasa a ser el Libro VII\.$/ };

/**
 * The Exposición de motivos (see the header): null until its text is read from the Gaceta de Madrid núm. 260 of 17
 * September 1882, pp. 803–806 (https://www.boe.es/datos/pdfs/BOE/1882/260/A00803-00806.pdf). Then { file, sha256 }:
 * the text kept unchanged under scripts/sources/ley-de-enjuiciamiento-criminal/ (one paragraph a line, from
 * 'SEÑOR: …' to the signature, with only the Exposición's words: no running heads, page numbers or the Real Decreto
 * after it), checked against its SHA-256 on every build. The work's first book, "Exposición de motivos", is then read
 * from it, one section of the same name, grouped by groupCut, which cuts a sentence longer than a card at its clauses
 * and throws if anything would be left out. The description should then open with the Exposición.
 */
export const EXPOSICION = null;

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

/** The Exposición de motivos's paragraphs, from its vendored file, checked against its digest. */
function exposicionParagraphs({ file, sha256 }) {
  const text = readFileSync(resolve(ROOT, file), "utf8");
  if (textSha256(text) !== sha256) throw new Error(`${ID}: ${file} has changed (sha256 ${textSha256(text)})`);
  return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

/** The book of the Exposición de motivos (see EXPOSICION), or none while its text is not there. */
export const exposicionBooks = (exposicion = EXPOSICION) =>
  exposicion
    ? [
        {
          title: "Exposición de motivos",
          load: () => exposicionParagraphs(exposicion),
          units: (paragraphs, helpers) =>
            groupCut(paragraphs, helpers, {
              onDrop: (text) => {
                throw new Error(`${ID}: the Exposición de motivos would leave out "${text.slice(0, 60)}…"`);
              },
            }).map((text) => ({ section: "Exposición de motivos", text })),
        },
      ]
    : [];

export default {
  id: ID,
  title: "Ley de Enjuiciamiento Criminal",
  englishTitle: "Criminal Procedure Act",
  language: "es",
  author: "España",
  category: "history-documents",
  yearLabel: "1882",
  description:
    "Desde el Real Decreto de 1882 que la aprueba hasta su disposición final, la ley del proceso penal español en su texto vigente, del sumario al juicio oral.",
  credit: {
    text: "Fuente de los datos: Agencia Estatal Boletín Oficial del Estado. Texto consolidado, de carácter meramente informativo; última actualización publicada el 09/04/2026",
    url: "https://www.boe.es/buscar/act.php?id=BOE-A-1882-6036",
  },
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
