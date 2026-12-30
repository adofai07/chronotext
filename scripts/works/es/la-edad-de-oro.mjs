// La Edad de Oro, José Martí (New York, July–October 1889): Project Gutenberg #19898.
//
// Source: the Gutenberg file of 23 November 2006 (https://www.gutenberg.org/ebooks/19898), prepared by Chuck Greif,
// read with scripts/works/es/_gutenberg.mjs and pinned by the SHA-256 of the file as fetchText returns it (SHA256
// below). The file names no printing; its accentuation is modern (fue, dio). Martí died in 1895.
//
// The whole magazine is kept: the four monthly issues Martí wrote for the children of America, from "A los niños que
// lean «La Edad de Oro»" to the last of the issues' closing "La última página", one book each, every article, story
// and poem in it in the order of the file's contents.
//
// Left out: the title lines and the contents at the head of the file, and the dedication of Los zapaticos de rosa
// ("A mademoiselle Marie: José Martí"). Kept, each on a line of its own under its title, the lines in which Martí
// names his sources: "(Del francés, de Laboulaye)" and the subtitle of Meñique, the "Fábula nueva del filósofo
// norteamericano Emerson", "Idea de la poetisa norteamericana Helen Hunt Jackson", "Cuento de magia del francés
// Laboulaye." and "Versión libre de un cuento de Andersen".
//
// Typography only: the transcription's -- is a dash (—), and italics lose their underscores; one slip of the
// transcription is put right (ERRATA: a question in La muñeca negra closed with « for »). The poems, which the
// transcription marks /P … P/ (Dos milagros, Cada uno a su oficio, Los dos príncipes, La perla de la mora, Los
// zapaticos de rosa, and the shrimp's spell in El camarón encantado), keep their lines, a stanza set off from the one
// before it by a blank line, and the text after them starts a new line. Each is a block for groupBlocks
// (scripts/works/es/_prose-verse.mjs), which groups them with groupCut and gives each passage back its line breaks.
// A scene break (the asterisks in Bebé y el señor don Pomposo) ends a passage.
//
// Grouping: groupBlocks cuts a sentence longer than a card at its clauses, and after a comma where it has no ; or :
// to cut at (`commas`: Martí's long sentences of the Iliad's story run on with commas alone); a fragment too short
// for a card of its own joins the passage before it (`fragments: "before"`), and it throws if anything is left out.
//
// Sections: each issue is a book ("Número 1" to "Número 4", in the order they appeared, July to October 1889), and
// each piece in it a section, cited by its title as the magazine prints it (its full stop left out); Meñique's seven
// parts by its title and their numbers ("Meñique · 3").

import { cleanInline } from "../../lib/gutenberg.mjs";
import { byScene } from "../../lib/scenes.mjs";
import { gutenbergText } from "./_gutenberg.mjs";
import { groupBlocks, proseBlock, verseBlock } from "./_prose-verse.mjs";

const ID = 19898;
const SHA256 = "0babd5e5b2b0ba5915e63776221de2af04c84d17c22fe13280b49ccfa15da689";
/** A scene break. */
const BREAK = Symbol("break");

/** The pieces in order, by issue, as their headings set them; each issue closes with "La última página". */
export const ISSUES = [
  [
    "A los niños que lean «La Edad de Oro».", "Tres héroes", "Dos milagros", "Meñique", "Cada uno a su oficio", "La Ilíada, de Homero",
    "Un juego nuevo y otros viejos", "Bebé y el señor don Pomposo", "La última página",
  ],
  ["La historia del hombre, contada por sus casas", "Los dos príncipes.", "Nené traviesa.", "La perla de la mora", "Las ruinas indias.", "Músicos, poetas y pintores.", "La última página"],
  ["La exposición de París.", "El camarón encantado", "El Padre las Casas.", "Los zapaticos de rosa", "La última página"],
  ["Un paseo por la tierra de los anamitas", "Historia de la cuchara y el tenedor", "La muñeca negra", "Cuentos de elefantes", "Los dos ruiseñores", "La galería de las máquinas", "La última página"],
];
/** The issues' book titles. */
export const BOOKS = ISSUES.map((_, i) => `Número ${i + 1}`);
/**
 * Where the one sentence groupCut finds no clause to cut at is cut: the 2,300-character sentence of Un paseo por la
 * tierra de los anamitas on the music of the Annamese theatre, whose dash after "llegó a ser el pobre," opens an aside
 * that never closes, so that groupCut takes every comma after it for one inside an incise. It is cut after each of
 * these commas, into pieces of about 450 characters.
 */
