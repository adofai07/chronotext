// Phèdre, Jean Racine (1639–1699): the tragedy in five acts, first played at the Hôtel de Bourgogne on 1 January 1677
// and printed that year (Paris, Claude Barbin) as "Phèdre et Hippolyte", "Phèdre" from the Œuvres of 1687 on; with
// Racine's preface.
//
// Source: French Wikisource, "Phèdre (Racine), Didot, 1854" (INDEX, pinned at revision 12368311), whose list of parts
// names the seven pages read here (PAGES: the preface, the list of characters and the five acts), each pinned to its
// revision and read as MediaWiki renders it (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as
// .cache/web/fr/ws/parse-<revid>.json); the module checks that the index lists those pages, in that order. They
// transclude pages 253–273 of the scan "Racine - Œuvres, Didot, 1854.djvu" (Œuvres de Jean Racine, précédées des
// Mémoires sur sa vie, par Louis Racine, Paris, Firmin-Didot frères, 1854, pp. 241–261), all of them validated;
// checkQuality throws for any page below proofread. The digest of the pages' paragraphs as rendered is pinned
// (PAGES_SHA256), so that a proofreader's later change to a scan page fails the build instead of changing the book.
//
// Edition: Didot follows the text of the last edition Racine saw through the press, the Œuvres of 1697, in the spelling
// of its own day ("poëte", "protége", "connaître"), with the forms the verse counts ("avoûrai", "prîrons"); the final
// text is also the one the play is known by. The first edition of 1677 and Mesnard's edition of 1865 (not proofread on
// Wikisource) are not used; Didot gives the four plays of the catalog by Racine in one edition (andromaque,
// britannicus, berenice).
//
// Measured against the scans before it was trusted: the whole play, its preface included, was collated word by word and
// mark by mark with an OCR reading of the same page images (scripts/ocr/ocr.py, read for this check alone and used only
// to find where to look), and every difference was read on the page images. Though validated, the transcription follows
// a modern text of the play in 53 places, about 3.5 in 1,000 words: spellings the print does not have ("poète",
// "protège", "sacrilège", "reconnait", "plait", "avouerai" for "avoûrai", "prierons" for "prîrons"), readings ("M'a
// fait" for "M'ait fait", "Tout autre" for "Toute autre", "du tourment" for "des tourments", "pas" for "point",
// "lorsqu'avec" for "lorsque avec", "Procruste", "Érechtée", the preface's "Je laisse aux lecteurs" for "Je laisse et
// aux lecteurs"), capitals where the print sets lower case after ? and ! ("Que dis-je ? il n'est point mort"; "des
// anciens", "la Terre") and stops ("Phèdre ?" for "Phèdre !", "Quoi, madame ?" for "Quoi ! madame ?"). SPEC.errata puts
// back the print's reading at each, each found as often as it says and nowhere else. Read again against the scans
// afterwards, about 1,700 words (the first column of the preface, page 262 and the first column of page 268) depart
// from the print nowhere.
//
// Cleaning, typography only: French spacing is set on every line and paragraph as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? and a closing », and after «, U+00A0 before :), since the
// rendering gives its no-break spaces as spaces. The transcription's accents on capitals stay ("À", "Ô" where the print
// sets "A", "O"), as French typography sets them now, and so does its "…" for the print's three dots; italics and small
// capitals lose only their style. The transcription marks the print's misprints it corrects (a span of class
// "coquille", the correction shown, the print's reading as its title): a correction of a misprint is taken
// (SPEC.misprints: "amené" for Phèdre brought to Trézène, "veux" for "vœux", and "Thésee", which the scan in fact
// prints right), the print's reading kept where it is a form of its day (SPEC.printed: "avoûrai", three syllables in
// the verse), and the module throws on one it has not decided. Where the print leaves out the full stop that ends a
// sentence at a line's end ("…dans les traits de son père"), the transcription's stop stays.
//
// Left out: the title lines (on the index page, which is not read), the list of characters with the line on the
// setting, the scene headings (their labels instead) and the cast lines under them, the editor's footnotes (Geoffroy's
// "(G.)" notes, the references to Racine's sources), which the rendering leaves out with their calls, the "FIN DE
// PHÈDRE." that closes the print, and, as in the other plays of the catalog, the stage directions: those set apart
// ("Elle s'assied.", "seul.") and those after a speaker's name ("à Œnone, dans le fond du théâtre", "seule"). So do the
// words of the speech before that the transcription repeats unseen (visibility:hidden), to set the rest of an
// alexandrine two speakers share where the print sets it.
//
// Speakers: in capitals, as the print heads them (HIPPOLYTE, THÉRAMÈNE, ŒNONE, PHÈDRE, PANOPE, ARICIE, ISMÈNE, THÉSÉE),
// the direction after a name left out. The print opens the speech of a scene of one character with no name, its cast
// line naming the speaker: SPEC.sole gives them (Phèdre in III, 2 and IV, 5; Thésée in IV, 3 and V, 4).
//
// Passages: the play is in verse, and each line keeps its line, an alexandrine two speakers share on each speaker's
// own, as the print sets it. groupPlayLines (scripts/lib/chunker.mjs, bound to French) groups the lines of a scene, two
// to six of a speech or a short exchange of several, each speech opening with its speaker's name, and keeps going to
// the end of the speaker's sentence; where it cuts a quotation (Hippolyte's last words in Théramène's account), it
// closes it at the end of the passage, and the next opens with the guillemet de suite that carries it on. A passage
// that carries on the speech the one before it ends with names its speaker again; it records that name, what parted the
// two and the marks the cut added (speechSeams, scripts/lib/repeats.mjs), so that a merge of the two reads as one
// speech. The preface is prose, grouped with groupBlocks (scripts/lib/sources/prose-verse.mjs), which reads every
// passage back against the text. The text sets no abbreviation. Nothing is left out: the module throws if anything
// would be.
//
// Sections: "Préface", then one for each scene, cited as French cites a play, "Acte I, scène 1" to "Acte V, scène 7"
// (five, six, six, six and seven scenes); the module checks each act's and scene's heading in order.
//
// The reader of Didot's Racine on fr.wikisource (didotPages, pinnedPages, preparedPage, readPlay, playUnits) is
// exported for the other plays read from the same scan: andromaque, britannicus and berenice. It reads the
// transcription's classes for speakers ("personnage"), stage directions ("didascalie") and verse ("poem"), and throws
// on a class it does not know. It gives a dedication's salutation and closing lines, and a quotation in verse in a
// preface, as lines of their own, a row of dots across such a quotation, which stands for the lines it leaves out, as
// "…". A quotation that runs over several lines, which the print opens again with « at the head of each line, in the
// old way, carries on with the » of the guillemet de suite instead, as French sets it now and as the corpus reads it
// (Hector's farewell in Andromaque, the talk Néron reports in Britannicus), and each closes within its speech. A
// quotation in verse in a preface is kept whole in one passage (Virgil's lines in Andromaque's second preface):
// grouping would close and reopen it at a cut with marks it does not space as French spaces them.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { groupBlocks, proseBlock, verseBlock } from "../../lib/sources/prose-verse.mjs";
import { normalizeTitle, pinned, wikisource } from "../../lib/sources/wikisource.mjs";

