// Le Malade imaginaire, Molière (1622–1673): the comédie-ballet first played on 10 February 1673, a week before his
// death. The printings of 1674 and 1675 gave a text that was not his; it was first printed as he wrote it in 1682, in
// the Œuvres of La Grange and Vivot. Its year gives both that year and the printing the text is read from:
// "1682 / 1910".
//
// Source: French Wikisource, the play's pages at pinned revisions (PAGES: "Le Malade imaginaire/Prologue", "/Acte I",
// "/Acte II", "/Acte III"), read as MediaWiki renders them (wsRenderedPages in scripts/lib/sources/wikisource.mjs,
// cached as .cache/web/fr/ws/parse-<revid>.json). They transclude pp. 596–703 of the scan "Molière - Édition
// Louandre, 1910, tome 3.djvu" (archive.org uvrescompltesd03moliuoft), every one of them validated (checkQuality
// throws for any page below proofread). The scenes as read, errata applied, are pinned by their digest
// (SCENES_SHA256), so that a proofreader's later change to a scan page fails the build instead of changing the book.
// The play's main page (revision 14201545, its table of parts), Louandre's Notice and the list of characters are not
// read.
//
// Edition: Œuvres complètes de Molière, edited by Charles Louandre (1812–1882), Paris, Charpentier, 1910, tome III. It
// follows the text of 1682 and keeps its spelling of the seventeenth century as it prints it ("connoissez", "avois",
// "querir"). It is the one edition on Wikisource that gives the whole play, prologues and intermèdes with it; but not
// the ceremony of 1682 (below), which is left out.
//
// The transcription departs from its print. It was read three ways, against two readings of the same scans
// (archive.org's ABBYY text layer of the book, and a Surya reading of its page images): every place where both
// readings disagreed with the transcription, and was not plainly a misreading of theirs, was looked at on the page
// images, and 86 departures were put right (SPEC.errata, each read on the scan): commas, semicolons and colons set
// otherwise than the print sets them, stops changed ("Ahi ! troppo dura !", "conversation."), words the transcription
// adds ("comme je le suis", "il y a du plaisir", "le berger Tircis est un impertinent") or leaves out ("vous ne
// sauriez le faire", "s'égaient bien sur votre corps", "Quel est donc votre dessein ?"), words changed ("De nous
// divertir", "un effet des secrets de mon art", "Vous m'obligez", "compagnia", "hystérique"), a word order ("je me
// veux saisir", "faire ce que vous faites"), and the hyphens of "voulez-vous" and "qu'est-ce". Measured after the
// collation's corrections on eight pages read whole against the scans (pp. 600, 607, 619, 644, 655, 668, 681, 699;
// 1,564 words), two departures remained ("voulez vous", "bystérique"), about 1.3 per 1,000 words, and ten passages
// drawn at random showed one more ("votre bon visage ?"); the three are among the errata. The transcription's silent
// mending of the print's plain misprints (an accent the type dropped, "guerissiez", "trouve") is kept, as its marked
// corrections are (below).
//
// Corrections: the transcription marks the print's misprints it corrects ({{corr}}, the correction rendered with the
// print's reading as its title). A correction of a reading that was French (or Latin, or Italian) in no period is
// taken (SPEC.misprints: a stop the print drops at the end of a speech, a turned n or u, "mais j'ai ou à lui demander"
// for "oublié", the ceremony's "et des quarts" for "et des quarts d'écus." where the print breaks off its line); a
// spelling of the day is kept as printed (SPEC.printed: "traitresse"). The module throws on a correction it has not
// decided.
//
// Cleaning: French spacing is set on every line (frenchSpacing in scripts/lib/french-spacing.mjs). The page's hidden
// spans go, and so do Louandre's notes and their calls.
//
// The Troisième intermède, the ceremony that makes Argan a doctor, is left out (LEFT_OUT). Louandre does not print it
// as 1682 does: he prints the longer text of the ceremony that Charles Magnin found and published in 1846 ("Quelques
// pages à ajouter aux Œuvres de Molière"), with its eight doctors where 1682 has five (1682's second doctor, "Cum
// permissione domini præsidis", is his fourth), sets between square brackets what 1682 does not have, without closing
// every bracket he opens ("[Proviso quod non displiceat," on p. 686 is never closed), and gives some of 1682's lines
// only as variants in his notes, which go with the notes ("Var. Super illas maladias, / Doctus bachelierus …", p.
// 688). His brackets also stand in place of 1682's lines, not only beside them: his fifth doctor, who opens as 1682's
// third does ("Si bonum semblatur domino præsidi"), asks his question only inside them ("Domandabo tibi, erudite
// bacheliere, / [Ut revenir un jour à la maison gravis ægre / Quæ remedia colicosis …"), where 1682's asks "Quæ
// remedia eticis, / Pulmonicis, atque asmaticis, / Trovas à propos facere". So neither his text with the brackets'
// contents nor his text without them is the text of 1682, and the corpus does not piece one together; the book ends
// with the third act. The intermède is still read with the rest, its errata made (among them "tota compagnia",
// "ægre", "hystérique") and Louandre's brackets counted (SPEC.editorial), so that the pinned digest still checks every
// page the book is read from.
//
// Left out: the headings (their labels instead), the stage directions, as in the other plays of the catalog (the cast
// line under each scene's heading, the settings, the entrées de ballet and what is danced in them, the
// directions after a speaker's name and those set in a speech, and the two the transcription sets as text:
// SPEC.stages), the names over nothing but a direction (the violins that answer Polichinelle: "les violons."), and the
// lines that close an act ("fin du premier acte."). Kept: the words that open the Prologue, which no one speaks (the
// dedication of the églogue to the king), both prologues, the three acts and the first two intermèdes, the Italian
// serenade among them.
//
// Speakers: each speech opens with its speaker's name as the print sets it in small capitals, in capitals (ARGAN,
// MONSIEUR DIAFOIRUS, PRÆSES, PRIMUS DOCTOR), those who speak together with "et" between them in lower case (CLIMÈNE
// et DAPHNÉ). A monologue the print heads with no name has the name its cast line gives (SPEC.sole: Argan's accounts,
// Polichinelle's nights, the shepherdess of the second prologue).
//
// Sections: one for each scene, labelled with the part as the print heads it and the scene's number in Roman figures,
// as French cites a play: "Prologue" (its opening words), "Prologue, scène I" to "scène IV", "Autre prologue, scène
// I", "Acte premier, scène I" to "Acte troisième, scène XXIII", "Premier intermède, scène I" to "scène VIII" (the print
// heads no scene I, and heads scene VIII "SCÈNE VIII." where the transcription has "Scène VII.": SPEC.slips) and
// "Second intermède", which has no scenes.
//
// Passages: groupPlayLines (scripts/lib/chunker.mjs, bound to French) groups the lines of a scene, two to six of a
// speech or a short exchange of several, each speech opening with its speaker's name; a line of verse keeps its line,
// and a paragraph of prose (a line longer than PLAY_LINE_MAX) is cut at its sentences and clauses into pieces about a
// line of the print long and joined with a space on the card. A passage keeps going to the end of the speaker's
// sentence.
// The Prologue's opening words are grouped as prose (groupSection, madame-bovary.mjs). Nothing is left out. A passage
// that carries on the speech the one before it ends with names its speaker again; it records that name, what parted
// the two and the marks the cut added (speechSeams, scripts/lib/repeats.mjs), so that a merge of the two reads as one
// speech.
//
// The reader of Louandre's Molière on Wikisource (markedPage, pageItems, playScenes, playUnits, louandrePages,
// scenesDigest) is exported for the other plays of the edition.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { pinned, textSha256, wikisource } from "../../lib/sources/wikisource.mjs";
import { carriedSections, groupSection } from "./madame-bovary.mjs";

