// Verbatim repeats: a passage whose exact text also appears elsewhere in the same work cannot be
// placed by skill, so every copy is joined to a neighbour until each block is unique.

import { splitSentences } from "./chunker.mjs";

/** Case, punctuation and spacing do not make two passages different. */
export const repeatKey = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Joins two citation suffixes: "4" + "5–6" → "4–6", "§3" + "§4" → "§3–4". */
export function joinSuffix(first, second) {
  if (!first || !second) return first ?? second;
  const prefix = /^§/.test(first) ? "§" : "";
  const from = first.replace(/^§/, "").split("–")[0];
  const to = second.replace(/^§/, "").split("–").at(-1);
  return from === to ? `${prefix}${from}` : `${prefix}${from}–${to}`;
}

/**
 * The opening marks each closing mark pairs with, by language. Every language has the first set: Japanese 「」, 『』
 * and 〔〕, the English “” and ‘’, the Spanish «» and straight "" that a Spanish work closes and reopens where it cuts
 * a quotation (a straight mark opens a quotation as it closes one), and the () of an aside the Reina-Valera Bible runs
 * over several verses. French adds ‹› and the no-break spaces it sets inside « » (a mark added with its space is
 * reopened with it: "\u202F»" mirrors "«\u202F"). German closes „…“ and ‚…‘, and »…« and ›…‹ the other way round, and
 * its prints may close „ with ” or ’, or quote as the Swiss and the French do, «…».
 */
const REOPEN_ALL = { "”": ["“"], "’": ["‘"], "）": ["（"], "」": ["「"], "』": ["『"], "〕": ["〔"], "»": ["«"], '"': ['"'], ")": ["("] };
export const REOPEN = {
  default: REOPEN_ALL,
  fr: { ...REOPEN_ALL, "›": ["‹"], "\u00A0": ["\u00A0"], "\u202F": ["\u202F"] },
  de: { ...REOPEN_ALL, "“": ["„"], "‘": ["‚"], "«": ["»"], "‹": ["›"], "”": ["“", "„"], "’": ["‘", "‚"], "›": ["‹"] },
};
/**
 * Every language's pairs at once, for a join that does not know its language (the reviews', see joinUnits). The marks
 * are those a work recorded as added, closing ones in `closes` and opening ones in `opens`, so a mark that closes in
 * one language and opens in another (« in German and in French) is read by the side it is on.
 */
const REOPEN_ANY = Object.values(REOPEN).reduce((all, table) => {
  for (const [close, opens] of Object.entries(table)) all[close] = [...new Set([...(all[close] ?? []), ...opens])];
  return all;
}, {});

/** True when `opens` reopens, mark by mark from the innermost, what `closes` closed, by `table`'s pairs. */
const mirrors = (closes, opens, table) => {
  const closing = [...closes].reverse();
  const opening = [...opens];
  return closing.length === opening.length && closing.every((mark, i) => table[mark]?.includes(opening[i]) ?? false);
};

/** A unit's text without the speaker's name it repeats where it carries on the speech before it (`speaker`). */
const bodyOf = (unit) => (unit.speaker && unit.text.startsWith(unit.speaker) ? unit.text.slice(unit.speaker.length) : unit.text);

/**
 * Whether `b` may be joined to `a`, the unit before it, so that the block reads as the source does (joinUnits). A
 * unit that opens with marks its module added where it cut a quotation (`opens`) reopens what the unit before it
 * closed with marks of its own (`closes`), and the join drops the two where they mirror each other. After a unit that
 * added none, its marks would stay inside the block, a quotation opened again where the source opens none (高野聖's
 * 「と一心不乱、… after the dharani, which closes nothing): no merge makes such a join, not the review's (reviewable
 * in scripts/lib/review.mjs), the placement review's (applyPlacements in scripts/lib/placement.mjs) or a verbatim
 * repeat's (mergeRepeats).
 */
export const joinable = (a, b) => !b.opens || Boolean(a.closes);

