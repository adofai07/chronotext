// Rinconete y Cortadillo, Miguel de Cervantes, one of the Novelas ejemplares (Madrid, Juan de la Cuesta, 1613).
//
// Source: Spanish Wikisource, "Rinconete y Cortadillo (1825)" at revision 1350452 (2023-08-26), read as MediaWiki
// renders it (wsRendered in _wikisource.mjs, cached as .cache/web/es/ws/parse-1350452.json), and pinned by the
// SHA-256 of its paragraphs (`pinned`). The page belongs to Wikisource's "Novelas ejemplares (1825)" (París); it was
// typed into the page, not proofread from a scan, and its modern accents ("fue", not "fué") and hyphens for the
// dialogue's dashes point to a later edition's text, which the page does not name. Cervantes' forms are kept (desa,
// agora, vuesa merced, voacé). The novela is whole, from "En la venta del Molinillo…" to "…a los que las leyeren."
//
// Cleaning is typography only: the hyphen of the dialogue and of its incises ("-Mi tierra, señor caballero
// -respondió el preguntado-, no la sé…") is the print's dash (—), and four words keep the hyphen of a print's line
// end, which goes ("tam-poco", "res-pondió", "cum-plido", "re-plicó"; SPLIT_WORDS). The straight double quotation
// marks of the refranes and of the entries in Monipodio's book stay, as do the «» of the boys' accounts of themselves,
// which groupProse closes and reopens where a passage cuts them (the work's quoteStyle is "angle", though the straight
// marks are more: each of those quotes a saying or an entry inside a sentence). The entry Monipodio has Rinconete write
// in his book ("…Cortadillo, bajón"; y el día, mes y año…") closes a straight mark the page never opens, and is left so.
// Caution: the page was typed in from an edition it does not name, not proofread from a scan, and the print's line-end
// hyphens it kept and the mark it lost show that it was not read against a print since; this module, which changes
// typography only, cannot settle its slips against one either. The reader is told (`caution: "unproofread"`).
//
// Verse and lines set apart: Wikisource sets each on a line of its own, the seguidillas of the Gananciosa and
// Escalanta ("Por un sevillano, rufo a lo valón, / tengo socarrado todo el corazón."), Monipodio's lists ("MEMORIA DE
// LAS CUCHILLADAS / QUE SE HAN DE DAR ESTA SEMANA"), and a card keeps them so; the prose after them starts a line.
//
// Sections: the novela has no parts of its own, so its passages are cited by the stage of the story they fall in,
// the passages divided into five equal runs as for a short tale: Comienzo, Primera parte, Mitad, Última parte,
// Final (TALE_STAGES.es in scripts/lib/corpus-rules.mjs). It is grouped at the usual size all the same, which comes to
// more than the 250 passages of a full text.
//
// Grouping: groupBlocks (_prose-verse.mjs) over the whole novela, with groupCut (_long-sentences.mjs), which groups as
// groupProse does after cutting a sentence longer than a card at its clauses, after a comma where no ; or : will do; a
// fragment too short for a card of its own joins the passage before it (`fragments: "before"`), and the module throws
// if anything is left out.

import { taleStagesFor } from "../../lib/corpus-rules.mjs";
import { groupBlocks, proseBlock, verseBlock } from "./_prose-verse.mjs";
import { pinned, renderedText, wsRendered } from "./_wikisource.mjs";

const ID = "rinconete-y-cortadillo";
const TITLE = "Rinconete y Cortadillo";
/** The pinned revision of the Wikisource page. */
export const REVISION = { revid: 1350452, title: "Rinconete y Cortadillo (1825)" };
/** The SHA-256 of its rendered paragraphs (textSha256 in _pin.mjs). */
const SHA256 = "95704e4d265581a170807d3bf01562cfc050cd230affc7348f2ae264f9f5eb87";
/** The words that keep the hyphen of a print's line end, each once. */
const SPLIT_WORDS = ["tam-poco", "res-pondió", "cum-plido", "re-plicó"];
/** The stages of the story that cite the passages. */
export const STAGES = taleStagesFor("es");

/** The novela's paragraphs as Wikisource renders them, checked against the pinned digest. */
export function paragraphsOf(html) {
  const { paragraphs, missingPages } = renderedText(html);
  if (missingPages.length) throw new Error(`${ID}: Wikisource has scan pages nobody typed: ${missingPages.join(", ")}`);
  return pinned(paragraphs, SHA256, `${ID}: Wikisource revid ${REVISION.revid}`);
}

/** The paragraphs with the print's typography (see the header). */
function typography(paragraphs) {
  let text = paragraphs.join("\u001F");
  for (const word of SPLIT_WORDS) {
    if (text.split(word).length !== 2) throw new Error(`${ID}: "${word}" is not there once`);
    text = text.replace(word, word.replace("-", ""));
  }
  if (/\p{L}-\p{L}/u.test(text)) throw new Error(`${ID}: a hyphen joins two words`);
  return text.replaceAll("-", "—").split("\u001F");
}

/** The novela as blocks: a paragraph with lines of its own is verse, and the prose after it starts a line. */
export function blocksOf(paragraphs) {
  let previousVerse = false;
  return typography(paragraphs).map((paragraph, i) => {
    const verse = paragraph.includes("\n");
    const before = i === 0 ? " " : previousVerse ? (verse ? "\n\n" : "\n") : verse ? "\n" : " ";
    previousVerse = verse;
    return verse ? verseBlock(paragraph.split("\n"), before) : proseBlock(paragraph, before);
  });
}

/** The novela's units, cited by the stage of the story; throws if anything is left out. */
export function buildUnits(html, helpers) {
  const blocks = blocksOf(paragraphsOf(html));
  // The «» of the boys' accounts of themselves run over many sentences, and passages, which groupProse closes and
  // reopens; the straight marks, more of them, quote a saying or an entry inside one sentence.
  const units = groupBlocks(blocks, helpers, { what: ID, quoteStyle: "angle", commas: true, fragments: "before" });
  return units.map((unit, i) => ({ section: STAGES[Math.floor((i * STAGES.length) / units.length)], ...unit }));
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Rinconete and Cortadillo",
  language: "es",
  author: "Miguel de Cervantes",
  category: "novels",
  yearLabel: "1613",
  description: "Desde el encuentro de dos muchachos en la venta del Molinillo hasta su entrada en la cofradía de Monipodio, la novela ejemplar de Rincón y Cortado.",
  caution: "unproofread",
  books: [
    {
      title: TITLE,
      load: async (helpers) => (await wsRendered(helpers, REVISION.revid, { title: REVISION.title })).html,
      units: (html, helpers) => {
        const units = buildUnits(html, helpers);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
