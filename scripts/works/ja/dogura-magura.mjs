// ドグラ・マグラ (Dogra Magra), 夢野久作 (Yumeno Kyūsaku, 1889–1936), 松柏館書店, 15 January 1935.
//
// Source: 青空文庫 card 2093 (https://www.aozora.gr.jp/cards/000096/card2093.html), 新字新仮名, the ZIP
// 2093_ruby_28087.zip (SHA-256 1d5143674b64ebc771c0365d891e5c48b85da2b32d7cc203b6541e4ac3c813b7), read with
// scripts/works/ja/_aozora.mjs. 底本: 「夢野久作全集9」ちくま文庫 (1992; the 4th printing of 2002). One 外字 gives no
// code: 感嘆符三つ, three exclamation marks in one cell in a headline of the 号外 (治療場内一面の流血), which no
// code point holds; it is written as three full-width marks (GAIJI).
//
// Structure: the novel has no chapters. The narrator's story frames the documents he reads, each printed under
// its title in large type, and those titles are the sections here (SECTIONS): 巻頭歌 (the epigraph), the story
// itself (labelled with the work's own title, ドグラ・マグラ), キチガイ地獄外道祭文 (its ten numbered verses, the
// bare lines 一 … 十, as キチガイ地獄外道祭文　1 … 10), 地球表面は狂人の一大解放治療場, 絶対探偵小説　脳髄は物を
// 考える処に非ず, 胎児の夢, 空前絶後の遺言書 and, inside it, the 心理遺伝論附録 with its two accounts (心理遺伝論附録
// 第一回の発作 and 第二回の発作; the appendix's title lines, ◆心理遺伝論附録◆…………各種実例 / その一　呉一郎の発作顛末
// / ――Ｗ氏の手記に拠る――, go with the first). The story resumes after the testament, under its label again, and
// so does the testament after its appendix (from the rule that closes the appendix): a label may return later in
// the book, and the book file then lists it once. The titles are left out of the text; the subtitles, dates and
// bylines printed under them stay, on lines of their own.
//
// Cleaning (beyond parseAozora's: ruby readings, emphasis, type sizes and layout notes dropped):
// - The postage-stamp box drawn on the 祭文's postcard (┌───┐ / │　　　│ / └───┘) is left out (STAMP).
// - A signature or byline set flush to the foot after text on the same line ('ワッハッハッ…。' / '（文責在記者）',
//   '延宝七年七月七日' / '一行しるす', '…残骸でなければならぬ。' / '――以上――') is put on a line of its own, as the
//   page has it; parseAozora would run the two together.
// - The '×　×　×' lines and the rules (――――――――――――――――――――) are scene breaks.
//
// Lines: what the print sets apart keeps its own lines (markRanges and groupSection in _lines.mjs): the
// indented ranges (the narrator's thoughts, letters, the 祭文's patter, statutes, the exhibits' captions), the
// lines set flush to the foot (bylines, signatures), and the lines in large type that are not section titles
// (the postcard's address, the 号外's headlines, the subtitles).
//
// Sentences longer than a card (eleven, 327–408 characters, among them the testament's and the 号外's) are cut at
// the comma nearest their middle (cutLong in _lines.mjs), so none is left out, and each cut ends a passage on that
// 、. A comma outside any 『』 or （） in the sentence is taken where one lets the pieces fit: 正木's speech over the
// picture scroll is cut after the question he quotes in 『』 (…『この絵巻物はこの前に、いつどこで、どんな奴から見せられた
// 事がある』という、), and the appendix's account of the first attack after the note on the reflexes that act for
// the sleeping brain (…脳髄の代用となりて（…――拙著『精神病理学』参照）五官と直接に連絡し、…且つ実行せるものなるを以
// て、), where the splitter would have cut it as the book's title closes, inside the note.
//
// Asides: the notes, the interviewers' remarks and the testament's references the print sets in （…） (（同寺の住職に
// して当時七十七歳。同年八月歿）, （昂奮、錯乱して問答を継続し得ず。…）) stay whole where the sentence holding them
// fits on a card, as every one does (groupSections' `asides`); one a passage still cut would be closed there
// and reopened in the next (closeAsides). The units record the marks added there and by groupProse as `closes` and
// `opens`.

