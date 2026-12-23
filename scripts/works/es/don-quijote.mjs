// El ingenioso hidalgo don Quijote de la Mancha (Madrid, Juan de la Cuesta, 1605) and its Segunda parte, El ingenioso
// caballero don Quijote de la Mancha (Madrid, Juan de la Cuesta, 1615), Miguel de Cervantes.
//
// Source: Project Gutenberg #2000 (https://www.gutenberg.org/ebooks/2000, released 1 December 1999), the file
// fetchText caches as .cache/gutenberg/2000.txt, pinned by its SHA-256 (gutenbergText in _gutenberg.mjs). The file
// names no printing; it carries the front matter of both first editions (the Tasa of Part I is dated Valladolid, 20
// December 1604; Part II's, Madrid, 21 October 1615), both parts whole (Part I's 52 chapters, Part II's 74, ending
// "Vale."), with modern accents (fue, dio) and the old forms kept (ansí, mesmo, estraño).
//
// Front matter: only what is Cervantes' own and reads as the work. Part I keeps its dedication to the duque de Béjar
// (without its heading and the duke's titles under it), the prologue ("Desocupado lector…") and the preliminary
// verses, Urganda's décimas de cabo roto and the burlesque sonnets of Amadís, Belianís, Oriana and the rest (the
// truncated line ends are the poems' own: "Si de llegarte a los bue-,"); Part II keeps its "Prólogo al lector" and
// the dedication to the conde de Lemos, in the order the file sets them. The licences and certificates of the
// printing go: Part I's Tasa, Testimonio de las erratas and royal privilege ("El Rey"), Part II's Tasa, Fee de
// erratas, Aprobaciones and Privilegio. So do the title and table of contents at the head of the file, the headings
// that divide Part I into its own four parts ("Segunda parte del ingenioso hidalgo…", before chapter 9, and so on),
// which leave its chapters numbered through, and the closing "Finis" of Part I and "Fin" of Part II. The chapters'
// headings become their section labels.
//
// Typography only, beyond that:
//   - the transcription's two apostrophes, its mark for a quotation inside the narrative or inside a speech
//     ("''Tal piensa que adora a un ángel, / y viene a adorar a un jimio''"), are “ and ”, opening where a word
//     follows a space or the start of a line, closing elsewhere (352 marks, in pairs);
//   - the dash that opens a speech is set against it ("— Porque, ¿cómo queréis vos…" → "—Porque, ¿cómo…"), as the
//     incises already are, and where the transcription breaks a line before an incise ("…señor mío / — respondió don
//     Quijote—;"), the line is joined as the incise is set elsewhere ("señor mío —respondió don Quijote—;");
//   - the hyphen the transcription uses for the dash that opens a speech in verse ("-Yo sé, Olalla, que me adoras,")
//     and for the one incise in verse ("-si ya a un desesperado son debidas-") is the dash;
//   - a "!" that should be "¡" is put right ("liberalidad. !Mal haya…", in Part II, chapter 58), and the stop the
//     transcription drops at the end of a speech in the Curioso impertinente is put back ("…ha usado de mucha
//     diligencia en buscarlos.", Part I, chapter 35), where the next speech would otherwise run into it.
// Its line breaks inside a paragraph mean nothing but where a speech starts: a line that opens with a speech's dash
// (before a capital, ¿, ¡ or a quotation mark), with the » that carries a tale on into a new paragraph, or with the «
// that opens one, starts a paragraph of its own.
//
// Verse and lines set apart: a block whose lines are all too short to be wrapped prose (60 characters at most) is
// verse, each line on a line of its own on a card: the songs and sonnets of the narrative, Grisóstomo's canción, the
// romances the characters quote, the academicians' epitaphs. So are the transcription's runs of one-line blocks
// that are not speeches, where one of them ends without a stop (the lines of the sonnet found in Cardenio's notebook,
// each a block of its own; a letter's sign-off and signature, "Tuyo hasta la muerte, / El Caballero de la Triste
// Figura."), and a one-line block without any stop, a heading the text sets apart (a poem's title, "Canción de
// Grisóstomo", "Soneto"; a letter's, "Carta de don Quijote a Dulcinea del Toboso"). The prose after verse starts a
// line again, a stanza after another a blank line.
//
// Sections: the two parts, as the work calls them, and each chapter by its bare number in Arabic digits, as the other
// Spanish works cite a numbered chapter ("Primera parte · 1" … "Primera parte · 52", "Segunda parte · 1" … "Segunda
// parte · 74"); the front matter kept, by its heading as the file's table of contents names it ("Primera parte · Al
// Duque de Béjar", "Primera parte · Prólogo", "Primera parte · Al libro de don Quijote de la Mancha", "Segunda parte ·
// Prólogo al lector", "Segunda parte · Dedicatoria, al conde de Lemos"). Chapter titles stay out of the citation, as in
// the English don-quixote, and the two parts are one book.
//
// Grouping: groupBlocks (_prose-verse.mjs), chapter by chapter, with groupCut (_long-sentences.mjs), which groups as
// groupProse does after cutting a sentence longer than a card at its clauses (Cervantes' periods run many over a card),
// after a comma where no ; or : will do; a fragment too short for a card of its own joins the passage before it
// (`fragments: "before"`), and the module throws if anything is left out. Where a passage cuts a quotation in “” or
// in straight marks inside the «» or the speech it falls in, it closes it, and the next reopens it (`inner`).

