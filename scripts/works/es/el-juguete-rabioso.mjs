// El juguete rabioso, Roberto Arlt (Editorial Latina, Buenos Aires, 1926): from Spanish Wikisource.
//
// Source: Spanish Wikisource, "El juguete rabioso", one page per chapter, each pinned to a revision (PAGES) and read
// as MediaWiki renders it (wsRenderedPages in scripts/works/es/_wikisource.mjs, cached as
// .cache/web/es/ws/parse-<revid>.json); the module pins the SHA-256 of the paragraphs it reads (PARAGRAPHS_SHA256),
// so that a refreshed cache bringing a later edit fails loudly. The pages are transcluded from the scan of the first
// edition (Índice:El juguete rabioso (1926).djvu, Colección de Autores Noveles, Editorial Latina) and keep its
// spelling (fué, dí, Vd., the voseo of Buenos Aires). Arlt died in 1942.
//
// The whole novel is kept: its four chapters, Los ladrones, Los trabajos y los días, El juguete rabioso and Judas
// Iscariote. Left out: the main page, which is the book's front matter (the title page, the publisher's note on
// the author, the dedication to Ricardo Güiraldes and the contents), and the closing "FIN.".
//
// Cleaning: the transcription is marked proofread, but keeps slips of the scan's text recognition, which are put
// right here where the text itself decides the reading (each checked to occur as often as listed):
// - words the scan split at the end of a line, with the hyphen and a space left in the middle ("clorofor- mo",
//   "dibujan- te": HYPHENATED), with a space alone ("des pués", "hom bre", "sacu día"), or with a full stop read for
//   the hyphen ("ilumi. nados", "espe. saba");
// - letters misread into no Spanish word ("emabrgo", "añeejos", "abochomar", "el labo condescendiente"), found by
//   checking the book's words against the proofread Gutenberg texts of the other Spanish works;
// - the typewriter dashes typed as -- or as a hyphen opening a line of dialogue, which are dashes (—); a hyphen
//   inside a word stays (blanco-amarillas, sub-oficial, "Te pa-re-ce po-co");
// - an opening ¡ read as ! ("!Ah, si mis inventos dieran resultado!"), an accent read as a full stop before its
//   word ("No sé .como" for "No sé cómo"), and a stray apostrophe ("me 'inclinaba");
// - the opening quotation marks of nine words and titles the book quotes, which the transcription lost while
//   keeping the closing ones (la "yuta", la "goma", un "surmenage", Arlt's slang and foreign words, which he quotes
//   throughout: "¿Qué quiere decir "surmenage"?"), and its curly quotation marks, which are its straight ones.
// Left as the transcription has them, since the text does not decide the reading: "por el rumor de la fiestas
// pleheya. y de los cohetes rojos", "adoraré a los árboles, a las casas y a los cielos. adoraré todo lo que está en
// vos", "Detenido charlaba, chariaba sonriendo", "libreros y dos o tres almala gente de menos provecho y la más
// taimada paceneros, ra merc…" (a paragraph of chapter 4 where the scan's text recognition seems to have run two
// lines together), and the spaces before some ellipses ("algún médico ... algún especialista"). The transcription
// may keep other slips of this kind; it would need reading against the scan.
// Caution: the scan pages are marked proofread ("Corregido"), but the slips they keep show they were not read against
// the print, and this module mends only what the text itself decides: the reader is told (`caution: "unproofread"`).
//
// The songs and the verse Enrique reads (the rhyme of the children's ring, "Arroz con leche", the tango Lila's
// lover sings), one line to a line, keep their lines (LINE, restored after grouping), and the paragraph after each
// starts a new line.
//
// Sections: the chapters by their numbers in Arabic digits and their titles ("1. Los ladrones"); a scene break
// (the print's ornaments) ends a passage, and the passage after it is marked as opening after a hard break
// (`breakBefore`), which no merge crosses (reviewable in scripts/lib/review.mjs).
//
// Grouping: each chapter, scene by scene, with groupCut (scripts/works/es/_long-sentences.mjs), which cuts a sentence
// longer than a card at its clauses, and after a comma where it has no ; or : to cut at (`commas`: the one such
// sentence, the 740-character list of what Don Gaetano, the bookseller Silvio works for, fingers at the market in chapter 2); a fragment
// too short for a card of its own joins the passage before it (`fragments: "before"`), and the module throws if
// anything is still left out.