import { BREAK, loadAozora, parseAozora } from "./_aozora.mjs";
import { ASIDES, cut, groupSections, markRanges, setLines } from "./_lines.mjs";

const CARD_PAGE = "https://www.aozora.gr.jp/cards/000096/card2093.html";
const ZIP = "https://www.aozora.gr.jp/cards/000096/files/2093_ruby_28087.zip";
const SHA256 = "1d5143674b64ebc771c0365d891e5c48b85da2b32d7cc203b6541e4ac3c813b7";

/** The one 外字 with no code: three exclamation marks set in one cell (号外, 治療場内一面の流血). */
export const GAIJI = { 感嘆符三つ: "！！！" };

/** The postage-stamp box on the 祭文's postcard. */
const STAMP = /^┌───┐\n│\u3000\u3000\u3000│\n└───┘\n/m;
/** Text, then a note setting the rest of the line flush to the foot. */
const MID_LINE_FOOT = /^(.*\S.*?)［＃地から([０-９]+)字上げ］(.+)$/gm;
/** A line set flush to the foot. */
const FOOT_LINE = /^［＃地から([０-９]+)字上げ］(.+)$/gm;
/** A line in large type (a title, a headline, an address), by its note. */
const LARGE = /大きな文字(?:］|終わり］)/;
/** The ranges set apart: indented, or set flush to the foot (地から…字上げ). */
const RANGE_OPEN = /^［＃ここから(?:[０-９0-9]+字下げ|改行天付き|地から[０-９0-9]+字上げ)[^］]*］$/;
const RANGE_CLOSE = /^［＃ここで(?:字下げ|字上げ)終わり］$/;
/** A scene break: three ×, spaced, or a rule of dashes. */
const SCENE_BREAK = /^(?:×(?:\u3000+×){2}|―{20})$/;

/**
 * The sections in order: the paragraphs that open each (its title, left out of the text, or for the story, its
 * first paragraph, kept) and its label. A section may open on its title's several lines in large type.
 */
export const SECTIONS = [
  { title: ["巻頭歌"], label: "巻頭歌" },
  { first: "…………ブウウ――――――ンンン――――――ンンンン………………。", label: "ドグラ・マグラ" },
  { title: ["キチガイ地獄外道祭文"], label: "キチガイ地獄外道祭文" },
  ...["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"].map((n, i) => ({ title: [n], label: `キチガイ地獄外道祭文\u3000${i + 1}` })),
  { title: ["地球表面は", "狂人の一大解放治療場"], label: "地球表面は狂人の一大解放治療場" },
  { title: ["絶対探偵小説", "脳髄は物を考える処に非ず"], label: "絶対探偵小説\u3000脳髄は物を考える処に非ず" },
  { title: ["胎児の夢"], label: "胎児の夢" },
  { title: ["空前絶後の遺言書"], label: "空前絶後の遺言書" },
  { title: ["◆心理遺伝論附録◆…………各種実例", "その一\u3000呉一郎の発作顛末", "――Ｗ氏の手記に拠る――", "第一回の発作"], label: "心理遺伝論附録\u3000第一回の発作" },
  { title: ["第二回の発作"], label: "心理遺伝論附録\u3000第二回の発作" },
  // The rule that closes the appendix (a scene break by then): the testament goes on after it.
  { rule: true, label: "空前絶後の遺言書" },
  { first: "「どうだ……読んでしまったか」", label: "ドグラ・マグラ" },
];

/**
 * The raw text made ready for parseAozora: the stamp box left out, the lines set flush to the foot on lines of
 * their own as ranges, and each run of lines in large type wrapped in a range, then every range marked
 * (markRanges).
 */
