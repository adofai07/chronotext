// Respuesta a sor Filotea de la Cruz (Reply to Sor Filotea): Sor Juana Inés de la Cruz's letter of 1 March 1691 to
// "sor Filotea de la Cruz", the bishop of Puebla, Manuel Fernández de Santa Cruz, who had printed her critique of a
// sermon of Vieira (the Carta atenagórica) with a letter of his own under that name, urging her to leave profane
// letters for sacred ones. She answers with the story of her life as a scholar and a defence of women's learning.
// It was first printed in the Fama y obras póstumas (Madrid, 1700); the year here is the letter's.
//
// Source: Spanish Wikisource, "Respuesta a sor Filotea de la Cruz", pinned to revision 1189454 (2021-09-28) and read as
// MediaWiki renders it (wsRendered and renderedText in scripts/works/es/_wikisource.mjs, cached as
// .cache/web/es/ws/parse-1189454.json); the paragraphs taken are pinned by their SHA-256 (TEXT_SHA256). The page is
// typed straight in, names no printing, and modernises the spelling (fue, not fué; Méjico kept). It is complete,
// from "MUY ILUSTRE Señora, mi Señora" to the dateline and the signature.
//
// Cleaning (each change checked to apply exactly as many times as listed):
// - the title line the page sets over the letter in straight quotes ("Respuesta de la poetisa a la muy ilustre Sor
//   Filotea de la Cruz") is the transcriber's heading, not the letter, and goes; the work's title says it;
// - typography only: the Distributed Proofreaders' double hyphens become the dashes they stand for ("--que he tenido
//   muchas--" → "—que he tenido muchas—", 22, beside the four dashes the page already sets), and the two quotations
//   typed in straight quotes (the reproach of those who loved her, "No conviene a la santa ignorancia que deben,
//   este estudio…", and the matron's answer to her suitor, "por mí no se untarán los quicios…") take curly ones, the
//   letter's only quotation marks (TYPOGRAPHY);
// - the signature, "Juana Inés de la Cruz", a paragraph of its own after "B. V. M. vuestra más favorecida", keeps its
//   line in the passage that closes the letter.
// The Latin she quotes stays as the page sets it, in the sentence or as a paragraph of its own (Ovid's distich "Ut
// desint vires, tamen est laudanda voluntas…", after "como dijo el Poeta:").
//
// Sections: the letter has no parts, so each passage is cited by the stage of the letter it falls in, the passages in
// five equal runs, as a short tale's are: Comienzo, Primera parte, Mitad, Última parte, Final (TALE_STAGES.es in
// scripts/lib/corpus-rules.mjs). At the usual size it would come to 247 passages, fewer than a full work's 250, so it
// is grouped as the built-in short tales are (TALE_CHUNKS in scripts/build-books.mjs: one or two sentences a passage,
// which groupProse scales for Spanish to about 66–165 characters), as the Japanese stories with no parts are. The
// profile keeps the card's hardMax rather than its own 480 (groupCut cuts for the card's), as 舞姫 and 走れメロス raise
// theirs, so that a long period cut at its clauses fills a card rather than three. So grouped, her long periods make
// 323 passages, which meet the corpus tests' rules for a short tale (SHORT_TALES in src/data/books.test.ts, where it
// belongs by how it is cut) and for a full work alike. The last, the closing formula and the signature ("B. V. M.
// vuestra más favorecida / Juana Inés de la Cruz"), is the one passage that ends on no mark.
//
// Grouping: groupCut (scripts/works/es/_long-sentences.mjs), which cuts each sentence longer than a card at its
// clauses, and at a comma where no ; or : will do (her periods run long), then groups as groupProse does, with the
// short tales' profile. Nothing
// may be left out: a passage groupProse would drop stops the build, and every word is checked to arrive.

import { TALE_STAGES } from "../../lib/corpus-rules.mjs";
import { groupCut } from "./_long-sentences.mjs";
import { pinned, renderedText, wsRendered } from "./_wikisource.mjs";

