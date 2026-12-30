// Korean text normalisers shared by the Korean work modules (a helper, not a work: the name starts with "_").
//
// - normalizeKo: NFC (never NFKC), BOM/zero-width removal, full-width punctuation, dash artefacts, ㆍ → ·
// - stripHanjaGlosses / hanjaReadingPairs: the shared Hanja-gloss policy
// - applyErrata / dropLines: exact, counted edits that throw when the source drifts
// - angleQuotes: ASCII <…> inner speech → 〈…〉 (never strip it as HTML)
// - unplayable / keepPlayable / malformedOldHangul: lost syllables, placeholders, stray jamo, markup
// - afterHanja: an allowJamo for the particles 15th-century texts write as jamo after a Hanja (四祖ㅣ)
// - BREAK / splitScenes / groupSceneUnits / groupScenes: scene breaks, since groupProse has no break token

import { detectQuoteStyle } from "../../lib/chunker.mjs";
import { byScene, textsOf } from "../../lib/scenes.mjs";

/** A paragraph that is a scene break. It is never text: group each scene separately (groupSceneUnits). */
export const BREAK = "\u001EBREAK\u001E";
export const isBreak = (paragraph) => paragraph === BREAK;

/** Hanja: CJK Unified (incl. Ext. A and the supplementary planes) and the compatibility block. */
export const HANJA = "\\u3400-\\u4DBF\\u4E00-\\u9FFF\\uF900-\\uFAFF\\u{20000}-\\u{2FA1F}";
const HANJA_RE = new RegExp(`[${HANJA}]`, "u");
export const isHanja = (ch) => HANJA_RE.test(ch);
/** A precomposed modern Hangul syllable (가–힣). */
export const isHangul = (ch) => ch >= "가" && ch <= "힣";

/**
 * Normalises a Korean source text without changing its wording:
 * NFC (folds CJK compatibility ideographs; never NFKC, which would break Old Hangul), CRLF/CR → LF,
 * BOM, zero-width spaces and soft hyphens removed, U+3000 and NBSP → space, full-width ！？ → !?,
 * the transcription dash artefacts '―---' / '―-' → '――', and ㆍ (U+318D, used as a middle dot in
 * modern texts) → '·'. Never touches ᆞ (U+119E, arae-a). Options: { middleDot: false } keeps ㆍ,
 * { dashes: false } keeps the dash runs, and { jamoDash: true } (off by default) reads the vowel
 * jamo ㅡ typed as a dash ('말인가ㅡ텅스텐', '문학자ㅡ가장') as '―' wherever it is not next to another
 * jamo; turn it on per work after checking its hits, since some ㅡ are typos for a syllable.
 */
export function normalizeKo(text, { middleDot = true, dashes = true, jamoDash = false } = {}) {
  let out = text
    .normalize("NFC")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "")
    .replace(/[﻿​­⁠]/g, "")
    .replace(/[　 ]/g, " ")
    .replace(/！/g, "!")
    .replace(/？/g, "?");
  if (dashes) out = out.replace(/―+-+/g, "――");
  if (middleDot) out = out.replace(/ㆍ/g, "·");
  if (jamoDash) out = out.replace(/(?<![ㄱ-ㆎ])ㅡ(?![ㄱ-ㆎ])/g, "―");
  return out;
}

const GLOSS_INNER = `[${HANJA}·・,、 ]*[${HANJA}][${HANJA}·・,、 ]*`;
const PAREN_GLOSS = new RegExp(`(?<=[\\uAC00-\\uD7A3])[ \\t]*[(（]${GLOSS_INNER}[)）]`, "gu");
const TORTOISE_GLOSS = new RegExp(`(?<=[\\uAC00-\\uD7A3])[ \\t]*〔${GLOSS_INNER}〕`, "gu");
const SQUARE_GLOSS = new RegExp(`(?<=[\\uAC00-\\uD7A3])[ \\t]*[\\[［]${GLOSS_INNER}[\\]］]`, "gu");

/**
 * The shared Hanja-gloss policy: removes all-Hanja glosses that directly follow a Hangul syllable
 * (optionally after a space): 행진곡(雙頭鷲行進曲) → 행진곡, 낫〔鎌〕 → 낫, and with `square` (default
 * on) 궐련[卷煙] → 궐련. A gloss may contain Hanja, '·', ',', '、' and spaces only. Kept: parentheticals
 * with any Hangul (author asides), parentheticals not preceded by Hangul ('……(三行略)……'), and bare
 * inline Hanja (mixed-script texts).
 */