const ID = "le-malade-imaginaire";
const { checkQuality, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

// ── Molière in Louandre's edition on fr.wikisource ───────────────────────────────────────────────────────────────

/** U+E050–U+E055 (private use): where a speaker's name, a stage direction and a scan page open and close, while a page is read. */
const NAME_OPEN = "\uE050";
const NAME_CLOSE = "\uE051";
const STAGE_OPEN = "\uE052";
const STAGE_CLOSE = "\uE053";
const PAGE_OPEN = "\uE054";
const PAGE_CLOSE = "\uE055";
const MARKS = /[\uE050-\uE055]/g;

/** The acts as the print heads them (ACTE PREMIER to ACTE CINQUIÈME), as the labels name them. */
export const ACTS = ["Acte premier", "Acte second", "Acte troisième", "Acte quatrième", "Acte cinquième"];
/** Roman numerals to thirty, as the print numbers its scenes. */
export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI", "XXVII", "XXVIII", "XXIX", "XXX"];
/** A scene's heading as the transcriptions give it: "Scène I.", "Scène 1", "Scène première". */
const SCENE = /^Scène (\d+|[IVXL]+|première|dernière)\.?$/;
/** The line that closes an act or the play in the print ("fin du premier acte.", "fin du malade imaginaire"). */
const END = /^fin du\b/i;

/** Where the element whose opening tag starts at `start` closes: { close (its closing tag's index), end (after it) }. */
function elementEnd(html, start) {
  const name = /^<([a-zA-Z0-9]+)/.exec(html.slice(start))[1];
  const tags = new RegExp(`<(/?)${name}\\b[^>]*?(/?)>`, "gi");
  tags.lastIndex = start;
  let depth = 0;
  for (let m; (m = tags.exec(html)); ) {
    if (m[2]) {
      if (depth === 0) return { close: tags.lastIndex, end: tags.lastIndex };
    } else if (m[1]) {
      depth -= 1;
      if (depth === 0) return { close: m.index, end: tags.lastIndex };
    } else depth += 1;
  }
  throw new Error(`a <${name}> that never closes`);
}

/** The elements whose opening tag `test` accepts: [{ start, tag, close, end }], in order. */
function elements(html, test) {
  const found = [];
  for (const m of html.matchAll(/<(span|div|ol)\b[^>]*>/gi)) if (test(m[0])) found.push({ start: m.index, tag: m[0], ...elementEnd(html, m.index) });
  return found;
}

const attr = (tag, name) => decodeEntities(new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1] ?? "");
const hasClass = (tag, name) => new RegExp(`(^|\\s)${name}(\\s|$)`).test(attr(tag, "class"));

