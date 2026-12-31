// 吾輩は猫である (I Am a Cat), 夏目漱石 (Natsume Sōseki), in eleven instalments in ホトトギス, January 1905 to August
// 1906.
//
// Source: 青空文庫 card 789 (https://www.aozora.gr.jp/cards/000148/card789.html), its 新字新仮名 text
// 789_ruby_5639.zip (https://www.aozora.gr.jp/cards/000148/files/789_ruby_5639.zip), SHA-256
// 6545750b89ee2c57f215a65079eeab56ee7c997373b7b86e5b00ae74fe69208f. The 底本 is ちくま文庫's 夏目漱石全集 1 (1987),
// from 筑摩書房's 全集類聚版 (1971); the volunteers corrected its misprints against that edition. Sōseki died in 1916.
//
// Cleaning: scripts/works/ja/_aozora.mjs's. The header and the 底本 footer go, ruby keeps its base and drops its
// reading, the 34 外字 resolve through JIS X 0213, 青空文庫's decomposed accents are composed (amicitiæ), and the notes
// are dropped: layout, the emphasis dots (傍点), the subscripts of 寒月's formula in chapter 3, whose digits stay as
// plain digits ("T1cosα1=T2cosα2"), as every formatting note's text does, and the six on the 底本's readings, five
// misprints corrected against the 親本 (［＃「曾呂崎」は底本では「曾兄崎」］ …) and one kept as printed
// (［＃「措しい」はママ］).
//
// Blocks: the text quotes the 主人's diary, 迷亭's New Year letter piece by piece, 東風's poems, a koto song, a
// passage read aloud and three letters with their senders, all set apart from the narration in the print (indented,
// or the senders set flush right). Each line of such a block keeps its own line on screen, and a line break sets the
// block off from the narration on either side, which often runs into it and out of it with no full stop: "…見ると第一
// 頁に" / "世の人に似ずあえかに見え給う" / "富子嬢に捧ぐ" / "と二行にかいてある。". Before parsing, each line of an
// indented range (［＃ここから２字下げ］ … ［＃ここで字下げ終わり］), the lone indented song line and each flush-right
// line starts with LINE (markBlocks); the paragraph after a block starts with it too. groupProse takes LINE for a
// letter, so a block stays where the text runs; rendering turns it into a line break, and at either end of a
// passage leaves it out, kept as the passage's joinBefore (renderUnits) so that a later merge starts the line again.
//
// The two printed circulars of chapter 9 are 候文 with no 。, each one sentence longer than a card (334 and 403
// characters) that groupProse would leave out with the narration running into it. Each is cut after the clauses in
// LETTER_CUTS, where the letter closes a sentence of its own (…之に若かん, …御座候), into pieces that run on as
// paragraphs: groupProse ends a passage on one where it must and goes on with the next, and joined again they read as
// the letter does. A short reply between two long speeches that groupProse has no room for, 「誰が」 in chapter 9,
// joins the passage before it (groupProse's `fragments: "before"`).
//
// Sections: the eleven chapters, 一 to 十一, cited by their numbers in Arabic digits ("9").

import { scaled } from "../../lib/languages.mjs";
import { byScene } from "../../lib/scenes.mjs";
import { isBreak, loadAozora, parseAozora, splitScenes } from "./_aozora.mjs";

const ZIP = "https://www.aozora.gr.jp/cards/000148/files/789_ruby_5639.zip";
const SHA256 = "6545750b89ee2c57f215a65079eeab56ee7c997373b7b86e5b00ae74fe69208f";

/** The longest passage a card holds (scripts/lib/languages.mjs: 0.5 × 650), quotation marks a cut adds included. */
const HARD_MAX = scaled(650, "ja");

/**
 * The start of a line of a block (U+E000, private use): a letter to the parser and the grouper, so a block stays
 * where the text runs, and a line break once the passage is rendered.
 */
const LINE = "\uE000";
/** A passage as the card shows it: LINE as a line break, none at either end. */
export const render = (text) => text.replace(new RegExp(`^${LINE}+|${LINE}+$`, "g"), "").replaceAll(LINE, "\n");

/** The lines the print sets apart: the indented ranges, the lone indented song line and the flush-right senders. */
const RANGE_OPEN = "［＃ここから２字下げ］";
const RANGE_CLOSE = "［＃ここで字下げ終わり］";
const SET_APART = /^［＃(?:２字下げ|地から[０-９]+字上げ)］(?!.*見出し］)/;

/** Marks each line of a block with LINE, before parsing: the notes it keeps are dropped by the parser. */
export function markBlocks(text) {
  let inRange = false;
  return text
    .split("\n")
    .map((line) => {
      if (line === RANGE_OPEN || line === RANGE_CLOSE) {
        if (inRange === (line === RANGE_OPEN)) throw new Error(`wagahai-wa-neko-de-aru: ${line} out of place`);
        inRange = line === RANGE_OPEN;
        return line;
      }
      // A line of a poem may be indented further inside its range ("　　　富子嬢に捧ぐ").
      return (inRange && line.trim() !== "") || SET_APART.test(line) ? `${LINE}${line.replace(/^\u3000+/, "")}` : line;
    })
    .join("\n");
}

