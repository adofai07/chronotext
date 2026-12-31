// The reader of the illustrated children's books of French Wikisource, printings with pictures (Dentu's Sans famille):
// the pictures and the captions the print sets under them taken out, each by name, so that none is read as text; a
// speech's heading, its speaker's name in small capitals centred over it, opening the speech's first paragraph
// ("NAME. Its first words"); a paragraph a picture parts, which the transcription carries on with a line break of no
// height, made one again; verse and the lines a print sets apart (centred, set in, set to the right) on lines of their
// own; a quotation an exchange carries over its speeches, and one a paragraph leaves open, closed where the narration
// takes up again (illustratedSections, illustratedUnits); and the abbreviations these texts use, after which no
// sentence ends (ABBREVIATIONS).

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { corrected, PARAGRAPH } from "./la-bete-humaine.mjs";
import { BREAK, groupSection } from "./madame-bovary.mjs";

const { renderedText } = wikisource("fr");


/**
 * Private-use characters, set at the start of a block before a page is read and taken out again: SPEAKER (a speech's
 * heading, its speaker's name and any direction, which the print centres over the speech), JOIN (a block that carries
 * on the paragraph a picture parted it from: the transcription opens it with a line break of no height), VERSE (a
 * stanza), LINE (a line the print sets apart: centred, set in, or set to the right, as a letter's salutation and
 * signature) and SPACE (a space the print leaves, set as the transcription's block of padding or line height).
 */
const SPEAKER = "\uE040";
const JOIN = "\uE041";
const VERSE = "\uE042";
const LINE = "\uE043";
const SPACE = "\uE044";
const MARKS = /[\uE040-\uE044]/;

/** U+2060 WORD JOINER, after a speaker's heading while the text is grouped, so that no sentence ends there (taken out after). */
const GLUE = "\u2060";

/** The transcription's line break of no height, which carries a paragraph on after a picture ({{nr}}). */
const NO_BREAK = /<br style="font-size:0;line-height:0;display:block;margin:0;padding:0;" \/>/g;

/** A rendered page's text, the transcluded scan pages, without the header before it (the whole page if it has none). */
const textOf = (html) => {
  const at = html.indexOf('class="prp-pages-output"');
  return at < 0 ? html : html.slice(html.lastIndexOf("<", at));
};

/** The words of a piece of HTML: tags gone (a block's and a line break as a space), entities decoded, spaces collapsed. */
const wordsOf = (html) =>
  decodeEntities(html.replace(/<(?:br|\/?(?:div|p|td|th|tr|li|figure|figcaption|table|tbody))\b[^>]*>/g, " ").replace(/<[^>]+>/g, ""))
    .replace(/[\s\u00A0]+/g, " ")
    .trim();

/** The end of the element of tag `tag` that opens at `at` in `html`, the same tags nested inside it counted. */
function elementEnd(html, at, tag) {
  const re = new RegExp(`<(/?)${tag}\\b[^>]*?(/?)>`, "g");
  re.lastIndex = at;
  let depth = 0;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    if (m[2]) continue;
    depth += m[1] ? -1 : 1;
    if (depth === 0) return m.index + m[0].length;
  }
  throw new Error(`an unclosed <${tag}> at ${at}: ${html.slice(at, at + 80)}`);
}

/** Each element an opening tag matching `opener` starts (of tag `tag`), replaced by what `replace(element)` gives, or kept where it gives null. */
function replaceElements(html, opener, tag, replace) {
  let out = "";
  let from = 0;
  const re = new RegExp(opener.source, "g");
  for (let m = re.exec(html); m; m = re.exec(html)) {
    if (m.index < from) continue;
    const end = elementEnd(html, m.index, tag);
    const replacement = replace(html.slice(m.index, end));
    if (replacement === null) continue;
    out += html.slice(from, m.index) + replacement;
    from = end;
    re.lastIndex = end;
  }
  return out + html.slice(from);
}

/** The block a speech's heading is set in: a centred line ({{c}}), or {{personnage}}'s. */
const HEADING_DIV = /<div style="text-align:center;(?:clear:both;| page-break-after: avoid; margin: 1\.5em 0 0\.5em;)">/;

/**
 * A speech's heading as the print sets it, in small capitals with any direction after a comma, read from the block
 * the transcription sets it in: "SOPHIE.", "MADELEINE, regardant la poupée.", the name in capitals (the print's
 * small capitals), the direction as typed. Two templates set it: {{sc}} in a centred block, the name in lower case
 * ("<span class="sc">madeleine, </span><i>regardant la poupée</i>."), and {{personnage}}, the name as typed with its
 * full stop, or without it and a direction after it ("<span class="personnage">Camille</span><span
 * class="didascalie">, riant.</span>"). Where the transcription gives {{personnage}} the direction as a third
 * parameter, the template sets it as a colour and shows nothing ("style="color:criant;""): the direction is read from
 * there, as the print shows it (`counts.hiddenDirections`). Returns null for a block that is no heading.
 */
