// おくのほそ道 (The Narrow Road to the Deep North), 松尾芭蕉 (1644–1694): the journal of his journey with 曾良
// through the north and along the Sea of Japan in 1689, published by 井筒屋 in 1702.
//
// Source: 青空文庫 card 61619 (https://www.aozora.gr.jp/cards/002240/card61619.html), the ZIP pinned by file name
// and SHA-256 (ZIP): 杉浦正一郎's edition (岩波文庫, 1957; 底本 the 岩波版ほるぷ図書館文庫 printing of 1975), the
// text of the 素龍清書本 in its own spelling (旧字旧仮名; the card's orthography is その他). Only 芭蕉's text is
// read: the rest is the editor's apparatus, which is left out as every work leaves out its editors' notes.
//
// Most of the ZIP is that apparatus, and is left out:
// - the 凡例, the 曾良隨行日記 and the editor's 解説 and 附記 (every 大見出し but おくのほそ道), and, in おくのほそ道,
//   素龍's 跋, which closes his fair copy but is not 芭蕉's;
// - the 365 footnote numbers set beside the text (［＃行右小書き］一［＃行右小書き終わり］), taken out of the
//   text before it is parsed, since parseAozora keeps the text of a formatting note (FOOTNOTE);
// - the page references to the diary and 曾良's notebooks after each heading ("日記一〇二頁"), on the heading's
//   line, and the footnotes themselves, a block of small type after each section ("一　李白の春夜宴…による。");
// - the editor's readings in historical spelling beside the text (［＃「を」に「（ほ）」の注記］), which
//   parseAozora drops as corrections, leaving 芭蕉's spelling ("なを"); likewise ruby readings (bases kept);
// - the figures, with their captions.
// The one 外字 the ZIP does not code (a rectangle with a vertical bisector, in the 凡例) is mapped to ◫ (GAIJI),
// so the ZIP parses, though the 凡例 is left out.
//
// The hokku and waka the print sets on lines of their own (indented, one line or a block) keep a line of their own
// in a passage, and the text after one starts a new line (LINE): "…庵の柱に懸置。" is preceded by "…別墅に移るに、
// \n草の戸も住替る代ぞひなの家\n". The name of another poet, set flush with the foot of the verse's line, is kept
// apart from it by a full-width space ("剃捨て黒髮山に衣更　曾良"), which parseAozora puts there (raisedApart). A passage
// may end on a verse, which is not punctuated: the work's passages end by PASSAGE_END, on a sentence or on a verse,
// and the module checks that each such passage ends on a line that was set apart.
//
// Passages: each section is grouped by groupProse with 「」 as its quotation marks.
//
// Sections: the editor's headings of the sections (冒頭, 旅立, 草加 … 敦賀, 大垣), as the edition prints them.

import { sentenceEndFor } from "../../lib/corpus-rules.mjs";
import { keepBreaks, textsOf } from "../../lib/scenes.mjs";
import { groupSceneUnits, loadAozora, parseAozora } from "./_aozora.mjs";
import { BLOCK_CLOSE, BLOCK_OPEN, LINE, markLines, restoreLines, unindent } from "./_lines.mjs";

/** The ZIP on card 61619, with the SHA-256 it was checked against. */
export const ZIP = {
  url: "https://www.aozora.gr.jp/cards/002240/files/61619_ruby_78129.zip",
  sha256: "4dcf700531ad6faf0c00f878fa6a39b5b48eca4f772f0bcddc76553d95955da4",
};

/** The 外字 the ZIP gives no code for (gaijiKey → character). */
export const GAIJI = { 垂直二等分線のある白い長方形: "◫" };

/** The footnote numbers set beside the text, as many as the edition has. */
const FOOTNOTE = /［＃行右小書き］([^［］]*)［＃行右小書き終わり］/g;
const FOOTNOTES = 365;
/** A footnote: its number and a full-width space ("一　", "一〇　"). */
const NOTE = /^[一二三四五六七八九〇]+\u3000/;

/** A passage that ends a sentence, as the corpus rule has it for Japanese (sentenceEndFor in scripts/lib/corpus-rules.mjs). */
const SENTENCE_END = new RegExp(`(?:${sentenceEndFor("ja").source})$`, "u");

/**
 * Where a passage may end: after a sentence (SENTENCE_END), or on a verse set on a line of its own: a last line with
 * no 、 or 。 and no quotation mark, of a verse's length. For the corpus tests' OWN_ENDINGS and
 * `node scripts/check-book.mjs oku-no-hosomichi --lang=ja --short --ends=<PASSAGE_END.source>`.
 */
export const PASSAGE_END = new RegExp(`${SENTENCE_END.source}|(?:^|\\n)[^\\n、。「」『』]{5,40}$`, "u");

/** Opens a paragraph of verse (until parsed, when it becomes LINE), so the verses can be told from the prose after them. */
const VERSE = "\u001D";

/** The small type of the footnotes. */
const SMALL_OPEN = /^［＃ここから[０-９]+段階小さな文字］$/;
const SMALL_CLOSE = /^［＃ここで小さな文字終わり］$/;
/** A single line indented (a hokku), which is not a heading. */
const ONE_LINE = /^［＃[０-９]+字下げ］(?!.*見出し)/;

