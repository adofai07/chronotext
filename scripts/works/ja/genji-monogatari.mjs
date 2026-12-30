// 源氏物語 (The Tale of Genji), 紫式部 (about 1008), in 与謝野晶子's modern translation, 新新訳源氏物語
// (金尾文淵堂, 1938–1939).
//
// Source: 青空文庫, one card per chapter, cards 5016–5071 under 紫式部
// (https://www.aozora.gr.jp/cards/000052/card5016.html … card5071.html), 新字新仮名. Each card's ZIP is pinned
// by file name and SHA-256 (CHAPTERS) and read with scripts/works/ja/_aozora.mjs. 底本: 「全訳源氏物語」上・中・下巻,
// 角川文庫 (改版 1971–1972), entered by 古典総合研究所. The translation has 54 帖 in 56 files: 若菜 in two, （上）
// and （下）, as the 54 count them, 夕霧 in two, 一 and 二, as 晶子 divides it, and 雲隠れ, the chapter that has a
// title and no text.
//
// Cleaning, besides what parseAozora does (ruby readings dropped and their bases kept, the notes, the header and
// the colophon left out):
// - 晶子 opens every chapter with a tanka of her own (from her 源氏物語礼讃), set flush with the foot of the page
//   on two lines and signed "（晶子）". It is hers, not the tale's, so it is left out, and with it the whole of
//   雲隠れ, whose card holds only the tanka and the volunteers' remark that the chapter has no text (REMARKS).
// - The four 訳注 lines that close 末摘花, 紅葉賀, 葵 and 朝顔 ("（訳注）　源氏の君三十二歳。") date the
//   chapter for the reader: they are the translator's notes, and are left out.
// - The print indents the poems exchanged in the tale and the letters (［＃ここから２字下げ］ … ［＃ここで字下げ
//   終わり］); 青空文庫's volunteers mark a letter's text so too. Each line of such a block keeps a line of its
//   own in a passage, and the text after it starts a new line (LINE), as the page sets them: "…お顔を見て、\n
//   「限りとて別るる道の悲しきにいかまほしきは命なりけり\n死がそれほど私に迫って来ておりませんのでしたら」".
//   Where a poem in quotation marks is followed by a quotative (「…」\nと言った), the two run on, as they
//   would in any other line of speech.
//
// Passages: each chapter is grouped by groupProse with 「」 as its quotation marks, and nothing is left out: the
// build stops if anything is.
// - 晶子 runs a character's thoughts on clause after clause, most of all in the 宇治十帖. The 46 sentences longer
//   than a card less the two quotation marks a cut may add (323 characters; they run to 324–577, 1.6% of the
//   text) are cut at the comma nearest their middle (cutLong in _lines.mjs), and at one outside any 『』 or （）
//   in them where such a comma lets the pieces fit: 総角's gentlewoman, who quotes in 『』 what the others urged on
//   the princesses, is cut before that quotation rather than inside it. A passage then ends on that 、, or on 、」
//   where the cut falls inside a speech, which groupProse closes there and reopens in the next passage.
// - A speaker in 「」 often quotes another in 『』. Where groupProse cuts a speech longer than a card at a sentence
//   inside such a quotation (the 雨夜の品定め in 帚木), it closes and reopens the 「」 only, so the 『』 is closed and
//   reopened with it (…決心をする。』」 | 「『この関係を…; closeAsides in _lines.mjs). The units record the marks
//   added there and by groupProse as `closes` and `opens`.
// - The 13 sentences shorter than groupProse's minimum (20 characters) that do not fit its limit for joining the
//   passage before them join it within a card (groupProse's `fragments: "before"`). Most of them say who has just
//   spoken, as 晶子 puts the speaker after the speech ("…やっと大臣も価値を認めてきたのだ」源氏は真実らしくこう
//   言っていた。", "…と申すのであった。"), so they belong with the passage before.
// With the cuts, 0.64% of the passages end inside a sentence, more than the 0.5% the corpus allows a work: the
// corpus tests give this one its own limit (CUT_LIMIT).
//
// Sections: each chapter is a section, labelled with its title as its card gives it: 桐壺, 帚木 … 若菜（上）,
// 若菜（下） … 夕霧一, 夕霧二 … 夢の浮橋.