export function prepare(text) {
  let out = cut(text, STAMP, "dogura-magura: the stamp box");
  const midLine = out.match(MID_LINE_FOOT)?.length ?? 0;
  if (midLine !== 3) throw new Error(`dogura-magura: ${midLine} lines with text before a 地から…字上げ, expected 3`);
  out = out
    .replace(MID_LINE_FOOT, "$1\n［＃地から$2字上げ］$3")
    .replace(FOOT_LINE, "［＃ここから地から$1字上げ］\n$2\n［＃ここで字上げ終わり］");
  const lines = out.split("\n");
  const wrapped = lines.flatMap((line, i) => {
    if (!LARGE.test(line)) return [line];
    return [...(LARGE.test(lines[i - 1] ?? "") ? [] : ["［＃ここから１字下げ］"]), line, ...(LARGE.test(lines[i + 1] ?? "") ? [] : ["［＃ここで字下げ終わり］"])];
  });
  return markRanges(wrapped.join("\n"), { open: RANGE_OPEN, close: RANGE_CLOSE });
}

const plain = (paragraph) => paragraph.replace(/^[\u2063\u2064]+/, "");

/**
 * The novel's sections, in order: [{ label, paragraphs }], cut at the titles, first paragraphs and rule SECTIONS
 * names, each found once and in order. Throws when one is missing.
 */
export function parse(text) {
  const { sections } = parseAozora(prepare(text), { gaiji: GAIJI });
  if (sections.length !== 1) throw new Error(`dogura-magura: ${sections.length} sections, expected the one text with no heading notes`);
  const paragraphs = setLines(sections[0].paragraphs).map((p) => (SCENE_BREAK.test(plain(p)) ? BREAK : p));
  const out = [];
  let next = 0;
  for (let i = 0; i < paragraphs.length; i++) {
    const section = SECTIONS[next];
    const title = section?.title ?? [];
    const opens =
      section !== undefined &&
      (section.rule ? paragraphs[i] === BREAK : section.first ? plain(paragraphs[i]) === section.first : title.every((line, j) => plain(paragraphs[i + j] ?? "") === line));
    if (opens) {
      out.push({ label: section.label, paragraphs: section.first ? [paragraphs[i]] : [] });
      next++;
      i += title.length > 0 ? title.length - 1 : 0;
      continue;
    }
    if (!out.length) {
      if (paragraphs[i] !== BREAK) throw new Error(`dogura-magura: text before 巻頭歌: ${paragraphs[i].slice(0, 40)}`);
      continue;
    }
    out.at(-1).paragraphs.push(paragraphs[i]);
  }
  if (next !== SECTIONS.length) throw new Error(`dogura-magura: section "${SECTIONS[next].label}" not found`);
  return out;
}

/**
 * All passages, in reading order: [{ section, text, joinBefore?, opens?, closes? }]; `report` counts the sentences cut
 * (cutLong).
 */
export const buildUnits = (text, helpers, { onDrop, report } = {}) => groupSections(parse(text), helpers, { onDrop, cutLong: report, asides: ASIDES });

export default {
  id: "dogura-magura",
  title: "ドグラ・マグラ",
  englishTitle: "Dogra Magra",
  language: "ja",
  author: "夢野久作",
  category: "novels",
  yearLabel: "1935",
  description: "九州帝国大学精神病科の一室で記憶を失って目覚めた「私」から、正木博士の遺稿と呉一郎の事件をめぐる迷宮を経て、再び蜜蜂の唸りに戻るまで、三大奇書の一つ。",
  credit: { text: "青空文庫", url: CARD_PAGE },
  books: [
    {
      title: "ドグラ・マグラ",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, helpers) => {
        const dropped = [];
        const report = { sentences: 0, cuts: 0 };
        const units = buildUnits(text, helpers, { onDrop: (passage) => dropped.push(passage), report });
        console.log(
          `dogura-magura: ${units.length} passages; ${report.sentences} sentences longer than a card cut in ${report.cuts} places; ` +
            `${dropped.length ? `left out ${dropped.length}: ${dropped.map((d) => `"${d.slice(0, 20)}…"`).join(", ")}` : "nothing left out"}`,
        );
        return units;
      },
    },
  ],
};