/**
 * A rendered page of Louandre's Molière made ready to read: the list of the editor's notes cut; each correction the
 * transcription marks (a span of class "coquille", the correction as its text and the print's reading as its title)
 * set as the module decides it, the correction where it mends a misprint (`misprints`) and the print's reading where
 * it is the print's own (`printed`), each [print, correction, times] and counted in `met`; the spans the page hides
 * (visibility:hidden: line numbers, or the words of the speaker before repeated unseen to indent the rest of a shared
 * line) cut and listed in `hidden`; each speaker's name and each stage direction (classes "personnage" and
 * "didascalie") marked where it opens and closes; and with `pageMarks`, each scan page marked where it starts. Throws
 * on a correction neither list names.
 */
export function markedPage(html, { what, misprints = [], printed = [], met = new Map(), pageMarks = false }) {
  let page = html;
  for (const list of elements(page, (tag) => /^<ol\b/i.test(tag) && hasClass(tag, "references")).reverse()) page = page.slice(0, list.start) + page.slice(list.end);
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
  page = page.replace(/<span class="coquille" title="([^"]*)">([^<]*)<\/span>/g, (_, print, read) => decide(decodeEntities(print), decodeEntities(read)));
  if (/class="coquille"/.test(page)) throw new Error(`${what} has a correction the module cannot read`);
  const hidden = [];
  const cuts = elements(page, (tag) => /visibility:\s*hidden/.test(attr(tag, "style")));
  const marks = [];
  for (const el of elements(page, (tag) => hasClass(tag, "personnage") || hasClass(tag, "didascalie"))) {
    const name = hasClass(el.tag, "personnage");
    marks.push({ at: el.start + el.tag.length, text: name ? NAME_OPEN : STAGE_OPEN }, { at: el.close, text: name ? NAME_CLOSE : STAGE_CLOSE });
  }
  if (pageMarks) {
    for (const el of elements(page, (tag) => /^<span\b/i.test(tag) && /(^|\s)pagenum(\s|$)/.test(attr(tag, "class")))) {
      const scan = /\/(\d+)$/.exec(attr(el.tag, "title"));
      if (scan) marks.push({ at: el.start, text: `${PAGE_OPEN}${scan[1]}${PAGE_CLOSE}` });
    }
  }
  let out = "";
  let at = 0;
  const points = [...cuts.map((cut) => ({ at: cut.start, cut })), ...marks].sort((a, b) => a.at - b.at || (a.cut ? 1 : 0) - (b.cut ? 1 : 0));
  for (const point of points) {
    if (point.at < at) throw new Error(`${what}: a hidden span holds a name, a direction or a page`);
    out += page.slice(at, point.at);
    if (point.cut) {
      hidden.push(decodeEntities(page.slice(point.cut.start, point.cut.end).replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim());
      at = point.cut.end;
    } else {
      out += point.text;
      at = point.at;
    }
  }
  return { html: out + page.slice(at), hidden };
}

/** A paragraph's runs: [{ kind: "text" | "name" | "stage", text }], by the marks markedPage set. */
function runs(paragraph) {
  const found = [];
  const stack = [];
  let run = { kind: "text", text: "" };
  for (const ch of paragraph) {
    if (ch === NAME_OPEN || ch === STAGE_OPEN) {
      found.push(run);
      stack.push(run.kind);
      run = { kind: ch === NAME_OPEN ? "name" : "stage", text: "" };
    } else if (ch === NAME_CLOSE || ch === STAGE_CLOSE) {
      found.push(run);
      run = { kind: stack.pop() ?? "text", text: "" };
    } else run.text += ch;
  }
  found.push(run);
  return found.filter((r) => r.text !== "");
}

const tidy = (text) => text.replace(/\s+/g, " ").trim();

