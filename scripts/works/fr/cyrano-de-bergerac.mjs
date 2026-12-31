// Cyrano de Bergerac, Edmond Rostand (1868–1918): the "comédie héroïque" in five acts in verse, first played at the
// Théâtre de la Porte-Saint-Martin on 28 December 1897 and published by Charpentier et Fasquelle in 1898, with
// Rostand's dedication to Coquelin.
//
// Source: fr.wikisource's transcription "Cyrano de Bergerac (Rostand)" (index page revision 15314531), its five acts
// and its list of characters each read at a pinned revision (PAGES) as MediaWiki renders them (wsRendered in
// scripts/lib/sources/wikisource.mjs), from the scan Livre:Rostand - Cyrano de Bergerac.djvu: Paris, Librairie
// Charpentier et Fasquelle (Eugène Fasquelle), 1926, "six cent trente-troisième mille" (the BnF's copy,
// ark:/12148/bpt6k405678g). The dedication is on a scan page no part of the transcription takes (Page:Rostand - Cyrano
// de Bergerac.djvu/216, at the end of the scan), read on its own at its pinned revision. Every scan page the work takes
// is validated (checkQuality), and the digest of the pages' text as rendered is pinned (PAGES_SHA256), so that a
// proofreader's later change fails the build instead of changing the book.
//
// Edition: a reprint of Rostand's text by his own publisher, as the plan chose it over Gutenberg's #1256, a 1998
// transcription of an unnamed edition.
//
// Measured against the scan before it was trusted: the whole play was aligned word by word and mark by mark with the
// scan's own OCR (its text layer, read from Wikimedia Commons) and with Gutenberg's #1256, and every place where the
// transcription stood alone against both, or all three differed, was read on the page images. The transcription,
// though validated, departs from the print in about 160 places, some 4 in 1,000 words: it sets accents on the print's
// bare capitals "A" and "O" ("À la porte de Nesle", "Ô femme" for "A la porte de Nesle", "O femme"; 43 places), drops
// or adds commas and other marks ("Oh ! mais moi je vais voir" for "Oh ! mais, moi, je vais voir"), changes the case
// of a word after a mark ("— Un grain" for "— un grain"), and changes words ("accepterais", "pointés", "acte", "à
// Venise", "un encensoir" for the print's "accepterai", "braqués", "arc", "dans Venise", "son encensoir"). All are put
// right: the capitals by rule (`capitals`; the print accents É, È, Ê and Ç), the rest one by one (`errata`, each with its
// page); four speakers' names it misspells are given as printed (`names`: "Christan", "Bret", "Ligniere", "Un homme de
// lettre"), and the print's capital A in two names stays bare (LE FACHEUX, PREMIER PATISSIER). After the errata, ten
// random passages (about 400 words) read against the page images show no departure but the print's broken ellipses
// ("loin ..", "Rien…."), which the transcription sets as "…" and which are kept so. One mark is left as the
// transcription has it: the stop after Cyrano's "C'est fini" on page 184, which the print lacks, since the same
// words stand twice more in the scene.
//
// The proofreaders' marked corrections (`corrections`) are taken where the print's reading is a misprint that makes no
// word or no sense ("sei neurs", "ouvait", "inoui", "Il sont gras", "Pleure ?", a dropped stop or bracket in a
// direction), and the print's reading is kept where it reads ("Belles personnes.", "blancs becs", "Aï !", which
// Gutenberg's text has too, and the capital of "qu'Elles sont malignes", whose "q" the note misreads as a capital).
//
// What is taken: the dedication ("C'est à l'âme de CYRANO que je voulais dédier ce poème…", signed "E. R.") and the
// five acts, from the porter's "Holà ! vos quinze sols !" to Cyrano's "Mon panache.". Left out: the title page, the
// list of characters with the actors of 1897 and 1913, the acts' titles and settings, the casts heading the scenes,
// the "RIDEAU." that closes each act, Wikisource's table of contents and, as in the other plays of the catalog, the
// stage directions: those in parentheses, set apart or inside a speech, and those after a speaker's name. The
// asides and parentheses that are dialogue stay (Roxane's "Je viens (ô mon Christian, mon maître !…").
//
// Typography: French spacing on every line as it is read (frenchSpacing in scripts/lib/french-spacing.mjs); the
// transcription's curly apostrophes and "…" stay.
//
// Speakers: in capitals as the print heads them (CYRANO, ROXANE, CHRISTIAN, LE BRET, DE GUICHE, RAGUENEAU …), "et"
// between two who speak together, the direction after a name left out. An alexandrine shared by several speakers
// keeps each part on its speaker's line, as the print sets it.
//
// Passages: the play is in verse, each line on a line of its own. groupPlayLines (scripts/lib/chunker.mjs, bound to
// French) groups the lines of a scene, two to six of a speech or a short exchange of several, each speech opening with
// its speaker's name, and keeps going to the end of the speaker's sentence; a quotation it cuts is closed and reopened
// after the next passage's first speaker's name, and a passage that carries on the speech the one before it ends
// records its speaker and seam (speechSeams in scripts/lib/repeats.mjs). The dedication is grouped as prose
// (groupBlocks in scripts/lib/sources/prose-verse.mjs), its signature on a line of its own. Nothing is left out.
//
// Sections: "Dédicace", then one for each scene, cited as French cites a play, "Acte I, scène 1" to "Acte V, scène 6",
// with the print's numbering (seven scenes in Act I, eleven in Act II, fourteen in Act III, ten in Act IV, six in
// Act V).
//
// The reader below reads a play transcribed with fr.wikisource's {{Personnage}} and {{didascalie}} templates
// (preparedPage, readWsPlay, playPages, pinnedPages, proseUnits, sceneUnits).

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { groupBlocks, proseBlock, verseBlock } from "../../lib/sources/prose-verse.mjs";
import { normalizeTitle, pinned, wikisource } from "../../lib/sources/wikisource.mjs";

