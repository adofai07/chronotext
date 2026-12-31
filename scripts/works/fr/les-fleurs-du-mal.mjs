// Les Fleurs du mal, Charles Baudelaire (Paris, Poulet-Malassis et de Broise, 1857; second edition 1861).
//
// Source: French Wikisource, "Les Fleurs du mal (1861)" (ROOT, pinned at revision 15069774), whose table lists the
// poems' pages, one page per poem (PAGES), each pinned to its revision and read as MediaWiki renders it
// (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json), and the
// dedication's scan page, which the root shows only in its index's header ("Page:Baudelaire - Les Fleurs du mal
// 1861.djvu/8", DEDICATION, pinned to its revision too); the module checks that the table lists those pages, in that
// order. They transclude the scan "Baudelaire - Les Fleurs du mal 1861.djvu" (BnF ark bpt6k70860g), whose pages are
// all validated (checkQuality throws for any page below proofread); the sections taken are pinned by their digest
// (SECTIONS_SHA256), so that a proofreader's later change to a scan page fails loudly.
//
// Edition: the second edition, "augmentée de trente-cinq poëmes nouveaux" (Paris, Poulet-Malassis et de Broise,
// 1861), the last that Baudelaire arranged and saw through the press, and the text readers know: 126 poems in six
// parts, "Tableaux parisiens" among them. The six poems condemned in 1857 are not in it and are not added. The first
// edition (1857) is the condemned first state; the third (Michel Lévy, 1868) is posthumous, arranged by Asselineau and
// Banville with poems Baudelaire did not place there.
//
// Checked against the print: the transcription was read against the page images (Wikimedia Commons, the scan above)
// on fifteen pages spread over the book (pp. 8, 16, 17, 20, 30, 45, 58, 92, 141, 195, 199, 216, 231, 257 and 286 of the
// scan, about 1,900 words) and departs from them nowhere; it follows the print's spelling and punctuation ("Poëte",
// "très-simple", "rhythme", the misprinted "puissances supremes" of Bénédiction) and accents the capitals the print
// sets plain ("À peine", "MAÎTRE ET AMI"), as French typography does.
//
// What is taken: the dedication to Théophile Gautier, "Au lecteur", and the 126 poems of the six parts, from
// "Bénédiction" to "Le Voyage", each with the lines the print sets under its title (a dedication, "À VICTOR HUGO"; a
// subtitle, "STATUE ALLÉGORIQUE DANS LE GOÛT DE LA RENAISSANCE"). Left out: the title page, the portrait, the parts'
// half-titles (their names label the poems), the "FIN." that closes the book, the table of contents, Wikisource's
// header and notes, and the short rules the print sets under each title.
//
// Cleaning: French spacing is set on every line as it is read (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F
// before ; ! ? » and after «, U+00A0 before :, and a space on each side of a dash, U+00A0 after one that opens a line
// or follows punctuation), since the rendering gives its no-break spaces as spaces. Italics go ("ces Te Deum"); the
// indentation of the shorter lines goes, each line keeping a line of its own; the half-line that "Le Voyage" sets
// invisibly before a line shared between two of its parts, for the layout ("Dites, qu'avez-vous vu ?"), goes, as the
// print does not repeat it; the small capitals of "ex-voto dans le goût espagnol" are set in capitals, as the print
// shows them. The wiki's template errors printed on two pages ("Attention : la clé de tri…") are not the text.
//
// Sections: "Dédicace", "Au lecteur", then each poem under its part, cited by its numeral and the title the print's
// table gives it ("Spleen et Idéal, I. Bénédiction"; an untitled poem by its first line, as the table cites it:
// "Spleen et Idéal, XXIV. Je t'adore à l'égal de la voûte nocturne"); a poem in numbered parts is cited by its part
// too ("Tableaux parisiens, LXXXIX. Le Cygne, II"; "Spleen et Idéal, XXXVIII. Un Fantôme, I. Les Ténèbres"). The
// module checks the numerals in order and each page's heading against the table.
//
// Grouping: groupStanzas, below, poem by poem: each stanza keeps its lines, stanzas are set apart by a blank line, and
// a passage holds whole stanzas, as many as fit a card's aim (about two quatrains of octosyllables, one of
// alexandrines), running on to the next stanza while its sentence runs on and a card can hold it; a stanza longer than
// a card is cut where a line ends, at a sentence's end where one will do. Each passage is read back against the poem,
// character by character, which proves that nothing is lost, repeated or changed; a passage that cuts a quotation
// closes it and the next reopens it (`opens`, `closes`), and units carry `joinBefore` where a passage opens a stanza.
// Nothing of the work is left out: the module throws if anything would be.
//
// The reader of these transcriptions (`wikiPoemPages`, `poemBlocks`) and the grouping (`groupStanzas`) are exported for
// the other works of Baudelaire and Rimbaud read from the same wiki: le-spleen-de-paris (its verse "Épilogue") and
// illuminations.

