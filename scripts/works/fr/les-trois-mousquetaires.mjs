// Les Trois Mousquetaires, Alexandre Dumas (with Auguste Maquet; Le Siècle, March to July 1844, and Baudry, 1844).
//
// Source: French Wikisource, "Les Trois Mousquetaires": its index page (ROOT, pinned to revision 13894930), whose table
// of contents gives the chapters' titles, and the preface, the sixty-seven chapters and the epilogue, each a subpage
// pinned to its revision (PAGES), rendered as MediaWiki renders them (wsRenderedPages in scripts/lib/sources/wikisource.mjs,
// cached as .cache/web/fr/ws/parse-<revid>.json). They are transcluded from the scan "Dumas - Les Trois Mousquetaires -
// 1849.pdf" (Paris, MM. Dufour et Mulat, 1849, illustrated; a Google scan), and every one of its 545 scan pages the text
// takes is validated (checkQuality throws for any below "proofread"; its answers cached under the name
// "les-trois-mousquetaires-quality"). The sections as read are pinned by their digest (SECTIONS_SHA256), and what the
// reader meets in the pages by its counts (STATS), so that a proofreader's later change to a scan page fails loudly.
//
// Why this edition: it was printed in Dumas's lifetime, it is transcribed whole and validated page by page, and it adds
// nothing of an editor's. The other texts at hand are later or unnamed: Gutenberg #56054 and #58211 transcribe Calmann
// Lévy's illustrated edition of 1894 (Maurice Leloir's), published after Dumas's death with a letter by his son, and
// Gutenberg #13951 names no printing.
//
// What is taken: Dumas's preface (the caption the print sets under its heading, "dans laquelle il est établi que malgré
// leurs noms en os et en is, les héros de l'histoire… n'ont rien de mythologique", goes with the heading), the sixty-seven
// chapters and the epilogue. Left out: the illustrations and the twenty-three captions under them ("D'Artagnan.",
// "Évasion de milady."), Dumas's two footnotes (the corpus keeps no footnotes, the author's own included), the headings
// (the sections' labels give them), the closing line "FIN DES TROIS MOUSQUETAIRES." and the table of contents.
//
// Cleaning: the reader below, shared with Vingt ans après and Le Comte de Monte-Cristo, which come from fr.wikisource
// alike. It reads the proofreaders' {{coquille}}s by coquillePolicy: their corrections of the print's misprints are
// taken (marmotant, m'ordonnne, sentimeuts, a dropped mark), and the print's reading is kept where they normalised it
// (its "monsieur" and "Monsieur", made "M." 47 times; its "Sire", made "sire" 19 times; its other capitals; and the
// eight words COQUILLES names, "Dampmartin", "As-tu", "interrogation"), 96 readings in all. The decorated initials,
// pictures, read as their letters; the ten the page misnames or sets a space after ("Ie soir", "T out") are amended
// (ERRATA). The print sets each plate on a page of its own, and breaks off the paragraph the plate interrupts: the
// paragraph is joined again (ten times, `figureJoins`). French spacing is set on every line as it is read (frenchSpacing
// in scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and the dash's spaces).
//
// Lines set apart: the blocks the page sets right, centred or indented (a letter's address, salutation and signature,
// a date, the Latin quoted), the verse (Aramis's poem, Milady's psalm, her lines to Felton), and a letter's short
// opening or closing line ending on a comma ("« Milady,"), or on no stop at all over the signature ("« Votre
// affectionné"), stand on lines of their own; the prose after them starts a line again.
//
// Quotations: the print opens each paragraph of a letter or of a story told inside the story (Milady's to Felton) with «
// again, in the old way: each such mark becomes the guillemet de suite (», REOPENED), as French sets it now and as the
// corpus reads it. Where the print leaves a quotation open it is closed at the end of its paragraph (CLOSE_BEFORE: the
// Jesuit's gloss, Aramis's letter, the words Milady breaks off), and where it closes one it never opens, the « is set
// after the dash (ERRATA: the letter d'Artagnan and Athos dictate, the pass de Winter reads); the narration the print
// sets inside Aramis's exordium, which the others interrupt, stays inside it (CONTINUES).
//
// Sections: "Préface", the chapters, cited by the print's numbers and the titles of the table of contents ("Chapitre
// premier. Les trois présents de M. d'Artagnan père", "Chapitre XXX. Milady"; TITLES gives the heading's words where
// the table words it otherwise), and "Épilogue".
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per chapter, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour, and
// lines set apart are grouped with what follows them. Nothing is left out: the module throws if anything would be, and
// each passage is read back against the text, character by character, which proves that nothing is lost, repeated or
// changed. The only characters a passage may add are the guillemets grouping sets where it cuts a quotation, with their
// narrow no-break space, recorded as its `opens` and `closes`.