/**
 * Where the two circulars of chapter 9 are cut, each after the clause it ends: the 華族's appeal for the soldiers'
 * welcome, then 縫田針作's for his sewing manual. Each must occur once.
 */
const LETTER_CUTS = [
  "国民の歓喜何ものか之に若かん",
  "命を国家に捧げたるの至誠は永く銘して忘るべからざる所なり",
  "而して軍隊の凱旋は本月を以て殆んど終了を告げんとす",
  "時下秋冷の候に候処貴家益々御隆盛の段奉賀上候",
  "我が理想に適するだけの校舎新築費を得るの途を講じ候",
  "其は別義にも御座なく別冊裁縫秘術綱要と命名せる書冊出版の義に御座候",
  "真に肉を裂き血を絞るの思を為して著述せるものに御座候",
  "僅少の利潤を蓄積して校舎建築費に当つる心算に御座候",
];

/** A chapter's paragraphs with each block's lines starting with LINE, the paragraph after a block too, and the circulars cut. */
function prepare(paragraphs, cutsUsed) {
  const out = [];
  let inBlock = false;
  for (const paragraph of paragraphs) {
    if (paragraph === LINE) continue; // a blank line inside a block
    const afterBlock = inBlock && !paragraph.startsWith(LINE);
    inBlock = paragraph.startsWith(LINE);
    let pieces = [afterBlock ? `${LINE}${paragraph}` : paragraph];
    for (const cut of LETTER_CUTS) {
      pieces = pieces.flatMap((piece) => {
        const at = piece.indexOf(cut);
        if (at < 0) return [piece];
        cutsUsed.set(cut, cutsUsed.get(cut) + 1);
        return [piece.slice(0, at + cut.length), piece.slice(at + cut.length)];
      });
    }
    out.push(...pieces);
  }
  return out;
}

/** The novel's passages, chapter by chapter; `report.dropped` lists what is still left out. */
export function buildUnits(text, { groupProse, renderUnits, detectQuoteStyle }, report = { dropped: [] }) {
  const { sections } = parseAozora(markBlocks(text));
  const labels = sections.map((section) => section.path.join(" / "));
  if (labels.join() !== Array.from({ length: 11 }, (_, i) => i + 1).join()) throw new Error(`wagahai-wa-neko-de-aru: unexpected chapters ${labels.join(", ")}`);
  const cutsUsed = new Map(LETTER_CUTS.map((cut) => [cut, 0]));
  const units = sections.flatMap(({ label, paragraphs }) => {
    if (paragraphs.some(isBreak)) throw new Error(`wagahai-wa-neko-de-aru: chapter ${label} has a page break`);
    const prepared = prepare(paragraphs, cutsUsed);
    const quoteStyle = detectQuoteStyle(prepared.join(""));
    // Scene by scene; the first passage of each scene after the first opens after a hard break (byScene).
    return byScene(splitScenes(prepared), (scene) => {
      const passages = groupProse(scene, { quoteStyle, fragments: "before", onDrop: (dropped) => report.dropped.push(dropped), marks: true });
      return renderUnits(passages, render).map((unit) => ({ section: label, ...unit }));
    });
  });
  for (const [cut, count] of cutsUsed) if (count !== 1) throw new Error(`wagahai-wa-neko-de-aru: LETTER_CUTS "${cut}" found ${count} time(s), expected 1`);
  for (const unit of units) if (unit.text.includes(LINE) || unit.text.length > HARD_MAX) throw new Error(`wagahai-wa-neko-de-aru: a bad passage "${unit.text.slice(0, 60)}"`);
  return units;
}

export default {
  id: "wagahai-wa-neko-de-aru",
  title: "吾輩は猫である",
  englishTitle: "I Am a Cat",
  language: "ja",
  author: "夏目漱石",
  category: "novels",
  yearLabel: "1905–1906",
  description: "名前のない猫が苦沙弥先生の家に住みついた日から、ビールに酔って水甕に落ちるまで、猫の目で明治の人間たちを眺めた長編。",
  credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000148/card789.html" },
  books: [
    {
      title: "吾輩は猫である",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, helpers) => {
        const report = { dropped: [] };
        const units = buildUnits(text, helpers, report);
        const lines = units.filter((unit) => unit.text.includes("\n")).length;
        console.log(`wagahai-wa-neko-de-aru: ${units.length} passages, ${lines} with lines of a block; ${report.dropped.length} left out as longer than a card`);
        return units;
      },
    },
  ],
};
