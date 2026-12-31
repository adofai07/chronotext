// 三四郎 (Sanshiro), 夏目漱石 (Natsume Sōseki), serialised in the 朝日新聞 from 1 September to 29 December 1908.
//
// Source: 青空文庫 card 794 (https://www.aozora.gr.jp/cards/000148/card794.html), its 新字新仮名 text
// 794_ruby_4237.zip (https://www.aozora.gr.jp/cards/000148/files/794_ruby_4237.zip), SHA-256
// 0720d24fed2aa7a5e4a8c54344262f63f0a7770ad2729546d2c155eea4cbd7ba. The 底本 is 角川書店's 角川文庫クラシックス
// edition (1951, 127th printing 1997). Sōseki died in 1916.
//
// Cleaning: scripts/works/ja/_aozora.mjs's. The header and the 底本 footer go, ruby keeps its base and drops its
// reading, the six 外字 resolve through JIS X 0213 (魳, 彽), 青空文庫's decomposed accents are composed (vérité vraie,
// Theatron, Orchêstra, Skênê), and the notes are dropped: the headings' indentation, the emphasis dots (傍点), the
// upright "10" (縦中横) and the three on the 底本's misprints. The English and German words the characters use
// (stray sheep, Pity's akin to love, Nachbild) stay as the text prints them.
//
// Sections: the thirteen chapters, 一 to 十三, cited by their numbers in Arabic digits ("4").

import { groupSceneUnits, loadAozora, parseAozora } from "./_aozora.mjs";

const ZIP = "https://www.aozora.gr.jp/cards/000148/files/794_ruby_4237.zip";
const SHA256 = "0720d24fed2aa7a5e4a8c54344262f63f0a7770ad2729546d2c155eea4cbd7ba";

/** The novel's passages, chapter by chapter; `report.dropped` lists what groupProse leaves out. */
export function buildUnits(text, { groupProse }, report = { dropped: [] }) {
  const { sections } = parseAozora(text);
  const labels = sections.map((section) => section.path.join(" / "));
  if (labels.join() !== Array.from({ length: 13 }, (_, i) => i + 1).join()) throw new Error(`sanshiro: unexpected chapters ${labels.join(", ")}`);
  return sections.flatMap(({ label, paragraphs }) =>
    groupSceneUnits(groupProse, paragraphs, { onDrop: (dropped) => report.dropped.push(dropped), marks: true }).map((unit) => ({ section: label, ...unit })),
  );
}

export default {
  id: "sanshiro",
  title: "三四郎",
  englishTitle: "Sanshiro",
  language: "ja",
  author: "夏目漱石",
  category: "novels",
  yearLabel: "1908",
  description: "熊本から上京する汽車の中から、美禰子を描いた絵「森の女」の前で「迷羊」とつぶやくまで、東京の大学に入った青年三四郎の一年。",
  credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000148/card794.html" },
  books: [
    {
      title: "三四郎",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, helpers) => {
        const report = { dropped: [] };
        const units = buildUnits(text, helpers, report);
        console.log(`sanshiro: ${units.length} passages; ${report.dropped.length} left out by groupProse`);
        return units;
      },
    },
  ],
};