const SPLITS = [
  "y otro como de ataque cuando viene un rey de ganar una batalla,",
  "para que se entusiasme de veras con los pensamientos del drama,",
  "a un europeo le da dolor de cabeza, y le parece odiosa,",
  "y se dejó morir de hambre a los pies de Buda, cuando no había remedio ya,",
];
/**
 * A slip of the transcription, put right: in La muñeca negra the father's question closes with an opening mark, «y mi
 * niña me deja solo? «Ella escondió…, where the narrative takes up again.
 */
const ERRATA = [["mi niña me deja solo? «Ella escondió", "mi niña me deja solo?» Ella escondió", 1]];
/** The dedication under Los zapaticos de rosa, left out. */
const DEDICATION = "_A mademoiselle Marie: José Martí_";
const NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII"];
/** A piece's title as a section label: as printed, without its closing full stop. */
const labelOf = (heading) => heading.replace(/\.$/, "");

/**
 * The issues, [{ book, sections: [{ label, items }] }], from the Gutenberg text without its boilerplate. Each item is
 * BREAK or a block for groupBlocks ({ text, verse, before }). Throws when the text is not laid out as checked.
 */
export function issues(text) {
  for (const [wrong, right, times] of ERRATA) {
    if (text.split(wrong).length - 1 !== times) throw new Error(`la-edad-de-oro: "${wrong}" does not occur ${times} times`);
    text = text.replaceAll(wrong, right);
  }
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  // The contents list the same titles at the head; the text starts at the second "A los niños que lean…".
  let from = lines.indexOf(ISSUES[0][0]);
  const headings = ISSUES.flat();
  const starts = headings.map((heading) => {
    const at = lines.findIndex((line, i) => i > from && line === heading && lines[i - 1] === "" && lines[i + 1] === "");
    if (at < 0) throw new Error(`la-edad-de-oro: the heading ${heading} is missing`);
    from = at;
    return at;
  });
  let dedications = 0;
  const sections = headings.map((heading, h) => {
    const label = labelOf(heading);
    // The poems' lines, kept apart from the prose: the /P … P/ the transcription marks them with.
    const body = lines.slice(starts[h] + 1, starts[h + 1] ?? lines.length);
    const blocks = [];
    let poem = false;
    let current = [];
    const flush = () => {
      if (current.length) blocks.push({ poem, lines: current });
      current = [];
    };
    for (const line of body) {
      if (line.trim() === "/P" || line.trim() === "P/") {
        flush();
        poem = line.trim() === "/P";
      } else if (!line.trim()) flush();
      else current.push(line);
    }
    flush();
    if (poem) throw new Error(`la-edad-de-oro: a poem in ${label} is not closed`);
    const parts = [{ label, items: [] }];
    let previous = null; // "prose", "verse" or "apart"
    blocks.forEach((block, b) => {
      const words = block.lines.join(" ").trim();
      const numeral = NUMERALS.indexOf(words.replace(/^--(.*)--$/, "$1"));
      if (!block.poem && /^--[IVX]+--$/.test(words) && numeral >= 0) {
        parts.push({ label: `${label} · ${numeral + 1}`, items: [] });
        previous = null;
        return;
      }
      const items = parts.at(-1).items;
      if (words === DEDICATION && b === 0) {
        dedications++;
        return;
      }
      if (/^(\*\s*){3,}$/.test(words)) {
        items.push(BREAK);
        previous = null;
      } else if (block.poem) {
        items.push(verseBlock(block.lines.map((line) => cleanInline(line)), previous === "verse" ? "\n\n" : "\n"));
        previous = "verse";
      } else {
        if (block.lines.some((line) => /^\s/.test(line))) throw new Error(`la-edad-de-oro: an indented block outside a poem in ${label}: ${block.lines[0]}`);
        // The lines under a title that name the piece's source keep a line of their own, and so does what follows.
        const apart = b < 2 && previous !== "prose" && (/^\(.*\)$/.test(words) || /^_.*_\.?$/.test(words) || !/[.!?:;»]$/.test(words));
        // A paragraph holding one of SPLITS is cut after it, the pieces running on as the paragraph does.
        const pieces = SPLITS.reduce((list, phrase) => list.flatMap((piece) => {
          const at = piece.indexOf(phrase);
          return at < 0 ? [piece] : [piece.slice(0, at + phrase.length), piece.slice(at + phrase.length).trim()];
        }), [cleanInline(block.lines.join(" "))]);
        pieces.forEach((piece, k) => items.push(proseBlock(piece, k > 0 ? " " : previous === "verse" || previous === "apart" ? "\n" : " ")));
        previous = apart ? "apart" : "prose";
      }
    });
    return { label, parts: parts.filter((part) => part.items.some((item) => item !== BREAK)) };
  });
  if (dedications !== 1) throw new Error("la-edad-de-oro: the dedication of Los zapaticos de rosa is not where it was");
  const whole = sections.flatMap((s) => s.parts.flatMap((p) => p.items.filter((item) => item !== BREAK).map((item) => item.text))).join(" ");
  for (const phrase of SPLITS) if (whole.split(phrase).length !== 2) throw new Error(`la-edad-de-oro: "${phrase}" is not found once`);
  const texts = sections.flatMap((s) => s.parts.flatMap((p) => p.items.filter((item) => item !== BREAK).map((item) => item.text)));
  if (texts.some((x) => /[[\]_#*]|--|\/P|P\//.test(x))) throw new Error("la-edad-de-oro: markup left in the text");
  // The pieces under the issues they belong to.
  let s = 0;
  return ISSUES.map((pieces, i) => ({ book: BOOKS[i], sections: pieces.flatMap(() => sections[s++].parts) }));
}

/** The items of a section split at its scene breaks, each run starting a passage. */
const scenes = (items) =>
  items.reduce((runs, item) => (item === BREAK ? runs.push([]) : runs.at(-1).push(item), runs), [[]]).filter((run) => run.length);

/**
 * One issue's units, piece by piece and scene by scene, the first passage of each scene after the first opening after a
 * hard break (byScene); groupBlocks throws if any text is left out.
 */
export function issueUnits({ book, sections }, helpers, quoteStyle) {
  return sections.flatMap(({ label, items }) =>
    byScene(scenes(items), (run) =>
      groupBlocks(run.map((block, i) => (i === 0 ? { ...block, before: " " } : block)), helpers, { what: `la-edad-de-oro: ${book}, ${label}`, quoteStyle, commas: true, fragments: "before" }).map(
        (unit) => ({ section: label, ...unit }),
      ),
    ),
  );
}

/** The magazine's quotation style, from all its issues. */
const quoteStyleOf = (parsed, helpers) =>
  helpers.detectQuoteStyle(parsed.flatMap((p) => p.sections.flatMap((s) => s.items.filter((item) => item !== BREAK).map((item) => item.text))).join(" "));

export default {
  id: "la-edad-de-oro",
  title: "La Edad de Oro",
  englishTitle: "The Golden Age",
  language: "es",
  author: "José Martí",
  category: "fairy-tales-kids",
  yearLabel: "1889",
  description: "Desde la carta a los niños que abre el primer número hasta La última página del cuarto, la revista entera que Martí escribió para los niños de América.",
  books: BOOKS.map((book, i) => ({
    title: book,
    load: (helpers) => gutenbergText(helpers, ID, SHA256),
    units: (text, helpers) => {
      const parsed = issues(text);
      return issueUnits(parsed[i], helpers, quoteStyleOf(parsed, helpers));
    },
  })),
};
