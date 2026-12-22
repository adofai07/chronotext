// 破戒 (The Broken Commandment), 島崎藤村 (Shimazaki Tōson, 1872–1943), published by the author (緑蔭叢書 第壱編),
// 25 March 1906.
//
// Source: 青空文庫 card 1502 (https://www.aozora.gr.jp/cards/000158/card1502.html), 新字旧仮名, the ZIP
// 1502_ruby_24534.zip (SHA-256 9ea1f5f5cf9189e76ae6e16724568d113723239a1737d942e01efb042a7d1a37), read with
// scripts/works/ja/_aozora.mjs. 底本: 「現代日本文學大系13　島崎藤村集（一）」筑摩書房 (1968). Its 外字 all
// resolve through JIS X 0213, so the work needs no map of its own. The historical kana stay as printed
// (思ひ立つた, 言つて), and so do the くの字点 (〳〵, 〴〵).
//
// Chapters: the text marks them with plain lines, not heading notes, so parseAozora returns one section. A
// line '第壱章' … '第弐拾参章' starts a chapter and a line '（一）', '（二）' … a part of it (CHAPTER, PART); the
// 23 chapters have 117 parts, each chapter numbering its own from 一.
//
// Cleaning (beyond parseAozora's: ruby readings and layout notes dropped, the volunteers' ママ note dropped
// with the text kept as printed):
// - The dedication before the first chapter (この書の世に出づるにいたりたるは、…二人の恩人のまへにさゝぐ。) is
//   left out: it is the author's word to his patrons, not the novel.
// - The closing date, set flush to the foot (（明治三十九年三月）), is left out as a dateline.
// - The one '＊　＊　＊' line (in 第弐拾壱章 （六）) is a scene break: no passage runs across it.
//
// Lines: the school song the pupils sing (『桃から生れた桃太郎、…』) keeps its two lines, as the print sets it
// in an indented range.
//
// Grouping: groupSections in _lines.mjs (groupProse, with the line, run-on and short-passage handling there),
// part by part. Speech is in 『』, as the whole work's quotation style.
//
// Labels: the chapter as the source prints it, in its old numerals, and the part's number in Arabic digits
// after a full-width space: '第壱章　1' … '第弐拾参章　4'.

import { BREAK, kanjiNumber, loadAozora, parseAozora } from "./_aozora.mjs";
import { cut, groupSections, markRanges } from "./_lines.mjs";

const CARD_PAGE = "https://www.aozora.gr.jp/cards/000158/card1502.html";
const ZIP = "https://www.aozora.gr.jp/cards/000158/files/1502_ruby_24534.zip";
const SHA256 = "9ea1f5f5cf9189e76ae6e16724568d113723239a1737d942e01efb042a7d1a37";

/** The dedication, an indented range before the first chapter. */
const DEDICATION = /^［＃ここから３字下げ］\nこの書の世に出づるにいたりたるは、[^\n]*二人の恩人のまへにさゝぐ。\n［＃ここで字下げ終わり］\n/m;
/** The closing date, set flush to the foot (地から２字上げ). */
const CLOSING_DATE = /^［＃地から２字上げ］（明治三十九年三月）\n/m;
/** A chapter line: 第 + the number in the old numerals the print uses (壱 弐 参 拾) + 章. */
const CHAPTER = /^第([壱弐参四五六七八九拾]+)章$/;
/** A part line: its number in kanji, in brackets. */
const PART = /^（([一二三四五六七八九十]+)）$/;
/** The scene break in 第弐拾壱章. */
const SCENE_BREAK = /^＊(?:\u3000+＊){2}$/;

/** The value of a chapter number in the print's numerals: 壱 → 1, 拾 → 10, 弐拾参 → 23. */
export const chapterNumber = (numeral) => kanjiNumber(numeral.replace(/壱/g, "一").replace(/弐/g, "二").replace(/参/g, "三").replace(/拾/g, "十"));

/**
 * The novel's parts, in order: [{ chapter, part, label, paragraphs }], found by their plain heading lines.
 * Throws unless the chapters run 1 … 23 and each chapter's parts 1, 2, 3 … in order.
 */
export function parse(text) {
  const cleaned = cut(cut(text, DEDICATION, "hakai: the dedication"), CLOSING_DATE, "hakai: the closing date");
  const { sections } = parseAozora(markRanges(cleaned));
  if (sections.length !== 1) throw new Error(`hakai: ${sections.length} sections, expected the one text with no heading notes`);
  const parts = [];
  let chapter = null;
  for (const p of sections[0].paragraphs) {
    const c = CHAPTER.exec(p);
    const n = PART.exec(p);
    if (c) {
      chapter = { heading: p, number: chapterNumber(c[1]) };
      if (chapter.number !== (parts.at(-1)?.chapter.number ?? 0) + 1) throw new Error(`hakai: ${p} out of order`);
    } else if (n) {
      if (!chapter) throw new Error(`hakai: ${p} before the first chapter`);
      const part = kanjiNumber(n[1]);
      const last = parts.at(-1);
      if (part !== (last?.chapter === chapter ? last.part : 0) + 1) throw new Error(`hakai: ${chapter.heading} ${p} out of order`);
      parts.push({ chapter, part, label: `${chapter.heading}\u3000${part}`, paragraphs: [] });
    } else {
      if (!parts.length) throw new Error(`hakai: text before the first part: ${p.slice(0, 40)}`);
      parts.at(-1).paragraphs.push(SCENE_BREAK.test(p) ? BREAK : p);
    }
  }
  if (chapter?.number !== 23) throw new Error(`hakai: the last chapter is ${chapter?.heading}, expected 第弐拾参章`);
  return parts;
}

/** All passages, in reading order: [{ section, text, joinBefore? }]; `report` counts the sentences cut (cutLong). */
export const buildUnits = (text, helpers, { onDrop, report } = {}) => groupSections(parse(text), helpers, { onDrop, cutLong: report });

export default {
  id: "hakai",
  title: "破戒",
  englishTitle: "The Broken Commandment",
  language: "ja",
  author: "島崎藤村",
  category: "novels",
  yearLabel: "1906",
  description: "蓮華寺へ下宿を移す瀬川丑松から、父の戒めを破って生徒の前で素性を告白し、飯山を去るまで、被差別部落出身の青年教師の苦悩を描いた長編。",
  credit: { text: "青空文庫", url: CARD_PAGE },
  books: [
    {
      title: "破戒",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, helpers) => {
        const dropped = [];
        const report = { sentences: 0, cuts: 0 };
        const units = buildUnits(text, helpers, { onDrop: (passage) => dropped.push(passage), report });
        console.log(
          `hakai: ${units.length} passages; ${report.sentences} sentences longer than a card cut in ${report.cuts} places; ` +
            `${dropped.length ? `left out ${dropped.length}: ${dropped.map((d) => `"${d.slice(0, 20)}…"`).join(", ")}` : "nothing left out"}`,
        );
        return units;
      },
    },
  ],
};