/**
 * A marked page as items in reading order: { kind: "heading", level, text }; { kind: "name", names, stages, rest }
 * for a speaker's heading (the names, the directions set after them, and any words of the speech the transcription
 * sets in the heading's block); { kind: "stage", text } for a direction set apart; { kind: "text", lines, stages } for
 * the text of a block, its lines as the transcription breaks them, the directions set in it taken out and listed.
 */
export function pageItems(marked) {
  const { headings, paragraphs, missingPages } = renderedText(marked);
  if (missingPages.length) throw new Error(`a page lacks ${missingPages.join(", ")}`);
  const items = [];
  let h = 0;
  const headingsBefore = (i) => {
    while (h < headings.length && headings[h].index <= i) {
      const { level, title } = headings[h++];
      items.push({ kind: "heading", level, text: title.replace(MARKS, "") });
    }
  };
  for (const [i, paragraph] of paragraphs.entries()) {
    headingsBefore(i);
    const parts = runs(paragraph);
    if (parts.some((r) => r.kind === "name")) {
      const names = [];
      const stages = [];
      let rest = "";
      for (const r of parts) {
        if (r.kind === "name") {
          if (rest.trim()) throw new Error(`a name after words of a speech: "${paragraph}"`);
          names.push(tidy(r.text));
        } else if (r.kind === "stage") stages.push(tidy(r.text));
        else if (/\p{L}/u.test(r.text)) rest += r.text;
      }
      items.push({ kind: "name", names, stages, rest: tidy(rest) });
      continue;
    }
    const stages = parts.filter((r) => r.kind === "stage").map((r) => tidy(r.text));
    const text = parts.filter((r) => r.kind === "text").map((r) => r.text).join("");
    if (!/[\p{L}\p{N}]/u.test(text.replace(/\uE054\d+\uE055/g, ""))) {
      items.push({ kind: "stage", text: stages.join(" ") });
      continue;
    }
    items.push({ kind: "text", lines: text.split("\n").map(tidy).filter(Boolean), stages });
  }
  headingsBefore(Infinity);
  return items;
}

/** A transcribed name as the print sets it, in capitals, "et" between two in lower case: "climène et daphné." → "CLIMÈNE et DAPHNÉ". */
const capitals = (name) =>
  name
    .replace(/[.,;:\s]+$/, "")
    .split(/( et )/)
    .map((part) => (part === " et " ? part : part.toLocaleUpperCase("fr")))
    .join("");

/**
 * A play's scenes from its rendered pages, in reading order: [{ label, speeches: [{ speaker, lines }] }], or
 * [{ label, paragraphs }] for words no one speaks, each line French-spaced (with `spaced: false`, as transcribed, the
 * spaces the errata are written with); and what was left out, `left`: the headings, the directions (cast lines,
 * settings, those after a name and those set in a line), the lines that close an act, and the names as transcribed.
 *
 * `spec`:
 * - `id`; `pages`, [{ title, revid, parts }], `parts` mapping each heading of the page that opens a part of the play
 *   (an act, a prologue, an intermède) to its label and its number of scene headings (`scenes`; a part with none is
 *   one section, labelled with the part);
 * - `unheaded`: { part label: section label } for the text a part sets before its first scene heading: a first scene
 *   the print does not head (a part whose next heading is its scene II: "Premier intermède, scène I"), or the words
 *   before its scenes ("Prologue");
 * - `unspoken`: the labels of the sections whose words no one speaks, kept as paragraphs;
 * - `slips`: [part label, scene number, heading as transcribed], a heading whose number is wrong, the scene keeping
 *   its place's number, each met once;
 * - `sole`: { scene label → speaker } for a scene of one character whose speech opens with no name, the cast line
 *   naming its speaker;
 * - `stages`: the lines the transcription sets as text that are directions, each { text, times };
 * - `misprints`, `printed`: the corrections the transcription marks, taken or refused (markedPage), each met as many
 *   times as it says;
 * - `errata`: [as transcribed, as printed, times, nth?], the transcription's departures from the print, put right in
 *   the lines as transcribed, each found as many times as it says (and with `nth`, put right at that occurrence alone,
 *   a line the play repeats word for word);
 * - `editorial`: [mark, times], marks the edition adds to the text, taken out of the lines.
 */