import { groupCut } from "./_long-sentences.mjs";
import { BREAK, pinned, renderedText, wsRenderedPages } from "./_wikisource.mjs";

const TITLE = "El juguete rabioso";
/** The SHA-256 of the pages' paragraphs as read, [[title, paragraphs], …] (textSha256 in scripts/works/es/_pin.mjs). */
const PARAGRAPHS_SHA256 = "aebcdbfd083f200bf90d864485d0e1fe444548520ca21bb3dc55f7e39d32563e";

/**
 * Marks a line break until the passages are made (U+2063 INVISIBLE SEPARATOR, which is not whitespace): at the end
 * of each line of verse but the last, so that no sentence ends there, and at the start of a line set apart.
 */
export const LINE = "\u2063";

/** The chapters, in order: [section label, page title, pinned revid]. */
export const PAGES = [
  ["1. Los ladrones", "El juguete rabioso/Los ladrones", 1259087],
  ["2. Los trabajos y los días", "El juguete rabioso/Los trabajos y los días", 1264444],
  ["3. El juguete rabioso", "El juguete rabioso/El juguete rabioso", 1341973],
  ["4. Judas Iscariote", "El juguete rabioso/Judas Iscariote", 1342035],
];
/** A word split at a line's end, with a hyphen and a space in its middle, and how many there are. */
const HYPHENATED = /(\p{L})- (\p{Ll})/gu;
const HYPHENATIONS = 10;
/** Slips of the scan's text recognition: [wrong, right, times] (see the header). */
const ERRATA = [
  ["follajes ilumi. nados por", "follajes iluminados por", 1],
  ["su casa de cartón desca. labrada.", "su casa de cartón descalabrada.", 1],
  ["en sus brazos, calentán. dome las", "en sus brazos, calentándome las", 1],
  ["libros en mesas forma. das por", "libros en mesas formadas por", 1],
  ["cuyo tejido se espe. saba lentamente.", "cuyo tejido se espesaba lentamente.", 1],
  ["esto si que es horrible. !Ah, si mis", "esto si que es horrible. ¡Ah, si mis", 1],
  ["de un café... !pero qué sonso sos!", "de un café... ¡pero qué sonso sos!", 1],
  ["\n\n!Ah! cierto es que", "\n\n¡Ah! cierto es que", 1],
  ["—!M...! Yo solo", "—¡M...! Yo solo", 1],
  ["—No sé .como están en mi poder", "—No sé cómo están en mi poder", 1],
  ["me 'inclinaba", "me inclinaba", 1],
  // Words the scan split at the end of a line with no hyphen, a space left in the middle.
  ["sacu día", "sacudía", 2],
  ["ju gando", "jugando", 1],
  ["es palda", "espalda", 1],
  ["res plandecía", "resplandecía", 1],
  ["aban dono", "abandono", 1],
  ["le parecí a más", "le parecía más", 1],
  ["se ñor", "señor", 1],
  ["le vantando", "levantando", 1],
  ["an torchas", "antorchas", 1],
  ["mi sericordia", "misericordia", 1],
  ["depar tamentos", "departamentos", 1],
  ["so berbias", "soberbias", 1],
  ["ador nados", "adornados", 1],
  ["me tido en", "metido en", 1],
  ["pe riódico", "periódico", 1],
  ["des pués", "después", 1],
  ["abu rrido", "aburrido", 1],
  ["sufri miento", "sufrimiento", 1],
  ["jun to a ella", "junto a ella", 1],
  ["hu millaciones", "humillaciones", 1],
  ["me ses", "meses", 1],
  ["afi lado", "afilado", 1],
  ["histo rias", "historias", 1],
  ["hom bre", "hombre", 1],
  ["lu gar", "lugar", 1],
  ["carrete ro", "carretero", 1],
  ["me nor", "menor", 1],
  ["pro duciendo", "produciendo", 1],
  ["cris tales", "cristales", 1],
  // Letters misread, into no Spanish word, where the sentence decides the right one.
  ["abochomar", "abochornar", 1],
  ["añeejos", "añejos", 1],
  ["anochecimento", "anochecimiento", 1],
  ["arojóla", "arrojóla", 1],
  ["a diesta y siniestra", "a diestra y siniestra", 1],
  ["Sin emabrgo", "Sin embargo", 1],
  ["se embellecerà,", "se embellecerá,", 1],
  ["en el labo condescendiente", "en el labio condescendiente", 1],
  ["los ramojes y follajes", "los ramajes y follajes", 1],
  ["—Temos que formar", "—Tenemos que formar", 1],
  // The opening quotation marks the transcription lost.
  ["las pilas secas en el fuselaje\".", "las pilas secas en el \"fuselaje\".", 1],
  ["lo que yo llamaba una culebrina o bombarda\".", "lo que yo llamaba una \"culebrina o bombarda\".", 1],
  ["revistas que se llaman Alrededor del Mundo\"", "revistas que se llaman \"Alrededor del Mundo\"", 1],
  ["demasiado cerca y la yuta\" tiene olfato.", "demasiado cerca y la \"yuta\" tiene olfato.", 1],
  ["Teníamos horror de la goma\", ese bastón", "Teníamos horror de la \"goma\", ese bastón", 1],
  ["sino una bagazza\" que andaba", "sino una \"bagazza\" que andaba", 1],
  ["vestía un velludo deshabillé\" con alamares", "vestía un velludo \"deshabillé\" con alamares", 1],
  ["va a sufrir un surmenage\".", "va a sufrir un \"surmenage\".", 1],
  ["Cerrá, cerrá la puerta strunzo\".", "Cerrá, cerrá la puerta \"strunzo\".", 1],
];