import { balanceQuotes, continuesAngle } from "../../lib/chunker.mjs";
import { endsComplete } from "../../lib/corpus-rules.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { scaled } from "../../lib/languages.mjs";
import { normalizeTitle, pinned, wikisource } from "../../lib/sources/wikisource.mjs";

const ID = "les-fleurs-du-mal";
const TITLE = "Les Fleurs du mal";
const { checkQuality, pageLinks, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

// ── Verse grouping (shared with le-spleen-de-paris and illuminations) ──────────────────────────────────────────────

/** A card's aim and limits for French verse: groupProse's budgets, scaled for French (scripts/lib/chunker.mjs). */
export const VERSE_BUDGET = { min: scaled(120, "fr"), max: scaled(320, "fr"), card: scaled(650, "fr") - 4 };

/** A French line that ends a sentence or a clause (; :), with any closing marks: a place a passage may end. */
const ENDS = (text) => endsComplete(text, "fr");
/** How a line ends, from best to worst as a place to cut a stanza longer than a card. */
const lineEnd = (line) => (/[.!?…](?:[\u00A0\u202F]?[»”’)])*$/.test(line) ? 3 : ENDS(line) ? 2 : /,$/.test(line) ? 1 : 0);

/**
 * A stanza longer than `max` as pieces of whole lines, each at most `max` (and at least `min` where it can be): cut
 * after the line that ends best (a sentence, then a clause, then a comma) among those that leave both sides long
 * enough, the latest of them.
 */
function stanzaPieces(lines, { min, max }) {
  const size = (from, to) => lines.slice(from, to).join("\n").length;
  const pieces = [];
  let from = 0;
  while (size(from, lines.length) > max) {
    let best = -1;
    for (let to = from + 1; to < lines.length && size(from, to) <= max; to++) {
      if (size(from, to) < min && best >= 0) continue;
      if (best < 0 || lineEnd(lines[to - 1]) >= lineEnd(lines[best - 1])) best = to;
    }
    if (best < 0) throw new Error(`a line longer than a card: "${lines[from].slice(0, 60)}…"`);
    pieces.push(lines.slice(from, best));
    from = best;
  }
  pieces.push(lines.slice(from));
  return pieces;
}

/**
 * How many « » quotations are open after French `text`, from `open` before it (a guillemet de suite carries one
 * on).
 */
function anglesAfter(text, open) {
  let depth = open;
  for (const { 0: mark, index } of text.matchAll(/[«»]/g)) {
    if (mark === "«") depth++;
    else if (continuesAngle(text, index, "fr")) depth = Math.max(depth, 1);
    else depth = Math.max(0, depth - 1);
  }
  return depth;
}

/**
 * One section of verse as units { text, joinBefore?, opens?, closes? }. `blocks` are [{ lines, before }]: a stanza or a
 * run of lines set apart (a dedication over a poem), its lines French-spaced, and what parts it from the block before
 * it ("\n\n" for a stanza after another, "\n" for a line of its own; the first block's is not read). A passage holds
 * whole blocks, closing once it reaches VERSE_BUDGET.min where adding the next block would pass `max`, unless its last
 * line ends no sentence and a card can still hold the next block, or the next block is short (a refrain, under half of
 * `min`) and the two fit `max`; a block longer than `max` is cut at a line's end (stanzaPieces), each piece after the
 * first opening a line ("\n"). A last passage shorter than half of `min` joins the one before where a card holds the
 * two. A passage that ends inside a « » quotation closes it with its narrow no-break space and the next reopens it
 * (balanceQuotes in scripts/lib/chunker.mjs): the marks added are the unit's `closes` and `opens`. Every passage is
 * read back against the blocks, which proves that nothing is lost, repeated or changed; `what` names the section in an
 * error.
 */