export function playScenes(pages, spec, { spaced = true } = {}) {
  const { id, unheaded = {}, unspoken = [], slips = [], sole = {}, stages = [], misprints = [], printed = [], errata = [], editorial = [] } = spec;
  if (pages.length !== spec.pages.length) throw new Error(`${id}: ${pages.length} pages, not ${spec.pages.length}`);
  const met = new Map();
  const left = { headings: [], stages: [], ends: [], names: [], silent: [] };
  const stagesMet = new Map();
  const slipsMet = new Set();
  const scenes = [];
  let part = null;
  let scene = null;
  let speech = null;
  const open = (label) => {
    scenes.push((scene = unspoken.includes(label) ? { label, paragraphs: [] } : { label, speeches: [] }));
    speech = null;
  };
  for (const [p, page] of pages.entries()) {
    const { parts } = spec.pages[p];
    const { html } = markedPage(page.html, { what: `${id}: ${spec.pages[p].title}`, misprints, printed, met });
    for (const item of pageItems(html)) {
      if (item.kind === "heading") {
        left.headings.push(item.text);
        const heading = tidy(item.text);
        const scenic = SCENE.exec(heading);
        if (parts[heading] !== undefined) {
          const { label, scenes: count } = parts[heading];
          part = { label, count, seen: 0 };
          scene = null;
          speech = null;
          if (!count) open(label);
        } else if (scenic) {
          if (!part) throw new Error(`${id}: a scene before any act: "${heading}"`);
          part.seen += 1;
          const expected = ROMAN[part.seen - 1 + (/, scène I$/.test(unheaded[part.label] ?? "") ? 1 : 0)];
          const number = /^\d+$/.test(scenic[1]) ? ROMAN[Number(scenic[1]) - 1] : scenic[1] === "première" ? "I" : scenic[1];
          const slip = slips.find(([label, n, h]) => label === part.label && n === expected && h === heading);
          if (slip) slipsMet.add(slip);
          else if (number !== expected) throw new Error(`${id}: ${part.label} heads its scene ${expected} "${heading}"`);
          if (part.seen > part.count) throw new Error(`${id}: ${part.label} has more than ${part.count} scene headings`);
          open(`${part.label}, scène ${expected}`);
        }
        // Any other heading (the Prologue's "ÉCLOGUE" and "EN MUSIQUE ET EN DANSE.") opens nothing.
        continue;
      }
      if (!scene && part && unheaded[part.label] && item.kind !== "stage") open(unheaded[part.label]);
      if (item.kind === "stage") {
        left.stages.push(item.text);
        continue;
      }
      if (!scene) throw new Error(`${id}: text outside a scene: ${JSON.stringify(item).slice(0, 120)}`);
      if (scene.paragraphs) {
        if (item.kind !== "text" || item.stages.length) throw new Error(`${id}: ${scene.label} holds more than words no one speaks`);
        scene.paragraphs.push(...item.lines);
        continue;
      }
      if (item.kind === "name") {
        left.names.push(item.names.join(" "));
        left.stages.push(...item.stages);
        speech = { speaker: capitals(item.names.join(" ")), lines: [] };
        scene.speeches.push(speech);
        if (item.rest) speech.lines.push(item.rest);
        continue;
      }
      left.stages.push(...item.stages);
      for (const line of item.lines) {
        const stage = stages.find((s) => s.text === line);
        if (stage) {
          stagesMet.set(stage, (stagesMet.get(stage) ?? 0) + 1);
          left.stages.push(line);
          continue;
        }
        if (END.test(line)) {
          left.ends.push(line);
          continue;
        }
        if (!speech && sole[scene.label]) scene.speeches.push((speech = { speaker: sole[scene.label], lines: [] }));
        if (!speech) throw new Error(`${id}: ${scene.label} has a line with no speaker: "${line}"`);
        speech.lines.push(line);
      }
    }
  }
  for (const [list, what] of [[misprints, "correction taken"], [printed, "print kept"]]) {
    for (const entry of list) if ((met.get(entry) ?? 0) !== entry[2]) throw new Error(`${id}: the ${what} "${entry[0]}" → "${entry[1]}" is met ${met.get(entry) ?? 0} times, not ${entry[2]}`);
  }
  for (const slip of slips) if (!slipsMet.has(slip)) throw new Error(`${id}: no heading "${slip[2]}" opens ${slip[0]}, scène ${slip[1]}`);
  for (const s of stages) if ((stagesMet.get(s) ?? 0) !== s.times) throw new Error(`${id}: the direction "${s.text}" is met ${stagesMet.get(s) ?? 0} times, not ${s.times}`);
  // A name over nothing but directions (the violins that answer Polichinelle) says nothing, and goes.
  for (const s of scenes) {
    if (!s.speeches) continue;
    for (const sp of s.speeches) if (!sp.lines.length) left.silent.push(sp.speaker);
    s.speeches = s.speeches.filter((sp) => sp.lines.length);
  }
  applyErrata(scenes, { id, errata, editorial });
  const spacing = spaced ? frenchSpacing : (text) => text;
  for (const s of scenes) {
    if (s.paragraphs) {
      if (!s.paragraphs.length) throw new Error(`${id}: ${s.label} is empty`);
      s.paragraphs = s.paragraphs.map(spacing);
      continue;
    }
    if (!s.speeches.length) throw new Error(`${id}: ${s.label} has no speech`);
    for (const sp of s.speeches) sp.lines = sp.lines.map(spacing);
  }
  return { scenes, left };
}