import { decodeEntities } from "../../lib/html.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { pinned, textSha256, wikisource } from "../../lib/sources/wikisource.mjs";
import { carriedSections, groupSection } from "./madame-bovary.mjs";

const ws = wikisource("fr");

// ── The Dumas novels of fr.wikisource: shared with vingt-ans-apres.mjs and le-comte-de-monte-cristo.mjs ─────────────

/** U+E000, a private-use character standing for an illustration and its caption while a page is read. */
const FIGURE = "\uE000";
/** U+E001, put at the start of each line of a block the print sets apart (a signature, a date, a letter's address). */
const APART = "\uE001";
/** U+E002, put at the start of each line of verse (a poem block). */
const VERSE = "\uE002";

/** A word in full and its abbreviation, lower case: {{coquille}}s that trade one for the other keep the print's. */
const ABBREVIATIONS = [
  ["monsieur", "m."],
  ["messieurs", "mm."],
  ["madame", "mme"],
  ["mademoiselle", "mlle"],
  ["monseigneur", "mgr"],
];

/** Escapes text for HTML. */
const escapeHtml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Words for a message: the text, cut short. */
const brief = (text, n = 60) => JSON.stringify(text.length > n ? `${text.slice(0, n)}…` : text);

/** Where the element whose opening tag starts at `at` ends (its closing tag included), nested ones of its tag counted. */
export function elementEnd(html, at, tag) {
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "g");
  re.lastIndex = at;
  let depth = 0;
  for (let m; (m = re.exec(html)); ) {
    if (m[1]) depth -= 1;
    else if (!m[0].endsWith("/>")) depth += 1;
    if (depth === 0) return m.index + m[0].length;
  }
  throw new Error(`an unclosed <${tag}> at ${at}`);
}

/**
 * `html` with each element whose opening tag `open` matches (a RegExp for that tag alone; `tag`, its name) replaced with
 * what `fn(outer, inner, match)` returns.
 */
export function replaceElements(html, open, tag, fn) {
  let out = "";
  let i = 0;
  const re = new RegExp(open.source, "g");
  for (let m; (m = re.exec(html)); ) {
    if (m.index < i) continue;
    const end = elementEnd(html, m.index, tag);
    const outer = html.slice(m.index, end);
    const inner = outer.slice(m[0].length, outer.length - `</${tag}>`.length);
    out += html.slice(i, m.index) + fn(outer, inner, m);
    i = end;
    re.lastIndex = end;
  }
  return out + html.slice(i);
}

/** The text of an HTML fragment: tags gone, entities decoded, NFC. */
export const textOfHtml = (html) => decodeEntities(html.replace(/<[^>]+>/g, "")).normalize("NFC");

/**
 * How a work reads fr.wikisource's {{coquille}}, the mark its proofreaders set where they depart from the print (the
 * page shows their reading, the print's is the mark's title): `(print, correction)` → the reading taken. The correction
 * is taken where it mends a misprint (a letter dropped, doubled or turned, an accent, an agreement, a word or a mark the
 * sentence or the quotation needs), and the print's reading kept where the proofreaders normalised it: a word in full
 * made an abbreviation or the reverse (monsieur, M.), a capital set or taken away (Sire, sire), unless `takeCase` names
 * the print's word as a misprint (a proper name in lower case), and the pairs `keepPrint` names, other forms the print
 * uses that they changed for another. `met` counts each pair of the two lists met, which the module checks.
 */