/**
 * Joins two consecutive units into one, with what separated them where they were cut: the second
 * unit's `joinBefore` (a line break before a line or block of its own, a blank line before a stanza;
 * see seamBetween in scripts/lib/chunker.mjs), else the work's `joiner`. A work that cuts inside a
 * quotation or note closes it at the end of the first unit and reopens it at the start of the next,
 * and lists the marks it added as `closes` and `opens` (scripts/works/lzh/_hdb-xml.mjs, a Japanese
 * work's speech cut across passages: 「…。」 | 「…」, or a Spanish one's: «…» | «…»); when the two
 * mirror each other, the join drops them, so the block reads as the source does. The block keeps the
 * first unit's `joinBefore` and the second unit's `closes`. The marks pair as the units' language pairs
 * them (`lang`, else the first unit's own `lang`, a book in another language than its work's; REOPEN),
 * or, where neither is known, as any language pairs them (REOPEN_ANY).
 *
 * A play's passage that carries on the speech the passage before it ends with names its speaker again
 * (`speaker`, the name with the stop and space after it: "COMENDADOR. "; see speechSeams); the join drops
 * it, and any marks the cut added after it, so the speech reads on as one. Whether two units may be joined
 * at all is for the callers to say: none joins a unit that opens after a hard break (`breakBefore`, see
 * reviewable in scripts/lib/review.mjs) to the one before it.
 */
export function joinUnits(a, b, joiner, lang = a.lang ?? b.lang) {
  const join = b.joinBefore ?? joiner;
  const body = bodyOf(b);
  const table = lang === undefined ? REOPEN_ANY : (REOPEN[lang] ?? REOPEN.default);
  const seam = a.closes && b.opens !== undefined && mirrors(a.closes, b.opens, table) && a.text.endsWith(a.closes) && body.startsWith(b.opens);
  const text = seam ? `${a.text.slice(0, -a.closes.length)}${join}${body.slice(b.opens.length)}` : `${a.text}${join}${body}`;
  const { closes, ...rest } = a;
  return { ...rest, suffix: joinSuffix(a.suffix, b.suffix), text, ...(b.closes ? { closes: b.closes } : {}) };
}

/**
 * What each passage groupPlayLines (scripts/lib/chunker.mjs) made of one scene's `speeches` ([{ speaker, lines }], as
 * it was given them) keeps for a later merge (joinUnits). A passage opens with its first speaker's name, so one that
 * carries on the speech the passage before it ends with names its speaker again: it records that name as `speaker`,
 * and as `joinBefore` what parted the two in the speech (a space where the cut fell inside a line, as in a paragraph
 * of prose cut into pieces; a line break where it fell between lines). Where a passage ends inside a quotation and
 * the next goes on with it, groupPlayLines closes it and reopens it after the next passage's first speaker's name:
 * the marks it added are recorded as `closes` and `opens`. Every line of a speech keeps a line of its own, as plays in
 * Spanish, German and French keep them; `runsOn(line)` names the lines groupPlayLines runs on after the line before
 * with a space instead (in English, a line that opens in lower case: (line) => /^[a-z]/.test(line)). The passages are
 * read against the speeches letter by letter; a speech with no letters or digits (Woyzeck's last, a row of dashes) can
 * be cut nowhere, and a passage that holds it alone must hold it as it is. Throws (naming `what`) where the passages do
 * not hold the speeches' text in order, each speech under its speaker's name. Returns one object for each passage, with
 * only the fields it needs.
 */