function speakerHeading(inner, counts) {
  const sc = /^<span class="sc">([^<]*)<\/span>([\s\S]*)$/.exec(inner.trim());
  const personnage = /^<span class="personnage" style="(?:color:([^";]*);)?">([^<]*)<\/span>([\s\S]*)$/.exec(inner.trim());
  if (!sc && !personnage) return null;
  let name;
  let rest;
  if (sc) [, name, rest] = sc;
  else {
    const [, hidden, typed, after] = personnage;
    name = typed;
    rest = after;
    if (hidden) {
      if (wordsOf(rest)) throw new Error(`a heading with a direction twice: ${inner}`);
      counts.hiddenDirections = (counts.hiddenDirections ?? 0) + 1;
      rest = `, ${decodeEntities(hidden).trim()}`;
    }
    rest = rest.replace(/^<span class="didascalie">([\s\S]*)<\/span>$/, "$1");
  }
  name = decodeEntities(name).replace(/\s+/g, " ");
  let direction = wordsOf(rest.replace(/<\/?i>/g, ""));
  // The comma the {{sc}} template takes inside its span ("madeleine, ").
  if (/,\s*$/.test(name)) {
    name = name.replace(/,\s*$/, "");
    direction = `, ${direction}`;
  }
  name = name.trim();
  if (!name || /[<>]/.test(direction)) throw new Error(`a heading the module cannot read: ${inner}`);
  const text = `${name.toLocaleUpperCase("fr")}${direction.replace(/^ ?,/, ",").replace(/^(?=[^,.])/, " ")}`.replace(/ +/g, " ").trim();
  // {{personnage}} sets a speech's heading only, and the print closes each with a full stop, which the transcription
  // types in most and leaves out of some (a name typed alone, or with its direction as a colour).
  if (personnage && !text.endsWith(".")) {
    counts.stops = (counts.stops ?? 0) + 1;
    return `${text}.`;
  }
  return text;
}

/**
 * A rendered page's HTML, ready to read (`ctx.counts` gathers what was changed, for the work's checks):
 * - each correction the transcription marks (a span of class "coquille", the correction as its text and the print's
 *   reading as its title) set as the module decides it: the correction where it mends a misprint (`misprints`) and the
 *   print's reading where it changes what the print's day wrote (`printed`), each [print, correction, times], counted
 *   in `met` (the lists write a no-break space as a space); a correction neither list names throws;
 * - the pictures go (a <figure>, the block or table that frames one, a picture set in the text), each counted, and so
 *   does each caption the print sets under one, which the module names (`captions`, each met once): the caption a
 *   table sets in its second row, or a centred block after the picture;
 * - the spaces the print leaves (blocks of padding or of line height) go, but where `spaces` says a space parts two
 *   scenes, as SPACE;
 * - a heading's lines are read as one line;
 * - a speech's heading becomes a block of its own, SPEAKER and the heading as the print sets it (speakerHeading); the
 *   transcription's line break of no height, which carries a paragraph on after a picture, JOIN; a poem's stanzas,
 *   VERSE; a line set apart (centred, or set to the right), LINE;
 * - any other layout throws.
 */