export function groupStanzas(blocks, { what, budget = VERSE_BUDGET }) {
  const { min, max, card } = budget;
  const pieces = blocks.flatMap((block, b) =>
    stanzaPieces(block.lines, { min, max }).map((lines, p) => ({ text: lines.join("\n"), before: b === 0 && p === 0 ? "" : p === 0 ? block.before : "\n" })),
  );
  const passages = [];
  let current = null;
  for (const piece of pieces) {
    if (current) {
      const next = current.text.length + piece.before.length + piece.text.length;
      const full = current.text.length >= min || next > max;
      const runsOn = !ENDS(current.text) && next <= card;
      // A short stanza (a refrain, a closing line) stays with the stanza before it where the two fit the aim.
      const tail = piece.text.length < min / 2 && next <= max;
      if (full && !runsOn && !tail) {
        passages.push(current);
        current = null;
      }
    }
    if (current) current.text += piece.before + piece.text;
    else current = { text: piece.text, before: piece.before };
  }
  if (current) passages.push(current);
  if (passages.length > 1 && passages.at(-1).text.length < min / 2) {
    const last = passages.pop();
    const previous = passages.at(-1);
    if (previous.text.length + last.before.length + last.text.length > card) passages.push(last);
    else previous.text += last.before + last.text;
  }
  // The read-back: the passages, joined by what parts them, are the blocks as joined.
  const whole = pieces.map(({ text, before }) => before + text).join("");
  if (passages.map(({ text, before }) => before + text).join("") !== whole) throw new Error(`${what}: the passages do not read back as the text`);
  let open = 0;
  return passages.map(({ text, before }) => {
    const balanced = balanceQuotes(text, { lang: "fr", open });
    open = anglesAfter(text, open);
    const at = balanced.indexOf(text);
    const opens = balanced.slice(0, at);
    const closes = balanced.slice(at + text.length);
    if (balanced.length > card + 4) throw new Error(`${what}: a passage longer than a card: "${text.slice(0, 60)}…"`);
    return { text: balanced, ...(before ? { joinBefore: before } : {}), ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
  });
}

// ── The transcriptions of fr.wikisource's poems (shared with le-spleen-de-paris and illuminations) ────────────────

/**
 * U+E000–U+E006 (private use), set at the start of a paragraph or line of a rendered page before it is read, and taken
 * out again: PART for a part's heading (h2), POEM for a poem's (h3), SUB for a heading inside a poem (h4: a part's
 * numeral, or a dedication the transcription sets as a heading), CENTRED for a block the print centres (a dedication,
 * a subtitle, the closing "FIN."), VERSE for a stanza's paragraph (div.poem), STANZA for the blank line that sets a
 * stanza apart, at a page's top (where the page opens a stanza) or between two lines; U+E006 RIGHT for a block the
 * print sets to the right (a letter's closing and signature).
 */
export const MARK = { part: "\uE000", poem: "\uE001", sub: "\uE002", centred: "\uE003", verse: "\uE004", stanza: "\uE005", right: "\uE006" };
/**
 * A style that lays a block out apart (aligned, indented, floated or hidden), which the reading must know, and those it
 * knows: the rules under a title, the indentation of a shorter line (an empty inline-block), the centred blocks
 * (CENTRED), a right-set one (RIGHT: a letter's closing), the box Brumes et Pluies is set in, and a half-line hidden
 * for the layout (taken out).
 */
const LAYOUT = /text-align|margin-left|padding-left|text-indent|float|display|visibility/;
const KNOWN_LAYOUT =
  /^(?:clear:both;margin:\d+(?:\.\d+)?em auto[^"]*|display:inline-block;min-width:\d+em;max-width:\d+em;|text-align:center;(?:clear:both;[^"]*)?|text-align:right|margin-left:0; |display:table; position:relative; margin: 0 auto ;|display:none;?|visibility:hidden; color:transparent;)$/;

/**
 * `html` without the page's furniture: every element whose class names it (ws-noexport, noprint: the header, the
 * links to the pages before and after, the notice of other editions), with all it holds, as renderedText leaves it out.
 */
export function withoutFurniture(html) {
  let out = html;
  for (;;) {
    const open = /<(\w+)\b[^>]*\bclass="[^"]*\b(?:ws-noexport|noprint)\b[^"]*"[^>]*>/.exec(out);
    if (!open) return out;
    const tag = open[1];
    const re = new RegExp(`<(/?)${tag}\\b[^>]*?(/?)>`, "g");
    re.lastIndex = open.index + open[0].length;
    let depth = 1;
    let end = -1;
    for (let m; depth > 0 && (m = re.exec(out)); ) {
      if (m[2]) continue;
      depth += m[1] ? -1 : 1;
      if (depth === 0) end = m.index + m[0].length;
    }
    if (end < 0) throw new Error(`an unclosed <${tag}> in the page's furniture`);
    out = out.slice(0, open.index) + out.slice(end);
  }
}

