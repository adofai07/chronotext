// 陰翳礼讃 (In Praise of Shadows), 谷崎潤一郎 (Tanizaki Jun'ichirō, 1886–1965), an essay first printed in 経済往来,
// December 1933 and January 1934.
//
// Source: 青空文庫 card 56642 (https://www.aozora.gr.jp/cards/001383/card56642.html), 新字新仮名, the ZIP
// 56642_ruby_59574.zip, pinned by its SHA-256 and read with scripts/works/ja/_aozora.mjs. 底本: 陰翳礼讃 改版
// (中公文庫, 1975; the 2013 printing), from 谷崎潤一郎全集 20 (中央公論社, 1982). The 底本 mixes in some older
// character forms, which 青空文庫 keeps as printed, and so does this module.
//
// Rights: 谷崎潤一郎 died in 1965, so the text is in the public domain in Japan (since 2016), and so in Korea (Copyright
// Act Art. 3(4)). Published in 1933–1934, its US copyright was restored in 1996 and runs to the end of 2029; it is
// served under the exception the README records, and taken down if a rights holder objects.
//
// Cleaning: parseAozora's, which keeps each ruby base and drops its reading, writes the くの字点 as 〳〵 (われ〳〵)
// and leaves out the header and the colophon; its four 外字 all resolve through JIS X 0213 (〻, 裱). The ○ lines
// that divide the essay are scene breaks; the text opens with one, which marks no break.
//
// Sections: the essay has no headings. Its sixteen parts, each after a ○, are numbered "1" to "16".
//
// Passages: groupProse within each part, so none runs across a ○.

import { detectQuoteStyle } from "../../lib/chunker.mjs";
import { BREAK, loadAozora, parseAozora, splitScenes } from "./_aozora.mjs";

const ZIP = "https://www.aozora.gr.jp/cards/001383/files/56642_ruby_59574.zip";
const SHA256 = "67a392b507e7021dd75a6280654f7da44423f7393f2a8b6cfc7ab6855843829c";

/** The line the print sets before each part. */
const PART_MARK = "○";
/** How many parts the ○ lines open. */
const PARTS = 16;

/** The essay's parts: each a list of paragraphs, in order. */
export function essayParts(text) {
  const { header, sections } = parseAozora(text);
  if (header.join("/") !== "陰翳礼讃/谷崎潤一郎") throw new Error(`inei-raisan: unexpected header ${header.join("/")}`);
  if (sections.length !== 1) throw new Error(`inei-raisan: expected no headings, found ${sections.length - 1}`);
  const paragraphs = sections[0].paragraphs;
  if (paragraphs[0] !== PART_MARK) throw new Error(`inei-raisan: the text opens with "${paragraphs[0].slice(0, 20)}", not ${PART_MARK}`);
  const parts = splitScenes(paragraphs.map((p) => (p === PART_MARK ? BREAK : p)));
  if (parts.length !== PARTS) throw new Error(`inei-raisan: ${parts.length} parts, expected ${PARTS}`);
  return parts;
}

export default {
  id: "inei-raisan",
  title: "陰翳礼讃",
  englishTitle: "In Praise of Shadows",
  language: "ja",
  author: "谷崎潤一郎",
  category: "memoirs-letters",
  yearLabel: "1933–1934",
  description: "純日本風の家屋に電燈や瓦斯をどう取り附けるかという苦心から、せめて文学の領域では電燈を消してみたいという結びまで、日本の美を陰翳の中に見出す随筆。",
  credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/001383/card56642.html" },
  books: [
    {
      title: "陰翳礼讃",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, { groupProse }) => {
        const parts = essayParts(text);
        const quoteStyle = detectQuoteStyle(parts.flat().join(""));
        const dropped = [];
        const units = parts.flatMap((part, i) =>
          groupProse(part, { quoteStyle, onDrop: (t) => dropped.push(t) }).map((passage) => ({ section: String(i + 1), text: passage })),
        );
        // No sentence is longer than a card, and every fragment finds a neighbour: nothing may be left out.
        if (dropped.length) throw new Error(`inei-raisan: groupProse left out ${dropped.length} passage(s), e.g. "${dropped[0].slice(0, 40)}"`);
        return units;
      },
    },
  ],
};