function prepared(html, ctx) {
  const { id, page, misprints, printed, met, counts, captions, captionsMet } = ctx;
  let out = textOf(html)
    .replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/<link [^>]*\/>/g, "");
  // The page's furniture: Wikisource's header, its links to the chapters before and after, its data.
  out = replaceElements(out, /<div\b[^>]*(?:id="(?:headertemplate|subheader|ws-data)"|class="(?:[^"]*\s)?(?:ws-noexport|navigation-bar)(?:\s[^"]*)?")[^>]*>/, "div", () => "");
  const plain = (text) => text.replace(/[\u00A0\u202F]/g, " ");
  const decide = (print, read) => {
    for (const [list, take] of [[misprints, read], [printed, print]]) {
      const entry = list.find(([p, r]) => p === plain(print) && r === plain(read));
      if (entry) {
        met.set(entry, (met.get(entry) ?? 0) + 1);
        return take;
      }
    }
    throw new Error(`${id}: ${page} corrects the print's "${print}" to "${read}", which the module has not decided`);
  };
  let corrections = 0;
  out = out.replace(/<span class="coquille" title="([^"]*)">([^<]*)<\/span>/g, (_, print, read) => {
    corrections += 1;
    return decide(decodeEntities(print), decodeEntities(read));
  });
  if (corrections !== (html.match(/class="coquille"/g) ?? []).length) throw new Error(`${id}: ${page} has a correction the module cannot read`);
  // The letters a transcription hides to set a line of verse in (its indent typed as the line above's first letters).
  out = out.replace(/<span style="visibility:hidden; color:transparent;">[^<]*<\/span>/g, () => {
    counts.hidden = (counts.hidden ?? 0) + 1;
    return "";
  });
  // A superscript o after the n of "numéro" is º, as the corpus writes it ("nº 1").
  out = out.replace(/\bn<sup\b[^>]*>o<\/sup>/g, () => {
    counts.numeros = (counts.numeros ?? 0) + 1;
    return "nº";
  });
  // The long s, as the corpus writes every text: s.
  out = out.replace(/ſ/g, () => {
    counts.longS = (counts.longS ?? 0) + 1;
    return "s";
  });
  // The pictures: a table that frames one (its caption in a row below it), a floated block that does, a centred block
  // or a paragraph that holds one alone, a figure anywhere else, and a picture set in a line.
  const caption = (words) => {
    if (!words) return;
    const k = captions.findIndex((c, i) => c === words && !captionsMet.has(i));
    if (k < 0) ctx.unknownCaptions.push(`${page}: "${words}"`);
    else captionsMet.add(k);
  };
  const picture = () => {
    counts.pictures = (counts.pictures ?? 0) + 1;
    return "";
  };
  out = replaceElements(out, /<table\b/, "table", (element) => {
    // A table that frames no picture only lays its cells out (a poem set in the middle of the page): its cells are blocks.
    if (!/<figure\b/.test(element)) {
      counts.layoutTables = (counts.layoutTables ?? 0) + 1;
      return element.replace(/<\/?(?:table|tbody|tr)\b[^>]*>/g, "").replace(/<td\b[^>]*>/g, "<div>").replace(/<\/td>/g, "</div>");
    }
    caption(wordsOf(element.replace(/<figure\b[\s\S]*?<\/figure>/g, "")));
    return picture();
  });
  out = replaceElements(out, /<span style="break-inside:avoid;[^"]*">/, "span", (element) => {
    if (!/<figure\b|<img\b/.test(element)) return null;
    caption(wordsOf(element.replace(/<figure\b[\s\S]*?<\/figure>/g, "")));
    return picture();
  });
  out = replaceElements(out, /<div\b[^>]*>/, "div", (element) => {
    if (!/^<div\b[^>]*>\s*<figure\b[\s\S]*<\/figure>\s*<\/div>$/.test(element) || (element.match(/<figure\b/g) ?? []).length !== 1) return null;
    return picture();
  });
  out = replaceElements(out, /<figure\b/, "figure", picture);
  out = replaceElements(out, /<span\b[^>]*\btypeof="mw:File[^"]*"/, "span", picture);
  // The captions set apart under a picture: a centred block (or one in smaller type) that the module names.
  out = replaceElements(out, /<div style="text-align: ?center;[^"]*">/, "div", (element) => {
    if (/class="(?:sc|personnage|poem)"|<figure\b/.test(element)) return null;
    const words = wordsOf(element);
    if (!captions.some((c, i) => c === words && !captionsMet.has(i))) return null;
    caption(words);
    return "";
  });
  if (/<img\b/.test(out)) throw new Error(`${id}: ${page} keeps a picture the module does not read`);
  // The spaces the print leaves: layout, or a scene break where `spaces` names the paragraph after one.
  out = out
    .replace(/<div style="padding-bottom: ?[\d.]+em;?"> <\/div>|<div style="line-height: ?\d+;"><br \/><\/div>/g, SPACE)
    .replace(/<p><br \/>\s*<\/p>/g, "")
    .replace(/<p style="break-after:page;[^"]*">(?:&#8204;)?<\/p>/g, "");
  // A heading's lines are one line (the chapter's numeral over its title).
  out = out.replace(/<(h[2-6])\b[^>]*>([\s\S]*?)<\/\1>/g, (_, tag, inner) => `<${tag}>${wordsOf(inner.replace(/<span id="[^"]*"><\/span>/g, "").replace(/<div[^>]*>[\s\S]*?<\/div>|<br\s*\/?>|\uE044/g, " "))}</${tag}>`);
  // A speech's heading.
  out = replaceElements(out, HEADING_DIV, "div", (element) => {
    const inner = element.replace(/^<div[^>]*>/, "").replace(/<\/div>$/, "");
    if (!/class="(?:sc|personnage)"/.test(inner) || /class="poem"/.test(inner)) return null;
    const heading = speakerHeading(inner, counts);
    if (heading === null) throw new Error(`${id}: ${page} has a centred block the module cannot read: ${inner.slice(0, 120)}`);
    // A line in small capitals that closes on no full stop is no speech's heading (the closing "FIN").
    if (!heading.endsWith(".")) return `<div>${LINE}${heading}</div>`;
    counts.speakers = (counts.speakers ?? 0) + 1;
    return `<p>${SPEAKER}${heading}</p>`;
  });
  // The line break that carries a paragraph on after a picture.
  out = out.replace(NO_BREAK, () => {
    counts.joins = (counts.joins ?? 0) + 1;
    return JOIN;
  });
  // A song's score, which the print engraves (the transcription's, which the wiki does not draw), goes as a picture does.
  out = out.replace(/<div class="mw-ext-score-disabled">[^<]*<\/div>/g, picture);
  // The short rule the print sets under a part's title.
  out = out.replace(/(<\/h[2-6]>(?:\s|<p><br \/>\s*<\/p>)*)<hr style="[^"]*width:\d+em;[^"]*" \/>/g, (_, before) => {
    counts.rules = (counts.rules ?? 0) + 1;
    return before;
  });
  // A paragraph the print sets in from its first line (a letter's salutation) is a line set apart; the lines of a song
  // in smaller type, inside a poem's frame, are its stanza.
  out = out.replace(/<div class="alinea" style="padding-left:0em;text-indent:5em;[^"]*">/g, `<div>${LINE}`);
  out = out.replace(/<div class="alinea" style="font-size:85%;padding-left:5em;[^"]*">/g, "<div>");
  // A poem's stanzas, each a paragraph of lines, its frame (a centred block in smaller type) unwrapped.
  out = replaceElements(out, /<div\b[^>]*class="poem[^"]*"[^>]*>/, "div", (element) => {
    counts.poems = (counts.poems ?? 0) + 1;
    return element.replace(/^<div[^>]*>/, "<div>").replace(/<p>/g, `<p>${VERSE}`);
  });
  out = out.replace(/<div style="text-align:center;clear:both;font-size:\d+%;">(?=<div>[\s\S]*?\uE042)/g, "<div>");
  // Words in small capitals typed in lower case, in capitals, as the print sets them; typed with their capitals, as typed.
  out = out.replace(/<span class="sc">([^<]*)<\/span>/g, (_, words) => (/\p{Lu}/u.test(decodeEntities(words)) ? words : words.toLocaleUpperCase("fr")));
  out = out.replace(/<div style="clear:both"><\/div>/g, "");
  // Lines set apart: centred, or set to the right (a signature).
  out = out.replace(/<div style="(margin-left: ?[\d.]+em;?)">/g, () => `<div>${LINE}`);
  out = out.replace(/<div style="(text-align: ?(?:center|right);[^"]*)">/g, (tag, style) => {
    if (/font-size|margin-right|clear:both|font-variant|float:right/.test(style) || /^text-align: ?(?:center|right);?$/.test(style)) return `<div>${LINE}`;
    throw new Error(`${id}: ${page} lays a block out as "${style}", which the module does not read`);
  });
  for (const [, style] of out.matchAll(/<(?:div|p|span)\b[^>]*style="([^"]*)"/g)) {
    if (/^(?:font-size:\d+%;?|font-variant:small-caps;?|text-transform:uppercase;?)$/.test(style)) continue;
    if (/^position:absolute;|^width:100%;padding-left:0px|^text-align:(?:left|right);float:|^text-align:center;margin-left:25%|display:none/.test(style)) continue;
    throw new Error(`${id}: ${page} lays a block out as "${style}", which the module does not read`);
  }
  // The short rule the print sets over its footnotes, at a page's end.
  out = out.replace(/<hr style="[^"]*width:\d+em;[^"]*" \/>(?=(?:\s|&#32;|<\/div>)*(?:<ol class="references">|$))/g, "");
  if (/<(center|table|pre|blockquote|ul|dl|dd|math|hr)\b/.test(out.replace(/<ol class="references">[\s\S]*?<\/ol>/g, ""))) throw new Error(`${id}: ${page} has a block the module does not read`);
  return out;
}

/**
 * A page's blocks as paragraphs { text, kind, before }, or BREAK: a heading's block (SPEAKER) opens the paragraph of
 * the speech after it, glued to it; a block the transcription carries on after a picture (JOIN) joins the paragraph
 * before it; a stanza is verse; a line set apart is a line of its own; a space the print leaves parts two scenes where
 * `breaks` names the paragraph after it (its opening words), and is layout elsewhere. With `lineEach`, every paragraph
 * starts a line, as the cards of a dialogue set in the play's form show it (`before` "\n", and "\n\n" between two
 * stanzas); without it, a paragraph of prose follows one of prose after a space, and starts a line after verse or lines
 * set apart. French spacing is set on every line.
 */
function shaped(blocks, { id, page, breaks, lines, lineEach, stats }) {
  const paragraphs = [];
  let heading = null;
  let space = false;
  for (const block of blocks) {
    if (typeof block !== "string") throw new Error(`${id}: an ornament in ${page}`);
    const mark = MARKS.test(block[0]) ? block[0] : null;
    const text = (mark ? block.slice(1) : block).trim();
    if (MARKS.test(text)) throw new Error(`${id}: a mark inside a block in ${page}: "${text.slice(0, 60)}"`);
    if (mark === SPACE) {
      if (text) throw new Error(`${id}: text in a space in ${page}`);
      space = true;
      continue;
    }
    if (!text) continue;
    const last = paragraphs.findLast((p) => p !== BREAK);
    if (mark === JOIN) {
      if (heading !== null || !last || last.kind !== "prose") throw new Error(`${id}: a paragraph carried on after no paragraph in ${page}: "${text.slice(0, 60)}"`);
      last.text += ` ${frenchSpacing(text)}`;
      last.glued += ` ${frenchSpacing(text)}`;
      space = false;
      continue;
    }
    if (space) {
      const words = breaks.find((w) => text.startsWith(w));
      if (words) {
        stats.breaks.add(words);
        if (!last) throw new Error(`${id}: a scene break before any text in ${page}`);
        paragraphs.push(BREAK);
      }
      space = false;
    }
    if (mark === SPEAKER) {
      if (heading !== null) throw new Error(`${id}: two headings in a row in ${page}: "${heading}", "${text}"`);
      heading = text;
      continue;
    }
    if (mark === LINE) {
      const k = lines.findIndex((line, j) => line === text && !stats.lines.has(j));
      if (k < 0) {
        stats.unknown.push(`${page}: "${text}"`);
        continue;
      }
      stats.lines.add(k);
    }
    if (mark === VERSE && heading !== null) {
      // A speech in verse: its heading opens its first line.
      const head = frenchSpacing(heading);
      const spaced = frenchSpacing(text);
      paragraphs.push({ text: `${head} ${spaced}`, glued: `${head}${GLUE} ${spaced}`, kind: "verse", before: "\n", speaker: head });
      heading = null;
      stats.speeches += 1;
      continue;
    }
    if (mark === VERSE || mark === LINE) {
      if (heading !== null) throw new Error(`${id}: a heading over a line in ${page}`);
      const kind = mark === VERSE ? "verse" : "lines";
      const spaced = frenchSpacing(text);
      if (kind === "lines" && last?.kind === "lines") {
        last.text += `\n${spaced}`;
        last.glued += `\n${spaced}`;
        continue;
      }
      paragraphs.push({ text: spaced, glued: spaced, kind, before: kind === "verse" && last?.kind === "verse" ? "\n\n" : "\n" });
      continue;
    }
    if (text.includes("\n")) throw new Error(`${id}: a paragraph of several lines in ${page}: "${text.slice(0, 80)}"`);
    const spaced = frenchSpacing(text);
    if (heading !== null) {
      const head = frenchSpacing(heading);
      paragraphs.push({ text: `${head} ${spaced}`, glued: `${head}${GLUE} ${spaced}`, kind: "prose", before: "\n", speaker: head });
      heading = null;
      stats.speeches += 1;
      continue;
    }
    paragraphs.push({ text: spaced, glued: spaced, kind: "prose", before: lineEach || (last && last.kind !== "prose") ? "\n" : " " });
  }
  if (heading !== null) throw new Error(`${id}: ${page} ends on a heading: "${heading}"`);
  // A paragraph whose sentence runs on into the lines set apart after it (a letter's last words and its signature)
  // keeps them, each on a line of its own, so that no passage ends between.
  for (let i = paragraphs.length - 2; i >= 0; i--) {
    const [first, next] = [paragraphs[i], paragraphs[i + 1]];
    if (first === BREAK || next === BREAK || first.kind !== "prose" || next.kind !== "lines" || !/[\p{L},]$/u.test(first.text)) continue;
    first.text += `\n${next.text}`;
    first.glued += `\n${next.glued}`;
    paragraphs.splice(i + 1, 1);
    stats.runOn += 1;
  }
  return paragraphs;
}

/**
 * The work's sections, [{ label, paragraphs }] in reading order, from its rendered pages (cheri.mjs's novelPages:
 * [root, ...pages]), each paragraph { text, glued, kind, before, speaker? } (shaped) or BREAK.
 *
 * `spec`:
 * - `pages`, [title, revid, headings]: `headings`, the page's headings as read, each [heading, label], `label` the
 *   section it opens, or null for a heading that opens none (a part's title, over its first chapter's); a page with no
 *   heading of its own is [[null, label]];
 * - `drop`, the blocks a page has that are not the work's (the closing "FIN"): [page index, words], each met once;
 * - `captions`, the captions the print sets under its pictures, each met once (as read, tags gone); `pictures`, how many
 *   pictures the pages have; `joins`, how many paragraphs a picture parts that the transcription carries on; `speakers`,
 *   how many speeches have a heading in the transcription, and `speeches` how many once the errata are applied (the
 *   same unless an erratum restores a heading); `hiddenDirections`, how many of those headings give their direction as a colour,
 *   and `stops`, how many lack the full stop the print closes them with; `poems`;
 * - `lines`, the lines set apart that the work keeps (a letter's salutation and signature), each met once: any other
 *   line set apart throws, so that a caption is never read as text;
 * - `breaks`, the opening words of each paragraph after a space that parts two scenes, each met once; `runOn`, how many
 *   paragraphs end inside a sentence that runs on into the lines set apart after them (a signature), which they keep;
 * - `misprints` and `printed`, the corrections taken and refused (prepared), each met as many times as it says;
 *   `errata`, as la-bete-humaine.mjs's corrected takes them ([title, the transcription's words, the print's]), applied
 *   after the pin, so that the digest pins the transcription as it stands;
 * - `hidden` and `longS`, how many hidden letters (a verse line's indent typed as letters) and long s the pages have;
 * - `lineEach`: every paragraph starts a line (true, the default, for a dialogue set in the play's form), or prose runs
 *   on after a space (false);
 * - `sha256`, the digest of the pages' headings and paragraphs as read (textSha256 of [[headings, paragraphs], …]).
 */
export function illustratedSections(rendered, spec) {
  const { id, pages, drop = [], captions = [], lines = [], errata = [], misprints = [], printed = [], breaks = [], lineEach = true, sha256 } = spec;
  const [, ...chapterPages] = rendered;
  if (chapterPages.length !== pages.length) throw new Error(`${id}: ${chapterPages.length} pages, not ${pages.length}`);
  const met = new Map();
  const counts = {};
  const captionsMet = new Set();
  // A space the print leaves is a block of its own where it stands between two blocks, and layout inside a paragraph
  // (where a picture parted it).
  const spaces = (paragraphs) =>
    paragraphs.map((text) =>
      typeof text !== "string"
        ? text
        : /^[\s\uE044]+$/.test(text)
          ? SPACE
          : // A line break of no height inside a paragraph, where the text runs on round a picture, parts nothing.
            text.replace(/[ \n]*\uE044[\uE044 \n]*/g, " ").trim().replace(/(?<=.)[ \n]*\uE041[ \n]*/gs, " "),
    );
  const unknownCaptions = [];
  const read = chapterPages
    .map((page, p) => renderedText(prepared(page.html, { id, page: pages[p][0], misprints, printed, met, counts, captions, captionsMet, unknownCaptions })))
    .map((page) => ({ ...page, paragraphs: spaces(page.paragraphs) }));
  if (unknownCaptions.length) throw new Error(`${id}: captions the module does not name:\n${unknownCaptions.join("\n")}`);
  pinned(
    read.map(({ headings, paragraphs }) => [headings.map(({ title }) => title), paragraphs]),
    sha256,
    `${id}: the Wikisource pages`,
  );
  for (const key of ["pictures", "joins", "speakers", "hiddenDirections", "stops", "poems", "rules", "hidden", "longS", "layoutTables", "numeros"]) {
    if (process.env.COUNTS) console.log(key, counts[key]);
    else if ((counts[key] ?? 0) !== (spec[key] ?? 0)) throw new Error(`${id}: ${counts[key] ?? 0} ${key} read, not ${spec[key] ?? 0}`);
  }
  for (const [list, what] of [[misprints, "misprint"], [printed, "printed reading"]]) {
    for (const entry of list) if ((met.get(entry) ?? 0) !== entry[2]) throw new Error(`${id}: the ${what} "${entry[0]}" → "${entry[1]}" is met ${met.get(entry) ?? 0} times, not ${entry[2]}`);
  }
  for (const [k, words] of captions.entries()) if (!captionsMet.has(k)) throw new Error(`${id}: the caption "${words}" is not found`);
  const fixed = new Set();
  const pagesRead = read.map((page, p) => ({ ...page, paragraphs: corrected(page.paragraphs, { id, page: pages[p][0], errata, met: fixed }) }));
  for (const erratum of errata) if (!fixed.has(erratum)) throw new Error(`${id}: the erratum "${erratum[1]}" is for ${erratum[0]}, which is not a page of the work`);
  const dropped = new Set();
  const stats = { breaks: new Set(), speeches: 0, lines: new Set(), unknown: [], runOn: 0 };
  const sections = [];
  for (const [p, { headings, paragraphs, missingPages }] of pagesRead.entries()) {
    const [title, , expected] = pages[p];
    if (missingPages.length) throw new Error(`${id}: ${title} lacks ${missingPages.join(", ")}`);
    if (paragraphs.some((paragraph) => typeof paragraph === "string" && paragraph.includes(PARAGRAPH))) throw new Error(`${id}: ${title} has the errata's separator`);
    const unheaded = expected.length === 1 && expected[0][0] === null;
    if (unheaded ? headings.length : headings.map(({ title: heading }) => heading).join("|") !== expected.map(([heading]) => heading).join("|")) {
      throw new Error(`${id}: ${title} is headed ${headings.map(({ title: heading }) => `"${heading}"`).join(", ")}`);
    }
    const starts = unheaded ? [0] : headings.map(({ index }) => index);
    const kept = (run) =>
      run.filter((text) => {
        const words = typeof text === "string" ? text.replace(MARKS, "").trim() : text;
        const k = drop.findIndex(([page, w], j) => page === p && !dropped.has(j) && words === w);
        if (k >= 0) dropped.add(k);
        return k < 0;
      });
    const before = kept(paragraphs.slice(0, starts[0])).filter((text) => typeof text !== "string" || text.replace(MARKS, "").trim());
    if (before.length) throw new Error(`${id}: text before the first heading of ${title}: "${String(before[0]).slice(0, 60)}"`);
    for (const [h, [, label]] of expected.entries()) {
      const run = kept(paragraphs.slice(starts[h], starts[h + 1] ?? paragraphs.length));
      // A heading that opens no section of its own (a part's title, over its first chapter's) has no text under it.
      if (label === null) {
        if (run.some((text) => typeof text !== "string" || text.replace(MARKS, "").trim())) throw new Error(`${id}: text under the heading "${expected[h][0]}" in ${title}`);
        continue;
      }
      const shapedRun = shaped(run, { id, page: title, breaks, lines, lineEach, stats });
      if (!shapedRun.length) throw new Error(`${id}: the section "${label}" is empty`);
      sections.push({ label, paragraphs: shapedRun });
    }
  }
  if (stats.unknown.length) throw new Error(`${id}: lines set apart that the module does not name (a caption, or a line it keeps):\n${stats.unknown.join("\n")}`);
  for (const [k, line] of lines.entries()) if (!stats.lines.has(k)) throw new Error(`${id}: the line set apart "${line}" is not found`);
  for (const [k, [page, words]] of drop.entries()) if (!dropped.has(k)) throw new Error(`${id}: "${words}" is not found in ${pages[page]?.[0]}`);
  for (const words of breaks) if (!stats.breaks.has(words)) throw new Error(`${id}: no space parts "${words}" from the paragraph before`);
  if (stats.runOn !== (spec.runOn ?? 0)) throw new Error(`${id}: ${stats.runOn} paragraphs run on into the lines after them, not ${spec.runOn ?? 0}`);
  const speeches = spec.speeches ?? spec.speakers ?? 0;
  if (stats.speeches !== speeches) throw new Error(`${id}: ${stats.speeches} speeches under a heading, not ${speeches}`);
  return sections;
}

/**
 * A section's paragraphs with their quotations as the corpus reads them, as madame-bovary.mjs's carryQuotations reads
 * them: a paragraph or line that opens with « while a quotation is open carries it on, the mark becoming the guillemet
 * de suite (`stats.reopened`); `closeBefore` closes the quotation open before a paragraph at the end of the paragraph
 * before, and `openAt` opens one at a paragraph's start, each once, as the print's own marks would read in today's
 * typography; `glued` and `endsNested` for groupSection. What these prints add: an exchange set in the play's form,
 * each speech under its speaker's name, which the print opens with « in the narration before it and closes with »
 * after its last reply, carries its quotation on through the speeches (`stats.speeches`), and a reply the dash opens
 * does too; a paragraph of narration inside an open quotation is a fault, and so is a closing mark with none open and a
 * scene or section that ends inside one.
 */
function carryQuotations(paragraphs, section, { continues, closeBefore, openAt, stats }) {
  let depth = 0;
  let previous = null;
  const opening = (list, text) => list.find((words) => text.startsWith(words));
  for (const paragraph of paragraphs) {
    if (paragraph === BREAK) {
      if (depth !== 0) stats.faults.push(`${section}: a scene ends inside a quotation`);
      depth = 0;
      previous = null;
      continue;
    }
    const texts = paragraph.text.split("\n");
    const glueds = paragraph.glued.split("\n");
    const lines = texts.map((line, i) => {
      let text = line;
      let glued = glueds[i];
      const close = i === 0 && depth > 0 && opening(closeBefore, text);
      if (close) {
        if (depth !== 1 || !previous) stats.faults.push(`${section}: no quotation to close before "${close}"`);
        previous.text += "\u202F»";
        previous.glued += "\u202F»";
        stats.closed.push(close);
        depth = 0;
      }
      const open = i === 0 && depth === 0 && opening(openAt, text);
      if (open) {
        text = `«\u202F${text}`;
        glued = `«\u202F${glued}`;
        stats.opened.push(open);
      }
      let suite = false;
      if (depth > 0 && text.startsWith("«\u202F")) {
        stats.reopened++;
        text = `»${text.slice(1)}`;
        glued = `»${glued.slice(1)}`;
        suite = true;
      } else if (depth > 0 && i === 0 && paragraph.kind === "prose" && !/^[»—]/.test(text)) {
        const allowed = opening(continues, text);
        if (paragraph.speaker) stats.speeches++;
        else if (allowed) stats.continued.push(allowed);
        else stats.faults.push(`${section}: narration inside a quotation: "${text.slice(0, 70)}"`);
      }
      let out = "";
      for (const [k, ch] of [...glued].entries()) {
        if (ch === "«") depth++;
        else if (ch === "»" && !(k === 0 && suite)) {
          if (depth === 0) stats.faults.push(`${section}: a closing mark with none open: "${glued.slice(Math.max(0, k - 60), k + 1)}"`);
          depth = Math.max(0, depth - 1);
        }
        out += ch === " " && depth >= 2 && /[.!?…][\u00A0\u202F]?[»”’)]*$/.test(out) ? `${GLUE} ` : ch;
      }
      return { text, glued: out };
    });
    paragraph.text = lines.map((line) => line.text).join("\n");
    paragraph.glued = lines.map((line) => line.glued).join("\n");
    paragraph.endsNested = depth >= 2;
    previous = paragraph;
  }
  if (depth !== 0) stats.faults.push(`${section}: ends inside a quotation`);
}

/**
 * The sections as units { section, text, joinBefore?, opens?, closes?, breakBefore? }: their quotations carried
 * (carryQuotations), then each section grouped scene by scene and read back against its text (madame-bovary.mjs's
 * groupSection), the sentence rules given the work's `abbreviations` (words that never end a sentence, in lower case
 * without their full stop), so that no passage ends on one. `quotations` holds what carryQuotations must meet:
 * `closings` ([opening words, marks], the paragraphs that end inside a quotation the print never closes, given the
 * closing marks they lack), `reopened` (guillemets de suite the print sets as «), `speeches` (speeches under a heading inside an exchange's
 * quotation), and the opening words `closeBefore` and `openAt` name, each met once.
 */
export function illustratedUnits(sections, helpers, { id, abbreviations = [], quotations = {} }) {
  const { reopened = 0, speeches = 0, continues = [], closeBefore = [], openAt = [], closings = [] } = quotations;
  const stats = { reopened: 0, speeches: 0, faults: [], continued: [], closed: [], opened: [] };
  // A quotation the print opens inside a paragraph and never closes is closed at the paragraph's end (`closings`, the
  // paragraph's opening words, French spacing set, and how many marks it lacks there).
  for (const [words, times] of closings) {
    const found = sections.flatMap(({ paragraphs }) => paragraphs.filter((paragraph) => paragraph !== BREAK && paragraph.text.startsWith(words)));
    if (found.length !== 1) throw new Error(`${id}: ${found.length} paragraphs open with "${words}", not one`);
    found[0].text += "\u202F»".repeat(times);
    found[0].glued += "\u202F»".repeat(times);
  }
  for (const { label, paragraphs } of sections) carryQuotations(paragraphs, label, { continues, closeBefore, openAt, stats });
  if (stats.faults.length) throw new Error(`${id}: quotations out of order:\n${stats.faults.join("\n")}`);
  if (stats.reopened !== reopened) throw new Error(`${id}: ${stats.reopened} quotations carried on with a guillemet de suite, not ${reopened}`);
  if (stats.speeches !== speeches) throw new Error(`${id}: ${stats.speeches} speeches carry an exchange's quotation on, not ${speeches}`);
  for (const [list, done, what] of [[continues, stats.continued, "carried on by"], [closeBefore, stats.closed, "closed before"], [openAt, stats.opened, "opened at"]]) {
    for (const words of list) {
      const times = done.filter((w) => w === words).length;
      if (times !== 1) throw new Error(`${id}: a quotation is ${what} "${words}" ${times} times, not once`);
    }
  }
  const words = new Set(abbreviations);
  const bound = {
    ...helpers,
    splitSentences: (text, options = {}) => helpers.splitSentences(text, { ...options, abbreviations: new Set([...(options.abbreviations ?? []), ...words]) }),
    groupProse: (paragraphs, options = {}) => helpers.groupProse(paragraphs, { ...options, sentences: { ...options.sentences, abbreviations: new Set([...(options.sentences?.abbreviations ?? []), ...words]) } }),
  };
  return sections.flatMap(({ label, paragraphs }) => groupSection(paragraphs, bound, { id, section: label }));
}

/** The abbreviations these texts use: M. (monsieur), MM., Mme, Mlle, St (saint). */
export const ABBREVIATIONS = ["m", "mm", "mme", "mlle", "st"];