/**
 * A rendered page's text as paragraphs, each with its MARK (see above), French-spaced line by line:
 * [{ mark, lines }]. `prepare(html)` may first change the HTML (a correction decided). Throws on a style the reading
 * does not know, which it might misread.
 */
export function markedParagraphs(html, { what, prepare = (h) => h }) {
  const start = [/<div class="prp-pages-output"/, /<div class="pagetext"/].map((re) => html.search(re)).find((at) => at >= 0) ?? -1;
  if (start < 0) throw new Error(`${what}: no transcluded text`);
  const text = prepare(withoutFurniture(html.slice(start)));
  for (const [, attrs] of text.matchAll(/<\w+\b([^>]*)>/g)) {
    const style = /\bstyle="([^"]*)"/.exec(attrs)?.[1];
    if (style === undefined) continue;
    if (LAYOUT.test(style) && !KNOWN_LAYOUT.test(style)) {
      throw new Error(`${what}: a style the module does not read: "${style}"`);
    }
  }
  const marked = text
    // The wiki's own messages (a template's error), and the half-line set invisibly for the layout.
    .replace(/<span class="error">[\s\S]*?<\/span>/g, "")
    .replace(/<span style="visibility:hidden; color:transparent;">[^<]*<\/span>/g, "")
    .replace(/<span class="sc">([^<]*)<\/span>/g, (_, small) => small.toUpperCase())
    .replace(/<div style="text-align:center;clear:both;font-variant:small-caps;">([^<]*)<\/div>/g, (_, small) => `<div style="text-align:center;clear:both;">${small.toUpperCase()}</div>`)
    .replace(/<div style="padding-bottom: 1\.6em;"> <\/div>/g, " ")
    .replace(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g, `<p>${MARK.part}$1</p>`)
    .replace(/<h3\b[^>]*>([\s\S]*?)<\/h3>/g, `<p>${MARK.poem}$1</p>`)
    .replace(/<h4\b[^>]*>([\s\S]*?)<\/h4>/g, (_, inner) => `<p>${MARK.sub}${inner.replace(/<br \/><br \/>/g, " | ")}</p>`)
    .replace(/(<div style="text-align:center;[^"]*">)(\s*<p>)?/g, (_, open, p = "") => `${open}${p}${MARK.centred}`)
    .replace(/(<div style="text-align:right">)(\s*<p>)?/g, (_, open, p = "") => `${open}${p}${MARK.right}`)
    .replace(/(<div (?:style="margin-left:0; " )?class="poem(?: verse)?">\s*<p>)(\s*<br \/>)?/g, (_, open, blank) => `${open}${MARK.verse}${blank ? MARK.stanza : ""}<br />`)
    .replace(/<br \/>(?:\s*<br \/>)+/g, `<br />${MARK.stanza}<br />`);
  const read = [];
  for (const paragraph of renderedText(marked).paragraphs) {
    if (typeof paragraph !== "string") throw new Error(`${what}: an ornament the module does not read`);
    const mark = Object.values(MARK).includes(paragraph[0]) && paragraph[0] !== MARK.stanza ? paragraph[0] : null;
    const lines = (mark ? paragraph.slice(1) : paragraph).split("\n").map((line) => line.trim()).filter(Boolean);
    // The blank lines a page's text opens with, outside any poem, are layout.
    if (!mark && lines.every((line) => line === MARK.stanza)) continue;
    read.push({ mark, lines: lines.map((line) => (line === MARK.stanza ? line : frenchSpacing(line))) });
  }
  return read;
}

/**
 * A run of marked paragraphs (one page's or more) as blocks of lines, for groupStanzas: each verse paragraph's lines,
 * a new block where a STANZA mark stands (at its top, a stanza that opens the page; between two lines, a blank line),
 * else carrying on the block before it (a stanza the page break cuts), and each CENTRED paragraph a block of its own.
 * `before` is "\n\n" for a stanza after a stanza, "\n" otherwise.
 */