export function stripHanjaGlosses(text, { square = true } = {}) {
  let out = text.replace(PAREN_GLOSS, "").replace(TORTOISE_GLOSS, "");
  if (square) out = out.replace(SQUARE_GLOSS, "");
  return out;
}

const READING_PAIR = new RegExp(`([${HANJA}]+)[ \\t]*[\\[［][ \\t]*([\\uAC00-\\uD7A3][\\uAC00-\\uD7A3 \\t]*?)[ \\t]*[\\]］]`, "gu");

/** 漢字[한글] → 한글 (the reading replaces the Hanja), tolerating spaces and full-width ［］: 電車[전차]가 → 전차가. */
export const hanjaReadingPairs = (text) => text.replace(READING_PAIR, (_, hanja, reading) => reading);

const countOf = (text, needle) => {
  let n = 0;
  for (let i = text.indexOf(needle); i >= 0; i = text.indexOf(needle, i + needle.length)) n++;
  return n;
};

/**
 * Exact-match replacements, applied in order. Each entry is [from, to] or [from, to, count]: `from`
 * must occur exactly `count` times (default 1) in the text as it stands when the entry is applied,
 * or this throws, so typo fixes stay auditable and source drift is caught. Use to = "" to delete.
 */
export function applyErrata(text, entries, label = "errata") {
  let out = text;
  for (const entry of entries) {
    const [from, to, count = 1] = entry;
    if (typeof from !== "string" || from === "" || typeof to !== "string") throw new Error(`${label}: bad entry ${JSON.stringify(entry)}`);
    const found = countOf(out, from);
    if (found !== count) throw new Error(`${label}: ${JSON.stringify(from)} found ${found} time(s), expected ${count}`);
    out = out.split(from).join(to);
  }
  return out;
}

/**
 * Removes whole lines: a string pattern matches a line whose trimmed text equals it, a RegExp is
 * tested against the trimmed line. With `strict` (default) every pattern must remove at least one
 * line, or this throws (e.g. a header line that is no longer there).
 */
export function dropLines(text, patterns, { label = "dropLines", strict = true } = {}) {
  const hits = patterns.map(() => 0);
  const kept = text.split("\n").filter((line) => {
    const t = line.trim();
    const i = patterns.findIndex((p) => (typeof p === "string" ? t === p : (p.lastIndex = 0, p.test(t))));
    if (i < 0) return true;
    hits[i]++;
    return false;
  });
  if (strict) {
    const unused = patterns.filter((_, i) => hits[i] === 0);
    if (unused.length) throw new Error(`${label}: no line matched ${unused.map(String).join(", ")}`);
  }
  return kept.join("\n");
}

/**
 * ASCII angle brackets used as inner-speech or title marks are text, not HTML: '<<X>>' → '《X》' and
 * '<X>' → '〈X〉' (X may span a newline). Run it only after real tags are gone (cleanWikitext does).
 */
export const angleQuotes = (text) => text.replace(/<<([^<>]{1,300}?)>>/g, "《$1》").replace(/<([^<>]{1,300}?)>/g, "〈$1〉");

const CJK_NUMERAL = /[一二三四五六七八九十百千〇]/;
// Conjoining jamo by position (the fillers and unassigned code points excluded) and the tone marks 〮 〯.
const LEAD = "\\u1100-\\u115E\\uA960-\\uA97C";
const VOWEL = "\\u1161-\\u11A7\\uD7B0-\\uD7C6";
const TAIL = "\\u11A8-\\u11FF\\uD7CB-\\uD7FB";
const JAMO_RUN = /[ᄀ-ᇿꥠ-꥿ힰ-퟿〮〯]+/g;
// Decomposed (NFD), a run of jamo is whole syllables: L+ V+ T*, each optionally followed by a tone mark. A
// syllable with no initial may open with the choseong filler U+115F instead, as the 15th-century texts spell the
// print's ㅣᆫ ('ᅟᅵᆫ', 월인천강지곡 其99; 'ᅟᅮᆫ', 'ᅟᅥᆸ' in the 해례본); the jungseong filler U+1160 is never a vowel.
const OLD_SYLLABLES = new RegExp(`^(?:(?:[${LEAD}]+|\\u115F)[${VOWEL}]+[${TAIL}]*[\\u302E\\u302F]?)+$`);

/**
 * A malformed Old Hangul sequence in `text` (an incomplete syllable, a filler that opens none, a jungseong
 * filler, a stray tone mark), or null.
 */
