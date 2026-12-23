// Novela y coloquio que pasó entre Cipión y Berganza, perros del Hospital de la Resurrección (El coloquio de los
// perros), Miguel de Cervantes, the last of the Novelas ejemplares (Madrid, Juan de la Cuesta, 1613).
//
// Source: Spanish Wikisource, "El coloquio de los perros (1825)" at revision 1350486 (2023-08-27), read as MediaWiki
// renders it (wsRendered in _wikisource.mjs, cached as .cache/web/es/ws/parse-1350486.json), and pinned by the
// SHA-256 of its paragraphs (`pinned`). The page belongs to Wikisource's "Novelas ejemplares (1825)" (París), typed
// into the page rather than proofread from a scan; its modern accents, its dashes and the editor's marks below point
// to a modern edition's text, which the page does not name. It is whole, the close of the frame included: the
// licenciado finishes reading the alférez's coloquio, and "Y, con esto, se fueron."
//
// Cleaning: the page's two headings go, the title ("CIPIÓN Y BERGANZA o EL COLOQUIO DE LOS PERROS") and the novela's
// heading under it ("Novela y coloquio que pasó entre Cipión y Berganza, perros del Hospital de la Resurrección…"),
// so the text opens on Cipión's first words. The editor's two bracketed marks go too: the emendation "al[e]górico",
// an e he supplied, is left as the text has it without him ("algórico"), and the lacuna he marks in "Angulo el Malo,
// [...] de otro Angulo" reads as the print's words do without the mark ("se llamaba Angulo el Malo, de otro Angulo,
// no autor, sino representante…"), which read the better for it. The speakers stay as printed ("CIPIÓN.—",
// "BERGANZA.—"), and so do the «» of Berganza's tale, reopened with » on each paragraph it runs over.
//
// Verse: the Camacha's prophecy, which Berganza quotes twice ("Volverán en su forma verdadera / cuando vieren con
// presta diligencia / …"), keeps its lines on a card, as Wikisource sets them, and the prose after it starts a line.
//
// Sections: the novela has no parts of its own, so its passages are cited by the stage of the story they fall in,
// the passages divided into five equal runs as for a short tale: Comienzo, Primera parte, Mitad, Última parte, Final
// (TALE_STAGES.es in scripts/lib/corpus-rules.mjs). It is grouped at the usual size all the same, which comes to more
// than the 250 passages of a full text.
//
// Grouping: groupBlocks (_prose-verse.mjs) over the whole novela, with groupCut (_long-sentences.mjs), which groups as
// groupProse does after cutting a sentence longer than a card at its clauses, after a comma where no ; or : will do; a
// fragment too short for a card of its own joins the passage before it (`fragments: "before"`), and the module throws
// if anything is left out.

import { taleStagesFor } from "../../lib/corpus-rules.mjs";
import { groupBlocks, proseBlock, verseBlock } from "./_prose-verse.mjs";
import { pinned, renderedText, wsRendered } from "./_wikisource.mjs";

const ID = "el-coloquio-de-los-perros";
const TITLE = "El coloquio de los perros";
/** The pinned revision of the Wikisource page. */
export const REVISION = { revid: 1350486, title: "El coloquio de los perros (1825)" };
/** The SHA-256 of its rendered paragraphs (textSha256 in _pin.mjs). */
const SHA256 = "e6f89b4df4798932550900605061046359e8b4a3676a7c7e095db9516603667b";
/** The page's title and the novela's heading, its first two paragraphs. */
const HEADINGS = [
  "CIPIÓN Y BERGANZA o EL COLOQUIO DE LOS PERROS",
  "Novela y coloquio que pasó entre Cipión y Berganza, perros del Hospital de la Resurrección, que está en la Ciudad de Valladolid, fuera de la puerta del campo, a quien comúnmente llaman «Los perros de Mahude».",
];
/** The editor's bracketed marks, and what the text reads without them (see the header); each occurs once. */
const EDITOR = [
  ["al[e]górico", "algórico"],
  ["Angulo el Malo, [...] de otro Angulo", "Angulo el Malo, de otro Angulo"],
];
/** The stages of the story that cite the passages. */
export const STAGES = taleStagesFor("es");

/** The novela's paragraphs as Wikisource renders them, checked against the pinned digest. */
export function paragraphsOf(html) {
  const { paragraphs, missingPages } = renderedText(html);
  if (missingPages.length) throw new Error(`${ID}: Wikisource has scan pages nobody typed: ${missingPages.join(", ")}`);
  return pinned(paragraphs, SHA256, `${ID}: Wikisource revid ${REVISION.revid}`);
}

/** The novela as blocks, without the headings and the editor's marks: a paragraph with lines of its own is verse. */
export function blocksOf(paragraphs) {
  for (const heading of HEADINGS) if (paragraphs.shift() !== heading) throw new Error(`${ID}: the heading "${heading.slice(0, 40)}…" is not where it was`);
  let text = paragraphs.join("\u001F");
  for (const [marked, plain] of EDITOR) {
    if (text.split(marked).length !== 2) throw new Error(`${ID}: "${marked}" is not there once`);
    text = text.replace(marked, plain);
  }
  if (/[[\]]/.test(text)) throw new Error(`${ID}: a bracket is left`);
  let previousVerse = false;
  return text.split("\u001F").map((paragraph, i) => {
    const verse = paragraph.includes("\n");
    const before = i === 0 ? " " : previousVerse ? (verse ? "\n\n" : "\n") : verse ? "\n" : " ";
    previousVerse = verse;
    return verse ? verseBlock(paragraph.split("\n"), before) : proseBlock(paragraph, before);
  });
}

/** The novela's units, cited by the stage of the story; throws if anything is left out. */
export function buildUnits(html, helpers) {
  const blocks = blocksOf(paragraphsOf(html));
  const quoteStyle = helpers.detectQuoteStyle(blocks.map((b) => b.text).join(" "));
  const units = groupBlocks(blocks, helpers, { what: ID, quoteStyle, inner: ["straight"], commas: true, fragments: "before" });
  return units.map((unit, i) => ({ section: STAGES[Math.floor((i * STAGES.length) / units.length)], ...unit }));
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Dialogue of the Dogs",
  language: "es",
  author: "Miguel de Cervantes",
  category: "novels",
  yearLabel: "1613",
  description: "Desde la noche en que Cipión y Berganza se descubren capaces de hablar hasta el alba que interrumpe su coloquio, la última de las novelas ejemplares.",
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