export function speechSeams(passages, speeches, { what = "speechSeams", runsOn = () => false } = {}) {
  if (passages.length === 0 && speeches.length === 0) return [];
  const sources = speeches.map(({ lines }) => lines.join("\n"));
  /** Where each speech's letters and digits stand in its text. */
  const letters = sources.map((source) => [...source.matchAll(/[\p{L}\p{N}]/gu)].map((match) => match.index));
  const fail = (text, why) => {
    throw new Error(`${what}: the passage "${text.slice(0, 50)}" ${why}`);
  };
  // Each passage read against the speeches: where its words start and end in them, and what it has before its first
  // word (after its speaker's name) and after its last.
  let s = 0;
  let k = 0;
  // Whether a passage has named speech `s` yet.
  let named = false;
  const read = passages.map((text) => {
    // A passage after one that ended a speech opens the next.
    if (named && k === letters[s].length) [s, k, named] = [s + 1, 0, false];
    if (s >= speeches.length) fail(text, "goes on past the last speech");
    const name = `${speeches[s].speaker}. `;
    if (!text.startsWith(name)) fail(text, `does not open with ${name.trim()}`);
    named = true;
    const opensAt = s;
    let first = null;
    let last = null;
    for (let t = name.length; t < text.length; t++) {
      if (text[t] === "\n" && k === letters[s].length && s + 1 < speeches.length && text.startsWith(`${speeches[s + 1].speaker}. `, t + 1)) {
        // The next speech, under its speaker's name.
        t += speeches[s + 1].speaker.length + 2;
        [s, k] = [s + 1, 0];
        continue;
      }
      // A letter outside the BMP is two code units of the text.
      const char = String.fromCodePoint(text.codePointAt(t));
      if (!/[\p{L}\p{N}]/u.test(char)) continue;
      if (k >= letters[s].length || !sources[s].startsWith(char, letters[s][k])) fail(text, `does not follow ${speeches[s].speaker}'s speech at "${text.slice(t, t + 20)}"`);
      first ??= { t, s, at: letters[s][k], k };
      last = { t: t + char.length - 1, s, at: letters[s][k] + char.length - 1 };
      k++;
      t += char.length - 1;
    }
    if (first === null) {
      // A speech with no words, whole (a passage of no words that opens one with words would leave it out).
      if (letters[s].length !== 0 || text !== `${name}${sources[s]}`) fail(text, "holds no words");
      return { text, name, first, last, empty: true };
    }
    // Speeches with no words before its first word or after its last, whole, each under its speaker's name.
    const whole = (from, to) => speeches.slice(from, to).map((speech, x) => `${x ? `${speech.speaker}. ` : ""}${sources[from + x]}\n`).join("");
    const lead = opensAt < first.s ? `${whole(opensAt, first.s)}${speeches[first.s].speaker}. ` : "";
    const head = text.slice(name.length, first.t);
    if (!head.startsWith(lead)) fail(text, "does not hold the speech before its first word as the speech does");
    const trail = speeches.slice(last.s + 1, s + 1).map((speech, x) => `\n${speech.speaker}. ${sources[last.s + 1 + x]}`).join("");
    return { text, name, first, last, trail, head: head.slice(lead.length), tail: text.slice(last.t + 1) };
  });
  if (s !== speeches.length - 1 || k !== letters[s].length) fail(passages.at(-1) ?? "", "leaves speeches out");
  const seams = read.map(() => ({}));
  /** Throws unless `passage` ends its last speech as the speech does; records any marks it added after it. */
  const ends = (passage, i) => {
    const end = `${sources[passage.last.s].slice(passage.last.at + 1)}${passage.trail}`;
    if (!passage.tail.startsWith(end)) fail(passage.text, "does not end its speech as the speech does");
    if (passage.tail.length > end.length) seams[i].closes = passage.tail.slice(end.length);
  };
  read.forEach((passage, i) => {
    // A passage before one of no words ends its speech, which the one of no words follows whole.
    const previous = read[i - 1]?.empty ? undefined : read[i - 1];
    if (passage.empty) {
      if (previous) ends(previous, i - 1);
      return;
    }
    const { first, head } = passage;
    if (previous && previous.last.s === first.s) {
      // A cut inside a speech: the speech's text between the two passages' words is the previous passage's end, the
      // space or line break the cut fell at, and this passage's start. The cut is taken where the passages add the
      // fewest marks.
      const gap = sources[first.s].slice(previous.last.at + 1, first.at);
      let best = null;
      for (const space of gap.matchAll(/\s+/g)) {
        const [end, start] = [gap.slice(0, space.index), gap.slice(space.index + space[0].length)];
        if (!previous.tail.startsWith(end) || !head.endsWith(start)) continue;
        const added = previous.tail.length - end.length + head.length - start.length;
        if (best === null || added < best.added) best = { added, end, start, space: space[0] };
      }
      if (best === null) fail(passage.text, "does not carry on its speech where the passage before it stops");
      if (previous.tail.length > best.end.length) seams[i - 1].closes = previous.tail.slice(best.end.length);
      const line = sources[first.s].slice(first.at - best.start.length).split("\n")[0];
      Object.assign(seams[i], { speaker: passage.name, joinBefore: best.space.includes("\n") && !runsOn(line) ? "\n" : " " });
      if (head.length > best.start.length) seams[i].opens = head.slice(0, head.length - best.start.length);
      return;
    }
    // A passage that opens a speech, after one that ended the speech before it (or none).
    const start = sources[first.s].slice(0, first.at);
    if (first.k !== 0 || !head.endsWith(start)) fail(passage.text, "does not open its speech as the speech does");
    if (head.length > start.length) seams[i].opens = head.slice(0, head.length - start.length);
    if (previous) ends(previous, i - 1);
  });
  if (read.length && !read.at(-1).empty) ends(read.at(-1), read.length - 1);
  return seams;
}