import { romanToInt } from "../../lib/parsers.mjs";
import { gutenbergText } from "./_gutenberg.mjs";
import { groupBlocks, proseBlock, verseBlock } from "./_prose-verse.mjs";

const ID = "don-quijote";
const GUTENBERG = 2000;
const SHA256 = "8a3738c61aa507f2319fad526a886c2de74c17c7ba1d64726c53d3591fa62321";
const TITLE = "Don Quijote de la Mancha";

/** The parts, with their chapter counts. */
export const PARTS = [
  ["Primera parte", 52],
  ["Segunda parte", 74],
];
/**
 * The headings of the front matter and of the parts, in order, as the file sets them, each with its section label
 * (null: what follows is left out, up to the next heading) and how many blocks after it belong to the heading.
 */
const FRONT = [
  ["TASA", null],
  ["TESTIMONIO DE LAS ERRATAS", null],
  ["EL REY", null],
  // The duke's titles under the heading: "marqués de Gibraleón, conde de Benalcázar y Bañares, …".
  ["AL DUQUE DE BÉJAR,", "Primera parte · Al Duque de Béjar", 1],
  ["PRÓLOGO", "Primera parte · Prólogo"],
  ["AL LIBRO DE DON QUIJOTE DE LA MANCHA", "Primera parte · Al libro de don Quijote de la Mancha"],
  ["Primera parte del ingenioso hidalgo don Quijote de la Mancha", "Primera parte"],
  ["Segunda parte del ingenioso caballero don Quijote de la Mancha", null],
  ["TASA", null],
  ["FEE DE ERRATAS", null],
  ["APROBACIONES", null],
  ["APROBACIÓN", null],
  ["APROBACIÓN", null],
  ["APROBACIÓN", null],
  ["PRIVILEGIO", null],
  ["PRÓLOGO AL LECTOR", "Segunda parte · Prólogo al lector"],
  ["DEDICATORIA, AL CONDE DE LEMOS", "Segunda parte · Dedicatoria, al conde de Lemos"],
];
/** The headings that divide Part I into its own four parts, left out. */
const INNER_PARTS = ["Segunda", "Tercera", "Cuarta"].map((n) => `${n} parte del ingenioso hidalgo don Quijote de la Mancha`);
/** The closing lines of the two parts, left out. */
const ENDS = ["Finis", "Fin"];
/** A chapter's heading, its numeral and title on one to three lines. */
const CHAPTER = /^Capítulo ([Pp]rimero|[IVXL]+)\. \S/;
/** The longest line of verse, and of a line set apart: a longer one is wrapped prose. */
const LINE_MAX = 60;

/** A chapter's section label: its part and its bare number. */
export const chapterLabel = (part, number) => `${part} · ${number}`;
/** The section labels, in order. */
export const LABELS = [
  ...FRONT.slice(0, 6).filter(([, label]) => label).map(([, label]) => label),
  ...Array.from({ length: PARTS[0][1] }, (_, i) => chapterLabel(PARTS[0][0], i + 1)),
  ...FRONT.slice(6).filter(([, label]) => label?.includes("·")).map(([, label]) => label),
  ...Array.from({ length: PARTS[1][1] }, (_, i) => chapterLabel(PARTS[1][0], i + 1)),
];

