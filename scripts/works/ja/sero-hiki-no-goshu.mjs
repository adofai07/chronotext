// セロ弾きのゴーシュ (Gauche the Cellist), 宮沢賢治 (1896–1933): the clumsy cellist Gauche, scolded at every
// rehearsal, practises alone at night while a cat, a cuckoo, a badger cub and a field mouse with her child come to
// his hut in turn, until the concert at which he is sent out to play the encore. Written about 1933 and first
// published after the author's death, in the third volume of the 文圃堂 「宮沢賢治全集」 (1934).
//
// Source: 青空文庫's 新字新仮名 text, card 470 (https://www.aozora.gr.jp/cards/000081/card470.html), the ZIP
// files/470_ruby_3987.zip, pinned by its SHA-256. Its 底本 is 「新編　銀河鉄道の夜」 (新潮文庫, 1989; 13th printing
// 1994), from 「新修宮沢賢治全集　第十二巻」 (筑摩書房, 1980).
//
// Rights: 宮沢賢治 died in 1933, so the story is in the public domain in Japan, in Korea and in the United States.
//
// Cleaning: parseAozora (scripts/works/ja/_aozora.mjs) leaves out the header and the colophon, and drops the ruby
// readings (keeping their base) and each line's indentation. The text has no ［＃…］ notes and no 外字.
//
// Passages: the story is short (11,600 characters), so it is cut as the built-in tale kind cuts the English
// tales, one or two sentences a passage (TALE_CHUNKS in scripts/build-books.mjs), scaled to Japanese: a short tale
// for the corpus tests (SHORT_TALES in src/data/books.test.ts).
//
// Sections: the story has no parts, so, as for the English short tales, each passage is cited by the stage of the
// story it falls in, the passages divided into five equal runs: 冒頭, 序盤, 中盤, 終盤, 結末 (TALE_STAGES in
// scripts/lib/corpus-rules.mjs, the Japanese for the English tales' Beginning, Early, Middle, Late, Finale).

import { TALE_STAGES } from "../../lib/corpus-rules.mjs";
import { groupSceneUnits, loadAozora, parseAozora } from "./_aozora.mjs";

const CARD = "https://www.aozora.gr.jp/cards/000081/card470.html";
const ZIP = "https://www.aozora.gr.jp/cards/000081/files/470_ruby_3987.zip";
const SHA256 = "aacb6f6508dae889378522209627d64527e71b8c49e9483d5e33066c0ac9d4d4";
const TITLE = "セロ弾きのゴーシュ";
/** The built-in short tales' profile (TALE_CHUNKS in scripts/build-books.mjs); groupProse scales it for Japanese. */
const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 480 };
/** The stage of the story a passage falls in: the passages in five equal runs (stageOf in scripts/build-books.mjs). */
const stageOf = (i, total) => TALE_STAGES.ja[Math.floor((i * TALE_STAGES.ja.length) / total)];

function units(raw, { groupProse }) {
  const { sections } = parseAozora(raw);
  if (sections.length !== 1 || sections[0].heading !== "") throw new Error(`sero-hiki-no-goshu: expected one untitled run of text, found ${sections.length} section(s)`);
  // groupProse reports a sentence longer than a card, or a fragment too short to keep that it could not join:
  // every sentence is kept, so either stops the build.
  const onDrop = (text) => {
    throw new Error(`sero-hiki-no-goshu: a passage would be left out (${text.length} characters): "${text.slice(0, 40)}…"`);
  };
  const passages = groupSceneUnits(groupProse, sections[0].paragraphs, { ...TALE_CHUNKS, quoteStyle: "corner", onDrop, marks: true });
  return passages.map((unit, i) => ({ section: stageOf(i, passages.length), ...unit }));
}

export default {
  id: "sero-hiki-no-goshu",
  title: TITLE,
  englishTitle: "Gauche the Cellist",
  language: "ja",
  author: "宮沢賢治",
  category: "fairy-tales-kids",
  yearLabel: "1934",
  description: "楽長に叱られてばかりのゴーシュから、夜ごと訪ねてくる猫やかっこう、狸の子、野ねずみの親子を相手に弾きつづけ、アンコールを弾ききるまで、セロ弾きと動物たちの童話。",
  credit: { text: "青空文庫", url: CARD },
  books: [{ title: TITLE, load: (helpers) => loadAozora(helpers, ZIP, SHA256), units }],
};
