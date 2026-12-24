// Cuentos de la selva (para los niños), Horacio Quiroga (Cooperativa Editorial Limitada, Buenos Aires, 1918): from
// Spanish Wikisource.
//
// Source: Spanish Wikisource, one page per story, each pinned to a revision (STORIES) and read as MediaWiki renders
// it (wsRenderedPages in scripts/works/es/_wikisource.mjs, cached as .cache/web/es/ws/parse-<revid>.json); the
// module pins the SHA-256 of the paragraphs it reads (PARAGRAPHS_SHA256), so that a refreshed cache bringing a later
// edit fails loudly. The pages are transcluded from the scan of the first edition (Índice:Cuentos de la selva para
// los niños (1918).pdf) and keep its spelling (fué, vió). Quiroga died in 1937.
//
// The whole book is kept: its eight stories, one book each, in the order of its index. Left out: the main page, which
// is the title page and the index.
//
// Cleaning: the transcription is marked proofread, but keeps slips of the scan's text recognition, put right here
// where the text itself decides the reading (ERRATA, each checked to occur as often as listed): words misread into
// no word ("vivíam", "llaió", "queduron", "tieden", "nuy bien", "leclhe" and 23 more), a stray full stop ("volaron
// hechos. pedazos") and a centred dot for one ("ligero·—"), a hyphen after a dash ("—-Somos los flamencos") or read
// for the ¿ a question opens with ("—-Qué es eso?"), a ¡ read for that ¿ ("—¡Cómo dice?", checked on the scan of
// the first edition, pp. 20 and 40), and a space before a question mark ("¿Dónde estará Pedrito ? —"). The print's spacing around the dashes of dialogue ("—¡Despiértate!— le dijo.— Hay peligro.") is kept, and so
// are the parrot's syllables ("—¡Bu-en dí-a!"), the knocking ("—¡Tán - tán!"), the capitals the print sets without
// accents ("¡ATENCION!", "al SURUBI") and "¡Ojala nunca lo hubiera hecho!", whose missing accent may be the print's.
// Caution: the pages are marked proofread, but the slips they keep show they were not read against the print, and
// this module mends only what the text itself decides or the scan shows: the reader is told
// (`caution: "unproofread"`).
//
// Sections: a story has no parts of its own, so each is cited by its title, which the citation shows once.
//
// Grouping: each story with groupCut (scripts/works/es/_long-sentences.mjs), which cuts a sentence longer than a card
// at its clauses; a fragment too short for a card of its own joins the passage before it (`fragments: "before"`),
// and the module throws if anything is still left out.

import { groupCut } from "./_long-sentences.mjs";
import { BREAK, pinned, renderedText, wsRenderedPages } from "./_wikisource.mjs";

/** The SHA-256 of the pages' paragraphs as read, [[title, paragraphs], …] (textSha256 in scripts/works/es/_pin.mjs). */
const PARAGRAPHS_SHA256 = "da86a847a05b17e019eab7e3cf67b860e8a1082b4c8fea9513a9e29f275f7b5e";

/** The stories, in the order of the index: [title as the index prints it, page title, pinned revid]. */
export const STORIES = [
  ["La tortuga gigante", "La tortuga gigante", 1379993],
  ["Las medias de los flamencos", "Las medias de los flamencos", 1212438],
  ["El loro pelado", "El loro pelado", 1340003],
  ["La guerra de los yacarés", "La guerra de los yacarés", 1340002],
  ["La gama ciega", "La gama ciega", 1470207],
  ["Historia de dos cachorros de coatí y de dos cachorros de hombre", "Historia de dos cachorros de coatí y de dos cachorros de hombre", 1340019],
  ["El Paso del Yabebirí", "El paso del Yabebirí", 1669015],
  ["La abeja haragana", "La abeja haragana", 1340250],
];
/**
 * Slips of the scan's text recognition: [wrong, right, times in the whole book]. Each wrong reading is no Spanish word
 * (found by checking the book's words against the proofread Gutenberg texts of the other Spanish works), and the
 * sentence decides the right one.
 */