export function malformedOldHangul(text) {
  return text.normalize("NFD").match(JAMO_RUN)?.find((run) => !OLD_SYLLABLES.test(run)) ?? null;
}
// A '?' inside a word stands for a lost syllable ('여?는'), unless a quotative follows ('것이냐?고').
const INNER_QUESTION = /[가-힣]\?(?!(?:고|하고|하구|하며|하면서|하는|하니|하자|하던|하곤|하였|했|한다|라고|라는|란|며|는\s*듯|는\s*표정)(?:[\s,.!?…"”’」』)]|$))[가-힣]/;
const WORD_INITIAL_QUESTION = /(^|[\s"“‘「『(])\?[가-힣]/;
const SAI_SIOT = new RegExp(`(?<=[\\uAC00-\\uD7A3${HANJA}])ㅅ(?=[\\uAC00-\\uD7A3${HANJA}])`, "gu");

/**
 * An `allowJamo` for compatibility jamo written right after a Hanja, as the 15th-century texts write a particle
 * or 사잇소리 after a Hanja word ('四祖ㅣ', '先考ㆆ', '狄人ㅅ', '英主ㅿ'): `afterHanja("ㄱㄷㄹㅅㅣㆆㅿ")`. The same jamo
 * anywhere else are still stray.
 */
export function afterHanja(jamo) {
  if (!/^[ㄱ-ㆎ]+$/.test(jamo)) throw new Error(`afterHanja: ${JSON.stringify(jamo)} is not compatibility jamo`);
  return new RegExp(`(?<=[${HANJA}])[${jamo}]`, "gu");
}

/**
 * Why a passage cannot be played, or false when it can. Flags: private-use code points (lost
 * syllables in old HWP fonts), U+FFFD, a '?' standing for a lost syllable inside or at the start of
 * a word ('여?는', '그 ?볕'; not '것이냐?고' and not the spaced '왜 그러니 ?' of 1930s typesetting),
 * an unreadable Hanja '(小?)', □ and 〇 placeholders (〇 between CJK numerals, as in 一九四〇, is
 * fine), compatibility jamo, conjoining jamo / Old Hangul (unless `oldHangul`), control
 * characters (a leaked BREAK) and leftover markup ({ } [[ ]] '' tags entities).
 * Jamo that are text are not flagged: shape words ('ㄱ자로', 'ㄷ자형'), a sound drawn out after a
 * dash ('테―ㄴ데', '여편네 ─ ㄴ가', '무―ㄹㅅ'), and 사이시옷 ㅅ between two syllables or Hanja
 * ('뒤ㅅ문', '牧草ㅅ내'; `saiSiot: false` flags them).
 * `allowJamo`: a string of jamo allowed anywhere (e.g. "ㄱㄴ"), a global RegExp whose matches are
 * allowed (e.g. /ㄱㄴ과 ㅏㅑㅓㅕ/g; afterHanja("ㅣㆆ") for jamo right after a Hanja), or an array of them.
 * `questionMarks: false` skips the '?' checks, for an author who writes without spaces ('먹었는가?그는'
 * in 지주회시).
 * `oldHangul: true` (an Old Hangul work, set in its own font) accepts conjoining jamo that make whole
 * syllables (L+ V+ T*, optionally with a tone mark 〮 〯; also a modern syllable with an old final, '가ᇫ',
 * and the choseong filler U+115F before a vowel, 'ᅟᅵᆫ') and flags the rest as "malformed Old Hangul"; it
 * also counts ㆍ (U+318D) as a stray jamo.
 */
export function unplayable(passage, { allowJamo, saiSiot = true, questionMarks = true, oldHangul = false } = {}) {
  const text = typeof passage === "string" ? passage : passage.text;
  if (/[-]/.test(text)) return "private-use character";
  if (/�/.test(text)) return "replacement character";
  if (/[\u0000-\u0008\u000B-\u001F\u007F]/.test(text)) return "control character";
  if (questionMarks && (INNER_QUESTION.test(text) || WORD_INITIAL_QUESTION.test(text))) return "lost syllable (?)";
  if (new RegExp(`[${HANJA}]\\?[)）]`, "u").test(text)) return "unreadable Hanja (?)";
  if (/□/.test(text)) return "placeholder □";
  for (let i = text.indexOf("〇"); i >= 0; i = text.indexOf("〇", i + 1)) {
    if (!CJK_NUMERAL.test(text[i - 1] ?? "") && !CJK_NUMERAL.test(text[i + 1] ?? "")) return "placeholder 〇";
  }
  if (oldHangul) {
    if (malformedOldHangul(text)) return "malformed Old Hangul";
  } else if (/[ᄀ-ᇿꥠ-꥿ힰ-퟿]/.test(text)) return "conjoining jamo (Old Hangul)";
  let rest = text.replace(/[ㄱ-ㅎ](?=[자형])/g, "").replace(/[-―─]\s?[ㄱ-ㅣ](?:\s?[ㄱ-ㅣ])*/g, "");
  if (saiSiot) rest = rest.replace(SAI_SIOT, "");
  for (const allowed of [allowJamo ?? []].flat()) {
    if (allowed instanceof RegExp) rest = rest.replace(allowed, "");
    else if (typeof allowed === "string") rest = [...rest].filter((ch) => !allowed.includes(ch)).join("");
  }
  // In an Old Hangul text, ㆍ is an arae-a typed as a loose letter, not a middle dot.
  if ((oldHangul ? /[ㄱ-ㆎ]/ : /[ㄱ-ㆌㆎ]/).test(rest)) return "stray jamo";
  if (/[{}]|\[\[|\]\]|''|<\/?[A-Za-z][^>]*>|&[A-Za-z]+;|&#(?:\d+|x[\dA-Fa-f]+);/.test(text)) return "markup";
  return false;
}

/**
 * Keeps the playable units (strings or { text } objects); `onDrop(unit, reason)` hears about each
 * one left out, so a work can log how many it lost and why. Other options go to unplayable. Where
 * units left out leave a gap in a section, the unit after it takes the widest `joinBefore` of the gap
 * (the most line breaks), so a later merge across it still sets apart what a block set apart, and
 * opens after a hard break (`breakBefore`, see scripts/lib/scenes.mjs) where one in the gap did.
 */
export function keepPlayable(units, { onDrop, ...options } = {}) {
  const breaks = (join) => (join ?? "").split("\n").length;
  const kept = [];
  let gap = null; // { section, book, joinBefore, breakBefore } of the units just left out
  for (const unit of units) {
    const reason = unplayable(unit, options);
    const inGap = gap !== null && typeof unit === "object" && unit.section === gap.section && unit.book === gap.book;
    if (reason) {
      onDrop?.(unit, reason);
      if (typeof unit === "object") {
        gap = {
          section: unit.section,
          book: unit.book,
          joinBefore: inGap && breaks(gap.joinBefore) > breaks(unit.joinBefore) ? gap.joinBefore : unit.joinBefore,
          breakBefore: Boolean(unit.breakBefore || (inGap && gap.breakBefore)),
        };
      }
      continue;
    }
    let out = inGap && breaks(gap.joinBefore) > breaks(unit.joinBefore) ? { ...unit, joinBefore: gap.joinBefore } : unit;
    if (inGap && gap.breakBefore && !out.breakBefore) out = { ...out, breakBefore: true };
    kept.push(out);
    gap = null;
  }
  return kept;
}

/** Splits paragraphs at BREAK into scenes (arrays of paragraphs); empty scenes are dropped. */
export function splitScenes(paragraphs) {
  const scenes = [[]];
  for (const p of paragraphs) {
    if (isBreak(p)) scenes.push([]);
    else scenes.at(-1).push(p);
  }
  return scenes.filter((scene) => scene.length > 0);
}

/**
 * groupProse over each scene separately, so no passage spans a scene break: the passages as units
 * ({ text }), the first of each scene after the first opening after a hard break (`breakBefore: true`,
 * byScene in scripts/lib/scenes.mjs), which no merge crosses. `groupProse` is the helper a work's `units`
 * receives; the quote style is detected over all the paragraphs (one style per story) unless
 * `options.quoteStyle` is given. A module that renders the passages (renderUnits on their texts,
 * textsOf) gives its units their breaks back with keepBreaks (scripts/lib/scenes.mjs).
 */
export function groupSceneUnits(groupProse, paragraphs, options = {}) {
  const scenes = splitScenes(paragraphs);
  const quoteStyle = options.quoteStyle ?? detectQuoteStyle(scenes.flat().join(" "));
  return byScene(scenes, (scene) => groupProse(scene, { ...options, quoteStyle }));
}

/** groupSceneUnits' passages as texts alone, without the breaks: for a check, never for a work's units. */
export const groupScenes = (groupProse, paragraphs, options = {}) => textsOf(groupSceneUnits(groupProse, paragraphs, options));
