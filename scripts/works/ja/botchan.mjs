// 坊っちゃん (Botchan), 夏目漱石 (Natsume Sōseki), published in ホトトギス in April 1906.
//
// Source: 青空文庫 card 752 (https://www.aozora.gr.jp/cards/000148/card752.html), its 新字新仮名 text
// 752_ruby_2438.zip (https://www.aozora.gr.jp/cards/000148/files/752_ruby_2438.zip), SHA-256
// 53c4d86033d0e4590c0354df5fec2709820ef21c09fa402826ff33376ec21228. The 底本 is 筑摩書房's ちくま日本文学全集 夏目漱石
// (1992), from ちくま文庫's 夏目漱石全集 2 (1987). Sōseki died in 1916.
//
// Cleaning: scripts/works/ja/_aozora.mjs's. The header and the 底本 footer go, ruby keeps its base and drops its
// reading, and the notes are dropped: the headings' indentation and the emphasis dots (傍点) on the dialect words
// (なもし, おくれんかな …), whose text stays. The two-character gap Sōseki marked in his manuscript after
// "そのうち学校もいやになった。" (the volunteers' note in the footer) stays inside its paragraph as two full-width
// spaces. The date set flush right under the last line, "（明治三十九年四月）", is the edition's dating of the
// novel, not its text, and is left out, as the Korean works leave out the dates closing their stories.
//
// Sections: the eleven chapters, 一 to 十一, cited by their numbers in Arabic digits ("7").

import { groupSceneUnits, loadAozora, parseAozora } from "./_aozora.mjs";

const ZIP = "https://www.aozora.gr.jp/cards/000148/files/752_ruby_2438.zip";
const SHA256 = "53c4d86033d0e4590c0354df5fec2709820ef21c09fa402826ff33376ec21228";

/** The edition's date under the last chapter. */
const CLOSING_DATE = "（明治三十九年四月）";

/** The novel's passages, chapter by chapter; `report.dropped` lists what groupProse leaves out. */
export function buildUnits(text, { groupProse }, report = { dropped: [] }) {
  const { sections } = parseAozora(text);
  const labels = sections.map((section) => section.path.join(" / "));
  if (labels.join() !== Array.from({ length: 11 }, (_, i) => i + 1).join()) throw new Error(`botchan: unexpected chapters ${labels.join(", ")}`);
  const last = sections.at(-1).paragraphs;
  if (last.at(-1) !== CLOSING_DATE) throw new Error(`botchan: the last chapter does not close with ${CLOSING_DATE}`);
  last.pop();
  return sections.flatMap(({ label, paragraphs }) =>
    groupSceneUnits(groupProse, paragraphs, { onDrop: (dropped) => report.dropped.push(dropped), marks: true }).map((unit) => ({ section: label, ...unit })),
  );
}

export default {
  id: "botchan",
  title: "坊っちゃん",
  englishTitle: "Botchan",
  language: "ja",
  author: "夏目漱石",
  category: "novels",
  yearLabel: "1906",
  description: "親譲りの無鉄砲で損ばかりしてきた子供の頃から、四国の中学校で赤シャツと野だいこを懲らしめて東京の清のもとへ帰るまで、江戸っ子教師の一本気な奮闘記。",
  credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000148/card752.html" },
  books: [
    {
      title: "坊っちゃん",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, helpers) => {
        const report = { dropped: [] };
        const units = buildUnits(text, helpers, report);
        console.log(`botchan: ${units.length} passages; ${report.dropped.length} left out by groupProse`);
        return units;
      },
    },
  ],
};
