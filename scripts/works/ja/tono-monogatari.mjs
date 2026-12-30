// 遠野物語 (The Legends of Tono), 柳田国男 (1875–1962), privately printed in 1910: the tales of 遠野郷 told to
// him by 佐々木鏡石 (佐々木喜善), numbered 1 to 119.
//
// Source: 青空文庫 card 52504 (https://www.aozora.gr.jp/cards/001566/card52504.html), 新字新仮名, the ZIP pinned by
// file name and SHA-256 (ZIP). 底本: 「遠野物語・山の人生」岩波文庫 (1976; 2007 改版): the text of the first
// edition (1910) in modern spelling.
//
// Cleaning, besides what parseAozora does (ruby readings dropped and their bases kept, くの字点 as 〳〵, the
// figures (the plans of two houses, a map) dropped, the header and the colophon left out):
// - Under most tales the book prints its notes in small type, each opening with ○ ("○遠野郷のトーはもとアイヌ語
//   の湖という語より出でたるなるべし"): place names, glosses of the dialect, readings it could not make out. They
//   annotate the tales rather than tell them, as footnotes would, and are left out (dropNotes).
// - The front matter goes: the dedication on its own page ("この書を外国に在る人々に呈す"), the author's name
//   under the preface, and the 題目, a table of the subjects with the numbers of their tales. The preface stays,
//   and so does its closing tanka, on a line of its own.
// - Tale 119 is the song of the 獅子踊: its verses, each opening with 一 as the book lists them, keep their lines,
//   under the headings of the song's parts (橋ほめ, 門ほめ …), which stand as lines of the song; a ○ between
//   verses parts it as the book does.
//
// Passages: each tale is grouped by groupProse with 「」 as its quotation marks. The song is grouped by its verses
// (groupVerses), part by part, each part's first passage opening with its heading: "橋ほめ\n一　まゐり来て此橋を見
// 申せや、…". Its passages end on a verse, which the song does not punctuate, so the work's passages end by
// PASSAGE_END: on a sentence, or on a verse of the song.
//
// Sections: the preface ("序"), then each tale by its number ("1" … "119").

import { sentenceEndFor } from "../../lib/corpus-rules.mjs";
import { keepBreaks, textsOf } from "../../lib/scenes.mjs";
import { groupSceneUnits, isBreak, loadAozora, parseAozora } from "./_aozora.mjs";
import { LINE, restoreLines } from "./_lines.mjs";

/** The ZIP on card 52504, with the SHA-256 it was checked against. */
export const ZIP = {
  url: "https://www.aozora.gr.jp/cards/001566/files/52504_ruby_49666.zip",
  sha256: "ed6825a452a499ee07b4249c2a81aac2debf6f3ea9c21ee8b8515383515b7147",
};

/**
 * Where a passage may end: after a sentence, as the corpus rule has it for Japanese (sentenceEndFor in
 * scripts/lib/corpus-rules.mjs), on a verse of the song of tale 119, a line opening with 一 and a full-width
 * space, or on the tanka that closes the preface, neither of which is punctuated. For the corpus tests'
 * OWN_ENDINGS and `node scripts/check-book.mjs tono-monogatari --lang=ja --ends=<PASSAGE_END.source>`.
 */
export const PASSAGE_END = new RegExp(`(?:${sentenceEndFor("ja").source})$|(?:^|\\n)一\\u3000[^\\n]*$|(?:^|\\n)おきなさび飛ばず鳴かざるをちかたの森のふくろふ笑ふらんかも$`, "u");

/** The preface's dedication and the author's name under it, which are left out. */
const DEDICATION = "この書を外国に在る人々に呈す";
const SIGNATURE = "柳田国男";
/** The tanka that closes the preface (PASSAGE_END names it too). */
const TANKA = "おきなさび飛ばず鳴かざるをちかたの森のふくろふ笑ふらんかも";

/** A note block: an indented range of small type (［＃ここから１段階小さな文字］ … ［＃ここで小さな文字終わり］). */
const SMALL_OPEN = /^［＃ここから[０-９]+段階小さな文字］$/;
const SMALL_CLOSE = /^［＃ここで小さな文字終わり］$/;
const INDENT_OPEN = /^［＃ここから[０-９]+字下げ(?:、[^］]*)?］$/;
const INDENT_CLOSE = /^［＃ここで字下げ終わり］$/;
/** A note on a line of its own, in the song: "［＃３字下げ］［＃１段階小さな文字］○すゞは数珠、りそうは利生か。［＃小さな文字終わり］". */
const NOTE_LINE = /^［＃[０-９]+字下げ］［＃[０-９]+段階小さな文字］○.*［＃小さな文字終わり］$/;

/**
 * The text without the book's notes: each block of small type, with the indentation around it, and each note on a
 * line of its own. Every note opens with ○, which is checked.
 */