export function coquillePolicy({ keepPrint = [], takeCase = [] }) {
  const met = new Map();
  const count = (key) => met.set(key, (met.get(key) ?? 0) + 1);
  const read = (print, correction) => {
    const p = print.trim();
    const c = correction.trim();
    const caseOnly = p !== c && p.toLowerCase() === c.toLowerCase();
    const abbreviation = ABBREVIATIONS.some(([word, short]) => [p.toLowerCase(), c.toLowerCase()].sort().join("|") === [word, short].sort().join("|"));
    if (caseOnly && takeCase.some((entry) => (Array.isArray(entry) ? entry[0] : entry) === p)) {
      count(`case:${p}`);
      return correction;
    }
    const kept = keepPrint.find(([a, b]) => a === print && b === correction);
    if (kept) count(`keep:${print}→${correction}`);
    return caseOnly || abbreviation || kept ? print : correction;
  };
  /** Throws unless each pair of the lists was met as many times as it says ([print, correction, times]). */
  const check = (id) => {
    for (const [print, correction, times] of keepPrint) {
      const n = met.get(`keep:${print}→${correction}`) ?? 0;
      if (n !== times) throw new Error(`${id}: the print's "${print}" for "${correction}" met ${n} times, not ${times}`);
    }
    for (const [print, times] of takeCase.map((p) => (Array.isArray(p) ? p : [p, 1]))) {
      const n = met.get(`case:${print}`) ?? 0;
      if (n !== times) throw new Error(`${id}: the correction of "${print}" met ${n} times, not ${times}`);
    }
  };
  return { read, check };
}

/**
 * A chapter page's HTML as the reader takes it: each {{coquille}} read as `coquille` says; a decorated initial (a
 * picture whose alt text is "lettrine X") as its letter; the small capitals `smallCaps` names ([typed, read]) as it
 * says; illustrations, with the empty table and the caption under them, as FIGURE; tables of words (a register's entry)
 * as a block of lines set apart, a row a line; the rows of an account (tableItem) as lines set apart, its words and its
 * figure; verse (a poem block) marked VERSE and the blocks the print sets right, centred or indented marked APART, line
 * by line; formulas (the brace of a register's entry) and words the page hides gone. `transforms` ([from, to]) are
 * applied to the HTML first. `stats` gathers what was met.
 */
