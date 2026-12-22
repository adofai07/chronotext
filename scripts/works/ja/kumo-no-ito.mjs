// 蜘蛛の糸 (The Spider's Thread), 芥川竜之介: written for children, for the first number of 鈴木三重吉's 赤い鳥
// (July 1918).
//
// Source: 青空文庫 card 92 (https://www.aozora.gr.jp/cards/000879/card92.html), its 新字新仮名 text
// 92_ruby_164.zip (SHA-256 3b9990dc830f79346242db7f37969a1c2c7dbb7fb9abe9915e8c89c83f8628c9), read with
// scripts/works/ja/_aozora.mjs. 底本: 芥川龍之介全集2 (ちくま文庫, 筑摩書房, 1986; 11th printing, 1996), from the
// 筑摩全集類聚 edition of 1971.
//
// Rights: 芥川 died in 1927 and the story was published in 1918, so it is in the public domain in Japan and in
// the United States.
//
// Cleaning: parseAozora keeps the base of each ruby and drops its reading, resolves the 外字 (犍, seventeen
// times, in 犍陀多) through JIS X 0213 and drops the layout notes. The closing line （大正七年四月十六日）, set at
// the foot of the page, dates the writing and is not the story's text, so it is left out.
//
// Sections and passages: the story's three numbered parts (一, 二, 三), labelled 1, 2 and 3 as parseAozora labels a
// bare number. At the usual size it would come to only 25 passages, so it is grouped as the built-in short tales are
// (TALE_CHUNKS in scripts/build-books.mjs: one or two sentences a passage, which groupProse scales for Japanese to
// about 30–75 characters), a short tale for the corpus tests (SHORT_TALES in src/data/books.test.ts).

import { loadAozora, parseAozora } from "./_aozora.mjs";

const CARD = "https://www.aozora.gr.jp/cards/000879/card92.html";
const ZIP = "https://www.aozora.gr.jp/cards/000879/files/92_ruby_164.zip";
const SHA256 = "3b9990dc830f79346242db7f37969a1c2c7dbb7fb9abe9915e8c89c83f8628c9";
const TITLE = "蜘蛛の糸";
/** The date of writing, the last part's last line. */
const DATE_LINE = "（大正七年四月十六日）";
/** The built-in short tales' profile (TALE_CHUNKS in scripts/build-books.mjs); groupProse scales it for Japanese. */
const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 480 };

/** The story's parts as { label, paragraphs }, without the closing date line (throws when the text is not laid out as checked). */
export function parts(raw) {
  const { sections } = parseAozora(raw);
  const labels = sections.map((section) => section.label);
  if (labels.join() !== "1,2,3") throw new Error(`kumo-no-ito: expected parts 1–3, found ${labels.join(", ")}`);
  const last = sections.at(-1).paragraphs;
  if (last.at(-1) !== DATE_LINE) throw new Error(`kumo-no-ito: the text no longer ends with ${DATE_LINE}`);
  last.pop();
  return sections.map(({ label, paragraphs }) => ({ label, paragraphs }));
}

export default {
  id: "kumo-no-ito",
  title: TITLE,
  englishTitle: "The Spider's Thread",
  language: "ja",
  author: "芥川竜之介",
  category: "fairy-tales-kids",
  yearLabel: "1918",
  description: "極楽の蓮池のふちで御釈迦様が地獄の底へ蜘蛛の糸を下ろしてから、糸が切れて元の地獄へ落ちた犍陀多を悲しそうに見届けるまで、『赤い鳥』に寄せた童話。",
  credit: { text: "青空文庫", url: CARD },
  books: [
    {
      title: TITLE,
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (raw, { groupProse }) => {
        const dropped = [];
        const units = parts(raw).flatMap(({ label, paragraphs }) =>
          groupProse(paragraphs, { ...TALE_CHUNKS, onDrop: (text) => dropped.push(text) }).map((text) => ({ section: label, text })),
        );
        // Every sentence is kept: one too long for a card, or a fragment that fits nowhere, stops the build.
        if (dropped.length) throw new Error(`kumo-no-ito: ${dropped.length} passage(s) left out, e.g. ${dropped[0].slice(0, 40)}`);
        return units;
      },
    },
  ],
};