const { checkQuality, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

// ── A play on fr.wikisource set with the {{Personnage}} and {{didascalie}} templates ─────────────────────────────

/** U+E070–U+E073 (private use): where a speaker's name and a stage direction open and close, while a page is read. */
const NAME_OPEN = "\uE070";
const NAME_CLOSE = "\uE071";
const STAGE_OPEN = "\uE072";
const STAGE_CLOSE = "\uE073";
const MARKS = /[\uE070-\uE073]/g;

/** The acts as the prints head them, by number. */
const ACT_WORDS = ["PREMIER", "DEUXIÈME", "TROISIÈME", "QUATRIÈME", "CINQUIÈME"];
export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];
/** The ordinals a scene's heading may spell out ("Scène Deuxième."). */
const ORDINALS = ["PREMIÈRE", "DEUXIÈME", "TROISIÈME", "QUATRIÈME", "CINQUIÈME", "SIXIÈME", "SEPTIÈME", "HUITIÈME", "NEUVIÈME", "DIXIÈME"];
/** A speaker's name as the cards read it (SPEAKER_RE in src/components/SortableCard.tsx), "et" between two. */
const NAME = /^(?:\d+(?:er|re|e) )?\p{Lu}[\p{Lu}\p{M}’' -]*(?: et \p{Lu}[\p{Lu}\p{M}’' -]*)*\p{Lu}$/u;

/**
 * The classes the transcriptions use, which the reader knows: the page's furniture and notes (left out by
 * renderedText), the names and the directions (marked below), the verse and its layout, small capitals, words in
 * another language, abbreviations, and the corrections (decided below).
 */
