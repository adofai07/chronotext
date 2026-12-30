// Kinder- und Hausmärchen, gesammelt durch die Brüder Grimm: the seventh edition, the "große Ausgabe", Göttingen:
// Dieterich, 1857, in two volumes, the last the brothers saw through the press (Wilhelm Grimm died in 1859, Jacob in
// 1863): the dedication to Bettina von Arnim, the Vorrede with its additions for the later editions, the 200 tales
// (with 151*, "Die zwölf faulen Knechte") and the ten Kinderlegenden, the dialect tales as printed.
//
// Source: German Wikisource, read from the Wikimedia dump of 1 December 2026 (scripts/lib/sources/wsdump.mjs): every
// Seite: page of its two index pages, "Index:Kinder- und Haus-Märchen Band 1 (1857)" (revision 3790676, 455 pages) and
// "… Band 2 (1857)" (revision 3790670, 490 pages), in the order the index lists them, which is the print's. Each tale
// has a page of its own on the wiki, transcluding its stretch of these pages; the volume pages ("Kinder- und
// Haus-Märchen Band 1 (1857)", revision 1624908, and Band 2, revision 2452172) transclude the front matter alone. So
// the pages are read whole, in print order, as one text per volume, and parted at the tales' headings (readVolume).
// Every page is validated (quality 4); the [title, revid] pairs of the index and its pages are pinned by their SHA-256
// (VOLUMES). The DTA's import of an earlier state of this transcription (grimm_maerchen01_1857, grimm_maerchen02_1857,
// in its complete Belletristik ZIP) was read against it, word by word: they differ only where Wikisource has since
// corrected its text, in its quotation marks and its I and J, and in four paragraphs a page opens. Gutenberg's German
// texts are audiobooks (20050, 20051) or a later selection (77905), and are not used. The third volume, the notes
// (1856), is not part of the tales and is left out.
//
// Cleaning: the pages' wikitext rendered by cleanDeWikitext (centring and sizes go, the italics Wikisource sets for the
// print's spaced type go); a page that opens with a line break of its own opens a paragraph, as the project's pages
// mark one (read on the scans of the first volume's pp. 18 and 40, whose first lines are indented), and one that opens
// without runs the paragraph of the page before on (joinPages); the print's spelling and punctuation stay ("gieng",
// "fieng", "Rath", "Thür", "Geislein", "Sneewittchen", "Manntje, Manntje, Timpe Te"), and Wikisource's corrections of
// the print's misprints, which it marks in notes ("Vorlage: er"), are taken. The project's rules set the print's
// quotation marks (‘…’) as „…“, as German sets them, and its dashes as en dashes: each is the em dash it is (DASH).
// Errata (VOLUMES' `errata`), each read on the scan: a closing mark the transcription leaves as the print's ’ ("„So gib
// ihn her’", I 413), and the quotations inside a quotation that two tales key with straight marks (II 40, II 248),
// where the print sets “…” inside its ‘…’: each is set as German sets a quotation inside another, ‚…‘. The
// Grimms' own footnotes (the Vorrede's on Fischart, the glosses to a few dialect words) are left out, as every footnote
// is; their glosses set in the text itself in parentheses ("eine Fretsche (Frosch) wast (wart)") stay.
//
// Left out: the title pages, the tables of contents, the blank pages, and the printer's line at the end of the second
// volume. Kept: Hesiod's lines the first volume sets as its motto, which open the dedication; the letter to Bettina von
// Arnim, its three parts set apart by rules as the print sets them (scene breaks), signed "Berlin im Frühjahr 1843."
// and "Wilhelm Grimm."; the Vorrede with the dates under it and under each addition, on lines of their own.
//
// Books and sections: the two volumes ("Erster Band", "Zweiter Band"). Sections: "An die Frau Bettina von Arnim" (the
// dedication's heading), "Vorrede", each tale by its number and title as the print heads it ("1. Der Froschkönig oder
// der eiserne Heinrich", "151*. Die zwölf faulen Knechte"), with the parts the print heads inside a tale ("38. Die
// Hochzeit der Frau Füchsin, Erstes Märchen"; "105. Märchen von der Unke, I"), and the legends under their heading
// ("Kinderlegenden, 1. Der heilige Joseph im Walde"). The rule inside Rothkäppchen, before its second ending, is a
// scene break. Verse (the frog's rhyme, Rumpelstilzchen's song, the dialect rhymes) keeps its lines.
//
// Passages: each section grouped by sectionUnits (die-elixiere-des-teufels.mjs: groupBlocks, which cuts a sentence
// longer than a card at its clauses, keeps a line of verse whole, joins a fragment too short for a passage to a
// neighbour, closes and reopens a quotation a passage cuts, and reads every passage back against the text, so that
// nothing is left out). "heil." (der heil. Petrus, der heil. Joseph) and the Vorrede's "Hag." (von der Hagen's
// Minnesinger, "MS Hag. 2, 66b") end no sentence (ABBREVIATIONS).