export function dropNotes(text) {
  const lines = text.split("\n");
  const out = [];
  let notes = 0;
  for (let i = 0; i < lines.length; i++) {
    if (NOTE_LINE.test(lines[i])) {
      notes++;
      continue;
    }
    if (!(INDENT_OPEN.test(lines[i]) && SMALL_OPEN.test(lines[i + 1] ?? ""))) {
      out.push(lines[i]);
      continue;
    }
    const close = lines.findIndex((line, j) => j > i && SMALL_CLOSE.test(line));
    if (close < 0 || !INDENT_CLOSE.test(lines[close + 1] ?? "")) throw new Error(`tono-monogatari: a note block at line ${i + 1} is not closed`);
    const body = lines.slice(i + 2, close);
    if (body.length === 0 || body.some((line) => !line.startsWith("○"))) throw new Error(`tono-monogatari: a note block at line ${i + 1} holds more than notes: ${body[0]}`);
    notes += body.length;
    i = close + 1;
  }
  if (notes === 0) throw new Error("tono-monogatari: no notes found");
  return out.join("\n");
}

/**
 * The work's parts: the preface, the tales 1–118 and the prose that opens tale 119, as [{ label, paragraphs }],
 * and the song of tale 119 as [{ heading, verses: string[][] }] (each part's verses, split where a ○ parts them).
 */
export function parts(text) {
  const { header, sections } = parseAozora(dropNotes(text));
  if (header[0] !== "遠野物語" || header[1] !== "柳田国男") throw new Error(`tono-monogatari: the ZIP is "${header.join(" ")}"`);
  const [front, contents, ...rest] = sections;
  if (front.level !== 0 || contents.heading !== "題目") throw new Error("tono-monogatari: no preface and 題目 before the tales");
  // The preface: the dedication on its own page, three paragraphs and the tanka, then the author's name.
  const preface = front.paragraphs.filter((p) => !isBreak(p));
  if (preface[0] !== DEDICATION || preface.at(-1) !== SIGNATURE || preface.at(-2) !== TANKA) throw new Error("tono-monogatari: the preface is not as expected");
  const prose = [{ label: "序", paragraphs: [...preface.slice(1, -2), LINE + TANKA] }];
  const song = [];
  rest.forEach((section, i) => {
    const [tale, part] = section.path;
    if (tale !== String(i < 119 ? i + 1 : 119) && !(part && tale === "119")) throw new Error(`tono-monogatari: tale ${tale} is out of order`);
    if (!part) return void prose.push({ label: tale, paragraphs: section.paragraphs });
    const verses = [[]];
    for (const p of section.paragraphs) {
      if (p === "○") verses.push([]);
      else if (/^一\u3000/.test(p)) verses.at(-1).push(p);
      else throw new Error(`tono-monogatari: the song's part ${part} has a line that is not a verse: ${p}`);
    }
    song.push({ heading: section.heading, verses: verses.filter((v) => v.length > 0) });
  });
  if (prose.at(-1).label !== "119" || song.length === 0) throw new Error("tono-monogatari: tale 119 and its song are not last");
  return { prose, song };
}

/** All passages in reading order: [{ section, text, joinBefore? }]. `onDrop(text)` hears of a sentence left out. */
export function buildUnits(text, { groupProse, groupVerses, renderUnits }, { onDrop } = {}) {
  const { prose, song } = parts(text);
  const units = prose.flatMap(({ label, paragraphs }) => {
    const passages = groupSceneUnits(groupProse, paragraphs, { quoteStyle: "corner", onDrop });
    return keepBreaks(passages, renderUnits(textsOf(passages), restoreLines)).map((unit) => ({ section: label, ...unit }));
  });
  // The song, part by part: each group of verses keeps its lines, and its part's first opens with the heading.
  for (const { heading, verses } of song) {
    verses.forEach((run, k) => {
      const groups = groupVerses(run.map((verse, i) => ({ verse: i + 1, text: verse })), { joiner: "\n", endsSentence: () => true });
      groups.forEach((group, g) => units.push({ section: "119", text: k === 0 && g === 0 ? `${heading}\n${group.text}` : group.text, joinBefore: "\n" }));
    });
  }
  return units;
}

export default {
  id: "tono-monogatari",
  title: "遠野物語",
  englishTitle: "The Legends of Tono",
  language: "ja",
  author: "柳田国男",
  category: "history-documents",
  yearLabel: "1910",
  description: "序から獅子踊の歌まで、佐々木鏡石が語った遠野郷の山の神や山人、河童、ザシキワラシ、オシラサマの話を書き留めた百十九話。",
  credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/001566/card52504.html" },
  books: [
    {
      title: "遠野物語",
      load: (helpers) => loadAozora(helpers, ZIP.url, ZIP.sha256),
      units: (text, helpers) => {
        const dropped = [];
        const units = buildUnits(text, helpers, { onDrop: (t) => dropped.push(t) });
        console.log(`tono-monogatari: ${units.length} passages; left out ${dropped.length} sentence(s) longer than a card or too short to stand alone`);
        return units;
      },
    },
  ],
};