const KNOWN_CLASSES = new Set([
  "mw-content-ltr", "mw-parser-output", "prp-pages-output", "ws-noexport", "headertemplate", "headertemplate-author", "headertemplate-title",
  "headertemplate-reference", "footertemplate", "ws-type", "ws-title", "ws-author", "ws-publisher", "ws-year", "ws-place", "ws-progress",
  "ws-chapter", "ws-scan", "ws-cover", "ws-pages", "Z3988", "pagenum", "ws-pagenum", "tmp", "mw-html-heading", "reference", "references",
  "cite-bracket", "mw-cite-backlink", "reference-text", "mw-selflink", "selflink", "mw-redirect", "abbr", "personnage", "didascalie", "poem",
  "verse", "ws-poem", "ws-poem-hi", "ws-poem-stanza", "ws-poem-line", "ws-poem-break", "sc", "lang-la", "lang-en", "lang-es", "lang-it",
  "alinea", "alineanegatif", "center", "coquille", "no&#95;erreurs&#95;communes", "pagetext", "mw-empty-elt",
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

/** An element's text, its tags out and its entities read, its blanks one space. */
const textOf = (html) => decodeEntities(html.replace(/<[^>]+>/g, " ")).replace(/[\s\u00A0\uFEFF]+/g, " ").trim();

/**
 * A rendered page made ready to read (renderedText then leaves out the notes and the furniture), the line a scan page
 * rendered on its own opens with on its proofreading left out:
 * - each correction the transcription marks (a span of class "coquille", the correction as its text and the print's
 *   reading as its title) set as the module decides it, [print, correction, taken, times] in `corrections`: the
 *   correction where `taken` is "correction" (a misprint mended), the print's reading where it is "print" (the print's
 *   own spelling or wording), each counted in `met`;
 * - the spans the page hides (visibility:hidden: the words of the speakers before, repeated unseen to set the rest of a
 *   shared line where the print sets it) cut, counted in `stats.hidden`;
 * - each speaker's name and each stage direction (classes "personnage" and "didascalie") marked where it opens and
 *   closes, a direction set apart (a div) kept a block of its own;
 * - each heading's words read as one line.
 * Throws on a class the reader does not know, a correction the module has not decided, and a span hidden otherwise.
 */
export function preparedPage(rawHtml, { what, corrections = [], met = new Map(), stats = { hidden: 0 } }) {
  // A scan page rendered on its own opens with the line on its proofreading ("Cette page a été validée…").
  const header = /<div class="prp-page-qualityheader[^"]*"/.exec(rawHtml);
  const html = header ? rawHtml.slice(0, header.index) + rawHtml.slice(elementEnd(rawHtml, header.index)) : rawHtml;
  for (const [, classes] of html.matchAll(/\sclass="([^"]*)"/g)) {
    for (const name of classes.split(/\s+/).filter(Boolean)) if (!KNOWN_CLASSES.has(name)) throw new Error(`${what}: an element of class "${name}" the reader does not know`);
  }
  let page = html.replace(/<style\b[\s\S]*?<\/style>/g, "");
  page = page.replace(/<span class="coquille" title="([^"]*)">([^<]*)<\/span>/g, (_, rawPrint, rawRead) => {
    const [print, read] = [decodeEntities(rawPrint), decodeEntities(rawRead)];
    const entry = corrections.find(([p, r]) => p === print && r === read);
    if (!entry) throw new Error(`${what} corrects the print's "${print}" to "${read}", which the module has not decided`);
    met.set(entry, (met.get(entry) ?? 0) + 1);
    return entry[2] === "correction" ? read : print;
  });
  if (/class="coquille"/.test(page)) throw new Error(`${what} has a correction the reader cannot read`);
  // The hidden spans, from the last to the first (one may hold the italics of a quotation).
  for (const m of [...page.matchAll(/<span style="visibility:hidden; color:transparent;">/g)].reverse()) {
    page = page.slice(0, m.index) + page.slice(elementEnd(page, m.index));
    stats.hidden += 1;
  }
  if (/visibility:\s*hidden/.test(page)) throw new Error(`${what} hides a span the reader cannot read`);
  // The headings' words on one line (a heading sets the act's title under its number in a block of its own).
  page = page.replace(/<(h[1-6])\b([^>]*)>([\s\S]*?)<\/\1>/g, (_, tag, attrs, inner) => `<${tag}${attrs}>${textOf(inner)}</${tag}>`);
  // The names and the directions, from the last to the first, so that each index still holds.
  const found = [...page.matchAll(/<(span|div)\b[^>]*\sclass="(personnage|didascalie)"[^>]*>/g)].map((m) => ({ start: m.index, tag: m[1], kind: m[2], open: m[0] }));
  for (const el of found.reverse()) {
    const end = elementEnd(page, el.start);
    const inner = page.slice(el.start + el.open.length, end - `</${el.tag}>`.length);
    const [open, close] = el.kind === "personnage" ? [NAME_OPEN, NAME_CLOSE] : [STAGE_OPEN, STAGE_CLOSE];
    // A direction may hold a line break of its own (a cast line over two lines): its words are one run.
    const marked = `${open}${textOf(inner.replace(/<br\s*\/?>/g, " ").replace(MARKS, ""))}${close}`;
    page = page.slice(0, el.start) + (el.tag === "div" ? `<div>${marked}</div>` : marked) + page.slice(end);
  }
  return page;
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

/** A name as the cards read it: the transcription's in capitals, without its stop, "et" between two ("CHRISTIAN et CYRANO"). */
export const speakerName = (name) =>
  name
    .replace(/[\s.,]+$/, "")
    .split(/ et /i)
    .map((part) => part.toLocaleUpperCase("fr"))
    .join(" et ");

/**
 * The rendered pages of a play at their pinned revisions ([{ revid, title }]: its parts, or a scan page the parts do
 * not take, such as a dedication), after checking that every scan page they take is proofread (`accept` names the
 * pages that are not, each looked at).
 */
export async function playPages(helpers, { id, pages, accept = [] }) {
  const rendered = await wsRenderedPages(helpers, pages.map(({ revid, title }) => [revid, title]));
  const scans = rendered.flatMap((page) => (page.title.startsWith("Page:") ? [page.title] : scanPages(page.html)));
  await checkQuality(helpers, [...new Set(scans)], { what: id, name: `${id}-quality`, accept });
  return rendered;
}

/**
 * The pages, after checking the digest of their paragraphs as rendered against the one the module pins, so that a
 * proofreader's later change to a scan page fails the build instead of changing the book.
 */
export const pinnedPages = (pages, sha256, what) => (pinned(pages.map((page) => renderedText(page.html).paragraphs), sha256, what), pages);

/**
 * Replaces each [as found, as wanted, times, { section, line }] of `errata` in the texts `items` gives ([holder, key,
 * section] triples, so that the replacement lands in place), each found exactly `times` times in all of them, or,
 * where the same words stand elsewhere as printed, in those of the section it names, or only as a whole line (`line`).
 */