const ID = "respuesta-a-sor-filotea";
const PAGE = "Respuesta a sor Filotea de la Cruz";
const REVID = 1189454;
/** The SHA-256 of the paragraphs taken (all but the title line), as renderedText gives them. */
const TEXT_SHA256 = "cc8e0011c475f5829c08973fa9074bb1e409fb6b9d4c75fcbd028c0e077aba46";
/** The title line the page sets first. */
const TITLE_LINE = '"Respuesta de la poetisa a la muy ilustre Sor Filotea de la Cruz "';
const FIRST = "MUY ILUSTRE Señora, mi Señora:";
const SIGNATURE = "Juana Inés de la Cruz";

/** Typography: [pattern, replacement, how many times it must match]. */
const TYPOGRAPHY = [
  [/--/g, "—", 22],
  [/"([^"]+)"/g, "“$1”", 2],
];

/** Applies one [pattern, replacement, count] to the text, checking the count. */
function retype(text, [pattern, replacement, count]) {
  const found = (text.match(pattern) ?? []).length;
  if (found !== count) throw new Error(`${ID}: ${pattern} matches ${found} time(s), expected ${count}`);
  return text.replace(pattern, replacement);
}

/**
 * The letter's paragraphs, cleaned, from the page's (renderedText): without the title line, the signature on a
 * line of its own in the last paragraph. Throws when the page is not laid out as checked.
 */
export function letterParagraphs({ paragraphs, headings }) {
  if (headings.length) throw new Error(`${ID}: unexpected headings: ${headings.map((h) => h.title).join(", ")}`);
  if (paragraphs[0] !== TITLE_LINE) throw new Error(`${ID}: the page no longer opens with its title line`);
  const body = paragraphs.slice(1);
  if (body.some((p) => typeof p !== "string")) throw new Error(`${ID}: a scene break in the text`);
  pinned(body, TEXT_SHA256, `${ID}: the text of revision ${REVID}`);
  if (!body[0].startsWith(FIRST) || body.at(-1) !== SIGNATURE || !body.at(-2).endsWith("B. V. M. vuestra más favorecida")) {
    throw new Error(`${ID}: the letter does not run from "${FIRST}" to the signature`);
  }
  const text = TYPOGRAPHY.reduce(retype, body.join("\n\n"));
  const out = text.split("\n\n");
  const signature = out.pop();
  out[out.length - 1] += `\n${signature}`;
  return out;
}

/** The built-in short tales' profile (TALE_CHUNKS in scripts/build-books.mjs) but its hardMax; groupProse scales it for Spanish. */
const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25 };
/** The stage of the letter passage `i` of `total` falls in: the passages in five equal runs (stageOf in scripts/build-books.mjs). */
const stageOf = (i, total) => TALE_STAGES.es[Math.floor((i * TALE_STAGES.es.length) / total)];

/** The text without blanks and the quotation marks a cut may add, to compare coverage. */
const bare = (text) => text.replace(/[“”\s]+/g, "");

/** The letter's passages, cited by stage; nothing left out. */
export function letterUnits(paragraphs, helpers) {
  const passages = groupCut(paragraphs, helpers, {
    ...TALE_CHUNKS,
    commas: true,
    fragments: "before",
    onDrop: (text) => {
      throw new Error(`${ID}: a passage would be left out: ${text.slice(0, 80)}…`);
    },
  });
  if (bare(passages.join("")) !== bare(paragraphs.join(""))) throw new Error(`${ID}: the passages do not hold the text`);
  return passages.map((text, i) => ({ section: stageOf(i, passages.length), text }));
}

export default {
  id: ID,
  title: "Respuesta a sor Filotea de la Cruz",
  englishTitle: "Reply to Sor Filotea",
  language: "es",
  author: "Sor Juana Inés de la Cruz",
  category: "memoirs-letters",
  yearLabel: "1691",
  description:
    "Desde la disculpa por su largo silencio hasta la firma de 1691, la carta en que sor Juana cuenta su vida de estudiosa y defiende el saber de las mujeres.",
  books: [
    {
      title: "Respuesta a sor Filotea de la Cruz",
      load: (helpers) => wsRendered(helpers, REVID, { title: PAGE }),
      units: ({ html }, helpers) => letterUnits(letterParagraphs(renderedText(html)), helpers),
    },
  ],
};
