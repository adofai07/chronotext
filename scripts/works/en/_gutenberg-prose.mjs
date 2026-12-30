// A Project Gutenberg novel read like the built-in "prose" kind (unitsForBook in scripts/build-books.mjs):
// the text from fetchText, parseProse with the work's `prose` options, groupProse per section with the
// quotation style of the whole file. Three things differ:
//
// - Short fragments are kept. groupProse drops a run of sentences shorter than `minKeep` (40 characters)
//   when it can neither start a passage of its own nor fit into the passage before it within `max` + 80
//   (400 characters): Catherine's "I’m an angel!” in Wuthering Heights, Chapter X, after a speech that
//   already fills a card, or "My brother could not tell him." in The War of the Worlds. Here such a
//   fragment joins the passage before it if the two fit within `hardMax` (650), as groupProse would join
//   them within 400; else the passage after it; else it stands alone. A lead-in goes with what follows
//   it first (a letter's salutation, "“MY DEAR MR PIP:—", with the letter).
//   Quotation marks: inside a quotation, the fragment is quoted as groupProse quotes a passage there. If
//   it goes on the speech of the passage it joins, within one paragraph, the closing mark groupProse put
//   after that passage (or the opening mark before it) is taken away again: "…Good-night! I’m an angel!”",
//   not "…Good-night!” “I’m an angel!”".
// - Sentences longer than `hardMax` are still left out, since a card cannot hold them and a cut inside
//   would start the next card mid-sentence, but each one is reported when the work is built.
// - Scenes: a row of asterisks on a line of its own ("* * * * *") divides two scenes, or two narrators
//   (Nelly Dean's story and Lockwood's in Wuthering Heights). The row goes, like any divider, but no
//   passage runs across it: each scene is grouped on its own (BREAK), so a short line at the end of a
//   scene joins the passage before it ("Are you feeling better this morning?” “Much.” “That’s good
//   news.”"), not the first passage of the next. The first passage of each scene after the first opens
//   after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge crosses.
//
// `group(label)` gives extra groupProse options for one section (see the-time-machine.mjs).
//
// Verse: parseProse runs the lines of a paragraph together, so a module that wants a song's lines kept
// sets LINE before each line that starts a new one, in its `prepare` (great-expectations.mjs). Grouping
// joins the marked line to the text before it with a space; that space and the mark become a line break,
// and at the start of a passage the mark goes, kept as the passage's joinBefore (renderUnits) so that a
// later merge starts the line again. A passage after a scene break needs none: no merge crosses the break.
import { continuesQuotation, PROSE_DEFAULTS, QUOTE_MARKS, quoteDepthAfter } from "../../lib/chunker.mjs";
import { byScene, keepBreaks, textsOf } from "../../lib/scenes.mjs";

/** U+2063 INVISIBLE SEPARATOR: a line break, kept through parsing and grouping (see Verse above). */
export const LINE = String.fromCharCode(0x2063);
const lines = (text) => text.replace(new RegExp(`^${LINE}`), "").replace(new RegExp(` ?${LINE}`, "g"), "\n");

/** A row of three or more asterisks, alone on its line: a scene divider. */
const DIVIDER = /^[ \t]*\*(?:[ \t]+\*){2,}[ \t]*$/gm;
/** U+2062 INVISIBLE TIMES: a scene divider, kept through parsing as a paragraph of its own (see Scenes). */
const BREAK = String.fromCharCode(0x2062);
/** A section's paragraphs, scene by scene. */
const scenes = (paragraphs) =>
  paragraphs.reduce((out, paragraph) => (paragraph === BREAK ? out.push([]) : out.at(-1).push(paragraph), out), [[]]).filter((scene) => scene.length);