function applyErrata(items, errata, id) {
  for (const [wrong, right, times, { section, line } = {}] of errata) {
    let found = 0;
    for (const [holder, key, label] of items) {
      if (section !== undefined && label !== section) continue;
      if (line && holder[key] !== wrong) continue;
      const n = holder[key].split(wrong).length - 1;
      if (n) {
        found += n;
        holder[key] = holder[key].replaceAll(wrong, right);
      }
    }
    if (found !== times) throw new Error(`${id}: the erratum "${wrong}" is found ${found} times, not ${times}`);
  }
}

/** The number a scene's heading gives ("Scène première", "Scène II", "Scène Deuxième."), or 0. */
function sceneNumber(heading) {
  const m = /^Scène ([\p{L}]+)\.?$/iu.exec(heading);
  if (!m) return 0;
  const word = m[1].toLocaleUpperCase("fr");
  return ROMAN.indexOf(word) + 1 || ORDINALS.indexOf(word) + 1;
}

/**
 * Reads a play: [{ label, paragraphs }] for the prose pieces around it (a preface, a closing note), and [{ label,
 * speeches: [{ speaker, lines }] }] for its scenes, each line French-spaced, with what was left out (`left`). `spec`:
 * - `id`; `pages`, one entry for each rendered page in order: { kind: "prose", label, closing } for a piece of prose
 *   kept, `closing` its last paragraphs set apart (a signature),
 *   { kind: "left" } for one left out (the list of characters), { kind: "act", act } for an act (1 to 5);
 * - `scenes`, how many scenes each act has;
 * - `sole`, { scene label: speaker } for a scene of one character whose speech the print opens with no name;
 * - `names`, { name as transcribed: name as the cards read it } where the transcription's name is not the print's;
 * - `corrections`: the corrections the transcription marks, decided (preparedPage), each met as many times as it says;
 * - `ends`: the lines that close an act or the play, as the print sets them ("RIDEAU."), left out;
 * - `capitals`: [as transcribed, as printed], capitals the transcription accents where the print sets them bare
 *   ("À" for the print's "A"), put back in every line of the speeches, each counted in `stats.capitals`, and
 *   `nameCapitals` the same for the speakers' names, which the cards set in capitals ("LE FÂCHEUX" for "LE FACHEUX");
 * - `errata`: [as transcribed, as printed, times, { section, line }?], the transcription's departures from the print,
 *   read on the scans, each found as many times as it says in the lines and paragraphs (applyErrata); a "\n" in the
 *   print's reading parts the line in two.
 */