const ERRATA = [
  ["Todos vivíam muy tranquilos", "Todos vivían muy tranquilos", 1],
  ["Entonces llaió al yacaré", "Entonces llamó al yacaré", 1],
  ["volaron hechos. pedazos", "volaron hechos pedazos", 1],
  ["enroscándose ligero·—", "enroscándose ligero.—", 1],
  ["—-Somos los flamencos", "—Somos los flamencos", 1],
  ["—-¡Con mucho gusto", "—¡Con mucho gusto", 1],
  ["—-Qué es eso?", "—¿Qué es eso?", 1],
  ["Pedrito ? —", "Pedrito? —", 1],
  ["—¡Cómo dice?", "—¿Cómo dice?", 1],
  ["—¡Qué cosa?", "—¿Qué cosa?", 1],
  ["¡qué podía ser aquello?", "¿qué podía ser aquello?", 1],
  ["cer-ca áún!", "cer-ca aún!", 1],
  ["comprendían bíen", "comprendían bien", 1],
  ["rama más cerea del suelo", "rama más cerca del suelo", 1],
  ["no conocérían nada", "no conocerían nada", 1],
  ["contáudoles la gran batalla", "contándoles la gran batalla", 1],
  ["Efectivanmente, un minuto", "Efectivamente, un minuto", 1],
  ["ir al galinero", "ir al gallinero", 1],
  ["No haeía sino comer", "No hacía sino comer", 1],
  ["Y como las hanas con que", "Y como las lianas con que", 1],
  ["té con leclhe.", "té con leche.", 1],
  ["dos hijos melizos", "dos hijos mellizos", 1],
  ["no querrá que murainos todos", "no querrá que muramos todos", 1],
  ["en ese nomento oyó", "en ese momento oyó", 1],
  ["tardaban nucho en crecer", "tardaban mucho en crecer", 1],
  ["se curó nuy bien", "se curó muy bien", 1],
  ["dijo el Surubí con orgulo", "dijo el Surubí con orgullo", 1],
  ["estaba leyendo ouando oyó", "estaba leyendo cuando oyó", 1],
  ["se habían pegade escamas", "se habían pegado escamas", 1],
  ["y si nos ponenos esas medias", "y si nos ponemos esas medias", 1],
  ["queduron mudos de asombro", "quedaron mudos de asombro", 1],
  ["el más sahio y viejo", "el más sabio y viejo", 1],
  ["sosteiéndolo sobre el lomo", "sosteniéndolo sobre el lomo", 1],
  ["el fin a que tieden nuestros", "el fin a que tienden nuestros", 1],
  ["como tięnen muy poca", "como tienen muy poca", 1],
  ["no estaban trauquilas", "no estaban tranquilas", 1],
  ["en todo el Yabeberí", "en todo el Yabebirí", 1],
];

/**
 * The stories, [{ title, paragraphs }], from the rendered pages (as wsRenderedPages returns them, in the order of
 * STORIES). Throws when a page is not laid out as checked.
 */
export function stories(pages) {
  if (pages.length !== STORIES.length) throw new Error(`cuentos-de-la-selva: expected ${STORIES.length} pages, got ${pages.length}`);
  const read = pages.map((page, i) => {
    const { paragraphs, missingPages, headings } = renderedText(page.html);
    if (missingPages.length || headings.length || paragraphs.includes(BREAK)) throw new Error(`cuentos-de-la-selva: ${STORIES[i][1]} is not laid out as checked`);
    return [page.title, paragraphs];
  });
  pinned(read, PARAGRAPHS_SHA256, "cuentos-de-la-selva: the Wikisource pages");
  for (const [wrong, , times] of ERRATA) {
    const hits = read.reduce((n, [, paragraphs]) => n + paragraphs.reduce((k, p) => k + p.split(wrong).length - 1, 0), 0);
    if (hits !== times) throw new Error(`cuentos-de-la-selva: "${wrong}" occurs ${hits} times, not ${times}`);
  }
  return read.map(([, source], i) => {
    const title = STORIES[i][0];
    const paragraphs = source.map((p) => ERRATA.reduce((text, [wrong, right]) => text.replaceAll(wrong, right), p));
    if (paragraphs.some((p) => /[[\]{}<>_#=|*\n·]|—-/.test(p))) throw new Error(`cuentos-de-la-selva: markup or a stray mark left in ${title}`);
    return { title, paragraphs };
  });
}

/** One story's units; throws if any text is left out. */
export function storyUnits({ title, paragraphs }, helpers, quoteStyle) {
  const dropped = [];
  const passages = groupCut(paragraphs, helpers, { quoteStyle, fragments: "before", onDrop: (t) => dropped.push(t) });
  if (dropped.length) throw new Error(`cuentos-de-la-selva: ${title}: ${dropped.length} passage(s) left out, e.g. ${dropped[0].slice(0, 60)}`);
  return passages.map((text) => ({ section: title, text }));
}

export default {
  id: "cuentos-de-la-selva",
  title: "Cuentos de la selva",
  englishTitle: "South American Jungle Tales",
  language: "es",
  author: "Horacio Quiroga",
  category: "fairy-tales-kids",
  yearLabel: "1918",
  caution: "unproofread",
  description: "Desde la tortuga gigante que lleva a un cazador enfermo hasta la abeja haragana, los ocho cuentos de animales que Quiroga escribió para los niños.",
  books: STORIES.map(([title], s) => ({
    title,
    load: (helpers) => wsRenderedPages(helpers, STORIES.map(([, page, revid]) => [revid, page])),
    units: (pages, helpers) => {
      const parsed = stories(pages);
      const quoteStyle = helpers.detectQuoteStyle(parsed.flatMap((story) => story.paragraphs).join(" "));
      return storyUnits(parsed[s], helpers, quoteStyle);
    },
  })),
};