export function poemBlocks(paragraphs, { what }) {
  const blocks = [];
  let stanza = false;
  for (const { mark, lines } of paragraphs) {
    if (mark === MARK.centred) {
      blocks.push({ lines: [...lines], before: "\n", centred: true });
      stanza = false;
      continue;
    }
    // A part's heading set inside a stanza's div leaves the part's first stanza a paragraph of its own.
    const opening = mark === null && (!blocks.length || blocks.at(-1).centred);
    if (mark !== MARK.verse && !opening) throw new Error(`${what}: a paragraph that is no verse: "${lines.join(" / ").slice(0, 60)}"`);
    let open = lines[0] === `${MARK.stanza}` || !blocks.length || blocks.at(-1).centred;
    for (const line of lines.slice(lines[0] === `${MARK.stanza}` ? 1 : 0)) {
      if (line === MARK.stanza) {
        open = true;
        continue;
      }
      if (open) {
        blocks.push({ lines: [line], before: blocks.length && !blocks.at(-1).centred ? "\n\n" : "\n" });
        open = false;
      } else blocks.at(-1).lines.push(line);
    }
    stanza = true;
  }
  if (!stanza) throw new Error(`${what}: no verse`);
  return blocks.map(({ lines, before }) => ({ lines, before }));
}

/**
 * The pages of a work as rendered from their pinned revisions, [root, ...pages, ...extra], after checking that the
 * root's table lists the pages in order (`listed`, the titles it links to, where they differ from the pages' own),
 * and that every scan page they take is proofread or validated (checkQuality, its answers cached under
 * `${id}-quality`). `extra` are [revid, title] rendered besides (a scan page the root shows only in its index's
 * header).
 */
export async function wikiPoemPages(helpers, { id, root, pages, listed = pages.map(([title]) => title), extra = [] }) {
  const rendered = await wsRenderedPages(helpers, [[root[1], root[0]], ...pages.map(([title, revid]) => [revid, title]), ...extra]);
  const links = pageLinks(rendered[0].html).map(({ title }) => title);
  if (links.join("|") !== listed.map(normalizeTitle).join("|")) throw new Error(`${id}: the table of "${root[0]}" lists ${links.join(", ")}`);
  const scans = [...new Set(rendered.slice(1, 1 + pages.length).flatMap((page) => scanPages(page.html)))];
  await checkQuality(helpers, [...scans, ...extra.map(([, title]) => title)], { what: id, name: `${id}-quality` });
  return rendered;
}

/** A Roman numeral's value. */
export const romanValue = (roman) =>
  [...roman].reduceRight((sum, ch, i, all) => {
    const value = { I: 1, V: 5, X: 10, L: 50, C: 100 }[ch];
    return value < ({ I: 1, V: 5, X: 10, L: 50, C: 100 }[all[i + 1]] ?? 0) ? sum - value : sum + value;
  }, 0);

/**
 * A title the print sets in capitals as French cites it: its first word capitalised, and the noun after an article
 * that opens it ("LES TÉNÈBRES" → "Les Ténèbres", as the print's table writes "Les sept Vieillards", "Le beau Navire").
 */
export function titleCase(text) {
  const words = text.toLowerCase().split(" ");
  const upper = (word) => word.charAt(0).toUpperCase() + word.slice(1);
  words[0] = upper(words[0]);
  if (/^(?:le|la|les)$/i.test(words[0]) && words[1]) words[1] = upper(words[1]);
  return words.join(" ");
}

/** A title folded for comparison: its letters alone, without accents, in capitals (œ and æ as two letters). */
export const fold = (text) => text.replace(/œ/gi, "oe").replace(/æ/gi, "ae").normalize("NFD").replace(/[^\p{L}]/gu, "").toUpperCase();

// ── Les Fleurs du mal ────────────────────────────────────────────────────────────────────────────────────────────