export function readWsPlay(pages, spec) {
  const { id, pages: kinds, scenes: counts, sole = {}, names = {}, corrections = [], ends = [], capitals = [], nameCapitals = [], errata = [] } = spec;
  if (kinds.length !== pages.length) throw new Error(`${id}: ${pages.length} pages, ${kinds.length} described`);
  const met = new Map();
  const stats = { hidden: 0, capitals: 0 };
  const left = { pages: [], actFronts: [], headings: [], stages: [], names: [], ends: [] };
  const prose = [];
  const scenes = [];
  for (const [p, page] of pages.entries()) {
    const kind = kinds[p];
    const what = `${id}: ${page.title}`;
    if (kind.kind === "left") {
      left.pages.push(page.title);
      continue;
    }
    const { headings, paragraphs, missingPages } = renderedText(preparedPage(page.html, { what, corrections, met, stats }));
    if (missingPages.length) throw new Error(`${what} lacks ${missingPages.join(", ")}`);
    if (kind.kind === "prose") {
      if (paragraphs.some((text) => MARKS.test(text))) throw new Error(`${what}: a name or a direction in a piece of prose`);
      prose.push({ label: kind.label, closing: kind.closing ?? 0, headings: headings.map((h) => h.title), paragraphs });
      continue;
    }
    // An act: its heading, what precedes its first scene (the setting, a list of characters), then its scenes.
    const act = kind.act;
    if (headings[0]?.index !== 0 || headings[0].level !== 2) throw new Error(`${what}: no act heading first`);
    const actHeading = headings[0].title.toLocaleUpperCase("fr");
    if (!actHeading.includes(`ACTE ${ACT_WORDS[act - 1]}`) && !actHeading.startsWith(`${ACT_WORDS[act - 1]} ACTE`)) throw new Error(`${what}: act ${act} is headed "${headings[0].title}"`);
    left.headings.push(headings[0].title);
    let scene = null;
    let speech = null;
    let h = 1;
    for (let i = 0; i <= paragraphs.length; i++) {
      for (; h < headings.length && headings[h].index === i; h++) {
        const { level, title } = headings[h];
        const number = sceneNumber(title);
        const expected = scenes.filter((s) => s.act === act).length + 1;
        if (level !== 3 || number !== expected) throw new Error(`${what}: a heading "${title}" where scene ${expected} was due`);
        left.headings.push(title);
        scenes.push((scene = { act, label: `Acte ${ROMAN[act - 1]}, scène ${number}`, speeches: [] }));
        speech = null;
      }
      if (i === paragraphs.length) break;
      const parts = runs(paragraphs[i]);
      if (!scene) {
        left.actFronts.push(paragraphs[i].replace(MARKS, ""));
        continue;
      }
      const nameRuns = parts.filter((r) => r.kind === "name");
      const stages = parts.filter((r) => r.kind === "stage").map((r) => r.text.trim());
      left.stages.push(...stages);
      if (nameRuns.length) {
        const rest = parts.filter((r) => r.kind === "text").map((r) => r.text).join("");
        if (nameRuns.length > 1 || /[\p{L}\p{N}]/u.test(rest)) throw new Error(`${what}: a name's paragraph "${paragraphs[i].replace(MARKS, "|")}"`);
        const printed = nameRuns[0].text.trim();
        left.names.push(printed);
        const speaker = names[printed] ?? nameCapitals.reduce((name, [from, to]) => name.replaceAll(from, to), speakerName(printed));
        if (!NAME.test(speaker)) throw new Error(`${what}: no name the cards read for "${printed}" (${speaker})`);
        scene.speeches.push((speech = { speaker, lines: [] }));
        continue;
      }
      // The lines of a speech, each with its directions out (a direction set on a line of its own leaves none).
      const lines = [];
      let line = "";
      for (const run of parts) {
        if (run.kind === "stage") {
          line += " ";
          continue;
        }
        const [first, ...more] = run.text.split("\n");
        line += first;
        for (const next of more) {
          lines.push(line);
          line = next;
        }
      }
      lines.push(line);
      const kept = lines.map((text) => text.replace(/\s+/g, " ").trim()).filter((text) => /[\p{L}\p{N}]/u.test(text) || /^[…—.!?\s]+$/u.test(text) && text.trim());
      for (const text of kept) {
        if (ends.includes(text)) {
          left.ends.push(text);
          continue;
        }
        if (!speech && sole[scene.label]) scene.speeches.push((speech = { speaker: sole[scene.label], lines: [] }));
        if (!speech) throw new Error(`${what}: ${scene.label} has words with no speaker: "${text.slice(0, 60)}"`);
        speech.lines.push(text);
      }
    }
  }
  for (const entry of corrections) if ((met.get(entry) ?? 0) !== entry[3]) throw new Error(`${id}: the correction "${entry[0]}" → "${entry[1]}" is met ${met.get(entry) ?? 0} times, not ${entry[3]}`);
  const perAct = counts.map((_, a) => scenes.filter((s) => s.act === a + 1).length);
  if (perAct.join() !== counts.join()) throw new Error(`${id}: the acts have ${perAct.join(", ")} scenes`);
  for (const s of scenes) if (!s.speeches.length || s.speeches.some((sp) => !sp.lines.length)) throw new Error(`${id}: ${s.label} has a speech with no lines`);

  // The print's bare capitals, then the errata, in the lines of the speeches and the paragraphs of the prose, before
  // the spacing.
  for (const s of scenes) {
    for (const sp of s.speeches) {
      sp.lines = sp.lines.map((line) =>
        capitals.reduce((text, [from, to]) => {
          stats.capitals += text.split(from).length - 1;
          return text.replaceAll(from, to);
        }, line),
      );
    }
  }
  applyErrata(
    [
      ...prose.flatMap((piece) => piece.paragraphs.map((_, i) => [piece.paragraphs, i, piece.label])),
      ...scenes.flatMap((s) => s.speeches.flatMap((sp) => sp.lines.map((_, i) => [sp.lines, i, s.label]))),
    ],
    errata,
    id,
  );
  // An erratum may part one line into two, as the print sets them.
  for (const s of scenes) for (const sp of s.speeches) sp.lines = sp.lines.flatMap((line) => line.split("\n"));
  for (const s of scenes) for (const sp of s.speeches) sp.lines = sp.lines.map((line) => frenchSpacing(line));
  return { prose, scenes, left, stats };
}

/**
 * A piece of prose's units: its paragraphs grouped and read back (groupBlocks), a paragraph of several lines (a
 * quotation in verse, a dateline) as its lines and the `closing` paragraphs (a signature) each on a line of its own,
 * each unit after the first parted from the one before by its seam.
 */
export function proseUnits({ label, closing = 0, paragraphs }, helpers, { id, abbreviations }) {
  const body = paragraphs.slice(0, paragraphs.length - closing);
  const blocks = body.map((paragraph, i) =>
    paragraph.includes("\n")
      ? verseBlock(paragraph.split("\n").map((line) => frenchSpacing(line)), "\n")
      : proseBlock(frenchSpacing(paragraph), i > 0 && body[i - 1].includes("\n") ? "\n" : " "),
  );
  // The closing lines set apart (a signature), each on a line of its own.
  if (closing) blocks.push(verseBlock(paragraphs.slice(-closing).map((line) => frenchSpacing(line)), "\n"));
  return groupBlocks(blocks, helpers, { what: `${id}: ${label}`, commas: true, abbreviations }).map((unit, i) => ({
    section: label,
    ...unit,
    ...(i > 0 && unit.joinBefore === undefined ? { joinBefore: " " } : {}),
  }));
}

