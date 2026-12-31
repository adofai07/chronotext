// María, Jorge Isaacs (Bogotá, 1867): from Spanish Wikisource.
//
// Source: Spanish Wikisource, "María (Isaacs)", one page per chapter, each pinned to a revision (PAGES) and read as
// MediaWiki renders it (wsRenderedPages in scripts/works/es/_wikisource.mjs, cached as
// .cache/web/es/ws/parse-<revid>.json); the module pins the SHA-256 of the paragraphs it reads (PARAGRAPHS_SHA256),
// so that a refreshed cache bringing a later edit fails loudly. The pages carry no scan and name no printing; their
// text is in modern accentuation (fue, dio). Isaacs died in 1895.
//
// The whole novel is kept: Efraín's friend's address to his brothers ("A los hermanos de Efraín", part of the
// fiction: the friend hands on Efraín's memoir) and the 65 chapters, to Efraín's flight from María's grave. Left
// out: the index page and the "Juicio crítico" Wikisource sets before the novel, José María Vergara y Vergara's
// review, which is not Isaacs's, and the closing "FIN".
//
// Cleaning, typography only:
// - The transcription types the dashes of dialogue and of the narrator's incises as hyphens ("-Sí -le respondí-;
//   y me ha prometido…"). A hyphen is a dash (—) wherever it does not join two letters; between two letters it is
//   a hyphen and stays one (Kombu-Manez, guarda-pelo, the syllables of "Co-que-te-ría").
// - The two songs (Tiburcio's copla in XLIX, the boatmen's bunde in LVII), one line to a line, keep their lines
//   (LINE, restored after grouping), and the paragraph after each starts a new line. The bunde's line numbers
//   (" 5", " 10"), set beside its lines by the transcription, are not the song's and go.
//
// Sections: "A los hermanos de Efraín", then the chapters by their numbers in Arabic digits ("1" to "65"), as the
// other languages cite a bare chapter number.
//
// Grouping: each chapter with groupCut (scripts/works/es/_long-sentences.mjs), which cuts a sentence longer than a
// card at its clauses; a fragment too short for a card of its own joins the passage before it (`fragments:
// "before"`), and the module throws if anything is still left out.

import { groupCut } from "./_long-sentences.mjs";
import { BREAK, pinned, renderedText, wsRenderedPages } from "./_wikisource.mjs";

const TITLE = "María";
const WORK_PAGE = "María (Isaacs)";
/** The SHA-256 of the pages' paragraphs as read, [[title, paragraphs], …] (textSha256 in scripts/works/es/_pin.mjs). */
const PARAGRAPHS_SHA256 = "44cd74a742e3954dff20cd399f6fe6159b5f00dd4cb5dd873f229a1219806abf";

/**
 * Marks a line break until the passages are made (U+2063 INVISIBLE SEPARATOR, which is not whitespace): at the end
 * of each line of a song but the last, so that no sentence ends there, and at the start of a line set apart.
 */
export const LINE = "\u2063";

const ROMAN = [
  "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX",
  "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI", "XXVII", "XXVIII", "XXIX", "XXX", "XXXI", "XXXII", "XXXIII", "XXXIV", "XXXV", "XXXVI",
  "XXXVII", "XXXVIII", "XXXIX", "XL", "XLI", "XLII", "XLIII", "XLIV", "XLV", "XLVI", "XLVII", "XLVIII", "XLIX", "L", "LI", "LII", "LIII",
  "LIV", "LV", "LVI", "LVII", "LVIII", "LIX", "LX", "LXI", "LXII", "LXIII", "LXIV", "LXV",
];
/** The revisions of chapters I–XLI (one revid, 1631494, belongs to no chapter) and XLII–LXV. */
const REVIDS = [
  ...Array.from({ length: 21 }, (_, i) => 1631473 + i),
  ...Array.from({ length: 20 }, (_, i) => 1631495 + i),
  ...Array.from({ length: 24 }, (_, i) => 1409546 + i),
];
/** The pages kept, in order: [section label, page title, pinned revid]. */
export const PAGES = [
  ["A los hermanos de Efraín", `${WORK_PAGE}/A los hermanos de Efraín`, 1631472],
  ...ROMAN.map((numeral, i) => [String(i + 1), `${WORK_PAGE}/${numeral}`, REVIDS[i]]),
];
/** The bunde's line numbers, which the transcription sets after its fifth and tenth lines. */
const LINE_NUMBERS = [
  ["Me coge tu noche escura, 5", "Me coge tu noche escura,"],
  ["Der má, der má. 10", "Der má, der má."],
];