/**
 * A paragraph starting a line of its own: LINE at its start, after any quotation mark that opens it, so that the
 * quotation tracking still reads the mark as opening a quotation.
 */
const markLine = (paragraph) => paragraph.replace(/^(["«“‘]*)/, `$1${LINE}`);

/** A paragraph's typewriter dashes as dashes: --, and a hyphen that opens a line of dialogue. */
const dashes = (paragraph) => paragraph.replace(/--/g, "—").replace(/^-(?=\S)/, "—");

/**
 * The novel's chapters, [{ label, paragraphs }], each paragraph a string or BREAK, from the rendered pages (as
 * wsRenderedPages returns them, in the order of PAGES). Throws when a page is not laid out as checked.
 */
export function sections(pages) {
  if (pages.length !== PAGES.length) throw new Error(`el-juguete-rabioso: expected ${PAGES.length} pages, got ${pages.length}`);
  const read = pages.map((page, i) => {
    const { paragraphs, missingPages, headings } = renderedText(page.html);
    if (missingPages.length || headings.length) throw new Error(`el-juguete-rabioso: ${PAGES[i][1]} is not laid out as checked`);
    return [page.title, paragraphs];
  });
  pinned(read, PARAGRAPHS_SHA256, "el-juguete-rabioso: the Wikisource pages");
  let text = read.map(([, paragraphs]) => paragraphs.join("\n\n")).join("\n\n\u0002\n\n");
  const hyphenated = (text.match(HYPHENATED) ?? []).length;
  if (hyphenated !== HYPHENATIONS) throw new Error(`el-juguete-rabioso: expected ${HYPHENATIONS} words split at a line's end, found ${hyphenated}`);
  text = text.replace(HYPHENATED, "$1$2").replace(/[“”]/g, '"');
  for (const [wrong, right, times] of ERRATA) {
    const hits = text.split(wrong).length - 1;
    if (hits !== times) throw new Error(`el-juguete-rabioso: "${wrong}" occurs ${hits} times, not ${times}`);
    text = text.replaceAll(wrong, right);
  }
  return text.split("\n\n\u0002\n\n").map((chapter, i) => {
    let paragraphs = chapter.split("\n\n");
    if (i === PAGES.length - 1) {
      if (paragraphs.at(-1) !== "FIN.") throw new Error("el-juguete-rabioso: the last chapter no longer ends with FIN.");
      paragraphs = paragraphs.slice(0, -1);
    }
    let setApart = false;
    const out = paragraphs.map((paragraph) => {
      if (paragraph === BREAK) {
        setApart = false;
        return BREAK;
      }
      if (paragraph.includes("\n")) {
        // Verse, one line to a line.
        setApart = true;
        return markLine(paragraph.split("\n").map(dashes).join(`${LINE} `));
      }
      const line = setApart ? markLine(dashes(paragraph)) : dashes(paragraph);
      setApart = false;
      return line;
    });
    const label = PAGES[i][0];
    if (out.some((p) => p !== BREAK && (/[[\]{}<>_#=|*“”]|\u001E|--|(^|\s)-|- /.test(p) || (p.match(/"/g) ?? []).length % 2))) throw new Error(`el-juguete-rabioso: markup or a stray mark left in ${label}`);
    return { label, paragraphs: out };
  });
}

/** A passage's line marks as line breaks (a quotation mark groupProse put before a mark stays in front). */
export const restoreLines = (text) =>
  text
    .replace(new RegExp(`^([«“"‘]*)${LINE} ?`), "$1")
    .replace(new RegExp(` ?([«“"‘]*)${LINE} ?`, "g"), "\n$1")
    .trim();

/** The paragraphs of a chapter split at its scene breaks. */
const scenes = (paragraphs) =>
  paragraphs.reduce((runs, p) => (p === BREAK ? runs.push([]) : runs.at(-1).push(p), runs), [[]]).filter((run) => run.length);

/** The novel's units, chapter by chapter and scene by scene, each scene after the first after a hard break; throws if any text is left out. */
export function buildUnits(pages, helpers) {
  const parsed = sections(pages);
  const quoteStyle = helpers.detectQuoteStyle(parsed.flatMap((s) => s.paragraphs).filter((p) => p !== BREAK).join(" "));
  const dropped = [];
  const units = parsed.flatMap(({ label, paragraphs }) =>
    scenes(paragraphs).flatMap((scene, s) =>
      helpers
        .renderUnits(groupCut(scene, helpers, { quoteStyle, commas: true, fragments: "before", onDrop: (t) => dropped.push(t), marks: true }), restoreLines)
        .map((unit, i) => ({ section: label, ...unit, ...(s > 0 && i === 0 ? { breakBefore: true } : {}) })),
    ),
  );
  if (dropped.length) throw new Error(`el-juguete-rabioso: ${dropped.length} passage(s) left out, e.g. ${dropped[0].slice(0, 60)}`);
  return units;
}

export default {
  id: "el-juguete-rabioso",
  title: TITLE,
  englishTitle: "Mad Toy",
  language: "es",
  author: "Roberto Arlt",
  category: "novels",
  yearLabel: "1926",
  description: "Desde el club de ladrones de la adolescencia de Silvio Astier hasta su traición al Rengo, la novela de un muchacho de Buenos Aires que quiere ser alguien.",
  caution: "unproofread",
  books: [
    {
      title: TITLE,
      load: (helpers) => wsRenderedPages(helpers, PAGES.map(([, title, revid]) => [revid, title])),
      units: (pages, helpers) => {
        const units = buildUnits(pages, helpers);
        console.log(`el-juguete-rabioso: ${units.length} passages`);
        return units;
      },
    },
  ],
};
