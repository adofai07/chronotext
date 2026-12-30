// 青空文庫 (Aozora Bunko) texts for the Japanese work modules (a helper, not a work: the name starts with "_").
//
// 青空文庫 publishes each text as a ZIP holding one Shift_JIS .txt with CRLF line ends, in its annotation format
// (https://www.aozora.gr.jp/annotation/):
// - a header: the title and author lines, then usually a 【テキスト中に現れる記号について】 block between dashed
//   lines that explains the marks;
// - the text, one paragraph per line, with ruby as base《reading》 (｜ marks where a base starts when it does not
//   start at a change of script), the volunteers' notes (入力者注) in ［＃…］ for headings, page breaks, layout,
//   emphasis and corrections, and ※［＃description、code］ (外字) for a character Shift_JIS lacks: its JIS X 0213
//   面-区-点 or its Unicode code point when it has one, otherwise only where it stands in the print (page-line);
// - a footer from 底本： on, crediting the print edition and the volunteers.
//
// - loadAozora({ fetchBytes }, url, sha256) → text: the ZIP, cached as .cache/web/aozora/<its file name> and checked
//   against the SHA-256 the work module pins, decoded by aozoraText
// - aozoraText(bytes, sha256, label) → text: the ZIP's one .txt, Shift_JIS decoded, CRLF → LF
// - splitAozora(text) → { header, body, footer }: the lines of each part
// - parseAozora(text, { gaiji, remarks, onNote, blankLines, layout, raisedApart }) → { title, header, sections: [{
//   level, heading, label, path, paragraphs }] }: the text cleaned (below), cut at its headings, scene breaks as
//   BREAK paragraphs (with `blankLines: "break"`, the print's blank lines too)
// - INDENTED, SET_OFF, BLANK: the lines set apart and the blank lines that parseAozora keeps with `layout` and
//   `blankLines: "keep"`
// - raiseApart(text, separator): a separator where a ［＃地から…字上げ］ follows text on its line (parseAozora's
//   `raisedApart`)
// - listGaiji(text) → [{ note, key, char?, via? }]: every 外字 note and how it resolves, to find those a work must map
//   (gaijiOf(note) and gaijiKey(note) for one note)
// - classifyNote(note, remarks) → { kind, … }: what a ［＃…］ note is (throws on one it does not know)
// - composeAccents(text): 〔…〕 accent notation as accented letters
// - kanjiNumber / arabicLabel: a heading that is a bare number ("十二", "１２") as the label "12"
// - BREAK, isBreak, splitScenes, groupSceneUnits, groupScenes, applyErrata: the shared scene and errata helpers
//   (scripts/works/ko/_ko-text.mjs)
//
// Cleaning, in this order. 外字 first, since the marks the format uses (《 》 ｜ ［) are written as 外字 when they are
// text: a Unicode code point in the note wins, then a 面-区-点 through the JIS X 0213 table (scripts/lib/jisx0213.mjs),
// then the work's own `gaiji` map, keyed by the note without its page-line ("「虫＋邑」"); a note none of them
// resolves throws. Ruby keeps its base and drops its reading (the repository's policy: passages are plain text).
// くの字点 ／＼ and ／″＼ become 〳〵 and 〴〵, and accented Latin written decomposed inside 〔…〕 (le`ve) is composed
// (lève). Then each ［＃…］ note: a heading starts a section, a page break (改ページ, 改丁, 改段, 改見開き) is a
// scene break, 割り注 is kept inline in （…）, a figure's 数式 keeps the formula it shows, and the rest are dropped:
// layout (字下げ, 地付き, 字上げ, 字詰め …), formatting, whose text stays (傍点, 太字, 縦中横, 小書き …), corrections
// (ママ, 底本では …), notes beside the text (「…」に「（へ）」の注記), figures with their captions, and the 返り点 and
// 送り仮名 of 漢文 (［＃レ］, ［＃（ニ）］), which are reading aids like ruby. A note of any other kind throws with its
// text, so nothing the format can say is passed over. Leading indentation (U+3000) goes, and the text is NFC, never
// NFKC: full-width punctuation stays as it is.

import { createHash } from "node:crypto";
import { jisChar } from "../../lib/jisx0213.mjs";
import { readZip } from "../../lib/zip.mjs";
import { BREAK, isBreak } from "../ko/_ko-text.mjs";

