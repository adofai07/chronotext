// 地獄変 (Hell Screen), 芥川竜之介: serialised in 大阪毎日新聞 and 東京日日新聞 in May 1918, and collected in 鼻
// (春陽堂, July 1918).
//
// Source: 青空文庫 card 60 (https://www.aozora.gr.jp/cards/000879/card60.html), its 新字旧仮名 text 60_ruby_821.zip
// (SHA-256 7294e1e4f3e20d3fc5eac0eeb94859fa97fd6fc13ed424b6cb56224079debefb), read with
// scripts/works/ja/_aozora.mjs: 青空文庫 has no 新字新仮名 text of the story, so the historical kana spelling of
// the 底本 stays (いらつしやいますまい, ございませう). 底本: 芥川龍之介全集 第一巻 (岩波書店, 1995), from 鼻 (春陽堂,
// 1918). As the volunteers note, the 底本 prints both 堀川 and 堀河, and both are kept as printed.
//
// Rights: 芥川 died in 1927 and the story was published in 1918, so it is in the public domain in Japan and in
// the United States.
//
// Cleaning: parseAozora keeps the base of each ruby and drops its reading, turns the くの字点 into 〳〵 (夜な〳〵),
// resolves the nine 外字 (纍, 眶, 﨟, 輫, 眴, 𨋳) through JIS X 0213 and drops the layout notes. 﨟 (U+FA1F), as in
// 上﨟, is a compatibility ideograph with no decomposition, so NFC keeps it. The closing line ――大正七年四月――,
// set at the foot of the page, dates the writing and is not the story's text, so it is left out.
//
// Sections and passages: the story's twenty numbered parts (一 … 二十), labelled 1 to 20 as parseAozora labels a
// bare number, each grouped with groupProse's usual budgets. The story comes to fewer than the 250 passages of a
// full text, so it is a short work (SHORT_WORKS in src/data/books.test.ts; check with --short).

import { loadAozora, parseAozora } from "./_aozora.mjs";

const CARD = "https://www.aozora.gr.jp/cards/000879/card60.html";
const ZIP = "https://www.aozora.gr.jp/cards/000879/files/60_ruby_821.zip";
const SHA256 = "7294e1e4f3e20d3fc5eac0eeb94859fa97fd6fc13ed424b6cb56224079debefb";
const TITLE = "地獄変";
/** How many numbered parts the story has. */
const PARTS = 20;
/** The date of writing, the last part's last line. */
const DATE_LINE = "――大正七年四月――";

/** The story's parts as { label, paragraphs }, without the closing date line (throws when the text is not laid out as checked). */
export function parts(raw) {
  const { sections } = parseAozora(raw);
  const labels = sections.map((section) => section.label);
  if (labels.join() !== Array.from({ length: PARTS }, (_, i) => String(i + 1)).join()) throw new Error(`jigokuhen: expected parts 1–${PARTS}, found ${labels.join(", ")}`);
  const last = sections.at(-1).paragraphs;
  if (last.at(-1) !== DATE_LINE) throw new Error(`jigokuhen: the text no longer ends with ${DATE_LINE}`);
  last.pop();
  return sections.map(({ label, paragraphs }) => ({ label, paragraphs }));
}

export default {
  id: "jigokuhen",
  title: TITLE,
  englishTitle: "Hell Screen",
  language: "ja",
  author: "芥川竜之介",
  category: "novels",
  yearLabel: "1918",
  description: "堀川の大殿様の噂話から、燃え上がる車の中の娘を写して地獄変の屏風を描き上げた良秀が縊れ死ぬまで、大殿様に仕えた者が語る屏風の由来。",
  credit: { text: "青空文庫", url: CARD },
  books: [
    {
      title: TITLE,
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (raw, { groupProse }) => {
        const dropped = [];
        const units = parts(raw).flatMap(({ label, paragraphs }) =>
          groupProse(paragraphs, { onDrop: (text) => dropped.push(text) }).map((text) => ({ section: label, text })),
        );
        // Every sentence is kept: one too long for a card, or a fragment that fits nowhere, stops the build.
        if (dropped.length) throw new Error(`jigokuhen: ${dropped.length} passage(s) left out, e.g. ${dropped[0].slice(0, 40)}`);
        return units;
      },
    },
  ],
};