/** A scene's units: its speeches grouped by groupPlayLines, each line on a line of its own, with the seams speechSeams records. */
export function sceneUnits(scene, { groupPlayLines }, { id, ...options }) {
  const passages = groupPlayLines(scene.speeches, options);
  const seams = speechSeams(passages, scene.speeches, { what: `${id}: ${scene.label}` });
  return passages.map((text, i) => ({ section: scene.label, text, ...seams[i] }));
}

// ── Cyrano de Bergerac ──────────────────────────────────────────────────────────────────────────────────────────

const ID = "cyrano-de-bergerac";
const TITLE = "Cyrano de Bergerac";
/** The dedication's scan page and the play's parts on fr.wikisource, each at a pinned revision. */
export const PAGES = [
  { revid: 15316446, title: "Page:Rostand - Cyrano de Bergerac.djvu/216" },
  { revid: 15333715, title: "Cyrano de Bergerac (Rostand)/Personnages" },
  { revid: 15178775, title: "Cyrano de Bergerac (Rostand)/Acte I" },
  { revid: 15178776, title: "Cyrano de Bergerac (Rostand)/Acte II" },
  { revid: 15178777, title: "Cyrano de Bergerac (Rostand)/Acte III" },
  { revid: 15178780, title: "Cyrano de Bergerac (Rostand)/Acte IV" },
  { revid: 15178781, title: "Cyrano de Bergerac (Rostand)/Acte V" },
];
/** The digest of the pages' paragraphs as rendered (pinnedPages). */
export const PAGES_SHA256 = "b7b211d50a5c692a3860a9132cac01fda4d209c8af9f3c8679f38b6867b74ccd";
export const SPEC = {
  id: ID,
  pages: [{ kind: "prose", label: "Dédicace", closing: 1 }, { kind: "left" }, { kind: "act", act: 1 }, { kind: "act", act: 2 }, { kind: "act", act: 3 }, { kind: "act", act: 4 }, { kind: "act", act: 5 }],
  scenes: [7, 11, 14, 10, 6],
  corrections: [
    ["latérales:le", "latérales\u00A0: le", "correction", 1],
    ["", ".", "correction", 7],
    [".", "\u00A0? ", "correction", 1],
    ["", ")", "correction", 5],
    ["", "(", "correction", 4],
    [",", ".", "correction", 2],
    ["h", "Ah", "correction", 1],
    ["sei neurs", "seigneurs", "correction", 1],
    [".", ", ", "print", 1],
    ["Aï", "Aïe", "print", 1],
    ["ouvait", "pouvait", "correction", 1],
    ["la", "là", "correction", 1],
    ["blancs becs", "blancs-becs", "print", 1],
    ["inoui", "inouï", "correction", 1],
    ["Il", "Ils", "correction", 1],
    ["Ea", "La", "correction", 1],
    ["", ".)", "correction", 1],
    ["Pleure", "Pleurer", "correction", 1],
    ["Qu’Elles", "Qu’elles", "print", 1],
  ],
  ends: ["RIDEAU."],
  capitals: [
    ["À", "A"],
    ["Ô", "O"],
  ],
  nameCapitals: [["Â", "A"]],
  // The speakers' names the transcription departs from the print in (pp. 47, 50, 77, 115).
  names: { Bret: "LE BRET", Ligniere: "LIGNIÈRE", "Un homme de lettre": "UN HOMME DE LETTRES", Christan: "CHRISTIAN" },
  errata: [
    // Acte I
    ["la scène, en guise", "la scène en guise", 1], // p. 24
    ["Enfin parodiant", "Enfin, parodiant", 1], // p. 35
    ["?… La belle affaire", "?… la belle affaire", 1], // p. 37
    ["notre repas.", "notre repas,", 1], // p. 41
    ["Et j’accepterais donc", "Et j’accepterai donc", 1], // p. 42
    ["! — Un grain", "! — un grain", 1], // p. 42
    ["!… Ce verre", "!… ce verre", 1], // p. 42
    ["Limpide !", "limpide !", 1], // p. 42
    ["savoir ? Tu ne", "savoir ? tu ne", 1], // p. 45
    ["Alors moi", "Alors, moi", 1], // p. 45
    ["La plus blonde !", "la plus blonde !", 1], // p. 45
    ["Eh, mon Dieu", "Eh ! mon Dieu", 1], // p. 45
    ["Sapristi ! Je comprends", "Sapristi ! je comprends", 1], // p. 46
    ["!… hé, qu", "!… Hé, qu", 1], // p. 50
    ["m’as-tu dis ?", "m’as-tu dit ?", 1], // p. 50
    ["Oh ! mais moi je vais voir", "Oh ! mais, moi, je vais voir", 1], // p. 51
    ["Viens-tu Cassandre", "Viens-tu, Cassandre", 1], // p. 51
    ["Marchons.", "Marchons !", 1], // p. 51
    ["Et sur son ronflement", "Et, sur son ronflement", 1], // p. 51
    ["Et vingt pas", "Et, vingt pas", 1], // p. 52
    // Acte II
    ["Bravo ? J’ai vu", "Bravo ! J’ai vu", 1], // p. 59
    ["Celui de l’Hôtel de Bourgogne", "Celui de l’hôtel de Bourgogne", 1], // p. 60
    ["« … Je touche", "« … je touche", 1], // p. 60
    ["ce dut être féroce", "ce dut être un féroce", 1], // p. 63
    ["Toi tu me plais", "Toi, tu me plais", 1], // p. 65
    ["Saint-Amand", "Saint-Amant", 1], // p. 67
    ["Oui… Vous veniez", "Oui… vous veniez", 1], // p. 69
    ["Non ! montrez-", "Non ! Montrez-", 1], // p. 69
    ["A présent j’ose", "A présent, j’ose", 1], // p. 70
    ["Mais moi j’ai vu", "Mais moi, j’ai vu", 1], // p. 70
    ["rien… c’est…", "rien… C’est…", 1], // p. 71
    ["Si, depuis ce matin", "Si, depuis ce matin :", 1], // p. 72
    ["… Mais ma pauvre", "… Mais, ma pauvre", 1], // p. 72
    ["Mon capitaine…", "Mon capitaine !…", 1], // p. 75
    ["tous de la Gascogne", "tous de Gascogne", 1], // p. 75
    ["De nos yeux.", "De nos yeux !", 1], // p. 78
    ["Et donneur de séné", "Et, donneur de séné", 1], // p. 84
    ["Avoir un encensoir", "Avoir son encensoir", 1], // p. 84
    ["Que dans les cabarets", "Que dans des cabarets", 1], // p. 84
    ["mais tout bas", "mais, tout bas", 1], // p. 86
    ["Des méridionaux trop", "Des Méridionaux trop", 1], // p. 87
    ["du Nord et courageux", "du Nord, et courageux", 1], // p. 87
    ["Je la pare et soudain", "Je la pare, et soudain", 1], // p. 89
    ["Et je charge !", "et je charge !", 1], // p. 90
    ["Quoi !", "Quoi ?", 1, { section: "Acte II, scène 10", line: true }], // p. 92
    ["l’es pas puisque", "l’es pas, puisque", 1], // p. 93
    ["Toi du charme", "Toi, du charme", 1], // p. 93
    ["de désillusion !", "de désillusions !", 1], // p. 94
    ["pour amantes n’ont", "pour amante n’ont", 1], // p. 95
    // Acte III
    ["ces jolis rien qui", "ces jolis riens qui", 1], // p. 102
    ["Ah ! des gardes", "Ah ? des gardes", 1], // p. 105
    ["près d’ici dans", "près d’ici, dans", 1], // p. 107
    ["Oui mon ami", "Oui, mon ami", 1], // p. 109
    ["ce que je viens de faire", "ce que je viens de faire :", 1], // p. 109
    ["C’est heureux.", "C’est heureux !", 1], // p. 113
    ["Non, monsieur.", "Non monsieur.", 1], // p. 114
    ["Eh bien ?", "Eh ! bien ?", 1, { section: "Acte III, scène 6" }], // p. 115
    ["C’est réparable !", "C’est réparable.", 1], // p. 115
    ["Je vous parle en effet", "Je vous parle, en effet", 1], // p. 118
    ["!… Mais ce soir", "!… Mais, ce soir", 1], // p. 119
    ["une toute autre voix", "une tout autre voix", 1], // p. 119
    ["Ah ! si, loin", "Ah ! si loin", 1], // p. 120
    ["homme ? une femme", "homme ? Une femme", 1], // p. 123
    ["Que veut-il ?", "Que veut-il ?…", 1, { section: "Acte III, scène 8" }], // p. 123
    ["Ne vous en faites pas un épouvantement", "Ne vous en faites pas un épouvantement :", 1], // p. 125
    ["il me semble à présent que", "il me semble, à présent, que", 1], // p. 126
    ["« Mademoiselle, les tambours", "« Mademoiselle,\nLes tambours", 1], // p. 128
    ["Vous retenez ici", "Vous, retenez ici", 1], // p. 129
    ["D’où tombe cet homme", "D’où tombe donc cet homme", 1], // p. 131
    ["Soyez franc", "soyez franc", 1], // p. 132
    ["Je suis donc à Venise", "Je suis donc dans Venise", 1], // p. 132
    ["! — Par la dernière", "! — par la dernière", 1], // p. 133
    ["Je suis aller tomber", "Je suis allé tomber", 1], // p. 133
    ["— mais un fou savant", "— mais c’est un fou savant", 1], // p. 134
    ["quand son acte est", "quand son arc est", 1], // p. 135
    ["s’envole, à sa poursuite", "s’envole, à sa poursuite ;", 1], // p. 136
    ["Monsieur, je vous délivre", "Monsieur, je vous délivre :", 1], // p. 137
    ["Çà, voyons, je suis ivre", "Ça, voyons, je suis ivre", 1], // p. 137
    ["Le régiment déja se", "Le régiment déjà se", 1], // p. 138
    // Acte IV
    ["Ah ! Qu’Elles sont", "Ah ! qu’Elles sont", 1], // p. 161 (the correction's note reads a capital the print lacks)
    ["Nous mourrons !", "Nous mourons !", 1], // p. 148
    ["J’ai pêché dans", "J’ai pêché, dans", 1], // p. 148
    ["tu grignotes ?", "tu grignotes !", 1], // p. 148
    ["les talons qui", "les talons, qui", 1], // p. 149
    ["Souffle et joue", "Souffle, et joue", 1], // p. 151
    ["d’être un patois", "d’être en patois", 1], // p. 151
    ["dans leurs sang", "dans leur sang", 1], // p. 152
    ["assez de dédain,", "assez de dédains,", 1], // p. 153
    ["Prêtez-là moi", "Prêtez-la moi", 1], // p. 155
    ["Messieurs préparez", "Messieurs, préparez", 1], // p. 157
    ["c’était très émouvant", "c’était très émouvant :", 1], // p. 158
    ["jamais… Voilà l’horrible", "jamais… voilà l’horrible", 1], // p. 159
    ["Non ! le cocher", "Non ! Le cocher", 1], // p. 159
    [", certes que ce sourire", ", certes, que ce sourire", 1], // p. 162
    ["déjà pointés sur moi", "déjà braqués sur moi", 1], // p. 162
    ["De Malgoyre", "De Malgouyre", 1], // p. 165
    ["de noms chacun", "de noms, chacun", 1], // p. 165
    ["Pâtés, chauds-froids", "Pâtés, chaud-froids", 1], // p. 166
    ["m’apportez tout cela", "m’apporter tout cela", 1], // p. 166
    ["plus près messieurs", "plus près, messieurs", 1], // p. 166
    ["La galantine !", "la galantine !…", 1], // p. 167
    ["Et si de Guiche vient", "Et si De Guiche vient", 1], // p. 169
    ["Ah çà ! mais ils sont fous", "Ah ça ! mais ils sont fous", 1], // p. 171
    ["Quoi… !", "Quoi !…", 1], // p. 172
    ["Quel était ce secret !", "Quel était ce secret ?…", 1], // p. 173
    ["chargé : J’interprétais", "chargé : j’interprétais", 1], // p. 173
    ["lettres d’amour…", "Lettres d’amour…", 1], // p. 175
    ["Si le Seigneur Ulysse", "Si le seigneur Ulysse", 1], // p. 175
    ["mon amour t’enleva", "mon amour t’enleva :", 1], // p. 178
    ["Mais vous avez bien dit", "Mais avez-vous bien dit", 1], // p. 181
    ["Mais, Roxane on se bat", "Mais, Roxane, on se bat", 1], // p. 185
    ["Sur la lettre", "Sur sa lettre", 1], // p. 186
    // Acte V
    ["depuis dix ans ?", "depuis dix ans !", 1], // p. 192
    ["Je vous défend", "Je vous défends", 1], // p. 193
    ["— Allons il faut", "— Allons, il faut", 1], // p. 194
    ["Elle essaie de", "Elle essaye de", 1], // p. 204
    ["Non ! non, c’est", "Non ! non ! c’est", 1], // p. 215
  ],
};

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Cyrano de Bergerac",
  language: "fr",
  author: "Edmond Rostand",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  // First played on 28 December 1897; the book came out in 1898.
  yearLabel: "1898",
  description:
    "Cadet de Gascogne, poète et bretteur au nez démesuré, Cyrano prête ses mots au beau Christian pour séduire Roxane, sa cousine, qu'il aime en secret, et ne se trahit qu'au soir de sa mort, quinze ans plus tard, la comédie héroïque en cinq actes en vers.",
  // Lines of verse stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: TITLE,
      load: async (helpers) => pinnedPages(await playPages(helpers, { id: ID, pages: PAGES }), PAGES_SHA256, `${ID}: the pages`),
      units: (pages, helpers) => {
        const play = readWsPlay(pages, SPEC);
        return [...play.prose.flatMap((piece) => proseUnits(piece, helpers, { id: ID })), ...play.scenes.flatMap((scene) => sceneUnits(scene, helpers, { id: ID }))];
      },
    },
  ],
};