import { pinned } from "../../lib/sources/pin.mjs";
import { BREAK as WS_BREAK, cleanDeWikitext, dumpPages, indexPageTitles, seiteParts, wsPage } from "../../lib/sources/wsdump.mjs";
import { BREAK, errataFor, scenesOf, sectionUnits } from "./die-elixiere-des-teufels.mjs";

const ID = "kinder-und-hausmaerchen";

// ── A Wikisource index's pages, read whole ───────────────────────────────────────────────────────────────────────

/**
 * Every Seite: page an index lists, from the dump, in its order, at the index's pinned revision: [{ title, revid,
 * quality, body }]. Throws unless the index is at `revid`, the [title, revid] pairs of the index and its pages have the
 * SHA-256 `sha256`, and every page is of quality `minQuality` or better, a page without text (0) being accepted where
 * its body is empty. A page's body is its section "text" (what the wiki's pages of the work transclude; the notes
 * Wikisource sets under it are outside), its marks taken out with the line breaks that set them apart.
 */
export async function indexPages({ index, revid, sha256, minQuality = 4 }, what) {
  const page = await wsPage(index, { revid });
  const titles = indexPageTitles(page.text, index);
  const found = await dumpPages(titles);
  const pages = titles.map((title) => {
    const seite = found.get(title);
    if (!seite) throw new Error(`${what}: the dump has no "${title}"`);
    const parts = seiteParts(seite.text);
    const whole = parts.body.replace(/<noinclude>[\s\S]*?<\/noinclude>/gi, "");
    const from = whole.search(/<section\s+begin\s*=\s*["']?text["']?\s*\/>/i);
    const inner = from < 0 ? whole : whole.slice(from).replace(/^<section[^>]*\/>/i, "").split(/<section\s+end\s*=\s*["']?text["']?\s*\/>/i)[0];
    const body = inner.replace(/^\n/, "").replace(/\n$/, "");
    const blank = !body.replace(/<\/?small>|\{\{\s*LeereSeite\s*\}\}/gi, "").trim();
    if (!(parts.quality >= minQuality) && !(parts.quality === 0 && blank)) throw new Error(`${what}: "${title}" has quality ${parts.quality}`);
    return { title, revid: seite.revid, quality: parts.quality, body: blank ? "" : body };
  });
  pinned([[page.title, page.revid], ...pages.map((p) => [p.title, p.revid])], sha256, `${what}: the pages of ${index}`);
  return pages;
}

/**
 * Pages' bodies joined as the wiki's transclusion joins them: on the same paragraph (a line break, which the wikitext
 * reads as a space), and a new paragraph where a page opens with a line break of its own, as the project's pages mark
 * one (beyond the one that sets its section's mark apart, which indexPages takes out with the mark), or the page before
 * ends with one or with {{PRZU}}. Words broken over two pages stand whole on the first, as the project's rules have it.
 */
export function joinPages(bodies) {
  let out = "";
  let trail = "";
  for (const raw of bodies) {
    if (!raw.trim()) continue;
    const lead = /^\s*/.exec(raw)[0];
    const przu = /\{\{\s*PRZU\s*\}\}\s*$/i.test(out);
    out = out.replace(/\{\{\s*PRZU\s*\}\}\s*$/i, "");
    const paragraph = przu || /\n/.test(trail + lead);
    out += (out ? (paragraph ? "\n\n" : "\n") : "") + raw.trim();
    trail = /\s*$/.exec(raw)[0];
  }
  return out.replace(/\{\{\s*PRZU\s*\}\}\s*$/i, "");
}

/** U+E000 (private use): a line break inside a poem while the text is cleaned, so that a poem's lines stay lines. */
const LINE = "\uE000";
/** U+E001 (private use): marks a paragraph that is verse, at its start, while the text is cleaned. */
const VERSE = "\uE001";

/**
 * Wikitext → blocks under its headings: [{ heading, level, blocks }], each block { text } (prose), { lines } (a poem,
 * or a line the print sets apart, as `line: true`) or BREAK (a rule). `headings(wikitext)` first turns the text's own
 * headings into "== … ==" lines (level 2) and "=== … ===" (level 3). Poems keep their lines; the print's dashes, which
 * Wikisource sets as en dashes, are em dashes (DASH); `templates` are cleanDeWikitext's.
 */
export function wikiBlocks(wikitext, { headings, templates = {}, what }) {
  if (/[\uE000\uE001]/.test(wikitext)) throw new Error(`${what}: the text has U+E000 or U+E001`);
  const marked = headings(wikitext)
    .replace(/<poem\b[^>]*>([\s\S]*?)<\/poem\s*>/gi, (_, inner) => `\n\n${VERSE}${inner.trim().replace(/\n[ \t]*\n/g, `\n\n${VERSE}`).replace(/\n(?!\n|\uE001)/g, LINE)}\n\n`);
  const text = cleanDeWikitext(marked, { templates });
  const out = [];
  let current = { heading: null, level: 0, blocks: [] };
  for (const raw of text.split(/\n[ \t]*\n/)) {
    const block = raw.trim();
    if (!block) continue;
    const heading = /^(={2,3})\s*(.+?)\s*\1$/.exec(block);
    if (heading) {
      out.push(current);
      current = { heading: heading[2], level: heading[1].length, blocks: [] };
    } else if (block === WS_BREAK) current.blocks.push(BREAK);
    else if (block.startsWith(VERSE)) {
      const lines = block.slice(1).split(LINE).map((line) => dashes(line.replace(/\s+/g, " ").trim())).filter(Boolean);
      if (lines.some((line) => /[\uE000\uE001]/.test(line))) throw new Error(`${what}: a mark left in a poem: ${lines.join(" / ")}`);
      current.blocks.push({ lines });
    } else {
      if (/[\uE000\uE001]/.test(block)) throw new Error(`${what}: a poem's mark in prose: "${block.slice(0, 60)}"`);
      if (block.includes('"')) throw new Error(`${what}: a straight quotation mark in "${block.slice(0, 60)}"`);
      current.blocks.push({ text: dashes(block.replace(/\s+/g, " ")) });
    }
  }
  out.push(current);
  return out.filter((section, i) => i > 0 || section.blocks.length);
}

/**
 * DASH: the print's em dash, which the project's rules key as an en dash; an en dash between figures (a range of pages,
 * "S. 12–14") stays.
 */
export const dashes = (text) => text.replace(/–/g, (dash, at) => (/\d/.test(text[at - 1] ?? "") && /\d/.test(text[at + 1] ?? "") ? dash : "—"));

/** A heading as a label: its blanks single, without its final full stop. */
export const label = (heading) => heading.replace(/\s+/g, " ").trim().replace(/\.$/, "");

// ── Kinder- und Hausmärchen ──────────────────────────────────────────────────────────────────────────────────────

/**
 * The two volumes: their books' titles, their index pages at the pinned revisions with the SHA-256 of the [title,
 * revid] pairs of the index and its pages, where the text starts and ends (the first and last page read; the tables of
 * contents come between the Vorrede and the tales and are left out), the errata made in the tales' wikitext ([as
 * transcribed, as printed], each read on the scan), and the tales each holds.
 */
export const VOLUMES = [
  {
    title: "Erster Band",
    index: "Index:Kinder- und Haus-Märchen Band 1 (1857)",
    revid: 3790676,
    sha256: "a6cfc55648e65da3419d781ea8b4f570b0fcbed8eaff72d89bd10ff1cb64eac3",
    pages: 455,
    front: ["Seite:Kinder und Hausmärchen (Grimm) 1857 I p 002.jpg", "Seite:Kinder und Hausmärchen (Grimm) 1857 I p 020.jpg"],
    text: ["Seite:Kinder und Hausmärchen (Grimm) 1857 I 001.jpg", "Seite:Kinder und Hausmärchen (Grimm) 1857 I 431.jpg"],
    // The closing mark of the print's ‘So gib ihn her’ (I 413), which the transcription leaves as printed.
    errata: [["„So gib ihn her’ sagte", "„So gib ihn her“ sagte"]],
    tales: [1, 86],
  },
  {
    title: "Zweiter Band",
    index: "Index:Kinder- und Haus-Märchen Band 2 (1857)",
    revid: 3790670,
    sha256: "44d0fdb5be0ec8e98d099bc8d2f07f57704dcbbd89492f0622ef0fb9bd8f4077",
    pages: 490,
    front: null,
    text: ["Seite:Kinder und Hausmärchen (Grimm) 1857 II 001.jpg", "Seite:Kinder und Hausmärchen (Grimm) 1857 II 483.jpg"],
    // The quotations inside a quotation the print sets in “…” (II 40, II 248), which the transcription keys straight.
    errata: [
      ['wenn du sprächst "Köpf alle runter, nur meiner nicht!" so', "wenn du sprächst ‚Köpf alle runter, nur meiner nicht!‘ so"],
      ['gerufen "da kommt unser Hunkepuus wieder an." Sie', "gerufen ‚da kommt unser Hunkepuus wieder an.‘ Sie"],
      ['fragten auch "hinter welcher Hecke hast du derweil gelegen und geschlafen?" Er', "fragten auch ‚hinter welcher Hecke hast du derweil gelegen und geschlafen?‘ Er"],
      ['sprach aber "ich habe das beste gethan, und ohne mich wäre es schlecht gegangen." Da', "sprach aber ‚ich habe das beste gethan, und ohne mich wäre es schlecht gegangen.‘ Da"],
    ],
    tales: [87, 200],
  },
];

/** The pages' bodies from `first` to `last` of an index's pages, inclusive. */
function stretch(pages, [first, last], what) {
  const from = pages.findIndex((page) => page.title === first);
  const to = pages.findIndex((page) => page.title === last);
  if (from < 0 || to < from) throw new Error(`${what}: no pages from "${first}" to "${last}"`);
  return pages.slice(from, to + 1).map((page) => page.body);
}

/**
 * The print's headings as "== … ==" lines: a tale's number and title (the first volume sets them in one sized line,
 * "'''1.<br />Der Froschkönig …'''", the second in two centred lines, "{{Center|'''87.'''}}<br />" and its title), the
 * parts inside a tale (level 3: "''Erstes Märchen.''", "'''I.'''"), the Kinderlegenden's heading and the front
 * matter's.
 */
function khmHeadings(wikitext) {
  return wikitext
    .replace(/\{\{LineCenterSize\|100\|20\|'''(\d+\*?\.)\s*<br\s*\/?>\s*([^'{}]+?)'''\}\}/g, "\n\n== $1 $2 ==\n\n")
    .replace(/\{\{Center\|'''(\d+\*?\.)'''\}\}\s*<br\s*\/?>\s*\{\{Center\|'''([^'{}]+?)'''\}\}\s*(?:<br\s*\/?>)?/g, "\n\n== $1 $2 ==\n\n")
    .replace(/\{\{LineCenterSize\|100\|20\|''((?:Erstes|Zweites|Drittes) Märchen\.)''\}\}/g, "\n\n=== $1 ===\n\n")
    .replace(/\{\{Center\|'''([IVX]+\.)'''\}\}/g, "\n\n=== $1 ===\n\n")
    .replace(/\{\{Center\|'''(Kinderlegenden\.|Vorrede\.)'''\}\}/g, "\n\n== $1 ==\n\n")
    .replace(/<p style="[^"]*">([\s\S]*?)<\/p>/g, "\n\n$1\n\n");
}

/** The templates of these pages that cleanDeWikitext does not know: a size of the page, a link into the index. */
const TEMPLATES = { prsize: () => "", prlink: (t) => t.positional[2] ?? "", idt2: () => "" };

/** The dedication's heading, its parts' signature, and the motto's source line. */
const DEDICATION = "An die Frau Bettina von Arnim.";
const SIGNED = ["Berlin im Frühjahr 1843.", "Wilhelm Grimm."];
const MOTTO = ["Sage vergeht nie ganz, die verbreitete, welche der Völker", "redende Lippe umschwebt: denn sie ist unsterbliche Göttin.", "Hesiod 763."];
/** The places and dates under the Vorrede and its additions ("Cassel am 3ten Julius 1819."), each a line of its own. */
const DATE = /^[A-ZÄÖÜ][a-zäöü]+(?: in [A-ZÄÖÜ][a-zäöü]+)? am \d+(?:ten|\.) [A-ZÄÖÜ][a-zäöü]+ 1[89]\d\d\.$/;
const DATES = 6;

/**
 * One volume as sections [{ label, scenes }] (scenes for sectionUnits): in the first, the dedication (with the motto)
 * and the Vorrede, then the tales; in the second the tales and the Kinderlegenden.
 */
export function readVolume(pages, volume) {
  const what = `${ID}: ${volume.title}`;
  const out = [];
  const read = (block) => (block === BREAK ? BREAK : block);
  if (volume.front) {
    const front = wikiBlocks(joinPages(stretch(pages, volume.front, what)), { headings: khmHeadings, templates: TEMPLATES, what });
    // The motto, the dedication's heading (centred, not a heading of the text), the letter and its signature.
    const [first, vorrede, ...rest] = front;
    if (rest.length || first.heading !== null || vorrede.heading !== "Vorrede.") throw new Error(`${what}: the front matter reads ${front.map((s) => s.heading).join(" / ")}`);
    // The motto's two lines and the line naming its source, which the page sets apart as a stanza of its own.
    const motto = { lines: first.blocks.slice(0, 2).flatMap((block) => block.lines ?? []) };
    if (motto.lines.join("|") !== MOTTO.join("|")) throw new Error(`${what}: the motto reads ${JSON.stringify(first.blocks.slice(0, 2))}`);
    const heading = first.blocks.slice(2, 4).map((block) => block.text).join(" ");
    if (heading !== DEDICATION) throw new Error(`${what}: the dedication's heading reads "${heading}"`);
    const letter = first.blocks.slice(4).map((block) => (block !== BREAK && SIGNED.includes(block.text) ? { text: block.text, line: true } : block));
    out.push({ label: label(DEDICATION), scenes: scenesOf([motto, ...letter], read, `${what}: ${DEDICATION}`) });
    const preface = vorrede.blocks.map((block) => (DATE.test(block.text ?? "") ? { text: block.text, line: true } : block));
    if (preface.filter((block) => block.line).length !== DATES) throw new Error(`${what}: the Vorrede has ${preface.filter((block) => block.line).length} dates, not ${DATES}`);
    out.push({ label: "Vorrede", scenes: scenesOf(preface, read, `${what}: Vorrede`) });
  }
  const errata = errataFor(volume.errata, what);
  const tales = wikiBlocks(errata.apply(joinPages(stretch(pages, volume.text, what))), { headings: khmHeadings, templates: TEMPLATES, what });
  errata.check();
  let tale = null;
  let legends = false;
  const numbers = [];
  for (const section of tales) {
    if (section.heading === "Kinderlegenden.") {
      if (section.blocks.length) throw new Error(`${what}: text under the Kinderlegenden' heading`);
      legends = true;
      continue;
    }
    if (section.level === 2) {
      tale = label(section.heading);
      numbers.push(`${legends ? "L" : ""}${/^\d+\*?/.exec(tale)?.[0]}`);
    }
    if (!tale) throw new Error(`${what}: text before the first tale`);
    const name = section.level === 3 ? `${tale}, ${label(section.heading)}` : tale;
    if (!section.blocks.length) continue;
    out.push({ label: legends ? `Kinderlegenden, ${name}` : name, scenes: scenesOf(section.blocks, read, `${what}: ${name}`) });
  }
  // The tales in the print's order, 151* after 151, and in the second volume the ten legends after them.
  const [first, last] = volume.tales;
  const expected = Array.from({ length: last - first + 1 }, (_, i) => String(first + i)).flatMap((n) => (n === "151" ? [n, "151*"] : [n]));
  if (last === 200) expected.push(...Array.from({ length: 10 }, (_, i) => `L${i + 1}`));
  if (numbers.join() !== expected.join()) throw new Error(`${what}: the tales are numbered ${numbers.join(", ")}`);
  return out;
}

/**
 * Words the print shortens with a full stop that ends no sentence, though a capital or a figure follows it: "heil."
 * (heilig, before a saint's name: "der heil. Petrus", "des heil. Joseph") and "Hag." (von der Hagen, the Vorrede's
 * reference to his Minnesinger: "MS Hag. 2, 66b, 94b"). The adjective heil before a closing mark ("nicht wieder
 * heil.“") still ends its sentence, as no abbreviation is read before one.
 */
export const ABBREVIATIONS = new Set(["heil", "hag"]);

export async function loadVolume(volume) {
  return indexPages({ index: volume.index, revid: volume.revid, sha256: volume.sha256 }, `${ID}: ${volume.title}`);
}

export default {
  id: ID,
  title: "Kinder- und Hausmärchen",
  englishTitle: "Grimms' Fairy Tales",
  language: "de",
  author: "Jacob und Wilhelm Grimm",
  category: "fairy-tales-kids",
  yearLabel: "1812–1815",
  description: "Vom Froschkönig bis zum goldenen Schlüssel die zweihundert Märchen der Brüder Grimm in ihrer letzten Ausgabe, mit Rotkäppchen, Hänsel und Gretel, Aschenputtel, Rumpelstilzchen und Schneewittchen, den Mundartmärchen und den zehn Kinderlegenden.",
  books: VOLUMES.map((volume) => ({
    title: volume.title,
    load: () => loadVolume(volume),
    units: (pages, helpers) =>
      readVolume(pages, volume).flatMap(({ label: section, scenes }) => sectionUnits(scenes, helpers, { section, what: `${ID}: ${section}`, sentences: { abbreviations: ABBREVIATIONS } })),
  })),
};
