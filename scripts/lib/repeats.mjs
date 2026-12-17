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

/** The opening mark each closing mark pairs with. */
const REOPEN = { "”": "“", "’": "‘", "）": "（" };

/**
 * Joins two consecutive units into one. A work that cuts inside a quotation or note closes it at the
 * end of the first unit and reopens it at the start of the next, and lists the marks it added as
 * `closes` and `opens` (scripts/works/lzh/_hdb-xml.mjs); when the two mirror each other, the join
 * drops them, so the block reads as the source does. The block keeps the second unit's `closes`.
 */
export function joinUnits(a, b, joiner) {
  const seam =
    a.closes && b.opens === [...a.closes].reverse().map((mark) => REOPEN[mark]).join("") && a.text.endsWith(a.closes) && b.text.startsWith(b.opens);
  const text = seam ? `${a.text.slice(0, -a.closes.length)}${joiner}${b.text.slice(b.opens.length)}` : `${a.text}${joiner}${b.text}`;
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
 * options for borrowing. Units: { bookIndex, section, suffix?, text }. Returns { units, merged,
 * unresolved } — `unresolved` lists texts still repeated.
 */
export function mergeRepeats(units, { joiner = " ", maxLength = 650, hardMax = Infinity, scope = "section", sentences: sentenceOptions } = {}) {
  let list = units.map((u) => ({ ...u }));
  let merged = 0;
  for (let pass = 0; pass < 8; pass++) {
    const counts = new Map();
    for (const u of list) counts.set(repeatKey(u.text), (counts.get(repeatKey(u.text)) ?? 0) + 1);
    const repeated = (u) => counts.get(repeatKey(u.text)) > 1;
    if (!list.some(repeated)) return { units: list, merged, unresolved: [] };

    const sameSection = (a, b) => a && b && a.bookIndex === b.bookIndex && (scope === "book" || a.section === b.section);
    const join = (a, b) => joinUnits(a, b, joiner);
    /**
     * Moves only the neighbour's nearest sentence into the block, when a whole merge is too long. Only
     * in running text, whose blocks join like sentences (" ", or "" in classical Chinese), never lines.
     */
    const borrow = (side, neighbour, unit) => {
      if (unit.suffix || joiner.trim() !== "" || joiner.includes("\n") || neighbour.text.length + joiner.length + unit.text.length <= maxLength) return null;
      const sentences = splitSentences(neighbour.text, sentenceOptions);
      if (sentences.length < 2) return null;
      const taken = side === "previous" ? sentences.at(-1) : sentences[0];
      const rest = (side === "previous" ? sentences.slice(0, -1) : sentences.slice(1)).join(joiner);
      const block = { ...unit, text: side === "previous" ? `${taken}${joiner}${unit.text}` : `${unit.text}${joiner}${taken}` };
      return { side, block, rest: { ...neighbour, text: rest } };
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
      options.splice(0, options.length, ...options.filter((o) => o.block.text.length <= hardMax));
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
