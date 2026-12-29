// Cuentos de amor de locura y de muerte, Horacio Quiroga (Buenos Aires, 1917): Project Gutenberg #13507.
//
// Source: the Gutenberg file of 20 September 2004 (https://www.gutenberg.org/ebooks/13507), transcribed by Stan
// Goodman, Paz Barrios and Distributed Proofreaders from a printing whose title page reads "1917" and names no
// publisher, read with scripts/works/es/_gutenberg.mjs and pinned by the SHA-256 of the file as fetchText returns it
// (SHA256 below). The spelling is the print's (fué, condescencia). Quiroga died in 1937.
//
// The whole book is kept: its eighteen stories, from Una estación de amor to La meningitis y su sombra, one book
// each, in the order of the book and of its index.
//
// Cleaning:
// - Left out: the title page, the index at the head and the closing "FIN".
// - Typography only: the transcription's -- is a dash (—), its #…# around a heading (the print's bold) and its
//   _italics_ lose their marks. One slip of the transcription is put right: "¿Oué podía esperar" for "¿Qué".
// - The letters and notes the stories quote, set indented (the notes Nébel receives, Funes's and the doctor's in La
//   meningitis y su sombra), keep each of their paragraphs on a line of its own (LINE, restored after grouping), and
//   the paragraph after them starts a new line. A letter is one paragraph for groupProse, so that it reads the
//   quotation around it as one, and its paragraphs are set apart again where they meet in a passage (restoreSeams).
//
// Sections: a story is cited by its title, or by its own parts where it has them: the four seasons of Una estación
// de amor, numbered where the print numbers their parts ("Verano · 2": the part before II is 1), and the dated
// entries of the diary in El perro rabioso ("Marzo 9", "8 p.m.", "Marzo 20 (6 a.m.)", the dash after a date left
// out), the story's opening before them cited by its title. A scene break (the print's asterisks) ends a passage, and
// the passage after it is marked as opening after a hard break (`breakBefore`), which no merge crosses (reviewable in
// scripts/lib/review.mjs).
//
// Grouping: each section, scene by scene, with groupCut (scripts/works/es/_long-sentences.mjs), which cuts a
// sentence longer than a card at its clauses; a fragment too short for a card of its own joins the passage before
// it (`fragments: "before"`), and the module throws if anything is still left out.

import { cleanInline } from "../../lib/gutenberg.mjs";
import { gutenbergText } from "./_gutenberg.mjs";
import { groupCut } from "./_long-sentences.mjs";

const ID = 13507;
const SHA256 = "5fa2d668df2ee2ea4f897a73580e977b841e96ea6922577a8b015e70c51e4968";

/**
 * Marks a line break until the passages are made (U+2063 INVISIBLE SEPARATOR, which is not whitespace): at the start
 * of a line set apart.
 */
export const LINE = "\u2063";
/** A scene break. */
const BREAK = Symbol("break");

/** The stories, in order, as the index names them. Their headings are these in capitals, the accents sometimes dropped. */
export const STORIES = [
  "Una estación de amor", "Los ojos sombríos", "El solitario", "La muerte de Isolda", "El infierno artificial", "La gallina degollada",
  "Los buques suicidantes", "El almohadón de pluma", "El perro rabioso", "A la deriva", "La insolación", "El alambre de púa", "Los Mensú",
  "Yaguaí", "Los pescadores de vigas", "La miel silvestre", "Nuestro primer cigarro", "La meningitis y su sombra",
];
/** Slips of the transcription: [wrong, right, times]. */
const ERRATA = [["¿Oué", "¿Qué", 1]];