/** The errata and the editor's marks applied to the scenes' lines, each found as many times as it says (see playScenes). */
function applyErrata(scenes, { id, errata, editorial }) {
  const lines = scenes.flatMap((s) => (s.paragraphs ? s.paragraphs.map((_, i) => [s.paragraphs, i]) : s.speeches.flatMap((sp) => sp.lines.map((_, i) => [sp.lines, i]))));
  /** Replaces `wrong` by `right` everywhere, or only at its `nth` occurrence (1-based, in reading order) of `times`. */
  const replace = (wrong, right, times, what, nth = null) => {
    let found = 0;
    for (const [list, i] of lines) {
      const pieces = list[i].split(wrong);
      if (pieces.length === 1) continue;
      list[i] = pieces.reduce((out, piece, k) => (k === 0 ? piece : out + (nth === null || found + k === nth ? right : wrong) + piece), "");
      found += pieces.length - 1;
    }
    if (found !== times) throw new Error(`${id}: the ${what} "${wrong}" is found ${found} times, not ${times}`);
  };
  for (const [wrong, right, times, nth] of errata) replace(wrong, right, times, "erratum", nth ?? null);
  for (const [mark, times] of editorial) {
    replace(mark, "", times, "editor's mark");
    for (const [list, i] of lines) list[i] = tidy(list[i]);
  }
}

/** The pages rendered, after checking that every scan page they take is proofread. */
export async function louandrePages(helpers, { id, pages }) {
  const rendered = await wsRenderedPages(helpers, pages.map(({ revid, title }) => [revid, title]));
  await checkQuality(helpers, [...new Set(rendered.flatMap((page) => scanPages(page.html)))], { what: id, name: `${id}-quality` });
  return rendered;
}

/** The digest of the scenes as read (labels, speakers, lines and paragraphs), which a module pins. */
export const scenesDigest = (scenes) => textSha256(scenes.map(({ label, speeches, paragraphs }) => [label, paragraphs ?? speeches.map(({ speaker, lines }) => [speaker, lines])]));

/**
 * A play's units: each scene's speeches grouped by groupPlayLines (every line of verse on a line of its own; a
 * paragraph of prose, a line longer than PLAY_LINE_MAX, cut at its sentences and clauses into pieces about a line of
 * the print long and joined with a space on the card), with the seams speechSeams records; the words no one speaks
 * grouped as prose (groupSection, madame-bovary.mjs).
 */
export function playUnits(scenes, helpers, { id, grouping = {} }) {
  const prose = carriedSections(
    scenes.filter((s) => s.paragraphs).map(({ label, paragraphs }) => ({ label, paragraphs: paragraphs.map((text) => ({ text, kind: "prose", before: " " })) })),
    { id, reopened: 0 },
  );
  return scenes.flatMap((scene) => {
    if (scene.paragraphs) return groupSection(prose.find((s) => s.label === scene.label).paragraphs, helpers, { id, section: scene.label });
    const passages = helpers.groupPlayLines(scene.speeches, { proseWidth: PLAY_LINE_MAX, ...grouping[scene.label] });
    const seams = speechSeams(passages, scene.speeches, { what: `${id}: ${scene.label}` });
    return passages.map((text, i) => ({ section: scene.label, text, ...seams[i] }));
  });
}

// ── Le Malade imaginaire ─────────────────────────────────────────────────────────────────────────────────────────

const ROOT = "Le Malade imaginaire";
/** The pages read, at pinned revisions: the two prologues, then the acts, each with the intermède after it. */
export const PAGES = [
  { title: `${ROOT}/Prologue`, revid: 13538169, parts: { "PROLOGUE.": { label: "Prologue", scenes: 4 }, "AUTRE PROLOGUE.": { label: "Autre prologue", scenes: 1 } } },
  { title: `${ROOT}/Acte I`, revid: 15671224, parts: { "ACTE PREMIER.": { label: ACTS[0], scenes: 11 }, "PREMIER INTERMÈDE.": { label: "Premier intermède", scenes: 7 } } },
  { title: `${ROOT}/Acte II`, revid: 12341074, parts: { "ACTE SECOND.": { label: ACTS[1], scenes: 12 }, "SECOND INTERMÈDE.": { label: "Second intermède", scenes: 0 } } },
  { title: `${ROOT}/Acte III`, revid: 13845099, parts: { "ACTE TROISIÈME.": { label: ACTS[2], scenes: 23 }, "TROISIÈME INTERMÈDE.": { label: "Troisième intermède", scenes: 0 } } },
];