/**
 * Merges every unit whose text repeats elsewhere in the work into a neighbour of the same book and
 * section, choosing the side that makes the block unique (then the shorter result), and repeats
 * until no block is duplicated or no further merge is possible. When a whole neighbour would make
 * the block longer than `maxLength`, only the neighbour's adjacent sentence is borrowed (prose
 * without verse numbers). With `scope: "book"` a neighbour may also be in the next or previous
 * section of the same book (a merged block keeps its first section); `sentences` are splitSentences
 * options for borrowing. `languages` gives the units of a book in another language (their `lang`, see
 * withLanguage in scripts/lib/languages.mjs) that language's budgets, { [lang]: { joiner, maxLength,
 * hardMax, sentences } }; such a unit is only ever joined to units of its own book. `lang` is the work's
 * language, by which the marks a cut added pair (joinUnits), the language of `sentences` where it is not
 * given. A unit that opens after a hard break (`breakBefore`) is never joined to the one before it, nor is one that
 * reopens with marks of its own what the one before it closed with none (joinable). Units: {
 * bookIndex, section, suffix?, text, lang?, breakBefore? }. Returns { units, merged, unresolved } — `unresolved` lists
 * texts still repeated.
 */
export function mergeRepeats(units, { joiner = " ", maxLength = 650, hardMax = Infinity, scope = "section", sentences: sentenceOptions, languages = {}, lang = sentenceOptions?.lang } = {}) {
  let list = units.map((u) => ({ ...u }));
  let merged = 0;
  for (let pass = 0; pass < 8; pass++) {
    const counts = new Map();
    for (const u of list) counts.set(repeatKey(u.text), (counts.get(repeatKey(u.text)) ?? 0) + 1);
    const repeated = (u) => counts.get(repeatKey(u.text)) > 1;
    if (!list.some(repeated)) return { units: list, merged, unresolved: [] };

    // Never across a hard break (b's `breakBefore`, see reviewable in scripts/lib/review.mjs), nor where the marks a
    // cut added would stay inside the block (joinable).
    const sameSection = (a, b) => a && b && a.bookIndex === b.bookIndex && (scope === "book" || a.section === b.section) && !b.breakBefore && joinable(a, b);
    /** A unit's budgets: the work's, or its language's when its book is in another (`lang`). */
    const budget = (unit) => (unit.lang && languages[unit.lang]) || { joiner, maxLength, hardMax, sentences: sentenceOptions };
    const join = (a, b) => joinUnits(a, b, joiner, a.lang ?? b.lang ?? lang);
    /** `unit` with `join` as its joinBefore, left out when it is the work's joiner (what a unit without one joins with). */
    const joinedBy = ({ joinBefore, ...unit }, join) => (join === joiner ? unit : { ...unit, joinBefore: join });
    /**
     * Moves only the neighbour's nearest sentence into the block, when a whole merge is too long. Only
     * in running text, whose blocks join like sentences (" ", or "" in classical Chinese), never lines.
     * The rest of the neighbour keeps its text as written, and what parted it from the sentence taken
     * becomes the seam between the two.
     */
    const borrow = (side, neighbour, unit) => {
      const { joiner: own, maxLength: max, sentences: splitOptions } = budget(unit);
      if (unit.suffix || own.trim() !== "" || own.includes("\n") || neighbour.text.length + own.length + unit.text.length <= max) return null;
      const sentences = splitSentences(neighbour.text, splitOptions);
      if (sentences.length < 2) return null;
      // A Japanese sentence keeps the full-width space after it; taken without it, the space becomes the seam.
      const taken = (side === "previous" ? sentences.at(-1) : sentences[0]).trimEnd();
      const at = side === "previous" ? neighbour.text.length - taken.length : 0;
      const exact = neighbour.text.slice(at, at + taken.length) === taken;
      if (side === "previous") {
        const rest = exact ? neighbour.text.slice(0, at).trimEnd() : sentences.slice(0, -1).join(own);
        const block = joinedBy({ ...unit, text: `${taken}${unit.joinBefore ?? joiner}${unit.text}` }, exact ? neighbour.text.slice(rest.length, at) : own);
        return { side, block, rest: { ...neighbour, text: rest } };
      }
      const rest = exact ? neighbour.text.slice(taken.length).trimStart() : sentences.slice(1).join(own);
      const block = { ...unit, text: `${unit.text}${neighbour.joinBefore ?? joiner}${taken}` };
      return { side, block, rest: joinedBy({ ...neighbour, text: rest }, exact ? neighbour.text.slice(taken.length, neighbour.text.length - rest.length) : own) };
    };
    const next = [];
    let changed = false;
    for (let i = 0; i < list.length; i++) {
      const unit = list[i];
      if (!repeated(unit)) {
        next.push(unit);
        continue;
      }
      const previous = next.at(-1);
      const following = list[i + 1];
      const options = [];
      // The previous block may already be a merge from this pass; joining it again is fine.
      if (sameSection(previous, unit)) options.push(borrow("previous", previous, unit) ?? { side: "previous", block: join(previous, unit) });
      if (sameSection(unit, following)) options.push(borrow("next", following, unit) ?? { side: "next", block: join(unit, following) });
      // A merge never produces a block longer than `hardMax`; such repeats stay unresolved.
      options.splice(0, options.length, ...options.filter((o) => o.block.text.length <= budget(unit).hardMax));
      if (options.length === 0) {
        next.push(unit);
        continue;
      }
      options.sort((a, b) => Number(counts.has(repeatKey(a.block.text))) - Number(counts.has(repeatKey(b.block.text))) || a.block.text.length - b.block.text.length);
      const best = options[0];
      if (best.rest && best.side === "previous") next.splice(-1, 1, best.rest, best.block);
      else if (best.rest) {
        next.push(best.block);
        list[i + 1] = best.rest; // the shortened neighbour is processed next as usual
      } else if (best.side === "previous") next[next.length - 1] = best.block;
      else {
        next.push(best.block);
        i++;
      }
      merged++;
      changed = true;
    }
    list = next;
    if (!changed) break;
  }
  const counts = new Map();
  for (const u of list) counts.set(repeatKey(u.text), (counts.get(repeatKey(u.text)) ?? 0) + 1);
  return { units: list, merged, unresolved: [...new Set(list.filter((u) => counts.get(repeatKey(u.text)) > 1).map((u) => u.text))] };
}