export { BREAK, isBreak, splitScenes, groupSceneUnits, groupScenes, applyErrata } from "../ko/_ko-text.mjs";

// ── Reading the ZIP ──────────────────────────────────────────────────────────

/**
 * The text of a 青空文庫 ZIP at `url` (a card's files/…_ruby_….zip), fetched through the build's fetchBytes and
 * cached as .cache/web/aozora/<the ZIP's file name>. Throws unless the ZIP has the pinned SHA-256: 青空文庫 revises
 * a text under a new file name, but a pinned hash also catches a cache entry that is not the file the work was
 * checked against.
 */
export async function loadAozora({ fetchBytes }, url, sha256) {
  const name = new URL(url).pathname.split("/").at(-1);
  return aozoraText(await fetchBytes(url, `aozora/${name}`), sha256, name);
}

/**
 * The one .txt of a 青空文庫 ZIP (the others hold its figures), decoded from Shift_JIS with CRLF → LF. The
 * files keep to JIS X 0208 (anything else is a 外字 note), which WHATWG's decoder, a Windows-31J superset, reads
 * as written; a byte sequence it cannot read throws rather than turning into U+FFFD. Throws unless the bytes have
 * the SHA-256 `sha256`.
 */
export function aozoraText(bytes, sha256, label = "aozora") {
  const actual = createHash("sha256").update(bytes).digest("hex");
  if (actual !== sha256) throw new Error(`${label}: SHA-256 ${actual}, expected ${sha256}`);
  const texts = [...readZip(bytes)].filter(([name]) => /\.txt$/i.test(name));
  if (texts.length !== 1) throw new Error(`${label}: expected one .txt in the ZIP, found ${texts.length}`);
  return new TextDecoder("shift_jis", { fatal: true }).decode(texts[0][1]).replace(/\r\n?/g, "\n");
}

// ── Header and footer ────────────────────────────────────────────────────────

const RULE = /^-{20,}$/;

/**
 * The lines of a text's header (title, author, translator: its non-blank lines before the body), body and
 * footer. The header ends at the dashed 【テキスト中に現れる記号について】 block, skipped with it, or where the
 * text has no such block at its first blank line. The footer starts at the first line that opens with 底本： (the
 * print edition, then the volunteers and dates) or is ［＃本文終わり］. Throws when there is no footer, since the
 * text may then be cut short.
 */
export function splitAozora(text) {
  const lines = text.split("\n");
  let header;
  let start;
  const open = lines.findIndex((line, i) => RULE.test(line) && lines.slice(i + 1, i + 4).some((l) => l.includes("【テキスト中に現れる記号について】")));
  if (open >= 0) {
    const close = lines.findIndex((line, i) => i > open && RULE.test(line));
    if (close < 0) throw new Error("splitAozora: the 【テキスト中に現れる記号について】 block is never closed");
    header = lines.slice(0, open).filter((line) => line.trim() !== "");
    start = close + 1;
  } else {
    const blank = lines.findIndex((line) => line.trim() === "");
    if (blank < 0) throw new Error("splitAozora: no blank line after the header");
    header = lines.slice(0, blank);
    start = blank + 1;
  }
  const end = lines.findIndex((line, i) => i >= start && (/^底本：/.test(line) || line.trim() === "［＃本文終わり］"));
  if (end < 0) throw new Error("splitAozora: no 底本： footer (is the text complete?)");
  return { header, body: lines.slice(start, end), footer: lines.slice(end) };
}

// ── 外字 ─────────────────────────────────────────────────────────────────────

/**
 * Characters that are markup in the format (or would read as markup once a 外字 note is resolved: ※ before ［＃,
 * the halves of a くの字点, the brackets of accent notation). A 外字 that resolves to one is held as a
 * noncharacter (U+FDD0 …) until the end, so it is never read as markup.
 */
const MARKUP = "《》｜［］＃〔〕／＼″※";
const protect = (text) => text.replace(/[《》｜［］＃〔〕／＼″※]/g, (ch) => String.fromCharCode(0xfdd0 + MARKUP.indexOf(ch)));
const unprotect = (text) => text.replace(/[\uFDD0-\uFDDB]/g, (ch) => MARKUP[ch.charCodeAt(0) - 0xfdd0]);