/**
 * The text without the editor's apparatus around 芭蕉's: the footnote numbers, the page references on the headings'
 * lines and the blocks of footnotes, each checked to be what it is taken for.
 */
export function dropApparatus(text) {
  let numbers = 0;
  const lines = text.replace(FOOTNOTE, (_, number) => {
    if (!/^[一二三四五六七八九〇]+$/.test(number)) throw new Error(`oku-no-hosomichi: a footnote number "${number}"`);
    numbers++;
    return "";
  }).split("\n");
  if (numbers !== FOOTNOTES) throw new Error(`oku-no-hosomichi: ${numbers} footnote numbers, expected ${FOOTNOTES}`);
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    // A heading with its page references after it on the line.
    const heading = /^(.*［＃同行中見出し終わり］)(.*)$/.exec(lines[i]);
    if (heading) {
      if (!/^［＃地から[０-９]+字上げ］/.test(heading[2])) throw new Error(`oku-no-hosomichi: a heading is followed by "${heading[2]}"`);
      out.push(heading[1]);
      continue;
    }
    if (!(BLOCK_OPEN.test(lines[i]) && SMALL_OPEN.test(lines[i + 1] ?? ""))) {
      out.push(lines[i]);
      continue;
    }
    // A block of footnotes, in small type.
    const close = lines.findIndex((line, j) => j > i && SMALL_CLOSE.test(line));
    if (close < 0 || !BLOCK_CLOSE.test(lines[close + 1] ?? "")) throw new Error(`oku-no-hosomichi: a block of notes at line ${i + 1} is not closed`);
    const notes = lines.slice(i + 2, close);
    if (notes.length === 0 || notes.some((line) => !NOTE.test(line))) throw new Error(`oku-no-hosomichi: a block of notes at line ${i + 1} holds more than notes`);
    i = close + 1;
  }
  return out.join("\n");
}

/** 芭蕉's sections: [{ label, paragraphs }], and the verses set on lines of their own, as they read. */
export function sections(text) {
  const parsed = parseAozora(markLines(dropApparatus(text), { oneLine: ONE_LINE, quotatives: false, opens: VERSE }), { gaiji: GAIJI, raisedApart: "\u3000" });
  if (parsed.header.join(" ") !== "おくのほそ道 松尾芭蕉 杉浦正一郎校註") throw new Error(`oku-no-hosomichi: the ZIP is "${parsed.header.join(" ")}"`);
  const verses = new Set();
  const out = parsed.sections
    .filter((section) => section.path[0] === "おくのほそ道" && section.heading !== "跋")
    .map((section) => {
      if (section.level !== 2) throw new Error("oku-no-hosomichi: おくのほそ道 has text outside its sections");
      const paragraphs = section.paragraphs.map((p) => {
        const marked = unindent(p);
        if (!marked.startsWith(VERSE)) return marked;
        for (const verse of marked.slice(1).split(LINE)) verses.add(verse);
        return LINE + marked.slice(1);
      });
      return { label: section.heading, paragraphs };
    });
  if (out[0]?.label !== "冒頭" || out.at(-1)?.label !== "大垣") throw new Error("oku-no-hosomichi: the sections do not run from 冒頭 to 大垣");
  return { sections: out, verses };
}

/**
 * All passages in reading order: [{ section, text, joinBefore? }]. `onDrop(text)` hears of a sentence left out.
 * Throws when a passage ends neither on a sentence nor on a verse set apart, which PASSAGE_END would take for one.
 */
export function buildUnits(text, { groupProse, renderUnits }, { onDrop } = {}) {
  const { sections: parts, verses } = sections(text);
  const units = parts.flatMap(({ label, paragraphs }) => {
    const passages = groupSceneUnits(groupProse, paragraphs, { quoteStyle: "corner", onDrop });
    return keepBreaks(passages, renderUnits(textsOf(passages), restoreLines)).map((unit) => ({ section: label, ...unit }));
  });
  for (const { text: passage } of units) {
    if (!SENTENCE_END.test(passage) && !verses.has(passage.slice(passage.lastIndexOf("\n") + 1))) throw new Error(`oku-no-hosomichi: a passage ends inside a sentence: "…${passage.slice(-40)}"`);
  }
  return units;
}

export default {
  id: "oku-no-hosomichi",
  title: "おくのほそ道",
  englishTitle: "The Narrow Road to the Deep North",
  language: "ja",
  author: "松尾芭蕉",
  category: "memoirs-letters",
  yearLabel: "1702",
  description: "「月日は百代の過客にして」から大垣での別れまで、芭蕉が曾良を伴って奥羽と北陸をめぐった旅を発句とともに綴る紀行。",
  credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/002240/card61619.html" },
  books: [
    {
      title: "おくのほそ道",
      load: (helpers) => loadAozora(helpers, ZIP.url, ZIP.sha256),
      units: (text, helpers) => {
        const dropped = [];
        const units = buildUnits(text, helpers, { onDrop: (t) => dropped.push(t) });
        console.log(`oku-no-hosomichi: ${units.length} passages; left out ${dropped.length} sentence(s) longer than a card or too short to stand alone`);
        return units;
      },
    },
  ],
};