export const SPEC = {
  id: ID,
  pages: PAGES,
  unheaded: { Prologue: "Prologue", "Premier intermède": "Premier intermède, scène I" },
  unspoken: ["Prologue"],
  slips: [["Premier intermède", "VIII", "Scène VII."]],
  sole: {
    "Autre prologue, scène I": "UNE BERGÈRE",
    "Acte premier, scène I": "ARGAN",
    "Premier intermède, scène I": "POLICHINELLE",
    "Premier intermède, scène IV": "POLICHINELLE",
    "Premier intermède, scène VI": "POLICHINELLE",
  },
  stages: [
    { text: "Ils dansent tous, en réjouissance de l’argent qu’ils ont reçu.", times: 1 },
    { text: "Tous les Mores dansent ensemble, et font sauter des singes qu’ils ont amenés avec eux.", times: 1 },
  ],
  misprints: [
    // Stops the print drops at the end of a speech or a line.
    ["", ".", 18],
    ["", ",", 3],
    ["", ";", 1],
    [",", ".", 1],
    ["", "à ", 1],
    // Letters turned, dropped or doubled, and words the print breaks off ("mais j’ai ou à lui demander").
    ["cou", "con", 1],
    ["Vnol", "Vuol", 1],
    ["ou", "oublié", 1],
    ["nommee", "nommée", 1],
    ["cur", "cour", 1],
    ["INTER", "INTERMÈDE.", 1],
    ["moi même", "moi-même", 1],
    ["mou", "mon", 1],
    ["Allous", "Allons", 1],
    ["voyous", "voyons", 1],
    ["contrecarre", "contrecarré", 1],
    // The ceremony's Latin, set with many a turned n or u.
    ["ordonue", "ordonne", 1],
    ["scieutia", "scientia", 1],
    ["", "d’écus.", 1],
    ["totins", "totius", 1],
    ["Ensnita", "Ensuita", 2],
    ["respondre", "respondere", 1],
    ["iu", "in", 1],
    ["spirii", "spiriti", 1],
    ["terminatœ", "terminatæ", 1],
    ["Vao", "Van", 1],
    ["Helmon", "Helmont", 1],
    ["couchamemtum", "bouchamentum", 1],
    ["Brnlandi", "Brulandi", 1],
    ["ajontare", "ajoutare", 1],
    ["an", "au", 1],
    ["greate", "Agreate", 1],
    ["ressentimeuta", "ressentimenta", 1],
    ["aunis", "annis", 1],
    ["mauget", "manget", 1],
    ["ordonnaucias", "ordonnancias", 1],
    ["chaucros", "chancros", 1],
  ],
  // A spelling of the day, which the correction would modernise.
  printed: [["traitresse", "traîtresse", 1]],
  errata: [
    ["soumis ;", "soumis.", 1],
    ["combats,", "combats", 1],
    ["écumeux,", "écumeux", 1],
    ["solide", "solide;", 1],
    ["chantés", "chantés,", 1],
    ["passée,", "passée.", 1],
    ["prix,", "prix.", 1],
    ["sauriez faire", "sauriez le faire", 1],
    ["dulcoré", "dulcoré,", 1],
    ["cinq, six, sept et huit", "cinq, six, sept, et huit", 1],
    ["neuf, dix, onze et douze", "neuf, dix, onze, et douze", 1],
    ["et, l’autre", "et l’autre", 1],
    ["Drelin drelin,", "Drelin, drelin,", 1],
    ["Chienne ! tu", "Chienne, tu", 1],
    ["s’égaient", "s’égaient bien", 1],
    ["dît", "dit", 1],
    ["plaisant oui,", "plaisant, oui,", 1],
    ["personne :", "personne ;", 1],
    ["connoisse puisque", "connoisse, puisque", 1],
    ["je le suis,", "je suis,", 1],
    ["a du", "a", 1],
    ["conscience ;", "conscience :", 1],
    ["Diafoirus, de", "Diafoirus, ni de", 1],
    ["affaire et", "affaire, et", 1],
    ["donnerez", "donnerez,", 1],
    ["dura.", "dura!", 1],
    ["torto ;", "torto :", 1],
    ["Dépêchez ;", "Dépêchez :", 1],
    ["tante qui", "tante, qui", 1],
    ["interrompant,", "interrompant", 1],
    ["Thomas et", "Thomas, et", 1],
    ["savez, monsieur…", "savez, monsieur,", 1],
    ["convient de", "convient", 1],
    ["et, d’autant", "et d’autant", 1],
    ["harmonieux", "harmonieux,", 1],
    ["d’imagination,", "d’imagination", 1],
    ["guérissiez.", "guérissiez!", 1],
    ["d’eux-mêmes,", "d’eux-mêmes", 1],
    ["soin,", "soin", 1],
    ["temps, de", "temps de", 1],
    ["moment, des", "moment des", 1],
    ["habile,", "habile", 1],
    ["qu’à vous,", "qu’à vous.", 1],
    ["est un impertinent,", "est impertinent,", 1],
    ["là que de la", "là que la", 1],
    ["; et, si monsieur", "; et si monsieur", 1],
    ["peu à la", "peu la", 1],
    ["présomption", "présomption,", 1],
    ["? Oh çà,", "? Oh! çà,", 1],
    ["sœur comme", "sœur, comme", 1],
    ["l’aimoit bien, et", "l’aimoit bien; et", 1],
    ["effrontée,", "effrontée", 1],
    ["une ame,", "une ame", 1],
    ["cœurs,", "cœurs", 1],
    ["langueurs :", "langueurs ;", 1],
    ["conversation ?", "conversation.", 1],
    ["pourrai vous dire ?", "pourrai vous dire.", 1],
    ["avons à parler,", "avons parler,", 1],
    ["frère, la", "frère la", 1],
    ["; mais, pour ce", "; mais pour ce", 1],
    ["de la vérité", "de vérité", 1],
    ["flattent", "flattent,", 1],
    ["fortune,", "fortune", 1],
    ["plaisant d’aller", "plaisant, d’aller", 1],
    ["moi j’en", "moi, j’en", 1],
    ["voyez en", "voyez un", 1],
    ["remèdes et", "remèdes, et", 1],
    ["m’obligerez", "m’obligez", 1],
    ["pieds,", "pieds", 1],
    ["Quel est votre", "Quel est donc votre", 1],
    ["De vous divertir", "De nous divertir", 1],
    ["tota compania", "tota compagnia", 1],
    ["paralysia,", "paralysia.", 1],
    ["ægre,", "ægre", 1],
    ["Ensuita purgare.", "Ensuita purgare,", 6, 5],
    ["printano,", "printano.", 1],
    ["villes et bois,", "villes, et bois,", 1],
    ["faire que ce vous faites", "faire ce que vous faites", 1],
    ["je veux me saisir", "je me veux saisir", 1],
    ["je pouvois perdre de plus cher", "je pouvois perdre, de plus cher", 1],
    ["Non, mon papa.", "Non mon papa.", 3, 2],
    ["voulez vous faire", "voulez-vous faire", 1],
    ["Qu’est ce que c’est", "Qu’est-ce que c’est", 1],
    ["Voulez vous que je vous", "Voulez-vous que je vous", 1],
    ["bystérique", "hystérique", 1],
    ["votre bon visage ?", "votre bon visage.", 1],
  ],
  // Louandre's brackets in the Troisième intermède, which is read and then left out (see the header).
  editorial: [
    ["[", 9],
    ["]", 7],
  ],
};