const { checkQuality, pageLinks, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

// ── Racine in Didot's edition of 1854 on fr.wikisource (shared with andromaque, britannicus and berenice) ─────────

/**
 * U+E060–U+E064 (private use), while a page is read: where a speaker's name and a stage direction open and close, and
 * where a block the transcription sets as verse opens (a quotation in verse in a preface).
 */
const NAME_OPEN = "\uE060";
const NAME_CLOSE = "\uE061";
const STAGE_OPEN = "\uE062";
const STAGE_CLOSE = "\uE063";
const VERSE = "\uE064";
const MARKS = /[\uE060-\uE064]/g;

/** The acts as the print heads them, in order, and their numbers as the labels cite them. */
const ACT_WORDS = [["PREMIER"], ["SECOND"], ["TROISIÈME"], ["QUATRIÈME"], ["CINQUIÈME"]];
export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
/** A scene's heading as the transcriptions give it: "Scène première.", "Scène II.". */
const SCENE = /^Scène (première|[IVX]+)\.$/;
/** The line that closes the play in the print ("FIN DE PHÈDRE.", "FIN D’ANDROMAQUE"). */
const END = /^FIN D(?:E |’)\p{Lu}/u;
/** A row of the dots the print sets across a quotation for the lines it leaves out. */
const DOTS = /^(?:· *){5,}$/;
/** A speaker's name as the cards read it (SPEAKER_RE in src/components/SortableCard.tsx). */
const NAME = /^\p{Lu}[\p{Lu}\p{M}’' -]*\p{Lu}$/u;

/**
 * The classes the transcriptions use, which the reader knows: the page's furniture and notes (left out by
 * renderedText), the names, directions and verse, the small capitals and the Latin (their text kept), the
 * corrections (decided below) and the indented closing lines of a dedication.
 */
const KNOWN_CLASSES = new Set([
  "mw-content-ltr", "mw-parser-output", "prp-pages-output", "ws-noexport", "headertemplate", "headertemplate-author", "headertemplate-title",
  "headertemplate-reference", "footertemplate", "ws-type", "ws-title", "ws-author", "ws-publisher", "ws-year", "ws-place", "ws-progress",
  "ws-scan", "ws-cover", "ws-pages", "ws-chapter", "Z3988", "pagenum", "ws-pagenum", "tmp", "mw-html-heading", "reference", "references",
  "cite-bracket", "mw-cite-backlink", "reference-text", "mw-selflink", "selflink", "mw-disambig", "mw-file-element", "abbr",
  "personnage", "didascalie", "poem", "verse", "sc", "lang-la", "alinea", "alineanegatif", "coquille",
]);

/** Where the element whose opening tag starts at `start` ends (after its closing tag). */
function elementEnd(html, start) {
  const name = /^<([a-zA-Z0-9]+)/.exec(html.slice(start))[1];
  const tags = new RegExp(`<(/?)${name}\\b[^>]*?(/?)>`, "gi");
  tags.lastIndex = start;
  let depth = 0;
  for (let m; (m = tags.exec(html)); ) {
    if (m[2]) {
      if (depth === 0) return tags.lastIndex;
    } else if (m[1]) {
      depth -= 1;
      if (depth === 0) return tags.lastIndex;
    } else depth += 1;
  }
  throw new Error(`a <${name}> that never closes`);
}

/** An element's text, its tags out and its entities read. */
const textOf = (html) => decodeEntities(html.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();

/**
 * A rendered page made ready to read (renderedText then leaves out the notes and the furniture):
 * - each correction the transcription marks (a span of class "coquille", the correction as its text and the print's
 *   reading as its title) set as the module decides it: the correction where it mends a misprint (`misprints`), the
 *   print's reading where it is the print's own (`printed`), each [print, correction, times], counted in `met`;
 * - the spans the page hides (visibility:hidden: the words of the speaker before, repeated unseen to set the rest of a
 *   shared line where the print sets it) cut, counted in `stats.hidden`;
 * - each speaker's name and each stage direction (classes "personnage" and "didascalie") marked where it opens and
 *   closes, a direction set apart (a div) kept a block of its own;
 * - each block of verse (class "poem") marked where it opens.
 * Throws on a class the reader does not know, a correction neither list names, and a hidden span with markup in it.
 */
export function preparedPage(html, { what, misprints = [], printed = [], met = new Map(), stats = { hidden: 0 } }) {
  for (const [, classes] of html.matchAll(/\sclass="([^"]*)"/g)) {
    for (const name of classes.split(/\s+/).filter(Boolean)) if (!KNOWN_CLASSES.has(name)) throw new Error(`${what}: an element of class "${name}" the reader does not know`);
  }
  const decide = (print, read) => {
    for (const [list, take] of [[misprints, read], [printed, print]]) {
      const entry = list.find(([p, r]) => p === print && r === read);
      if (entry) {
        met.set(entry, (met.get(entry) ?? 0) + 1);
        return take;
      }
    }
    throw new Error(`${what} corrects the print's "${print}" to "${read}", which the module has not decided`);
  };
  let page = html.replace(/<span class="coquille" title="([^"]*)">([^<]*)<\/span>/g, (_, print, read) => decide(decodeEntities(print), decodeEntities(read)));
  if (/class="coquille"/.test(page)) throw new Error(`${what} has a correction the reader cannot read`);
  page = page.replace(/<span style="visibility:hidden; color:transparent;">([^<]*)<\/span>/g, () => {
    stats.hidden += 1;
    return "";
  });
  if (/visibility:\s*hidden/.test(page)) throw new Error(`${what} hides a span the reader cannot read`);
  // The names and the directions, from the last to the first, so that each index still holds.
  const found = [...page.matchAll(/<(span|div)\b[^>]*\sclass="(personnage|didascalie)"[^>]*>/g)].map((m) => ({ start: m.index, tag: m[1], kind: m[2], open: m[0] }));
  for (const el of found.reverse()) {
    const end = elementEnd(page, el.start);
    const inner = page.slice(el.start + el.open.length, end - `</${el.tag}>`.length);
    const [open, close] = el.kind === "personnage" ? [NAME_OPEN, NAME_CLOSE] : [STAGE_OPEN, STAGE_CLOSE];
    const marked = `${open}${textOf(inner)}${close}`;
    page = page.slice(0, el.start) + (el.tag === "div" ? `<div>${marked}</div>` : marked) + page.slice(end);
  }
  return page.replace(/<div class="poem(?: verse)?">\s*(?:<p>)?/g, (tag) => `${tag}${VERSE}`);
}

/** A paragraph's runs: [{ kind: "text" | "name" | "stage", text }], by the marks preparedPage set. */
function runs(paragraph) {
  const found = [];
  let run = { kind: "text", text: "" };
  for (const ch of paragraph) {
    if (ch === NAME_OPEN || ch === STAGE_OPEN) {
      if (run.kind !== "text") throw new Error(`a name or a direction inside another: "${paragraph}"`);
      found.push(run);
      run = { kind: ch === NAME_OPEN ? "name" : "stage", text: "" };
    } else if (ch === NAME_CLOSE || ch === STAGE_CLOSE) {
      found.push(run);
      run = { kind: "text", text: "" };
    } else run.text += ch;
  }
  found.push(run);
  return found.filter((r) => r.text.trim() !== "");
}

/** A name as the cards read it: the transcription's, in capitals, without its full stop ("Pyrrhus" → "PYRRHUS"). */
const speakerName = (name) => name.replace(/[\s.,]+$/, "").toLocaleUpperCase("fr");

/**
 * The pages of a play, rendered: its index page (whose list of parts must name the pages, in order) and its parts,
 * after checking that every scan page they take is proofread. A play transcribed on one page has no index.
 */
export async function didotPages(helpers, { id, index, pages, accept = [] }) {
  const all = await wsRenderedPages(helpers, [...(index ? [index] : []), ...pages].map(({ revid, title }) => [revid, title]));
  const parts = index ? all.slice(1) : all;
  if (index) {
    const links = pageLinks(all[0].html).map((link) => link.title);
    const titles = pages.map((page) => normalizeTitle(page.title));
    if (links.join("\n") !== titles.join("\n")) throw new Error(`${id}: the index lists ${links.join(", ")}`);
  }
  await checkQuality(helpers, [...new Set(parts.flatMap((page) => scanPages(page.html)))], { what: id, name: `${id}-quality`, accept });
  return parts;
}

/**
 * The pages, after checking the digest of their paragraphs as rendered against the one the module pins, so that a
 * proofreader's later change to a scan page fails the build instead of changing the book.
 */
export const pinnedPages = (pages, sha256, what) => (pinned(pages.map((page) => renderedText(page.html).paragraphs), sha256, what), pages);

/**
 * Replaces each [as found, as wanted, times] of `errata` in the texts `items` gives ([holder, key] pairs, so that
 * the replacement lands in place), each found exactly `times` times in all of them.
 */
function applyErrata(items, errata, id) {
  for (const [wrong, right, times] of errata) {
    let found = 0;
    for (const [holder, key] of items) {
      const n = holder[key].split(wrong).length - 1;
      if (n) {
        found += n;
        holder[key] = holder[key].replaceAll(wrong, right);
      }
    }
    if (found !== times) throw new Error(`${id}: the erratum "${wrong}" is found ${found} times, not ${times}`);
  }
}

/**
 * Lines of verse (a speech, a quotation in a preface) as the corpus reads them: a row of dots, which stands for the
 * lines a quotation leaves out, as "…" (counted in `stats.dots`); and a « that the print sets again at the head of
 * each line of a quotation already open, in the old way, as the » that carries a quotation on (the guillemet de
 * suite), as French sets it now (counted in `stats.reopened`). Throws on a » that closes nothing.
 */
function quotedLines(lines, stats) {
  let open = 0;
  return lines.map((line) => {
    if (DOTS.test(line)) {
      stats.dots += 1;
      return "…";
    }
    let text = line;
    if (open > 0 && text.startsWith("«")) {
      text = `»${text.slice(1)}`;
      stats.reopened += 1;
    }
    for (const mark of text.replace(/^»/, "")) {
      if (mark === "«") open += 1;
      else if (mark === "»") open -= 1;
    }
    if (open < 0) throw new Error(`a » that closes nothing: "${line}"`);
    return text;
  });
}

/**
 * A quotation's lines as runs: [{ lines, quoted }], a quotation the print opens at a line's start (a « there, none
 * open) running to the line that closes it, `quoted`, and the lines around it runs of their own.
 */
function quotedRuns(lines) {
  const found = [];
  let open = 0;
  for (const line of lines) {
    const opens = open === 0 && line.startsWith("«");
    if (opens || (open === 0 && found.at(-1)?.quoted) || !found.length) found.push({ lines: [], quoted: opens });
    found.at(-1).lines.push(line);
    for (const mark of line.replace(/^»/, "")) open += mark === "«" ? 1 : mark === "»" ? -1 : 0;
  }
  return found;
}

/**
 * Reads a play: [{ label, blocks }] for its dedications and prefaces (groupBlocks's blocks), and [{ label, speeches:
 * [{ speaker, lines }] }] for its scenes, each line French-spaced, with what was left out (`left`). `spec`:
 * - `id`; `front`, the pieces before the play in order, each { heading: [its heading's paragraphs as transcribed],
 *   label (null for a piece left out: the title, the list of characters), closing (for a dedication: how many
 *   paragraphs at its end are the closing lines and the signature, set apart) };
 * - `scenes`, how many scenes each act has, and `sole`, { scene label: speaker } for a scene of one character whose
 *   speech the print opens with no name (the cast line under the scene's heading names its speaker);
 * - `misprints`, `printed`: the corrections the transcription marks, taken or refused (preparedPage), each met as
 *   many times as it says;
 * - `errata`: [as transcribed, as printed, times], the transcription's departures from the print, read on the scans,
 *   each found as many times as it says in the lines and paragraphs.
 * `pages` are the rendered pages, front matter first; the paragraphs before an act page's first heading are front
 * matter too (Bérénice is transcribed on one page).
 */
export function readPlay(pages, spec) {
  const { id, front, scenes: counts, sole = {}, misprints = [], printed = [], errata = [] } = spec;
  const met = new Map();
  const stats = { hidden: 0, dots: 0, reopened: 0 };
  const left = { front: [], headings: [], stages: [], names: [], ends: [] };
  const frontParagraphs = [];
  const scenes = [];
  let act = -1;
  let scene = null;
  let speech = null;
  for (const [p, page] of pages.entries()) {
    const what = `${id}: ${page.title}`;
    const { headings, paragraphs, missingPages } = renderedText(preparedPage(page.html, { what, misprints, printed, met, stats }));
    if (missingPages.length) throw new Error(`${what} lacks ${missingPages.join(", ")}`);
    if (!headings.length) {
      frontParagraphs.push(...paragraphs);
      continue;
    }
    if (scenes.length === 0) frontParagraphs.push(...paragraphs.slice(0, headings[0].index));
    else if (headings[0].index !== 0) throw new Error(`${what}: text before its first heading`);
    let h = 0;
    for (let i = headings[0].index; i <= paragraphs.length; i++) {
      for (; h < headings.length && headings[h].index === i; h++) {
        const { level, title } = headings[h];
        const heading = title.replace(MARKS, "").replace(/\s+/g, " ").trim();
        left.headings.push(heading);
        if (level === 2) {
          act += 1;
          const words = heading.toLocaleUpperCase("fr").replace(/^ACTE /, "").replace(/\.$/, "");
          if (!ACT_WORDS[act]?.includes(words)) throw new Error(`${what}: act ${act + 1} is headed "${heading}"`);
          scene = speech = null;
          continue;
        }
        const scenic = SCENE.exec(heading);
        if (level !== 3 || !scenic || act < 0) throw new Error(`${what}: a heading "${heading}"`);
        const number = scenes.filter((s) => s.act === act).length + 1;
        if ((scenic[1] === "première" ? 1 : ROMAN.indexOf(scenic[1]) + 1) !== number) throw new Error(`${what}: Acte ${ROMAN[act]} heads its scene ${number} "${heading}"`);
        scenes.push((scene = { act, label: `Acte ${ROMAN[act]}, scène ${number}`, speeches: [] }));
        speech = null;
      }
      if (i === paragraphs.length) break;
      const parts = runs(paragraphs[i]);
      const names = parts.filter((r) => r.kind === "name");
      const stages = parts.filter((r) => r.kind === "stage").map((r) => r.text.trim());
      const text = parts.filter((r) => r.kind === "text").map((r) => r.text).join("").replace(VERSE, "");
      left.stages.push(...stages);
      if (names.length) {
        if (names.length > 1 || /\p{L}/u.test(text)) throw new Error(`${what}: a name's paragraph "${paragraphs[i].replace(MARKS, "|")}"`);
        if (!scene) throw new Error(`${what}: a speaker before any scene`);
        left.names.push(names[0].text);
        const speaker = speakerName(names[0].text);
        if (!NAME.test(speaker)) throw new Error(`${what}: no name the cards read for "${names[0].text}"`);
        scene.speeches.push((speech = { speaker, lines: [] }));
        continue;
      }
      if (!/\p{L}/u.test(text)) continue;
      if (END.test(text.trim())) {
        if (i !== paragraphs.length - 1 || p !== pages.length - 1) throw new Error(`${what}: "${text}" before the play's end`);
        left.ends.push(text.trim());
        continue;
      }
      if (!speech && scene && sole[scene.label]) scene.speeches.push((speech = { speaker: sole[scene.label], lines: [] }));
      if (!speech) throw new Error(`${what}: ${scene?.label ?? "the front"} has words with no speaker: "${text.slice(0, 60)}"`);
      speech.lines.push(...text.split("\n").map((line) => line.trim()).filter(Boolean));
    }
  }
  for (const [list, what] of [[misprints, "correction taken"], [printed, "print kept"]]) {
    for (const entry of list) if ((met.get(entry) ?? 0) !== entry[2]) throw new Error(`${id}: the ${what} "${entry[0]}" → "${entry[1]}" is met ${met.get(entry) ?? 0} times, not ${entry[2]}`);
  }
  const perAct = counts.map((_, a) => scenes.filter((s) => s.act === a).length);
  if (perAct.join() !== counts.join()) throw new Error(`${id}: the acts have ${perAct.join(", ")} scenes`);
  for (const s of scenes) if (!s.speeches.length || s.speeches.some((sp) => !sp.lines.length)) throw new Error(`${id}: ${s.label} has a speech with no lines`);

  // The front matter: each piece from its heading to the next piece's.
  const pieces = [];
  let at = 0;
  for (const [k, piece] of front.entries()) {
    if (frontParagraphs.slice(at, at + piece.heading.length).join("\n") !== piece.heading.join("\n")) {
      throw new Error(`${id}: the front's piece ${k + 1} opens "${frontParagraphs[at]}", not "${piece.heading[0]}"`);
    }
    at += piece.heading.length;
    const next = front[k + 1];
    let end = at;
    while (end < frontParagraphs.length && !(next && frontParagraphs[end] === next.heading[0])) end += 1;
    const body = frontParagraphs.slice(at, end);
    at = end;
    if (piece.label === null) {
      left.front.push(...piece.heading, ...body);
      continue;
    }
    left.front.push(...piece.heading);
    pieces.push({ label: piece.label, closing: piece.closing ?? 0, paragraphs: body });
  }
  if (at !== frontParagraphs.length) throw new Error(`${id}: the front goes on after its last piece: "${frontParagraphs[at]}"`);

  // The errata, in the lines of the speeches and the paragraphs of the front, before the spacing.
  applyErrata(
    [
      ...pieces.flatMap((piece) => piece.paragraphs.map((_, i) => [piece.paragraphs, i])),
      ...scenes.flatMap((s) => s.speeches.flatMap((sp) => sp.lines.map((_, i) => [sp.lines, i]))),
    ],
    errata,
    id,
  );
  // A quotation a speech runs over several lines opens each line again with «, in the old way: those become the » that
  // carries it on, and every quotation closes within its speech.
  for (const s of scenes) {
    for (const sp of s.speeches) {
      const lines = quotedLines(sp.lines, stats);
      const open = lines.join("\n").replace(/^»/gm, "").split("«").length - lines.join("\n").replace(/^»/gm, "").split("»").length;
      if (open !== 0) throw new Error(`${id}: ${s.label} has a speech whose quotation does not close: "${sp.lines[0]}"`);
      sp.lines = lines.map((line) => frenchSpacing(line));
    }
  }

  // The front's blocks: a dedication's salutation and closing lines set apart, a quotation in verse as its lines (a
  // quotation that opens at a line's start a block of its own, `quoted`), and the prose as paragraphs, a paragraph
  // after lines set on a line of its own.
  const frontSections = pieces.map(({ label, closing, paragraphs }) => {
    const blocks = [];
    const body = closing ? paragraphs.slice(1, paragraphs.length - closing) : paragraphs;
    if (closing) blocks.push(verseBlock([frenchSpacing(paragraphs[0])], "\n"));
    for (const paragraph of body) {
      if (paragraph.startsWith(VERSE)) {
        for (const run of quotedRuns(quotedLines(paragraph.slice(1).split("\n"), stats))) {
          blocks.push({ ...verseBlock(run.lines.map((line) => frenchSpacing(line)), "\n"), ...(run.quoted ? { quoted: true } : {}) });
        }
        continue;
      }
      if (/[\n\uE064]/.test(paragraph)) throw new Error(`${id}: ${label} has lines outside verse: "${paragraph.slice(0, 60)}"`);
      blocks.push(proseBlock(frenchSpacing(paragraph), blocks.length === 0 || blocks.at(-1).verse ? "\n" : " "));
    }
    if (closing) blocks.push(verseBlock(paragraphs.slice(-closing).map((line) => frenchSpacing(line)), "\n"));
    return { label, blocks };
  });
  return { front: frontSections, scenes, left, stats };
}

/**
 * A front piece's units: its blocks grouped and read back (groupBlocks), each after the first parted by its seam. A
 * passage may not cut a quotation in verse, whose guillemets grouping would close and reopen without their spaces, and
 * where one would, each such quotation is grouped as one passage of its own (`quoted` blocks), the blocks before and
 * after it apart.
 */
function frontUnits({ label, blocks }, helpers, { id }) {
  const what = `${id}: ${label}`;
  const group = (run, options = {}) => groupBlocks(run, helpers, { what, commas: true, ...options });
  let units = group(blocks);
  if (units.some((unit) => /[«»]/.test(`${unit.opens ?? ""}${unit.closes ?? ""}`))) {
    const runs = [];
    for (const block of blocks) {
      if (block.quoted || runs.at(-1)?.quoted || !runs.length) runs.push({ blocks: [], quoted: Boolean(block.quoted) });
      runs.at(-1).blocks.push(block);
    }
    units = runs.flatMap((run, r) => {
      const grouped = group(run.blocks, run.quoted ? { max: 650 } : {});
      if (run.quoted && grouped.length !== 1) throw new Error(`${what}: a quotation in verse too long for one passage: "${run.blocks[0].text.slice(0, 60)}"`);
      return grouped.map((unit, i) => (i === 0 && r > 0 ? { ...unit, joinBefore: run.blocks[0].before } : unit));
    });
  }
  for (const unit of units) if (/[«»]/.test(`${unit.opens ?? ""}${unit.closes ?? ""}`)) throw new Error(`${what}: a passage cuts a quotation: "${unit.text.slice(0, 60)}"`);
  return units.map((unit, i) => ({ section: label, ...unit, ...(i > 0 && unit.joinBefore === undefined ? { joinBefore: " " } : {}) }));
}

/** A scene's units: its speeches grouped by groupPlayLines, each line of verse on a line of its own, with the seams speechSeams records. */
function sceneUnits(scene, { groupPlayLines }, { id }) {
  const passages = groupPlayLines(scene.speeches);
  const seams = speechSeams(passages, scene.speeches, { what: `${id}: ${scene.label}` });
  return passages.map((text, i) => ({ section: scene.label, text, ...seams[i] }));
}

/** The units of a play read by readPlay: its front pieces, then its scenes. */
export function playUnits(play, helpers, { id }) {
  return [...play.front.flatMap((piece) => frontUnits(piece, helpers, { id })), ...play.scenes.flatMap((scene) => sceneUnits(scene, helpers, { id }))];
}

// ── Phèdre ──────────────────────────────────────────────────────────────────────────────────────────────────────

const ID = "phedre";
const TITLE = "Phèdre";
/** The play's index page and its parts, each at a pinned revision. */
export const INDEX = { revid: 12368311, title: "Phèdre (Racine), Didot, 1854" };
export const PAGES = [
  { revid: 12357910, title: "Phèdre (Racine), Didot, 1854/Préface" },
  { revid: 12357914, title: "Phèdre (Racine), Didot, 1854/Personnages" },
  { revid: 12357936, title: "Phèdre (Racine), Didot, 1854/Acte I" },
  { revid: 12358303, title: "Phèdre (Racine), Didot, 1854/Acte II" },
  { revid: 14879833, title: "Phèdre (Racine), Didot, 1854/Acte III" },
  { revid: 14882383, title: "Phèdre (Racine), Didot, 1854/Acte IV" },
  { revid: 12358310, title: "Phèdre (Racine), Didot, 1854/Acte V" },
];
/** The digest of the pages' paragraphs as rendered (pinnedPages). */
export const PAGES_SHA256 = "8aa124e571a0fd5610aca0d1dd3875635a7c1022de9e72b7a72603024da2dbb0";
/**
 * How the reader takes the play (readPlay in phedre.mjs): the pieces before it, its scenes, the corrections the
 * transcription marks (taken, or the print kept) and the errata, the transcription's departures from the print, each read
 * on the scans: [as transcribed, as printed, times].
 */
export const SPEC = {
  id: ID,
  front: [
    { heading: ["PRÉFACE."], label: "Préface" },
    { heading: ["PERSONNAGES."], label: null },
  ],
  scenes: [5, 6, 6, 6, 7],
  sole: { "Acte III, scène 2": "PHÈDRE", "Acte IV, scène 3": "THÉSÉE", "Acte IV, scène 5": "PHÈDRE", "Acte V, scène 4": "THÉSÉE" },
  misprints: [
    ["amené", "amenée", 1],
    ["veux", "vœux", 1],
    ["Thésee", "Thésée", 1],
  ],
  printed: [["avoûrai", "avouerai", 1]],
  errata: [
    ["tragédies des Anciens", "tragédies des anciens", 1],
    ["dans les Anciens", "dans les anciens", 1],
    ["je me suis très scrupuleusement", "je me suis très-scrupuleusement", 1],
    ["Je laisse aux lecteurs", "Je laisse et aux lecteurs", 1],
    ["premiers poètes", "premiers poëtes", 1],
    ["règles du poème", "règles du poëme", 1],
    ["ceux de ces poètes", "ceux de ces poëtes", 1],
    ["derniers temps et qui", "derniers temps, et qui", 1],
    ["Déjà pour satisfaire", "Déjà, pour satisfaire", 1],
    ["lorsqu’avec vous", "lorsque avec vous", 1],
    ["je l’avouerai, cette", "je l’avoûrai, cette", 1],
    ["M’a fait sucer", "M’ait fait sucer", 1],
    ["Procruste", "Procuste", 1],
    ["Quoi, madame ?", "Quoi ! madame ?", 1],
    ["que pour vous j’ai versés", "que j’ai pour vous versés", 1],
    ["Hippolyte ? Grands dieux", "Hippolyte ? grands dieux", 1],
    ["reconnait Hippolyte", "reconnaît Hippolyte", 1],
    ["dis-tu vrai ? N’es-tu", "dis-tu vrai ? n’es-tu", 1],
    ["lui plait", "lui plaît", 1],
    ["Érechtée", "Érechthée", 1],
    ["la terre a conçu", "la Terre a conçu", 1],
    ["Veillé-je ? Puis-je", "Veillé-je ? puis-je", 1],
    ["de l’État, l’autre", "de l’État l’autre", 1],
    ["tant vantée ;", "tant vantée,", 1],
    ["j’ose ici l’attester", "j’ose ici l’attester,", 1],
    ["dirai-je ? Et que", "dirai-je ? et que", 1],
    ["colorait son visage,", "colorait son visage", 1],
    ["c’est moi, dont", "c’est moi dont", 1],
    ["j’avoue, en rougissant,", "j’avoue en rougissant", 1],
    ["Phèdre ?", "Phèdre !", 1],
    ["Tout autre aurait", "Toute autre aurait", 1],
    ["le protège", "le protége", 1],
    ["Que dis-je ? Il n’est", "Que dis-je ? il n’est", 1],
    ["Quoi ?", "Quoi !", 1],
    ["Je t’avouerai de tout", "Je t’avoûrai de tout", 1],
    ["Que vois-je ? Quelle horreur", "Que vois-je ? quelle horreur", 1],
    ["Et lorsqu’avec transport", "Et lorsque avec transport", 1],
    ["je l’évite et je l’aime ;", "je l’évite et je l’aime :", 1],
    ["Ah, que ton impudence", "Ah ! que ton impudence", 1],
    ["me soupçonnez,", "me soupçonnez ;", 1],
    ["Ah ! dieux ! Lorsqu’à", "Ah, dieux ! lorsqu’à", 1],
    ["Comment !", "Comment ?", 1],
    ["du tourment que", "des tourments que", 1],
    ["sacrilège", "sacrilége", 1],
    ["Qu’entends-je !", "Qu’entends-je ?", 1],
    ["Nous le prierons", "Nous le prîrons", 1],
    ["n’être pas forcée", "n’être point forcée", 1],
    ["prince et partez", "prince, et partez", 1],
    ["en ces lieux !", "en ces lieux.", 1],
    ["à la gêne ?", "à la gêne !", 1],
    ["et, sourds à cette", "et sourds à cette", 1],
    ["Et, ne connaissant", "Et ne connaissant", 1],
    ["est-ce toi ? Qu’as-tu", "est-ce toi ? qu’as-tu", 1],
  ],
};

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Phaedra",
  language: "fr",
  author: "Jean Racine",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  // Printed in 1677, the year of its first performance.
  yearLabel: "1677",
  description:
    "Brûlée d'un amour coupable pour Hippolyte, le fils de son époux Thésée qu'on croit mort, Phèdre se déclare, puis laisse Œnone accuser le jeune homme au retour du roi, qui le livre à la colère de Neptune, la tragédie en cinq actes avec la préface de Racine.",
  // Lines of verse stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: TITLE,
      load: async (helpers) => pinnedPages(await didotPages(helpers, { id: ID, index: INDEX, pages: PAGES }), PAGES_SHA256, `${ID}: the pages`),
      units: (pages, helpers) => playUnits(readPlay(pages, SPEC), helpers, { id: ID }),
    },
  ],
};