/** Ends on a colon, a dash or a comma, inside any closing marks: it leads into what follows. */
const LEAD_IN = /[:—,]["'’”]*$/;
const LETTER = /[\p{L}\p{N}]/u;

/**
 * groupProse over one section's paragraphs, putting back the short fragments it drops (see above).
 * `report(text)` is told about each passage still left out (a sentence over `hardMax`).
 */
export function groupKeepingFragments(paragraphs, groupProse, options, report) {
  const hardMax = options.hardMax ?? PROSE_DEFAULTS.hardMax;
  const [open, close] = QUOTE_MARKS[options.quoteStyle];
  const dropped = [];
  const passages = groupProse(paragraphs, { ...options, onDrop: (text) => dropped.push(text) });
  if (!dropped.length) return passages;

  // The section as groupProse reads it: sentences and paragraphs joined by a space. Passages are found in
  // it by their letters and digits alone (groupProse may add quotation marks at their edges).
  const source = paragraphs.join(" ");
  const starts = paragraphs.map((_, i) => paragraphs.slice(0, i).reduce((n, p) => n + p.length + 1, 0));
  const letters = [...source].flatMap((ch, i) => (LETTER.test(ch) ? [i] : []));
  const lettersOf = (text) => [...text].filter((ch) => LETTER.test(ch)).join("");
  const keys = letters.map((i) => source[i]).join("");
  // The character where each gap between passages starts (where a dropped passage may be).
  const gaps = new Map();
  const firstLetter = [];
  let cursor = 0;
  passages.forEach((passage, i) => {
    const at = keys.indexOf(lettersOf(passage), cursor);
    if (at < 0) throw new Error(`a passage is not in its source: "${passage.slice(0, 60)}"`);
    firstLetter.push(letters[at]);
    if (at > cursor) gaps.set(i, cursor === 0 ? 0 : letters[cursor - 1] + 1);
    cursor = at + lettersOf(passage).length;
  });
  if (cursor < keys.length) gaps.set(passages.length, letters[cursor - 1] + 1);

  // Each passage with the fragments that join it (head before its text, tail after) and the fragments
  // that stand alone before it; one more entry, without text, takes those after the last passage.
  const out = [...passages, null].map((text) => ({ alone: [], head: [], text, tail: [] }));
  const length = (...parts) => parts.flat().join(" ").length;
  let next = 0;
  for (const [before, from] of gaps) {
    const previous = out[before - 1];
    const following = out[before];
    const to = before < passages.length ? firstLetter[before] : source.length;
    // The fragments of one gap keep their order: to the passage before, then alone, then to the one after.
    let stage = previous ? 0 : 1;
    let at = from;
    while (next < dropped.length) {
      const text = dropped[next];
      const found = source.indexOf(text, at);
      if (found < 0 || found >= to) break;
      next++;
      at = found + text.length;
      if (text.length > hardMax) {
        report(text);
        continue;
      }
      // The quotation the fragment is in, as groupProse tracks it: from the start of its paragraph.
      const paragraph = starts.findLastIndex((start) => start <= found);
      const startsParagraph = found === starts[paragraph];
      const endsParagraph = starts.some((start, i) => found + text.length === start + paragraphs[i].length);
      const depthBefore = quoteDepthAfter(source.slice(starts[paragraph], found), options.quoteStyle, continuesQuotation(paragraphs[paragraph], options.quoteStyle) ? 1 : 0);
      const opens = depthBefore > 0;
      const closes = quoteDepthAfter(text, options.quoteStyle, depthBefore) > 0;
      const quoted = `${opens ? open : ""}${text}${closes ? close : ""}`;
      // Going on a speech of the passage before, inside one paragraph: its added closing mark goes again.
      const intoPrevious = previous && opens && !startsParagraph && (previous.tail.at(-1) ?? previous.text).endsWith(close);
      const ontoFollowing = following.text !== null && closes && !endsParagraph && (following.head[0] ?? following.text).startsWith(open);
      const toFollowing = following.text !== null && length(following.head, quoted, following.text) <= hardMax;
      if (stage === 0 && !(LEAD_IN.test(text) && toFollowing) && length(previous.text, previous.tail, quoted) <= hardMax) {
        if (intoPrevious) {
          const last = previous.tail.length ? previous.tail : null;
          if (last) last[last.length - 1] = last.at(-1).slice(0, -close.length);
          else previous.text = previous.text.slice(0, -close.length);
          previous.tail.push(quoted.slice(open.length));
        } else previous.tail.push(quoted);
      } else if (toFollowing) {
        stage = 2;
        if (ontoFollowing && !following.head.length) {
          following.text = following.text.slice(open.length);
          following.head.push(quoted.slice(0, -close.length));
        } else following.head.push(quoted);
      } else if (stage <= 1) {
        stage = 1;
        following.alone.push(quoted);
      } else {
        throw new Error(`no room for a dropped passage before "${following.text.slice(0, 60)}"`);
      }
    }
  }
  if (next !== dropped.length) throw new Error(`${dropped.length - next} dropped passage(s) not found in the source: "${dropped[next].slice(0, 60)}"`);
  return out.flatMap(({ alone, head, text, tail }) => [...alone, ...(text === null ? [] : [[...head, text, ...tail].join(" ")])]);
}

/**
 * Corrects slips of an edition: each [from, to] replaces text that must occur exactly once, so that a
 * revised Gutenberg file stops the build instead of being corrected in the wrong place.
 */
export function applyErrata(id, text, errata) {
  return errata.reduce((out, [from, to]) => {
    const parts = out.split(from);
    if (parts.length !== 2) throw new Error(`${id}: erratum "${from}" found ${parts.length - 1} times`);
    return parts.join(to);
  }, text);
}

/**
 * A book read from Gutenberg text `gutenberg` with `prose` (parseProse options, as for the built-in kind)
 * and, optionally, `group(label)` → extra groupProse options for a section.
 */
export function gutenbergProse({ id, title, gutenberg, prose, group = () => ({}) }) {
  return {
    title,
    load: ({ fetchText }) => fetchText(gutenberg),
    units: (raw, { parseProse, groupProse, detectQuoteStyle, renderUnits }) => {
      const quoteStyle = detectQuoteStyle(raw);
      // Dividers become BREAK paragraphs after the module's own `prepare`, and the junk filter lets them through.
      const prepare = (body) => (prose.prepare ? prose.prepare(body) : body).replace(DIVIDER, `\n${BREAK}\n`);
      const keepParagraph = { test: (text) => text === BREAK || Boolean(prose.keepParagraph?.test(text)) };
      return parseProse(raw, { id, ...prose, prepare, keepParagraph }).flatMap((section) => {
        const passages = byScene(scenes(section.paragraphs), (paragraphs) =>
          groupKeepingFragments(paragraphs, groupProse, { quoteStyle, ...group(section.label) }, (text) =>
            console.warn(`${id}: ${section.label}: left out a sentence of ${text.length} characters, longer than a card: "${text.slice(0, 60)}…"`),
          ),
        );
        // A passage cut where a marked line starts keeps the line break as its joinBefore (see Verse above).
        return keepBreaks(passages, renderUnits(textsOf(passages), lines), `${id}: ${section.label}`).map((unit) => ({ section: section.label, ...unit }));
      });
    },
  };
}