/** A paragraph's hyphens that stand for dashes, as dashes (see the header). */
export const dashes = (paragraph) => paragraph.replace(/-/g, (hyphen, at, text) => (/\p{L}/u.test(text[at - 1] ?? "") && /\p{L}/u.test(text[at + 1] ?? "") ? hyphen : "—"));

/**
 * The novel's sections, [{ label, paragraphs }], from the rendered pages (as wsRenderedPages returns them, in the
 * order of PAGES). Throws when a page is not laid out as checked.
 */
export function sections(pages) {
  if (pages.length !== PAGES.length) throw new Error(`maria: expected ${PAGES.length} pages, got ${pages.length}`);
  const read = pages.map((page, i) => {
    const { paragraphs, missingPages, headings } = renderedText(page.html);
    if (missingPages.length || headings.length || paragraphs.includes(BREAK)) throw new Error(`maria: ${PAGES[i][1]} is not laid out as checked`);
    return [page.title, paragraphs];
  });
  pinned(read, PARAGRAPHS_SHA256, "maria: the Wikisource pages");
  let numbers = 0;
  const found = read.map(([, paragraphs], i) => {
    const label = PAGES[i][0];
    if (label === "65") {
      if (paragraphs.at(-1) !== "FIN") throw new Error("maria: the last chapter no longer ends with FIN");
      paragraphs = paragraphs.slice(0, -1);
    }
    let setApart = false;
    const out = paragraphs.map((paragraph) => {
      if (paragraph.includes("\n")) {
        // A song, one line to a line.
        const lines = paragraph.split("\n").map((line) => {
          const number = LINE_NUMBERS.find(([numbered]) => numbered === line);
          if (number) numbers++;
          return number ? number[1] : line;
        });
        setApart = true;
        return LINE + lines.map(dashes).join(`${LINE} `);
      }
      const text = (setApart ? LINE : "") + dashes(paragraph);
      setApart = false;
      return text;
    });
    if (out.some((p) => /[[\]{}<>_#=|]|\d$/.test(p))) throw new Error(`maria: markup left in chapter ${label}`);
    return { label, paragraphs: out };
  });
  if (numbers !== LINE_NUMBERS.length) throw new Error(`maria: expected the bunde's ${LINE_NUMBERS.length} line numbers, found ${numbers}`);
  return found;
}

/** A passage's line marks as line breaks (a quotation mark groupProse put before a mark stays in front). */
export const restoreLines = (text) =>
  text
    .replace(new RegExp(`^([«“"‘]*)${LINE} ?`), "$1")
    .replace(new RegExp(` ?([«“"‘]*)${LINE} ?`, "g"), "\n$1")
    .trim();

/** The novel's units, chapter by chapter; throws if any text is left out. */
export function buildUnits(pages, helpers) {
  const parsed = sections(pages);
  const quoteStyle = helpers.detectQuoteStyle(parsed.flatMap((s) => s.paragraphs).join(" "));
  const dropped = [];
  const units = parsed.flatMap(({ label, paragraphs }) =>
    helpers
      .renderUnits(groupCut(paragraphs, helpers, { quoteStyle, fragments: "before", onDrop: (t) => dropped.push(t), marks: true }), restoreLines)
      .map((unit) => ({ section: label, ...unit })),
  );
  if (dropped.length) throw new Error(`maria: ${dropped.length} passage(s) left out, e.g. ${dropped[0].slice(0, 60)}`);
  return units;
}

export default {
  id: "maria",
  title: TITLE,
  englishTitle: "María",
  language: "es",
  author: "Jorge Isaacs",
  category: "novels",
  yearLabel: "1867",
  description: "Desde el regreso de Efraín a la hacienda del valle del Cauca hasta la despedida ante la tumba de María, la novela romántica de la América hispana.",
  books: [
    {
      title: TITLE,
      load: (helpers) => wsRenderedPages(helpers, PAGES.map(([, title, revid]) => [revid, title])),
      units: (pages, helpers) => {
        const units = buildUnits(pages, helpers);
        console.log(`maria: ${units.length} passages`);
        return units;
      },
    },
  ],
};