import { keepBreaks, textsOf } from "../../lib/scenes.mjs";
import { groupSceneUnits, loadAozora, parseAozora } from "./_aozora.mjs";
import { closeAsides, cutLong, markLines, restoreLines, unindent } from "./_lines.mjs";

const CARD = (id) => `https://www.aozora.gr.jp/cards/000052/card${id}.html`;
const FILES = "https://www.aozora.gr.jp/cards/000052/files/";

/** The chapters in order: [card, ZIP file name, SHA-256 of the ZIP, title as the card gives it]. */
export const CHAPTERS = [
  [5016, "5016_ruby_9746.zip", "c53a929ebfaddd6953f6fc7ae624705284e3a17a33e9599083a12bbfd2ede5eb", "桐壺"],
  [5017, "5017_ruby_9752.zip", "5402439a329354fbfa9b03143ebfd4bc0fe72f7c09979b79f9ad09d0f96ce933", "帚木"],
  [5018, "5018_ruby_9754.zip", "2384657801a4e772dfc363eeef40796441ae539d610b699242f17f092049f96a", "空蝉"],
  [5019, "5019_ruby_9761.zip", "cf562ac875f5475ff8976cd3c59ddfcf3ad34ce58e7c9b139811cb0829c3aa94", "夕顔"],
  [5020, "5020_ruby_11253.zip", "798b36676a7fa2db59364b7de5da1183725d4dd8b0e30e340a952d763f614656", "若紫"],
  [5021, "5021_ruby_11106.zip", "db87bea110a89c9da92b15cdaaf2edcad1472aa8c0246b756673e8dd8a6c0e57", "末摘花"],
  [5022, "5022_ruby_10211.zip", "8fd3a1dab08c6b885cf696c3a6b1e6eadb9f39bc35313217d977471bb5a10e69", "紅葉賀"],
  [5023, "5023_ruby_10174.zip", "fb10d28e62b4428369bfd1265c6c3a2326addd98e74d2b1b07118f46c55f457b", "花宴"],
  [5024, "5024_ruby_11084.zip", "c60474941fc0b7eb5bd085ab3e0d3147047d9a28713c3b339e2db33e7ac4a2c0", "葵"],
  [5025, "5025_ruby_11635.zip", "528dc641d80924caa76641dacfa29904830a022de5459e5acee3d93b5dbfce75", "榊"],
  [5026, "5026_ruby_11637.zip", "c87bd30bf2c236f3755d1b8c98f4c327c681921cc2554da7b864c48c21e2bad1", "花散里"],
  [5027, "5027_ruby_11269.zip", "2cb3cacefa009aa6c3981a2cf3b9c3dcd5e1c3388f8a57b622212028b736f401", "須磨"],
  [5028, "5028_ruby_11649.zip", "fb1cb6c9b8696589cde6394813ed0c5a108809898ae335665c6e9b41299e53d6", "明石"],
  [5029, "5029_ruby_10176.zip", "7218d24dc734c85b8b16ce1d23dc2a6fe33542d1d5c5acf4e1b60b1e2daaaad3", "澪標"],
  [5030, "5030_ruby_10218.zip", "5521ebf52f840a7fdfd26076f1cae11df734696f8139dee235e7c2da5d94a671", "蓬生"],
  [5031, "5031_ruby_10220.zip", "ee00d2176fa05ce00cb4d090bcd9134cd95721c8f5191677326476de41cbc720", "関屋"],
  [5032, "5032_ruby_10222.zip", "e06ec75d968442a8963f14a0bce0f58b339b8483546718b6c0c6fad5d878eba8", "絵合"],
  [5033, "5033_ruby_11017.zip", "5b51a463546515122f17a21667a8e2df4db4bb9aaf35c65516cc4df22122531c", "松風"],
  [5034, "5034_ruby_11647.zip", "6d6ad5c1fb591ecdb6f14e93b18baf54aa99eecde2f86a38694a5185b411d50a", "薄雲"],
  [5035, "5035_ruby_11651.zip", "f114f60e62e63d99bd9cca061caa2d974d5a01356102e1944d696231ff13fce9", "朝顔"],
  [5036, "5036_ruby_11905.zip", "22a03d25016b11dd5e0e00fa67c71faa028c9e5ce26463cb783b8a411b5547b4", "乙女"],
  [5037, "5037_ruby_11909.zip", "0124ed2bdfe11af3945d6c035298b2857de4a550e2df261c34192214a42ded40", "玉鬘"],
  [5038, "5038_ruby_10198.zip", "091c0fe9575ad0bf9cd6c179d83303eba8844e12134e0151b43aff231f3163dd", "初音"],
  [5039, "5039_ruby_11656.zip", "2a945ec798b0d0c330de962a8340fb7fd27a94e54f45962d4d2b75c1498c3e2c", "胡蝶"],
  [5040, "5040_ruby_11668.zip", "80880b0a926b81221785b6802c3ef4ecc86a1e08649809471b5bd558bccef2c3", "蛍"],
  [5041, "5041_ruby_12170.zip", "72e916b9e77ae7bb6df426e87e82ffb81cb33f325097150e59b5fcb608c5e43a", "常夏"],
  [5042, "5042_ruby_11843.zip", "29a7b25cb1ebfdab5f69543ff81521b8e9a1a19f8bd0078520b3dbd65a73552f", "篝火"],
  [5043, "5043_ruby_10261.zip", "007a93abd08803d799bbe5b0d6940e8576ba48d56aa4c8fe5c79586d656133f4", "野分"],
  [5044, "5044_ruby_10286.zip", "420c5d432708b519cd6fad2cb5136182dbe49c02e70f280132014dbbf2c3622a", "行幸"],
  [5045, "5045_ruby_11023.zip", "6f82c5b039251b330d5391625252d3a675ae2b5dad66d7b2c4a8de027acd1d92", "藤袴"],
  [5046, "5046_ruby_12197.zip", "104bc6ac3dec0526d235bc299b24cfe68d754b61de15a999f9d876c163e44299", "真木柱"],
  [5047, "5047_ruby_12201.zip", "adf60475fff0ada1283df9ee5d0b972cd7c023483d68218c837717820a633c7e", "梅が枝"],
  [5048, "5048_ruby_12251.zip", "a26210a6e85e658e01caab01266b939d6997d5ecf2396366c7491af31146745e", "藤のうら葉"],
  [5049, "5049_ruby_14829.zip", "1be9c2f81a243c5c02e117d9d708597f92369d916ca925409076d79ca75587b7", "若菜（上）"],
  [5050, "5050_ruby_14551.zip", "a25303672d4a8c99a0d363dc1e729f519fb321b13bc82a944944a778957af32e", "若菜（下）"],
  [5051, "5051_ruby_14566.zip", "dddc2696fb1a6ecf362c4ed2773f6c6c82767372e5add9384e929cf863b01e5b", "柏木"],
  [5052, "5052_ruby_13279.zip", "ea0dec215efdc1a60cd7a36b3ae373b4c38a087e4b636f14b50cd3562e582ba7", "横笛"],
  [5053, "5053_ruby_12172.zip", "ec9f13d53881561932c42af80adca31b2b516fcafe2dd836a459cdf9b5191929", "鈴虫"],
  [5054, "5054_ruby_10247.zip", "2d13310cfed8e59b91781521e923acbfdec20b2ab459a8c440e169835c971e1a", "夕霧一"],
  [5055, "5055_ruby_10250.zip", "e9d3f2ffaa1a00bd5f69e7e897b708af8fc2e7ac4ce5494c90fd33643f0df92e", "夕霧二"],
  [5056, "5056_ruby_13290.zip", "f251f42d4093aec38c0e8a8578efc82ab3f89e630485e364878e68426e41e74d", "御法"],
  [5057, "5057_ruby_14553.zip", "ea397486ee3e912cf8621dc0757d2481d0cf6bfeb244cb966b02f9f0aaa0cff3", "まぼろし"],
  [5058, "5058_txt_14557.zip", "18117bd6db9db09565aab9a3015fc8d41c9863ce9d99aeb796ef228712034aef", "雲隠れ"],
  [5059, "5059_ruby_11968.zip", "b87e806f2b09c46d5d33b2597b4f9420842d0f99f1bc6e1e61715dbeab461367", "匂宮"],
  [5060, "5060_ruby_15277.zip", "f597b4d3fa4639dc0f41171f6702cc7b3098f20669ac5ce4f152f431d0fa4f04", "紅梅"],
  [5061, "5061_ruby_15279.zip", "ef393a216bd357efaa6ee3ab9a9c7b273d0c8d7399d4faab71d00fd4fe0f331c", "竹河"],
  [5062, "5062_ruby_15325.zip", "27403b8ef4dab46a89a0191aa13f9087e440df4dc438d35cfb11601569888014", "橋姫"],
  [5063, "5063_ruby_15327.zip", "dade8a0fcfc04ead426addca7c5fc2e7b0df00cd220bcf8da74861a98c2df972", "椎が本"],
  [5064, "5064_ruby_15563.zip", "1ac7406d9661d473bb10beb500666b98574665dc7d2a67c32281a939f7dc30bb", "総角"],
  [5065, "5065_ruby_15347.zip", "08cc24fe07581e4584c2e020f1b5186ac72b999914f791abd371df81a786c424", "早蕨"],
  [5066, "5066_ruby_8722.zip", "b97414ab249093d1ecf30a983aa156d5b47b91c66229b4d8587e3e12f76d0b9d", "宿り木"],
  [5067, "5067_ruby_16264.zip", "e8b46275aea6123f65a22e6cbb7db1f5a819c4785d8d5a90003a01bc0669366b", "東屋"],
  [5068, "5068_ruby_17943.zip", "ded85d617683d48ca8fe95b678a1e7aa11da13b2343b2f02d9ff9cb85caccefb", "浮舟"],
  [5069, "5069_ruby_16427.zip", "5f59b644b1e9867e1c5593edcefd6fbcee0e1132d98c919172f6e26985672f38", "蜻蛉"],
  [5070, "5070_ruby_16483.zip", "58ebf9e2f25c7cdc35b5ac408266c2cdb839f10082e1e292b2c5357281417902", "手習"],
  [5071, "5071_ruby_15349.zip", "56b96d2d6e625782471be929ad43a1c10de6bc350736189134ef80f75af76671", "夢の浮橋"],
].map(([card, file, sha256, title]) => ({ card, file, sha256, title }));