/** The root page, whose table lists the poems' pages: [title, pinned revid]. */
const ROOT = ["Les Fleurs du mal (1861)", 15069774];
/** The scan page of the dedication: [revid, title]. */
const DEDICATION = [7547801, "Page:Baudelaire - Les Fleurs du mal 1861.djvu/8"];
/** The poems' pages, in order: [subpage of ROOT, pinned revid]. */
export const PAGES = [
  ["Au lecteur", 15069657], ["Bénédiction", 15069779], ["L’Albatros", 15209959], ["Élévation", 15069895],
  ["Correspondances", 15069785], ["« J’aime le souvenir de ces époques nues »", 15069889], ["Les Phares", 15069847],
  ["La Muse malade", 15069807], ["La Muse vénale", 15069808], ["Le Mauvais Moine", 15069824], ["L’Ennemi", 15070595],
  ["Le Guignon", 15069822], ["La Vie antérieure", 15069811], ["Bohémiens en voyage", 15069773],
  ["L’Homme et la Mer", 15069853], ["Don Juan aux enfers", 15069787], ["Châtiment de l’orgueil", 15069783],
  ["La Beauté", 15069797], ["L’Idéal", 15069856], ["La Géante", 15069803], ["Le Masque", 15069046],
  ["Hymne à la beauté", 15069795], ["Parfum exotique", 15069863], ["La Chevelure", 15069798],
  ["« Je t’adore à l’égal de la voûte nocturne »", 15069887],
  ["« Tu mettrais l’univers entier dans ta ruelle »", 15069888], ["Sed non satiata", 15069868],
  ["« Avec ses vêtements ondoyants et nacrés »", 15069884], ["Le Serpent qui danse", 15069831],
  ["Une charogne", 15069881], ["De profundis clamavi", 15069789], ["Le Vampire", 15069835],
  ["« Une nuit que j’étais près d’une affreuse Juive »", 15069890], ["Remords posthume", 15069865],
  ["Le Chat (« Viens, mon beau chat, sur mon cœur amoureux »)", 15069815], ["Duellum", 15069790],
  ["Le Balcon", 15069812], ["Le Possédé", 15069827], ["Un Fantôme", 15069878],
  ["« Je te donne ces vers afin que si mon nom »", 15069886], ["Semper eadem", 15069869], ["Tout entière", 15069877],
  ["« Que diras-tu ce soir, pauvre âme solitaire »", 15069119], ["Le Flambeau vivant", 15069820],
  ["Réversibilité", 15069866], ["Confession", 15069786], ["L’Aube spirituelle", 15070596],
  ["Harmonie du soir", 15070047], ["Le Flacon", 15069819], ["Le Poison", 15069826], ["Ciel brouillé", 15069784],
  ["Le Chat (« Dans ma cervelle se promène »)", 15069814], ["Le Beau Navire", 15069813],
  ["L’Invitation au voyage", 15069857], ["L’Irréparable", 15069859], ["Causerie", 15069780],
  ["Chant d’automne", 15069782], ["À une madone", 15069893], ["Chanson d’après-midi", 15069781],
  ["Sisina", 15070592], ["Franciscae meae laudes", 15070594], ["À une dame créole", 15069891],
  ["Moesta et errabunda", 15069861], ["Le Revenant", 15069829], ["Sonnet d’automne", 15069871],
  ["Tristesses de la lune", 15069216], ["Les Chats", 15069842], ["Les Hiboux", 15069844], ["La Pipe", 15069810],
  ["La Musique", 15069809], ["Sépulture", 15069876], ["Une gravure fantastique", 15069882],
  ["Le Mort joyeux", 15069825], ["Le Tonneau de la haine", 15069833], ["La Cloche fêlée", 15069799],
  ["Spleen (« Pluviôse, irrité contre la ville entière »)", 15069874],
  ["Spleen (« J’ai plus de souvenirs que si j’avais mille ans »)", 15069873],
  ["Spleen (« Je suis comme le roi d’un pays pluvieux »)", 15069872],
  ["Spleen (« Quand le ciel bas et lourd pèse comme un couvercle »)", 15069875], ["Obsession", 15069862],
  ["Le Goût du néant", 15069821], ["Alchimie de la douleur", 15069776], ["Horreur sympathique", 15069794],
  ["L’Héautontimorouménos", 15069855], ["L’Irremédiable", 15069858], ["L’Horloge", 15069854], ["Paysage", 15069864],
  ["Le Soleil", 15069832], ["À une mendiante rousse", 15069892], ["Le Cygne", 15069818],
  ["Les Sept Vieillards", 15069176], ["Les Petites Vieilles", 15069846], ["Les Aveugles", 15069841],
  ["À une passante", 15069894], ["Le Squelette laboureur", 15069834], ["Le Crépuscule du soir", 15069817],
  ["Le Jeu", 15069823], ["Danse macabre", 15069788], ["L’Amour du mensonge", 15069849],
  ["« Je n’ai pas oublié, voisine de la ville »", 15069885],
  ["« La servante au grand cœur dont vous étiez jalouse »", 15069196], ["Brumes et Pluies", 15069778],
  ["Rêve parisien", 15069867], ["Le Crépuscule du matin", 15069816], ["L’Âme du vin", 15069860],
  ["Le Vin des chiffonniers", 15069838], ["Le Vin de l’assassin", 15069836], ["Le Vin du solitaire", 15069839],
  ["Le Vin des amants", 15069837], ["La Destruction", 15069800], ["Une martyre", 15069883],
  ["Femmes damnées (« Comme un bétail pensif sur le sable couchées »)", 15069792],
  ["Les Deux Bonnes Sœurs", 15069843], ["La Fontaine de sang", 15069802], ["Allégorie", 15069777],
  ["La Béatrice", 15069796], ["Un voyage à Cythère", 15069879], ["L’Amour et le Crâne", 15069850],
  ["Le Reniement de saint Pierre", 15069828], ["Abel et Caïn", 15069775], ["Les Litanies de Satan", 15069845],
  ["La Mort des amants", 15069804], ["La Mort des pauvres", 15069806], ["La Mort des artistes", 15069805],
  ["La Fin de la journée", 15069801], ["Le Rêve d’un curieux", 15069830], ["Le Voyage", 15069840],
];
/** The SHA-256 of the sections as read, [label, blocks] (see sectionsOf). */
const SECTIONS_SHA256 = "fd89695abfee0138a26a5678d7dd68cef956f7e9de4e1693ee2b493a1ef23d47";

