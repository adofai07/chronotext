// 夫婦善哉 (Hurray for Marriage), 織田作之助 (Oda Sakunosuke, 1913–1947), first printed in 海風, April 1940.
//
// Source: 青空文庫 card 545 (https://www.aozora.gr.jp/cards/000040/card545.html), 新字新仮名, the ZIP
// 545_ruby_33101.zip, pinned by its SHA-256 and read with scripts/works/ja/_aozora.mjs. 底本: ちくま日本文学全集
// 織田作之助 (筑摩書房, 1993), from 現代日本文学大系 70 (筑摩書房, 1970).
//
// Rights: 織田作之助 died in 1947, so the text is in the public domain in Japan (since 1998), and so in Korea (Copyright
// Act Art. 3(4)). Published in 1940, its US copyright was restored in 1996 and runs to the end of 2035; it is
// served under the exception the README records, and taken down if a rights holder objects.
//
// Cleaning: parseAozora's, which keeps each ruby base and drops its reading, drops the 傍点 notes and leaves out
// the header and the colophon; the text has no 外字. The date set flush right under the last line,
// "（昭和十五年八月）", is left out, as the Korean works leave out the dates at the ends of their stories.
//
// Sections: the story has no headings. The print divides it into twelve parts with a blank line (一行アキ),
// which parseAozora reads as a scene break (its `blankLines` option). The parts are numbered "1" to "12".
//
// Passages: groupProse within each part, so none runs across a blank line.

import { detectQuoteStyle } from "../../lib/chunker.mjs";
import { loadAozora, parseAozora, splitScenes } from "./_aozora.mjs";

const ZIP = "https://www.aozora.gr.jp/cards/000040/files/545_ruby_33101.zip";
const SHA256 = "4a88e427c77bcebe21b04bc49aa6cf57e381f618caf7c945a4cc98b42347b89d";

/** How many parts the blank lines make. */
const PARTS = 12;
/** The date under the last line. */
const DATE_LINE = "（昭和十五年八月）";

/** The story's parts: each a list of paragraphs, in order, without the closing date. */
export function storyParts(text) {
  const { header, sections } = parseAozora(text, { blankLines: "break" });
  if (header.join("/") !== "夫婦善哉/織田作之助") throw new Error(`meoto-zenzai: unexpected header ${header.join("/")}`);
  if (sections.length !== 1) throw new Error(`meoto-zenzai: expected no headings, found ${sections.length - 1}`);
  const paragraphs = sections[0].paragraphs;
  if (paragraphs.at(-1) !== DATE_LINE) throw new Error(`meoto-zenzai: the last line is "${paragraphs.at(-1)}", not the date`);
  const parts = splitScenes(paragraphs.slice(0, -1));
  if (parts.length !== PARTS) throw new Error(`meoto-zenzai: ${parts.length} parts, expected ${PARTS}`);
  return parts;
}

export default {
  id: "meoto-zenzai",
  title: "夫婦善哉",
  englishTitle: "Hurray for Marriage",
  language: "ja",
  author: "織田作之助",
  category: "novels",
  yearLabel: "1940",
  description: "借金取りの出入りする天婦羅屋で育った蝶子の生い立ちから、柳吉と法善寺の「めおとぜんざい」を啜り浄瑠璃に凝り出すまで、大阪の芸者と若旦那の所帯の浮き沈み。",
  credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000040/card545.html" },
  books: [
    {
      title: "夫婦善哉",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, { groupProse }) => {
        const parts = storyParts(text);
        const quoteStyle = detectQuoteStyle(parts.flat().join(""));
        const dropped = [];
        const units = parts.flatMap((part, i) =>
          groupProse(part, { quoteStyle, onDrop: (t) => dropped.push(t) }).map((passage) => ({ section: String(i + 1), text: passage })),
        );
        // No sentence is longer than a card, and every fragment finds a neighbour: nothing may be left out.
        if (dropped.length) throw new Error(`meoto-zenzai: groupProse left out ${dropped.length} passage(s), e.g. "${dropped[0].slice(0, 40)}"`);
        return units;
      },
    },
  ],
};
