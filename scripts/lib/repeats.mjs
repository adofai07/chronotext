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
 */
export function joinUnits(a, b, joiner, lang = a.lang ?? b.lang) {
  const join = b.joinBefore ?? joiner;
  const table = lang === undefined ? REOPEN_ANY : (REOPEN[lang] ?? REOPEN.default);
  const seam = a.closes && b.opens !== undefined && mirrors(a.closes, b.opens, table) && a.text.endsWith(a.closes) && b.text.startsWith(b.opens);
  const text = seam ? `${a.text.slice(0, -a.closes.length)}${join}${b.text.slice(b.opens.length)}` : `${a.text}${join}${b.text}`;
  const { closes, ...rest } = a;
  return { ...rest, suffix: joinSuffix(a.suffix, b.suffix), text, ...(b.closes ? { closes: b.closes } : {}) };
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
 * given. Units: { bookIndex, section, suffix?, text, lang? }. Returns { units, merged, unresolved } —
 * `unresolved` lists texts still repeated.
 */
export function mergeRepeats(units, { joiner = " ", maxLength = 650, hardMax = Infinity, scope = "section", sentences: sentenceOptions, languages = {}, lang = sentenceOptions?.lang } = {}) {
  let list = units.map((u) => ({ ...u }));
  let merged = 0;
  for (let pass = 0; pass < 8; pass++) {
    const counts = new Map();
    for (const u of list) counts.set(repeatKey(u.text), (counts.get(repeatKey(u.text)) ?? 0) + 1);
    const repeated = (u) => counts.get(repeatKey(u.text)) > 1;
    if (!list.some(repeated)) return { units: list, merged, unresolved: [] };

    const sameSection = (a, b) => a && b && a.bookIndex === b.bookIndex && (scope === "book" || a.section === b.section);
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