/** The six parts, by their headings as printed, and their labels. */
const PARTS = new Map([
  ["SPLEEN ET IDÉAL", "Spleen et Idéal"],
  ["TABLEAUX PARISIENS", "Tableaux parisiens"],
  ["LE VIN", "Le Vin"],
  ["FLEURS DU MAL", "Fleurs du mal"],
  ["RÉVOLTE", "Révolte"],
  ["LA MORT", "La Mort"],
]);
/** How many poems the print numbers. */
const POEMS = 126;

/** The print's table of contents, read from the root page: Map(numeral → the title it gives the poem). */
function tableOfContents(rootHtml) {
  const { headings, paragraphs } = renderedText(rootHtml);
  const table = headings.find(({ title }) => title === "TABLE");
  if (!table) throw new Error(`${ID}: the root page has no table`);
  const titles = new Map();
  const texts = paragraphs.slice(table.index);
  for (const [i, text] of texts.entries()) {
    const numeral = /^([IVXLC]+)\. —$/.exec(text);
    if (numeral) titles.set(numeral[1], texts[i + 1]);
  }
  if (titles.size !== POEMS) throw new Error(`${ID}: the table lists ${titles.size} poems`);
  return titles;
}

/**
 * Throws unless every « » quotation of a section's lines closes within it, and none closes that was not opened: a line
 * of verse may open with a quotation inside another (Le Voyage's « Ô mon semblable… »), so a « at a line's start is
 * read as opening one, never as the guillemet de suite that carries one on, which these prints do not set.
 */
export function checkQuotes(blocks, { what }) {
  let depth = 0;
  for (const line of blocks.flatMap(({ lines }) => lines)) {
    for (const [mark] of line.matchAll(/[«»]/g)) {
      depth += mark === "«" ? 1 : -1;
      if (depth < 0) throw new Error(`${what}: a closing mark with none open: "${line}"`);
    }
  }
  if (depth !== 0) throw new Error(`${what}: the section ends inside a quotation`);
  return blocks;
}

/**
 * The work as sections [{ label, blocks }] in reading order (blocks as groupStanzas takes them), from the rendered
 * pages: [root, ...poems, dedication].
 */