/**
 * The share of passages that may end inside a sentence: the cuts in its 46 sentences longer than a card, with the
 * poems a passage ends on (each followed by a reply) and the lead-ins whose speech did not fit (56 of 8,733 passages as cut, 0.64%).
 */
export const CUT_LIMIT = 0.0075;

/** The volunteers' remark in 雲隠れ, the one note parseAozora is told to leave out. */
export const REMARKS = ["「雲隠れ」の帖は冒頭の晶子詞のみで本文はありません。"];

/** The chapter with no text of its own: its card holds only 晶子's tanka. */
const EMPTY = "雲隠れ";

/**
 * The quotation marks a speaker in 「」 quotes another in: groupProse closes and reopens only the 「」 where it cuts a
 * speech, so closeAsides closes and reopens these with them (…決心をする。』」 | 「『この関係を…).
 */
const QUOTED = { "『": "』" };

/** 晶子's tanka, the chapter's first paragraph: two lines set flush with the foot of the page, signed （晶子）. */
const TANKA = /^\u001F[^\u001F]+\u001F[^\u001F]+（晶子）$/;

/** A chapter's paragraphs: its text cleaned, without 晶子's tanka and the 訳注. */
export function chapterParagraphs(chapter, text) {
  const { header, sections } = parseAozora(markLines(text), { remarks: REMARKS, raisedApart: "\u3000" });
  if (header[0] !== "源氏物語" || header[1] !== chapter.title) throw new Error(`genji-monogatari: card ${chapter.card} is "${header.slice(0, 2).join(" ")}", expected ${chapter.title}`);
  if (sections.length !== 1 || sections[0].level !== 0) throw new Error(`genji-monogatari: ${chapter.title} has headings`);
  let paragraphs = sections[0].paragraphs.map(unindent);
  if (!TANKA.test(paragraphs[0] ?? "")) throw new Error(`genji-monogatari: ${chapter.title} does not open with 晶子's tanka`);
  paragraphs = paragraphs.slice(1);
  const notes = paragraphs.filter((p) => /^\u001F?（訳注）/.test(p));
  if (notes.length > 1 || (notes.length === 1 && paragraphs.at(-1) !== notes[0])) throw new Error(`genji-monogatari: ${chapter.title} has a 訳注 that is not its last line`);
  return paragraphs.filter((p) => !notes.includes(p));
}