/**
 * The share of passages, as cut, that may end inside a sentence (check-book's --cut-limit, the corpus tests' limit for
 * this work): Argan and Monsieur Diafoirus speak over each other in Acte second, scène VI, each breaking off on a
 * comma, and Monsieur Purgon's curses in Acte troisième, scène VI run on from one speech to the next over Argan's
 * cries: 6 of 511 passages.
 */
export const CUT_LIMIT = 0.012;

/** The part read and then left out: Louandre's ceremony, which is not the text of 1682 (see the header). */
export const LEFT_OUT = "Troisième intermède";

/** The digest of the scenes as read, errata applied (scenesDigest), so that a later change to a scan page fails the build. */
const SCENES_SHA256 = "75715a094b86532bad873f6452f8c2993e2762b79d8c119f551b4c5d12a825ae";

/** The scenes of the play from its rendered pages (PAGES, in order), checked against their pinned digest, without LEFT_OUT. */
export function sceneList(pages) {
  const { scenes } = playScenes(pages, SPEC);
  pinned(scenesDigest(scenes), SCENES_SHA256, `${ID}: the scenes as read`);
  if (scenes.at(-1)?.label !== LEFT_OUT) throw new Error(`${ID}: the last part is "${scenes.at(-1)?.label}", not "${LEFT_OUT}"`);
  return scenes.slice(0, -1);
}

export default {
  id: ID,
  title: "Le Malade imaginaire",
  englishTitle: "The Imaginary Invalid",
  language: "fr",
  author: "Molière",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1682 / 1910",
  description:
    "Argan, malade imaginaire aux mains de monsieur Purgon, veut marier sa fille Angélique au jeune Thomas Diafoirus jusqu'à ce que Toinette et Béralde le détrompent et lui conseillent de se faire médecin lui-même.",
  // Lines of verse and of speeches stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: "Le Malade imaginaire",
      load: (helpers) => louandrePages(helpers, { id: ID, pages: PAGES }),
      units: (pages, helpers) => playUnits(sceneList(pages), helpers, { id: ID }),
    },
  ],
};