export function sectionsOf(rendered) {
  const [root, ...rest] = rendered;
  const poems = rest.slice(0, PAGES.length);
  const dedication = rest[PAGES.length];
  const titles = tableOfContents(root.html);
  const sections = [];
  // The dedication: one centred block of lines.
  const [inscription, ...more] = markedParagraphs(dedication.html, { what: `${ID}: the dedication` });
  if (more.length || inscription.mark !== MARK.centred) throw new Error(`${ID}: the dedication is not one centred block`);
  sections.push({ label: "Dédicace", blocks: [{ lines: inscription.lines, before: "" }] });
  let part = null;
  let number = 0;
  for (const [p, page] of poems.entries()) {
    const what = `${ID}: ${PAGES[p][0]}`;
    const paragraphs = markedParagraphs(page.html, { what });
    let k = 0;
    if (paragraphs[k]?.mark === MARK.part) {
      const heading = paragraphs[k].lines.join(" ");
      if (!PARTS.has(heading)) throw new Error(`${what}: the part "${heading}"`);
      part = PARTS.get(heading);
      k++;
    }
    if (paragraphs[k]?.mark !== MARK.poem) throw new Error(`${what}: no heading`);
    const heading = paragraphs[k].lines.join(" ");
    k++;
    let label;
    if (heading === "AU LECTEUR") {
      if (p !== 0) throw new Error(`${what}: "Au lecteur" out of place`);
      label = "Au lecteur";
    } else {
      const found = /^([IVXLC]+)(?: (.+))?$/.exec(heading);
      if (!found || romanValue(found[1]) !== ++number) throw new Error(`${what}: the heading "${heading}" where poem ${number} was expected`);
      if (!part) throw new Error(`${what}: a poem before the first part`);
      const title = titles.get(found[1]);
      // An untitled poem is cited by its first line, as the table cites it.
      const first = paragraphs.slice(k).find(({ mark }) => mark === MARK.verse)?.lines.find((line) => line !== MARK.stanza) ?? "";
      if (found[2] ? fold(found[2]) !== fold(title) : !fold(first).startsWith(fold(title))) throw new Error(`${what}: the heading "${heading}" is not the table's "${title}"`);
      label = frenchSpacing(`${part}, ${found[1]}. ${title}`);
    }
    // The poem, in its numbered parts where it has them; a heading that is no numeral is a line of the text (a
    // dedication), and the closing "FIN." is not the work's.
    let section = { label, paragraphs: [] };
    sections.push(section);
    for (const paragraph of paragraphs.slice(k)) {
      if (paragraph.mark === MARK.sub) {
        const sub = /^([IVX]+)(?: \| (.+?)\.?)?$/.exec(paragraph.lines.join(" "));
        if (sub) {
          const named = sub[2] ? `. ${titleCase(sub[2])}` : "";
          // The lines the print sets under the poem's title (a dedication) open its first part.
          const carried = section.label === label && section.paragraphs.every(({ mark }) => mark === MARK.centred) ? section.paragraphs.splice(0) : [];
          section = { label: frenchSpacing(`${label}, ${sub[1]}${named}`), paragraphs: carried };
          sections.push(section);
        } else section.paragraphs.push({ mark: MARK.centred, lines: paragraph.lines });
      } else if (paragraph.mark === MARK.centred && paragraph.lines.join(" ") === "FIN.") {
        if (p !== poems.length - 1 || paragraph !== paragraphs.at(-1)) throw new Error(`${what}: "FIN." before the end`);
      } else section.paragraphs.push(paragraph);
    }
  }
  if (number !== POEMS) throw new Error(`${ID}: ${number} poems, not ${POEMS}`);
  // A poem in numbered parts whose first part opens it has no text of its own before it.
  const read = sections.filter(({ blocks, paragraphs }, i) => blocks || paragraphs.length || !sections[i + 1]?.label.startsWith(sections[i].label)).map(({ label, blocks, paragraphs }) => {
    if (blocks) return { label, blocks };
    const what = `${ID}: ${label}`;
    return { label, blocks: checkQuotes(poemBlocks(paragraphs, { what }), { what }) };
  });
  pinned(read.map(({ label, blocks }) => [label, blocks]), SECTIONS_SHA256, `${ID}: the Wikisource pages`);
  return read;
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Flowers of Evil",
  language: "fr",
  author: "Charles Baudelaire",
  category: "plays-epics",
  yearLabel: "1857",
  description:
    "Les cent vingt-six poèmes de l'édition de 1861, de Bénédiction au Voyage, où le poète passe du spleen à l'idéal, erre dans les Tableaux parisiens et cherche dans le vin, la révolte et la mort l'oubli de l'Ennui.",
  joiner: "\n",
  books: [
    {
      title: TITLE,
      load: (helpers) => wikiPoemPages(helpers, { id: ID, root: ROOT, pages: PAGES.map(([page, revid]) => [`${ROOT[0]}/${page}`, revid]), extra: [DEDICATION] }),
      units: (rendered) => {
        const units = sectionsOf(rendered).flatMap(({ label, blocks }) => groupStanzas(blocks, { what: `${ID}: ${label}` }).map((unit) => ({ section: label, ...unit })));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