/** Where a 外字 note gives the character's place in the print: "、220-10", "、123-上-4". */
const PAGE_LINE = /、\d+(?:-[上中下])?-\d+$/;

/** The key of a 外字 note in a work's `gaiji` map: the note without its page-line ("「虫＋邑」"). */
export const gaijiKey = (note) => note.replace(PAGE_LINE, "");

/**
 * How a 外字 note (the text inside ※［＃…］) resolves: { char, via: "unicode" } when it gives a code point
 * ("U+5EBE"), { char, via: "jis" } when it gives a JIS X 0213 position ("第3水準1-84-77", "1-2-22"), else
 * { key } for the work's `gaiji` map. Throws when a position the note gives is not in the standard.
 */
export function gaijiOf(note) {
  const unicode = /(?:^|、)U\+([0-9A-Fa-f]{4,6})(?=、|$)/.exec(note);
  if (unicode) return { char: String.fromCodePoint(parseInt(unicode[1], 16)), via: "unicode" };
  const jis = /(?:^|、)(?:第[34]水準)?([12]-\d{1,2}-\d{1,2})(?=、|$)/.exec(note);
  if (jis) {
    const char = jisChar(jis[1]);
    if (char === undefined) throw new Error(`parseAozora: ※［＃${note}］ names ${jis[1]}, which JIS X 0213 does not assign`);
    return { char, via: "jis" };
  }
  return { key: gaijiKey(note) };
}

/** The index of the ］ that closes the ［ at `open` (notes nest: ［＃「※［＃…］」に傍点］). */
function closingBracket(text, open) {
  let depth = 0;
  for (let i = open; i < text.length && text[i] !== "\n"; i++) {
    if (text[i] === "［") depth++;
    else if (text[i] === "］" && --depth === 0) return i;
  }
  throw new Error(`parseAozora: a note is never closed: ${text.slice(open, open + 60)}`);
}

/** Calls `visit(note, start, end)` for each ※［＃…］ in `text`, in order (`end` is past its ］). */
function eachGaiji(text, visit) {
  for (let i = text.indexOf("※［＃"); i >= 0; ) {
    const close = closingBracket(text, i + 1);
    visit(text.slice(i + 3, close), i, close + 1);
    i = text.indexOf("※［＃", close + 1);
  }
}

/**
 * Every 外字 note of a text's body as { note, key, char?, via? }: how each resolves without a `gaiji` map, so a
 * work can list the ones it has to map (those with no `char`).
 */
export function listGaiji(text) {
  const out = [];
  eachGaiji(splitAozora(text).body.join("\n"), (note) => out.push({ note, key: gaijiKey(note), ...gaijiOf(note) }));
  return out;
}

function replaceGaiji(text, gaiji) {
  let out = "";
  let at = 0;
  eachGaiji(text, (note, start, end) => {
    const resolved = gaijiOf(note);
    let char = resolved.char;
    if (char === undefined) {
      char = gaiji[resolved.key];
      if (typeof char !== "string" || char === "") throw new Error(`parseAozora: no character for ※［＃${note}］ (add "${resolved.key}" to the work's gaiji map)`);
    }
    out += text.slice(at, start) + protect(char);
    at = end;
  });
  return out + text.slice(at);
}

// ── Ruby, くの字点 and accents ─────────────────────────────────────────────────

/**
 * What a ruby base without ｜ may end in: the run of one script before 《 — kanji (with 々 〆 ヶ ヵ 〇 〻 仝, and 〓,
 * which the print's unreadable or missing characters are typed as), katakana, hiragana, or Latin letters and
 * digits (half or full width), a Latin letter perhaps with its accent still decomposed (〔ve'rite'《ヴェリテ》〕),
 * or a ？ or ！ whose name the reading gives (ドグラ・マグラ's ？《インタロゲーションマーク》).
 */
const RUBY_BASE = "\\p{Script=Han}々〆ヶヵ〇〻仝〓\\p{Script=Katakana}ー\\p{Script=Hiragana}A-Za-z0-9Ａ-Ｚａ-ｚ０-９？！";
const RUBY_EXPLICIT = /｜([^｜《》\n]*)《[^《》\n]*》/g;
const RUBY_PLAIN = new RegExp(`(?<=[${RUBY_BASE}]|[A-Za-z][\`'^~:&,_/@])《[^《》\\n]*》`, "gu");