/** The transcription's typography as the print's, but for its line breaks (see the header). */
export function typography(text) {
  const fix = (from, to) => {
    if (text.split(from).length !== 2) throw new Error(`${ID}: "${from}" is not there once`);
    text = text.replace(from, to);
  };
  fix("liberalidad. !Mal haya", "liberalidad. ¡Mal haya");
  fix("diligencia en buscarlos\n", "diligencia en buscarlos.\n");
  fix("\n-si ya a un desesperado son debidas-\n", "\n—si ya a un desesperado son debidas—\n");
  // The dash that opens a speech in verse (and the one speech in prose so set, "-Para mí, señor castellano…").
  text = text.replace(/^-(?=[\p{L}¿¡])/gmu, "—");
  // Every hyphen left ends a truncated line of the preliminary verses ("bue-,", "letu-,").
  if (text.match(/-/g).length !== text.match(/\p{L}-[,.:;!?'’”]*$/gmu).length) throw new Error(`${ID}: a hyphen that is neither a dash nor a truncated line end`);
  // '' as “ ”.
  const pairs = text.match(/''/g).length;
  if (pairs !== 352) throw new Error(`${ID}: expected 352 two-apostrophe marks, found ${pairs}`);
  return text.replace(/(^|\s)''(?=\S)/gm, "$1“").replaceAll("''", "”");
}

/** A speech's or a tale's start inside a block: the line opens a paragraph of its own. */
const OPENS_PARAGRAPH = /^(?:— ?[\p{Lu}¿¡«»“"]|[»«])/u;

/** A line that ends a sentence, or a clause (a heading's or a title's lines do not). */
const STOPPED = /[.!?…:;]["'”’»)]*$/;
/** At most how many lines a title or heading set over a poem has. */
const TITLE_LINES = 4;

/**
 * A section's items as blocks: a title or heading set apart (a run of short lines, none of which ends a sentence or a
 * clause), and a prose paragraph's last line when it is such a line ("…que dice ansí: / Soneto"), go with the verse
 * that follows them, a line above it, so that no passage ends on a poem's title. Verse after verse starts a stanza,
 * after anything else a line; prose after verse starts a line.
 */
function toBlocks(items, moved = []) {
  for (let i = 0; i < items.length - 1; i++) {
    const [item, next] = [items[i], items[i + 1]];
    if (!next.verse) continue;
    if (item.verse && item.lines.length <= TITLE_LINES && !item.lines.some((line) => STOPPED.test(line))) {
      items.splice(i, 2, { verse: true, lines: [...item.lines, ...next.lines], title: false });
      i--;
    } else if (!item.verse) {
      // Only a line that opens with a capital after a line that ends a sentence or a clause: a title set under its
      // lead-in, not the end of a sentence wrapped onto a short line ("…cuando le diga, como le / digo, que soy caballero").
      const last = item.paragraphs.at(-1);
      const line = last.lines.at(-1);
      if (last.lines.length > 1 && line.length <= LINE_MAX && /^\p{Lu}/u.test(line) && !/[.!?…:;,»”"—)]$/.test(line) && STOPPED.test(last.lines.at(-2))) {
        last.lines.pop();
        next.lines.unshift(line);
        moved.push(line);
      }
    }
  }
  const blocks = [];
  let previous = null;
  for (const item of items) {
    if (item.verse) {
      blocks.push(verseBlock(item.lines, !previous ? " " : previous.verse ? "\n\n" : "\n"));
    } else {
      item.paragraphs.forEach((paragraph, k) => blocks.push(proseBlock(paragraph.lines.join(" "), !previous ? " " : k === 0 && previous.verse ? "\n" : " ")));
    }
    previous = item;
  }
  return blocks;
}

/**
 * The sections, [{ label, blocks }], from the Gutenberg text without its boilerplate: the front matter kept and the
 * chapters, each blank-line block read as verse or as paragraphs of prose (see the header).
 */
export function sections(text) {
  const lines = typography(text).split("\n");
  const raw = [];
  let block = [];
  for (const line of [...lines, ""]) {
    if (line.trim()) block.push(line.trim());
    else if (block.length) raw.push(block), (block = []);
  }
  // The title and table of contents, up to the first heading of the front matter.
  const start = raw.findIndex((b) => b.length === 1 && b[0] === FRONT[0][0]);
  if (start < 0) throw new Error(`${ID}: no "${FRONT[0][0]}"`);
  const out = [];
  let front = 0; // the next heading of FRONT expected
  let part = null;
  let skipping = true; // inside front matter that is left out
  let after = 0; // blocks after a heading that belong to it
  const isHeading = (b) => b.length === 1 && (INNER_PARTS.includes(b[0]) || ENDS.includes(b[0]));
  const blocks = raw.slice(start);
  const short = (line) => line.length <= LINE_MAX;
  const speech = (line) => /^[—«»“"]/.test(line);
  const heading = (k) => CHAPTER.test(blocks[k][0]) || isHeading(blocks[k]) || (front < FRONT.length && blocks[k][0] === FRONT[front][0]);
  const single = (k) => blocks[k]?.length === 1 && short(blocks[k][0]) && !speech(blocks[k][0]) && !heading(k);
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (front < FRONT.length && b.length === 1 && b[0] === FRONT[front][0]) {
      const [, label, own = 0] = FRONT[front++];
      skipping = label === null;
      after = own;
      if (label === "Primera parte") [part, skipping] = ["Primera parte", true];
      else if (label === null && front > 7) part = "Segunda parte";
      else if (label) out.push({ label, items: [] });
      continue;
    }
    const chapter = CHAPTER.exec(b.join(" "));
    if (chapter) {
      if (!part) throw new Error(`${ID}: a chapter before the parts: "${b[0]}"`);
      if (part === "Segunda parte" && front < FRONT.length) throw new Error(`${ID}: Part II's chapters before its front matter`);
      out.push({ label: chapterLabel(part, /primero/i.test(chapter[1]) ? 1 : romanToInt(chapter[1])), items: [] });
      skipping = false;
      continue;
    }
    if (isHeading(b)) {
      if (b[0] === "Finis") part = null;
      continue;
    }
    if (after > 0) {
      after--;
      continue;
    }
    if (skipping) continue;
    const { items } = out.at(-1);
    // A run of one-line blocks set apart (see the header), one of them at least without a stop.
    if (single(i)) {
      let j = i;
      while (single(j + 1)) j++;
      const run = blocks.slice(i, j + 1).map((x) => x[0]);
      const open = run.filter((line) => !/[.!?:;,»”"—…)]$/.test(line));
      if (open.length && (run.length > 1 || open.length === 1)) {
        items.push({ verse: true, lines: run });
        i = j;
        continue;
      }
    }
    if (b.length > 1 && b.every(short)) {
      items.push({ verse: true, lines: b.map((line) => line.replace(/^— (?=\S)/, "—")) });
      continue;
    }
    // Prose: paragraphs that start where a speech or a tale does; a line that opens with an incise's dash is joined.
    const paragraphs = [];
    for (const line of b) {
      const last = paragraphs.at(-1);
      if (last && /^— \p{Ll}/u.test(line)) last.lines[last.lines.length - 1] += ` —${line.slice(2)}`;
      else if (!last || OPENS_PARAGRAPH.test(line)) paragraphs.push({ lines: [line.replace(/^— (?=\S)/, "—")] });
      else last.lines.push(line);
    }
    items.push({ verse: false, paragraphs });
  }
  if (front !== FRONT.length) throw new Error(`${ID}: the front matter's heading "${FRONT[front][0]}" was not found`);
  const found = out.map((s) => s.label);
  if (JSON.stringify(found) !== JSON.stringify(LABELS)) throw new Error(`${ID}: unexpected sections ${found.slice(0, 8).join(", ")} … (${found.length})`);
  if (out.some((s) => !s.items.length)) throw new Error(`${ID}: an empty section`);
  return out.map(({ label, items }) => ({ label, blocks: toBlocks(items) }));
}

/** The novel's units, section by section; throws if anything is left out. */
export function buildUnits(text, helpers) {
  const parsed = sections(text);
  const quoteStyle = helpers.detectQuoteStyle(parsed.flatMap((s) => s.blocks.map((b) => b.text)).join(" "));
  return parsed.flatMap(({ label, blocks }) =>
    groupBlocks(blocks, helpers, { what: `${ID} ${label}`, quoteStyle, inner: ["curly", "straight"], commas: true, fragments: "before" }).map((unit) => ({
      section: label,
      ...unit,
    })),
  );
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Don Quixote",
  language: "es",
  author: "Miguel de Cervantes",
  category: "novels",
  yearLabel: "1605 / 1615",
  description: "Desde el hidalgo que perdió el juicio leyendo libros de caballerías hasta su muerte, ya Alonso Quijano el Bueno, las dos partes de la historia.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = buildUnits(text, helpers);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
