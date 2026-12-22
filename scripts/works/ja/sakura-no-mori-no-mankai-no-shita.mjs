// 桜の森の満開の下 (In the Forest, Under Cherries in Full Bloom), 坂口安吾 (Sakaguchi Ango, 1906–1955), 1947.
//
// Source: 青空文庫 card 42618 (https://www.aozora.gr.jp/cards/001095/card42618.html), 新字新仮名, the ZIP
// 42618_ruby_21052.zip, pinned by its SHA-256 and read with scripts/works/ja/_aozora.mjs. 底本: 坂口安吾全集 5
// (ちくま文庫, 1990), from the collection いづこへ (真光社, May 1947); the story was also printed in 肉体 1 (June 1947).
//
// Rights: 坂口安吾 died in 1955, so the text is in the public domain in Japan (since 2006), and so in Korea (Copyright
// Act Art. 3(4)). Published in 1947, its US copyright was restored in 1996 and runs to the end of 2042; it is
// served under the exception the README records, and taken down if a rights holder objects.
//
// Cleaning: parseAozora's, which keeps each ruby base and drops its reading and leaves out the header and the
// colophon; the text has no ［＃…］ notes and no 外字. The three ★ lines that divide the story are scene breaks.
//
// Sections: the story has no headings. Its four parts, between the ★ lines, are numbered "1" to "4".
//
// Passages: groupProse within each part, so none runs across a ★. About 180 passages, fewer than the 250 of a
// full text: a short work, with its four parts as sections (SHORT_WORKS in src/data/books.test.ts).

import { detectQuoteStyle } from "../../lib/chunker.mjs";
import { BREAK, loadAozora, parseAozora, splitScenes } from "./_aozora.mjs";

const ZIP = "https://www.aozora.gr.jp/cards/001095/files/42618_ruby_21052.zip";
const SHA256 = "62ad9835c234c1a3cbd1823dae16f49e3b055792d043292dd12df0f4a8242672";

/** The line the print sets between the story's parts. */
const PART_MARK = "★";
/** How many parts the ★ lines make. */
const PARTS = 4;

/** The story's parts: each a list of paragraphs, in order. */
export function storyParts(text) {
  const { header, sections } = parseAozora(text);
  if (header.join("/") !== "桜の森の満開の下/坂口安吾") throw new Error(`sakura-no-mori-no-mankai-no-shita: unexpected header ${header.join("/")}`);
  if (sections.length !== 1) throw new Error(`sakura-no-mori-no-mankai-no-shita: expected no headings, found ${sections.length - 1}`);
  const parts = splitScenes(sections[0].paragraphs.map((p) => (p === PART_MARK ? BREAK : p)));
  if (parts.length !== PARTS) throw new Error(`sakura-no-mori-no-mankai-no-shita: ${parts.length} parts, expected ${PARTS}`);
  return parts;
}

export default {
  id: "sakura-no-mori-no-mankai-no-shita",
  title: "桜の森の満開の下",
  englishTitle: "In the Forest, Under Cherries in Full Bloom",
  language: "ja",
  author: "坂口安吾",
  category: "novels",
  yearLabel: "1947",
  description: "花見の賑わいは嘘だと語り出してから、満開の桜の森の下で山賊も女も花びらと虚空に消えるまで、鈴鹿峠の山賊と美しい女の物語。",
  credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/001095/card42618.html" },
  books: [
    {
      title: "桜の森の満開の下",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, { groupProse }) => {
        const parts = storyParts(text);
        const quoteStyle = detectQuoteStyle(parts.flat().join(""));
        const dropped = [];
        const units = parts.flatMap((part, i) =>
          groupProse(part, { quoteStyle, onDrop: (t) => dropped.push(t) }).map((passage) => ({ section: String(i + 1), text: passage })),
        );
        // No sentence is longer than a card, and every fragment finds a neighbour: nothing may be left out.
        if (dropped.length) throw new Error(`sakura-no-mori-no-mankai-no-shita: groupProse left out ${dropped.length} passage(s), e.g. "${dropped[0].slice(0, 40)}"`);
        return units;
      },
    },
  ],
};