/**
 * Drops ruby readings, keeping the base: ｜base《reading》 and base《reading》. A base marked with ｜ may hold notes
 * (｜黄夫当［＃レ］立《こうふまさにたつべし》), which stay for the note pass. Readings inside notes go too, so a
 * note's quoted text matches the text it quotes. A ｜ that no ruby follows on its line is the character itself,
 * as 青空文庫's own reader takes it (蟹工船 draws a chart with them).
 */
function dropRuby(text) {
  return text
    .replace(RUBY_EXPLICIT, (whole, base) => {
      if (base === "") throw new Error(`parseAozora: ruby with an empty base: ${whole}`);
      return base;
    })
    .replace(RUBY_PLAIN, "")
    .replace(/｜/g, protect("｜"));
}

/** 青空文庫's decomposed accents inside 〔…〕 (its アクセント分解): letter + mark → the accented letter. */
const ACCENT_MARKS = { "`": "\u0300", "'": "\u0301", "^": "\u0302", "~": "\u0303", ":": "\u0308", "&": "\u030A", ",": "\u0327", _: "\u0304" };
const ACCENT_LETTERS = { "AE&": "Æ", "ae&": "æ", "OE&": "Œ", "oe&": "œ", "s&": "ß", "O/": "Ø", "o/": "ø", "!@": "¡", "?@": "¿" };
const ACCENT = /AE&|ae&|OE&|oe&|s&|[Oo]\/|[!?]@|[AEIOUaeiou][`'^:_]|[Yy][':]|[AONaon]~|[Aa]&|[Cc],/g;
/** A 〔…〕 of Latin text, which may hold notes (a correction inside the quotation). */
const ACCENT_SPAN = /〔((?:[\x20-\x7E]|［＃[^［］\n]*］)+)〕/g;
const NOTE_SPLIT = /(［＃[^［］\n]*］)/;

/**
 * Composes the accented letters of each 〔…〕 of Latin text (〔PAUL VALE'RY〕 → PAUL VALÉRY, 〔amicitiae&〕 →
 * amicitiæ) and drops its brackets. A 〔…〕 with no accent in it is an ordinary bracket and stays.
 */
export function composeAccents(text) {
  return text.replace(ACCENT_SPAN, (whole, inner) => {
    let found = false;
    const composed = inner
      .split(NOTE_SPLIT)
      .map((part, i) =>
        i % 2 === 1
          ? part
          : part.replace(ACCENT, (pair) => {
              found = true;
              return ACCENT_LETTERS[pair] ?? (pair[0] + ACCENT_MARKS[pair[1]]).normalize("NFC");
            }),
      )
      .join("");
    return found ? composed : whole;
  });
}

/** くの字点, written in two halves: ／＼ → 〳〵, and with 濁点 ／″＼ → 〴〵. */
const kunojiten = (text) => text.replace(/／″＼/g, "〴〵").replace(/／＼/g, "〳〵");

// ── Notes ────────────────────────────────────────────────────────────────────

const N = "[0-9０-９]+";
const LEVELS = { 大: 1, 中: 2, 小: 3 };
/** Formatting whose text stays: emphasis marks and lines, type styles, sizes, placement. */
const FORMAT = `(?:左に)?(?:白ゴマ|丸|白丸|黒丸|黒三角|白三角|二重丸|蛇の目|ばつ)?傍点|(?:左に)?(?:二重)?傍線|(?:左に)?(?:鎖線|破線|波線)|太字|斜体|縦中横|横組み|横書き|小書き|行右小書き|行左小書き|上付き小文字|下付き小文字|罫囲み|${N}段階(?:大き|小さ)な文字|(?:大き|小さ)な文字|分数|中央揃え`;
/** Layout: indentation, alignment, line length, centring. */
const LAYOUT = `(?:天から)?${N}字下げ|折り返して${N}字下げ|改行天付き|地付き|地から${N}字上げ|${N}字詰め|(?:${N})?字下げ(?:終わり|おわり)|地付き終わり|字上げ終わり|字詰め終わり|(?:ページの)?左右中央`;
const LAYOUT_NOTE = new RegExp(`^(?:ここから|ここより|ここで)?(?:(?:${LAYOUT}|${FORMAT})、)*(?:${LAYOUT})(?:、(?:${LAYOUT}|${FORMAT}))*$`);
const FORMAT_TARGET = new RegExp(`^「.+」(?:に|の左に|は)(?:${FORMAT})$`);
const FORMAT_RANGE = new RegExp(`^(?:ここから|ここで)?(?:${FORMAT})(?:終わり)?$`);
const CORRECTION = /^(?:ルビの)?「.*」(?:はママ|は底本では「.*」)$|^「.*」(?:に|の左に)「.*」の(?:注記|ルビ)$/;
const FIGURE = /^(.*)（[^（）]*\.(?:png|jpe?g|gif)[^（）]*）入る$/i;
/** 返り点 (［＃レ］, ［＃一］, ［＃上レ］) and 送り仮名 (［＃（ニ）］) of 漢文. */
const KUNTEN = /^(?:[一二三四上中下甲乙丙丁天地人]|[一上甲天]?レ|（[^（）]+）)$/;

/**
 * What a ［＃…］ note is: { kind, … }. Kinds: "heading" (with `target` for 「…」は中見出し, or `open`/`close` for a
 * range, `block` for ここから…), "break", "layout", "format", "correction", "figure" (with `formula`), "caption"
 * (`open`/`close`), "warichu" (`open`/`close`/`newline`), "kunten", "remark". Anything else throws.
 */
export function classifyNote(note, remarks = []) {
  let m;
  if ((m = /^「(.+)」は(?:同行|窓)?([大中小])見出し$/.exec(note))) return { kind: "heading", target: m[1], level: LEVELS[m[2]] };
  if ((m = /^(ここから)?(?:同行|窓)?([大中小])見出し$/.exec(note))) return { kind: "heading", open: true, block: Boolean(m[1]), level: LEVELS[m[2]] };
  if ((m = /^(ここで)?(?:同行|窓)?([大中小])見出し終わり$/.exec(note))) return { kind: "heading", close: true, block: Boolean(m[1]), level: LEVELS[m[2]] };
  if (/^改(?:ページ|頁|丁|段|見開き)$/.test(note)) return { kind: "break" };
  if (LAYOUT_NOTE.test(note)) return { kind: "layout" };
  if (FORMAT_TARGET.test(note) || FORMAT_RANGE.test(note)) return { kind: "format" };
  if (CORRECTION.test(note)) return { kind: "correction" };
  if ((m = FIGURE.exec(note))) return { kind: "figure", formula: /^(.+)の数式$/.exec(m[1])?.[1] };
  if (/^(?:ここから)?キャプション$/.test(note)) return { kind: "caption", open: true };
  if (/^(?:ここで)?キャプション終わり$/.test(note)) return { kind: "caption", close: true };
  if (note === "割り注") return { kind: "warichu", open: true };
  if (note === "割り注終わり") return { kind: "warichu", close: true };
  if (note === "改行") return { kind: "warichu", newline: true };
  if (KUNTEN.test(note)) return { kind: "kunten" };
  if (remarks.includes(note)) return { kind: "remark" };
  throw new Error(`parseAozora: unknown note ［＃${note}］`);
}

// ── Headings ─────────────────────────────────────────────────────────────────

const KANJI_DIGITS = { 〇: 0, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const KANJI_UNITS = { 十: 10, 百: 100, 千: 1000 };

/**
 * The value of a number written in kanji, or undefined when `text` is not one: 十二 → 12, 二十三 → 23, 百五 → 105,
 * and digit by digit without 十 百 千 (一〇五 → 105).
 */
export function kanjiNumber(text) {
  if (!/^[〇一二三四五六七八九十百千]+$/.test(text)) return undefined;
  if (!/[十百千]/.test(text)) return Number([...text].map((ch) => KANJI_DIGITS[ch]).join(""));
  let total = 0;
  let digit = null;
  let unit = Infinity;
  for (const ch of text) {
    if (ch in KANJI_UNITS) {
      if (KANJI_UNITS[ch] >= unit) return undefined;
      unit = KANJI_UNITS[ch];
      total += (digit ?? 1) * unit;
      digit = null;
    } else {
      if (digit !== null) return undefined;
      digit = KANJI_DIGITS[ch];
    }
  }
  return total + (digit ?? 0);
}

/**
 * The section label for a heading: a bare number in kanji or full-width digits becomes Arabic digits (一 → "1",
 * "１２" → "12"), as Korean works label numbered parts, so the reader shows them as a grid; any other heading is
 * its own label.
 */
export function arabicLabel(heading) {
  const bare = heading.trim();
  const kanji = kanjiNumber(bare);
  if (kanji !== undefined) return String(kanji);
  if (/^[０-９]+$/.test(bare)) return String(Number(bare.replace(/[０-９]/g, (d) => d.charCodeAt(0) - 0xff10)));
  return bare;
}

// ── The parser ───────────────────────────────────────────────────────────────

/**
 * A section's paragraphs with no BREAK at either end and none twice in a row (page breaks around a heading), with
 * the BLANK paragraphs of `blankLines: "keep"` left where they are and seen through.
 */
function tidyBreaks(paragraphs) {
  const out = [];
  let last; // the last paragraph kept that is not a BLANK
  for (const p of paragraphs) {
    if (isBreak(p) && (last === undefined || isBreak(last))) continue;
    out.push(p);
    if (p !== BLANK) last = p;
  }
  const end = out.findLastIndex((p) => p !== BLANK);
  if (end >= 0 && isBreak(out[end])) out.splice(end, 1);
  return out;
}

/** Leading indentation (and trailing space) of a paragraph or heading. */
const trimLine = (text) => text.replace(/^[\u3000 \t]+/, "").replace(/[\u3000 \t]+$/, "");

/**
 * ［＃地から…字上げ］ after text on its line: the rest of the line is set flush to the foot, apart from what comes
 * before it (a date and its sender, "治承四年五月十八日［＃地から１字上げ］大衆一同」"; a verse and its poet). Text is
 * anything but blanks, a note's ］ and a control, format or private-use character, which a work module may have put
 * at the start of a line to mark it.
 */
const MID_RAISE = /(?<=[^\s］\p{C}])［＃地から[０-９]+字上げ］/gu;

/**
 * A raw 青空文庫 text with `separator` (a full-width space) in place of each ［＃地から…字上げ］ that follows text
 * on its line (MID_RAISE), which parseAozora would otherwise drop and so run the two together. parseAozora does this
 * with its `raisedApart` option; a module that measures its raw lines before parsing them so measures them as they
 * will read.
 */
export const raiseApart = (text, separator) => text.replace(MID_RAISE, () => separator);

/**
 * What parseAozora's `layout` and `blankLines: "keep"` keep of the print's layout, which it otherwise drops
 * (noncharacters, like `protect`'s, so no text holds them): a paragraph from a line of an indented range
 * (［＃ここから２字下げ］ … ［＃ここで字下げ終わり］) opens with INDENTED, one from a line that its own note sets
 * apart (［＃２字下げ］, ［＃地付き］, ［＃地から１字上げ］ before its text) with SET_OFF, and each blank line of the
 * body is a paragraph BLANK. Indentation is dropped as from any line.
 */
export const INDENTED = "\uFDE2";
export const SET_OFF = "\uFDE3";
export const BLANK = "\uFDE4";
/** A line that opens an indented range, one that closes it, and one that its own layout note sets apart. */
const RANGE_START = /^［＃ここから[^］]*字下げ[^］]*］$/;
const RANGE_END = /^［＃ここで字下げ終わり］$/;
const OWN_LINE = /^［＃(?:[0-9０-９]+字下げ|地から[0-9０-９]+字上げ|地付き)］(?=\S)/;

/** A line as it reads in the source, for an error message. */
const excerpt = (line) => unprotect(line).slice(0, 80);
/** Marks of the format left in a text once its ruby and notes are gone mean the parse went wrong. */
const STRAY = /[《》｜［］]/;
/** Where a 割り注 opens and closes, until the line is done (U+FDE0, U+FDE1: noncharacters, like `protect`). */
const WARICHU_OPEN = "\uFDE0";
const WARICHU_CLOSE = "\uFDE1";
/** A 割り注 the text already sets in （…）, which then needs no brackets of its own. */
const WARICHU_BRACKETED = new RegExp(`（${WARICHU_OPEN}([^${WARICHU_OPEN}${WARICHU_CLOSE}]*)${WARICHU_CLOSE}）`, "g");

/**
 * Parses a 青空文庫 text (aozoraText's result) into its sections:
 *   { title, header, sections: [{ level, heading, label, path, paragraphs }] }
 * `title` is the header's first line and `header` all its lines (title, author, translator …). A section starts at
 * each heading: `level` 1, 2 or 3 for 大, 中 and 小見出し (0 for the text before the first), `heading` its text,
 * `label` its section label (arabicLabel), and `path` the labels of the headings it sits under and its own (["上
 * 先生と私", "1"]). `paragraphs` are the section's lines of text, cleaned, with a BREAK paragraph at each page break
 * (改ページ, 改丁 …) inside the section; sections with no text are left out (their headings stay in `path`).
 *
 * Options: `gaiji`, the work's map from a 外字 note's key (gaijiKey) to its character, for the notes that give no
 * code; `remarks`, exact note texts of a volunteer's remark to leave out (［＃「雲隠れ」の帖は…ありません。］);
 * `onNote(kind, note)`, called for each ［＃…］ note with its kind (classifyNote), for logging, and with the kind
 * "blank" for each run of blank lines `blankLines: "break"` reads. These change the text, and are off unless a work
 * asks for them:
 * - `blankLines`: what a blank line of the body is; by default it goes. With "break", a run of blank lines between
 *   two lines of the body (the print's 一行アキ, which many texts use for their scene breaks or parts) is a scene
 *   break, as a page break is. With "keep", each blank line is a paragraph BLANK, for a work that reads the print's
 *   blank lines itself (one beside a poem is spacing, two a scene break).
 * - `layout: true`: a paragraph from a line of an indented range opens with INDENTED, and one from a line its own
 *   note sets apart with SET_OFF, so a work can keep the lines the print sets apart (a poem, a dated entry, a
 *   sign-off) apart from the prose around them.
 * - `raisedApart`: what to put where a ［＃地から…字上げ］ follows text on its line (raiseApart), such as a
 *   full-width space; by default nothing, and the text before it and the text raised run together.
 */
export function parseAozora(text, { gaiji = {}, remarks = [], onNote, blankLines, layout = false, raisedApart } = {}) {
  if (/[\uFDD0-\uFDEF]/.test(text)) throw new Error("parseAozora: the text holds a noncharacter U+FDD0–U+FDEF");
  if (![undefined, "break", "keep"].includes(blankLines)) throw new Error(`parseAozora: blankLines must be "break" or "keep", not ${JSON.stringify(blankLines)}`);
  const { header, body } = splitAozora(text);
  const raw = raisedApart === undefined ? body.join("\n") : raiseApart(body.join("\n"), raisedApart);
  const cleaned = composeAccents(kunojiten(dropRuby(replaceGaiji(raw, gaiji))));

  const sections = [{ level: 0, heading: "", label: "", path: [], paragraphs: [] }];
  const trail = [];
  const finish = (raw, what) => {
    const stray = STRAY.exec(raw);
    if (stray) throw new Error(`parseAozora: stray ${stray[0]} in ${what}: …${unprotect(raw.slice(Math.max(0, stray.index - 40), stray.index + 40))}…`);
    const bracketed = raw.replace(WARICHU_BRACKETED, "（$1）").replaceAll(WARICHU_OPEN, "（").replaceAll(WARICHU_CLOSE, "）");
    return unprotect(trimLine(bracketed)).normalize("NFC");
  };
  const startSection = (raw, level) => {
    const heading = finish(raw, "a heading");
    if (heading === "") throw new Error("parseAozora: an empty heading");
    const label = arabicLabel(heading);
    trail.length = level;
    trail[level - 1] = label;
    sections.push({ level, heading, label, path: trail.filter((l) => l !== undefined), paragraphs: [] });
  };
  const push = (paragraph) => sections.at(-1).paragraphs.push(paragraph);

  let block = null; // the lines of a ここから…見出し heading, while it is open
  let caption = false; // inside a ［＃キャプション］ range, whose text goes with its figure
  let blanks = -1; // with `blankLines: "break"`, the blank lines since the last line that was not (-1 before the first)
  let range = false; // with `layout`, inside an indented range
  for (const line of cleaned.split("\n")) {
    const bare = line.trim();
    if (blankLines === "keep" && bare === "") {
      push(BLANK);
      continue;
    }
    if (blankLines === "break") {
      if (bare === "") {
        if (blanks >= 0) blanks++;
        continue;
      }
      // Between two lines of the body, a run of blank lines breaks the scene; one beside a heading ends up at an end
      // of its section, where tidyBreaks drops it.
      if (blanks > 0) {
        push(BREAK);
        onNote?.("blank", "");
      }
      blanks = 0;
    }
    if (layout && RANGE_START.test(bare)) range = true;
    else if (layout && RANGE_END.test(bare)) range = false;
    let text = ""; // the line's text since its start or its last heading
    let heading = null; // { level, text } of an inline ［＃中見出し］…［＃中見出し終わり］ while it is open
    let warichu = false;
    const append = (more) => {
      if (caption) return;
      if (heading) heading.text += more;
      else text += more;
    };
    const parts = line.split(NOTE_SPLIT);
    for (let i = 0; i < parts.length; i++) {
      if (i % 2 === 0) {
        append(parts[i]);
        continue;
      }
      const note = parts[i].slice(2, -1);
      const what = classifyNote(note, remarks);
      onNote?.(what.kind, note);
      if (what.kind === "heading") {
        if (what.target !== undefined) {
          if (heading || block) throw new Error(`parseAozora: ［＃${note}］ inside another heading`);
          const before = text.replace(/[\u3000 \t]+$/, "");
          if (!before.endsWith(what.target) || trimLine(before.slice(0, -what.target.length)) !== "") {
            throw new Error(`parseAozora: ［＃${note}］ does not follow its heading: ${excerpt(line)}`);
          }
          startSection(what.target, what.level);
          text = "";
        } else if (what.block) {
          if (what.open) {
            if (block || trimLine(text) !== "") throw new Error(`parseAozora: ［＃${note}］ does not start a line`);
            block = { level: what.level, lines: [] };
          } else {
            if (!block || block.level !== what.level) throw new Error(`parseAozora: ［＃${note}］ closes no heading`);
            block.lines.push(text);
            startSection(block.lines.map(trimLine).filter((l) => l !== "").join("\u3000"), block.level);
            block = null;
            text = "";
          }
        } else if (what.open) {
          if (heading || trimLine(text) !== "") throw new Error(`parseAozora: ［＃${note}］ follows text: ${excerpt(line)}`);
          heading = { level: what.level, text: "" };
        } else {
          if (!heading || heading.level !== what.level) throw new Error(`parseAozora: ［＃${note}］ closes no heading`);
          startSection(heading.text, heading.level);
          heading = null;
          text = "";
        }
      } else if (what.kind === "break") {
        if (trimLine(text) !== "") throw new Error(`parseAozora: ［＃${note}］ inside a paragraph: ${excerpt(line)}`);
        push(BREAK);
      } else if (what.kind === "figure") {
        if (what.formula) append(what.formula);
      } else if (what.kind === "caption") {
        if (caption === Boolean(what.open)) throw new Error(`parseAozora: ［＃${note}］ out of place: ${excerpt(line)}`);
        caption = Boolean(what.open);
      } else if (what.kind === "warichu") {
        if (what.newline ? !warichu : warichu === Boolean(what.open)) throw new Error(`parseAozora: ［＃${note}］ out of place: ${excerpt(line)}`);
        if (what.newline) append("\u3000");
        else {
          append(what.open ? WARICHU_OPEN : WARICHU_CLOSE);
          warichu = Boolean(what.open);
        }
      }
    }
    if (heading || warichu) throw new Error(`parseAozora: a heading or 割り注 is not closed on its line: ${excerpt(line)}`);
    if (block) {
      block.lines.push(text);
      continue;
    }
    const paragraph = finish(text, "a paragraph");
    if (paragraph !== "") push(layout && range ? INDENTED + paragraph : layout && OWN_LINE.test(bare) ? SET_OFF + paragraph : paragraph);
  }
  if (block || caption) throw new Error(`parseAozora: a ${block ? "ここから…見出し heading" : "キャプション"} is never closed`);

  for (const section of sections) section.paragraphs = tidyBreaks(section.paragraphs);
  return { title: header[0] ?? "", header, sections: sections.filter((section) => section.paragraphs.some((p) => p !== BLANK)) };
}