/** Letters without accents, in capitals, to match a heading. */
const headingKey = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toUpperCase();
/** A heading the transcription sets between #…#, as a section label ("Marzo 20--(6 a.m.)" → "Marzo 20 (6 a.m.)"). */
const subLabel = (heading) => heading.replace(/--/g, " ").replace(/\s+/g, " ").trim();
/** A paragraph starting a line of its own: LINE after any quotation mark that opens it, so it still reads as opening. */
const markLine = (paragraph) => paragraph.replace(/^(["«“‘]*)/, `$1${LINE}`);

/**
 * The stories, [{ title, sections: [{ label, paragraphs, seams }] }], from the Gutenberg text without its
 * boilerplate. Each paragraph is a string or BREAK; a letter is one paragraph, and `seams` lists where its
 * paragraphs meet ([the end of one, the start of the next]), for restoreSeams. Throws when the text is not laid out
 * as checked.
 */
export function stories(text) {
  for (const [wrong, right, times] of ERRATA) {
    if (text.split(wrong).length - 1 !== times) throw new Error(`cuentos-de-amor-de-locura-y-de-muerte: "${wrong}" does not occur ${times} times`);
    text = text.replaceAll(wrong, right);
  }
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const end = lines.lastIndexOf("FIN");
  if (end < 0 || lines.slice(end + 1).some((line) => line.trim())) throw new Error("cuentos-de-amor-de-locura-y-de-muerte: the book no longer ends with FIN");
  let from = lines.indexOf("#INDICE#") + STORIES.length + 1;
  const starts = STORIES.map((title) => {
    const at = lines.findIndex((line, i) => i >= from && /^#.*#$/.test(line) && headingKey(line.slice(1, -1)) === headingKey(title));
    if (at < 0) throw new Error(`cuentos-de-amor-de-locura-y-de-muerte: the heading of ${title} is missing`);
    from = at + 1;
    return at;
  });
  return STORIES.map((title, s) => {
    const body = lines.slice(starts[s] + 1, starts[s + 1] ?? end);
    const blocks = body.join("\n").split(/\n[ \t]*\n/).map((block) => block.split("\n").filter((line) => line.trim())).filter((block) => block.length);
    // The story's segments, at each heading of its own: a #season# or #date#, or a numbered part (II, III).
    const segments = [{ heading: null, number: 1, blocks: [] }];
    for (const block of blocks) {
      const line = block.length === 1 ? block[0].trim() : "";
      if (/^#.+#$/.test(line)) segments.push({ heading: subLabel(line.slice(1, -1)), number: 1, blocks: [] });
      else if (/^(II|III|IV|V)$/.test(line)) segments.push({ heading: segments.at(-1).heading, number: ["II", "III", "IV", "V"].indexOf(line) + 2, blocks: [] });
      else segments.at(-1).blocks.push(block);
    }
    const numbered = new Set(segments.filter((seg) => seg.number > 1).map((seg) => seg.heading));
    const sections = segments
      .filter((seg) => seg.blocks.length)
      .map((seg) => {
        const label = seg.heading === null ? title : numbered.has(seg.heading) ? `${seg.heading} · ${seg.number}` : seg.heading;
        const paragraphs = [];
        const seams = [];
        let letter = [];
        let setApart = false;
        const endLetter = () => {
          if (!letter.length) return;
          // A seam is the last word of one paragraph and the first of the next, which no passage boundary splits (the
          // section checks that each is found once in its text).
          for (let i = 1; i < letter.length; i++) seams.push([/\S+$/.exec(letter[i - 1])[0], /^\S+/.exec(letter[i])[0]]);
          paragraphs.push(markLine(letter.join(" ")));
          letter = [];
          setApart = true;
        };
        for (const block of seg.blocks) {
          if (block.length === 1 && /^\s*(\*\s*){3,}$/.test(block[0])) {
            endLetter();
            paragraphs.push(BREAK);
            setApart = false;
          } else if (block.every((line) => /^ {4,}\S/.test(line))) {
            // A letter's or a note's paragraph, or its signature.
            letter.push(cleanInline(block.join(" ")));
          } else {
            endLetter();
            if (block.some((line) => /^\s/.test(line))) throw new Error(`cuentos-de-amor-de-locura-y-de-muerte: an indented block in ${title}: ${block[0]}`);
            const paragraph = cleanInline(block.join(" "));
            paragraphs.push(setApart ? markLine(paragraph) : paragraph);
            setApart = false;
          }
        }
        endLetter();
        if (paragraphs.some((p) => p !== BREAK && /[[\]_#*]|--/.test(p))) throw new Error(`cuentos-de-amor-de-locura-y-de-muerte: markup left in ${title}, ${label}`);
        const whole = paragraphs.filter((p) => p !== BREAK).join(" ");
        for (const [tail, head] of seams) if (whole.split(`${tail} ${head}`).length !== 2) throw new Error(`cuentos-de-amor-de-locura-y-de-muerte: the seam "${tail} ${head}" is not unique in ${label}`);
        return { label, paragraphs, seams };
      });
    return { title, sections };
  });
}

/** A passage's line marks as line breaks (a quotation mark groupProse put before a mark stays in front). */
export const restoreLines = (text) =>
  text
    .replace(new RegExp(`^([«“"‘]*)${LINE} ?`), "$1")
    .replace(new RegExp(` ?([«“"‘]*)${LINE} ?`, "g"), "\n$1")
    .trim();

/** A passage with a line break where two paragraphs of a letter meet in it (`seams`, from stories). */
export const restoreSeams = (text, seams) => seams.reduce((t, [tail, head]) => t.replace(`${tail} ${head}`, `${tail}\n${head}`), text);

/** The paragraphs of a section split at its scene breaks. */
const scenes = (paragraphs) =>
  paragraphs.reduce((runs, p) => (p === BREAK ? runs.push([]) : runs.at(-1).push(p), runs), [[]]).filter((run) => run.length);

/** One story's units, section by section and scene by scene, each scene after the first after a hard break; throws if any text is left out. */
export function storyUnits(story, helpers, quoteStyle) {
  const dropped = [];
  const units = story.sections.flatMap(({ label, paragraphs, seams }) =>
    scenes(paragraphs).flatMap((scene, s) =>
      helpers
        .renderUnits(groupCut(scene, helpers, { quoteStyle, fragments: "before", onDrop: (t) => dropped.push(t) }), (t) => restoreLines(restoreSeams(t, seams)))
        .map((unit, i) => ({ section: label, ...unit, ...(s > 0 && i === 0 ? { breakBefore: true } : {}) })),
    ),
  );
  if (dropped.length) throw new Error(`cuentos-de-amor-de-locura-y-de-muerte: ${story.title}: ${dropped.length} passage(s) left out, e.g. ${dropped[0].slice(0, 60)}`);
  return units;
}

/** The book's quotation style, from all its stories (the straight marks of its dialogue and letters). */
const quoteStyleOf = (parsed, helpers) =>
  helpers.detectQuoteStyle(parsed.flatMap((story) => story.sections.flatMap((s) => s.paragraphs)).filter((p) => p !== BREAK).join(" "));

export default {
  id: "cuentos-de-amor-de-locura-y-de-muerte",
  title: "Cuentos de amor de locura y de muerte",
  englishTitle: "Stories of Love, Madness and Death",
  language: "es",
  author: "Horacio Quiroga",
  category: "series-canons",
  yearLabel: "1917",
  description: "Desde Una estación de amor hasta La meningitis y su sombra, los dieciocho cuentos de Quiroga, con La gallina degollada y El almohadón de pluma.",
  books: STORIES.map((title, s) => ({
    title,
    load: (helpers) => gutenbergText(helpers, ID, SHA256),
    units: (text, helpers) => {
      const parsed = stories(text);
      return storyUnits(parsed[s], helpers, quoteStyleOf(parsed, helpers));
    },
  })),
};