/** Every chapter's ZIP, in order, as text. */
async function loadChapters(helpers) {
  const texts = [];
  for (const chapter of CHAPTERS) texts.push(await loadAozora(helpers, `${FILES}${chapter.file}`, chapter.sha256));
  return texts;
}

/**
 * All passages in reading order: [{ section, text, joinBefore?, opens?, closes? }]. `onDrop(text)` hears of a passage
 * left out; `report.sentences` and `report.cuts` count the sentences longer than a card and the cuts made in them.
 */
export function buildUnits(texts, { groupProse, renderUnits, splitSentences }, { onDrop, report } = {}) {
  if (texts.length !== CHAPTERS.length) throw new Error(`genji-monogatari: ${texts.length} chapters`);
  return CHAPTERS.flatMap((chapter, i) => {
    const paragraphs = chapterParagraphs(chapter, texts[i]);
    if ((paragraphs.length === 0) !== (chapter.title === EMPTY)) throw new Error(`genji-monogatari: ${chapter.title} has ${paragraphs.length} paragraphs`);
    const cut = cutLong(paragraphs, splitSentences, report);
    const passages = groupSceneUnits(groupProse, cut, { quoteStyle: "corner", fragments: "before", onDrop });
    return closeAsides(keepBreaks(passages, renderUnits(textsOf(passages), restoreLines)), cut, `genji-monogatari: ${chapter.title}`, { pairs: QUOTED, render: restoreLines }).map((unit) => ({
      section: chapter.title,
      ...unit,
    }));
  });
}

export default {
  id: "genji-monogatari",
  title: "源氏物語",
  englishTitle: "The Tale of Genji",
  language: "ja",
  author: "紫式部（与謝野晶子訳）",
  category: "novels",
  yearLabel: "1008年頃 / 1938–1939",
  description: "「桐壺」から「夢の浮橋」まで、光源氏の恋と栄華、宇治の姫君たちと薫の物語をたどる五十四帖の現代語訳。",
  credit: { text: "青空文庫", url: CARD(5016) },
  books: [
    {
      title: "源氏物語",
      load: loadChapters,
      units: (texts, helpers) => {
        const dropped = [];
        const report = { sentences: 0, cuts: 0 };
        const units = buildUnits(texts, helpers, { onDrop: (text) => dropped.push(text), report });
        // Every sentence is kept: a long one is cut and a short one joins a neighbour, so anything left out stops the build.
        if (dropped.length) throw new Error(`genji-monogatari: groupProse left out ${dropped.length} passage(s), e.g. "${dropped[0].slice(0, 40)}"`);
        console.log(`genji-monogatari: ${units.length} passages; ${report.sentences} sentences longer than a card cut in ${report.cuts} places; nothing left out`);
        return units;
      },
    },
  ],
};