export function cleanHtml(html, { coquille, smallCaps = [], transforms = [], stats }) {
  let out = html;
  for (const [from, to] of transforms) {
    const found = out.split(from).length - 1;
    if (found) stats.transforms.set(from, (stats.transforms.get(from) ?? 0) + found);
    out = out.replaceAll(from, to);
  }
  out = out.replace(/<img alt="lettrine (\p{Lu})"[^>]*>/gu, (_, letter) => {
    stats.initials += 1;
    return letter;
  });
  out = replaceElements(out, /<span class="coquille" title="([^"]*)">/, "span", (outer, inner, m) => {
    if (/<(?!\/?(?:abbr|i|sup|span)\b)/.test(inner)) throw new Error(`a coquille holding markup: ${outer}`);
    const print = textOfHtml(m[1]);
    const read = coquille(print, textOfHtml(inner));
    stats.coquilles += 1;
    if (read === print && print !== textOfHtml(inner)) {
      stats.printKept += 1;
      return escapeHtml(print);
    }
    return inner;
  });
  out = replaceElements(out, /<span class="sc">/, "span", (outer, inner) => {
    const typed = textOfHtml(inner);
    const fix = smallCaps.find(([from]) => from === typed);
    if (!fix) return outer;
    stats.smallCaps.set(typed, (stats.smallCaps.get(typed) ?? 0) + 1);
    return escapeHtml(fix[1]);
  });
  out = out.replace(/<math\b[\s\S]*?<\/math>/g, () => {
    stats.formulas += 1;
    return "";
  });
  out = out.replace(/<span style="visibility:hidden; color:transparent;">[^<]*<\/span>/g, () => {
    stats.hidden += 1;
    return "";
  });
  // An illustration set in a block of its own, with its caption under it ({{Img float}}).
  out = replaceElements(out, /<div style="break-inside:avoid;[^"]*">/, "div", (outer) => {
    if (!/<figure\b/.test(outer)) return outer;
    const caption = textOfHtml(outer.replace(/<figure\b[\s\S]*?<\/figure>/g, "")).replace(/\s+/g, " ").trim();
    if (caption.length > 80) throw new Error(`a caption of ${caption.length} characters: ${caption.slice(0, 80)}`);
    stats.figures += 1;
    if (caption) stats.captions.push(caption);
    return `<p>${FIGURE}</p>`;
  });
  out = out.replace(
    /<figure\b[\s\S]*?<\/figure>((?:\s|&#32;)*<table\b[\s\S]*?<\/table>)?((?:\s|&#32;)*<div (?:class="center"|style="text-align: ?center;[^"]*")>(?:(?!<\/div>)[\s\S])*<\/div>)?((?:\s|&#32;)*(?:<br \/>|<div style="line-height:3;"><br \/><\/div>))?/g,
    (all, table, caption) => {
      if (table && textOfHtml(table).trim()) throw new Error(`a table with words under an illustration: ${textOfHtml(table)}`);
      if (/<figcaption>(?!<\/figcaption>)/.test(all)) throw new Error(`an illustration with a caption of its own: ${all.slice(0, 200)}`);
      stats.figures += 1;
      if (caption) stats.captions.push(textOfHtml(caption).replace(/\s+/g, " ").trim());
      return `<p>${FIGURE}</p>`;
    },
  );
  out = replaceElements(out, /<table\b[^>]*>/, "table", (outer) => {
    const rows = [...outer.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map((row) =>
      [...row[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g)]
        .map((cell) => cell[1].trim())
        .filter((cell) => textOfHtml(cell).trim())
        .join(" <br />"),
    );
    stats.tables += 1;
    return `<p>${rows.filter(Boolean).map((row) => `${APART}${row.replace(/<br \/>/g, `<br />${APART}`)}`).join("<br />")}</p>`;
  });
  out = replaceElements(out, /<div class="tableItem"[^>]*>/, "div", (outer) => {
    if (/^[\s―─—-]+$/.test(textOfHtml(outer))) return "";
    const words = /<div style="position:relative;z-index:2;">([\s\S]*?)<\/div>/.exec(outer)?.[1] ?? "";
    const figure = /<div class="tablePage">([\s\S]*?)<\/div>/.exec(outer)?.[1] ?? "";
    const line = `${textOfHtml(words)} ${textOfHtml(figure)}`.replace(/[\s\u00A0]+/g, " ").trim();
    stats.accounts.push(line);
    return `<p>${APART}${escapeHtml(line)}</p>`;
  });
  out = replaceElements(out, /<div (?:style="[^"]*"\s*)?class="poem"[^>]*>|<div class="poem"[^>]*>/, "div", (outer, inner) => {
    stats.poems += 1;
    return `<div>${markLines(inner, VERSE)}</div>`;
  });
  out = replaceElements(out, /<div (?:class="center"|style="(?:text-align: ?(?:right|center)|margin-left:\d+em)[^"]*")>/, "div", (outer, inner) => {
    if (/^<div style="text-align:center;margin-left:25%/.test(outer)) return outer; // the header's title
    stats.apart += 1;
    return `<div>${markLines(inner, APART)}</div>`;
  });
  return out;
}

/** An HTML block's inner HTML with `mark` at the start of each of its lines (after each <br> and each <p>). */
function markLines(inner, mark) {
  const out = inner.replace(/<br\s*\/?>/g, `<br />${mark}`).replace(/<p\b[^>]*>/g, (p) => `${p}${mark}`);
  return /^\s*<(?:p|div|table)\b/.test(out) ? out : `${mark}${out}`;
}

/** The headings of a page (h2, h3), each as its text with its lines parted by " | ". */
export function headingsOf(html) {
  return [...html.matchAll(/<h([23])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) =>
    textOfHtml(m[2].replace(/<(?:div|br)\b[^>]*>/g, " | "))
      .replace(/\s+/g, " ")
      .replace(/(?:\s*\|\s*)+/g, " | ")
      .replace(/^\s*\|\s*|\s*\|\s*$/g, "")
      .trim(),
  );
}

/** Folds a title for comparison: letters and figures only, lower case, without accents. */
export const fold = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");

/**
 * A cleaned page's paragraphs: { text, kind }, kind "prose", "lines" (lines set apart, or a paragraph of several lines)
 * or "verse", each line's mark gone. An illustration between two prose paragraphs joins them where the first runs on
 * into the second (it ends with no stop, or the second opens in lower case): the print breaks a paragraph off at the
 * plate's page and takes it up again on the next (recorded in `stats.figureJoins`).
 */
export function paragraphsOf(html, { where, stats }) {
  const { paragraphs, missingPages } = ws.renderedText(html);
  if (missingPages.length) throw new Error(`${where}: scan pages nobody typed: ${missingPages.join(", ")}`);
  if (paragraphs.some((p) => typeof p !== "string")) throw new Error(`${where}: a scene break`);
  const out = [];
  let figure = false;
  for (const raw of paragraphs) {
    if (raw === FIGURE) {
      figure = true;
      continue;
    }
    if (raw.includes(FIGURE)) throw new Error(`${where}: an illustration inside a paragraph: ${brief(raw)}`);
    const lines = raw.split("\n");
    const marks = lines.map((line) => (line.startsWith(VERSE) ? "verse" : line.startsWith(APART) ? "lines" : "prose"));
    // A line set apart with no words (a mark before a block inside its block) leaves no line.
    const text = lines
      .map((line) => line.replace(/^[\uE001\uE002]+/, "").trim())
      .join("\n")
      .replace(/^\n+|\n+$/g, "");
    if (!text) continue;
    if (/[\uE000-\uE002]/.test(text)) throw new Error(`${where}: a mark left inside ${brief(text)}`);
    let kind = marks.includes("verse") ? "verse" : marks.includes("lines") || text.includes("\n") ? "lines" : "prose";
    // A letter's salutation or closing words (a short paragraph of a letter, opened with «, ending on a comma) stand on
    // a line of their own.
    if (kind === "prose" && text.startsWith("«") && text.endsWith(",") && text.length <= 100) {
      stats.salutations.push(text);
      kind = "lines";
    }
    const before = out.at(-1);
    if (figure && before?.kind === "prose" && kind === "prose" && (!/[.!?…»:]$/.test(before.text) || /^\p{Ll}/u.test(text))) {
      stats.figureJoins.push(`${where}: ${brief(before.text.slice(-30))} + ${brief(text.slice(0, 30))}`);
      before.text = `${before.text} ${text}`;
    } else out.push({ text, kind });
    figure = false;
  }
  // So do a letter's closing words that end with no stop before the signature set apart under them ("« Votre
  // affectionné" over "« Tréville »").
  for (const [i, paragraph] of out.entries()) {
    if (paragraph.kind === "prose" && paragraph.text.startsWith("«") && /\p{L}$/u.test(paragraph.text) && paragraph.text.length <= 100 && out[i + 1]?.kind === "lines") {
      stats.salutations.push(paragraph.text);
      paragraph.kind = "lines";
    }
  }
  return out;
}

/** A new `stats` for cleanHtml and paragraphsOf. */
export const newStats = () => ({ initials: 0, coquilles: 0, printKept: 0, smallCaps: new Map(), formulas: 0, hidden: 0, figures: 0, captions: [], tables: 0, accounts: [], poems: 0, apart: 0, figureJoins: [], salutations: [], transforms: new Map() });

/**
 * The chapter pages of a work ([subpage, revid] under `root`), rendered (wsRenderedPages, cached as
 * .cache/web/fr/ws/parse-<revid>.json), after checking that every scan page their text is transcluded from is
 * proofread or validated (checkQuality, its answers cached under the name "<id>-quality").
 */
export async function loadChapters(helpers, { id, root, pages }) {
  const rendered = await ws.wsRenderedPages(
    helpers,
    pages.map(([page, revid]) => [revid, `${root}/${page}`]),
  );
  await ws.checkQuality(helpers, [...new Set(rendered.map((page) => ws.scanPages(page.html)).flat())], { what: id, name: `${id}-quality` });
  return rendered;
}

/**
 * A section's paragraphs as groupSection (scripts/works/fr/madame-bovary.mjs) takes them: French spacing set line by
 * line, and `before`, what parts each from the one before: " " between prose paragraphs, "\n" before a line set apart
 * and before the prose after one, "\n\n" between two blocks of verse.
 */
export function spaced(paragraphs) {
  let previous = null;
  return paragraphs.map(({ text, kind }) => {
    const before = kind === "prose" ? (previous && previous !== "prose" ? "\n" : " ") : previous === "verse" && kind === "verse" ? "\n\n" : "\n";
    previous = kind;
    return { text: text.split("\n").map(frenchSpacing).join("\n"), kind, before };
  });
}

/**
 * `chapters` ([{ paragraphs }], as chaptersOf gives them) with `errata` applied to each paragraph's text ([as read, as
 * taken, times]: where the print's marks or words are amended), each found as many times as it says, or it throws.
 */
export function applyErrata(chapters, errata, id) {
  const counts = errata.map(() => 0);
  const out = chapters.map((chapter) => ({
    ...chapter,
    paragraphs: chapter.paragraphs.map((paragraph) => ({
      ...paragraph,
      text: errata.reduce((text, [from, to], i) => {
        counts[i] += text.split(from).length - 1;
        return text.replaceAll(from, to);
      }, paragraph.text),
    })),
  }));
  for (const [i, [from, , times]] of errata.entries()) if (counts[i] !== times) throw new Error(`${id}: the erratum "${from}" is found ${counts[i]} times, not ${times}`);
  return out;
}

/**
 * The units of a work's sections ([{ label, paragraphs }], paragraphs as `spaced` gives them): their quotations carried
 * as the corpus reads them (carriedSections, with `quotes`: reopened, continues, closeBefore, openAt), then each section
 * grouped (groupSection), every passage read back against the text.
 */
export function unitsOf(sections, helpers, { id, quotes }) {
  const carried = carriedSections(
    sections.map(({ label, paragraphs }) => ({ label, book: null, paragraphs })),
    { id, ...quotes },
  );
  return carried.flatMap(({ label, paragraphs }) => groupSection(paragraphs, helpers, { id, section: label }));
}

export { pinned, textSha256 };

/** Roman numerals to a hundred. */
export function roman(number) {
  const digits = [[100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  let rest = number;
  for (const [value, letters] of digits) for (; rest >= value; rest -= value) out += letters;
  return out;
}

/**
 * The work's chapters as { title (the table of contents' words, or `titles`' for a chapter whose heading words it
 * otherwise), heading, paragraphs }, read from the rendered pages in order; the table of contents is the index page's
 * links (ROOT), each checked against the chapter's heading, letters only.
 */
export function chaptersOf(root, pages, { id, pageNames, policy, smallCaps = [], transforms = [], titles = {}, stats }) {
  const links = ws.pageLinks(root.html);
  return pages.map((page, i) => {
    const where = pageNames[i];
    const link = links.find((l) => l.title === page.title);
    if (!link) throw new Error(`${id}: ${page.title} is not in the table of contents`);
    const html = cleanHtml(page.html, { coquille: policy.read, smallCaps, transforms, stats });
    const headings = headingsOf(html);
    if (headings.length !== 1) throw new Error(`${id}: ${where} has ${headings.length} headings`);
    const heading = headings[0];
    const words = heading.split(" | ").slice(1).join(" ") || heading;
    const title = titles[i] ?? link.text.replace(/^[IVXLC]+\. — /, "");
    if (fold(title) !== fold(words)) throw new Error(`${id}: ${where} is headed "${heading}", not "${title}"`);
    return { title, heading, paragraphs: paragraphsOf(html, { where, stats }) };
  });
}

/**
 * Throws unless the reader met what `expected` says it met in a work's pages (counts: of `stats`' numbers, the length
 * of its lists and the sum of its maps), each small capital `smallCaps` names and each of `transforms` once.
 */
export function checkStats(stats, expected, { id, smallCaps = [], transforms = [] }) {
  const count = (value) => (typeof value === "number" ? value : Array.isArray(value) ? value.length : [...value.values()].reduce((a, b) => a + b, 0));
  for (const [key, want] of Object.entries(expected)) {
    if (count(stats[key]) !== want) throw new Error(`${id}: ${count(stats[key])} ${key} met, not ${want}`);
  }
  for (const [typed] of smallCaps) if (!stats.smallCaps.has(typed)) throw new Error(`${id}: the small capitals "${typed}" are not met`);
  for (const [from] of transforms) if (stats.transforms.get(from) !== 1) throw new Error(`${id}: "${from.slice(0, 40)}…" met ${stats.transforms.get(from) ?? 0} times, not once`);
}

/** The sections' text, for `pinned`: each one's label and its paragraphs. */
export const digestOf = (sections) => sections.map(({ label, paragraphs }) => [label, paragraphs.map(({ text }) => text)]);


// ── Les Trois Mousquetaires ─────────────────────────────────────────────────────────────────────────────────────────

const ID = "les-trois-mousquetaires";
const TITLE = "Les Trois Mousquetaires";
/** The work's index page on fr.wikisource and its pinned revision (its table of contents). */
const ROOT = ["Les Trois Mousquetaires", 13894930];
/** The preface, the sixty-seven chapters and the epilogue, each a subpage of ROOT, pinned to its revision. */
const REVIDS = [
  13417009, 13417011, 12359040, 12359042, 12359044, 12359047, 12359061, 12359116, 5703452, 11327348, 5734609, 5734375, 5833874, 12603721, 5734604, 5747612, 5948632,
  5948633, 5948634, 5948635, 5948636, 5948637, 5948638, 5948639, 5948641, 5948660, 5948665, 5948666, 5948668, 5948669, 5948670, 5948671, 5948672, 5948673, 5948674,
  5948675, 5948676, 9633907, 15807756, 5948681, 5948682, 5948683, 12628955, 12601909, 5948687, 5948688, 5948689, 9633890, 6010497, 12267776, 6010500, 6010509,
  6010508, 6010510, 6010511, 6010504, 6010505, 6010507, 6010501, 6010502, 6010503, 6010518, 6010519, 12683172, 6010521, 6010522, 12601988, 6010524, 11304079,
];
export const PAGES = REVIDS.map((revid, i) => [i === 0 ? "Préface" : i === REVIDS.length - 1 ? "Épilogue" : `Chapitre ${i}`, revid]);

/** The preface's heading over its first paragraph (the print's caption of it), left out with the heading. */
const PREFACE_HEADING = "DANS LAQUELLE IL EST ÉTABLI QUE MALGRÉ LEURS NOMS EN OS ET EN IS, LES HÉROS DE L’HISTOIRE QUE NOUS ALLONS AVOIR L’HONNEUR DE RACONTER À NOS LECTEURS N’ONT RIEN DE MYTHOLOGIQUE.";
/** The line that closes the book. */
const CLOSING = "FIN DES TROIS MOUSQUETAIRES.";
/** Chapter titles whose heading the table of contents words or spells otherwise, as the heading has them (by page). */
const TITLES = {
  12: "George Villiers, duc de Buckingham",
  13: "Monsieur Bonacieux",
  16: "Où monsieur le garde des sceaux Séguier chercha plus d’une fois la cloche pour la sonner, comme il le faisait autrefois",
  41: "Le siége de La Rochelle",
  46: "Le bastion de Saint-Gervais",
  51: "Officier !",
};
/** The coquilles whose print reading is kept (see coquillePolicy), and the print's proper names in lower case mended. */
const COQUILLES = {
  keepPrint: [
    ["Dampmartin", "Dammartin", 1],
    ["tout à fait", "tout-à-fait", 1],
    ["As-tu", "Avez-vous", 1],
    ["te", "vous", 1],
    ["interrogation", "interrogatoire", 1],
    ["conspireraient", "conspiraient", 1],
    ["retiendra", "retient", 1],
    ["leurs fusils", "leur fusil", 1],
  ],
  // "roi salomon"; "un tour de clé, Alors d’Artagnan".
  takeCase: ["s", "Alors"],
};
/** The print's slips in its marks, and the decorated initials the page misreads, amended ([as read, as taken, times]). */
const ERRATA = [
  // The decorated initials whose picture the page names by another letter, or sets a space after.
  ["I’affaire fit grand bruit", "L’affaire fit grand bruit", 1],
  ["Ie soir, milady", "Le soir, milady", 1],
  ["Ie lendemain, lorsque Felton", "Le lendemain, lorsque Felton", 1],
  ["Ie désespoir d’Athos", "Le désespoir d’Athos", 1],
  ["Apeine arrivé au camp", "A peine arrivé au camp", 1],
  ["D ’Artagnan", "D’Artagnan", 3],
  ["T out le long de la route", "Tout le long de la route", 1],
  ["T rois jours après", "Trois jours après", 1],
  // The words of a letter d'Artagnan and Athos dictate, and of a pass de Winter reads, closed but not opened.
  ["— Chassée par son mari, »", "— « Chassée par son mari, »", 1],
  ["— Ordre de conduire à… »", "— « Ordre de conduire à… »", 1],
];
/**
 * Quotations the print leaves open, closed at the end of the paragraph before these (the Jesuit's gloss, Aramis's
 * letter, the words Milady breaks off).
 */
const CLOSE_BEFORE = ["—\u00A0Imposez les mains, répéta le curé", "Le mendiant décousait toujours", "Milady s’arrêta, et un sourire amer"];
/**
 * How many paragraphs and lines reopen with « a quotation the one before leaves open (the letters, Milady's story),
 * each carried on with the guillemet de suite instead.
 */
const REOPENED = 111;
/** Narration the print sets inside a quotation (Aramis's exordium, which the others interrupt), by its opening words. */
const CONTINUES = ["D’Artagnan s’ennuyait profondément"];

/** What the reader meets in the pages (see checkStats). */
const STATS = { initials: 68, coquilles: 350, printKept: 96, figures: 89, captions: 23, figureJoins: 10, salutations: 2, poems: 2, apart: 103, tables: 0, accounts: 0, formulas: 0, hidden: 0 };
/** The SHA-256 of the sections as read (textSha256 of digestOf). */
const SECTIONS_SHA256 = "a8c1f2043edf4a481831cf57b9cc3b9deefad3e3d6251796c07ed557e8e879fe";

/** The sections of the novel: { sections: [{ label, paragraphs }], stats }, paragraphs as spaced gives them. */
export function sectionsOf(root, pages) {
  const stats = newStats();
  const policy = coquillePolicy(COQUILLES);
  const chapters = applyErrata(chaptersOf(root, pages, { id: ID, pageNames: PAGES.map(([name]) => name), policy, titles: TITLES, stats }), ERRATA, ID);
  policy.check(ID);
  checkStats(stats, STATS, { id: ID });
  const sections = chapters.map(({ title, paragraphs }, i) => {
    let body = paragraphs;
    if (i === 0) {
      if (body[0].text !== PREFACE_HEADING) throw new Error(`${ID}: the preface opens "${body[0].text.slice(0, 40)}"`);
      body = body.slice(1);
    }
    if (i === pages.length - 1) {
      if (body.at(-1).text !== CLOSING) throw new Error(`${ID}: the epilogue closes "${body.at(-1).text}"`);
      body = body.slice(0, -1);
    }
    const label = i === 0 ? "Préface" : i === pages.length - 1 ? "Épilogue" : `Chapitre ${i === 1 ? "premier" : roman(i)}. ${frenchSpacing(title)}`;
    return { label, paragraphs: spaced(body) };
  });
  pinned(digestOf(sections), SECTIONS_SHA256, `${ID}: the Wikisource pages`);
  return { sections, stats };
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Three Musketeers",
  language: "fr",
  author: "Alexandre Dumas",
  category: "novels",
  yearLabel: "1844",
  description: "Monté de Gascogne à Paris pour entrer aux mousquetaires du roi, le jeune d'Artagnan se lie à Athos, Porthos et Aramis, sauve l'honneur d'Anne d'Autriche dans l'affaire des ferrets et affronte le cardinal de Richelieu et Milady.",
  books: [
    {
      title: TITLE,
      load: async (helpers) => ({
        root: await ws.wsRendered(helpers, ROOT[1], { title: ROOT[0] }),
        pages: await loadChapters(helpers, { id: ID, root: ROOT[0], pages: PAGES }),
      }),
      units: ({ root, pages }, helpers) => {
        const { sections } = sectionsOf(root, pages);
        const units = unitsOf(sections, helpers, { id: ID, quotes: { reopened: REOPENED, closeBefore: CLOSE_BEFORE, continues: CONTINUES } });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
